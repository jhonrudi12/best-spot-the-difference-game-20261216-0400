// The fourteen living dioramas of the museum. Each exhibit is a hand-placed
// cast of procedural objects; the right-hand frame carries designed mutations
// (never random noise): vanish, appear, recolour, resize, shift, flip, detail
// count, label text and rotation. Difficulty rises exhibit by exhibit.
const O = (kind, x, y, s, c, extra = {}) => ({ kind, x, y, s, c, ...extra });
const D = (i, t, v, label) => ({ i, t, v, label });
const A = (obj, label) => ({ t: 'appear', obj, label });

export const SCENES = [
  { name: 'Harbor Dawn', sub: 'Exhibit I · the fishing fleet wakes', seed: 101, sky: ['#2e5f8a', '#f2a65a', '#ffd9a0'], ground: '#3f7d5c', groundY: 352, water: '#2e7fb8', ridge: 'rgba(46,74,110,0.55)',
    objs: [
      O('sun', 96, 150, 34, '#ffd34d', { ground: false }), O('cloud', 250, 84, 30, '#fff3e0', { ground: false }),
      O('cloud', 470, 64, 24, '#ffe3c2', { ground: false }), O('bird', 356, 128, 17, '#3a5a7c', { ground: false }),
      O('bird', 420, 168, 14, '#e8eef4', { ground: false, flip: 1 }), O('lighthouse', 528, 372, 34, '#f4f1e8', { n: 3 }),
      O('boat', 150, 442, 34, '#c0392b', { c2: '#ffffff', n: 3 }), O('boat', 348, 468, 27, '#2e6da4', { c2: '#ffe9a8', n: 2, flip: 1 }),
      O('house', 66, 378, 30, '#f2d8a8', { c2: '#b03a2e', n: 2 }), O('house', 168, 384, 25, '#cfe3f2', { c2: '#2e6da4', n: 2 }),
      O('tree', 262, 386, 27, '#2e7d46', { n: 4 }), O('barrel', 300, 410, 19, '#a06a35', { text: '7' }),
      O('lamp', 452, 404, 22, '#ffd98a'), O('anchor', 96, 470, 20, '#54606e'),
      O('sign', 408, 398, 17, '#2e6da4', { text: 'PIER 9' }), O('crate' in {} ? 'rock' : 'rock', 486, 452, 24, '#7d8794'),
      O('flag', 210, 392, 20, '#e8452c', { n: 1 }),
    ],
    diffs: [
      D(0, 'recolor', '#ff8c42', 'the sun turns amber'), D(3, 'flip', 1, 'a gull turns around'),
      D(5, 'detail', 2, 'the lighthouse loses a stripe'), D(6, 'recolor', '#2e9be6', 'the red boat is repainted blue'),
      D(14, 'label', 'PIER 6', 'the pier sign changes number'),
    ] },
  { name: 'Alpine Village', sub: 'Exhibit II · snow on the chalets', seed: 202, sky: ['#7db8e8', '#cfe8fb', '#eef7ff'], ground: '#eef4fa', groundY: 330, ridge: 'rgba(120,160,200,0.5)', deco: 'snow',
    objs: [
      O('sun', 520, 120, 30, '#ffdf6b', { ground: false }), O('cloud', 140, 78, 28, '#ffffff', { ground: false }),
      O('mountain', 120, 356, 62, '#8fa8c8'), O('mountain', 470, 356, 74, '#7d99bd'),
      O('house', 210, 428, 36, '#f7e3c0', { c2: '#8a4b2a', n: 2 }), O('house', 392, 442, 30, '#f2c9c0', { c2: '#6e3b2a', n: 3 }),
      O('pine', 76, 452, 30, '#1f6b4a', { n: 1, c2: '#ffd34d' }), O('pine', 300, 462, 25, '#2a7d57'),
      O('pine', 512, 458, 33, '#1f6b4a'), O('snowman', 150, 478, 24, '#33415e', { n: 3 }),
      O('lamp', 330, 470, 20, '#ffd98a'), O('bench', 452, 486, 24, '#8a5a2a'),
      O('bird', 330, 130, 15, '#c0392b', { ground: false }), O('sign', 262, 478, 15, '#6e4a2f', { text: 'SKI' }),
      O('rock', 548, 486, 20, '#aebfd2'), O('cat', 96, 492, 17, '#e8873a', { n: 3 }),
      O('flag', 210, 428, 17, '#2e9be6', { n: 1 }),
    ],
    diffs: [
      D(4, 'detail', 3, 'a chalet gains a window'), D(6, 'vanish', 0, 'the star-topped pine is gone'),
      D(9, 'detail', 2, 'the snowman loses a button'), D(12, 'shift', [46, -22], 'the robin flies higher'),
      D(13, 'label', 'SPA', 'the sign now points to the spa'), A(O('gift', 520, 492, 17, '#c0392b', { c2: '#ffd34d' }), 'a gift appears by the bench'),
    ] },
  { name: 'Bamboo Garden', sub: 'Exhibit III · petals on still water', seed: 303, sky: ['#a8d8c8', '#e6f4dc', '#fdf6e0'], ground: '#5da85f', groundY: 348, water: '#6fc3b8', deco: 'petals',
    objs: [
      O('sun', 84, 118, 28, '#ffd34d', { ground: false }), O('cloud', 330, 70, 26, '#ffffff', { ground: false }),
      O('pagoda', 486, 392, 34, '#f2e3c8', { c2: '#37503e', n: 3 }), O('torii', 140, 420, 34, '#c0392b', { n: 1 }),
      O('tree', 292, 404, 40, '#f2a7c3', { n: 7, c2: '#ffffff' }), O('bridge', 300, 470, 44, '#b03a2e', { n: 5 }),
      O('lamp', 196, 452, 19, '#ffd98a'), O('lamp', 420, 452, 19, '#ffd98a', { flip: 1 }),
      O('bird', 398, 140, 16, '#f4f1e8', { ground: false }), O('butterfly', 214, 300, 17, '#9b5de5', { ground: false }),
      O('rock', 84, 478, 26, '#8d99a8'), O('flower', 520, 478, 16, '#ff6b9d', { n: 6 }),
      O('flower', 470, 492, 13, '#ffd34d', { n: 5 }), O('sign', 356, 440, 15, '#37503e', { text: 'ZEN' }),
      O('cat', 120, 490, 16, '#f4f1e8', { n: 0 }), O('lantern', 252, 210, 19, '#ff8c42', { ground: false }),
    ],
    diffs: [
      D(2, 'detail', 4, 'the pagoda grows a tier'), D(3, 'recolor', '#2e6da4', 'the gate is painted blue'),
      D(8, 'flip', 1, 'the crane turns around'), D(9, 'recolor', '#2e9be6', 'the butterfly turns blue'),
      D(13, 'label', 'TEA', 'the sign now says TEA'), D(15, 'resize', 1.45, 'a lantern swells larger'),
    ] },
  { name: 'Desert Caravan', sub: 'Exhibit IV · noon over the dunes', seed: 404, sky: ['#f7b733', '#ffd98a', '#fff0c8'], ground: '#e8b96a', groundY: 336, ridge: 'rgba(214,150,70,0.55)',
    objs: [
      O('sun', 300, 128, 40, '#ffcf3f', { ground: false }), O('cloud', 110, 76, 24, '#fff6e0', { ground: false }),
      O('pyramid', 128, 392, 52, '#e0aa5e', { n: 4 }), O('pyramid', 486, 404, 40, '#d69e4e', { n: 3 }),
      O('camel', 258, 462, 34, '#c98d4e', { n: 1, c2: '#c0392b' }), O('camel', 420, 478, 27, '#b87f42', { flip: 1 }),
      O('palm', 66, 452, 34, '#2e9e5b'), O('cactus', 540, 466, 26, '#2e8b57', { n: 2 }),
      O('tent', 356, 442, 32, '#c8552e', { c2: '#ffd34d' }), O('barrel', 176, 478, 18, '#8a5a2a', { text: 'H2O' }),
      O('bird', 470, 150, 15, '#7a4a22', { ground: false }), O('rock', 300, 492, 18, '#c99a5b'),
      O('sign', 96, 486, 15, '#8a5a2a', { text: 'OASIS' }), O('flower', 500, 494, 12, '#ff6b9d', { n: 5 }),
      O('flag', 356, 442, 16, '#2e9be6', {}),
    ],
    diffs: [
      D(2, 'detail', 6, 'the great pyramid gains courses'), D(4, 'vanish', 0, 'the lead camel vanishes'),
      D(6, 'flip', 1, 'the palm leans the other way'), D(7, 'detail', 4, 'the cactus blooms twice more'),
      D(8, 'recolor', '#2e6da4', 'the tent turns blue'), D(9, 'label', 'TEA', 'the barrel is relabelled'),
      A(O('gift', 196, 494, 15, '#9b5de5', { c2: '#ffffff' }), 'a parcel appears in the sand'),
    ] },
  { name: 'Rainforest Canopy', sub: 'Exhibit V · after the warm rain', seed: 505, sky: ['#2f7d5c', '#8fd0a8', '#dff2d8'], ground: '#2e6b3e', groundY: 356, ridge: 'rgba(24,80,52,0.6)', deco: 'rain',
    objs: [
      O('cloud', 150, 72, 32, '#e8f4ea', { ground: false }), O('cloud', 460, 60, 26, '#d8ecd8', { ground: false }),
      O('tree', 84, 448, 52, '#1f7d46', { n: 6, c2: '#ff8c42' }), O('tree', 512, 452, 56, '#27a05a', { n: 5, c2: '#ffd34d' }),
      O('palm', 300, 470, 42, '#2e9e5b'), O('bird', 210, 180, 20, '#e8452c', { ground: false }),
      O('bird', 410, 230, 17, '#2e9be6', { ground: false, flip: 1 }), O('butterfly', 330, 320, 18, '#ff8c42', { ground: false }),
      O('mushroom', 168, 486, 22, '#e8452c', { n: 4 }), O('mushroom', 452, 490, 17, '#9b5de5', { n: 3 }),
      O('flower', 250, 492, 16, '#ff6b9d', { n: 6 }), O('frog' in {} ? 'cat' : 'cat', 372, 494, 15, '#3da35d', { n: 2 }),
      O('rock', 96, 494, 20, '#6e7d72'), O('sign', 300, 430, 15, '#5a3a1e', { text: 'FALLS' }),
      O('lantern', 150, 300, 17, '#ffd34d', { ground: false }), O('bridge', 300, 486, 36, '#8a5a2a', { n: 4, c2: '#aef2c0' }),
    ],
    diffs: [
      D(2, 'detail', 9, 'more fruit ripens on the left tree'), D(5, 'recolor', '#ffd34d', 'the macaw turns gold'),
      D(6, 'shift', [-52, 30], 'the blue bird drops lower'), D(7, 'resize', 0.62, 'the butterfly shrinks'),
      D(8, 'detail', 7, 'the toadstool gains spots'), D(11, 'flip', 1, 'the jungle cat turns around'),
      D(13, 'label', 'CAVE', 'the sign points to the cave'),
    ] },
  { name: 'Canal City', sub: 'Exhibit VI · gondolas at dusk', seed: 606, sky: ['#5a4a8a', '#c86b8a', '#ffd9a0'], ground: '#8a7a9e', groundY: 340, water: '#3a6ea8', ridge: 'rgba(70,55,110,0.55)',
    lights: 1, objs: [
      O('moon', 520, 110, 28, '#fff3c8', { ground: false, c2: '#7a5a96' }), O('cloud', 180, 76, 26, '#f2d8e8', { ground: false }),
      O('house', 84, 402, 36, '#e8876b', { c2: '#7a3b4e', n: 3 }), O('house', 216, 410, 31, '#f2c14e', { c2: '#8a4b2a', n: 2 }),
      O('house', 470, 406, 34, '#c86b8a', { c2: '#5a3a6e', n: 3 }), O('tower', 352, 414, 30, '#e8dcc8', { c2: '#7a3b4e', n: 3 }),
      O('gondola', 170, 472, 34, '#2c2c3a', { c2: '#c0392b' }), O('gondola', 430, 486, 28, '#3a2c4a', { c2: '#2e6da4', flip: 1 }),
      O('lamp', 300, 452, 20, '#ffd98a'), O('lamp', 96, 452, 18, '#ffd98a', { flip: 1 }),
      O('bridge', 300, 446, 40, '#d8c8b0', { n: 5 }), O('bird', 250, 150, 14, '#f4f1e8', { ground: false }),
      O('sign', 520, 448, 15, '#5a3a6e', { text: 'CAFE' }), O('barrel', 140, 492, 16, '#a06a35', { text: '3' }),
      O('cat', 330, 494, 15, '#2c2c3a', { n: 0 }), O('lantern', 410, 300, 16, '#ff6b9d', { ground: false }),
    ],
    diffs: [
      D(0, 'resize', 1.4, 'the moon swells'), D(2, 'detail', 2, 'a house loses a window'),
      D(4, 'recolor', '#6bb8c8', 'the pink house turns teal'), D(5, 'detail', 4, 'the tower gains a window'),
      D(6, 'recolor', '#7a3b2e', 'the gondola is repainted'), D(11, 'shift', [58, -18], 'the gull drifts right'),
      D(12, 'label', 'BAR', 'the cafe becomes a bar'), A(O('gift', 540, 492, 15, '#2e9be6', { c2: '#ffffff' }), 'a parcel waits on the quay'),
    ] },
  { name: 'Savanna Waterhole', sub: 'Exhibit VII · the long dry season', seed: 707, sky: ['#f28c42', '#ffc46b', '#ffe9b8'], ground: '#d9a95c', groundY: 344, water: '#7fb8c9', ridge: 'rgba(190,120,60,0.5)',
    objs: [
      O('sun', 96, 130, 36, '#ffdf6b', { ground: false }), O('cloud', 380, 72, 26, '#fff0d8', { ground: false }),
      O('tree', 500, 430, 46, '#7a9e3e', { n: 0 }), O('giraffe', 150, 478, 30, '#e8b04b', { n: 5 }),
      O('elephant', 370, 484, 32, '#9aa5b5', { n: 1, c2: '#c0392b' }), O('deer', 268, 492, 22, '#c98d5e', { n: 3 }),
      O('bird', 300, 160, 16, '#5a4632', { ground: false }), O('bird', 452, 205, 13, '#f4f1e8', { ground: false, flip: 1 }),
      O('rock', 70, 486, 24, '#b08a5e'), O('flower', 540, 492, 13, '#ff8c42', { n: 5 }),
      O('sign', 210, 446, 15, '#8a5a2a', { text: 'PARK' }), O('tent', 540, 452, 26, '#d9c8a8', { c2: '#c8552e' }),
      O('cart', 96, 494, 20, '#8a5a2a', { n: 3 }), O('butterfly', 320, 300, 15, '#ffd34d', { ground: false }),
    ],
    diffs: [
      D(3, 'detail', 8, 'the giraffe gains spots'), D(4, 'detail', 0, 'the elephant loses its blanket'),
      D(5, 'flip', 1, 'the gazelle turns around'), D(6, 'vanish', 0, 'a bird is gone from the sky'),
      D(9, 'recolor', '#ff6b9d', 'the flower turns pink'), D(10, 'label', 'LAKE', 'the sign now says LAKE'),
      D(11, 'resize', 1.35, 'the tent grows'), D(12, 'detail', 5, 'more fruit on the cart'),
    ] },
  { name: 'Harvest Farm', sub: 'Exhibit VIII · wheat, wind and cider', seed: 808, sky: ['#6bb8e8', '#bfe6fb', '#fdf3d8'], ground: '#8fbf4d', groundY: 340, ridge: 'rgba(110,160,90,0.5)',
    objs: [
      O('sun', 520, 112, 30, '#ffd34d', { ground: false }), O('cloud', 160, 74, 28, '#ffffff', { ground: false }),
      O('windmill', 110, 446, 38, '#f2e3c8', { c2: '#c8552e', n: 4, rot: 0.6 }),
      O('house', 330, 438, 38, '#c0392b', { c2: '#7a2e22', n: 2 }), O('tree', 478, 442, 38, '#3da35d', { n: 6, c2: '#e8452c' }),
      O('cart', 220, 490, 26, '#a06a35', { n: 5 }), O('pumpkin', 420, 490, 22, '#f07f13', { n: 1 }),
      O('pumpkin', 478, 494, 16, '#e86a10', { n: 0 }), O('barrel', 290, 492, 18, '#8a5a2a', { text: 'CIDER' }),
      O('cat', 150, 494, 16, '#5a5a6e', { n: 3 }), O('bird', 300, 150, 15, '#33415e', { ground: false }),
      O('sign', 540, 462, 15, '#6e4a2f', { text: 'FARM' }), O('flower', 60, 492, 14, '#ffd34d', { n: 6 }),
      O('fence' in {} ? 'bench' : 'bench', 380, 494, 22, '#a06a35'), O('flag', 330, 438, 16, '#ffd34d', { n: 0 }),
      O('butterfly', 250, 300, 15, '#ff6b9d', { ground: false }),
    ],
    diffs: [
      D(2, 'rotate', 1.35, 'the windmill sails turn'), D(3, 'detail', 3, 'the barn gains a window'),
      D(4, 'detail', 3, 'apples are picked from the tree'), D(5, 'detail', 3, 'the cart loses two pumpkins'),
      D(6, 'detail', 0, 'the big pumpkin loses its face'), D(8, 'label', 'MILK', 'the barrel now holds milk'),
      D(9, 'detail', 0, 'the cat loses its stripes'), D(11, 'label', 'BARN', 'the sign now says BARN'),
      A(O('gift', 520, 494, 15, '#3da35d', { c2: '#ffd34d' }), 'a gift appears by the sign'),
    ] },
  { name: 'Arctic Station', sub: 'Exhibit IX · aurora over the ice', seed: 909, sky: ['#14224e', '#2e5f8a', '#7fd8c8'], ground: '#e8f2fa', groundY: 348, ridge: 'rgba(90,140,190,0.55)', deco: 'stars',
    aurora: 1, objs: [
      O('moon', 92, 108, 27, '#fff3c8', { ground: false, c2: '#1d2f5e' }), O('planet', 500, 96, 24, '#7fd8c8', { ground: false, n: 0 }),
      O('igloo', 150, 452, 44, '#f4f9fd'), O('house', 360, 446, 34, '#e8873a', { c2: '#33415e', n: 2 }),
      O('penguin', 262, 490, 24, '#2c3a4e', { n: 1, c2: '#e8452c' }), O('penguin', 318, 494, 19, '#3a4a5e', { flip: 1 }),
      O('pine', 492, 462, 30, '#1f6b5e', { n: 1, c2: '#aef2e0' }), O('lamp', 440, 476, 19, '#ffd98a'),
      O('flag', 210, 452, 20, '#2e9be6', { n: 1 }), O('sign', 96, 490, 15, '#33415e', { text: 'BASE 4' }),
      O('rock', 548, 490, 20, '#b8cfe2'), O('snowman', 420, 494, 18, '#7a3b6e', { n: 2 }),
      O('barrel', 300, 452, 16, '#54606e', { text: 'OIL' }), O('bird', 320, 140, 14, '#dfeaf4', { ground: false }),
      O('gift', 180, 492, 15, '#2e9be6', { c2: '#ffffff' }),
    ],
    diffs: [
      D(1, 'detail', 1, 'the planet gains a ring'), D(3, 'recolor', '#c0392b', 'the station hut turns red'),
      D(4, 'detail', 0, 'the penguin loses its scarf'), D(5, 'resize', 1.4, 'the chick grows up'),
      D(6, 'vanish', 0, 'the glowing pine is gone'), D(8, 'flip', 1, 'the flag blows the other way'),
      D(9, 'label', 'BASE 7', 'the base number changes'), D(11, 'detail', 4, 'the snowman gains buttons'),
      D(13, 'shift', [52, 24], 'the tern glides lower'),
    ] },
  { name: 'Coral Reef', sub: 'Exhibit X · the sunken garden', seed: 1010, sky: ['#1a6ea8', '#2e9bc8', '#8fe0e8'], ground: '#e8d8a8', groundY: 400, deco: 'bubbles',
    objs: [
      O('sun', 520, 84, 26, '#fff3b0', { ground: false }), O('fish', 150, 170, 30, '#ff8c42', { ground: false, n: 2 }),
      O('fish', 420, 130, 24, '#ffd34d', { ground: false, flip: 1, n: 3, c2: '#2e6da4' }),
      O('fish', 300, 260, 20, '#ff6b9d', { ground: false, n: 2 }), O('turtle', 330, 420, 34, '#3da35d', { n: 3 }),
      O('coral', 96, 486, 40, '#ff6b6b', { n: 2 }), O('coral', 520, 490, 34, '#ff9e5e', { n: 2 }),
      O('coral', 220, 494, 26, '#c86bdb', { n: 1 }), O('shell', 430, 492, 22, '#ffd9e8', { c2: '#ffffff' }),
      O('anchor', 150, 492, 24, '#54606e'), O('rock', 300, 494, 26, '#7d9aa8'),
      O('flower', 470, 494, 14, '#ff6b9d', { n: 6 }), O('boat', 300, 108, 24, '#7a3b2e', { ground: false, c2: '#ffffff', n: 2 }),
      O('sign', 540, 440, 14, '#1a5a7a', { text: 'REEF' }), O('barrel', 64, 492, 17, '#8a5a2a', { text: 'RUM' }),
    ],
    diffs: [
      D(1, 'detail', 4, 'the clownfish gains stripes'), D(2, 'flip', 0, 'the yellow fish turns around'),
      D(3, 'recolor', '#2ee6c8', 'the pink fish turns teal'), D(4, 'detail', 5, 'the turtle gains shell spots'),
      D(5, 'recolor', '#9b5de5', 'the coral turns violet'), D(7, 'detail', 3, 'the small coral branches out'),
      D(8, 'resize', 1.5, 'the shell grows'), D(9, 'vanish', 0, 'the anchor is gone'),
      D(12, 'shift', [-64, 16], 'the boat drifts left'), D(13, 'label', 'CAVE', 'the sign now says CAVE'),
    ] },
  { name: 'Autumn Fairground', sub: 'Exhibit XI · harvest lights', seed: 1111, sky: ['#7a4a8a', '#e8876b', '#ffd9a0'], ground: '#8a6a3e', groundY: 356, ridge: 'rgba(100,65,110,0.5)', deco: 'leaves',
    lights: 1, objs: [
      O('moon', 84, 104, 26, '#fff3c8', { ground: false, c2: '#9a6a96' }), O('cloud', 330, 70, 26, '#f2d8e8', { ground: false }),
      O('wheel', 300, 452, 52, '#e8dcc8', { n: 8, rot: 0.3 }), O('stall', 104, 470, 34, '#c0392b', { n: 5, text: 'PIES' }),
      O('stall', 496, 470, 34, '#2e6da4', { n: 4, text: 'TOYS', c2: '#ffd34d' }), O('tree', 196, 452, 36, '#e8873a', { n: 5, c2: '#ffd34d' }),
      O('tree', 420, 458, 30, '#c8552e', { n: 4, c2: '#ff8c42' }), O('lamp', 240, 486, 18, '#ffd98a'),
      O('lamp', 380, 486, 18, '#ffd98a', { flip: 1 }), O('pumpkin', 170, 494, 18, '#f07f13', { n: 1 }),
      O('balloon', 470, 210, 24, '#ff6b9d', { ground: false, c2: '#ffffff' }), O('bird', 180, 150, 14, '#33415e', { ground: false }),
      O('sign', 300, 492, 15, '#7a3b2e', { text: 'FAIR' }), O('cat', 520, 494, 15, '#e8873a', { n: 2 }),
      O('bench', 96, 494, 20, '#8a5a2a'), O('lantern', 150, 280, 16, '#ffd34d', { ground: false }),
    ],
    diffs: [
      D(2, 'rotate', 0.85, 'the great wheel turns'), D(2, 'detail', 6, 'two gondolas are removed'),
      D(3, 'label', 'CAKE', 'the pie stall sells cake now'), D(4, 'detail', 7, 'more toys on the stall'),
      D(5, 'recolor', '#c0392b', 'the left tree turns crimson'), D(9, 'detail', 0, 'the pumpkin loses its face'),
      D(10, 'recolor', '#2e9be6', 'the balloon turns blue'), D(11, 'shift', [48, -26], 'the crow climbs'),
      D(12, 'label', 'GALA', 'the sign now says GALA'), A(O('gift', 440, 494, 15, '#9b5de5', { c2: '#ffd34d' }), 'a gift appears by the bench'),
    ] },
  { name: 'Winter Market', sub: 'Exhibit XII · the longest night', seed: 1212, sky: ['#1d2a52', '#3a5a8a', '#8ab8d8'], ground: '#eef4fa', groundY: 350, ridge: 'rgba(60,90,140,0.55)', deco: 'snow',
    lights: 1, objs: [
      O('moon', 512, 104, 27, '#fff3c8', { ground: false, c2: '#2c4470' }), O('cloud', 170, 72, 26, '#dfeaf4', { ground: false }),
      O('pine', 300, 462, 52, '#1f6b4a', { n: 1, c2: '#ffd34d' }), O('stall', 108, 472, 34, '#c0392b', { n: 5, text: 'COCOA' }),
      O('stall', 492, 472, 34, '#2e7d5b', { n: 4, text: 'GIFTS', c2: '#ffd34d' }), O('house', 196, 430, 28, '#f2d8a8', { c2: '#7a3b2e', n: 2 }),
      O('house', 404, 430, 28, '#cfe3f2', { c2: '#33415e', n: 3 }), O('lamp', 240, 486, 18, '#ffd98a'),
      O('lamp', 362, 486, 18, '#ffd98a', { flip: 1 }), O('snowman', 150, 492, 20, '#c0392b', { n: 3 }),
      O('gift', 452, 494, 16, '#9b5de5', { c2: '#ffd34d' }), O('gift', 496, 496, 13, '#2e9be6', { c2: '#ffffff' }),
      O('sign', 300, 494, 14, '#33415e', { text: 'NOEL' }), O('bird', 380, 150, 14, '#e8452c', { ground: false }),
      O('cat', 96, 494, 15, '#f4f1e8', { n: 0 }), O('lantern', 210, 260, 16, '#ff6b9d', { ground: false }),
      O('bench', 540, 494, 19, '#6e4a2f'),
    ],
    diffs: [
      D(0, 'resize', 0.68, 'the moon shrinks'), D(2, 'detail', 0, 'the great tree loses its star'),
      D(3, 'label', 'CIDER', 'the cocoa stall sells cider'), D(4, 'detail', 7, 'more gifts on the stall'),
      D(5, 'detail', 3, 'a house gains a window'), D(6, 'recolor', '#f2c9c0', 'the blue house turns pink'),
      D(9, 'flip', 1, 'the snowman looks the other way'), D(10, 'recolor', '#e8452c', 'a gift is rewrapped red'),
      D(12, 'label', 'FEST', 'the sign now says FEST'), D(13, 'shift', [-56, 20], 'the robin swoops down'),
      A(O('gift', 180, 496, 14, '#3da35d', { c2: '#ffffff' }), 'another gift appears in the snow'),
    ] },
  { name: 'Orbital Garden', sub: 'Exhibit XIII · greenhouses in orbit', seed: 1313, sky: ['#0d1533', '#1d2a52', '#3a5a8a'], ground: '#4a5a72', groundY: 372, ridge: 'rgba(40,60,100,0.6)', deco: 'stars',
    aurora: 1, objs: [
      O('planet', 110, 130, 44, '#e8876b', { ground: false, n: 1, c2: '#ffd9a0' }), O('moon', 500, 92, 24, '#e8eef4', { ground: false, c2: '#22335e' }),
      O('rocket', 470, 300, 34, '#f4f6fa', { c2: '#e8452c', n: 2 }), O('house', 170, 452, 38, '#cfe8d8', { c2: '#2e7d5b', n: 3 }),
      O('house', 330, 462, 30, '#f2e3c8', { c2: '#7a5a2e', n: 2 }), O('tree', 262, 468, 34, '#2ee6a8', { n: 5, c2: '#ff6b9d' }),
      O('pine', 430, 470, 30, '#1f8b6e', { n: 1, c2: '#aef2e0' }), O('windturbine', 84, 470, 30, '#e8ecf2', { n: 3, rot: 0.4 }),
      O('lamp', 380, 490, 18, '#aef2e0'), O('sign', 300, 494, 14, '#1d3a52', { text: 'DOME 2' }),
      O('cat', 150, 494, 15, '#e8eef4', { n: 2 }), O('flower', 500, 492, 14, '#ff6b9d', { n: 6 }),
      O('barrel', 220, 494, 16, '#54606e', { text: 'O2' }), O('flag', 170, 452, 17, '#2ee6a8', { n: 1 }),
      O('bird', 330, 170, 15, '#aef2e0', { ground: false }), O('rock', 548, 492, 19, '#7d8aa0'),
    ],
    diffs: [
      D(0, 'detail', 0, 'the ringed planet loses its ring'), D(0, 'recolor', '#6bb8e8', 'the planet turns blue'),
      D(2, 'detail', 4, 'the rocket gains portholes'), D(2, 'flip', 1, 'the rocket tilts the other way'),
      D(3, 'detail', 2, 'the greenhouse loses a window'), D(5, 'detail', 8, 'more blossom on the tree'),
      D(6, 'vanish', 0, 'the glowing pine is gone'), D(7, 'rotate', 1.15, 'the turbine blades turn'),
      D(9, 'label', 'DOME 5', 'the dome number changes'), D(10, 'detail', 0, 'the cat loses its stripes'),
      D(12, 'label', 'H2O', 'the tank is relabelled'), D(14, 'shift', [54, -30], 'the drone-bird climbs'),
    ] },
  { name: 'The Grand Gala', sub: 'Exhibit XIV · the museum itself, by night', seed: 1414, sky: ['#2a1e4e', '#5a3a7a', '#c86b8a'], ground: '#6e5a8a', groundY: 358, ridge: 'rgba(70,50,110,0.6)', deco: 'stars',
    lights: 1, objs: [
      O('moon', 96, 104, 27, '#fff3c8', { ground: false, c2: '#4a3270' }), O('cloud', 420, 70, 26, '#e8d8f2', { ground: false }),
      O('tower', 300, 452, 40, '#e8dcc8', { c2: '#5a3a7a', n: 3 }), O('statue', 120, 478, 34, '#b8c4d4', { c2: '#ffd34d' }),
      O('statue', 480, 478, 34, '#c4b8d4', { flip: 1, c2: '#ff6b9d' }), O('fountain', 300, 494, 36, '#8a9ab5', { c2: '#ffd34d' }),
      O('lamp', 196, 486, 19, '#ffd98a'), O('lamp', 404, 486, 19, '#ffd98a', { flip: 1 }),
      O('tree', 66, 462, 34, '#7a5aa8', { n: 6, c2: '#ffd34d' }), O('tree', 538, 462, 34, '#5a7ab8', { n: 6, c2: '#ff6b9d' }),
      O('balloon', 190, 220, 22, '#ffd34d', { ground: false, c2: '#c86b8a' }), O('balloon', 420, 250, 19, '#2ee6c8', { ground: false, c2: '#ffffff' }),
      O('sign', 300, 420, 16, '#5a3a7a', { text: 'GALA' }), O('bench', 150, 494, 21, '#6e4a2f'),
      O('bench', 452, 494, 21, '#6e4a2f'), O('cat', 240, 496, 15, '#2c2440', { n: 0 }),
      O('lantern', 250, 300, 16, '#ff8c42', { ground: false }), O('gift', 360, 496, 15, '#c86b8a', { c2: '#ffd34d' }),
      O('flag', 300, 452, 18, '#ffd34d', { n: 1 }),
    ],
    diffs: [
      D(0, 'resize', 1.35, 'the moon swells over the gala'), D(2, 'detail', 4, 'the clock tower gains a window'),
      D(2, 'flip', 1, 'the tower flag turns'), D(3, 'recolor', '#d8b86b', 'a statue is gilded'),
      D(4, 'detail', 0, 'a statue loses its orb'), D(5, 'recolor', '#ff6b9d', 'the fountain orb turns pink'),
      D(8, 'detail', 3, 'blossom falls from the violet tree'), D(9, 'recolor', '#3da35d', 'the blue tree turns green'),
      D(10, 'resize', 0.66, 'a balloon shrinks'), D(11, 'shift', [-58, -34], 'a balloon drifts away'),
      D(12, 'label', 'BALL', 'the sign now says BALL'), D(15, 'flip', 1, 'the museum cat turns around'),
      A(O('gift', 96, 496, 15, '#2ee6c8', { c2: '#ffffff' }), 'a gift appears by the statue'),
    ] },
];

