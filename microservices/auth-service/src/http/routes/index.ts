import type { FastifyZodProvider } from '../../plugins/setupZodSwaggerPlugin.js'
import { authRoutes } from './auth.routes.js'

export const routes = (app: FastifyZodProvider) => {
  app.get('/health', () => 'OK')

  app.register(authRoutes, {
    prefix: '/auth',
  })
}
