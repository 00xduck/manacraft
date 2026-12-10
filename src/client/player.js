export default class Player  {
    constructor(ctx, camera, game) {
        this.x = 100
        this.y = 64

        // movement variables
        this.acceleration = 1
        this.velocity = {
            x: 0,
            y: 0
        }
        this.friction = 0.9
        this.maxSpeed = 2
        // rendering
        this.rendering = {
            spriteWidth: 32,
            spriteHeight: 32,
            scale: 1,
            lastDirec: "right"
        }
        this.imgSrc = "./src/assets/images/protagonist.png"
        this.img = new Image()
        this.img.src = this.imgSrc

        // animation variables
        this.animationStates = {
            idle: {
                name: "idle",
                row: 0,
                frames: 3
            }
        }
        this.animations = {}
        this.currentAnimation = "idle"
        this.currentFrame = 0
        this.staggerFrames = 4
        
        this.camera = camera
        this.ctx = ctx
        this.game = game

        this.initAnimations()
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
        // procceed animation
        this.updateAnimation()

        this.draw()
    }

    draw() {
        this.ctx.save()

        // calculate values
        const width = this.rendering.spriteWidth * this.rendering.scale
        const height = this.rendering.spriteHeight * this.rendering.scale
        const x = Math.round(this.x - this.camera.x)
        const y = Math.round(this.y - this.camera.y)

        this.ctx.translate(
            x + width / 2,
            y + height / 2
        )

        if(this.rendering.lastDirec === "left") { // check wether the player has to be mirrored
            this.ctx.scale(-1, 1)
        }
        // get currentFrames position
        const startX = this.animations[this.currentAnimation].frames[this.currentFrame].x
        const startY = this.animations[this.currentAnimation].frames[this.currentFrame].y
        

        this.ctx.drawImage(this.img, startX, startY, this.rendering.spriteWidth, this.rendering.spriteHeight,-width / 2, -height / 2, width, height)

        this.ctx.restore()
    }

    updateAnimation() {
        if(this.game.frame % this.staggerFrames === 0) {
            this.currentFrame++
        }
    }

    initAnimations() {
       const animationStatesArr = Object.values(this.animationStates).sort((a, b) => {return a.row - b.row}) // turn into an array and sort in ascending order with ".row"
        
        animationStatesArr.forEach(animation => { // go through each animation
            let framePositions = {} // saves the x/y positions for each frames 
            for(let frame = 0; frame < animation.frames; frame++) {
                framePositions[frame] = {x: frame * this.rendering.spriteWidth, y: animation.row * this.rendering.spriteHeight} // calculates x/y position according to Width/Height and the frame/row
            }
            
            this.animations[animation.name] = {name: animation.name, frames: framePositions} // add animation
        })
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
