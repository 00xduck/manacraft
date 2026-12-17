export default class Player  {
    constructor(ctx, camera, game) {
        this.x = 100
        this.y = 51

        // movement variables
        this.acceleration = 0.75
        this.velocity = {
            x: 0,
            y: 0
        }
        this.friction = 0.9
        this.maxSpeed = 3

        this.gravity = 0.5
        this.maxFallSpeed = 20
        this.onGround = false
        this.jumpCooldown = 30
        this.jumpCooldownTally = 0
        this.coyoteTime = 6
        this.coyoteTimeTally = this.coyoteTime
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

        // DEBUG
        this.debugMessage = ""

        this.currentBlock = "GRASS"
        
        this.camera = camera
        this.ctx = ctx
        this.game = game

        this.initAnimations()
    }

    update = (deltaTime) => {
        const dt = deltaTime * 60
        // gravity
        this.velocity.y += this.gravity * dt
        this.velocity.y = Math.min(this.velocity.y, this.maxFallSpeed) // limit fall speed

        if(this.onGround === false) {
            this.coyoteTimeTally = Math.max(0, this.coyoteTimeTally - dt)
        }
        // jump cooldown
        if(this.jumpCooldownTally > 0) this.jumpCooldownTally = Math.max(0, this.jumpCooldownTally - dt)

        // friction
        this.velocity.x *= Math.pow(this.friction, dt)
        this.velocity.y *= Math.pow(this.friction, dt)
        
        // update position
        this.x += this.velocity.x * dt
        this.checkXCollision()

        this.y += this.velocity.y * dt
        this.checkYCollision()

        this.checkCollision()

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
            this.game.ctx_ui.fillText("Debug msg: " + this.debugMessage, 20, 150)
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

        // prevents jumping and running simultainously: 
        //this.velocity.y = Math.max(-this.maxSpeed, Math.min(this.maxSpeed, this.velocity.y))
    }

    jump(deltaTime) {
        if((this.onGround || this.coyoteTimeTally > 0) /* check if coyote time hasnt expired yet*/ && this.jumpCooldownTally === 0) {
            
                this.coyoteTimeTally = 0 // reset coyoteTime
                const dt = deltaTime * 60
                this.velocity.y = -(10 * dt)
                this.jumpCooldownTally = this.jumpCooldown // add cooldown
        }
    }

    breakTile(x, y) {
        const row = Math.floor(y / this.game.constants.TILE_SIZE)
        const column = Math.floor(x / this.game.constants.TILE_SIZE)
        this.debugMessage = this.game.helperFunctions.convertToWorldTile("AIR", this.game.tileData).name
        this.game.world[row][column] = this.game.helperFunctions.convertToWorldTile("AIR", this.game.tileData)
        
    }

    placeTile(x, y) {
        const row = Math.floor(y / this.game.constants.TILE_SIZE)
        const column = Math.floor(x / this.game.constants.TILE_SIZE)

        this.debugMessage = "place"

        if(this.game.world[row][column].name === "AIR") {
            this.game.world[row][column] = this.game.helperFunctions.convertToWorldTile(this.currentBlock, this.game.tileData)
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
        const world = this.game.world;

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
        const world = this.game.world;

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
