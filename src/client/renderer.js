import { TILE_SIZE, DEV_TOOLS, TILE_SHEET_COLS  } from "../shared/constants.js"

export default class Renderer {
    constructor(ctx, camera) {
        this.ctx = ctx;
        this.camera =  camera;

        this.tiles_spritesheet = new Image()
        this.tiles_spritesheet.src = "src/assets/images/tiles/tiles_spritesheet.png"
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
        this.ctx.drawImage(this.tiles_spritesheet, ((tile.index - 1) % TILE_SHEET_COLS) *  TILE_SIZE, Math.floor((tile.index - 1) / TILE_SHEET_COLS) * TILE_SIZE, TILE_SIZE, TILE_SIZE, x, y, TILE_SIZE, TILE_SIZE)

        if(DEV_TOOLS.TILE_BORDERS && tile.name !== "AIR") {
            this.ctx.lineWidth = 1;
            this.ctx.strokeStyle = '#00000047';
            this.ctx.strokeRect(x, y, TILE_SIZE, TILE_SIZE);
        }else if(DEV_TOOLS.AIR_BORDERS) {
            this.ctx.lineWidth = 1;
            this.ctx.strokeStyle = '#00000047';
            this.ctx.strokeRect(x, y, TILE_SIZE, TILE_SIZE);
        }
    }
}