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

## API

| Method | Path | Description |
|---|---|---|
| `GET` | `/` | Service name, version and environment |
| `GET` | `/health` | Health check used by the deployment smoke test |
| `GET` | `/transactions` | List transactions |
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
