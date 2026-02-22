# Stage 1: Build the TypeScript code
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

# Stage 2: Run the compiled JavaScript
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
# Only install production dependencies to keep the image small
RUN npm install --omit=dev
COPY --from=builder /app/dist ./dist

CMD ["npm", "start"]