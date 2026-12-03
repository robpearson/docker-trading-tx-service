FROM node:22-alpine
LABEL org.opencontainers.image.source="https://github.com/robpearson/docker-trading-tx-service"
LABEL org.opencontainers.image.description="Trading Tx Service, deployed to Docker on Linux by Octopus Deploy"

WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY app.js ./

ENV PORT=3000
EXPOSE 3000
USER node
CMD ["node", "app.js"]
