---
title: King Chrissy
description: A portfolio has a theme song. Trace the first tap when the visitor wants to browse in silence.
lede: Picture a phone on a quiet train. A gold crown lights up, the portfolio opens and your thumb heads straight for Mute.
---

# King Chrissy

## A soundtrack with two beginnings

The King Chrissy portfolio uses black, gold and a crown motif to tie its gallery and shop together. It has a second signature you might miss entirely if you open it on a phone. There’s a theme song.

As the opening screen clears, the page asks the browser to play the track. That request takes time to answer. The browser might start the track right away. It might also decline until you touch the page. In that case the portfolio offers a prompt to start the music.

Now imagine the first thing you touch is the mute control. That tap is a gesture the browser can accept as permission to play. It’s also a pretty good indication you’d prefer some quiet.

## Let the first tap count

The page keeps two facts in separate variables. `musicStarted` records whether playback succeeded. `isMuted` records the visitor’s choice. A song can be playing and silent at the same time.

The mute handler keeps that tap from reaching the page’s general click handler. It sets the mute preference, updates the icon and asks to start the track with the preference already applied. If playback succeeds, the prompt can disappear even though you hear nothing.

## Three cuts of the same scene

These are the three states a visitor could pass through. The small [function](/docs/basics/functions-and-defaults/) below describes each one in words. It plays no sound.

```mamba run=theme-song
describeTrack = (started, muted) ->
  return 'Waiting for a tap' unless started
  if muted then 'Playing silently' otherwise 'Sound on'

present describeTrack no, no
present describeTrack yes, yes
present describeTrack yes, no
present 'ok: theme-song'
```

That middle line is the trick. A second tap can lift the mute while the track keeps its place. Had the first tap paused playback, you’d hear the opening beat. With mute, you might come in halfway through the chorus.
