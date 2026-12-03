"""The EC2 server that runs poe2-trade-agent with Docker Compose."""

from aws_cdk import Environment, Stack
from aws_cdk import aws_iam as iam
from constructs import Construct

# The IAM role of the opisuomea.org server. The Finnish learning app created it; this stack only adds to it.
SERVER_ROLE_NAME = "fin-app-ec2-bedrock"


class ServerStack(Stack):
    """Lets the shared server read this app's settings from Parameter Store."""

    def __init__(
        self, scope: Construct, construct_id: str, *, env: Environment
    ) -> None:
        super().__init__(scope, construct_id, env=env)
        server_role = iam.Role.from_role_name(self, "ServerRole", SERVER_ROLE_NAME)
        # The deploy writes the app's .env on the server from the /poe2-trade-agent/env parameter.
        iam.Policy(
            self,
            "ReadAppParameters",
            roles=[server_role],
            statements=[
                iam.PolicyStatement(
                    actions=["ssm:GetParameter"],
                    resources=[
                        f"arn:aws:ssm:{self.region}:{self.account}:parameter/poe2-trade-agent/*"
                    ],
                )
            ],
        )
