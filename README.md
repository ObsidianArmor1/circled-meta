# Circled Meta

See the metas in each GeoGuessr round, circled in the photo by Claude, and where in the world they point.

It only works on its own maps, because the metas were written ahead of time: [Circled Meta No Move](https://www.geoguessr.com/maps/6b2dc928c636cd24c275c474) and [Circled Meta NMPZ](https://www.geoguessr.com/maps/6b2dd48b48382652f3a8002c). It's free, and you don't need a Claude account or an API key.

## Install

1. Get [Tampermonkey](https://www.tampermonkey.net/). In Chrome, also turn on "Allow User Scripts" in Tampermonkey's details on the extensions page.
2. **[Install Circled Meta](https://raw.githubusercontent.com/ObsidianArmor1/circled-meta/main/circled-meta.user.js)**
3. If GeoGuessr is already open, refresh it.

It has only been tested in Chrome so far.

## Play

1. Start a game on one of the maps, with the settings it was made for:
   - [Circled Meta No Move](https://www.geoguessr.com/maps/6b2dc928c636cd24c275c474): **moving off, panning and zooming on**
   - [Circled Meta NMPZ](https://www.geoguessr.com/maps/6b2dd48b48382652f3a8002c): **moving, panning, and zooming all off**
2. Guess. The metas, Claude's own guess, and the areas the metas point to show up with the result.
3. Press **C** to see the metas in the photo. Point at one to read what it means.

You can also wait until the game is over, and look back at any round from the panel.

## What you're looking at

- **The pin with Claude's logo** is where Claude guessed from the same view. The farther off it is, the less you should trust that round's metas.
- **Colored areas on the map** show where a meta points. Pick a meta to zoom to its area.
- **Darker metas in the list** don't have an area. They still show up in the photo.
- **A dashed area** missed the real place.
- **"→"** means the meta points there. **"leans"** means it's more of a hint, because you can see the same thing in other places too.
- **The order matters:** metas go from the ones that leave the most of the map open to the ones that narrow it down the most.

### Keys

| Key | What it does |
|---|---|
| **C** | Opens and closes the photo with the metas |
| **1–9** | Goes to that meta, in the photo, on the map, or in a round with outlines on. Press it again to go back |
| **Tab** | Goes through the metas one by one, in all the same places. **Shift+Tab** goes back |
| **← →** | In the photo, and in NMPZ rounds with outlines on, does the same. **A** goes back to the start |
| **Shift** | In the photo, hold it and point at a meta to see it by itself |
| **V** | Hold it during a round to hide the panel and the outlines, along with GeoGuessr's own buttons. On the map after a round and in the photo, it hides the metas until you press it again |

On the No Move map, you can also drag and scroll to look around in the photo.

### Settings

They're behind the sliders button at the top of the panel. To get hints before you guess, turn on "Outline metas during the round". It marks where the metas are, but not what they mean. It's off by default.

### Parties and challenges

- In a party, metas only show up once the round is over for everyone. With a challenge link, they show up after your own guess, so don't spoil it for the others.
- "Outline metas during the round" only works in private parties. It stays off in public ones and in challenge links.
- The number keys go to metas instead of sending emojis. You can still send emojis from the wheel, on **E**.
- The results map is bigger, so the meta areas are easier to see. You can turn that off in the settings.

## How it works

1. For each place on the maps, Claude got the same view you start with: one picture for NMPZ, or four that cover the full circle for No Move. It wasn't told where it was.
2. It made its own guess, then wrote down what a player could learn from the picture, traced each thing, and drew the areas on the map.
3. A simple check compared that with the real place, and left out the few rounds where Claude was clearly off. Nobody has read through all the metas.
4. When you finish a round, the script loads what was saved for that place. Claude isn't running while you play, so it can't answer questions or react to your guess.

## Ranks

When you open a meta, the character in its corner is a rank: Bronze, Silver, Gold, Master, or Champion. It shows how early players usually learn that meta, from Bronze (one of the first things anyone learns) to Champion (almost nobody learns it). Claude picked the ranks and no strong player has checked them yet, so some will be off.

## Where it can go wrong

On these maps, Claude picked the right country about 96% of the time, and more than half of its guesses were within 50 km. But a good guess doesn't make every meta true:

- **A meta can sound sure and still be wrong**, or be true in more places than it says. If one doesn't match what you know, trust yourself.
- **Areas are rough sketches**, not exact borders of where something is found.
- **Outlines can be a little off**, especially around small or faraway things.
- **It misses things.** If a meta isn't listed, that doesn't mean it wasn't there.
- **Metas about which side cars drive on** are some of the shakiest, because Claude can get that wrong from a still picture.
- **Photos can disappear.** If Google removes one, the metas are still in the panel in words.

If something looks wrong, send a screenshot and say which round it was.

## Good to know

- The metas are about the place itself, like its signs, poles, plants, and buildings. Only a few mention the Street View car.
- Outside these maps, the script doesn't change anything in GeoGuessr.
- If Tampermonkey asks to connect to huggingface.co, allow it. That's where the metas are.
- The script gets the metas from Hugging Face and the photos from Google Street View. It doesn't send your guesses or anything about your account anywhere.
- "Update available" shows up in the panel when there's a newer version. New metas don't need an update, just a refresh.

This isn't made by or connected to GeoGuessr, Google, or Anthropic.
