class Nav {
  constructor() {
    this.header = document.querySelector(".js-header") || document;
    this.menuOpener = document.querySelector(".menu-opener");
    this.mainNav = document.querySelector(".main-navigation");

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
    this.header?.classList.add("bg-property-nav-opacity backdrop-blur-md");
  }

  closeMenu() {
    this.isMenuOpen = false;
    this.mainNav.classList.remove("is-open");
    this.menuOpener?.classList.remove("is-open");
    this.drilldownInstances.forEach((d) => d.reset());
    this.header?.classList.remove("bg-property-nav-opacity backdrop-blur-md");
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
    };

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

    const mountIntoStage = (listEl) => {
      stage.appendChild(listEl);
    };

    const openList = (nextList) => {
      state.current.classList.add("hidden");

      mountIntoStage(nextList);
      nextList.classList.remove("hidden");

      state.stack.push(state.current);
      state.current = nextList;

      updateBackButton();
    };

    const goBack = () => {
      if (!state.stack.length) return;

      const leaving = state.current;
      leaving.classList.add("hidden");

      if (leaving._placeholder) {
        leaving._placeholder.parentNode.insertBefore(leaving, leaving._placeholder);
      }

      state.current = state.stack.pop();
      state.current.classList.remove("hidden");

      updateBackButton();
    };

    const reset = () => {
      while (state.stack.length) {
        const leaving = state.current;
        leaving.classList.add("hidden");

        if (leaving._placeholder) {
          leaving._placeholder.parentNode.insertBefore(leaving, leaving._placeholder);
        }

        state.current = state.stack.pop();
      }

      state.root.classList.remove("hidden");
      updateBackButton();
    };

    navEl.addEventListener("click", (e) => {
      const link = e.target.closest('a[data-has-children="1"]');
      if (!link) return;

      const childList = getDirectChildList(link);
      if (!childList) return;

      e.preventDefault();

      ensurePlaceholder(childList);
      openList(childList);
    });

    backBtn.addEventListener("click", goBack);

    updateBackButton();

    return { reset };
  }
}

export default Nav;
