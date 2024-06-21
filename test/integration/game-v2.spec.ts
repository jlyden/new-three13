import express, { Express } from 'express'
import request from 'supertest'
import { game } from '../../src/commons/routes/game-v2'
import { errorHandler } from '../../src/commons/middleware/error-handler'
import { createGame } from '../../src/game-v2/game-service-v2'
import { flushCache } from '../../src/commons/utils/cache'
import { startingPlayerListThreeUsers } from '../helper/test-data'
import { HttpCode } from '../../src/commons/errors/api-error'
import { generateVisibleId } from '../../src/commons/utils'

const threePlayerIds = [1, 2, 3]
const savedGameVisibleId = 'abc12DEF34'
const missingGameVisibleId = 'zyx98WVU76'

const testApp: Express = express()
testApp.use(express.json())
testApp.use(game)
testApp.use(errorHandler)

describe('game', () => {
  describe('GET single', () => {
    beforeEach(() => {
      createGame(threePlayerIds, savedGameVisibleId)
    })

    afterAll(() => {
      flushCache()
    })

    it('returns successfully when game is found', async () => {
      const expectedReturn = { 
        id: 1,
        visibleId: savedGameVisibleId, 
        playerList: startingPlayerListThreeUsers, 
        currentRoundNumber: 3, 
        active: true,
      }
      const { body, status } = await request(testApp).get(`/game/${savedGameVisibleId}`)
      expect(status).toEqual(HttpCode.OK)
      expect(body).toEqual(expectedReturn)
    })

    it('returns 404 when game is not found', async () => {
      const expectedReturn = { error: `Cache empty for key: game-${missingGameVisibleId}` }
      const { body, status } = await request(testApp).get(`/game/${missingGameVisibleId}`)
      expect(status).toEqual(HttpCode.NOT_FOUND)
      expect(body).toEqual(expectedReturn)
    })
  })

  describe('POST', () => {
    afterAll(() => {
      flushCache()
    })

    it('returns successfully with gameId passed', async () => {
      const randomVisibleGameId = generateVisibleId()
      const createGameParams = { playerList: threePlayerIds, gameVisibleId: randomVisibleGameId }
      const { body, status } = await request(testApp).post('/game').send(createGameParams)
      expect(status).toEqual(HttpCode.CREATED)
      expect(body).toBe(randomVisibleGameId)

      // TODO: check for round and hand creation
    })

    it('returns successfully without gameId passed', async () => {
      const createGameParams = { playerList: threePlayerIds }
      const { body, status } = await request(testApp).post('/game').send(createGameParams)
      expect(status).toEqual(HttpCode.CREATED)
      expect(typeof body).toBe('string')
      expect(body.length).toBe(10)
    })

    // TODO: check for 400 with invalid params (too many/few user ids, no user ids)
  })

  describe('DELETE', () => {
    beforeEach(async () => {
      createGame(threePlayerIds, savedGameVisibleId)

      const { body, status } = await request(testApp).get(`/game/${savedGameVisibleId}`)
      expect(status).toEqual(HttpCode.OK)
      expect(body.visibleId).toEqual(savedGameVisibleId)
    });
  
    afterAll(() => {
      flushCache()
    });
  
    it('returns successfully when game is found and deleted', async () => {
      const expectedReturn = { 'message': `Game deleted: ${savedGameVisibleId}` }
      let { body, status } = await request(testApp).delete(`/game/${savedGameVisibleId}`)
      expect(status).toEqual(HttpCode.OK)
      expect(body).toEqual(expectedReturn);

      ({ body, status } = await request(testApp).get(`/game/${missingGameVisibleId}`))
      expect(status).toEqual(HttpCode.NOT_FOUND)
    });
  });
})