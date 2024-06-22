import Joi from 'joi';
import { DrawSource } from '../round-service-v2';

// gameId/roundNumber test covered by round-route-validator.spec.ts
// source test covered by round.spec.ts
export const drawRouteSchema = Joi.object({
  gameId: Joi.string().required(),
  roundNumber: Joi.number().min(3).max(13).required(),
  source: Joi.string().valid(DrawSource.DECK, DrawSource.VISIBLE).required(),
});