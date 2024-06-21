export interface RoundDomainV2 {
  id: number
  gameId: number
  roundNumber: number
  currentPlayerIndex: number
  deck: number[]
  visibleCardId: number
  // TODO: mysql -> req'd
  createdAt?: number
  updatedAt?: number
}