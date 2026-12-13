import Camera from "./camera.js"
import Renderer from "./renderer.js"
import Player from "./player.js"
import Events from "./events.js"
import constants from "../shared/constants.js"
import helperFunctions from "../shared/helperFunctions.js"


export default class Game {
    constructor(canvas, world) {
        this.canvas = canvas
        this.ctx = canvas.getContext("2d")

        this.ctx.imageSmoothingEnabled = false; // dissable blur

        this.constants = constants
        this.world = world
        this.camera =  new Camera(canvas)
        this.renderer = new Renderer(this.ctx, this.camera)
        this.helperFunctions = new helperFunctions()
        
        this.player = new Player(this.ctx, this.camera, this)

        this.events = new Events(this.player) // add all event listeners
        this.events.addAllEvents()

        this.lastTime = 0 // used for delta time calculations

        this.frame = 0 // counts up each frame

        this.bg = new Image()
        this.bg.src =  "src/assets/images/background_test.png"
    }

    update = (timestamp) => {
        const deltaTime = this.lastTime ? (timestamp - this.lastTime) / 1000 : 0

        this.lastTime = timestamp

        this.events.checkInput(deltaTime) // check if any input occured

        this.camera.follow(this.player)

        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height) // clear canvas


        // rendering all objects
        this.ctx.imageSmoothingEnabled = false

        this.drawBackground() // draw test background
        this.renderer.render(this.world) // draw world tiles
        this.player.update(deltaTime) // draw & update player

        this.frame++ // counts up each frame (used for staggerframes etc.)

        requestAnimationFrame(this.update)
    }

    drawBackground() {
        this.ctx.drawImage(this.bg, 0, 0, this.canvas.width, this.canvas.height)
    }

}
