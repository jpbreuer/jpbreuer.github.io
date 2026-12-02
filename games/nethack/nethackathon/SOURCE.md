# NetHackathon Price ID and Sokoban

The Price ID and Sokoban components are used with permission. The standalone browser entry points are [`?tool=price-id`](./?tool=price-id) and [`?tool=sokoban`](./?tool=sokoban).

## Source

The component files under `source/src/components/` are from the official [NetHackathon #annotate source map](https://nethackathon.org/annotate/js/app.8e004716.js.map), served with a Last-Modified date of March 30, 2024 at 03:22:29 UTC. The source map SHA-256 is `6265c422bc8305e1667d516abb10f57966606593fcf9f3df6dff2da78e6f4861`. The source also corresponds to [NetHackathon’s `annotate` branch at `1aa8721`](https://github.com/nethackathon/nethackathon-web/tree/1aa87214614801f8a61cbca1b35d57c6c538c499).

The original components, their styles, and the eight Sokoban maps are carried verbatim. The wrapper selects a tool, passes its initial properties, saves the calculator’s charisma and customer setting in this browser, and gives the Sokoban frame an accessible keyboard entry and exit. Sokoban keeps its original local game and option storage keys. The original price table follows NetHackathon’s published data and may differ from the NetHack 5.0 game on this site.

Sokoban reads the public time and turn-count leaderboards from the NetHackathon API without credentials. This standalone build records completions locally. The original login control opens the official NetHackathon app for anyone who wants to sign in there.

## Build

Copy the contents of `source/` into a temporary build directory with Node.js 23.7.0 and npm 11.3.0. Run the following commands there, then publish the generated `dist/index.html` and `dist/assets/` in this directory.

```sh
npm ci --ignore-scripts
npm run build
```

The build uses Vue 2.7.14, the version identified in the deployed vendor source map. Vuetify 2.5.8 and math.js 9.5.0 match the pinned upstream package lock. See [third-party notices](./third-party-notices.txt) for the bundled dependencies.
