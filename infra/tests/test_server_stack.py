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


def test_server_stack_creates_only_a_policy(template: Template) -> None:
    # No server, disk or IP of its own: those would cost money every month.
    resource_types = {
        resource["Type"] for resource in template.to_json()["Resources"].values()
    }
    assert resource_types == {"AWS::IAM::Policy"}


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
