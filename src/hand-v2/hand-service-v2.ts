import { ApiError, badRequestError } from '../commons/errors/api-error'
import { getFromCache, saveToCache } from '../commons/utils'
import { HandDomainV2 } from './domains/hand-v2'

/**
 * In three13, players are dealt increasing counts of cards each round
 * First Round = 3 cards; Second = 4; etc, until Tenth = 13 cards
 */
export function dealHands(roundId: number, deck: number[], cardCount: number, playerIdList: number[]): number[] {
  const playerCount = playerIdList.length
  const dealCount = cardCount * playerCount

  const cardsToDeal = deck.slice(0, dealCount + 1)
  const remainingDeck = deck.slice(dealCount)

  for (let index = 0; index < playerCount; index++) {
    const sliceBottom = index
    const sliceTop = index + cardCount + 1
    const playerCards = cardsToDeal.slice(sliceBottom, sliceTop)
    const playerHand = {
      roundId: roundId,
      userId: playerIdList[index],
      cardIds: playerCards,
    }
    saveHand(playerHand)
  }

  return remainingDeck  
}

export function getHand(roundId: number, userId: number): HandDomainV2 {
  const cacheKey = generateHandCacheKey(roundId, userId)
  return getFromCache(cacheKey) as HandDomainV2
}

export function saveHand(hand: HandDomainV2) {
  const cacheKey = generateHandCacheKey(hand.roundId, hand.userId)
  saveToCache(cacheKey, hand);
}

export function addCardToHand(hand: HandDomainV2, cardId: number) {
  const cards = hand.cardIds
  cards.push(cardId);
  
  const updatedHand: HandDomainV2 = {
    ...hand,
    cardIds: cards,
  }
  saveHand(updatedHand)
}

export function removeCardFromHand(hand: HandDomainV2, cardId: number) {
  const cards = hand.cardIds
  const discardIndex = cards.indexOf(cardId)
  if (discardIndex === -1) {
    const message = `removeCardFromHand error! cards: ${JSON.stringify(cards)} | discard: ${cardId}`;
    throw new ApiError({ ...badRequestError, message });
  }
  cards.splice(discardIndex, 1)

  const updatedHand: HandDomainV2 = {
    ...hand,
    cardIds: cards,
  }
  saveHand(updatedHand)
}

function generateHandCacheKey(roundId: number, userId: number) {
  return `hand-${roundId}-${userId}`
}