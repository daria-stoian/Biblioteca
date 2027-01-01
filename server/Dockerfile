# Imaginea API-ului BiblioWeb (Express + Prisma)
FROM node:22-alpine

# Prisma are nevoie de OpenSSL pe Alpine
RUN apk add --no-cache openssl

WORKDIR /app

# Intai doar dependintele: stratul acesta se refoloseste cat timp package*.json nu se schimba
COPY package*.json ./
COPY prisma ./prisma
RUN npm ci

# Apoi restul codului
COPY . .
RUN npx prisma generate

ENV NODE_ENV=production
EXPOSE 3000

# Verifica periodic daca API-ul si baza de date raspund
HEALTHCHECK --interval=10s --timeout=3s --start-period=20s --retries=5 \
  CMD wget -qO- http://localhost:3000/api/health || exit 1

# La pornire: aplica migrarile, completeaza datele de baza (seed-ul nu dubleaza nimic), porneste serverul
CMD ["sh", "-c", "npx prisma migrate deploy && node prisma/seed.js && node src/server.js"]
