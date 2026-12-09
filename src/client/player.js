export default class Player  {
    constructor(ctx, camera) {
        this.x = 100
        this.y = 64

        this.acceleration = 1
        this.velocity = {
            x: 0,
            y: 0
        }
        this.friction = 0.9
        this.maxSpeed = 2

        this.rendering = {
            spriteWidth: 32,
            spriteHeight: 32,
            scale: 1,
            lastDirec: "right"
        }

        this.camera = camera
        this.ctx = ctx

        this.imgSrc = "./src/assets/images/protagonist.png"
        this.img = new Image()
        this.img.src = this.imgSrc
    }

    update = (deltaTime) => {
        const dt = deltaTime * 60
        // add gravitation etc.

        // friction
        this.velocity.x *= Math.pow(this.friction, dt)
        this.velocity.y *= Math.pow(this.friction, dt)
        
        // update position
        this.x += this.velocity.x * dt
        this.y += this.velocity.y * dt

        this.draw()
    }

    draw() {
        this.ctx.save()

        const width = this.rendering.spriteWidth * this.rendering.scale
        const height = this.rendering.spriteHeight * this.rendering.scale

        const x = Math.round(this.x - this.camera.x)
        const y = Math.round(this.y - this.camera.y)

        this.ctx.translate(
            x + width / 2,
            y + height / 2
        )

        if(this.rendering.lastDirec === "left") {
            this.ctx.scale(-1, 1)
        }

        this.ctx.drawImage(this.img, 0, 0, this.rendering.spriteWidth, this.rendering.spriteHeight,-width / 2, -height / 2, width, height)

        this.ctx.restore()
    }

    run(direc, deltaTime) {
        const dt = deltaTime * 60

        if(direc === "right") {
            this.velocity.x += this.acceleration * dt
            this.rendering.lastDirec = "right"
        }else if(direc === "left") {
            this.velocity.x -= this.acceleration * dt
            this.rendering.lastDirec = "left"
        }else if(direc === "up") {
            this.velocity.y -= this.acceleration * dt
        }else if(direc === "down") {
            this.velocity.y += this.acceleration * dt
        }

        // check if max  speed is exceeded and set it to max speed if it is
        // for -x/-y and +x/+y
        this.velocity.x = Math.max(-this.maxSpeed, Math.min(this.maxSpeed, this.velocity.x))
        this.velocity.y = Math.max(-this.maxSpeed, Math.min(this.maxSpeed, this.velocity.y))
    }
}