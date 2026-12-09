import { TILE_SIZE, DEV_TOOLS  } from "../shared/constants.js"

export default class Renderer {
    constructor(ctx, camera) {
        this.ctx = ctx;
        this.camera =  camera;
    }

    render(world)  {
        const { x, y, width, height } = this.camera; // get position and dimensions from  camera
        const startX = Math.max(0, Math.floor(x / TILE_SIZE)); // calculate start  positions for rendering
        const startY = Math.max(0, Math.floor(y / TILE_SIZE));

        const endX = Math.min(world[0].length, Math.ceil((x + width) / TILE_SIZE)) // calculate end  positions for rendering
        const endY = Math.min(world.length, Math.ceil((y + height) / TILE_SIZE))

        for(let tileY = startY;  tileY < endY; tileY++) { // loops for  as  long as the current tile (TileY) with the start  position (startY) doesnt exceed the ending tile (endY)
            for (let tileX = startX; tileX < endX; tileX++) {// same loop for x-axis

                const tile = world[tileY][tileX]; // get current tile from world

                const screenX  = Math.round(tileX * TILE_SIZE - x)
                const screenY  = Math.round(tileY * TILE_SIZE - y)

                this.drawTile(screenX, screenY, tile)

            }
        }
    }

    drawTile(x,y,tile) {
        const colors = {
            0: "#ffffff00",
            1: "#54a743",
            2: "#96623c",
            3: "#777777"
        }

        this.ctx.fillStyle = colors[tile] || "#731071"

        if(DEV_TOOLS.TILE_BORDERS) {
            this.ctx.lineWidth = 1;
            this.ctx.strokeStyle = '#00000047';
            this.ctx.strokeRect(x, y, TILE_SIZE, TILE_SIZE);
        }

        this.ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE)
    }
}