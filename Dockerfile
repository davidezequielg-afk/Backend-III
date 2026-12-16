FROM node:22-alpine AS deps

WORKDIR /app

COPY package*.json ./
RUN npm ci --omit=dev

FROM node:22-alpine

WORKDIR /app

COPY --from=deps /app/node_modules ./node_modules
COPY package*.json ./
COPY src ./src

RUN mkdir -p uploads logs && chown node:node uploads logs

USER node

ENV NODE_ENV=production \
    PORT=3000 \
    UPLOADS_DIR=uploads

EXPOSE 3000

CMD ["npm", "start"]