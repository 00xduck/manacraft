export default class events {
    constructor(player, canvas) {
        this.player = player
        this.canvas = canvas
        this.keys = {}
    }

    addAllEvents() {
        addEventListener("keydown", event => {
            this.keys[event.code] = true
        })
        addEventListener("keyup", event => {
            this.keys[event.code] = false
        })

        addEventListener("click", (e) => {
            const rect = this.canvas.getBoundingClientRect();
            const x = Math.floor((e.clientX - rect.left) * (this.canvas.width / rect.width));
            const y =  Math.floor((e.clientY - rect.top) * (this.canvas.height / rect.height));
            
            this.player.breakTile(x, y)
        })
    }

    checkInput(deltaTime) {
        let isMoving = false
        if(this.keys["KeyD"]) {
            this.player.run("right", deltaTime)
            isMoving = true
        }
        if(this.keys["KeyA"]) {
            this.player.run("left", deltaTime)
            isMoving = true
        }
        if(this.keys["KeyW"]) {
            this.player.run("up", deltaTime)
            isMoving = true
        }
        if(this.keys["KeyS"]) {
            this.player.run("down", deltaTime)
            isMoving = true
        }

        if(this.keys["Space"]) {
            this.player.jump(deltaTime)
            isMoving = true
        }

        if(!isMoving) {
            this.player.changeAnimation("idle")
        }
    }
}