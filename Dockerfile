FROM node:20-alpine

WORKDIR /app

COPY backend/package*.json ./backend/
RUN cd backend && npm install --omit=dev --no-audit --no-fund

COPY backend ./backend
COPY frontend ./frontend

WORKDIR /app/backend
RUN node scripts/seed.js

EXPOSE 4000
ENV PORT=4000

CMD ["node", "server.js"]
