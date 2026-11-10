# @purpose Build Fastify từ workspace pnpm cho đường triển khai container Cloud Run cũ.
# @standards SEC-10, SEC-11 (không đóng gói bí mật); CC-04

FROM node:24-slim AS build
WORKDIR /workspace
RUN corepack enable
COPY . .
RUN pnpm install --frozen-lockfile
RUN pnpm --filter @classplay/server build

FROM node:24-slim AS runtime
WORKDIR /workspace
RUN corepack enable
COPY . .
RUN pnpm install --prod --frozen-lockfile
COPY --from=build /workspace/05-source/backend/server/dist ./05-source/backend/server/dist
ENV NODE_ENV=production HOST=0.0.0.0
EXPOSE 8080
USER node
CMD ["pnpm", "--filter", "@classplay/server", "start"]
