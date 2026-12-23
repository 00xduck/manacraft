import Slot from "./slot.js"

export default class HUD {
    constructor(game) {
        this.game = game

        this.menuManager = {
            inventory: false,
            escape: false
        }

        this.needsUpdate = true

        this.selectedSlot = 1
        this.hotbarUpgrade = "hand"
        this.hotbarWrapper = document.querySelector('.hotbar-wrapper')
        this.inventoryWrapper = document.querySelector('.inventory-wrapper')
        this.slotsWrapper = document.querySelector('.slots-wrapper')
    }

    toggleMenu(menu) {
        if(this.menuManager[menu]) {
            Object.keys(this.menuManager).forEach(key => { // set all menus to false
                this.menuManager[key] = false
            })
        }else {
            Object.keys(this.menuManager).forEach(key => { // set all menus to false
                this.menuManager[key] = false
            })

            this.menuManager[menu] = true
        }

        this.needsUpdate = true
    }

    update() {
        this.hotbarWrapper.innerHTML = ""
        this.slotsWrapper.innerHTML = ""

        if(this.hotbarUpgrade === "hand") {
            for(let i = 0;i<7;i++) {    
                let slot = document.createElement("div")
                if(this.selectedSlot === i + 1) {
                    slot.classList.add("slot-hand-selected")
                }else {
                    slot.classList.add("slot-hand")
                }
                this.hotbarWrapper.appendChild(slot)
            }
        }



        if(this.menuManager.inventory) {
            this.inventoryWrapper.classList.remove("display-none")

            // add all slots
            for(let x = 0;x<7;x++) {
                for(let y = 0;y<5;y++) {
                    const slot = document.createElement("div")
                    
                    slot.classList.add("inventory-slot")

                    this.slotsWrapper.appendChild(slot)

                    const invSlot = this.game.player.inventory.slots[y][x]
                    invSlot.addEvents(slot)
                    if(invSlot.item) {
                        invSlot.drawItem(slot)
                    }
                }
            }

        }else {
            this.inventoryWrapper.classList.add("display-none")
        }
    }
}