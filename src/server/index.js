import { WebSocketServer } from "ws";
import Player from "./player.js"
import Game from "./game.js"
import constants from "../shared/constants.js"

const PORT = constants.PORT;
const TICK_RATE = 60
const TICK_MS = 1000 / TICK_RATE // how many ms between ticks

const wss = new WebSocketServer({port: PORT})

console.log("Server startet on: ws://localhost:" + PORT)

const game = new Game(TICK_RATE)

wss.on("connection", (ws) => { // when client connects
    const uuid = crypto.randomUUID(); // create unique identifier
    const player = new Player(uuid, ws, game) // create player

    game.addPlayer(player, ws, game) // add player to player map

    console.log(`Client connected: ${uuid}`)

    ws.send( // send welcome message and initial data
        JSON.stringify({
            type: "welcome",
            playerID: uuid,
            tick: game.tick,
            players: [{velocity: player.velocity, x: player.x, y: player.y, onGround: player.onGround}],
            world: game.worldManager.tileWorld
        })
    )

    ws.on("message", raw => { // receiving messages from the client
        let msg = JSON.parse(raw.toString())
        if(msg.type === "input") {
            game.input = {
                left: { pressed: msg.input.left.pressed},
                right: { pressed: msg.input.right.pressed},
                jump: { pressed: msg.input.jump.pressed, justPressed: msg.input.jump.justPressed},
                click: { pressed: msg.input.click.pressed, x: msg.input.click.x, y: msg.input.click.y, button: msg.input.click.button},
            }
        }
    })
    
    ws.on("close", () => { // checking for clients disconnecting
        game.players.delete(ws)
        console.log(`Client disconnected: ${uuid}`)
    })
})

setInterval(() => {
    game.tick++

    // simulate all client input
    game.players.forEach(player => {
        player.simulate()
    })


    // send states to all clients
    const state =  {
        type: "state",
        tick: game.tick,
        worldChanges: game.worldManager.lastChanges, // send all world changes by players
        players: [...game.players.values()]/* create an array of each player */.map((player) => ({ // create an object for each element of the array
            id: player.uuid,
            x: player.x,
            y: player.y,
            velocity: player.velocity,
            onGround: player.onGround
        }))
    }
    game.worldManager.lastChanges = [] // reset world changes

    const message = JSON.stringify(state)

    game.players.forEach(player => {
        if(player.ws.readyState === 1) {
            player.ws.send(message) // send state to each player
        }
    })

}, TICK_MS)