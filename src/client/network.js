export default class Network {
    constructor(PORT, game) {
        this.url = "ws://localhost:" + PORT
        this.port = PORT

        this.game = game
        this.playerID = null

        this.ticks = 0
        this.clientTicks = 0
        this.lastTickTime = Date.now()
        this.tps = 0

        this.ws = null
    }

    connect() {
        this.ws = new WebSocket(this.url)

        this.ws.addEventListener("open", () => {
            console.log("Connected with server!")
        })

        this.ws.addEventListener("message", (event) => {
            const msg = JSON.parse(event.data)

            if(msg.type === "welcome") {
                this.playerID = msg.playerID
                this.game.world = msg.world
            }else if(msg.type === "state") {
                this.ticks++
                // calculate tick per second
                const now = Date.now()
                const delta = now - this.lastTickTime
                if(delta >= 1000) {
                    this.tps = this.ticks / (delta / 1000)

                    this.ticks = 0
                    this.lastTickTime = now
                }
                // apply player changes
                msg.players.forEach(player => {
                    if(player.id === this.playerID) {
                        this.game.player.applyServerState(player)
                    }
                })

                if(msg.worldChanges.length > 0) {
                    msg.worldChanges.forEach(change => {
                        this.game.world[change.row][change.column] = change.tile
                    })
                }
            }
        })

        this.ws.addEventListener("close", () => {
            console.log("Connection lost!")
        })
        this.ws.addEventListener("error", (err) => {
            console.error("WebSocket Error: " + err)
        })
    }

    sendInput() {
        if(this.ws.readyState !== WebSocket.OPEN) return;

        this.ws.send(
            JSON.stringify({
                type: "input",
                tick: this.clientTicks,
                input: {
                    left: { pressed: this.game.events.keys.left.pressed},
                    right: { pressed: this.game.events.keys.right.pressed},
                    jump: { pressed: this.game.events.keys.jump.pressed, justPressed: this.game.events.keys.jump.justPressed},
                    click: { pressed: this.game.events.keys.left.pressed, x: this.game.events.keys.click.x, y: this.game.events.keys.click.y, button: this.game.events.keys.click.button},
                }
            })
        )
    }
}