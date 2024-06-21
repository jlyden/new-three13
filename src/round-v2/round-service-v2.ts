import { ApiError, cardNotFoundError } from '../commons/errors/api-error'
import { getFromCache, getNextId, saveToCache } from '../commons/utils'
import { getShuffledDeck } from '../deck-v2/deck-v2'
import { dealHands } from '../hand-v2/hand-service-v2'
import { RoundDomainV2 } from './domains/round-v2'

interface CardsOnTable {
  visibleCardId: number
  deck: number[]
}

const RAN_OUT_OF_CARDS = 'ran out of cards in deck'

export function createRound(
  gameId: number,
  roundNumber: number,
  currentPlayerIndex: number,
  playerIds: number[]
) {
  const id = getNextId('round')
  let deck = getShuffledDeck()
  let visibleCardId = 0
  const round: RoundDomainV2 = {
    id,
    gameId,
    roundNumber,
    currentPlayerIndex,
    deck,
    visibleCardId,
  }

  deck = dealHands(round, playerIds);

  ({ visibleCardId, deck } = getNextCardId(deck))
  const updatedRound = {
    ...round,
    deck,
    visibleCardId,
  }

  saveRound(updatedRound)
}

export function getRound(id: number): RoundDomainV2 {
  const cacheKey = generateRoundCacheKey(id)
  return getFromCache(cacheKey) as RoundDomainV2
}

function getNextCardId(deck: number[]): CardsOnTable {
  const nextCardId = deck.pop()
  if (!nextCardId) {
    const message = 'getNextCardId: ' + RAN_OUT_OF_CARDS;
    throw new ApiError({ ...cardNotFoundError, message });
  }
  return {
    visibleCardId: nextCardId,
    deck
  }
}

function saveRound(round: RoundDomainV2) {
  const cacheKey = generateRoundCacheKey(round.id)
  saveToCache(cacheKey, round)
}

function generateRoundCacheKey(id: number) {
  return `round-${id}`
}
