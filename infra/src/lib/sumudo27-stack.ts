import * as cdk from "aws-cdk-lib";
import * as apigwv2 from "aws-cdk-lib/aws-apigatewayv2";
import * as apigwIntegrations from "aws-cdk-lib/aws-apigatewayv2-integrations";
import * as apigwAuthorizers from "aws-cdk-lib/aws-apigatewayv2-authorizers";
import * as budgets from "aws-cdk-lib/aws-budgets";
import * as cloudfront from "aws-cdk-lib/aws-cloudfront";
import * as origins from "aws-cdk-lib/aws-cloudfront-origins";
import * as cognito from "aws-cdk-lib/aws-cognito";
import * as dynamodb from "aws-cdk-lib/aws-dynamodb";
import * as iam from "aws-cdk-lib/aws-iam";
import * as lambda from "aws-cdk-lib/aws-lambda";
import * as logs from "aws-cdk-lib/aws-logs";
import * as s3 from "aws-cdk-lib/aws-s3";
import * as cloudwatch from "aws-cdk-lib/aws-cloudwatch";
import { Construct } from "constructs";
import * as path from "node:path";
import { fileURLToPath } from "node:url";
import { execSync } from "node:child_process";
import * as fs from "node:fs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.join(__dirname, "../../..");
const apiDistDir = path.join(repoRoot, "apps/api/dist");

function ensureApiBundle(): void {
  const marker = path.join(apiDistDir, "handler.js");
  if (fs.existsSync(marker) && process.env.SUMUDO27_SKIP_API_BUNDLE === "1") {
    return;
  }
  fs.mkdirSync(apiDistDir, { recursive: true });
  execSync("corepack pnpm --filter @sumudo27/shared build", {
    cwd: repoRoot,
    stdio: "inherit",
  });
  execSync("corepack pnpm --filter @sumudo27/api build", {
    cwd: repoRoot,
    stdio: "inherit",
  });
  if (!fs.existsSync(marker)) {
    throw new Error(`API bundle missing at ${marker}`);
  }
}

export type Sumudo27StackProps = cdk.StackProps & {
  stage: string;
  budgetEmail?: string;
};

