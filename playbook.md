---
layout: doc
title: Prompt playbook
permalink: /playbook/
kicker: "Living page · Last updated Dec 14, 2026"
summary: "Ready-to-paste prompts that get AI coding tools to build polished motion instead of generic motion."
---

## How to use this playbook

Each entry is a prompt you can copy and paste into an AI coding tool (Claude, Cursor, Lovable, v0, Bolt and the like) to get a polished effect instead of a generic one.

1. Find the effect you want in **Starter effects**.
2. Copy the prompt from its box and replace anything in `[square brackets]` with your own details.
3. If the result looks off, use the **When it goes wrong** line under that prompt as your follow-up message.

It works best when you also paste in the motion rules from the next section once at the start of a project, so the AI keeps the same timing and style across every effect. New effects from the weekly roundup land in **New this week** at the bottom, then move up into the main list once they've proven useful.

## General habits for good motion

AI tools default to safe, forgettable motion because that's the most common pattern they've seen, so the fix is to give them exact numbers and a clear purpose for each animation.

- **Name the feeling and the numbers.** "Make it smooth" gets you generic. "200ms, ease-out, starts at 96% size" gets you polish. Most interface motion should finish in under 300ms; modals and drawers can run 200 to 500ms.
- **Match the curve to the job.** Things appearing or leaving use ease-out (fast start, soft landing). Things moving across the screen use ease-in-out. Avoid ease-in for interface elements, because it feels sluggish at the start.
- **Animate only position, size-by-scaling, and fade.** In code terms that's `transform` and `opacity`. They stay smooth on a laptop; animating width, height or margins causes stutter.
- **Nothing pops from nothing.** Elements should grow from about 90 to 97% size while fading in, never from zero.
- **Spend motion on a few big moments.** One well-staged page entrance beats twenty small wiggles. Skip animation entirely on things people do hundreds of times a day, like keyboard shortcuts.
- **Respect "reduce motion".** Some people get dizzy from movement and switch on Reduce Motion in their system settings. Ask the AI to keep fades but drop sliding and zooming for them. Anything that moves on its own for more than five seconds needs a pause button, and nothing should flash more than three times a second.

Paste this once at the start of a project so every later prompt inherits it:

```text
Motion rules for this whole project:
- Put all timing in CSS variables: --dur-fast: 150ms; --dur-base: 220ms; --dur-slow: 400ms.
- Easing variables: --ease-out: cubic-bezier(0.23, 1, 0.32, 1); --ease-in-out: cubic-bezier(0.77, 0, 0.175, 1). Never use ease-in for UI.
- Only animate transform and opacity (clip-path is OK for reveals). Never animate width, height, top, left, margin or padding.
- Entrances scale from 0.96 with opacity 0, never from scale(0).
- Stagger lists by 40-60ms per item, capped at 8 items.
- Wrap all movement in @media (prefers-reduced-motion: no-preference). Under reduced motion, keep opacity and colour fades but remove sliding, scaling and parallax.
- Only apply hover effects on devices with a real pointer: @media (hover: hover) and (pointer: fine).
- In React, use the Motion library (import from "motion/react") and wrap the app in <MotionConfig reducedMotion="user">. Otherwise use plain CSS.
Confirm these rules back to me in one line, then wait for my next request.
```