export const TOTAL_DIFFS = SCENES.reduce((a, s) => a + s.diffs.length, 0);

// Build the right-hand frame's object list plus click targets for every diff.
export function mutatedScene(sc) {
  const objs = sc.objs.map((o) => ({ ...o }));
  const targets = [];
  for (const d of sc.diffs) {
    if (d.t === 'appear') { objs.push({ ...d.obj }); targets.push({ x: d.obj.x, y: d.obj.y - d.obj.s * 0.8, r: Math.max(30, d.obj.s * 1.15), label: d.label }); continue; }
    const o = objs[d.i], orig = sc.objs[d.i];
    if (d.t === 'vanish') { o.gone = true; }
    else if (d.t === 'recolor') { if (o.kind === 'fountain' || o.kind === 'statue') o.c2 = d.v; else o.c = d.v; }
    else if (d.t === 'resize') o.s = Math.round(o.s * d.v);
    else if (d.t === 'shift') { o.x += d.v[0]; o.y += d.v[1]; }
    else if (d.t === 'flip') o.flip = d.v;
    else if (d.t === 'detail') o.n = d.v;
    else if (d.t === 'label') o.text = d.v;
    else if (d.t === 'rotate') o.rot = d.v;
    const tx = (orig.x + o.x) / 2, ty = (orig.y + o.y) / 2 - Math.max(orig.s, o.s) * 0.85;
    targets.push({ x: tx, y: ty, r: Math.max(32, Math.max(orig.s, o.s) * 1.25), label: d.label });
  }
  return { objs: objs.filter((o) => !o.gone), targets };
}
