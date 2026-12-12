import { describe, expect, it } from "vitest";
import * as cdk from "aws-cdk-lib";
import { Template } from "aws-cdk-lib/assertions";
import { Sumudo27Stack } from "./sumudo27-stack.js";

describe("Sumudo27Stack S1", () => {
  it("synthesizes core foundation resources", () => {
    const app = new cdk.App();
    const stack = new Sumudo27Stack(app, "Sumudo27DevTest", {
      env: { region: "ap-south-1", account: "111111111111" },
      stage: "dev",
      budgetEmail: "founder@example.com",
    });

    const template = Template.fromStack(stack);

    template.resourceCountIs("AWS::Cognito::UserPool", 1);
    template.resourceCountIs("AWS::Cognito::UserPoolClient", 1);
    template.resourceCountIs("AWS::DynamoDB::Table", 1);
    template.resourceCountIs("AWS::ApiGatewayV2::Api", 1);
    template.resourceCountIs("AWS::CloudFront::Distribution", 1);
    template.resourceCountIs("AWS::Budgets::Budget", 1);

    template.hasResourceProperties("AWS::Cognito::UserPool", {
      AdminCreateUserConfig: {
        AllowAdminCreateUserOnly: true,
      },
    });

    template.hasResourceProperties("AWS::Logs::LogGroup", {
      RetentionInDays: 14,
    });

    template.hasResourceProperties("AWS::DynamoDB::Table", {
      BillingMode: "PAY_PER_REQUEST",
    });
  });
});
