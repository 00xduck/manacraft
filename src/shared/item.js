export default class item {
    constructor(identifier, itemData) {
        this.name = ""
        this.index = -1
        this.description = ""
        this.rarity = ""

        this.initItem(identifier, itemData)
    }

    initItem(identifier, itemData) {
        const item = itemData[identifier]
        if(item) {
            this.name = item.name
            this.index = item.index
            this.description = item.description
            this.rarity = item.rarity
        }else {
            alert("Item loading error: " + identifier)
        }
    }
}