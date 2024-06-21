export interface GameDomainV2 {
  id: number
  visibleId: string
  playerList: PlayerList
  currentRoundNumber: number
  active: boolean
  // TODO: mysql -> req'd
  createdAt?: number
  updatedAt?: number
}

export interface PlayerList {
  [index: number]: PlayerScore
}

interface PlayerScore {
  userId: number
  gameScore: number
}
