export function getIndexOfRoundFirstPlayer(roundNumber: number, playerCount: number): number {
  const transformer = 3 - playerCount
  return (roundNumber - transformer) % playerCount
}

export function getNextPlayerIndex(currentPlayerIndex: number, playerCount: number): number {
  return (currentPlayerIndex + 1) % playerCount
}
