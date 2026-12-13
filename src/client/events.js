export default class events {
    constructor(player) {
        this.player = player
        this.keys = {}
    }

    addAllEvents() {
        addEventListener("keydown", event => {
            this.keys[event.code] = true
        })
        addEventListener("keyup", event => {
            this.keys[event.code] = false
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