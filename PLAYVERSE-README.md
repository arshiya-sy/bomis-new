# THE PLAYVERSE: the new /sports page

## What's in this zip

The files keep the same paths as in your project. Copy the `src` folder over your project's `src` folder and accept the merge.

**New files**
- `src/components/sports/SportsPage.jsx`: the page (header, intro, sport rail, detail panel, passport, sports list, ending)
- `src/components/sports/SportsPage.css`: its styles (all classes start with `pv-`)
- `src/components/sports/sportsData.js`: all text, colours and photos for the seven sports
- `src/components/sports/SportIcon.jsx`: small line icons for each sport
- `src/components/sports/playverse/createPlayverse.js`: the 3D engine (camera, clicks, animation, clean-up)
- `src/components/sports/playverse/world.js`: the island, plaza, paths, trees, people and clouds
- `src/components/sports/playverse/facilities.js`: the seven facilities
- `src/components/sports/playverse/kit.js`: shared 3D helpers
- `src/components/sports/playverse/textures.js`: court markings, drawn in code (no image downloads)

**Changed files (small edits)**
- `package.json`: adds `"three": "^0.180.0"` to the dependencies
- `src/App.jsx`: adds the `/sports` route, loaded lazily
- `src/components/HeroUI.jsx`: adds **SPORTS** to `NAV_ITEMS`, so it appears on the homepage and the About page
- `src/components/SportsSection.jsx`: the homepage "Explore Our Sports Complex" button now links to `/sports`. Nothing else in that section changed.

The photos come from the files already in `public/images/sports/`, so there are no new images.

## Run it

```bash
npm install                 # installs three.js, the only new dependency
npm run dev                 # open http://localhost:5173/sports
npm run build               # production build
npm run preview             # check the built version at http://localhost:4173/sports
```

`vercel.json` already sends every path to `index.html`, so `/sports` works on Vercel with no extra setup.

## What to check

1. Go to `/sports`. The camera glides from the pool out to the whole park. **Skip intro** jumps straight to the end.
2. Hover a facility to see its label (for example, "LET'S KICK OFF!"). Click it, or click a sport in the bottom bar. The camera flies in and the photo panel slides in. Use ← / → to go to the previous or next sport. **Esc** or **Back to the Playverse** zooms back out.
3. Open the **Passport**. Each sport you open adds a stamp. After all seven, it shows "YOU'VE CONQUERED THE PLAYVERSE!" and an **Enquire about admissions** button that opens the existing enquiry pop-up.
4. Scroll down to the list of all seven sports and to the final "BEGIN YOUR BOMIS JOURNEY →" button, which opens the same pop-up.
5. On a phone, the island turns upright so it fills the screen, the sports bar scrolls sideways, and the details open as a bottom sheet.

## Built in

- **Performance**
  - three.js loads only on `/sports`, as its own chunk.
  - The pixel ratio is capped at 1.75 on desktop and 1.5 on phones.
  - Rendering stops when the 3D world is off-screen, when the tab is hidden, and while the enquiry pop-up is open.
  - If the first seconds are slow, the quality drops automatically.
- **Accessibility**
  - Every sport can be chosen with the keyboard.
  - Nothing works only on hover.
  - All the text is real HTML, with one H1 and proper H2/H3 headings.
  - "Reduce motion" turns off the intro and the animations.
  - Without WebGL, the page shows a photo grid instead of the 3D world.
- **Privacy**
  - The passport isn't saved anywhere and stores no personal data.
