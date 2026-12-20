## How to work this way

These are for designers who'd rather try something odd than ship something safe. None of it needs a coding background. The method is the same every time:

1. **Start from a feeling and one reference.** "Quiet and grainy, like a photocopy left in the sun" gives an AI tool more to work with than "make it modern". Name one site, poster or object you want it to feel like.
2. **Draw one frame first.** A single screen in Figma, even rough, beats a paragraph. Hand the AI that frame and say "build exactly this, then we'll add motion".
3. **Give numbers, not adjectives.** Every snippet below has its timings and sizes written in. Keep them, then nudge one at a time.
4. **Say what's off in plain words.** "The letters arrive too late" or "it feels busy" is a perfectly good follow-up. You don't need the technical term.
5. **One strange thing per screen.** Experimental work lands when there's one surprise and calm around it.
6. **Stay free.** Everything here runs in the browser with no paid library, no account and no server.

Each snippet below has a prompt to paste into your AI tool. A few also have a small piece of code you can drop straight in.

## Pool 1: Texture and surface

Things that make a flat screen feel like a material.

### Film grain over everything

**Feels like:** a photo print or old film. The whole page gets a fine, still noise on top.

```text
Add a fine film-grain overlay to the whole page.
Use a fixed, full-screen div with pointer-events: none above the content.
Fill it with an inline SVG data URL using feTurbulence type="fractalNoise" baseFrequency="1.6" numOctaves="2", coloured white, at 20-25% opacity on a dark background (black at 15% on a light one).
It must never block clicks, never move, and never cause scrolling jank.
```

```css
.grain {
  position: fixed; inset: 0; pointer-events: none; z-index: 40; opacity: .22;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='1.6' numOctaves='2'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
}
```

### Liquid wobble on hover

**Feels like:** an image or heading seen through water that ripples when you point at it.

```text
Make [image / heading] wobble like it's under water when hovered.
Use an inline SVG filter with feTurbulence (baseFrequency 0.012, numOctaves 2) feeding feDisplacementMap (scale 0 at rest).
On hover, animate the displacement scale from 0 to 18 over 600ms and back to 0 on leave, using requestAnimationFrame, not CSS transitions on the filter.
Only on devices with a real pointer, and off under prefers-reduced-motion.
```

### A lens that follows the cursor

**Feels like:** a soft coloured glass bubble drifting behind the text, slightly late, like it has weight.

```text
Add a soft circular lens, 220px wide, that drifts behind the main heading and follows the cursor with a delay.
It's a radial gradient of [colour] fading to transparent, with backdrop-filter: blur(6px) and mix-blend-mode: multiply (screen on dark backgrounds).
Each frame, move it 10% of the remaining distance toward the cursor, inside requestAnimationFrame. Limit how far it can travel to 140px from centre.
Hide it on touch devices and under prefers-reduced-motion.
```

## Pool 2: Type that behaves

Text that arrives, breathes or reacts instead of just sitting there.

### Letters that blur in

**Feels like:** words coming into focus one letter at a time, like a camera finding them.

```text
Animate the heading "[text]" so each letter starts blurred (12px), transparent and 0.12em lower, then sharpens into place.
600ms per letter, cubic-bezier(0.23, 1, 0.32, 1), 45ms apart, capped so the whole line finishes within 1.4 seconds.
Keep the heading readable to screen readers with aria-label on the heading and aria-hidden on the split letters.
Under prefers-reduced-motion, show it instantly.
```

### Weight that breathes as you scroll

**Feels like:** a headline that gets bolder as it reaches the middle of the screen and thinner as it leaves.

```text
Use a free variable font with a weight axis from Google Fonts, such as Inter Tight or Space Grotesk, for [heading].
Drive font-variation-settings "wght" from 300 to 700 and back with a CSS scroll-driven animation: animation-timeline: view(); animation-range: cover 0% cover 100%.
No JavaScript. If the browser doesn't support animation-timeline, keep the weight at 500.
```

### Letters that dodge the cursor

**Feels like:** a word that politely moves out of your way, then settles back.

```text
Split [word] into letters. When the cursor comes within 90px of a letter, push that letter away from the cursor by up to 14px and rotate it up to 6 degrees.
Spring it back when the cursor leaves (each frame, move 12% of the way home).
Use transform only, update in requestAnimationFrame, pointer devices only, off under prefers-reduced-motion.
```

## Pool 3: Bodies as input

The visitor's face, voice or phone becomes the controller. Always ask before turning on a camera or microphone, and always have a fallback.

### Head-steered depth

**Feels like:** looking into a shallow box. Layers shift as the visitor moves their head.

```text
Add head-steered parallax with Google's free MediaPipe FaceLandmarker (@mediapipe/tasks-vision), running in the browser only.
Start the camera only after a clear "Turn on head tracking" button. Use 640x480. Never upload or store video.
Map head left-right and up-down to values from -1 to 1, smooth them every frame (move 10% toward the new value), and shift three layers by 6px, 14px and 24px.
If the camera is refused, use the mouse position instead.
```

### Type that listens

**Feels like:** a headline that swells and glows a little when someone speaks or plays music nearby.

```text
After the visitor clicks "Let it listen", read the microphone with the Web Audio API (getUserMedia plus an AnalyserNode, fftSize 256).
Turn the average volume into a value from 0 to 1, smooth it (move 15% per frame), and use it to scale [heading] from 1 to 1.06 and raise its glow.
Show a visible "Stop listening" button that turns the microphone off. Never record or send audio anywhere.
If permission is refused, gently pulse the heading on its own instead.
```

### Tilt your phone

**Feels like:** on a phone, the scene leans as you tilt it in your hand.

```text
On phones, use DeviceOrientationEvent (beta and gamma) to tilt [layer] up to 5 degrees with rotateX and rotateY, smoothed every frame.
On iPhone, first show a "Tilt to explore" button and call DeviceOrientationEvent.requestPermission() from that tap, because iOS requires it.
On desktop, follow the mouse instead. Off under prefers-reduced-motion.
```

## Pool 4: Strange ways around a page

Navigation that feels like part of the piece.

### A torch in the dark

**Feels like:** the page is dark and the cursor is a torch that reveals a hidden image or text underneath.

```text
Layer a hidden [image / text] under a near-black cover. Reveal it only inside a 180px soft circle around the cursor using mask-image: radial-gradient(circle 180px at var(--x) var(--y), transparent 0, black 100%) on the cover.
Update --x and --y from pointermove inside requestAnimationFrame.
On touch devices, follow the finger while it's down, and show everything after 3 seconds of no touch so nobody gets stuck.
```

### Cards that stack as you scroll

**Feels like:** a deck of cards, each one sliding up and settling on top of the last.

```text
Make each [section] position: sticky with top: 10vh, so each one slides over the previous one.
As a card is covered, scale it to 0.94 and dim it to 60% brightness with a CSS scroll-driven animation (animation-timeline: view(); animation-range: exit 0% exit 100%).
No JavaScript. Without scroll-timeline support, the cards simply stack with no scaling.
```

### A palette that follows the clock

**Feels like:** the site looks different at dawn, noon and midnight for whoever's visiting.

```text
Pick the colour palette from the visitor's local hour: dawn (5-9), day (9-17), dusk (17-21), night (21-5).
Store each palette as CSS variables on :root and switch them by setting a data-time attribute on <html> in a tiny inline script in the <head>, so there's no flash.
Crossfade colours over 1.2s when the hour changes while the page is open. Make sure text stays readable in all four palettes (contrast at least 4.5:1).
```
