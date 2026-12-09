import game from "./client/game.js"
import { test_world }  from "./shared/constants.js"

const canvas = document.querySelector("canvas")

let Game = new game(canvas, test_world)

window.game = Game  // gets window access to the game class

Game.update()