import Camera from "./camera.js"
import Renderer from "./renderer.js"


export default class Game {
    constructor(canvas, world) {
        this.canvas = canvas
        this.ctx = canvas.getContext("2d")

        this.ctx.imageSmoothingEnabled = false;

        this.world = world
        this.camera =  new Camera(canvas)
        this.renderer = new Renderer(this.ctx, this.camera)

        this.player = {
            x: 100,
            y:  100
        }

        this.bg = new Image()
        this.bg.src =  "src/assets/background_test.png"
    }


    update = () => {
        this.camera.follow(this.player)
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height)

        this.drawBackground()

        this.renderer.render(this.world)

        requestAnimationFrame(this.update)
    }

    drawBackground() {
        this.ctx.drawImage(this.bg, 0, 0)
    }
}