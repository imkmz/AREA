FROM node:18-alpine

WORKDIR /app

RUN apk add --no-cache python3 make g++ openssl libc6-compat netcat-openbsd

COPY package*.json ./
RUN npm install

RUN npm rebuild bcrypt --build-from-source

COPY . .

COPY entrypoint.sh /entrypoint.sh
RUN chmod +x /entrypoint.sh

EXPOSE 8080

ENTRYPOINT ["/entrypoint.sh"]
