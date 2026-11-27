FROM node:22-bookworm-slim
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY public public
COPY migrations migrations
COPY server server
ENV NODE_ENV=production
USER node
EXPOSE 3000
CMD ["node","server/main.mjs"]
