// TODO: remove entirely before merging refactor branch

import express from 'express';
import { handleCreateGame, handleDeleteGame, handleGetGame } from '../game/game-controller';

const game = express.Router();

game.get('/game/:gameVisibleId', handleGetGame);
game.post('/game', handleCreateGame);
game.delete('/game/:gameVisibleId', handleDeleteGame);

export { game };
