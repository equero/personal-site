---
title: "Scroll-Driven Animations: A Practical Guide Now That They're Baseline"
publishDate: "2026-12-15T10:00:00.000Z"
slug: "css-scroll-driven-animations-guide"
description: "Firefox 159 shipped animation-timeline in October 2026 and scroll-driven animations became Baseline. A hands-on guide to scroll(), view(), animation-range and named timelines, with live demos, the gotchas that bite, and what scroll-triggered animations add on top."
tags: ["css", "frontend", "web development", "web standards", "animation", "tutorial"]
featured: true
draft: false
---

## Delete your scroll listener

For about fifteen years, every "do something while the user scrolls" effect on the web looked the same. A `scroll` event listener, a `getBoundingClientRect()` or a `scrollY` read, a bit of maths, and a style write. Then a `requestAnimationFrame` wrapper when it got janky, then a throttle when it got janky again, then a library when you got tired.

All of that ran on the main thread. The browser could scroll at 120 fps on the compositor, but your progress bar had to wait for JavaScript to catch up, and on a busy page it didn't.

Scroll-driven animations fix this in CSS. You write a normal `@keyframes` animation, and instead of letting time drive it, you hand it a **scroll timeline**: 0% when the scroller is at the top, 100% when it's at the bottom. Or a **view timeline**: 0% when an element starts entering the scrollport, 100% when it has left. The browser runs it off the main thread, in sync with the scroll, with zero JavaScript.

