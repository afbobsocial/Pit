---
layout: post
title: "Where animation and UI stand in vibe coding"
kind: Catch-up
summary: "A plain-English catch-up: what browsers can now animate on their own, which AI tools handle motion well, and how to avoid the \"AI look\"."
---

## The short version

In vibe coding, polish now comes less from which AI tool you use and more from what you teach it. Three things changed this year:

- **Browsers caught up.** Scroll animations and smooth page-to-page transitions now work in every major browser with plain CSS (October and December 2026).
- **Animation libraries now teach the AI.** GSAP and Motion both ship official skills that make coding tools write their animation code correctly.
- **"AI slop" has a known look.** Default fonts, purple gradients, identical cards and bouncy motion are instantly recognisable. Avoiding them is the cheapest upgrade you can make.

## Animation and interaction: what's new

The big news of late 2026 is that the browser itself now does two of the flashiest effects, scroll animations and smooth page-to-page transitions, in every major browser. That means less code for an AI tool to get wrong.

| Technique | What it is, plainly | Why it matters when vibe coding | As of |
|---|---|---|---|
| [Scroll-driven animations](https://infoq.com/news/2026/12/firefox-159-scroll-animations) | Things move, fade or fill as you scroll, written in plain CSS with no extra library | Works everywhere since Firefox 159 joined Chrome and Safari. Ask your AI tool for "CSS scroll-driven animations with animation-timeline" instead of a heavy library for simple reveals | Oct 27, 2026 |
| [Cross-page view transitions](https://web-platform-dx.github.io/web-features-explorer/features/cross-document-view-transitions) | When you click to a new page, elements glide and morph into place instead of the page blinking | Now in every major browser after Firefox 162. It makes a plain multi-page site feel like a polished app with a few lines of CSS | Dec 8, 2026 |
| [Same-page view transitions](https://web.dev/blog/same-document-view-transitions-are-now-baseline-newly-available) | The same morphing effect when content changes on one page, like a card opening into a detail view | Already safe to use everywhere for over a year | Oct 16, 2025 |
| [Motion 15](https://motion.dev/changelog?type=major) (formerly Framer Motion) | The most common animation library for React apps, which is what most AI builders output | Smaller and faster (about 30% smaller starting size). It also has an AI kit for coding tools, and its paid add-on now includes a WebGPU effects component with motion blur and fog | Nov 18, 2026 |
| [GSAP](https://webflow.com/blog/gsap-becomes-free) | The heavy-duty animation toolkit behind most award-site effects: pinned scroll scenes, split-letter text, shape morphing | Every plugin, including the once-paid ones like SplitText, has been free since April 2025. Still the best choice for choreographed scroll stories | Apr 30, 2025 |
| [Rive](https://lottiefiles.com/blog/design-guides-and-tips/best-motion-design-tools-ranked-by-use-case) | A design tool for animations that react to input, like a mascot that follows your cursor or a button with moods | Best pick when an animation must respond to the user. Lottie is fine for animations that just play. (This comparison comes from LottieFiles, a Rive competitor, and it still favours Rive for interactivity) | Jul 1, 2026 |

One caution from the same sources: always ask for a reduced-motion fallback, because some people get dizzy from movement and can switch it off in their system settings.

## Design trends worth knowing

The common thread is a push away from clean-but-forgettable toward sites that feel made by a person. That is exactly where default AI output falls short.

- **Ownable effects:** brands build their own signature visual treatment instead of using stock styles, so the site cannot be copied easily ([Webflow, Dec 2025](https://webflow.com/blog/web-design-trends-2026)).
- **Handmade meets high-tech:** vintage, hand-drawn or textured art paired with modern interactions, to signal human craft (same source).
- **Moving type:** animated, characterful typography used to pull the eye to the key line (same source).
- **Guided scrolling:** progress bars and visual cues that lead the visitor through a story section by section (same source).
- **Full colour systems:** a whole palette instead of one accent colour on white (same source).
- **Glass and depth, used carefully:** Apple's Liquid Glass look (2025) made frosted, see-through layers popular again, but Apple later added user controls for transparency after readability complaints. Smashing Magazine's take is that style matters less than whether people can read and use the page ([Smashing, Dec 11, 2026](https://smashingmagazine.com/2026/12/moving-beyond-flat-design-interactive-experiences)).

## AI tools, and how well they handle animation

The biggest change this year is not a new app builder but add-ons called skills: instruction packs that teach your AI coding tool how a specific animation library really works. Without them, AI tools write animation code from old memory and it often breaks or looks stiff.

| Tool | What it is | How it does with animation | As of |
|---|---|---|---|
| [GSAP skills](https://github.com/greensock/gsap-skills) | Official free skills from GSAP's makers for Claude Code, Cursor, Codex, Copilot and others | Teaches the AI scroll scenes, timelines, split text and clean-up. One install line, and the single biggest upgrade for animation quality | 2026 |
| [Motion AI Kit](https://motion.dev/docs/ai-kit) | Official skill and plugin from Motion for Cursor, Claude Code and Codex | Free part gives the AI current docs and best practices. Paid part (Motion+, one-time payment) adds 580+ example animations and a performance checker | May 27, 2026 |
| [Figma Motion](https://www.figma.com/blog/introducing-figma-motion/) | A timeline inside Figma, in open beta since Config | You can design an animation visually, then hand it to a coding tool through Figma's connector, or copy it as CSS or React code | Jun 24, 2026 |
| [Claude Design](https://dev.to/techsifted/claude-design-vs-v0-vs-lovable-ai-which-ai-design-tool-wins-in-2026-39cf) | Anthropic's tool for visual mockups and prototypes that hands off to Claude Code | Reviewers call its first drafts genuinely good looking. It is a starting point for the look, not for detailed motion | Apr 17, 2026 |
| [Google Stitch](https://blog.google/innovation-and-ai/models-and-research/google-labs/stitch-updates/) | Free Google tool that designs screens from text, voice or sketches | Strong for screen layouts and design systems. Google's own update says nothing about animation | May 19, 2026 |
| v0, Lovable, Bolt | All-in-one app builders that turn a prompt into a working React site ([comparison](https://dev.to/hadil/top-5-ai-ui-design-tools-in-2026-i-tested-them-all-with-the-same-prompt-hm7)) | They animate only what you ask for. None of the side-by-side reviews we read actually tested animation, so treat any "best at animation" claim with suspicion | 2026 |

The honest view: for animation, the tool matters less than what you feed it. A coding tool like Claude Code or Cursor with the GSAP or Motion skill installed will beat a fancier app builder with no guidance.

## What separates polished from "AI-looking"

AI tools drift toward the most common design in their training, so unguided output all looks alike. Anthropic calls this "distributional convergence" ([Anthropic, Nov 12, 2025](https://claude.com/resources/articles/improving-frontend-design-through-skills)). The fix is to make the choices the AI won't make on its own.

**The giveaways people now spot instantly** ([Impeccable anti-pattern list](https://www.mintlify.com/pbakaus/impeccable/concepts/anti-patterns)):

- Inter or Roboto font everywhere, with a big rounded icon above every heading
- Purple-to-blue gradients, gradient text, and dark mode with glowing neon accents
- Everything in identical cards, everything centred, every button the loud main colour
- Frosted-glass panels everywhere and generic drop shadows
- Bouncy, elastic easing and animations that make the layout jump around

**What polished work does instead:**

1. **Picks a personality first.** Ask the AI for two or three motion styles, choose one, and write it into a short motion brief file the AI reads every time ([Codrops, Oct 26, 2026](https://tympanus.net/codrops/2026/10/26/animating-agents-gsap-animaxxing/)).
2. **Uses fewer, better moments.** One well-staged page entrance with staggered reveals beats sprinkling effects everywhere (Anthropic, above).
3. **Chooses distinctive type and a committed palette** instead of the safe defaults (Anthropic, above).
4. **Builds one piece at a time.** Get the opening right, then roll the same pattern out (Codrops, above).
5. **Checks on a real phone.** The AI misses flashes, tap highlights and jitter that only show on a device (Codrops, above).
6. **Keeps a point of view.** Built In argues generic AI design passes every review yet nobody could tell whose product it is ([Built In, Nov 25, 2026](https://builtin.com/articles/ai-design-slop-era)).

The part that still needs a human, according to the Codrops author: ideas, taste, and noticing when something feels flat.

## Ideas for camera-driven and lyric pages

A few of these fit interactive music and lyric pages especially well. The first two are from sources; the rest are suggestions.

- **Split-letter lyrics are free now.** GSAP's SplitText, which breaks words into letters you can animate one by one, no longer costs anything ([GSAP skills page](https://github.com/greensock/gsap-skills)). "Moving type" is also one of the year's named trends.
- **More from the webcam.** Google's Face Landmarker runs entirely in the browser and, besides head position, gives 52 expression scores such as jaw open or eye blink ([Google, updated Dec 3, 2026](https://developers.google.com/edge/mediapipe/solutions/vision/face_landmarker/web_js)). An open mouth could make a lyric pulse, for example.
- **Smooth the jitter.** Raw head-tracking numbers wobble. Ask your AI tool to feed them through spring animation (Motion's springs, or GSAP's quickTo) so things glide instead of shake.
- **A character that watches the viewer.** For a figure or object that reacts to head position, Rive is built for exactly that kind of input-driven animation.
- **Plan for no camera.** Some visitors will say no to the webcam, and some have reduced motion switched on. A mouse-follow fallback and a calmer version keep the page working for them.

## What to try first

1. **Install the GSAP skills in your AI coding tool.** It is free, one line, and the quickest way to better animation from any prompt ([install steps](https://github.com/greensock/gsap-skills)).
2. **Write a one-page motion brief.** Three lines are enough: the feeling (calm, punchy, dreamy), how fast things move, and one rule like "no bouncing". Tell your AI tool to read it before every change.
3. **Try a page-to-page transition.** Ask for "cross-document view transitions" on any two-page site and watch the morph. It now works in every major browser. This site uses one: click between the feed and the playbook.
4. **Run the slop check on something you built.** Hold it against the giveaway list above and change the font and colours first. Those two fix most of the "AI look".
5. **Open Figma Motion once.** Animate one button on its timeline, then copy the code it gives you, to see how designed motion becomes real code.
