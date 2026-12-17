export default class events {
    constructor(game) {
        this.game = game
        this.canvas = this.game.canvas
        this.keys = {}
    }

    addAllEvents() {
        addEventListener("keydown", event => {
            this.keys[event.code] = true
        })
        addEventListener("keyup", event => {
            this.keys[event.code] = false
        })

        addEventListener("pointerdown", (e) => {
            if(e.button === 0) {
                this.game.player.debugMessage = e.button
                const rect = this.canvas.getBoundingClientRect();
                const x = Math.floor((e.clientX - rect.left) * (this.canvas.width / rect.width) + this.game.camera.x);
                const y =  Math.floor((e.clientY - rect.top) * (this.canvas.height / rect.height) + this.game.camera.y);
                
                this.game.player.breakTile(x, y)
            }else if(e.button === 2) {
                this.game.player.debugMessage = e.button
                const rect = this.canvas.getBoundingClientRect();
                const x = Math.floor((e.clientX - rect.left) * (this.canvas.width / rect.width) + this.game.camera.x);
                const y =  Math.floor((e.clientY - rect.top) * (this.canvas.height / rect.height) + this.game.camera.y);

                this.game.player.placeTile(x, y)
            }
        })
    }

    checkInput(deltaTime) {
        let isMoving = false
        if(this.keys["KeyD"]) {
            this.game.player.run("right", deltaTime)
            isMoving = true
        }
        if(this.keys["KeyA"]) {
            this.game.player.run("left", deltaTime)
            isMoving = true
        }
        if(this.keys["KeyW"]) {
            this.game.player.run("up", deltaTime)
            isMoving = true
        }
        if(this.keys["KeyS"]) {
            this.game.player.run("down", deltaTime)
            isMoving = true
        }

        if(this.keys["Digit1"]) {
            this.game.player.currentBlock = "GRASS"
        }
        if(this.keys["Digit2"]) {
            this.game.player.currentBlock = "DIRT"
        }
        if(this.keys["Digit3"]) {
            this.game.player.currentBlock = "STONE"
        }
        

        if(this.keys["Space"]) {
            this.game.player.jump(deltaTime)
            isMoving = true
        }

        if(!isMoving) {
            this.game.player.changeAnimation("idle")
        }
    }
}
