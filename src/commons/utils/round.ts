export function assembleRoundId(gameId: string, roundNumber: number): string {
  return `${gameId}/${roundNumber}`;
}

export function splitRoundId(roundId: string) {
  if (!roundId.includes('/')) {
    throw new Error(`Invalid round id: ${roundId}`);
  }
  return roundId.split('/');
}