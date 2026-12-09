export const TILE_SIZE = 16; // size of one tile in px

export const CHUNK_SIZE =  32;  // amount of tiles in one chunk

export const WORLD_HEIGHT = 11; // amount of tiles  along the y-axis
export const WORLD_WIDTH = 19; // amount of tiles  along the x-axis

export let DEV_TOOLS = {
    TILE_BORDERS: false
}

export const TILE = {
    AIR:  0,
    GRASS: 1,
    DIRT: 2,
    STONE:3
}

export const test_world = [
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [1,1,1,1,1,1,1,1,1,1,1,1,1,0,0,1,1,1,1],
    [2,2,2,2,2,2,2,2,2,2,2,2,2,1,1,2,2,2,2],
    [2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2],
    [3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3],
    [3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3],
    [3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3]
]