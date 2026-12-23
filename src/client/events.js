export default class events {
    constructor(game) {
        this.game = game
        this.canvas = this.game.canvas
        this.keys = {left: {pressed: false}, right: {pressed: false}, jump: {pressed: false, justPressed: false}, click: {pressed: false, x: 0, y: 0, button: ""}}
    }

    addAllEvents() {
        document.addEventListener("contextmenu", (e) => e.preventDefault());

        addEventListener("mousemove", e => {
            game.mousePos = {x: e.clientX, y: e.clientY}
        })

        addEventListener("keydown", (e) => {
            if(e.code === "KeyA") this.keys.left.pressed = true

            if(e.code === "KeyD") this.keys.right.pressed = true

            if(e.code === "Space") {
                if(!this.keys.jump.pressed) this.keys.jump.justPressed = true

                this.keys.jump.pressed = true
            }

            if(e.code === "KeyE") {
                this.game.HUD.toggleMenu("inventory")
            }
        })

        addEventListener("keyup", e => {

            if(e.code === "KeyA") this.keys.left.pressed = false
            if(e.code === "KeyD") this.keys.right.pressed = false
        })

        addEventListener("pointerdown", e => {
            if(e.button === 0) {
                const rect = this.canvas.getBoundingClientRect();
                const x = Math.floor((e.clientX - rect.left) * (this.canvas.width / rect.width) + this.game.camera.x);
                const y =  Math.floor((e.clientY - rect.top) * (this.canvas.height / rect.height) + this.game.camera.y);
                
                this.keys.click = {pressed: true, x: x, y: y, button: "left"}
            }else if(e.button === 2) {
                e.preventDefault()
                const rect = this.canvas.getBoundingClientRect();
                const x = Math.floor((e.clientX - rect.left) * (this.canvas.width / rect.width) + this.game.camera.x);
                const y =  Math.floor((e.clientY - rect.top) * (this.canvas.height / rect.height) + this.game.camera.y);

                this.keys.click = {pressed: true, x: x, y: y, button: "right"}
            }
        })
    }

    resetInput() {
        this.keys = {left: {pressed: this.keys.left.pressed}, right: {pressed: this.keys.right.pressed}, jump: {pressed: false, justPressed: false}, click: {pressed: false, x: 0, y: 0, button: ""}}
    }
}
