import helperFunctions from "../shared/helperFunctions.js"
import { readFile } from "node:fs/promises";

export default class WorldManager {
    constructor(world) {
        this.world = world
        this.tileWorld = []

        this.helperFunctions = new helperFunctions()
    }

    async initWorld() {"./src/assets/data/tiles.json"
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
        
        this.world.forEach(row => {
            let temp_arr = []
            row.forEach(tile => {
                let obj = {name: this.tileData[tile].name, endurance: this.tileData[tile].endurance, index: tile}
                temp_arr.push(obj)
            })
            this.tileWorld.push(temp_arr)
        })
    }
}