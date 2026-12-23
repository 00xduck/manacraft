export default class helperFunctions {
    checkAABB(a, b) {
        return (
            a.x < b.x + b.width &&
            a.x + a.width > b.x &&
            a.y < b.y + b.height &&
            a.y + a.height > b.y
        )
    }

    async loadTileData() {
        const res = await fetch("./src/assets/data/tiles.json")

        let raw = await res.json()
        let tileData = raw

        for (const val of Object.values(raw)) { 
            tileData[val.index] = val;
        }

        return tileData
    }

    async loadItemData() {
        const res = await fetch("./src/assets/data/items.json")

        let raw = await res.json()
        let itemData = raw

        for (const val of Object.values(raw)) { 
            itemData[val.index] = val;
        }

        return itemData
    }
    convertToWorldTile(tileName, tileData) {
        return {name: tileData[tileName].name, endurance: tileData[tileName].endurance, index: tileData[tileName].index}
    }
}
