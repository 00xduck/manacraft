export const TILE_SIZE = 32; // size of one tile in px

export const CHUNK_SIZE =  32;  // amount of tiles in one chunk

export const WORLD_HEIGHT = 10; // amount of tiles  along the y-axis
export const WORLD_WIDTH = 26; // amount of tiles  along the x-axis

export let DEV_TOOLS = {
    TILE_BORDERS: false,
    SHOW_HITBOXES: true
}

export const TILE = {
    AIR:  0,
    GRASS: 1,
    DIRT: 2,
    STONE:3
}

export const test_world = [
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,1,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,1,1,1,1],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,1,2,2,2,2],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,1,2,2,2,2,2],
    [1,1,1,1,1,1,1,1,1,1,1,1,1,0,0,1,1,1,1,1,2,2,3,3,3,3],
    [2,2,2,2,2,2,2,2,2,2,2,2,1,1,1,1,2,2,2,2,2,3,3,3,3,3],
    [2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,3,3,3,3,3,3,3],
    [3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3],
    [3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3],
    [3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3]
]

const CONSTANTS = {
    TILE_SIZE: TILE_SIZE,
    CHUNCK_SIZE: CHUNK_SIZE,
    WORLD_WIDTH: WORLD_WIDTH,
    WORLD_HEIGH: WORLD_HEIGHT,
    DEV_TOOLS: DEV_TOOLS,
    TILE: TILE,
    test_world: test_world
}

export default CONSTANTS