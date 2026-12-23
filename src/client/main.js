import Game from "./game.js"
import helperFunctionsClass from "../shared/helperFunctions.js"

const canvas = document.querySelector("#rendering")
const ui_canvas = document.querySelector("#ui")

let game = null

const helperFunctions = new helperFunctionsClass()


async function fetchGameData() {
    let tileData = await helperFunctions.loadTileData()

    let itemData = await helperFunctions.loadItemData()

    return {tileData: tileData, itemData: itemData}
}
async function startGame() {
    const gameData = await fetchGameData()

    game = new Game(canvas, ui_canvas, gameData)

    // connect to server
    game.network.connect()

    window.game = game;  // gets window access to the game class

    game.update()
}

startGame()