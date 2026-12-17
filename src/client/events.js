export default class events {
    constructor(game) {
        this.game = game
        this.canvas = this.game.canvas
        this.keys = {}
    }

    addAllEvents() {
        document.addEventListener("contextmenu", (e) => e.preventDefault());

        addEventListener("keydown", event => {
            this.keys[event.code] = true
        })
        addEventListener("keyup", event => {
            this.keys[event.code] = false
        })

        addEventListener("pointerdown", (e) => {
            if(e.button === 0) {
                const rect = this.canvas.getBoundingClientRect();
                const x = Math.floor((e.clientX - rect.left) * (this.canvas.width / rect.width) + this.game.camera.x);
                const y =  Math.floor((e.clientY - rect.top) * (this.canvas.height / rect.height) + this.game.camera.y);
                
                this.game.player.breakTile(x, y)
            }else if(e.button === 2) {
                e.preventDefault()
                const rect = this.canvas.getBoundingClientRect();
                const x = Math.floor((e.clientX - rect.left) * (this.canvas.width / rect.width) + this.game.camera.x);
                const y =  Math.floor((e.clientY - rect.top) * (this.canvas.height / rect.height) + this.game.camera.y);

                this.game.player.placeTile(x, y)
            }
        })
    }

    checkInput(deltaTime) {
        if(this.keys["KeyD"]) {
            this.game.player.createInput("right")
        }
        if(this.keys["KeyA"]) {
            this.game.player.createInput("left")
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
            this.game.player.createInput("jump")
        }
    }
}
