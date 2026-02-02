#!/bin/sh

# Correction des fins de ligne Windows (CRLF) au cas où
sed -i 's/\r$//' "$0"

# On attend que la base de données soit prête
echo "⏳ Waiting for Postgres..."
while ! nc -z postgres 5432; do
  sleep 1
done
echo "✅ Postgres is ready!"

# On installe les dépendances si node_modules n'existe pas ou est incomplet
if [ ! -d "node_modules" ]; then
  echo "📦 Installing dependencies..."
  npm install
fi

# On génère le client Prisma
echo "fw Generating Prisma Client..."
npx prisma generate

# On applique les migrations
echo "fw Running Migrations..."
npx prisma migrate deploy

# On lance le serveur en mode DEV (important !)
echo "🚀 Starting Server..."
npm run dev