Chrome shipped this back in version 115, in July 2023. Safari followed with Safari 26 in September 2025. The missing piece was Firefox, which had the feature behind a flag for years. On **27 October 2026**, [Firefox 159](https://web.dev/blog/web-platform-10-2026) turned it on by default, and scroll-driven animations became **Baseline Newly available**. That's the "new" part, and it's why this is a good moment for a proper guide.

I already use it on this site. The changelog dialogs on the [portfolio](/portfolio) fade out the bottom of the list while there's more to read, and that fade is a scroll-driven animation. I'll come back to it at the end, because it shows a trick I like.

## The mental model: swap the clock

A normal CSS animation has a **duration**. The browser's clock moves from 0s to, say, 2s, and the keyframes follow it.

A scroll-driven animation keeps the keyframes and throws the clock away. The `animation-timeline` property says what drives progress instead:

```css
@keyframes grow {
  from { transform: scaleX(0); }
  to   { transform: scaleX(1); }
}

.progress {
  animation: grow linear;        /* keyframes + easing, no real duration */
  animation-timeline: scroll();  /* progress = scroll position */
}
```

That's the whole idea. Everything else in this guide is about choosing **which** scroll drives the animation and **which part** of that scroll counts.

Two things to know from the start:

1. **Use `linear` easing** most of the time. The user's finger is already the easing curve. Add `ease-in-out` on top and the animation feels like it's lagging behind the scroll.
2. **Put `animation-timeline` after the `animation` shorthand.** The shorthand resets `animation-timeline` to `auto` (the normal clock). If you write the timeline first, the shorthand silently undoes it and you get an animation that plays once on page load and then does nothing. This is the bug everyone hits on day one.

## Two kinds of timeline

There are exactly two timeline types, and picking the right one is most of the work.

**Scroll progress timeline:** `scroll()`. Progress follows how far a scroll container has scrolled. 0% at the start, 100% at the end. Good for reading progress bars, shrinking headers, parallax backgrounds, anything tied to "how far down are we".

**View progress timeline:** `view()`. Progress follows one element's trip through the scrollport. 0% when its leading edge appears, 100% when its trailing edge disappears. Good for reveal effects, cards that scale in, images that fade out as they leave. Anything tied to "where is this element right now".

### `scroll()` in detail

```css
animation-timeline: scroll();               /* nearest scroller, block axis */
animation-timeline: scroll(root);           /* the document scroller */
animation-timeline: scroll(self);           /* the element itself is the scroller */
animation-timeline: scroll(nearest inline); /* nearest scroller, horizontal */
```

It takes two optional arguments, in any order. The **scroller**: `nearest` (the default, the closest ancestor that scrolls), `root` (the page), or `self` (the element itself). And the **axis**: `block` (the default, vertical in English), `inline`, `y` or `x`.

`self` is the one people forget, and it's the one that made my changelog fade possible: the scroll container animates **itself** based on its own scroll position.

### `view()` in detail

```css
animation-timeline: view();               /* track this element, block axis */
animation-timeline: view(inline);         /* track it in a horizontal scroller */
animation-timeline: view(block 100px 0);  /* shrink the "visible" area by an inset */
```

`view()` always tracks **the element the animation is on**, inside its nearest scroller. The optional inset changes where the "edges" of the scrollport are. `view(block 100px 0)` behaves as if there was a 100px band at the top (say, under a sticky header) that doesn't count as visible.

## Demo 1: a reading progress bar

The classic. Scroll inside the box and the bar along the top fills up. No JavaScript is driving it: the script below only writes the support message.

<div class="bg-white/5 border border-white/10 rounded-xl p-6 my-6">
  <div id="sda-support" class="mb-4 px-3 py-2 rounded-md text-sm text-center font-mono"></div>
  <div class="sda-scroller relative h-64 overflow-y-auto rounded-lg border border-white/10 bg-black/20" tabindex="0" aria-label="Scrollable demo text">
    <div class="sda-progress sticky top-0 h-1.5 w-full bg-indigo-400 origin-left"></div>
    <div class="p-5 space-y-4 text-sm text-gray-300">
      <p>Scroll me. The bar above is a sticky element inside this box, and its <code>transform: scaleX()</code> follows the box's own scroll position.</p>
      <p>Its animation is a normal <code>@keyframes</code> rule from <code>scaleX(0)</code> to <code>scaleX(1)</code>. The only unusual line is <code>animation-timeline: scroll()</code>.</p>
      <p>Because <code>scroll()</code> defaults to <code>nearest</code>, the bar picks up this box rather than the page. Swap it to <code>scroll(root)</code> and it would track the whole article instead.</p>
      <p>Notice it never lags. A scroll listener would update after the frame is drawn. This runs on the compositor, in the same frame as the scroll.</p>
      <p>Scroll back up and the bar shrinks. A scroll timeline has no direction, only a position, so reversing is free.</p>
      <p>Keep going, nearly there.</p>
      <p>Bottom. The bar is full.</p>
    </div>
  </div>
</div>

```css
@keyframes grow-progress {
  from { transform: scaleX(0); }
  to   { transform: scaleX(1); }
}

@media (prefers-reduced-motion: no-preference) {
  @supports (animation-timeline: scroll()) {
    .progress {
      position: sticky;
      top: 0;
      height: 6px;
      transform-origin: left;
      animation: grow-progress linear;
      animation-timeline: scroll(); /* after the shorthand! */
    }
  }
}
```

Two small things in there. I animate `transform`, not `width`, because `transform` stays on the compositor and `width` forces layout every frame. And the whole thing is inside `@supports`, so a browser without support just doesn't show a bar. A reading indicator is decoration: nobody needs a fallback for it.

## Demo 2: reveal on scroll with `view()`

This is the effect people used to build with `IntersectionObserver` plus a class toggle plus a CSS transition. Each card fades and scales in as it enters the box, and out again as it leaves.

<div class="bg-white/5 border border-white/10 rounded-xl p-6 my-6">
  <div class="sda-scroller h-72 overflow-y-auto rounded-lg border border-white/10 bg-black/20 p-5" tabindex="0" aria-label="Scrollable list of demo cards">
    <div class="space-y-4">
      <div class="sda-reveal h-20 rounded-lg bg-indigo-500/80 flex items-center justify-center font-mono text-white">1</div>
      <div class="sda-reveal h-20 rounded-lg bg-violet-500/80 flex items-center justify-center font-mono text-white">2</div>
      <div class="sda-reveal h-20 rounded-lg bg-pink-500/80 flex items-center justify-center font-mono text-white">3</div>
      <div class="sda-reveal h-20 rounded-lg bg-amber-500/80 flex items-center justify-center font-mono text-white">4</div>
      <div class="sda-reveal h-20 rounded-lg bg-emerald-500/80 flex items-center justify-center font-mono text-white">5</div>
      <div class="sda-reveal h-20 rounded-lg bg-cyan-500/80 flex items-center justify-center font-mono text-white">6</div>
      <div class="sda-reveal h-20 rounded-lg bg-blue-500/80 flex items-center justify-center font-mono text-white">7</div>
      <div class="sda-reveal h-20 rounded-lg bg-rose-500/80 flex items-center justify-center font-mono text-white">8</div>
    </div>
  </div>
</div>

```css
@keyframes reveal {
  entry 0%                { opacity: 0; scale: 0.8; }
  entry 100%, exit 0%     { opacity: 1; scale: 1; }
  exit 100%               { opacity: 0; scale: 0.8; }
}

@media (prefers-reduced-motion: no-preference) {
  @supports ((animation-timeline: view()) and (animation-range: entry)) {
    .card {
      animation: reveal linear both;
      animation-timeline: view();
    }
  }
}
```

Look at the keyframe selectors. Instead of `from` and `to`, they name **ranges**: `entry 0%`, `exit 100%`. One `@keyframes` rule describes both the entrance and the exit. The middle line (`entry 100%, exit 0%`) pins the card at full size the whole time it's fully visible, so it doesn't drift between the two phases.

Also note the `@supports` check. It tests `animation-range: entry` as well as `view()`, because some early implementations had the timeline without the ranges. Testing both filters them out.

## `animation-range`: choosing which part of the scroll counts

By default a view timeline runs across the element's entire trip, from the first pixel appearing to the last pixel leaving. That's often too long. `animation-range` narrows it down using **named ranges**:

| Range | 0% is when… | 100% is when… |
| --- | --- | --- |
| `cover` | the element starts to enter | the element has fully left |
| `contain` | the element is fully inside (or fills the port) | it starts to leave |
| `entry` | the element starts to enter | it is fully inside |
| `exit` | it starts to leave | it has fully left |
| `entry-crossing` | its leading edge crosses the start edge | its trailing edge crosses it |
| `exit-crossing` | its leading edge crosses the end edge | its trailing edge crosses it |

You can combine a start and an end, each with its own range and offset:

```css
.card {
  animation: reveal linear both;
  animation-timeline: view();
  animation-range: entry 25% cover 50%;  /* start a quarter into entry, finish at the middle */
}
```

This is easier to feel than to read, so here's a box where you can switch the range. The orange box fades and grows only inside the chosen range. Outside it, `both` fill mode holds the first or last keyframe.

<div class="bg-white/5 border border-white/10 rounded-xl p-6 my-6">
  <div class="flex flex-wrap gap-2 justify-center mb-4 text-xs" role="group" aria-label="Animation range">
    <button type="button" class="sda-range px-3 py-1.5 rounded-md border border-white/20 bg-white/10 text-gray-300 cursor-pointer font-mono" data-range="cover">cover</button>
    <button type="button" class="sda-range px-3 py-1.5 rounded-md border border-white/20 bg-white/10 text-gray-300 cursor-pointer font-mono" data-range="contain">contain</button>
    <button type="button" class="sda-range px-3 py-1.5 rounded-md border border-white/20 bg-white/10 text-gray-300 cursor-pointer font-mono" data-range="entry">entry</button>
    <button type="button" class="sda-range px-3 py-1.5 rounded-md border border-white/20 bg-white/10 text-gray-300 cursor-pointer font-mono" data-range="exit">exit</button>
    <button type="button" class="sda-range px-3 py-1.5 rounded-md border border-white/20 bg-white/10 text-gray-300 cursor-pointer font-mono" data-range="entry 25% cover 50%">entry 25% cover 50%</button>
  </div>
  <div class="sda-scroller h-64 overflow-y-auto rounded-lg border border-white/10 bg-black/20" tabindex="0" aria-label="Scrollable range demo">
    <div class="h-64 flex items-end justify-center pb-2 text-xs text-gray-500">scroll down ↓</div>
    <div id="sda-range-box" class="sda-range-box mx-auto w-32 h-32 rounded-xl bg-amber-500 flex items-center justify-center font-mono text-sm text-black">range</div>
    <div class="h-64 flex items-start justify-center pt-2 text-xs text-gray-500">scroll up ↑</div>
  </div>
  <code id="sda-range-css" class="block bg-black/30 px-4 py-3 rounded-lg text-xs text-sky-300 mt-4 whitespace-pre"></code>
</div>

Try `entry` first: the box finishes growing as soon as it's fully visible. Then `exit`: it sits at its start state the whole way in and only animates as it leaves. `cover` spreads the animation over the whole trip, which is why it feels slow.

## Named timelines: animating one element from another

`scroll()` and `view()` are **anonymous** timelines. They're quick, but they only look at the element itself or its ancestors. Sometimes the thing that scrolls and the thing that animates are in different parts of the DOM. For that you name the timeline:

```css
/* The element being watched declares a named view timeline */
.chapter {
  view-timeline: --chapter block;
}

/* Something else uses it */
.chapter-title {
  animation: highlight linear both;
  animation-timeline: --chapter;
}
```

Names are `<dashed-ident>`s, like custom properties. The same works for scrollers with `scroll-timeline: --name axis`.

There's a catch. A named timeline is only visible to the element that declares it **and its descendants**. If the animated element is a sibling or a cousin, it won't find the name and the animation just won't run, with no error. The fix is `timeline-scope` on a common ancestor, which hoists the name up so everything below can see it:

```css
main {
  timeline-scope: --chapter;
}
```

This is how you build "scrollytelling": a sticky illustration on one side that changes as text sections scroll past on the other.

## A real example: the fade on my changelog dialogs

Here's the trick I promised. On the portfolio, each project's changelog sits in a scrollable dialog. While there's more content below, the bottom of the list fades out, hinting "keep scrolling". When you reach the end, the fade goes away.

The old version was a JS scroll listener that toggled an overlay. The new one is CSS only:

```css
@property --changelog-fade {
  syntax: "<length>";
  inherits: false;
  initial-value: 0px;
}

@keyframes changelog-fade {
  from, 90% { --changelog-fade: 6rem; }
  to        { --changelog-fade: 0px; }
}

@supports (animation-timeline: scroll()) {
  .changelog-scroll {
    mask-image: linear-gradient(
      to bottom,
      #000 calc(100% - var(--changelog-fade)),
      transparent
    );
    animation: changelog-fade linear both;
    animation-timeline: scroll(self block);
  }
}
```

Three ideas work together here:

1. **`scroll(self)`**: the list animates based on its own scroll position. No ancestor, no name.
2. **An animated custom property.** You can't animate a gradient stop directly, but you can animate a registered `@property` of type `<length>` and use it inside the gradient. The `@property` registration is what makes it interpolate instead of jumping.
3. **The free edge case.** If the list is short and doesn't scroll, there's no active scroll timeline, so the animation never applies and `--changelog-fade` stays at its initial `0px`. No fade on lists that don't need one, without a single line of code to check for it.

Browsers without support keep the old JavaScript overlay, and the script exits early when `CSS.supports("animation-timeline: scroll()")` is true. That's the progressive enhancement pattern in its simplest form.

## Gotchas I've hit

**The shorthand resets the timeline.** I've said it already. I'm saying it again because it will happen to you. `animation` first, `animation-timeline` and `animation-range` after.

**`overflow: hidden` is still a scroller.** `scroll()` with `nearest` looks for the closest scroll container, and an element with `overflow: hidden` counts, even though the user can't scroll it. If your progress bar sits still, check the ancestors for a stray `overflow: hidden` and use `scroll(root)` or a named timeline. `overflow: clip` doesn't create a scroll container, so it's the safer choice when you only want to clip.

**No scroll, no animation.** If the scroller has nothing to scroll, the timeline is inactive and the animation doesn't apply at all. That's the feature I relied on above, but it surprises people who expect the `from` keyframe to show.

**Stick to compositor-friendly properties.** `transform`, `opacity`, `scale`, `translate`, `rotate`, `filter`, `clip-path`. Animate `width`, `top` or `margin` and you've moved the work back to the main thread, which is the thing you were trying to escape.

**Reduced motion is your job.** The browser won't turn these off for you. Users with `prefers-reduced-motion: reduce` set it for a reason, and big parallax or zoom effects tied to scroll are exactly the kind of motion that makes some people feel sick. The cleanest pattern is to only add the animation inside `@media (prefers-reduced-motion: no-preference)`, so the static state is the default. A progress bar or a soft fade is usually fine to keep. Elements that fly across the screen are not.

**Don't hide content behind the animation.** If an element starts at `opacity: 0` in its keyframes and the animation never runs (no support, reduced motion, inactive timeline), it should still be visible. Keep the hidden state inside the keyframes, never in the element's base styles.

## Supporting older browsers

Baseline Newly available means every current major browser supports it, but people on older versions are still around for a while. My rule is simple:

- **Decorative effect** (progress bar, reveal, parallax): wrap it in `@supports` and give older browsers nothing. The page works the same, it just moves less.
- **Something the UI depends on** (like my scroll fade, which tells you there's more content): keep a small JavaScript fallback that only runs when `CSS.supports()` says no. A `scroll` listener for `scroll()` effects, an `IntersectionObserver` for `view()` effects.

There is a [polyfill](https://github.com/flackr/scroll-timeline), but it's incomplete and has known issues. Now that support is universal in current browsers, I wouldn't add it to a new project.

## What's next: scroll-triggered animations

Scroll-*driven* animations tie progress to the scroll position. If you stop scrolling halfway, the animation stops halfway. That's perfect for progress bars, but sometimes you want the other thing: "when this element comes into view, play a 300ms animation, all the way, at its own speed."

That's **scroll-triggered** animations, and Chrome started shipping them in [Chrome 145](https://developer.chrome.com/blog/scroll-triggered-animations). You define a trigger with `timeline-trigger` and attach it to a normal, time-based animation with `animation-trigger`:

```css
.card {
  timeline-trigger: --reveal view() entry 100% exit 0%;
  animation: unclip 0.35s ease-in-out both;
  animation-trigger: --reveal play-forwards play-backwards;
}
```

The first action runs when the element enters the trigger range, the second when it leaves. For now this is Chromium-only, so treat it as an enhancement on top of a page that already looks fine without it. But it's the piece that finally replaces the last common job of `IntersectionObserver` in animation code.

## Wrap-up

Scroll-driven animations are one of those features where the CSS is shorter than the JavaScript it replaces **and** it runs better. The whole API fits on a sticky note:

- `animation-timeline: scroll()` for "how far has this scrolled".
- `animation-timeline: view()` for "where is this element".
- `animation-range` to pick the slice that counts.
- Named timelines plus `timeline-scope` when the two elements are far apart in the DOM.
- `animation-timeline` after the shorthand, `linear` easing, compositor properties, and respect reduced motion.

Pick the scroll listener you're least proud of and delete it. That's the best way to learn this.

<style>
  @keyframes sda-grow-progress {
    from { transform: scaleX(0); }
    to { transform: scaleX(1); }
  }

  @keyframes sda-reveal {
    entry 0% { opacity: 0; scale: 0.8; }
    entry 100%, exit 0% { opacity: 1; scale: 1; }
    exit 100% { opacity: 0; scale: 0.8; }
  }

  @keyframes sda-range {
    from { opacity: 0.15; scale: 0.4; rotate: -20deg; }
    to { opacity: 1; scale: 1; rotate: 0deg; }
  }

  .sda-scroller:focus-visible {
    outline: 2px solid rgb(129 140 248);
    outline-offset: 2px;
  }

  @media (prefers-reduced-motion: no-preference) {
    @supports (animation-timeline: scroll()) {
      .sda-progress {
        animation: sda-grow-progress linear;
        animation-timeline: scroll();
      }
    }

    @supports ((animation-timeline: view()) and (animation-range: entry)) {
      .sda-reveal {
        animation: sda-reveal linear both;
        animation-timeline: view();
      }

      .sda-range-box {
        animation: sda-range linear both;
        animation-timeline: view();
        animation-range: cover;
      }
    }
  }
</style>

<script>
(function() {
  const support = document.getElementById('sda-support');
  const supported = CSS.supports('(animation-timeline: view()) and (animation-range: entry)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (!supported) {
    support.textContent = 'Scroll-driven animations are not supported here, so the demos stay still (Chrome 115+, Safari 26+, Firefox 159+)';
    support.className += ' bg-amber-500/15 text-amber-300 border border-amber-500/30';
  } else if (reduced) {
    support.textContent = 'Supported, but you prefer reduced motion, so the demos stay still on purpose';
    support.className += ' bg-sky-500/15 text-sky-300 border border-sky-500/30';
  } else {
    support.textContent = 'Scroll-driven animations are supported in this browser';
    support.className += ' bg-emerald-500/15 text-emerald-300 border border-emerald-500/30';
  }

  const box = document.getElementById('sda-range-box');
  const cssOut = document.getElementById('sda-range-css');
  const buttons = document.querySelectorAll('.sda-range');

  function select(range) {
    box.style.animationRange = range;
    box.textContent = range.split(' ')[0];
    buttons.forEach(function(b) {
      const active = b.dataset.range === range;
      b.setAttribute('aria-pressed', String(active));
      b.classList.toggle('bg-amber-500/20', active);
      b.classList.toggle('border-amber-400/50', active);
      b.classList.toggle('text-amber-200', active);
    });
    cssOut.textContent =
      '.box {\n' +
      '  animation: grow linear both;\n' +
      '  animation-timeline: view();\n' +
      '  animation-range: ' + range + ';\n' +
      '}';
  }

  buttons.forEach(function(b) {
    b.addEventListener('click', function() { select(b.dataset.range); });
  });

  select('cover');
})();
</script>

---

## References

**Specification**

- [Scroll-driven Animations — W3C Editor's Draft](https://drafts.csswg.org/scroll-animations-1/)
- [CSS Animation Triggers — W3C Editor's Draft](https://drafts.csswg.org/animation-triggers-1/)

**Shipping and support**

- [New to the web platform in October 2026 — web.dev](https://web.dev/blog/web-platform-10-2026)
- [Scroll-driven animations — Can I use](https://caniuse.com/?search=animation-timeline)
- [CSS scroll-triggered animations are coming — Chrome for Developers, 12 December 2025](https://developer.chrome.com/blog/scroll-triggered-animations)
- [CSS Wrapped 2026 — Chrome](https://chrome.dev/css-wrapped-2026/)

**Documentation**

- [animation-timeline — MDN Web Docs](https://developer.mozilla.org/en-US/docs/Web/CSS/animation-timeline)
- [animation-range — MDN Web Docs](https://developer.mozilla.org/en-US/docs/Web/CSS/animation-range)
- [timeline-scope — MDN Web Docs](https://developer.mozilla.org/en-US/docs/Web/CSS/timeline-scope)
- [CSS scroll-driven animations guide — MDN Web Docs](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_scroll-driven_animations)
- [Animate elements on scroll with Scroll-driven animations — Chrome for Developers](https://developer.chrome.com/docs/css-ui/scroll-driven-animations)
- [View Timeline Ranges Visualizer — Bramus](https://scroll-driven-animations.style/tools/view-timeline/ranges/)
