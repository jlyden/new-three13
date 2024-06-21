import express from 'express';
import { handleCreateGame, handleDeleteGame, handleGetGame } from '../../game-v2/game-controller-v2';

const game = express.Router();

game.get('/game/:gameVisibleId', handleGetGame);
game.post('/game', handleCreateGame);
game.delete('/game/:gameVisibleId', handleDeleteGame);

export { game };
