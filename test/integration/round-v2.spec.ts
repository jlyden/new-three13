import express, { Express } from 'express'
import request from 'supertest'

import { round } from '../../src/routes'
import { errorHandler } from '../../src/commons/middleware/error-handler'
import { GAME_STARTING_ROUND_NUMBER, createGame } from '../../src/game-v2/game-service-v2'
import { flushCache } from '../../src/commons/utils/cache'
import { calculateExpectedDeckLengthAfterDealing, isCardIdFromThreeThirteenDeck } from '../helper/helpers'
import { HttpCode } from '../../src/commons/errors/api-error'
import { getHand } from '../../src/hand-v2/hand-service-v2'
import { DrawSource, EMPTY_CARD_ID, drawCard, getRound } from '../../src/round-v2/round-service-v2'
import { RoundDomainV2 } from '../../src/round-v2/domains/round-v2'

const STARTING_ROUND_FIRST_PLAYER_INDEX = 0;

const threePlayerIds = [1, 2, 3]
const savedGameVisibleId = 'abc12DEF34'
const missingGameVisibleId = 'zyx98WVU76'
const incorrectRound = 10

const testApp: Express = express()
testApp.use(express.json())
testApp.use(round)
testApp.use(errorHandler)

describe('round', () => {
  describe('GET single', () => {
    beforeAll(() => {
      // First Round is created as part of createGame
      createGame(threePlayerIds, savedGameVisibleId)
    });

    afterAll(() => {
      flushCache()
    });
  
    it('returns as expected when round is found', async () => {
      const expectedDeckLength = calculateExpectedDeckLengthAfterDealing(GAME_STARTING_ROUND_NUMBER, threePlayerIds.length)
      const expectedPlayerIndex = 0; // For first round of game, first player in list goes first
      const { body, status } = await request(testApp).get(`/game/${savedGameVisibleId}/round/${GAME_STARTING_ROUND_NUMBER}`)
      
      expect(status).toEqual(HttpCode.OK)
      expect(body.gameVisibleId).toBe(savedGameVisibleId)
      expect(body.roundNumber).toBe(GAME_STARTING_ROUND_NUMBER)
      expect(body.currentPlayerIndex).toBe(expectedPlayerIndex)
      expect(body.deck.length).toBe(expectedDeckLength)
      expect(isCardIdFromThreeThirteenDeck(body.visibleCardId)).toBeTruthy()
    });

    it('returns 404 when Game Not Found', async () => {
      const expectedReturn = { error: `Cache empty for key: ${missingGameVisibleId}` }
      const { body, status } = await request(testApp).get(`/game/${missingGameVisibleId}/round/${GAME_STARTING_ROUND_NUMBER}`)
      expect(status).toEqual(HttpCode.NOT_FOUND)
      expect(body).toEqual(expectedReturn)
    });

    it('returns 400 when incorrect Round', async () => {
      const expectedReturn = { error: `ensureValidRoundRouteParams: unexpected round number. gameVisibleId: ${savedGameVisibleId} | expected roundNumber: ${GAME_STARTING_ROUND_NUMBER} | passed: ${incorrectRound}` }
      const { body, status } = await request(testApp).get(`/game/${savedGameVisibleId}/round/${incorrectRound}`)
      expect(status).toEqual(HttpCode.BAD_REQUEST)
      expect(body).toEqual(expectedReturn)
    });
  });

  describe('PUT draw', () => {
    beforeEach(() => {
      // First Round is created as part of createGame
      createGame(threePlayerIds, savedGameVisibleId)
    });

    afterAll(() => {
      flushCache()
    });

    it('returns as expected when drawing visible card', async () => {
      // arrange
      const beforeRound = await request(testApp).get(`/game/${savedGameVisibleId}/round/${GAME_STARTING_ROUND_NUMBER}`)
      const beforeDeck = beforeRound.body.deck
      const beforeVisibleCardId = beforeRound.body.visibleCard

      const currentPlayerId = threePlayerIds[beforeRound.body.currentPlayerIndex]
      const beforePlayerCards = getHand(beforeRound.body.id, currentPlayerId).cardIds
    
      // act
      const { body, status } = await request(testApp).put(`/game/${savedGameVisibleId}/round/${GAME_STARTING_ROUND_NUMBER}/draw/${DrawSource.VISIBLE}`)

      // assert
      expect(status).toEqual(HttpCode.OK)

      const roundResult = body
      validateRoundAfterDraw(DrawSource.VISIBLE, roundResult, beforeDeck.length, beforeVisibleCardId)

      const afterPlayerCards = getHand(beforeRound.body.id, currentPlayerId).cardIds
      validateHandAfterDraw(afterPlayerCards, beforePlayerCards, beforeVisibleCardId)
    });

    it('returns as expected when drawing from deck', async () => {
      // arrange
      const beforeRound = await request(testApp).get(`/game/${savedGameVisibleId}/round/${GAME_STARTING_ROUND_NUMBER}`)
      const beforeDeck = beforeRound.body.deck
      const lastCardInDeck = beforeDeck[beforeDeck.length - 1]
      const beforeVisibleCardId = beforeRound.body.visibleCard

      const currentPlayerId = threePlayerIds[beforeRound.body.currentPlayerIndex]
      const beforePlayerCards = getHand(beforeRound.body.id, currentPlayerId).cardIds
    
      // act
      const { body, status } = await request(testApp).put(`/game/${savedGameVisibleId}/round/${GAME_STARTING_ROUND_NUMBER}/draw/${DrawSource.DECK}`)

      // assert
      expect(status).toEqual(HttpCode.OK)

      const roundResult = body
      validateRoundAfterDraw(DrawSource.DECK, roundResult, beforeDeck.length, beforeVisibleCardId)

      const afterPlayerCards = getHand(beforeRound.body.id, currentPlayerId).cardIds
      validateHandAfterDraw(afterPlayerCards, beforePlayerCards, lastCardInDeck)
    });

    it('returns 400 when invalid Draw source', async () => {
      const expectedReturn = { error: 'drawCard: invalid source: cheese' }
      const { body, status } = await request(testApp).put(`/game/${savedGameVisibleId}/round/${GAME_STARTING_ROUND_NUMBER}/draw/cheese`);
      expect(status).toEqual(HttpCode.BAD_REQUEST);
      expect(body).toEqual(expectedReturn);
    });

    it('returns 400 when user tries to draw multiple times during their turn', async () => {
      // arrange
      await request(testApp).get(`/game/${savedGameVisibleId}/round/${GAME_STARTING_ROUND_NUMBER}`);
      await request(testApp).put(`/game/${savedGameVisibleId}/round/${GAME_STARTING_ROUND_NUMBER}/draw/${DrawSource.VISIBLE}`);

      // act
      const playerId = threePlayerIds[STARTING_ROUND_FIRST_PLAYER_INDEX]
      const expectedReturn = { error: `drawCard: invalid draw: User already has an extra card in hand: roundId: ${GAME_STARTING_ROUND_NUMBER} | playerId: ${playerId}` }
      const { body, status } = await request(testApp).put(`/game/${savedGameVisibleId}/round/${GAME_STARTING_ROUND_NUMBER}/draw/${DrawSource.VISIBLE}`);
      expect(status).toEqual(HttpCode.BAD_REQUEST);
      expect(body).toEqual(expectedReturn);
    });
    
    it('returns 400 when trying to Draw but incorrect Round', async () => {
      const expectedReturn = { error: `ensureValidRoundRouteParams: unexpected round number. gameId: ${savedGameVisibleId} | expected roundNumber: ${GAME_STARTING_ROUND_NUMBER} | passed: ${incorrectRound}` }
      const { body, status } = await request(testApp).put(`/game/${savedGameVisibleId}/round/${incorrectRound}/draw/${DrawSource.VISIBLE}`);
      expect(status).toEqual(HttpCode.BAD_REQUEST);
      expect(body).toEqual(expectedReturn);
    });

    it('returns 404 when trying to Draw but Game Not Found', async () => {
      const expectedReturn = { error: `Cache empty for key: ${missingGameVisibleId}` }
      const { body, status } = await request(testApp).put(`/game/${missingGameVisibleId}/round/${GAME_STARTING_ROUND_NUMBER}/draw/${DrawSource.VISIBLE}`);
      expect(status).toEqual(HttpCode.NOT_FOUND);
      expect(body).toEqual(expectedReturn);
    });
  });

  describe('PUT discard', () => {
    beforeEach(() => {
      // First Round is created as part of createGame
      createGame(threePlayerIds, savedGameVisibleId)
      const currentPlayerId = threePlayerIds[STARTING_ROUND_FIRST_PLAYER_INDEX]
      drawCard(savedGameVisibleId, GAME_STARTING_ROUND_NUMBER, currentPlayerId, DrawSource.VISIBLE)
    });

    afterAll(() => {
      flushCache()
    });

    it('returns as expected with valid Discard, dispatch is false', async () => {
      const beforeRound = getRound(savedGameVisibleId, GAME_STARTING_ROUND_NUMBER)
      const beforeDeck = beforeRound.deck;
      const beforeVisibleCardId = beforeRound.visibleCardId

      const currentPlayerId = threePlayerIds[STARTING_ROUND_FIRST_PLAYER_INDEX]
      const beforePlayerCards = getHand(beforeRound.id, currentPlayerId).cardIds

      // act
      const lastCardInPlayersHand = beforePlayerCards.pop();
      const discardParams = { card: lastCardInPlayersHand, dispatch: false }
      const { body, status } = await request(testApp).put(`/game/${savedGameVisibleId}/round/${GAME_STARTING_ROUND_NUMBER}/discard`).send(discardParams);

      // assert
      expect(status).toEqual(HttpCode.OK);

      // check deck and visible card
      expect(body.deck.length).toEqual(beforeDeck.length);
      expect(body.visibleCard).not.toStrictEqual(beforeVisibleCardId);
      expect(body.visibleCard).toStrictEqual(lastCardInPlayersHand);

      // check player's cards
      const afterPlayerCards = getHand(beforeRound.id, currentPlayerId).cardIds
      expect(afterPlayerCards.length).toEqual(beforePlayerCards.length - 1);
      expect(afterPlayerCards.indexOf(lastCardInPlayersHand!)).toBe(-1)

    });

    it('returns as expected with valid Discard, dispatch is true', async () => {
      // TODO
      expect(true).toBe(true);
    });

    it('returns 400 when Discard called with card not in Hand', async () => {
      const beforeRound = getRound(savedGameVisibleId, GAME_STARTING_ROUND_NUMBER)
      const currentPlayerId = threePlayerIds[STARTING_ROUND_FIRST_PLAYER_INDEX]
      const beforePlayerCards = getHand(beforeRound.id, currentPlayerId).cardIds

      // This cardId does not exist in deck (see STARTING_DECK)
      const cardIdDoesNotExist = 600;
      const expectedReturn = { error: `removeFromGroup error! cards: ${JSON.stringify(beforePlayerCards)} | discard: ${cardIdDoesNotExist}` }
      const discardParams = { card: cardIdDoesNotExist, dispatch: false }
      const { body, status } = await request(testApp).put(`/game/${savedGameVisibleId}/round/${GAME_STARTING_ROUND_NUMBER}/discard`).send(discardParams);
      expect(status).toEqual(HttpCode.BAD_REQUEST);
      expect(body).toEqual(expectedReturn);
    });

    it('returns 400 when trying to Discard but incorrect Round', async () => {
      const expectedReturn = { error: `ensureValidRoundRouteParams: unexpected round number. gameId: ${savedGameVisibleId} | expected roundNumber: 3 | passed: ${incorrectRound}` }
      // CardId does not matter, we will never look up player's hand
      const cardIdToDiscard = 105;
      const discardParams = { card: cardIdToDiscard, dispatch: false }
      const { body, status } = await request(testApp).put(`/game/${savedGameVisibleId}/round/${incorrectRound}/discard`).send(discardParams);
      expect(status).toEqual(HttpCode.BAD_REQUEST);
      expect(body).toEqual(expectedReturn);
    });

    it('returns 404 when trying to Discard but Game Not Found', async () => {
      const expectedReturn = { error: `Cache empty for key: ${missingGameVisibleId}` }
      // CardId does not matter, we will never look up player's hand
      const cardIdToDiscard = 105;
      const discardParams = { card: cardIdToDiscard, dispatch: false }
      const { body, status } = await request(testApp).put(`/game/${savedGameVisibleId}/round/${GAME_STARTING_ROUND_NUMBER}/discard`).send(discardParams);
      expect(status).toEqual(HttpCode.NOT_FOUND);
      expect(body).toEqual(expectedReturn);
    });
  });
});

function validateRoundAfterDraw(drawSource: DrawSource, roundResult: RoundDomainV2, beforeDeckLength: number, beforeVisibleCardId: number): void {
  if (drawSource === DrawSource.VISIBLE) {
    expect(roundResult.deck.length).toEqual(beforeDeckLength)
    expect(roundResult.visibleCardId).toBe(EMPTY_CARD_ID)
  } else if (drawSource === DrawSource.DECK) {
    expect(roundResult.deck.length).toEqual(beforeDeckLength-1)
    expect(roundResult.visibleCardId).toEqual(beforeVisibleCardId)
  }
}

function validateHandAfterDraw(afterPlayerCards: number[], beforePlayerCards: number[], expectedLastCardId: number): void {
  expect(afterPlayerCards.length).toEqual(beforePlayerCards.length + 1);
  const actualLastCardId = afterPlayerCards.pop();
  expect(actualLastCardId).toStrictEqual(expectedLastCardId);
  // hand after pop should match hand before draw
  expect(afterPlayerCards).toStrictEqual(beforePlayerCards);
}
