import express from 'express';
import { handleGetRound, handleUpdateRoundDiscard, handleUpdateRoundDraw } from '../round-v2/round-controller-v2';

const ROUND_ROUTE = `/game/:gameVisibleId/round/:roundNumber`;

const round = express.Router();

round.get(ROUND_ROUTE, handleGetRound);
round.put(`${ROUND_ROUTE}/draw/:source`, handleUpdateRoundDraw);
round.put(`${ROUND_ROUTE}/discard`, handleUpdateRoundDiscard);

export { round };
