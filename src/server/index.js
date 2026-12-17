import { WebSocketServer } from "ws";
import Player from "./player.js"
import Game from "./game.js"
import constants from "../shared/constants.js"

const PORT = constants.PORT;
const TICK_MS = 50; // how many ms between ticks
const dt = TICK_MS / 1000

const wss = new WebSocketServer({port: PORT})

console.log("Server startet on: ws://localhost:" + PORT)

const game = new Game(TICK_MS)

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
            players: [player],
            world: game.worldManager.tileWorld
        })
    )

    ws.on("message", raw => { // receiving messages from the client
        let msg = JSON.parse(raw.toString())

        if(msg.type === "input") {
            player.input = {
                left: msg.left,
                right: msg.right,
                jump: msg.jump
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
        tick: "state.tick",
        players: [...game.players.values()]/* create an array of each player */.map((player) => ({ // create an object for each element of the array
            id: player.uuid,
            x: player.x,
            y: player.y,
            velocity: player.velocity,
            onGround: player.onGround
        }))
    }

    const message = JSON.stringify(state)

    game.players.forEach(player => {
        if(player.ws.readyState === 1) {
            player.ws.send(message) // send state to each player
        }
    })

}, TICK_MS)