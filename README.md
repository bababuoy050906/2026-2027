# A Little New Year Letter

A static, mobile-friendly New Year letter site. It uses plain HTML, CSS and JavaScript; there is no build step or package installation.

## Personalize it

Open **`content.js`** and edit the values near the top:

- `toName`, `fromName`, and `pageTitle` set the greeting.
- `songLink` accepts a YouTube watch / youtu.be / shorts URL or a direct MP3 URL. Playback begins only after the play button is tapped. Some hosts prevent direct MP3 playback; if so, the page displays a short error and the letter still works.
- `songTitle` and `songArtist` set the cassette label.
- Replace the text inside the `letter` backticks with your full letter. A blank line creates a new paragraph. The paper grows with the letter; there is no nested scroll box.
- `finalMessage` sets the greeting above the fireworks.
- `timerMode` is `"date"` or `"seconds"`. In date mode, `targetDate` uses an ISO date/time with timezone, for example `2027-01-01T00:00:00+08:00`. If it has passed, the envelope is shown immediately. Seconds mode uses `timerSeconds`.
- `gifs` controls the GIF frames. Add or remove paths in this array to change the number of frames.

## Add your GIFs

Put your files in `assets/gifs/` and name them exactly as listed in `content.js`, for example `gif-01.gif`. The names are case-sensitive on GitHub Pages. Missing files show a decorative placeholder. You can use fewer or more entries by editing the `gifs` array.

## Publish with GitHub Pages

1. Create a new repository on GitHub.
2. Upload the **contents** of this project folder (not an extra enclosing folder) to the repository's root.
3. Open **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**.
5. Select the `main` branch and `/ (root)`, then save.
6. Wait for GitHub Pages to publish and open the URL it provides.

All local site paths are relative, so the project works from a repository subpath as well as a domain root.

## Test locally

Open `index.html` in a modern browser. For YouTube embeds, use a local web server or GitHub Pages if the browser restricts embedded playback from `file://`.

## Notes

- Flower PNGs are the supplied artwork copied unchanged into `assets/flowers/`. `preview.png` is intentionally not used.
- Timer and firework sounds are generated with the Web Audio API; no external sound files are needed.
- The ending uses an original lightweight canvas particle effect inspired by the interaction concept of [Firework Simulator v3](https://github.com/Srv99x/Firework-Simulator-v3). The simulator's original JavaScript engine and bundled sound effects could not be retrieved in this environment, so they are **not** included. The upstream MIT notice is retained in `FIREWORK-SIMULATOR-MIT-LICENSE.txt`.
- The other linked repositories were reviewed for their visible repository structure and README descriptions; their complete source trees could not be downloaded in this environment.
