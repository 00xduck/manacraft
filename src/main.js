import game from "./client/game.js"
import { test_world }  from "./shared/constants.js"

const canvas = document.querySelector("canvas")

let Game = new game(canvas, test_world)

window.game = Game  // gets window access to the game class

addEventListener("keydown", event => {
    if(event.code === "KeyD") {
        Game.player.x += 5
    }else if(event.code === "KeyA")  {
        Game.player.x -= 5
    }else if(event.code === "KeyW")  {
        Game.player.y -= 5
    }else if(event.code === "KeyS")  {
        Game.player.y += 5
    }
})

Game.update()