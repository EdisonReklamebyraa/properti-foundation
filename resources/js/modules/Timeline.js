class Timeline {
  constructor() {
    this.timelineSections = Array.from(document.querySelectorAll(".js-timeline"));

    if (!this.timelineSections.length) return;

    this.timelines = [];
    this.handleScroll = this.handleScroll.bind(this);
    this.handleResize = this.handleResize.bind(this);

    this.init();
  }

  init() {
    this.timelineSections.forEach((section) => {
      const items = Array.from(section.querySelectorAll(".js-timeline-item"));
      const dots = items.map((item) => item.querySelector(".js-timeline-dot"));
      const barTrack = section.querySelector(".js-timeline-bar");
      const barFill = section.querySelector(".js-timeline-bar-fill");

      if (!items.length || !barTrack || !barFill) return;

      const timelineItems = items.map((item) => item.querySelector(".timeline-item"));

      const barComputedStyles = window.getComputedStyle(barTrack);
      const detailColor = barComputedStyles.color;

      const originalDotStyles = dots.map((dot) => {
        const computed = window.getComputedStyle(dot);

        dot.style.transition = "transform 0.25s ease-out, background-color 0.25s ease-out, border-color 0.25s ease-out";

        return {
          backgroundColor: computed.backgroundColor,
          borderColor: computed.borderColor,
          transform: computed.transform === "none" ? "" : computed.transform,
        };
      });

      barFill.style.backgroundColor = detailColor;
      barFill.style.height = "0";

      const data = {
        section,
        items,
        dots,
        barTrack,
        barFill,
        detailColor,
        originalDotStyles,
        dotPositions: [],
        progress: 0,
        timelineItems, // NEW
      };

      this.computeDotPositions(data);
      this.timelines.push(data);
    });

    window.addEventListener("scroll", this.handleScroll, { passive: true });
    window.addEventListener("resize", this.handleResize);

    this.handleResize();
    this.handleScroll();
  }

  computeDotPositions(timeline) {
    const { barTrack, dots } = timeline;
    const trackRect = barTrack.getBoundingClientRect();
    const trackTop = window.scrollY + trackRect.top;
    const trackHeight = trackRect.height || 1;

    timeline.dotPositions = dots.map((dot) => {
      const rect = dot.getBoundingClientRect();
      const dotCenterY = window.scrollY + rect.top + rect.height / 2;
      const offset = dotCenterY - trackTop;
      const ratio = offset / trackHeight;
      return Math.max(0, Math.min(1, ratio));
    });
  }

  handleScroll() {
    const viewportCenter = window.scrollY + window.innerHeight / 2;

    this.timelines.forEach((timeline) => {
      const rect = timeline.section.getBoundingClientRect();
      const sectionTopInDocument = window.scrollY + rect.top;
      const sectionHeight = rect.height || 1;

      const rawProgress = (viewportCenter - sectionTopInDocument) / sectionHeight;
      const clampedProgress = Math.max(0, Math.min(1, rawProgress));

      timeline.progress = clampedProgress;
      timeline.barFill.style.height = `${clampedProgress * 100}%`;

      this.updateDotsByProgress(timeline);
    });
  }

  handleResize() {
    this.timelines.forEach((timeline) => {
      this.computeDotPositions(timeline);
    });
    this.handleScroll();
  }

  updateDotsByProgress(timeline) {
    const { dots, dotPositions, originalDotStyles, detailColor, timelineItems } = timeline;
    const p = timeline.progress;

    let activeIndex = -1;
    for (let i = 0; i < dotPositions.length; i++) {
      if (p >= dotPositions[i]) {
        activeIndex = i;
      }
    }

    const PRE_ACTIVE_WINDOW = 0.1;
    let preActiveIndex = -1;

    for (let i = 0; i < dotPositions.length; i++) {
      const pos = dotPositions[i];
      if (p < pos && pos - p <= PRE_ACTIVE_WINDOW) {
        preActiveIndex = i;
        break;
      }
    }

    if (activeIndex === -1) {
      dots.forEach((dot, index) => {
        this.applyDefaultDotStyles(dot, originalDotStyles[index]);
      });
      if (timelineItems) {
        timelineItems.forEach((item) => {
          item.classList.remove("opacity-100", "timeline-item-preactive");
          item.classList.add("opacity-50");
        });
      }
      return;
    }

    dots.forEach((dot, index) => {
      const item = timelineItems && timelineItems[index];

      if (index < activeIndex) {
        this.applyVisitedDotStyles(dot, detailColor);
        if (item) {
          item.classList.remove("opacity-100", "timeline-item-preactive");
          item.classList.add("opacity-50");
        }
      } else if (index === activeIndex) {
        this.applyActiveDotStyles(dot, detailColor);
        if (item) {
          item.classList.remove("opacity-50", "timeline-item-preactive");
          item.classList.add("opacity-100");
        }
      } else if (index === preActiveIndex) {
        this.applyDefaultDotStyles(dot, originalDotStyles[index]);
        if (item) {
          item.classList.remove("opacity-50", "opacity-100");
          item.classList.add("timeline-item-preactive");
        }
      } else {
        this.applyDefaultDotStyles(dot, originalDotStyles[index]);
        if (item) {
          item.classList.remove("opacity-100", "timeline-item-preactive");
          item.classList.add("opacity-50");
        }
      }
    });
  }

  applyDefaultDotStyles(dot, originalStyles) {
    dot.style.transform = originalStyles.transform || "scale(1)";
    dot.style.backgroundColor = originalStyles.backgroundColor;
    dot.style.borderColor = originalStyles.borderColor;
  }

  applyVisitedDotStyles(dot, detailColor) {
    dot.style.transform = "scale(1)";
    dot.style.backgroundColor = detailColor;
    dot.style.borderColor = detailColor;
  }

  applyActiveDotStyles(dot, detailColor) {
    dot.style.transform = "scale(1.7)";
    dot.style.backgroundColor = detailColor;
    dot.style.borderColor = detailColor;
  }
}

export default Timeline;
