import game from "./client/game.js"
import { test_world }  from "./shared/constants.js"

const canvas = document.querySelector("#rendering")
const ui_canvas = document.querySelector("#ui")

let Game = new game(canvas, ui_canvas, test_world)

window.game = Game;  // gets window access to the game class

(async () => {
    await Game.initGame()

    Game.update()
})()