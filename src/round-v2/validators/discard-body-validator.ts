import Joi from 'joi';

export const discardBodySchema = Joi.object({
  discardCardId: Joi.number().required(),
  dispatch: Joi.boolean().required(),
  userId: Joi.number().required(),
});