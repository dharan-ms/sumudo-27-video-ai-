#!/usr/bin/env node
import "source-map-support/register.js";
import * as cdk from "aws-cdk-lib";
import { Sumudo27Stack } from "../lib/sumudo27-stack.js";

const app = new cdk.App();

const stage = String(app.node.tryGetContext("stage") ?? "dev");
const stackName = String(
  app.node.tryGetContext("stackName") ??
    (stage === "prod" ? "Sumudo27Prod" : "Sumudo27Dev"),
);
const budgetEmail = app.node.tryGetContext("budgetEmail") as string | undefined;

new Sumudo27Stack(app, stackName, {
  env: {
    account: process.env.CDK_DEFAULT_ACCOUNT,
    region: process.env.CDK_DEFAULT_REGION ?? "ap-south-1",
  },
  stage,
  ...(typeof budgetEmail === "string" && budgetEmail.length > 0
    ? { budgetEmail }
    : {}),
  description: `Sumudo27 ${stage} foundation (S1) — do not deploy without founder approval`,
});

app.synth();
