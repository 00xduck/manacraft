export default class Slot {
    constructor(content, slot, game) {
        this.game = game
        this.slotPos = slot
        this.item = null
        this.amount = 0

        if(content) {
            this.item = content.item
            this.amount = content.amount
        }
    }

    addEvents(elem) {
        elem.addEventListener("click", e => {
            if(e.button === 0) {
                if(this.game.player.inventory.dragSlot?.item) {
                    const dragSlot = this.game.player.inventory.dragSlot

                    this.item = dragSlot.item
                    this.amount = dragSlot.amount

                    dragSlot.item = null
                    dragSlot.amount = 0
                }else {
                    if(this.item) {
                        const dragSlot = this.game.player.inventory.dragSlot

                        dragSlot.item = this.item
                        dragSlot.amount = this.amount

                        this.item = null
                        this.amount = null
                    }
                }
            }
            this.game.HUD.needsUpdate = true
        })
    }

    drawItem(elem) {
        const itemDiv = document.createElement("div")

        itemDiv.classList.add("item-slot")

        const position = {
            x: 16 * this.item.index,
            y: 16 * this.item.index
        }

        itemDiv.style.backgroundPosition = `${position.x}px ${position.y}px`

        elem.appendChild(itemDiv)
    }
}