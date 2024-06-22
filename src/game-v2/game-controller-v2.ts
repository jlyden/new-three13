import { NextFunction, Request, Response } from 'express'
import { ApiError, badRequestError, HttpCode } from '../commons/errors/api-error'
import { createGame, makeGameInactive, getGame } from './game-service-v2'
import { gameRouteSchema } from './validators/game-route-validator-v2'
import { gameCreateBodySchema } from './validators/game-create-body-validator'

/**
 * Handler for GET /game/:gameVisibleId
 */
export function handleGetGame(req: Request, res: Response, next: NextFunction) {
  try {
    const gameVisibleId = getGameRouteParams(req)
    const result = getGame(gameVisibleId)
    res.json(result)
  } catch (error) {
    next(error)
  }
}

/**
 * Handler for POST /game
 */
export function handleCreateGame(req: Request, res: Response, next: NextFunction) {
  try {
    const { playerList, gameVisibleId } = getGameCreateBodyParams(req)
    const result = createGame(playerList, gameVisibleId)
    
    res.status(HttpCode.CREATED).json(result)
  } catch (error) {
    next(error)
  }
}

/**
 * Handler for DELETE /game/:gameVisibleId
 * Soft delete
 */
export function handleDeleteGame(req: Request, res: Response, next: NextFunction) {
  try {
    const gameVisibleId = getGameRouteParams(req)
    makeGameInactive(gameVisibleId)
    const result = { 'message': `Game inactive: ${gameVisibleId}` }
    res.json(result)
  } catch (error) {
    next(error)
  }
}

function getGameRouteParams(req: Request): string {
  const { value, error } = gameRouteSchema.validate(req.params)
  if (error) {
    throw new ApiError({ ...badRequestError, message: error.message })
  }
  return value.gameVisibleId;
}

function getGameCreateBodyParams(req: Request) {
  const { value, error } = gameCreateBodySchema.validate(req.body);
  if (error) {
    throw new ApiError({ ...badRequestError, message: error.message })
  }
  return value;
}