export class Sumudo27Stack extends cdk.Stack {
  constructor(scope: Construct, id: string, props: Sumudo27StackProps) {
    super(scope, id, props);

    const stage = props.stage;
    const namePrefix = `sumudo27-${stage}`;

    // --- Cognito (self-signup disabled until S6) ---
    const userPool = new cognito.UserPool(this, "UserPool", {
      userPoolName: `${namePrefix}-users`,
      selfSignUpEnabled: false,
      signInAliases: { email: true },
      autoVerify: { email: true },
      standardAttributes: {
        email: { required: true, mutable: true },
      },
      mfa: cognito.Mfa.OPTIONAL,
      mfaSecondFactor: { sms: false, otp: true },
      passwordPolicy: {
        minLength: 12,
        requireLowercase: true,
        requireUppercase: true,
        requireDigits: true,
        requireSymbols: true,
      },
      accountRecovery: cognito.AccountRecovery.EMAIL_ONLY,
      removalPolicy:
        stage === "prod" ? cdk.RemovalPolicy.RETAIN : cdk.RemovalPolicy.DESTROY,
    });

    const userPoolClient = userPool.addClient("SpaClient", {
      userPoolClientName: `${namePrefix}-spa`,
      authFlows: {
        userSrp: true,
        userPassword: false,
      },
      generateSecret: false,
      preventUserExistenceErrors: true,
      accessTokenValidity: cdk.Duration.hours(1),
      idTokenValidity: cdk.Duration.hours(1),
      refreshTokenValidity: cdk.Duration.days(30),
    });

    new cognito.CfnUserPoolGroup(this, "AdminGroup", {
      userPoolId: userPool.userPoolId,
      groupName: "admin",
      description: "Global platform administrators",
    });

    new cognito.CfnUserPoolGroup(this, "StaffGroup", {
      userPoolId: userPool.userPoolId,
      groupName: "staff",
      description: "Global platform staff",
    });

    // --- S3 web (private) + CloudFront OAC ---
    const webBucket = new s3.Bucket(this, "WebBucket", {
      blockPublicAccess: s3.BlockPublicAccess.BLOCK_ALL,
      encryption: s3.BucketEncryption.S3_MANAGED,
      enforceSSL: true,
      versioned: true,
      removalPolicy:
        stage === "prod" ? cdk.RemovalPolicy.RETAIN : cdk.RemovalPolicy.DESTROY,
      autoDeleteObjects: stage !== "prod",
    });

    const mediaBucket = new s3.Bucket(this, "MediaBucket", {
      blockPublicAccess: s3.BlockPublicAccess.BLOCK_ALL,
      encryption: s3.BucketEncryption.S3_MANAGED,
      enforceSSL: true,
      versioned: true,
      removalPolicy:
        stage === "prod" ? cdk.RemovalPolicy.RETAIN : cdk.RemovalPolicy.DESTROY,
      autoDeleteObjects: stage !== "prod",
    });

    const responseHeadersPolicy = new cloudfront.ResponseHeadersPolicy(
      this,
      "SecurityHeaders",
      {
        responseHeadersPolicyName: `${namePrefix}-security-headers`,
        securityHeadersBehavior: {
          contentTypeOptions: { override: true },
          frameOptions: {
            frameOption: cloudfront.HeadersFrameOption.DENY,
            override: true,
          },
          referrerPolicy: {
            referrerPolicy:
              cloudfront.HeadersReferrerPolicy.STRICT_ORIGIN_WHEN_CROSS_ORIGIN,
            override: true,
          },
          strictTransportSecurity: {
            accessControlMaxAge: cdk.Duration.days(365),
            includeSubdomains: true,
            preload: true,
            override: true,
          },
          xssProtection: {
            protection: true,
            modeBlock: true,
            override: true,
          },
        },
      },
    );

    const distribution = new cloudfront.Distribution(this, "WebDistribution", {
      comment: `Sumudo27 ${stage} SPA`,
      defaultRootObject: "index.html",
      // Custom TLS policy applies only after attaching an ACM certificate (Route 53 later).
      defaultBehavior: {
        origin: origins.S3BucketOrigin.withOriginAccessControl(webBucket),
        viewerProtocolPolicy: cloudfront.ViewerProtocolPolicy.REDIRECT_TO_HTTPS,
        allowedMethods: cloudfront.AllowedMethods.ALLOW_GET_HEAD_OPTIONS,
        cachedMethods: cloudfront.CachedMethods.CACHE_GET_HEAD_OPTIONS,
        compress: true,
        responseHeadersPolicy,
      },
      errorResponses: [
        {
          httpStatus: 403,
          responseHttpStatus: 200,
          responsePagePath: "/index.html",
          ttl: cdk.Duration.minutes(1),
        },
        {
          httpStatus: 404,
          responseHttpStatus: 200,
          responsePagePath: "/index.html",
          ttl: cdk.Duration.minutes(1),
        },
      ],
    });

    // Tighten media CORS to CloudFront origin after distribution exists
    mediaBucket.addCorsRule({
      allowedMethods: [
        s3.HttpMethods.GET,
        s3.HttpMethods.PUT,
        s3.HttpMethods.POST,
        s3.HttpMethods.HEAD,
      ],
      allowedOrigins: [`https://${distribution.distributionDomainName}`],
      allowedHeaders: ["*"],
      exposedHeaders: ["ETag"],
      maxAge: 3000,
    });

    // --- DynamoDB studio single-table ---
    const studioTable = new dynamodb.Table(this, "StudioTable", {
      tableName: `${namePrefix}-studio`,
      partitionKey: { name: "pk", type: dynamodb.AttributeType.STRING },
      sortKey: { name: "sk", type: dynamodb.AttributeType.STRING },
      billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
      pointInTimeRecoverySpecification: {
        pointInTimeRecoveryEnabled: true,
      },
      encryption: dynamodb.TableEncryption.AWS_MANAGED,
      removalPolicy:
        stage === "prod" ? cdk.RemovalPolicy.RETAIN : cdk.RemovalPolicy.DESTROY,
    });

    studioTable.addGlobalSecondaryIndex({
      indexName: "GSI1",
      partitionKey: { name: "gsi1pk", type: dynamodb.AttributeType.STRING },
      sortKey: { name: "gsi1sk", type: dynamodb.AttributeType.STRING },
      projectionType: dynamodb.ProjectionType.ALL,
    });

    // --- API Lambda (Hono) ---
    const apiLogGroup = new logs.LogGroup(this, "ApiLogGroup", {
      logGroupName: `/aws/lambda/${namePrefix}-api`,
      retention: logs.RetentionDays.TWO_WEEKS,
      removalPolicy:
        stage === "prod" ? cdk.RemovalPolicy.RETAIN : cdk.RemovalPolicy.DESTROY,
    });

    // Bundle API with esbuild before asset staging (avoids CDK requiring global pnpm).
    ensureApiBundle();

    const apiFn = new lambda.Function(this, "ApiFunction", {
      functionName: `${namePrefix}-api`,
      runtime: lambda.Runtime.NODEJS_22_X,
      architecture: lambda.Architecture.ARM_64,
      timeout: cdk.Duration.seconds(29),
      memorySize: 512,
      logGroup: apiLogGroup,
      code: lambda.Code.fromAsset(apiDistDir),
      handler: "handler.handler",
      environment: {
        AWS_NODEJS_CONNECTION_REUSE_ENABLED: "1",
        STUDIO_TABLE_NAME: studioTable.tableName,
        MEDIA_BUCKET_NAME: mediaBucket.bucketName,
        COGNITO_USER_POOL_ID: userPool.userPoolId,
        COGNITO_CLIENT_ID: userPoolClient.userPoolClientId,
        COGNITO_ISSUER: `https://cognito-idp.${this.region}.amazonaws.com/${userPool.userPoolId}`,
        AUTH_TEST_MODE: "false",
      },
    });

    studioTable.grantReadWriteData(apiFn);
    mediaBucket.grantReadWrite(apiFn);

    const issuer = `https://cognito-idp.${this.region}.amazonaws.com/${userPool.userPoolId}`;

    const httpApi = new apigwv2.HttpApi(this, "HttpApi", {
      apiName: `${namePrefix}-http`,
      description: "Sumudo27 Hono API (S1)",
      corsPreflight: {
        allowHeaders: ["Authorization", "Content-Type", "X-Request-Id"],
        allowMethods: [
          apigwv2.CorsHttpMethod.GET,
          apigwv2.CorsHttpMethod.POST,
          apigwv2.CorsHttpMethod.PUT,
          apigwv2.CorsHttpMethod.PATCH,
          apigwv2.CorsHttpMethod.DELETE,
          apigwv2.CorsHttpMethod.OPTIONS,
        ],
        allowOrigins: [
          `https://${distribution.distributionDomainName}`,
          "http://localhost:5173",
        ],
        maxAge: cdk.Duration.days(1),
      },
    });

    const jwtAuthorizer = new apigwAuthorizers.HttpJwtAuthorizer(
      "CognitoJwt",
      issuer,
      {
        jwtAudience: [userPoolClient.userPoolClientId],
        identitySource: ["$request.header.Authorization"],
      },
    );

    const lambdaIntegration = new apigwIntegrations.HttpLambdaIntegration(
      "ApiIntegration",
      apiFn,
    );

    httpApi.addRoutes({
      path: "/health",
      methods: [apigwv2.HttpMethod.GET],
      integration: lambdaIntegration,
    });

    httpApi.addRoutes({
      path: "/{proxy+}",
      methods: [
        apigwv2.HttpMethod.GET,
        apigwv2.HttpMethod.POST,
        apigwv2.HttpMethod.PUT,
        apigwv2.HttpMethod.PATCH,
        apigwv2.HttpMethod.DELETE,
      ],
      integration: lambdaIntegration,
      authorizer: jwtAuthorizer,
    });

    // --- CloudWatch alarms ---
    const lambdaErrors = apiFn.metricErrors({
      period: cdk.Duration.minutes(5),
      statistic: "Sum",
    });

    new cloudwatch.Alarm(this, "ApiLambdaErrorsAlarm", {
      alarmName: `${namePrefix}-api-errors`,
      metric: lambdaErrors,
      threshold: 1,
      evaluationPeriods: 1,
      datapointsToAlarm: 1,
      treatMissingData: cloudwatch.TreatMissingData.NOT_BREACHING,
      alarmDescription: "Sumudo27 API Lambda errors > 0 in 5 minutes",
    });

    // --- AWS Budgets alerts ($100 / $150) ---
    if (props.budgetEmail) {
      new budgets.CfnBudget(this, "MonthlyBudget", {
        budget: {
          budgetName: `${namePrefix}-monthly`,
          budgetType: "COST",
          timeUnit: "MONTHLY",
          budgetLimit: { amount: 150, unit: "USD" },
        },
        notificationsWithSubscribers: [
          {
            notification: {
              comparisonOperator: "GREATER_THAN",
              notificationType: "ACTUAL",
              threshold: 100,
              thresholdType: "ABSOLUTE_VALUE",
            },
            subscribers: [
              { address: props.budgetEmail, subscriptionType: "EMAIL" },
            ],
          },
          {
            notification: {
              comparisonOperator: "GREATER_THAN",
              notificationType: "ACTUAL",
              threshold: 150,
              thresholdType: "ABSOLUTE_VALUE",
            },
            subscribers: [
              { address: props.budgetEmail, subscriptionType: "EMAIL" },
            ],
          },
        ],
      });
    } else {
      // Synth-safe placeholder: budget without subscribers still documents intent.
      // Wire budgetEmail via CDK context before deploy.
      new budgets.CfnBudget(this, "MonthlyBudget", {
        budget: {
          budgetName: `${namePrefix}-monthly`,
          budgetType: "COST",
          timeUnit: "MONTHLY",
          budgetLimit: { amount: 150, unit: "USD" },
        },
      });
    }

    // Deny accidental broad public access on buckets (defense in depth)
    webBucket.addToResourcePolicy(
      new iam.PolicyStatement({
        sid: "DenyInsecureTransport",
        effect: iam.Effect.DENY,
        principals: [new iam.AnyPrincipal()],
        actions: ["s3:*"],
        resources: [webBucket.bucketArn, webBucket.arnForObjects("*")],
        conditions: { Bool: { "aws:SecureTransport": "false" } },
      }),
    );

    // --- Outputs ---
    new cdk.CfnOutput(this, "CloudFrontUrl", {
      value: `https://${distribution.distributionDomainName}`,
    });
    new cdk.CfnOutput(this, "UserPoolId", { value: userPool.userPoolId });
    new cdk.CfnOutput(this, "UserPoolClientId", {
      value: userPoolClient.userPoolClientId,
    });
    new cdk.CfnOutput(this, "ApiUrl", {
      value: httpApi.apiEndpoint ?? "",
    });
    new cdk.CfnOutput(this, "StudioTableName", {
      value: studioTable.tableName,
    });
    new cdk.CfnOutput(this, "MediaBucketName", {
      value: mediaBucket.bucketName,
    });
    new cdk.CfnOutput(this, "WebBucketName", { value: webBucket.bucketName });
    new cdk.CfnOutput(this, "StackStage", { value: stage });
  }
}
