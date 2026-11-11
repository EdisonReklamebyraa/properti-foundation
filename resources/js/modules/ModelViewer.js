// Finds [data-model-viewer] elements and lazy-loads three.js only on pages that use the module.
export default class ModelViewer {
  constructor() {
    const els = document.querySelectorAll("[data-model-viewer]");
    if (!els.length) return;

    import("./modelViewerScene").then(({ mountModelViewer }) => {
      els.forEach((el) => mountModelViewer(el));
    });
  }
}
