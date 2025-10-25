import { NextFunction, Request, Response } from 'express'

import { ApiError, badRequestError } from '../commons/errors/api-error'
import { getGame } from '../game-v2/game-service-v2'
import { RoundRouteDomain } from './domains/round-route'
import { drawCard, getRound, processDiscard } from './round-service-v2'
import { roundRouteSchema } from './validators/round-route-validator'
import { DrawRouteDomain } from './domains/draw-route'
import { drawRouteSchema } from './validators/draw-route-validator'
import { DiscardBodyDomain } from './domains/discard-body'
import { discardBodySchema } from './validators/discard-body-validator'

/**
 * Handler for GET /game/:gameVisibleId/round/:roundNumber
 */
export function handleGetRound(req: Request, res: Response, next: NextFunction) {
  try {
    const { gameVisibleId, roundNumber } = getRoundRouteParams(req)
    const result = getRound(gameVisibleId, roundNumber)
    res.json(result)
  } catch (error) {
    next(error)
  }
}

/**
 * Handler for PUT /game/:gameVisibleId/round/:roundNumber/draw/:source
 */
export function handleUpdateRoundDraw(req: Request, res: Response, next: NextFunction) {
  try {
    const { gameVisibleId, roundNumber, source } = getDrawRoundRouteParams(req)
    // TODO: session storage!
    const { userId } = req.body
    const result = drawCard(gameVisibleId, roundNumber, userId, source)
    res.json(result)
  } catch (error) {
    next(error)
  }
}

/**
 * Handler for PUT /game/:gameVisibleId/round/:roundNumber/discard
 */
export function handleUpdateRoundDiscard(req: Request, res: Response, next: NextFunction) {
  try {
    const { gameVisibleId, roundNumber } = getRoundRouteParams(req)
    const { userId, discardCardId, dispatch } = getDiscardBodyParams(req)
    const result = processDiscard(gameVisibleId, roundNumber, userId, discardCardId, dispatch)
    res.json(result)
  } catch (error) {
    next(error)
  }
}

/**
 * Return validated get round route params (GET, POST, PUT /discard, DELETE)
 */
function getRoundRouteParams(req: Request): RoundRouteDomain {
  const { value, error } = roundRouteSchema.validate(req.params);
  if (error) {
    throw new ApiError({ ...badRequestError, message: error.message });
  }

  ensureValidRoundRouteParam(value.gameVisibleId, value.roundNumber);
  return { gameVisibleId: value.gameVisibleId, roundNumber: parseInt(value.roundNumber) };
}

/**
 * Return validated draw round route params (PUT /draw)
 */
 function getDrawRoundRouteParams(req: Request): DrawRouteDomain {
  const { value, error } = drawRouteSchema.validate(req.params);
  if (error) {
    throw new ApiError({ ...badRequestError, message: error.message });
  }

  ensureValidRoundRouteParam(value.gameVisibleId, value.roundNumber);
  return { gameVisibleId: value.gameVisibleId, roundNumber: parseInt(value.roundNumber), source: value.source };
}

/**
 * Return validated PUT /discard body params
 */
function getDiscardBodyParams(req: Request): DiscardBodyDomain {
  const { value, error } = discardBodySchema.validate(req.body);
  if (error) {
    throw new ApiError({ ...badRequestError, message: error.message });
  }

  return { userId: value.userId, discardCardId: value.cardId, dispatch: value.dispatch };
}

/**
 * Ensure round param matches expected roundNumber for Game
 */
function ensureValidRoundRouteParam(gameVisibleId: string, round: number): void {
  const gameInfo = getGame(gameVisibleId);
  if (gameInfo.currentRoundNumber != round) {
    const message = `ensureValidRoundRouteParams: unexpected round number. gameVisibleId: ${gameVisibleId} | expected roundNumber: ${gameInfo.currentRoundNumber} | passed: ${round}`;
    throw new ApiError({ ...badRequestError, message });
  }
  return;
}