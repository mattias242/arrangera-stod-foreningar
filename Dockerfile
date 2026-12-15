# Klubbrum på egen server, VPS eller t.ex. Fly.io. Databasen (SQLite) ligger i volymen /data.
#   docker build -t arrangera .
#   docker run -p 8787:8787 -v arrangera-data:/data arrangera
FROM node:22-alpine
WORKDIR /app
COPY core ./core
COPY store ./store
COPY packs ./packs
COPY ui ./ui
COPY worker ./worker
COPY server/node.js ./server/node.js
ENV PORT=8787 DB_FILE=/data/klubbrum.sqlite NODE_ENV=production
RUN mkdir -p /data && chown node:node /data
USER node
VOLUME /data
EXPOSE 8787
CMD ["node", "--no-warnings", "server/node.js"]
