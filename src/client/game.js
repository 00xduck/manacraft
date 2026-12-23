import Camera from "./camera.js"
import Renderer from "./renderer.js"
import Player from "./player.js"
import Events from "./events.js"
import HUD from "./hud.js"
import Network from "./network.js"
import constants from "../shared/constants.js"
import helperFunctions from "../shared/helperFunctions.js"
import Item from "../shared/item.js"


export default class Game {
    constructor(canvas, ui_canvas, data) {
        this.canvas = canvas
        this.ui_canvas = ui_canvas
        this.ctx = canvas.getContext("2d")
        this.ctx_ui = ui_canvas.getContext("2d")

        this.ctx.imageSmoothingEnabled = false; // dissable blur
        this.ctx_ui.imageSmoothingEnabled = false; 



        this.constants = constants
        this.world = null
        this.camera =  new Camera(canvas)
        this.renderer = new Renderer(this.ctx, this.camera)
        this.helperFunctions = new helperFunctions()
        this.network = new Network(this.constants.PORT, this)
        this.HUD = new HUD(this)
        this.ItemClass = Item

        this.tileData = data.tileData
        this.itemData = data.itemData


        this.player = new Player(this.ctx, this.camera, this)

        this.events = new Events(this) // add all event listeners
        this.events.addAllEvents()
        // dragging
        this.mousePos = null

        this.lastTime = 0 // used for delta time calculations
        this.FPS = 0

        this.frame = 0 // counts up each frame

        this.bg = new Image()
        this.bg.src =  "src/assets/images/background.png"
    }


    update = (timestamp) => {
        if(this.world) { // make sure world has loaded
            const deltaTime = this.lastTime ? (timestamp - this.lastTime) / 1000 : 0

            this.lastTime = timestamp

            this.FPS = 1 / deltaTime

            this.camera.follow(this.player)

            this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height) // clear canvas
            this.ctx_ui.clearRect(0, 0, this.ui_canvas.width, this.ui_canvas.height) // clear canvas

            // update dragging item
            const dragDiv = document.querySelector('.drag-item')
            const dragSlot = this.player.inventory.dragSlot
            if(dragSlot.item) {
                dragDiv.classList.remove("display-none")

                dragDiv.style.backgroundPosition = `${dragSlot.item.index * 16}px ${dragSlot.item.index * 16}px`

                dragDiv.style.top = this.mousePos.y + "px"
                dragDiv.style.left = this.mousePos.x + "px"
            }else {
                dragDiv.classList.add("display-none")
            }

            // update HUD
            if(this.HUD.needsUpdate) {
                this.HUD.update()
                this.HUD.needsUpdate = false
            }

            // rendering all objects
            this.ctx.imageSmoothingEnabled = false

            this.drawBackground() // draw test background
            this.renderer.render(this.world) // draw world tiles
            this.player.update(deltaTime) // draw & update player

            this.frame++ // counts up each frame (used for staggerframes etc.)
        }
        requestAnimationFrame(this.update)
    }

    drawBackground() {
        this.ctx.drawImage(this.bg, 0, 0, this.canvas.width, this.canvas.height)
    }
}
