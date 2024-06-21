import Joi from 'joi';

// TODO: testing
export const gameCreateBodySchema = Joi.object({
  gameVisibleId: Joi.string().optional(),
  playerList: Joi.array().min(2).max(6).items(Joi.number()),
});