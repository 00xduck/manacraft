export default class Player  {
    constructor(ctx, camera, game) {
        this.x = 100
        this.y = 51

        this.input = {right: false, left: false, jump: false}


        this.velocity = {
            x: 0,
            y: 0
        }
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
        // hitbox
        this.hitbox = {
            offsetX: 8,
            offsetY: 5,
            height: 24,
            width: 14
        }
        // animation variables
        this.animationStates = {
            idle: {
                name: "idle",
                row: 0,
                frames: 3,
                stagger: 18
            },
            run: {
                name: "run",
                row: 1,
                frames: 4,
                stagger: 10
            },
            jump: {
                name: "jump",
                row: 2,
                frames: 3,
                stagger: 6
            },
            fall: {
                name: "fall",
                row: 3,
                frames: 1,
                stagger: 18
            },
            land: {
                name: "land",
                row: 4,
                frames: 3,
                stagger: 10
            }
        }
        this.animations = {}
        this.currentAnimation = "idle"
        this.currentFrame = 0
        this.DefaultStaggerFrames = 18

        this.currentBlock = "GRASS"
        
        this.camera = camera
        this.ctx = ctx
        this.game = game

        this.initAnimations()
    }

    update = (deltaTime) => {
        const dt = deltaTime * 60

        // handle input
        this.game.network.sendInput(this.input) // send input
        this.input = {right: false, left: false, jump: false}// reset input

        // procceed animation and set new animation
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

        if(this.game.constants.DEV_TOOLS.SHOW_HITBOXES) {
            const hitbox = this.getHitbox()
            this.ctx.strokeStyle = '#990c0c';
            this.ctx.strokeRect(Math.round(hitbox.x - this.game.camera.x), Math.round(hitbox.y - this.game.camera.y), hitbox.width, hitbox.height);
        }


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

        // debug anzeige
        if(this.game.constants.DEV_TOOLS.DEBUG_VALUES) {
            this.game.ctx_ui.font = "20px monospace"
            this.game.ctx_ui.fillStyle = "black"
            this.game.ctx_ui.textAlign = "left"
            this.game.ctx_ui.textBaseline = "top"
            
            this.game.ctx_ui.fillText("Animation: " + this.currentAnimation, 20, 50)
            this.game.ctx_ui.fillText("Frame: " + this.currentFrame, 20, 75)
            this.game.ctx_ui.fillText("X-Velocity: " + (Math.round(this.velocity.x * 100) / 100), 20, 100)
            this.game.ctx_ui.fillText("Y-Velocity: " + (Math.round(this.velocity.y * 100) / 100), 20, 125)
            this.game.ctx_ui.fillText("FPS: " + Math.round(this.game.FPS), 20, 150)
            this.game.ctx_ui.fillText("TPS: " + Math.round(this.game.network.tps), 20, 175)
            this.game.ctx_ui.fillText("X: " + Math.round(this.x), 20, 200)
            this.game.ctx_ui.fillText("Y: " + Math.round(this.y), 20, 225)
        }
    }

    updateAnimation() {
        if(!this.onGround) {
            if(this.velocity.y > 0) {
                this.changeAnimation("fall")
            }else {
                this.changeAnimation("jump")
            }
        }else {
            if(this.currentAnimation === "fall" || this.currentAnimation === "jump") {
                this.changeAnimation("land")
            }/*else if(this.currentAnimation === "land") {
                this.changeAnimation("idle")
                this.debugMessage = "idle Animation"
            }*/else if(Math.abs(this.velocity.x) > 0.5) {
                this.changeAnimation("run")
            }else {
                this.changeAnimation("idle")
            }
        }

        
        if(this.game.frame % this.animationStates[this.currentAnimation].stagger === 0) {
            this.currentFrame++
            if(this.currentFrame >= this.animationStates[this.currentAnimation].frames) {
                if(this.currentAnimation === "land") {
                    this.changeAnimation("idle")
                }
                this.currentFrame = 0
            }
        }
    }
    initAnimations() {
       const animationStatesArr = Object.values(this.animationStates).sort((a, b) => {return a.row - b.row}) // turn into an array and sort in ascending order with ".row"
        
        animationStatesArr.forEach(animation => { // go through each animation
            let framePositions = {} // saves the x/y positions for each frames 
            for(let frame = 0; frame < animation.frames; frame++) {
                framePositions[frame] = {x: frame * this.rendering.spriteWidth, y: animation.row * this.rendering.spriteHeight} // calculates x/y position according to Width/Height and the frame/row
            }
            
            this.animations[animation.name] = {name: animation.name, frames: framePositions, stagger: animation.stagger || this.DefaultStaggerFrames} // add animation
        })
    }
    changeAnimation(animation) {
        if(animation === this.currentAnimation){
            return;
        }
        this.currentFrame = 0
        this.currentAnimation = animation
    }

    getHitbox() {
        const hitbox = {
            x: this.x + this.hitbox.offsetX,
            y: this.y + this.hitbox.offsetY,
            width: this.hitbox.width,
            height: this.hitbox.height
        }
        return hitbox
    }

    createInput(input) {
        this.input[input] = true
        console.log(this.input )
    }

    breakTile(x, y) {
        const row = Math.floor(y / this.game.constants.TILE_SIZE)
        const column = Math.floor(x / this.game.constants.TILE_SIZE)
        this.debugMessage = this.game.helperFunctions.convertToWorldTile("AIR", this.game.tileData).name
        //this.game.world[row][column] = this.game.helperFunctions.convertToWorldTile("AIR", this.game.tileData)
        
    }

    placeTile(x, y) {
        const row = Math.floor(y / this.game.constants.TILE_SIZE)
        const column = Math.floor(x / this.game.constants.TILE_SIZE)

        //if(this.game.world[row][column].name === "AIR") {
        //    this.game.world[row][column] = this.game.helperFunctions.convertToWorldTile(this.currentBlock, this.game.tileData)
        //}d
    }
}
