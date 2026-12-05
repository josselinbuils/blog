# syntax=docker/dockerfile:1

ARG NODE_VERSION=26.14

# Built with Node.js, the posts' dates read from the git history; served by
# nginx alone.
FROM node:${NODE_VERSION}-slim AS build
RUN apt-get update && \
    apt-get -y install --no-install-recommends git ca-certificates && \
    rm -rf /var/lib/apt/lists/*
WORKDIR /blog
# Node.js 26 no longer ships Corepack. The version comes from packageManager.
COPY package.json ./
RUN npm install --global "$(node -p "require('./package.json').packageManager")"
COPY .pnpmfile.mjs pnpm-lock.yaml pnpm-workspace.yaml ./
# Lifecycle scripts are skipped: "prepare" runs husky, a dev dependency
RUN --mount=type=cache,id=pnpm,target=/pnpm-store \
    pnpm install --frozen-lockfile --ignore-scripts --store-dir /pnpm-store
COPY . .
ARG HTTP_PREFIX
# BuildKit leaves the context's .git out: the history is cloned again.
RUN git clone --bare https://github.com/josselinbuils/blog.git .git && \
    git config --local --bool core.bare false && \
    git reset -q HEAD -- . && \
    NODE_ENV=production pnpm build

FROM nginx:1.30-alpine
ARG HTTP_PREFIX
ENV HTTP_PREFIX=$HTTP_PREFIX
COPY --from=build /blog/dist /blog/dist
COPY nginx/templates/default.conf.template /etc/nginx/templates/default.conf.template
