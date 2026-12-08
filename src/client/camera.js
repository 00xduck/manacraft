export default class Camera {
    constructor(canvas) {
        this.x = 0
        this.y = 0

        this.width = canvas.width
        this.height = canvas.height
    }

    follow(target) {  // follow the player or other target
        this.x = target.x - this.width / 2
        this.y = target.y - this.height /2
    }
}