# Built with Node, the posts' dates read from the git history; served by nginx alone.
FROM node:18-bookworm-slim AS build

RUN apt-get update && \
    apt-get -y install --no-install-recommends git ca-certificates && \
    rm -rf /var/lib/apt/lists/*

COPY . blog
WORKDIR blog

ARG HTTP_PREFIX
ENV HTTP_PREFIX $HTTP_PREFIX

# BuildKit leaves the context's .git out: the history is cloned again.
RUN git clone --bare https://github.com/josselinbuils/blog.git .git && \
    git config --local --bool core.bare false && \
    git reset -q HEAD -- . && \
    yarn install --emoji --frozen-lockfile --no-progress && \
    NODE_ENV=production yarn build

FROM nginx:1.27-alpine

ARG HTTP_PREFIX
ENV HTTP_PREFIX $HTTP_PREFIX

COPY --from=build /blog/dist /blog/dist
COPY nginx/templates/default.conf.template /etc/nginx/templates/default.conf.template