Sources: [Emil Kowalski's animation standards](https://raw.githubusercontent.com/emilkowalski/skills/main/skills/review-animations/STANDARDS.md), [web.dev on easing](https://web.dev/articles/choosing-the-right-easing), [web.dev on motion and accessibility](https://web.dev/learn/accessibility/motion), [GitHub Primer motion guidance](https://primer.style/accessibility/design-guidance/motion-and-animation), [Anthropic on frontend design prompting](https://claude.com/resources/articles/improving-frontend-design-through-skills).

## Starter effects

Thirteen effects that cover most of what makes a site feel crafted, ordered from page-level moments down to small touches.

### 1. Staggered page entrance

**Looks like:** the headline, subtext and buttons rise and fade in one after another when the page first loads.

**Use it for:** landing pages and the first screen of any project. This is the single highest-impact moment, so spend effort here first.

```text
Add a page-load entrance to the hero section. Animate these in order: [headline], [subheading], [buttons], [hero image].
Each element starts 16px lower at opacity 0 and settles into place over 500ms with cubic-bezier(0.23, 1, 0.32, 1).
Stagger them 80ms apart. Run it once on load, never again on scroll back.
Use CSS animation-delay (or Motion variants with staggerChildren if this is React).
Under prefers-reduced-motion, fade only, no upward movement.
```

**When it goes wrong:** if it feels slow or everything arrives at once, reply "Shorten the total entrance to under 900ms and check that each item really has its own delay."

### 2. Page-to-page transition

**Looks like:** clicking a link crossfades or slides smoothly to the next page instead of a blank flash.

**Use it for:** multi-page sites, portfolios and anything with a menu.

```text
Add smooth transitions between pages using the browser's View Transitions API.
For a multi-page site, add @view-transition { navigation: auto; } to every page's CSS.
For a single-page React app, wrap route changes in document.startViewTransition().
Default transition: old page fades out and moves up 8px, new page fades in from 8px below, 250ms, ease-out.
Give the site header view-transition-name: header so it stays still while the content changes.
If the browser doesn't support view transitions, navigate normally with no errors.
Under prefers-reduced-motion, use a plain 150ms crossfade.
```

**When it goes wrong:** if nothing animates, reply "Confirm the @view-transition rule is on both the old and the new page, and that both pages are on the same domain." Cross-page transitions only work within one site.

### 3. Card that grows into a detail view

**Looks like:** tap a card in a grid and it smoothly expands into a full detail view; close it and it shrinks back into its exact spot.

**Use it for:** galleries, product grids, track lists, project portfolios.

```text
When I click a card in the [grid name] grid, expand it into a detail panel using a shared-element animation.
React: use Motion's layoutId on the card image and title, and wrap the detail panel in AnimatePresence so closing animates back to the original card.
Plain HTML: use view-transition-name on the clicked card and document.startViewTransition().
Use a spring with visualDuration 0.35 and bounce 0.15. Dim the background to 40% black at the same time.
Close on Escape, on background click and with a visible close button. Move keyboard focus into the panel when it opens and back to the card when it closes.
```

**When it goes wrong:** if the image stretches or text squishes mid-animation, reply "Give the image and the text their own layoutId and set layout="position" on the text so it doesn't scale."

### 4. Reveal on scroll

**Looks like:** sections and images fade and slide up as you scroll them into view.

**Use it for:** long pages, case studies, story-style layouts.

```text
Make each [section / image / card] fade in and rise 24px as it scrolls into view.
Use pure CSS scroll-driven animation: animation-timeline: view(); animation-range: entry 0% cover 30%;
Declare the animation property before animation-timeline. Once it has arrived it should stay still, not keep moving.
For browsers without support (check with @supports (animation-timeline: view())), show everything normally with no animation.
Wrap it all in @media (prefers-reduced-motion: no-preference).
```

**When it goes wrong:** if elements stay invisible, reply "Make the default state visible and only hide elements inside the @supports and reduced-motion blocks." This makes sure nobody gets a blank page.

### 5. Scroll progress bar

**Looks like:** a thin bar at the top of the page fills left to right as you read. (There's one on this page.)

**Use it for:** articles, long lyrics pages, documentation.

```text
Add a 3px reading-progress bar fixed to the top of the page in [accent colour].
Use CSS only: animation: grow linear; animation-timeline: scroll(root); with a keyframe that scales it from scaleX(0) to scaleX(1), transform-origin: left.
No JavaScript scroll listeners. It should not block clicks on anything underneath it.
```

**When it goes wrong:** if it jumps or lags, reply "Remove any JavaScript scroll handling and use only the CSS scroll() timeline with scaleX."

### 6. Button hover and press

**Looks like:** buttons lift or brighten slightly when you point at them and visibly squish a little when pressed, like a real button.

**Use it for:** every clickable button. This one detail makes a site feel responsive more than anything else.

```text
Give all buttons tactile feedback.
Press: transform: scale(0.97) on :active, transition: transform 160ms cubic-bezier(0.23, 1, 0.32, 1).
Hover (only inside @media (hover: hover) and (pointer: fine)): background brightens 6% and the button rises 1px over 150ms.
Keyboard focus: a clear 2px outline in [accent colour] with 2px offset, shown on :focus-visible only.
Disabled buttons get no hover or press effect.
```

**When it goes wrong:** if the effect feels mushy, reply "Shorten the press to 100ms and make sure the release animates back, not just the press."

### 7. Dropdown and popover that opens from its button

**Looks like:** menus grow out of the button you clicked rather than appearing from nowhere.

**Use it for:** menus, tooltips, settings popovers, share sheets.

```text
Animate the [menu / popover] so it opens from the trigger button.
Set transform-origin to the corner nearest the trigger (top left if it opens below-left, and so on).
Open: from scale(0.96) and opacity 0 to full over 180ms, cubic-bezier(0.23, 1, 0.32, 1). Close: 120ms, faster than opening.
Tooltips appear after a 300ms hover delay, but if another tooltip is already open, switch instantly.
No animation when opened from the keyboard shortcut [shortcut].
```

**When it goes wrong:** if it grows from the centre, reply "Set transform-origin from the trigger's position, not center."

### 8. Modal and slide-up drawer

**Looks like:** a dialog fades and settles in the centre, or on phones a sheet slides up from the bottom and can be dragged down to close.

**Use it for:** sign-ups, confirmations, mobile menus, filters.

```text
Build a [modal / bottom drawer] for [purpose].
Desktop modal: backdrop fades to 50% black over 200ms; panel scales from 0.96 to 1 with opacity over 250ms, cubic-bezier(0.23, 1, 0.32, 1), transform-origin center.
Mobile drawer: slides up from the bottom over 350ms with cubic-bezier(0.32, 0.72, 0, 1). The user can drag it down to dismiss; dismiss if dragged past 40% of its height or flicked down quickly, otherwise snap back.
Trap keyboard focus inside while open, close on Escape, lock page scroll behind it, return focus to the trigger on close.
```

**When it goes wrong:** if the page behind still scrolls on iPhone, reply "Lock body scroll in a way that also works on iOS Safari."

### 9. Toast notifications

**Looks like:** small messages slide in at the corner, stack neatly, and slide away on their own.

**Use it for:** "Saved", "Copied", error messages, anything that confirms an action.

```text
Add a toast notification system.
Toasts enter from the bottom-right: slide up 12px and fade in over 400ms with ease.
When several are open, older toasts shrink slightly (scale 0.95, then 0.9) and tuck behind the newest, like a stack of cards; hovering the stack fans them out.
Auto-dismiss after 4 seconds, but pause the timer while hovered. Each toast can be swiped right to dismiss.
Announce each message to screen readers with aria-live="polite".
```

**When it goes wrong:** if toasts jump when one disappears, reply "Animate the remaining toasts into their new positions instead of snapping." In React, the Sonner library does this out of the box; you can ask the AI to use it.

### 10. Loading states

**Looks like:** grey placeholder shapes in the layout of the real content, with a soft shimmer, then the real content fades in.

**Use it for:** anything that loads from the internet: feeds, dashboards, images.

```text
Replace the loading spinner on [page / component] with skeleton placeholders.
Skeletons match the real layout exactly (same sizes for image, title, two lines of text) so nothing jumps when data arrives.
Shimmer: a soft highlight sweeps left to right every 1.5s, linear. Under prefers-reduced-motion, no shimmer, just a static grey.
Show skeletons only if loading takes longer than 300ms, to avoid a flicker on fast connections.
When data arrives, crossfade skeleton to content over 200ms.
```

**When it goes wrong:** if the page jumps when content loads, reply "Give each skeleton the exact same width, height and margins as the real element."

### 11. Drag and swipe

**Looks like:** cards you can grab and throw, swipe away, or drag to reorder, with a slight stretch at the edges like rubber.

**Use it for:** reorderable lists, swipe-to-dismiss, image carousels, playful toys.

```text
Make [cards / list items] draggable.
React: use Motion's drag prop with dragConstraints set to the container and dragElastic 0.2 so pulling past the edge feels like rubber.
While dragging: scale 1.03 and add a deeper shadow. On release, spring back with bounce 0.2, or dismiss if flicked fast.
For reordering, use Motion's Reorder.Group so other items slide out of the way smoothly.
Works with mouse and touch. Also provide a keyboard alternative (move up / move down buttons).
```

**When it goes wrong:** if dragging also scrolls the page on phones, reply "Set touch-action: none on the draggable element only."

### 12. Text reveal

**Looks like:** a headline appears word by word or letter by letter, sliding up from behind an invisible mask.

**Use it for:** hero headlines, section titles, song lyrics. Use it on one line per screen at most.

```text
Animate the headline "[text]" so each word slides up from behind a mask.
Wrap each word in a span with overflow: hidden; the inner span starts at translateY(100%) and moves to 0.
Duration 600ms per word, cubic-bezier(0.23, 1, 0.32, 1), staggered 50ms apart.
Keep the full sentence readable to screen readers (aria-label on the heading, aria-hidden on the split spans).
Under prefers-reduced-motion, show the whole headline with a simple fade.
```

**When it goes wrong:** if letters get clipped at the bottom (g, y, p), reply "Add a little padding-bottom inside each mask so descenders aren't cut off."

### 13. Pointer-reactive effects

**Looks like:** a soft glow follows the mouse across a card, or a button gently leans toward your cursor as you approach it (a "magnetic" button).

**Use it for:** portfolio cards, a single call-to-action button, playful landing pages. Use one per page; more feels gimmicky.

```text
Add a pointer spotlight to the [cards]: a radial gradient of [accent colour] at 15% opacity, 300px wide, that follows the cursor inside each card.
Track the pointer with pointermove and set CSS variables --x and --y; update inside requestAnimationFrame, not on every event.
Also make the [main button] magnetic: when the cursor is within 80px, it moves up to 8px toward the cursor, springing back when the cursor leaves.
Only on devices with @media (hover: hover) and (pointer: fine). Off entirely under prefers-reduced-motion.
```

**When it goes wrong:** if it feels laggy, reply "Smooth the movement by easing toward the target each frame (move 15% of the remaining distance) instead of jumping straight there."

## Head-tracking effects

Two prompts for a lyric or music page steered by the viewer's head, built around Google's free MediaPipe face tracking, which runs in the browser and stays light if the camera feed is kept small.

### 14. Head-steered parallax lyrics

**Looks like:** the lyric layers drift and tilt as you move your head, as if you're looking into a shallow 3D box, with the current line sharpest in the middle.

**Use it for:** the core interaction of a head-tracked page.

```text
Build a head-tracked parallax layer for my lyric page.
Use @mediapipe/tasks-vision FaceLandmarker in VIDEO running mode with outputFacialTransformationMatrixes: true. Run detection in a web worker so the page doesn't stutter.
Camera at 640x480 is enough. Only start the camera after the user clicks a "Turn on head tracking" button, and show a small preview they can hide.
Turn the face's left-right and up-down head rotation into two values from -1 to 1. Smooth them every frame (move 10% toward the new value) so the motion never jitters.
Use those values to shift three layers: background 6px, lyrics 14px, foreground particles 24px, plus up to 4 degrees of rotateX/rotateY on the lyric layer.
If the face is lost for more than 1 second, ease everything back to centre over 600ms.
If the camera is denied or unavailable, fall back to the mouse position so the page still works. Under prefers-reduced-motion, cut all movement to a quarter.
```

**When it goes wrong:** if left and right feel backwards, reply "Mirror the camera preview and flip the left-right value so moving my head left moves the scene left."

### 15. Lyrics that follow the song and react to a nod

**Looks like:** each lyric line appears in time with the music using the word-by-word reveal; tilting your head highlights the current line and dims the rest.

**Use it for:** syncing the visuals to the track.

```text
Sync lyric lines to my audio file [song file] using a timings list I'll paste below (format: start time in seconds, line text).
Use requestAnimationFrame and the audio element's currentTime to decide which line is active, so it stays in sync even if the user scrubs.
The active line reveals word by word (words slide up from a mask, 40ms stagger, 500ms each, cubic-bezier(0.23, 1, 0.32, 1)). The previous line fades to 30% opacity and drifts up 20px; future lines are hidden.
Using the smoothed head-tilt value from the head-tracking layer, scale the active line up to 1.08 and brighten its glow as the head tilts toward it.
Add play/pause and a visible "motion off" toggle. All text stays readable to screen readers as plain lyrics.
[paste timings here]
```

**When it goes wrong:** if the words drift out of time, reply "Drive every animation from audio.currentTime each frame, not from timers started when the line appeared."

Sources: [MediaPipe Face Landmarker web guide](https://developers.google.com/edge/mediapipe/solutions/vision/face_landmarker/web_js).

## New this week

Each Monday's roundup adds new effects here using the same four parts (looks like, use it for, prompt, when it goes wrong), newest first. Once an effect has proven useful it moves up into Starter effects.

| Date | What was added | Notes |
|---|---|---|
| Dec 14, 2026 | Starter set: 13 effects and 2 head-tracking prompts | First edition |

## Sources

- [Chrome: cross-document view transitions](https://developer.chrome.com/docs/web-platform/view-transitions/cross-document) (supported in Chrome and Edge 126, Safari 18.2, Firefox 162)
- [WebKit: scroll-driven animations with just CSS](https://webkit.org/blog/17101/a-guide-to-scroll-driven-animations-with-just-css/)
- [Motion for React: layout animations](https://motion.dev/docs/react-layout-animations)
- [Motion for React: the motion component and gestures](https://motion.dev/docs/react-motion-component)
- [Emil Kowalski's animation standards](https://raw.githubusercontent.com/emilkowalski/skills/main/skills/review-animations/STANDARDS.md)
- [web.dev: motion and accessibility](https://web.dev/learn/accessibility/motion)
- [MediaPipe Face Landmarker for web](https://developers.google.com/edge/mediapipe/solutions/vision/face_landmarker/web_js)
