#!/bin/sh
# Deploys one commit of the app on the opisuomea.org server. The deploy workflow downloads this file into
# /opt/poe2-trade-agent and runs it there through AWS SSM, as root:
#   sh /opt/poe2-trade-agent/deploy.sh <owner/repository> <commit>
set -eu
repository="$1"
commit="$2"
cd "$(dirname "$0")"
# SSM runs commands without HOME, and the docker command keeps its settings in $HOME/.docker.
export HOME="${HOME:-/root}"
# New files are readable by root only: .env holds the passwords.
umask 077

curl -fsSL "https://raw.githubusercontent.com/$repository/$commit/compose.prod.yml" -o compose.prod.yml
# The settings are kept in Parameter Store. Written to a new file first, so a failed read keeps the old .env.
aws ssm get-parameter --name /poe2-trade-agent/env --with-decryption \
  --query Parameter.Value --output text --region eu-north-1 > .env.new
# On a line of its own, even if the stored settings don't end with a newline.
printf '\nIMAGE_TAG=%s\n' "$commit" >> .env.new
mv .env.new .env

docker compose -f compose.prod.yml pull
docker compose -f compose.prod.yml up -d --remove-orphans
# Older images of the app aren't needed any more, and the server's disk is small.
docker image prune -af
docker compose -f compose.prod.yml ps