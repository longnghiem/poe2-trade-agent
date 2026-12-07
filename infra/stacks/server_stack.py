"""AWS permissions around the shared opisuomea.org server that runs poe2-trade-agent with Docker Compose."""

from aws_cdk import CfnOutput, Environment, Stack
from aws_cdk import aws_iam as iam
from constructs import Construct

# The IAM role of the opisuomea.org server. The Finnish learning app created it; this stack only adds to it.
SERVER_ROLE_NAME = "fin-app-ec2-bedrock"
# The opisuomea.org server.
SERVER_INSTANCE_ID = "i-040ef44721301053c"
# Only workflow runs of this repository's main branch may deploy. GitHub names the repository by owner and repository
# ids as well as names (its immutable subject format), so a renamed or re-created repository can't take over the role.
GITHUB_DEPLOY_SUBJECT = (
    "repo:longnghiem@3630009/poe2-trade-agent@1463897676:ref:refs/heads/main"
)


class ServerStack(Stack):
    """Lets the shared server read this app's settings, and GitHub Actions deploy to it through SSM."""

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

        # AWS trusts the short-lived tokens GitHub signs for each workflow run. One provider per account.
        github = iam.OidcProviderNative(
            self,
            "GithubOidc",
            url="https://token.actions.githubusercontent.com",
            client_ids=["sts.amazonaws.com"],
        )
        deploy_role = iam.Role(
            self,
            "GithubDeployRole",
            role_name="poe2-trade-agent-github-deploy",
            description="GitHub Actions deploys poe2-trade-agent to the opisuomea.org server through SSM",
            assumed_by=iam.WebIdentityPrincipal(
                github.oidc_provider_arn,
                conditions={
                    "StringEquals": {
                        "token.actions.githubusercontent.com:aud": "sts.amazonaws.com",
                        "token.actions.githubusercontent.com:sub": GITHUB_DEPLOY_SUBJECT,
                    }
                },
            ),
        )
        # Run a shell script on this one server.
        deploy_role.add_to_policy(
            iam.PolicyStatement(
                actions=["ssm:SendCommand"],
                resources=[
                    f"arn:aws:ec2:{self.region}:{self.account}:instance/{SERVER_INSTANCE_ID}",
                    f"arn:aws:ssm:{self.region}::document/AWS-RunShellScript",
                ],
            )
        )
        # Wait for the script and read its result. This action has no resource to limit it to.
        deploy_role.add_to_policy(
            iam.PolicyStatement(actions=["ssm:GetCommandInvocation"], resources=["*"])
        )

        # The GitHub repository variable AWS_DEPLOY_ROLE_ARN.
        CfnOutput(self, "DeployRoleArn", value=deploy_role.role_arn)
