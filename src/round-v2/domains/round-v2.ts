export interface RoundDomainV2 {
  id: number
  gameVisibleId: string
  roundNumber: number
  currentPlayerIndex: number
  deck: number[]
  visibleCardId: number
  // TODO: mysql -> req'd
  createdAt?: number
  updatedAt?: number
}