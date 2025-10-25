import { ApiError, badRequestError, cardNotFoundError, serverError } from '../commons/errors/api-error'
import { getFromCache, getIndexOfRoundFirstPlayer, getNextId, saveToCache } from '../commons/utils'
import { getNextPlayerIndex } from '../commons/utils/player'
import { getShuffledDeck } from '../deck-v2/deck-v2'
import { getGame } from '../game-v2/game-service-v2'
import { addCardToHand, dealHands, getHand, removeCardFromHand } from '../hand-v2/hand-service-v2'
import { RoundDomainV2 } from './domains/round-v2'

interface DeckCards {
  nextCardId: number
  deck: number[]
}

const RAN_OUT_OF_CARDS = 'ran out of cards in deck'

export enum DrawSource {
  DECK = 'deck',
  VISIBLE = 'visible',
}

export const EMPTY_CARD_ID = 0

export function createRound(
  gameVisibleId: string,
  roundNumber: number,
  playerIds: number[]
) {
  const roundId = getNextId('round')
  const currentPlayerIndex = getIndexOfRoundFirstPlayer(roundNumber, playerIds.length)
  const initialDeck = getShuffledDeck()
  let nextCardId = EMPTY_CARD_ID

  const round: RoundDomainV2 = {
    id: roundId,
    gameVisibleId,
    roundNumber,
    currentPlayerIndex,
    deck: initialDeck,
    visibleCardId: nextCardId,
  }

  let deck = dealHands(roundId, round.deck, round.roundNumber, playerIds);

  ({ nextCardId, deck } = getNextCardId(deck))
  const updatedRound = {
    ...round,
    deck,
    visibleCardId: nextCardId,
  }

  saveRound(updatedRound)

  // TODO: round-v1 returned visibleCard and nextPlayer - needed now?
}

export function getRound(gameVisibleId: string, roundNumber: number): RoundDomainV2 {
  const cacheKey = generateRoundCacheKey(gameVisibleId, roundNumber)
  return getFromCache(cacheKey) as RoundDomainV2
}

// TODO: Validate in middleware that it is this player's turn
export function drawCard(gameVisibleId: string, roundNumber: number, userId: number, source: DrawSource) {
  const round = getRound(gameVisibleId, roundNumber)
  const playerHand = getHand(round.id, userId)

  if (playerHasAnExtraCard(playerHand.cardIds.length, round.roundNumber)) {
    const message = `drawCard: User already has an extra card in hand: roundId ${round.id} | playerId: ${userId}`
    throw new ApiError({ ...badRequestError, message })
  }

  let updatedRound: RoundDomainV2

  let nextCardId = EMPTY_CARD_ID
  let deck = round.deck
  let visibleCardId = round.visibleCardId

  switch (source) {
    case DrawSource.DECK:
      ({ nextCardId, deck } = getNextCardId(deck))

      addCardToHand(playerHand, nextCardId)

      updatedRound = {
        ...round,
        deck: deck,
      }
      break;
    case DrawSource.VISIBLE:
      if (!visibleCardId) {
        const message = `drawCard: Unable to retrieve visibleCard for roundId: ${round.id}`;
        throw new ApiError({ ...serverError, message });
      }

      addCardToHand(playerHand, visibleCardId)
      visibleCardId = EMPTY_CARD_ID

      updatedRound = {
        ...round,
        visibleCardId: visibleCardId,
      }
      break;
    default: {
      const message = `drawCard: invalid source: ${source}`;
      throw new ApiError({ ...badRequestError, message });
    }
  }

  saveRound(updatedRound)
}

// TODO: Validate in middleware that it is this player's turn
export function processDiscard(gameVisibleId: string, roundNumber: number, userId: number, discardCardId: number, dispatch: boolean) {
  const game = getGame(gameVisibleId)
  const round = getRound(gameVisibleId, roundNumber)
  const playerHand = getHand(round.id, userId)

  if (!playerHasAnExtraCard(playerHand.cardIds.length, round.roundNumber)) {
    const message = `processDiscard: User does not have an extra card in hand: roundId ${round.id} | playerId: ${userId}`
    throw new ApiError({ ...badRequestError, message })
  }

  removeCardFromHand(playerHand, discardCardId)
  const nextPlayerIndex = getNextPlayerIndex(round.currentPlayerIndex, Object.keys(game.playerList).length)

  const updatedRound: RoundDomainV2 = {
    ...round,
    visibleCardId: discardCardId,
    currentPlayerIndex: nextPlayerIndex,
  }
  saveRound(updatedRound)

  // TODO: evaluate hand for dispatch
  if (dispatch) {
    return
  }
}

function getNextCardId(deck: number[]): DeckCards {
  const nextCardId = deck.pop()
  if (!nextCardId) {
    const message = 'getNextCardId: ' + RAN_OUT_OF_CARDS;
    throw new ApiError({ ...cardNotFoundError, message });
  }
  return {
    nextCardId,
    deck
  }
}

function saveRound(round: RoundDomainV2) {
  const cacheKey = generateRoundCacheKey(round.gameVisibleId, round.roundNumber)
  saveToCache(cacheKey, round)
}

/**
 * Note: Different approach b/c we need to lookup via gameId
 */
function generateRoundCacheKey(gameVisibleId: string, roundNumber: number) {
  return `round-${gameVisibleId}-${roundNumber}`
}

function playerHasAnExtraCard(playerCardCount: number, roundNumber: number): boolean {
  return playerCardCount > roundNumber;
}