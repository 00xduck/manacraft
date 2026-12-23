import WorldManager from "./worldManager.js"
import constants from "../shared/constants.js"
import helperFunctions from "../shared/helperFunctions.js"
import { readFile } from "node:fs/promises";

export default class Game {
    constructor(TICK_RATE) {
        this.TICK_MS = 1000 / TICK_RATE
        this.dt = 1 / TICK_RATE

        this.constants = constants

        this.tick = 0
        this.players = new Map()
        this.input = null

    
        this.tileData = null
        this.itemData = null
        this.worldManager = new WorldManager(this.constants.test_world, this);
        this.helperFunctions = new helperFunctions()

        this.initGame()
        this.worldManager.initWorld()
    }

    async initGame() {
        const raw = JSON.parse(
            await readFile(
                new URL("../assets/data/tiles.json", import.meta.url),
                "utf-8"
            )
        );

        this.tileData = raw

        for (const val of Object.values(raw)) { 
            this.tileData[val.index] = val;
        }

        const rawItem = JSON.parse(
            await readFile(
                new URL("../assets/data/items.json", import.meta.url),
                "utf-8"
            )
        );

        this.itemData = rawItem

        for (const val of Object.values(rawItem)) { 
            this.itemData[val.index] = val;
        }
    }



    addPlayer(player, ws) {
        this.players.set(ws, player)
    }
}