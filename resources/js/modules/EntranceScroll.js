/**
 * Scroll animations for the entrances module (resources/views/modules/entrances.antlers.html).
 *
 * - Intro (heading + summary) fades in once it covers the screen.
 * - Desktop: each item is pinned (sticky) while its spacer scrolls by.
 *   First item: expands from container width + glide height to full width + full screen height, then the text fades in from below.
 *   Other items: start full width, text fades in from below.
 *   The next item then slides in over the pinned one at scroll speed.
 */
const clamp = (v, min = 0, max = 1) => Math.min(max, Math.max(min, v));

// Share of the first item's spacer used for expanding, and where the text reveal ends.
const FIRST_EXPAND_END = 0.45;
const FIRST_REVEAL_END = 0.8;
// Share of the other items' spacer used for the text reveal (the rest is a short hold).
const REVEAL_END = 0.7;
const TEXT_OFFSET = 40; // px the text travels up while fading in
const RADIUS = 6; // px corner radius at container width
const START_WIDTH = "min(var(--container), 100% - 4rem)";
// Image height at container width (same 1511/800 ratio as the glide crop), capped to the pinned item height.
const START_HEIGHT = "min(min(var(--container), 100vw - 4rem) * 800 / 1511, 100%)";

class EntranceScroll {
  constructor() {
    this.sections = [...document.querySelectorAll("[data-entrances]")].map((section) => ({
      intro: section.querySelector("[data-entrances-intro]"),
      items: [...section.querySelectorAll("[data-entrance-item]")].map((item) => ({
        item,
        media: item.querySelector("[data-entrance-media]"),
        text: item.querySelector("[data-entrance-text]"),
        spacer: item.nextElementSibling?.matches("[data-entrance-spacer]") ? item.nextElementSibling : null,
      })),
    }));
    if (!this.sections.length) return;

    this.desktop = window.matchMedia("(min-width: 1024px)");
    this.reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    this.ticking = false;
    this.update = this.update.bind(this);
    this.requestUpdate = this.requestUpdate.bind(this);

    window.addEventListener("scroll", this.requestUpdate, { passive: true });
    window.addEventListener("resize", this.requestUpdate);
    this.desktop.addEventListener("change", this.requestUpdate);
    this.reduced.addEventListener("change", this.requestUpdate);
    this.update();
  }

  requestUpdate() {
    if (this.ticking) return;
    this.ticking = true;
    requestAnimationFrame(this.update);
  }

  update() {
    this.ticking = false;
    const headerH = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--header-h")) || 0;
    const available = window.innerHeight - headerH;
    const isDesktop = this.desktop.matches;
    const reduced = this.reduced.matches;

    // Read all positions first, then write styles.
    const writes = [];

    this.sections.forEach(({ intro, items }) => {
      if (intro && !intro.hasAttribute("data-visible")) {
        const top = intro.getBoundingClientRect().top;
        if (reduced || top <= headerH + available * 0.15) writes.push(() => intro.setAttribute("data-visible", ""));
      }

      items.forEach(({ item, media, text, spacer }, i) => {
        if (!isDesktop || !spacer) {
          writes.push(() => this.reset(media, text));
          return;
        }

        let expand = 1;
        let reveal = 1;
        if (!reduced) {
          const spacerRect = spacer.getBoundingClientRect();
          // Pixels scrolled since the item got pinned below the header.
          const scrolled = headerH + item.offsetHeight - spacerRect.top;
          const progress = clamp(scrolled / spacerRect.height);
          if (i === 0) {
            expand = clamp(progress / FIRST_EXPAND_END);
            reveal = clamp((progress - FIRST_EXPAND_END) / (FIRST_REVEAL_END - FIRST_EXPAND_END));
          } else {
            reveal = clamp(progress / REVEAL_END);
          }
        }

        writes.push(() => {
          if (i === 0 && media) {
            media.style.width = expand >= 1 ? "100%" : `calc(${START_WIDTH} + (100% - ${START_WIDTH}) * ${expand})`;
            media.style.height = expand >= 1 ? "100%" : `calc(${START_HEIGHT} + (100% - ${START_HEIGHT}) * ${expand})`;
            media.style.borderRadius = `${RADIUS * (1 - expand)}px`;
          }
          if (text) {
            text.style.opacity = reveal;
            text.style.transform = `translateY(${TEXT_OFFSET * (1 - reveal)}px)`;
          }
        });
      });
    });

    writes.forEach((write) => write());
  }

  reset(media, text) {
    if (media) {
      media.style.width = "";
      media.style.height = "";
      media.style.borderRadius = "";
    }
    if (text) {
      text.style.opacity = "";
      text.style.transform = "";
    }
  }
}

export default EntranceScroll;
