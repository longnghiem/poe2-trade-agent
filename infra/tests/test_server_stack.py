"""Checks the CloudFormation template the server stack produces, without AWS."""

import pytest
from aws_cdk import App, Environment
from aws_cdk.assertions import Template

from stacks.server_stack import ServerStack


@pytest.fixture(scope="module")
def template() -> Template:
    app = App()
    stack = ServerStack(
        app, "TestServer", env=Environment(account="123456789012", region="eu-north-1")
    )
    return Template.from_stack(stack)


def test_server_stack_creates_only_iam_resources(template: Template) -> None:
    # No server, disk or IP of its own: those would cost money every month.
    resource_types = {
        resource["Type"] for resource in template.to_json()["Resources"].values()
    }
    assert resource_types == {
        "AWS::IAM::Policy",
        "AWS::IAM::Role",
        "AWS::IAM::OIDCProvider",
    }


def test_server_role_reads_only_app_parameters(template: Template) -> None:
    template.has_resource_properties(
        "AWS::IAM::Policy",
        {
            "Roles": ["fin-app-ec2-bedrock"],
            "PolicyDocument": {
                "Statement": [
                    {
                        "Action": "ssm:GetParameter",
                        "Effect": "Allow",
                        "Resource": "arn:aws:ssm:eu-north-1:123456789012:parameter/poe2-trade-agent/*",
                    }
                ]
            },
        },
    )


def test_github_oidc_provider_trusts_github_for_aws(template: Template) -> None:
    template.has_resource_properties(
        "AWS::IAM::OIDCProvider",
        {
            "Url": "https://token.actions.githubusercontent.com",
            "ClientIdList": ["sts.amazonaws.com"],
        },
    )


def test_deploy_role_trusts_only_main_branch_of_this_repo(template: Template) -> None:
    role = next(iter(template.find_resources("AWS::IAM::Role").values()))
    statements = role["Properties"]["AssumeRolePolicyDocument"]["Statement"]
    assert len(statements) == 1
    assert statements[0]["Action"] == "sts:AssumeRoleWithWebIdentity"
    assert statements[0]["Condition"] == {
        "StringEquals": {
            "token.actions.githubusercontent.com:aud": "sts.amazonaws.com",
            "token.actions.githubusercontent.com:sub": "repo:longnghiem@3630009/poe2-trade-agent@1463897676:ref:refs/heads/main",
        }
    }


def test_deploy_role_only_runs_shell_scripts_on_the_server(template: Template) -> None:
    template.has_resource_properties(
        "AWS::IAM::Policy",
        {
            "PolicyDocument": {
                "Statement": [
                    {
                        "Action": "ssm:SendCommand",
                        "Effect": "Allow",
                        "Resource": [
                            "arn:aws:ec2:eu-north-1:123456789012:instance/i-040ef44721301053c",
                            "arn:aws:ssm:eu-north-1::document/AWS-RunShellScript",
                        ],
                    },
                    {
                        "Action": "ssm:GetCommandInvocation",
                        "Effect": "Allow",
                        "Resource": "*",
                    },
                ]
            }
        },
    )
    assert "DeployRoleArn" in template.find_outputs("*")
