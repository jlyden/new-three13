import Joi from 'joi';

export const roundRouteSchema = Joi.object({
  gameVisibleId: Joi.string().guid().required(),
  roundNumber: Joi.number().min(3).max(13).required(),
});