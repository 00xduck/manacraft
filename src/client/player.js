import Inventory from "./inventory.js"

export default class Player  {
    constructor(ctx, camera, game) {
        this.x = 100
        this.y = 51

        // movement variables
        this.acceleration = 45
        this.friction = 0.05
        this.maxSpeed = 180

        this.gravity = 150

        this.jumpStrength = -100
        this.maxFallSpeed = 500
        this.onGround = false
        this.jumpCooldown = 0.2 // 200 ms
        this.jumpCooldownTally = 0
        this.coyoteTime = 0.1
        this.coyoteTimeTally = this.coyoteTime
        this.velocity = {
            x: 0,
            y: 0
        }

        this.accumulator = 0
        this.dt = 1 / 60 // same dt as in the server
        this.ticks = 0
        this.lastTickTime = Date.now()
        this.ups = 0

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
        this.jumpAnimationPlayed = false
        this.animations = {}
        this.currentAnimation = "idle"
        this.currentFrame = 0
        this.DefaultStaggerFrames = 18


        this.currentBlock = "GRASS"
        
        this.camera = camera
        this.ctx = ctx
        this.game = game
        
        this.inventory = new Inventory(this.game)

        this.initAnimations()
    }

    update = (deltaTime) => {

        // run one tick
        this.accumulator += deltaTime
        while(this.accumulator >= this.dt) {
            const now = Date.now()
            const delta = now - this.lastTickTime
            if(delta >= 1000) {
                this.ups = this.ticks / (delta / 1000)

                this.ticks = 0
                this.lastTickTime = now
            }
            //this.simulatePlayer(this.dt)

            // handle input
            this.game.network.sendInput() // send input
            this.game.events.resetInput()

            this.ticks++
            this.game.network.clientTicks++
            this.accumulator -= this.dt
        }

        // run every frame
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
            
            this.game.ctx_ui.fillText("Animation: " + this.currentAnimation, 150, 50)
            this.game.ctx_ui.fillText("Frame: " + this.currentFrame, 150, 75)
            this.game.ctx_ui.fillText("X-Velocity: " + (Math.round(this.velocity.x * 100) / 100), 150, 100)
            this.game.ctx_ui.fillText("Y-Velocity: " + (Math.round(this.velocity.y * 100) / 100), 150, 125)
            this.game.ctx_ui.fillText("FPS: " + Math.round(this.game.FPS), 150, 150)
            this.game.ctx_ui.fillText("UPS: " + Math.round(this.ups), 150, 175)
            this.game.ctx_ui.fillText("TPS: " + Math.round(this.game.network.tps), 150, 200)
            this.game.ctx_ui.fillText("X: " + Math.round(this.x), 150, 225)
            this.game.ctx_ui.fillText("Y: " + Math.round(this.y), 150, 250)
        }
    }

    simulatePlayer(dt) {
        if(this.input.left.input) {
            this.run("left")
        }else if(this.input.right.input) {
            this.run("right")
        }
        
        if(this.input.jump.input) {
            this.jump()
        }


        // gravity
        this.velocity.y += this.gravity * dt
        this.velocity.y = Math.min(this.velocity.y, this.maxFallSpeed) // limit fall speed

        if(this.onGround === false) {
            this.coyoteTimeTally = Math.max(0, this.coyoteTimeTally - dt)
        }
        // jump cooldown
        if(this.jumpCooldownTally > 0) this.jumpCooldownTally = Math.max(0, this.jumpCooldownTally - 1)

        // friction
        this.velocity.x *= Math.pow(this.friction, dt)
        
        // update position
        this.x += this.velocity.x * this.dt
        this.checkXCollision()

        this.y += this.velocity.y * this.dt
        this.checkYCollision()

        //this.checkCollision()
    }

    applyServerState(state) {
        this.game.player.velocity.x = state.velocity.x
        this.game.player.velocity.y = state.velocity.y
        this.game.player.x = state.x
        this.game.player.y = state.y
        this.game.player.onGround = state.onGround
    }

    updateAnimation() {
        if(!this.onGround) {
            if(this.velocity.y > 0 || this.jumpAnimationPlayed) {
                this.changeAnimation("fall")
                if(this.velocity.x > 10) {
                    this.rendering.lastDirec = "right"
                }else {
                    this.rendering.lastDirec = "left"
                }
            }else {
                this.changeAnimation("jump")
                if(this.velocity.x > 10) {
                    this.rendering.lastDirec = "right"
                }else {
                    this.rendering.lastDirec = "left"
                }
            }
        }else {
            this.jumpAnimationPlayed = false
            if(this.currentAnimation === "fall" || this.currentAnimation === "jump") {
                this.changeAnimation("land")
            }/*else if(this.currentAnimation === "land") {
                this.changeAnimation("idle")
                this.debugMessage = "idle Animation"
            }*/else if(Math.abs(this.velocity.x) > 0.5) {
                this.changeAnimation("run")
                if(this.velocity.x > 0.5) {
                    this.rendering.lastDirec = "right"
                }else {
                    this.rendering.lastDirec = "left"
                }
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
                if(this.currentAnimation === "jump") this.jumpAnimationPlayed = true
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

    run(direc) {
        if(direc === "right") {
            this.velocity.x += this.acceleration * this.dt
        }else if(direc === "left") {
            this.velocity.x -= this.acceleration * this.dt
        }
        
        // check if max  speed is exceeded and set it to max speed if it is
        // for -x/-y and +x/+y
        this.velocity.x = Math.max(-this.maxSpeed, Math.min(this.maxSpeed, this.velocity.x))

        // prevents jumping and running simultainously: 
        //this.velocity.y = Math.max(-this.maxSpeed, Math.min(this.maxSpeed, this.velocity.y))
    }

    jump() {
        if((this.onGround || this.coyoteTimeTally > 0) /* check if coyote time hasnt expired yet*/ && this.jumpCooldownTally === 0) {
            this.coyoteTimeTally = 0 // reset coyoteTime
            this.velocity.y = this.jumpStrength
            this.jumpCooldownTally = this.jumpCooldown // add cooldown
        }
    }

    checkCollision() {
        const hitbox = this.getHitbox()
        const tileSize = this.game.constants.TILE_SIZE
        const world = this.game.world
        this.onGround = false

        const startX = Math.floor(hitbox.x / tileSize) // calculates in which column of the world the player is (Start - End)
        const endX = Math.floor((hitbox.x + hitbox.width - 1) / tileSize)

        const tileY = Math.floor((hitbox.y + hitbox.height) / tileSize) // calculates in which row the player is

        for(let x = startX; x <= endX; x++) {
            const tile = world[tileY]?.[x] // get tile -- "?": optional chaining to prevent errors if world[tileY] doenst exist
            if(!tile || !tile.index || !this.game.tileData[tile.index].solid) continue // if there's no tile or the tile is air: move on

            const tileTop = tileY * tileSize // calculates the top of the tile

            if(hitbox.y + hitbox.height > tileTop) {

                this.y = tileTop - this.hitbox.offsetY - this.hitbox.height

                this.velocity.y = 0

                this.onGround = true
                this.coyoteTimeTally = this.coyoteTime // reset coyote time
            }
        }

    }

    checkXCollision() {
        const hitbox = this.getHitbox();
        const tileSize = this.game.constants.TILE_SIZE;
        const world = this.game.world

        if (this.velocity.x > 0) {
            const tileX = Math.floor((hitbox.x + hitbox.width) / tileSize);
            const startY = Math.floor(hitbox.y / tileSize);
            const endY   = Math.floor((hitbox.y + hitbox.height - 1) / tileSize);

            for (let y = startY; y <= endY; y++) {
                const tile = world[y]?.[tileX];
                if (!tile || !tile.index || !this.game.tileData[tile.index].solid) continue;

                this.x = tileX * tileSize - this.hitbox.offsetX - this.hitbox.width;
                this.velocity.x = 0;
                return;
            }
        } else if (this.velocity.x < 0) {
            const tileX = Math.floor(hitbox.x / tileSize);
            const startY = Math.floor(hitbox.y / tileSize);
            const endY   = Math.floor((hitbox.y + hitbox.height - 1) / tileSize);

            for (let y = startY; y <= endY; y++) {
                const tile = world[y]?.[tileX];
                if (!tile || !tile.index || !this.game.tileData[tile.index].solid) continue;

                this.x = (tileX + 1) * tileSize - this.hitbox.offsetX;
                this.velocity.x = 0;
                return;
            }
        }
    }

    checkYCollision() {
        const hitbox = this.getHitbox();
        const tileSize = this.game.constants.TILE_SIZE;
        const world = this.game.world

        this.onGround = false;
        const startX = Math.floor(hitbox.x / tileSize);
        const endX   = Math.floor((hitbox.x + hitbox.width - 1) / tileSize);
        const startY = Math.floor(hitbox.y / tileSize);
        const endY   = Math.floor((hitbox.y + hitbox.height - 1) / tileSize);

        for (let y = startY; y <= endY; y++) {
            for (let x = startX; x <= endX; x++) {
                const tile = world[y]?.[x];
                if (!tile || !tile.index  || !this.game.tileData[tile.index].solid) continue;

                const tileTop    = y * tileSize;
                const tileBottom = tileTop + tileSize;

                if (this.velocity.y > 0) {
                    this.y = tileTop - this.hitbox.offsetY - this.hitbox.height;
                    this.velocity.y = 0;
                    this.onGround = true;
                }
                else if (this.velocity.y < 0) {
                    this.y = tileBottom - this.hitbox.offsetY;
                    this.velocity.y = 0;
                }
            }
        }
    }
}
