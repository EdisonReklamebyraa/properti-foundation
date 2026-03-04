class Nav {
  constructor() {
    this.header = document.querySelector(".js-header") || document;
    this.menuOpener = document.querySelector(".menu-opener");
    this.mainNav = document.querySelector(".main-navigation");
    this.body = document.querySelector("body");
    // console.log(this.body);

    this.drilldowns = document.querySelectorAll(".js-drilldown");

    this.drilldownInstances = [];
    this.isMenuOpen = false;

    this.init();
  }

  init() {
    this.drilldowns.forEach((navEl) => {
      const instance = this.setupDrilldown(navEl);
      if (instance) this.drilldownInstances.push(instance);
    });

    this.setupMenuToggle();
    this.setHeaderHeight();
  }

  setHeaderHeight() {
    const headerEl = document.querySelector(".js-header");

    this.updateHeaderHeight = () => {
      if (!headerEl) return;
      document.documentElement.style.setProperty("--header-h", `${headerEl.offsetHeight}px`);
    };

    this.updateHeaderHeight();
    window.addEventListener("resize", this.updateHeaderHeight);
  }

  setupMenuToggle() {
    if (!this.menuOpener || !this.mainNav) return;

    this.menuOpener.addEventListener("click", () => {
      this.isMenuOpen ? this.closeMenu() : this.openMenu();
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && this.isMenuOpen) this.closeMenu();
    });
  }

  openMenu() {
    this.isMenuOpen = true;
    this.mainNav.classList.add("is-open");
    this.menuOpener?.classList.add("is-open");
    this.header?.classList.add("bg-property-nav-opacity");
    this.body.classList.add("overflow-hidden");
    requestAnimationFrame(() => this.updateHeaderHeight());
  }

  closeMenu() {
    this.isMenuOpen = false;
    this.mainNav.classList.remove("is-open");
    this.menuOpener?.classList.remove("is-open");
    this.drilldownInstances.forEach((d) => d.reset());
    this.header?.classList.remove("bg-property-nav-opacity");
    this.body.classList.remove("overflow-hidden");
    requestAnimationFrame(() => this.updateHeaderHeight());
  }

  setupDrilldown(navEl) {
    const backBtn = navEl.querySelector(".js-back");
    const backLabel = navEl.querySelector(".js-back-label");
    const stage = navEl.querySelector(".js-stage");
    const rootList = navEl.querySelector('.js-list[data-root="true"]');

    if (!backBtn || !backLabel || !stage || !rootList) return null;

    const state = {
      root: rootList,
      current: rootList,
      stack: [],
      isAnimating: false,
    };

    stage.appendChild(state.root);
    state.root.classList.remove("hidden");

    const updateBackButton = () => {
      const show = state.stack.length > 0;
      backBtn.classList.toggle("hidden", !show);
      backBtn.classList.toggle("flex", show);
      backLabel.textContent = show ? state.current.dataset.parentTitle || "" : "";
    };

    const getDirectChildList = (linkEl) => {
      const li = linkEl.closest("li");
      if (!li) return null;

      const childList = li.querySelector(":scope > ul.js-list");
      if (!childList) return null;

      if (!childList.querySelector(":scope > li")) return null;
      return childList;
    };

    const ensurePlaceholder = (listEl) => {
      if (listEl._placeholder) return;
      const placeholder = document.createComment("drilldown");
      listEl.parentNode.insertBefore(placeholder, listEl);
      listEl._placeholder = placeholder;
    };

    const returnToPlaceholder = (listEl) => {
      if (!listEl._placeholder) return;
      listEl._placeholder.parentNode.insertBefore(listEl, listEl._placeholder);
    };

    const clearSlide = (el) => {
      el.classList.remove("dd-slide");
      el.style.transform = "";
    };

    const animateSwap = (leaving, entering, direction) => {
      if (state.isAnimating) return;
      state.isAnimating = true;

      ensurePlaceholder(entering);

      stage.appendChild(entering);
      entering.classList.remove("hidden");

      const h = Math.max(leaving.offsetHeight, entering.offsetHeight);
      stage.style.height = `${h}px`;
      stage.classList.add("is-animating");

      const enterFrom = direction === "forward" ? 100 : -100;
      const leaveTo = direction === "forward" ? -100 : 100;

      leaving.classList.add("dd-leaving");
      entering.classList.add("dd-entering");

      leaving.classList.add("dd-no-transition");
      entering.classList.add("dd-no-transition");

      leaving.style.transform = "translateX(0%)";
      entering.style.transform = `translateX(${enterFrom}%)`;

      entering.getBoundingClientRect();

      leaving.classList.remove("dd-no-transition");
      entering.classList.remove("dd-no-transition");

      leaving.classList.add("dd-slide");
      entering.classList.add("dd-slide");

      requestAnimationFrame(() => {
        leaving.style.transform = `translateX(${leaveTo}%)`;
        entering.style.transform = "translateX(0%)";
      });

      const onDone = (e) => {
        if (e.propertyName !== "transform") return;
        entering.removeEventListener("transitionend", onDone);

        leaving.classList.add("hidden");

        leaving.classList.remove("dd-slide", "dd-leaving");
        entering.classList.remove("dd-slide", "dd-entering");

        leaving.style.transform = "";
        entering.style.transform = "";

        if (leaving !== state.root) {
          returnToPlaceholder(leaving);
        }

        stage.classList.remove("is-animating");
        stage.style.height = "";

        state.isAnimating = false;
      };

      entering.addEventListener("transitionend", onDone);
    };

    const openList = (nextList) => {
      const leaving = state.current;
      state.stack.push(leaving);
      state.current = nextList;

      animateSwap(leaving, nextList, "forward");
      updateBackButton();
    };

    const goBack = () => {
      if (!state.stack.length) return;

      const leaving = state.current;
      const next = state.stack.pop();
      state.current = next;

      animateSwap(leaving, next, "back");
      updateBackButton();
    };

    const reset = () => {
      while (state.stack.length) {
        const l = state.stack.pop();
        l.classList.add("hidden");
        clearSlide(l);
        if (l !== state.root) returnToPlaceholder(l);
      }

      if (state.current !== state.root) {
        state.current.classList.add("hidden");
        clearSlide(state.current);
        returnToPlaceholder(state.current);
      }

      stage.appendChild(state.root);
      state.root.classList.remove("hidden");
      clearSlide(state.root);

      state.current = state.root;
      updateBackButton();
    };

    navEl.addEventListener("click", (e) => {
      const link = e.target.closest('a[data-has-children="1"]');
      if (!link) return;

      const childList = getDirectChildList(link);
      if (!childList) return;

      e.preventDefault();
      openList(childList);
    });

    backBtn.addEventListener("click", goBack);

    updateBackButton();

    return { reset };
  }
}

export default Nav;
