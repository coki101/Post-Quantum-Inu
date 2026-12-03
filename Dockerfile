# Build original art in a Linux Mesa environment, then ship only the web runtime.
FROM node:22-bookworm-slim AS build
WORKDIR /app
RUN apt-get update && apt-get install -y --no-install-recommends python3 python3-pil python3-numpy libegl1 libgl1 libgl1-mesa-dri && rm -rf /var/lib/apt/lists/*
COPY . .
RUN npm ci && npm run art && npm run build && npm test
FROM node:22-bookworm-slim
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /app/package.json /app/package-lock.json ./
COPY --from=build /app/server ./server
COPY --from=build /app/public ./public
EXPOSE 3000
USER node
CMD ["npm","start"]
