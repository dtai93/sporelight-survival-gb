// Boots the game world and starts its fixed-step runtime.
import { bootstrapGame } from './core/bootstrap.js';
import { startGameLoop } from './core/game-loop.js';

const game = bootstrapGame();
startGameLoop(game);
