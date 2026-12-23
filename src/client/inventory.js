import Slot from "./slot.js"

export default class Inventory {
    constructor(game) {
        this.game = game
        this.hotbar = []
        this.hotbarUpgrade = {}
        this.slots = [
            [new Slot(null, {x:0,y:0}, this.game),new Slot(null, {x:1,y:0}, this.game),new Slot(null, {x:2,y:0}, this.game),new Slot(null, {x:3,y:0}, this.game),new Slot(null, {x:4,y:0}, this.game),new Slot(null, {x:5,y:0}, this.game),new Slot(null, {x:6,y:0}, this.game)],
            [new Slot(null, {x:0,y:1}, this.game),new Slot(null, {x:1,y:1}, this.game),new Slot(null, {x:2,y:1}, this.game),new Slot(null, {x:3,y:1}, this.game),new Slot(null, {x:4,y:1}, this.game),new Slot(null, {x:5,y:1}, this.game),new Slot(null, {x:6,y:1}, this.game)],
            [new Slot(null, {x:0,y:2}, this.game),new Slot(null, {x:1,y:2}, this.game),new Slot(null, {x:2,y:2}, this.game),new Slot(null, {x:3,y:2}, this.game),new Slot(null, {x:4,y:2}, this.game),new Slot(null, {x:5,y:2}, this.game),new Slot(null, {x:6,y:2}, this.game)],
            [new Slot(null, {x:0,y:3}, this.game),new Slot(null, {x:1,y:3}, this.game),new Slot(null, {x:2,y:3}, this.game),new Slot(null, {x:3,y:3}, this.game),new Slot(null, {x:4,y:3}, this.game),new Slot(null, {x:5,y:3}, this.game),new Slot(null, {x:6,y:3}, this.game)],
            [new Slot(null, {x:0,y:4}, this.game),new Slot(null, {x:1,y:4}, this.game),new Slot(null, {x:2,y:4}, this.game),new Slot(null, {x:3,y:4}, this.game),new Slot(null, {x:4,y:4}, this.game),new Slot(null, {x:5,y:4}, this.game),new Slot(null, {x:6,y:4}, this.game)]
        ]
        this.accessories = []
        this.dragSlot = new Slot(null, "dragSlot", this.game)

        this.addItem("wood", 1, {x: 0, y: 0})
    }

    addItem(item, amount, slot) { // slot = {x, y} if slot === null then first available slot
        this.slots[slot.y][slot.x].item = new (this.game.ItemClass)(item, this.game.itemData)
        this.slots[slot.y][slot.x].amount += amount
    }

    removeItem(item, amount) {

    }


}

// HUD.js -> elem - SLOT.js - index <- inventory.js