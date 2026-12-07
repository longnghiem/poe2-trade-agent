# infra

The AWS parts of poe2-trade-agent, made with the AWS CDK (Python). The app runs on the opisuomea.org server, which the
Finnish learning app made: `stacks/server_stack.py` lets that server's IAM role read this app's settings, and lets
GitHub Actions deploy to the server.

## Commands (in `infra/`)

```bash
uv sync                      # install the CDK library
uv run pytest                # test the stack without AWS
uv run ruff check --fix . && uv run ruff format . && uv run mypy .
npx aws-cdk@2 diff           # what a deploy would change
npx aws-cdk@2 deploy         # create or update the stack
```

- Uses your default AWS CLI profile. For another one, add `--profile <name>`.
- GitHub deploy role `poe2-trade-agent-github-deploy`: only workflow runs on `main` of this repository may use it, without
  stored AWS keys (OIDC). It may only run shell scripts on the opisuomea.org server through SSM.
- The deploy's output `DeployRoleArn` is the GitHub repository variable `AWS_DEPLOY_ROLE_ARN`.
- `npx aws-cdk@2 destroy` removes only this app's permissions and the GitHub login; the server isn't part of the stack.
- Cost: $0. The server, its disk and its IP are paid for by the Finnish learning app.