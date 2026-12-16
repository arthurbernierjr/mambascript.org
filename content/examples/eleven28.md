---
title: Eleven28
description: Scrub through a lilac look with a flick of the wheel. See how 128 still frames become a fashion sequence you can reverse.
lede: A sleeve catches the light for half a second. Scroll back a little and hold it there.
---

# Eleven28

## A film you can read backwards

Eleven28 gives part of its apparel collection a stage called *In Motion*. As you scroll, the stage stays put and the look changes pose. You can stop at a seam, back up to see the fabric fold and then carry on through the collection.

That small freedom changes how the page handles the footage. The browser has a sequence of 128 still images to choose from. MambaScript works out where you are in the section and draws a frame on a canvas.

## Why the last frame is 127

Imagine a section 1,800 pixels tall with an 800-pixel stage pinned inside it. That leaves 1,000 pixels of travel. After 500 pixels you’re halfway through.

The first picture has index zero. There are 127 steps between that first picture and the last one. Halfway along, the target is 63.5. Here’s the calculation for the full sequence, rounded to a whole frame. Run it and watch what happens when the scroll direction changes.

```mamba run=lookbook
frameAt = (distance, travel) ->
  fraction = Math.max 0, Math.min(1, distance / travel)
  Math.round(fraction * 127)

forEvery distance in [0, 500, 1000, 500, 0]
  present frameAt distance, 1000
present 'ok: lookbook'
```

The middle picture, frame 64, comes up twice. Copy `lookbook.mamba` above and replace the starter in the [playground](/examples/playground/). Insert `1200` just after `1000` in the list of distances. Leave the travel argument at `1000` and select **Run**. Which two distances give frame 127? The clamp keeps the answer at 127 even after you’ve scrolled beyond the stage.

## Keep a few frames within reach

A hard flick could carry you across dozens of images. Jumping straight to each new target would make the sleeve snap across the screen. Instead, on each animation tick the player moves 16 percent of the remaining distance toward the target. A big gap closes quickly. The last few frames ease into place.

The player fetches the poster first. Around the current frame it tries to decode four neighbors on either side, so a slight reversal has a head start. If you arrive with reduced motion enabled, the page keeps the poster and shows the captions together. You can read the collection at rest.
