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
  'user.logged-in': {
    name: string
    email: string
    role: string
    token: string
  }
}
