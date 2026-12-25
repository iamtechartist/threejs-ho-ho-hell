# Ho Ho Hell (three.js)

A 3D action game that runs in the browser. A bad-tempered Santa drops down one last chimney, and the chimney runs through Hell. He fights with the sack of presents, everyone down there wants what's in it, and whatever is left at the bottom goes under the tree.

## [Play it in your browser →](https://iamtechartist.github.io/threejs-ho-ho-hell/)

Nothing to install. Open the link, wait for it to load, and press **Go down**.

[![A scowling Santa leans into the wind with his sack of presents while a goat in a sequinned gown sings on a golden shell stage behind him. Click to play.](docs/preview.jpg)](https://iamtechartist.github.io/threejs-ho-ho-hell/)

MIT License · by [Techartist](https://iamtechartist.com/)

There is cartoon fighting and drinking in it.

## How to play

| Key | What it does |
|---|---|
| `W A S D` or arrows | Walk |
| `Shift` | Run |
| `Space` or click | Swing the sack |
| `E` or right-click | Dodge |
| `F` | Drink from the flask. Press again to breathe fire |
| Drag | Look round |
| `H` | The guide: what is in this room, what opens the way out, what beats what. The game waits while it is open |

On a phone, the left thumb walks and the buttons on the right swing, dodge and drink.

- **The sack is the weapon.** The fuller it is, the harder it hits and the slower it swings.
- **Imps steal presents.** Hit the thief and he drops what he took.
- **Bad behavior fills the Naughty meter.** When it is full, horns burst out and nothing stops him for ten seconds, but his presents turn to coal.
- **The score** is what he puts under the tree without waking the dog.

## The six rooms

1. **The Grate.** Ten presents in the sack unlock the brass door.
2. **The Bar.** It rolls backwards. Hit the mugs back at the barman and ring his bell three times.
3. **The Wheel.** Twelve presents break the bank.
4. **The Lounge.** Hide behind a pillar when the singer holds a note, and knock down her four horns.
5. **The Landlord.** Hit him while his stamp is stuck in the floor.
6. **The Living Room.** Tiptoe.

The button with the steps, at the top right, goes straight to any room.

## How it works

- **The rooms** (`src/descent.js`, `src/place.js`): one stage at a time, with the falls between them. Each room has its own file: `stage.js` and `game.js` (the Grate), `bar.js`, `wheel.js`, `lounge.js`, `office.js`, `home.js`, and `roof.js` for the title.
- **Santa** (`src/santa.js`, `src/springs.js`): walks on a skeleton. The sack hangs from his hand on a physics joint, so its weight pulls on him. The beard, hat and coat are springs.
- **The physics** (`src/physics.js`): Rapier. Presents, coal, mugs, the roulette ball and the loose parts of the guards are all real bodies.
- **The imps** (`src/imps.js`, `src/impbody.js`): balls of soot with fur, moved entirely in code. They climb, steal, cling and run for the door.
- **The guards** (`src/nuts.js`, `src/nutbody.js`): nutcrackers that block from the front, breathe fire, and come apart into their own pieces.
- **The Landlord, the barman and the singer** (`src/lord.js`, `src/barman.js`, `src/singer.js`): the singer's song is the clock for her room, and her jaw follows it.
- **Fire, sparks and smoke** (`src/flame.js`, `src/burn.js`, `src/fx.js`): drawn in the shaders.
- **The sound** (`src/sound.js`): made in code with Web Audio, except the voices and the song.

## Run it

```
npm install
npm run dev        # http://localhost:5188
npm run build      # static files in dist/
```

It needs Node 20.19 or newer. It uses three.js 0.188, Rapier 0.21 and Vite, and nothing else. It draws with WebGPU and falls back to WebGL 2.

## Credits

The concept pictures were painted in ChatGPT. Santa, the Landlord, the barman, the singer, the dog and some of the furniture were shaped in Tripo, then given skeletons and movement in Blender. The imps, the guards and the rooms were built in Blender with scripts. The voices are Kokoro. The song is "Silent Night" in a new arrangement.

## License

MIT, see [LICENSE](LICENSE). It covers the code, the 3D models and the sound: use them, change them and ship them, in personal or commercial work. Keep the license file with any copy you pass on.

The loading screen in `index.html` and the icons in `public/` carry the Techartist name and logo. Put your own in when you publish something built on this.
