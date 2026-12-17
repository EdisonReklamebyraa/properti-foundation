class estatePreview {
  constructor() {
    this.property_items = document.querySelectorAll(".properti-explorer");
    if (this.property_items.length != 0) {
      this.transText();
      this.init();
    }
  }

  transText() {
    if (document.documentElement.lang == "nb") {
      this.sold = "SOLGT";
      this.reserve = "Reservert";
      this.coming_to_sale = "Kommer for salg";
      // type
      this.plot = "tomt";
      this.apartment = "leilighet";
      this.detached_house = "enebolig";
      this.terraced_house = "rekkehus";
      this.leisure_property = "fritidsbolig";
      this.semi_detached_house = "tomannsbolig";
      this.rooms = "roms";
      this.price = "Pris";
    } else if (document.documentElement.lang == "de") {
      this.sold = "VERKAUFT";
      this.reserve = "Reserviert";
      this.coming_to_sale = "Demnächst zum Verkauf";
      // type
      this.plot = "Grundstück";
      this.apartment = "Wohnung";
      this.detached_house = "Einfamilienhaus";
      this.terraced_house = "Reihenhaus";
      this.leisure_property = "Ferienhaus";
      this.semi_detached_house = "Doppelhaus";
      this.rooms = "Zimmer";
      this.price = "Preis";
    } else {
      this.sold = "SOLD";
      this.reserve = "Reserved";
      this.coming_to_sale = "Coming for sale";
      this.rooms = "rooms";
      this.price = "Price";
      // type
      this.plot = "plot";
      this.apartment = "apartment";
      this.detached_house = "detached house";
      this.terraced_house = "terraced house";
      this.leisure_property = "leisure property";
      this.semi_detached_house = "semi-detached house";
    }
  }

  initTouchZoom(explorer) {
    const container = explorer.querySelector(".bg-cover");
    if (!container) return;

    let scale = 1, tx = 0, ty = 0;
    let startScale = 1, startTx = 0, startTy = 0, startDist = 0;
    let pinchLocalX = 0, pinchLocalY = 0;
    let panStartX = 0, panStartY = 0, panStartTx = 0, panStartTy = 0;
    let tapStartX = 0, tapStartY = 0, tapStartTime = 0;
    let isPan = false;
    const MAX_SCALE = 4;
    const clamp = (v, a, b) => Math.min(Math.max(v, a), b);

    container.style.transformOrigin = "0 0";
    container.style.willChange = "transform";
    container.style.touchAction = "none";

    const applyTransform = () => {
      container.style.transform = `translate(${tx}px, ${ty}px) scale(${scale})`;
    };

    const clampPan = () => {
      const W = container.offsetWidth;
      const H = container.offsetHeight;
      tx = clamp(tx, W * (1 - scale), 0);
      ty = clamp(ty, H * (1 - scale), 0);
    };

    container.addEventListener("touchstart", (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (e.touches.length === 2) {
        const rect = container.getBoundingClientRect();
        pinchLocalX = (e.touches[0].clientX + e.touches[1].clientX) / 2 - rect.left;
        pinchLocalY = (e.touches[0].clientY + e.touches[1].clientY) / 2 - rect.top;
        startScale = scale;
        startTx = tx;
        startTy = ty;
        startDist = Math.hypot(
          e.touches[1].clientX - e.touches[0].clientX,
          e.touches[1].clientY - e.touches[0].clientY
        );
      } else if (e.touches.length === 1) {
        tapStartX = e.touches[0].clientX;
        tapStartY = e.touches[0].clientY;
        tapStartTime = Date.now();
        isPan = false;
        if (scale > 1) {
          panStartX = e.touches[0].clientX;
          panStartY = e.touches[0].clientY;
          panStartTx = tx;
          panStartTy = ty;
        }
      }
    }, { passive: false });

    container.addEventListener("touchmove", (e) => {
      if (e.touches.length === 2) {
        e.preventDefault();
        e.stopPropagation();
        const dist = Math.hypot(
          e.touches[1].clientX - e.touches[0].clientX,
          e.touches[1].clientY - e.touches[0].clientY
        );
        const newScale = clamp(startScale * (dist / startDist), 1, MAX_SCALE);
        tx = startTx + pinchLocalX * (1 - newScale / startScale);
        ty = startTy + pinchLocalY * (1 - newScale / startScale);
        scale = newScale;
        clampPan();
        applyTransform();
      } else if (e.touches.length === 1 && scale > 1) {
        e.preventDefault();
        e.stopPropagation();
        isPan = true;
        tx = panStartTx + (e.touches[0].clientX - panStartX);
        ty = panStartTy + (e.touches[0].clientY - panStartY);
        clampPan();
        applyTransform();
      }
    }, { passive: false });

    container.addEventListener("touchend", (e) => {
      // Transitioning from 2-finger pinch to 1-finger pan: re-anchor pan origin
      // to the remaining touch so the next move doesn't jump.
      if (e.touches.length === 1 && scale > 1) {
        panStartX = e.touches[0].clientX;
        panStartY = e.touches[0].clientY;
        panStartTx = tx;
        panStartTy = ty;
        isPan = false;
        tapStartX = e.touches[0].clientX;
        tapStartY = e.touches[0].clientY;
        tapStartTime = Date.now();
        return;
      }

      if (scale < 1.05) {
        scale = 1; tx = 0; ty = 0;
        container.style.transition = "transform 0.25s ease";
        applyTransform();
        setTimeout(() => { container.style.transition = ""; }, 250);
      }

      // For short taps: suppress browser's own click synthesis and dispatch our own.
      // This is needed because touch-action:none + SVG is unreliable for native click synthesis.
      if (!isPan && e.changedTouches.length === 1) {
        const dx = e.changedTouches[0].clientX - tapStartX;
        const dy = e.changedTouches[0].clientY - tapStartY;
        if (Math.hypot(dx, dy) < 10 && Date.now() - tapStartTime < 300) {
          e.preventDefault();
          const el = document.elementFromPoint(e.changedTouches[0].clientX, e.changedTouches[0].clientY);
          if (el) {
            const target = el.closest('[data-slug]') || el;
            target.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
          }
        }
      }
    }, { passive: false });
  }

  init() {
    // A page can have several maps (e.g. one per project phase)
    this.property_items.forEach((container) => this.initExplorer(container));

    // Highlight the current property item on load
    document.querySelectorAll('[data-current="true"]').forEach((el) => {
      el.classList.add("current");
    });

    var x = document.querySelector(".property_explorer_svg");
    if (x) {
      x.addEventListener(
        "click",
        (ev) => {
          const ele = ev.target;
          if (ele.classList.contains("st0")) {
            const item = ele.parentElement;
            estate_items.forEach((estate) => {
              if (estate.id == item.dataset.id) {
                location.href = estate.url;
              }
            });
          }
        },
        { passive: true },
      );
    }
  }

  initExplorer(container) {
    const popBox = document.createElement("div");
    popBox.classList.add("preview-box");
    container.append(popBox);

    this.initTouchZoom(container);

    let margin = 50;

    if (window.matchMedia("(max-width: 600px)").matches) {
      margin = 0;
    }

    const hide = () => {
      popBox.style.display = "none";
    };
    let lastX, lastY;

    // On the document, so the box also closes when the mouse has left the map
    document.addEventListener("mousemove", (ev) => {
      // The box scrolls along with the map. A sticky map (small screens) stays
      // on the screen instead, so there the box does too.
      const scrollsWithMap = getComputedStyle(container).position === "static";

      // Browsers also send mousemove when the page scrolls under a mouse that
      // hasn't moved. The box stays where it was until the mouse really moves.
      const moved = ev.clientX !== lastX || ev.clientY !== lastY;
      lastX = ev.clientX;
      lastY = ev.clientY;
      if (scrollsWithMap && !moved) return;

      // Property items, and links to other explorers (which only have a name to show)
      const area = ev.target.parentElement;
      if (!container.contains(ev.target) || !area.matches(".property_item_svg, .property_explorer_svg_item")) return hide();
      if (area.dataset.localized == "false") return hide();

      if (area.dataset.slug) {
        this.setContent(area, popBox);
      }
      popBox.style.display = "block";
      popBox.style.position = scrollsWithMap ? "absolute" : "fixed";
      const origin = scrollsWithMap ? this.originOf(popBox) : { left: 0, top: 0 };
      popBox.style.top = ev.clientY - origin.top + margin + "px";
      popBox.style.left = ev.clientX - origin.left + margin + "px";
    });
  }

  // Where an absolutely positioned element's 0,0 is in the window
  originOf(el) {
    const parent = el.offsetParent;
    if (!parent || parent === document.body) {
      return { left: -window.scrollX, top: -window.scrollY };
    }
    const rect = parent.getBoundingClientRect();
    return { left: rect.left + parent.clientLeft, top: rect.top + parent.clientTop };
  }

  setContent(target, popBox) {
    popBox.classList.add("estate-popup");
    if (target.dataset.sold == "1") {
      popBox.innerHTML = this.sold;
      return;
    }
    popBox.innerHTML = "<strong>" + target.dataset.name + "</strong>";
    if (target.dataset.coming_for_sale == "true") {
      popBox.innerHTML = popBox.innerHTML + `<br><p>${this.coming_to_sale}</p>`;
    }
    if (target.dataset.reserved == "true") {
      popBox.innerHTML = popBox.innerHTML + `<br><p>${this.reserve}</p>`;
    }

    if (target.dataset.coming_for_sale != "true" && target.dataset.sold == "0" && parseInt(target.dataset.price) > 0) {
      popBox.innerHTML = popBox.innerHTML + `<br><p>${this.price}: NOK ${new Intl.NumberFormat("nb-NO").format(target.dataset.price)}</p>`;
    }

    popBox.id = "info-" + target.id;
  }
}

export default estatePreview;
