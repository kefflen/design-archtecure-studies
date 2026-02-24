export type authTopics = {
  'user.create': {
    id: string
    name: string
    email: string
    role: string
  }
  'user.update': {
    id: string
    name: string
    email: string
    role: string
  }
  'user.delete': {
    id: string
  }
  'user.login': {
    email: string
    password: string
    token: string
  }
}
