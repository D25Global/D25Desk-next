# D25Desk

D25Desk is an independent Windows desktop project. This first local prototype focuses on OZI, the creator-owned mascot artwork, and its companion behavior.

## Run the prototype

From the repository root, serve the files with any static web server and open `index.html`. For example:

```powershell
python -m http.server 4173
```

Then open `http://localhost:4173`.

The prototype includes OZI's six supplied poses, hover and click reactions, quiet and reduced-motion behavior, size options, idle sleep, dock and menu-bar routines, and three local wallpaper themes. The dock app windows are visual placeholders, not native Windows integrations.

## Development checks

```powershell
npm test
node --check src/main.js
```

The mascot artwork is user-supplied. The code in this repository is a separate implementation; no Muelle source files are used by the prototype. Both the code and OZI artwork are released under the MIT License.
