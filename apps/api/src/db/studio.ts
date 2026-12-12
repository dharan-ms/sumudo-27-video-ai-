import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import {
  DynamoDBDocumentClient,
  GetCommand,
  PutCommand,
  QueryCommand,
} from "@aws-sdk/lib-dynamodb";
import {
  Keys,
  type Project,
  type UserProfile,
  type WalletBalance,
} from "@sumudo27/shared";
import { getEnv } from "../env.js";

export type StudioStore = {
  upsertUser: (user: UserProfile) => Promise<UserProfile>;
  getUser: (userId: string) => Promise<UserProfile | null>;
  createProject: (project: Project) => Promise<Project>;
  getProject: (projectId: string) => Promise<Project | null>;
  listProjectsByOwner: (ownerId: string) => Promise<Project[]>;
  getWallet: (ownerId: string) => Promise<WalletBalance>;
};

type MemoryRow = Record<string, unknown>;

export function createMemoryStore(): StudioStore {
  const rows = new Map<string, MemoryRow>();
  const key = (pk: string, sk: string) => `${pk}||${sk}`;

  return {
    async upsertUser(user) {
      const k = Keys.user(user.userId);
      rows.set(key(k.pk, k.sk), { ...k, entityType: "USER", ...user });
      return user;
    },
    async getUser(userId) {
      const k = Keys.user(userId);
      const row = rows.get(key(k.pk, k.sk));
      return row ? (row as unknown as UserProfile) : null;
    },
    async createProject(project) {
      const k = Keys.project(project.projectId);
      const gsi = Keys.projectOwnerGsi(
        project.ownerId,
        project.createdAt,
        project.projectId,
      );
      rows.set(key(k.pk, k.sk), {
        ...k,
        ...gsi,
        entityType: "PROJECT",
        ...project,
      });
      return project;
    },
    async getProject(projectId) {
      const k = Keys.project(projectId);
      const row = rows.get(key(k.pk, k.sk));
      if (!row) return null;
      return projectFromRow(row);
    },
    async listProjectsByOwner(ownerId) {
      const results: Project[] = [];
      for (const row of rows.values()) {
        if (row.entityType === "PROJECT" && row.ownerId === ownerId) {
          results.push(projectFromRow(row));
        }
      }
      return results.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    },
    async getWallet(ownerId) {
      const k = Keys.wallet(ownerId);
      const row = rows.get(key(k.pk, k.sk));
      if (!row) {
        return {
          ownerId,
          available: 0,
          held: 0,
          updatedAt: new Date().toISOString(),
        };
      }
      return {
        ownerId,
        available: Number(row.available ?? 0),
        held: Number(row.held ?? 0),
        updatedAt: String(row.updatedAt ?? new Date().toISOString()),
      };
    },
  };
}

function projectFromRow(row: MemoryRow): Project {
  return {
    projectId: String(row.projectId),
    ownerId: String(row.ownerId),
    name: String(row.name),
    ...(typeof row.description === "string"
      ? { description: row.description }
      : {}),
    status: (row.status as Project["status"]) ?? "draft",
    createdAt: String(row.createdAt),
    updatedAt: String(row.updatedAt),
  };
}

let docClient: DynamoDBDocumentClient | undefined;

function getDocClient(): DynamoDBDocumentClient {
  if (!docClient) {
    const env = getEnv();
    docClient = DynamoDBDocumentClient.from(
      new DynamoDBClient({ region: env.AWS_REGION }),
      { marshallOptions: { removeUndefinedValues: true } },
    );
  }
  return docClient;
}

export function createDynamoStore(): StudioStore {
  const table = () => getEnv().STUDIO_TABLE_NAME;
  const client = () => getDocClient();

  return {
    async upsertUser(user) {
      const k = Keys.user(user.userId);
      await client().send(
        new PutCommand({
          TableName: table(),
          Item: { ...k, entityType: "USER", ...user },
        }),
      );
      return user;
    },
    async getUser(userId) {
      const k = Keys.user(userId);
      const res = await client().send(
        new GetCommand({ TableName: table(), Key: k }),
      );
      return res.Item ? (res.Item as unknown as UserProfile) : null;
    },
    async createProject(project) {
      const k = Keys.project(project.projectId);
      const gsi = Keys.projectOwnerGsi(
        project.ownerId,
        project.createdAt,
        project.projectId,
      );
      await client().send(
        new PutCommand({
          TableName: table(),
          Item: { ...k, ...gsi, entityType: "PROJECT", ...project },
          ConditionExpression: "attribute_not_exists(pk)",
        }),
      );
      return project;
    },
    async getProject(projectId) {
      const k = Keys.project(projectId);
      const res = await client().send(
        new GetCommand({ TableName: table(), Key: k }),
      );
      return res.Item ? projectFromRow(res.Item as MemoryRow) : null;
    },
    async listProjectsByOwner(ownerId) {
      const res = await client().send(
        new QueryCommand({
          TableName: table(),
          IndexName: "GSI1",
          KeyConditionExpression: "gsi1pk = :pk AND begins_with(gsi1sk, :sk)",
          ExpressionAttributeValues: {
            ":pk": `OWNER#${ownerId}`,
            ":sk": "PROJECT#",
          },
          ScanIndexForward: false,
        }),
      );
      return (res.Items ?? []).map((item) => projectFromRow(item as MemoryRow));
    },
    async getWallet(ownerId) {
      const k = Keys.wallet(ownerId);
      const res = await client().send(
        new GetCommand({ TableName: table(), Key: k }),
      );
      if (!res.Item) {
        return {
          ownerId,
          available: 0,
          held: 0,
          updatedAt: new Date().toISOString(),
        };
      }
      return {
        ownerId,
        available: Number(res.Item.available ?? 0),
        held: Number(res.Item.held ?? 0),
        updatedAt: String(res.Item.updatedAt ?? new Date().toISOString()),
      };
    },
  };
}

let defaultStore: StudioStore | undefined;

export function getStore(): StudioStore {
  if (!defaultStore) {
    defaultStore =
      process.env.AUTH_TEST_MODE === "true" ||
      process.env.STUDIO_TABLE_NAME === "sumudo27-studio-local"
        ? createMemoryStore()
        : createDynamoStore();
  }
  return defaultStore;
}

export function setStore(store: StudioStore): void {
  defaultStore = store;
}

export function resetStore(): void {
  defaultStore = undefined;
}
