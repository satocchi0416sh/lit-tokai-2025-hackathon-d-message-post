#!/bin/sh

# Wait for database to be ready
echo "Waiting for database..."
while ! nc -z db 5432; do
  sleep 1
done
echo "Database is ready!"

# Database migrations are now handled manually
# Uncomment the line below if you want automatic migrations
# npm run db:push

# Start the application
echo "Starting application..."
exec "$@"