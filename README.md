# Circled Meta

See the clues in each GeoGuessr round, circled in the photo by Claude, and where in the world they point.

It only works on its own maps, because the clues were written ahead of time: [Circled Meta No Move](https://www.geoguessr.com/maps/6b2dc928c636cd24c275c474) and [Circled Meta NMPZ](https://www.geoguessr.com/maps/6b2dd48b48382652f3a8002c). It's free, and you don't need an account or an API key.

## Install

1. Get [Tampermonkey](https://www.tampermonkey.net/). In Chrome, also turn on "Allow User Scripts" in Tampermonkey's details on the extensions page.
2. **[Install Circled Meta](https://raw.githubusercontent.com/ObsidianArmor1/circled-meta/main/circled-meta.user.js)**
3. If GeoGuessr is already open, refresh it.

## Play

1. Start a game on one of the maps, with the settings it was made for:
   - [Circled Meta No Move](https://www.geoguessr.com/maps/6b2dc928c636cd24c275c474): **moving off, panning and zooming on**
   - [Circled Meta NMPZ](https://www.geoguessr.com/maps/6b2dd48b48382652f3a8002c): **moving, panning, and zooming all off**
2. Guess. The clues, Claude's own guess, and the areas the clues point to show up with the result.
3. Press **C** to see the clues in the photo, and the number keys to go to a clue.

Settings are behind the sliders button at the top of the panel. "Outline clues while I play" marks where the clues are during a round, without saying what they mean.

In a Live Challenge, clues only show up once the round is over for everyone.

## Good to know

- Claude wrote the clues, and some are wrong.
- If Tampermonkey asks to connect to huggingface.co, allow it. That's where the clues are.
- The script gets the clues from Hugging Face and the photos from Google Street View. It doesn't send your guesses or anything about your account anywhere.
- If something looks wrong, send a screenshot and say which round it was.

This isn't made by or connected to GeoGuessr, Google, or Anthropic.
