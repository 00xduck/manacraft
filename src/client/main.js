import game from "./game.js"

const canvas = document.querySelector("#rendering")
const ui_canvas = document.querySelector("#ui")

let Game = new game(canvas, ui_canvas)

window.game = Game;  // gets window access to the game class

(async () => {
    await Game.initGame()

    Game.update()
})()