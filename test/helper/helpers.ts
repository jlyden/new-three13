import { STARTING_DECK } from '../../src/deck-v2/deck-v2';

// Remove Aces and 2s, add two Jokers
const THREE_THIRTEEN_FULL_DECK = 46

export function calculateExpectedDeckLengthAfterDealing(roundNumber: number, playerCount: number): number {
  // Final `- 1` accounts for dealing the visible card
  return THREE_THIRTEEN_FULL_DECK - (roundNumber * playerCount) - 1
}

export function isCardIdFromThreeThirteenDeck(cardId: number): boolean {
  return STARTING_DECK.indexOf(cardId) > -1
}