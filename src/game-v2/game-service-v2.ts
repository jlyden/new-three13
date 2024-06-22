import { game } from '../routes/game'
import { deleteFromCache, generateVisibleId, getFromCache, getNextId, saveToCache } from '../commons/utils'
import { createRound } from '../round-v2/round-service-v2'
import { GameDomainV2, PlayerList } from './domains/game-v2'

const GAME_STARTING_ROUND_NUMBER = 3

/**
 * Create new Game, including first round
 * return game.visibleId
 */
export function createGame(playerIds: number[], gameVisibleId?: string): string {
  const gameId = getNextId('game')
  const visibleId = gameVisibleId ?? generateVisibleId()
  const playerList = preparePlayerList(playerIds)
  
  const game: GameDomainV2 = {
    id: gameId,
    visibleId,
    playerList,
    currentRoundNumber: GAME_STARTING_ROUND_NUMBER,
    active: true,
  }
  saveGame(game)

  createRound(visibleId, GAME_STARTING_ROUND_NUMBER, playerIds)

  return visibleId
}

/**
 * Retrieve Game
 */
export function getGame(gameVisibleId: string): GameDomainV2 {
  const cacheKey = generateGameCacheKey(gameVisibleId)
  return getFromCache(cacheKey) as GameDomainV2
}

/**
 * Soft delete of Game
 */
export function makeGameInactive(gameVisibleId: string): void {
  const game = getGame(gameVisibleId)
  const updatedGame: GameDomainV2 = {
    ...game,
    active: false,
  }
  saveGame(updatedGame)
}

function saveGame(game: GameDomainV2) {
  const cacheKey = generateGameCacheKey(game.visibleId)
  saveToCache(cacheKey, game)
}

function preparePlayerList(playerIds: number[]): PlayerList {
  const playerList = {} as PlayerList
  playerIds.forEach((playerId, index) => {
    playerList[index] = {
      userId: playerId,
      gameScore: 0,
    }
  })

  return playerList
}

function generateGameCacheKey(gameVisibleId: string) {
  return `game-${gameVisibleId}`
}
