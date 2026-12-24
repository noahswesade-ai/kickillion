# kickillion.io • seven-kick practice

Open Kickillion.html directly in a modern WebGL 2 browser. Embedded fonts and Three.js run offline. Use npm install and npm run build to regenerate it, then npm test for the rules, motion and simulated-controller checks.

The Golden Boot sheet covers 1992/93 through 2024/25, including shared awards. The factual register is https://www.premierleague.com/en/news/1206108/premier-league-golden-boot-award-winners . Rarity tiers are editorial forecasts in the Kickillion.io Google Doc.

## Quick review
Try Messi first. The clock should keep counting. Then compare Kane, Owen, Yorke, Sutton and Dublin in separate runs. Use All answers on the result screen to inspect tiers. The help icon explains the clock. Practice stats stay in this browser.

## Scope
Seven questions from the Daily Questions tab with Golden Boot first, no backend or network calls. One practice pitch reset between kicks with distance and elevation varying by tier. The future city route, sharing, live rankings, and account features are outside this build. Actual device rendering and text-input behaviour still need testing. For live competition move eligibility and the clock to the server.

## Sound and motion
The Play gesture enables embedded audio. Use the speaker control to mute or unmute. A whistle plays at kickoff. Crowd reactions play only on specific outcomes. There is no ambient loop. The motion preference on your device can suppress blur, shake and particle effects.

## Files
- effects.js renders a tapered wake and edge blur.
- sound.js mixes six embedded recordings from audio/.
- pitch.js builds the Three.js world and articulated character.
- motion.js controls camera tracking, trajectories, landing and run-in.
- cards.js and answers.js hold the question sheet, aliases and typo rules.
- game.js manages the clock, input and results.
- template.html and style.css define the screens.
- build.mjs packages the standalone file with licenses.

## Match ticket
After seven kicks, open Match ticket. The pitch shows seven colour-coded trails by points, from 0 to 100. The separate percentile is simulated until global results are available. Share card sends a 1080 × 1314 PNG through a supported native share sheet, otherwise it downloads the card. Save PNG and Share text are separate options. No answer names or simulated rankings are sent. The same pixel logo is embedded in the exported card, the game and modal headers.

## Full-time review
All answers and Match ticket open the same interactive pitch after the seventh result. Select a ball, trail or miss to inspect the question, highlighted pick, tier filters and search. Previous and next cycle through all kicks. This lock is an interface rule. The standalone practice file still includes the local data.

## Publishing
Run npm run build and npm test, then commit docs/index.html alongside source changes. Configure GitHub Pages to deploy main from /docs.
