const fs = require('fs');
const path = require('path');

const dbUrl = process.env.DATABASE_URL || '';
const schemaPath = path.join(__dirname, 'schema.prisma');
const pgSchemaPath = path.join(__dirname, 'schema.postgresql.prisma');

if (dbUrl.startsWith('postgres://') || dbUrl.startsWith('postgresql://')) {
  if (fs.existsSync(pgSchemaPath)) {
    fs.copyFileSync(pgSchemaPath, schemaPath);
    console.log('Prisma schema switched to PostgreSQL provider based on DATABASE_URL.');
  }
} else {
  console.log('Prisma schema using SQLite provider.');
}
