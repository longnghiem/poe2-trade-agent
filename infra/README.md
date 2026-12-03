# infra

The AWS parts of poe2-trade-agent, made with the AWS CDK (Python). The app runs on the opisuomea.org server, which the
Finnish learning app made: `stacks/server_stack.py` only lets that server's IAM role read this app's settings.

## Commands (in `infra/`)

```bash
uv sync                      # install the CDK library
uv run pytest                # test the stack without AWS
uv run ruff check --fix . && uv run ruff format . && uv run mypy .
npx aws-cdk@2 diff           # what a deploy would change
npx aws-cdk@2 deploy         # create or update the stack
```

- Uses your default AWS CLI profile. For another one, add `--profile <name>`.
- `npx aws-cdk@2 destroy` removes only this app's permissions; the server isn't part of the stack.
- Cost: $0. The server, its disk and its IP are paid for by the Finnish learning app.