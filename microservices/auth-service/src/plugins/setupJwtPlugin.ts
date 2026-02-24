import fastifyJwt from '@fastify/jwt'
import 'fastify'
import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify'
import { parsedEnv } from '../env.js'
import fastifyCoockies from '@fastify/cookie'

type request = FastifyRequest
type reply = FastifyReply
type payload = {
  userId: string
  userName: string
  role: 'USER' | 'ADMIN'
}
export const setupJwtPlugin = (fastifyInstance: FastifyInstance) => {
  fastifyInstance.register(fastifyJwt, {
    secret: parsedEnv.JWT_SECRET,
    sign: {
      expiresIn: parsedEnv.EXPIRATION_TIME_HOURS * 60 * 60,
    },
    cookie: {
      cookieName: 'cookie-token',
      signed: true,
    },
  })

  fastifyInstance.register(fastifyCoockies, {
    secret: parsedEnv.COOKIE_SECRET,
    hook: 'onRequest',
    parseOptions: {
      path: '/',
      httpOnly: true,
      maxAge: parsedEnv.EXPIRATION_TIME_HOURS * 60 * 60,
    }
  })

  fastifyInstance.decorate(
    'authenticate',
    async (request: request, reply: reply) => {
      try {
        await request.jwtVerify()
      } catch (err) {
        reply.send(err)
      }
    },
  )
}

declare module 'fastify' {
  interface FastifyInstance {
    authenticate(request: FastifyRequest, reply: FastifyReply): Promise<void>
    adminAuthenticate(
      request: FastifyRequest,
      reply: FastifyReply,
    ): Promise<void>
  }
}

declare module '@fastify/jwt' {
  interface FastifyJWT {
    payload: payload
    user: payload
  }
}
