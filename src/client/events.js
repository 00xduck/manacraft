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
                
                this.game.player.input.click = {input: true, x: x, y: y, button: "left"}
                this.game.player.newInput = true
            }else if(e.button === 2) {
                e.preventDefault()
                const rect = this.canvas.getBoundingClientRect();
                const x = Math.floor((e.clientX - rect.left) * (this.canvas.width / rect.width) + this.game.camera.x);
                const y =  Math.floor((e.clientY - rect.top) * (this.canvas.height / rect.height) + this.game.camera.y);

                this.game.player.input.click = {input: true, x: x, y: y, button: "right"}
                this.game.player.newInput = true
            }
        })
    }

    checkInput(deltaTime) {
        if(this.keys["KeyD"]) {
            this.game.player.input.right = true
                this.game.player.newInput = true
        }
        if(this.keys["KeyA"]) {
            this.game.player.input.left = true
                this.game.player.newInput = true
        }
        

        if(this.keys["Space"]) {
            this.game.player.input.jump = true
                this.game.player.newInput = true
        }
    }
}
