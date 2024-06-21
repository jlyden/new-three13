import { customAlphabet } from 'nanoid'

const CUSTOM_ALPHABET = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
const ID_LENGTH = 10;

export function generateVisibleId(): string {
  const nanoid = customAlphabet(CUSTOM_ALPHABET, ID_LENGTH)
  return nanoid()
}