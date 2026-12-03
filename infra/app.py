"""The CDK app: `cdk synth` and `cdk deploy` run this file (see cdk.json)."""

import os

from aws_cdk import App, Environment

from stacks.server_stack import ServerStack

app = App()
# The account comes from your AWS CLI profile; the CDK CLI sets CDK_DEFAULT_ACCOUNT.
ServerStack(
    app,
    "Poe2TradeAgentServer",
    env=Environment(account=os.environ["CDK_DEFAULT_ACCOUNT"], region="eu-north-1"),
)
app.synth()
