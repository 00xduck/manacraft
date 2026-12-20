import Camera from "./camera.js"
import Renderer from "./renderer.js"
import Player from "./player.js"
import Events from "./events.js"
import Network from "./network.js"
import constants from "../shared/constants.js"
import helperFunctions from "../shared/helperFunctions.js"


export default class Game {
    constructor(canvas, ui_canvas) {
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

        this.tileData = null
        
        this.player = new Player(this.ctx, this.camera, this)

        this.events = new Events(this) // add all event listeners
        this.events.addAllEvents()

        this.lastTime = 0 // used for delta time calculations
        this.FPS = 0

        this.frame = 0 // counts up each frame

        this.bg = new Image()
        this.bg.src =  "src/assets/images/background_test.png"
    }

    async initGame() {
        // connect to server
        this.network.connect()

        let raw = await this.helperFunctions.loadTileData()

        this.tileData = raw

        for (const val of Object.values(raw)) { 
            this.tileData[val.index] = val;
        }
    }

    update = (timestamp) => {
        if(this.world) { // make sure world has loaded
            const deltaTime = this.lastTime ? (timestamp - this.lastTime) / 1000 : 0

            this.lastTime = timestamp

            this.FPS = 1 / deltaTime

            this.camera.follow(this.player)

            this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height) // clear canvas
            this.ctx_ui.clearRect(0, 0, this.ui_canvas.width, this.ui_canvas.height) // clear canvas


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
