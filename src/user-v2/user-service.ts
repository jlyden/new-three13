import { getFromCache, getNextId, saveToCache } from '../commons/utils'
import { UserDomain } from './domains/user'

export function seedUsers(): void {
  const userNames = ['Alicia', 'Brendan', 'Ciara', 'Dominic', 'Eowyn', 'Finn'];

  userNames.forEach(name => {
    createUser(name)
  })
}

export function getUser(id: number): UserDomain {
  const cacheKey = generateUserCacheKey(id)
  return getFromCache(cacheKey) as UserDomain
}

function createUser(name: string) {
  const id = getNextId('user')
  const cacheKey = generateUserCacheKey(id)
  const newUser: UserDomain = {
    id,
    name,
  }
  saveToCache(cacheKey, newUser)
}

function generateUserCacheKey(id: number) {
  return `user-${id}`
}