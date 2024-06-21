export interface UserDomain {
  id: number
  name: string
  // TODO: mysql -> req'd
  emailAddress?: string
  createdAt?: number
}