import { getFromCache, saveToCache } from '../commons/utils'
import { RoundDomainV2 } from '../round-v2/domains/round-v2';
import { HandDomainV2 } from './domains/hand-v2'

/**
 * In three13, players are dealt increasing counts of cards each round
 * First Round = 3 cards; Second = 4; etc, until Tenth = 13 cards
 */
export function dealHands(round: RoundDomainV2, playerIdList: number[]): number[] {
  const cardCount = round.roundNumber
  const playerCount = playerIdList.length
  const dealCount = cardCount * playerCount

  const deck = round.deck
  const cardsToDeal = deck.slice(0, dealCount + 1)
  const remainingDeck = deck.slice(dealCount)

  for (let index = 0; index < playerCount; index++) {
    const sliceBottom = index
    const sliceTop = index + cardCount + 1
    const playerCards = cardsToDeal.slice(sliceBottom, sliceTop)
    const playerHand = {
      roundId: round.id,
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

function saveHand(hand: HandDomainV2) {
  const cacheKey = generateHandCacheKey(hand.roundId, hand.userId)
  saveToCache(cacheKey, hand);
}

function generateHandCacheKey(roundId: number, userId: number) {
  return `hand-${roundId}-${userId}`
}