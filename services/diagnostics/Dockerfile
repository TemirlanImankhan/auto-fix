FROM node:22-bookworm-slim
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev --ignore-scripts && npm cache clean --force
COPY services/diagnostics/*.mjs ./services/diagnostics/
ENV NODE_ENV=production PORT=3100
USER node
EXPOSE 3100
CMD ["node", "services/diagnostics/server.mjs"]
