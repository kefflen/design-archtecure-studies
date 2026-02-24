import { defineConfig } from 'drizzle-kit'

export default defineConfig({
  schema: './src/libs/drizzle/schema.ts',
  out: './drizzle',
  dialect: 'sqlite',
  dbCredentials: {
    // Points directly to the file created by better-sqlite3
    url: 'sqlite.db', 
  },
})