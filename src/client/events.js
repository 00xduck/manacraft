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
        if(this.keys["KeyD"]) this.player.run("right", deltaTime)
        if(this.keys["KeyA"]) this.player.run("left", deltaTime)
        if(this.keys["KeyW"]) this.player.run("up", deltaTime)
        if(this.keys["KeyS"]) this.player.run("down", deltaTime)
    }
}