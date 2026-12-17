export default class Player {
    constructor(uuid, ws, game) {
        this.uuid = uuid
        this.ws = ws
        this.game = game
        this.x = 100
        this.y = 51

        // movement variables
        this.acceleration = 45
        this.friction = 0.05
        this.maxSpeed = 180

        this.gravity = 80

        this.jumpStrength = -100
        this.maxFallSpeed = 500
        this.onGround = false
        this.jumpCooldown = 30
        this.jumpCooldownTally = 0
        this.coyoteTime = 6
        this.coyoteTimeTally = this.coyoteTime
        this.velocity = {
            x: 0,
            y: 0
        }
        this.onGround = false
        this.input = {left: false, right: false, jump: false}

        // hitbox
        this.hitbox = {
            offsetX: 8,
            offsetY: 5,
            height: 24,
            width: 14
        }
    }

    simulate() {
        if(this.input.left) {
            this.run("left")
        }else if(this.input.right) {
            this.run("right")
        }else if(this.input.jump) {
            console.log("jump")
            this.jump()
        }

        // gravity
        this.velocity.y += this.gravity * this.game.dt
        this.velocity.y = Math.min(this.velocity.y, this.maxFallSpeed) // limit fall speed

        if(this.onGround === false) {
            this.coyoteTimeTally = Math.max(0, this.coyoteTimeTally - this.game.dt)
        }
        // jump cooldown
        if(this.jumpCooldownTally > 0) this.jumpCooldownTally = Math.max(0, this.jumpCooldownTally - this.game.dt)

        // friction
        this.velocity.x *= Math.pow(this.friction, this.game.dt)
        
        // update position
        this.x += this.velocity.x * this.game.dt
        this.checkXCollision()

        this.y += this.velocity.y * this.game.dt
        this.checkYCollision()

        this.checkCollision()
    }

    run(direc) {
        if(direc === "right") {
            this.velocity.x += this.acceleration * this.game.dt
        }else if(direc === "left") {
            this.velocity.x -= this.acceleration * this.game.dt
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

    getHitbox() {
        const hitbox = {
            x: this.x + this.hitbox.offsetX,
            y: this.y + this.hitbox.offsetY,
            width: this.hitbox.width,
            height: this.hitbox.height
        }
        return hitbox
    }

    checkCollision() {
        const hitbox = this.getHitbox()
        const tileSize = this.game.constants.TILE_SIZE
        const world = this.game.worldManager.tileWorld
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
        const world = this.game.worldManager.tileWorld;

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
        const world = this.game.worldManager.tileWorld;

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