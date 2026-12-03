# Trading Tx Service

A small Node.js and Express API for trading transactions, used to demonstrate deploying a container to Docker on Linux with Octopus Deploy.

## How it gets to production

1. A push to `main` runs the **Build and deploy** GitHub Actions workflow.
2. The workflow runs the tests, then builds and pushes `ghcr.io/robpearson/docker-trading-tx-service:<version>`.
3. It logs in to Octopus Deploy with OIDC, pushes build information, creates a release in the **Trading Tx Service** project and deploys it to Development.
4. Octopus promotes the release from Development to Staging and Production. Production needs an approval.

On each Linux server, Octopus replaces the environment's container, runs the new image and calls `/health` to check it started.

| Environment | Server | Container | Port |
|---|---|---|---|
| Development | Non-prod Linux server | `trading-tx-service-development` | 8080 |
| Staging | Non-prod Linux server | `trading-tx-service-staging` | 8081 |
| Production | Production Linux server | `trading-tx-service-production` | 8080 |

## Pull request environments

Every pull request gets its own short-lived test environment in Octopus.

1. Opening or pushing to a PR runs the **Pull request environment** workflow. It runs the tests and pushes `ghcr.io/robpearson/docker-trading-tx-service:1.1.0-pr.<number>.<run>.<attempt>`.
2. It creates the ephemeral environment `pr-<number>` under the **Pull Requests** parent environment, creates a release in the **Pull Requests** channel and deploys it.
3. Before the first deployment, Octopus runs the **Provision PR environment** runbook, which creates the PR's database (simulated).
4. The PR's container `trading-tx-service-pr-<number>` runs on the non-prod Linux server on port `9000 + <number>`.
5. Closing or merging the PR runs **Remove pull request environment**. Octopus runs the **Deprovision PR environment** runbook to remove the container and database, then deletes the environment.

## API

| Method | Path | Description |
|---|---|---|
| `GET` | `/` | Service name, version and environment |
| `GET` | `/health` | Health check used by the deployment smoke test |
| `GET` | `/transactions` | List transactions, optionally filtered with `?status=PENDING` or `?status=SETTLED` |
| `GET` | `/transactions/:id` | Get one transaction |
| `POST` | `/trade` | Create a pending transaction (`pair`, `side`, `amount`) |

## Run it locally

```bash
npm install
npm test
npm start            # http://localhost:3000
```

Or with Docker:

```bash
docker build -t trading-tx-service .
docker run --rm -p 3000:3000 -e APP_VERSION=local trading-tx-service
```
