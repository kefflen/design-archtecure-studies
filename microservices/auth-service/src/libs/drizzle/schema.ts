import { sqliteTable, text } from 'drizzle-orm/sqlite-core'
import { createInsertSchema, createSelectSchema } from 'drizzle-zod'
import crypto from 'node:crypto'

export const USER_ROLES = ['USER', 'ADMIN'] as const
export type UserRole = typeof USER_ROLES

export const usersTable = sqliteTable('users', {
  id: text('id')
    .$defaultFn(() => crypto.randomUUID())
    .primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  role: text('role', { enum: USER_ROLES }).default('USER').notNull(),
  createdAt: text('created_at')
    .$defaultFn(() => new Date().toISOString())
    .notNull(),
})

export const insertUserSchema = createInsertSchema(usersTable)
export const selectUserSchema = createSelectSchema(usersTable)

export type User = typeof usersTable.$inferSelect
export type NewUser = typeof usersTable.$inferInsert