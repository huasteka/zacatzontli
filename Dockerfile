# syntax=docker/dockerfile:1

FROM node:24-slim

ENV APP_HOME=/home/zacatzontli/app

WORKDIR ${APP_HOME}

# Safe by default: production refuses to start without its secret. Compose asks for development.
ENV NODE_ENV=production

COPY . .

# `postinstall` generates the API docs into assets/, so the sources must be copied first.
RUN npm ci --omit=dev && npm cache clean --force

# Sails needs a writable temp directory; everything else stays owned by root.
RUN mkdir -p .tmp && chown node:node .tmp

USER node

EXPOSE 1337

CMD ["node", "app.js"]
