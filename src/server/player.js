export default class Player {
    constructor(uuid, ws, game) {
        this.uuid = uuid
        this.ws = ws
        this.game = game
        this.x = 100
        this.y = 51


        this.currentTile = "DIRT"

        // movement variables
        this.acceleration = 175
        this.friction = 0.05
        this.maxSpeed = 300

        this.gravity = 300

        this.jumpStrength = -150
        this.maxFallSpeed = 400
        this.onGround = false
        this.jumpCooldown = 0 // 200 ms
        this.jumpCooldownTally = 0
        this.coyoteTime = 0.1
        this.coyoteTimeTally = this.coyoteTime
        this.velocity = {
            x: 0,
            y: 0
        }
        this.onGround = false
        this.input = {
            left: {input: false},
            right: {input: false},
            jump: {input: false},
            click: {input: false, x: 0, y: 0, click: null}
        }

        // hitbox
        this.hitbox = {
            offsetX: 8,
            offsetY: 5,
            height: 24,
            width: 14
        }
    }

    simulate() {
        this.handleInput()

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

    handleInput() {
        if(!this.game.input) return;

        if(this.game.input.left.pressed) {
            this.run("left")
        }
        if(this.game.input.right.pressed) {
            this.run("right")
        }

        if(this.game.input.jump.pressed && this.game.input.jump.justPressed) {
            this.jump()
        }

        if(this.game.input.click.pressed) {
            if(this.game.input.click.button === "left") this.breakTile(this.game.input.click.x, this.game.input.click.y)
            else if(this.game.input.click.button === "right") this.placeTile(this.game.input.click.x, this.game.input.click.y)
        }

        this.game.input = null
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

    breakTile(x, y) {
        const row = Math.floor(y / this.game.constants.TILE_SIZE)
        const column = Math.floor(x / this.game.constants.TILE_SIZE)
        this.game.worldManager.editWorld(row, column, "AIR")
    }

    placeTile(x, y) {
        const row = Math.floor(y / this.game.constants.TILE_SIZE)
        const column = Math.floor(x / this.game.constants.TILE_SIZE)

        if(!this.game.worldManager.tileWorld[row] || !this.game.worldManager.tileWorld[row][column]) return;

        if(this.game.worldManager.tileWorld[row][column].name === "AIR") {
            this.game.worldManager.editWorld(row, column, this.currentTile)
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