import bcrypt from 'bcrypt'
import { eq } from 'drizzle-orm'
import crypto from 'node:crypto'
import z from 'zod'
import { parsedEnv } from '../../env.js'
import { db } from '../../libs/drizzle/connection.js'
import {
  insertUserSchema,
  type NewUser,
  usersTable,
} from '../../libs/drizzle/schema.js'
import type { FastifyZodProvider } from '../../plugins/setupZodSwaggerPlugin.js'

export const authRoutes = (app: FastifyZodProvider) => {
  app.post(
    '/register',
    {
      schema: {
        body: z.object({
          name: z.string(),
          email: z.string(),
          password: z.string(),
        }),
      },
    },
    async (request, reply) => {
      const { name, email, password } = request.body

      const hashedPassword = await bcrypt.hash(password, 10)

      const user: NewUser = {
        id: crypto.randomUUID(),
        name,
        email,
        passwordHash: hashedPassword,
        role: 'USER',
      }

      insertUserSchema.parse(user)

      const [newUser] = await db.insert(usersTable).values(user).returning()

      app.kafka.publish('user.create', {
        id: newUser.id,
        email: newUser.email,
        name: newUser.name,
        role: newUser.role,
      })

      return reply.status(201).send(newUser)
    },
  )

  app.post(
    '/login',
    {
      schema: {
        body: z.object({
          email: z.string(),
          password: z.string(),
        }),
      },
    },
    async (request, reply) => {
      const { email, password } = request.body

      const [user] = await db
        .select()
        .from(usersTable)
        .where(eq(usersTable.email, email))
        .limit(1)

      if (!user) {
        return reply.code(401).send({ message: 'Invalid credentials' })
      }

      const passwordMatch = await bcrypt.compare(password, user.passwordHash)
      if (!passwordMatch) {
        return reply.code(401).send({ message: 'Invalid credentials' })
      }

      const jwt = app.jwt.sign(
        {
          userId: user.id,
          role: 'USER',
          userName: user.name,
        },
        { expiresIn: parsedEnv.EXPIRATION_TIME_HOURS * 60 * 60 },
      )

      reply.setCookie('cookie-token', jwt)

      return { jwt }
    },
  )
}
