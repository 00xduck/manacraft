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

        return await res.json()
    }
}