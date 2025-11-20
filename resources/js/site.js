import ContentMediaSwiper from "./modules/ContentMediaSwiper";
import SplitContentImageResizer from "./modules/SplitContentImageResizer";
import ArticleTeaserSwiper from "./modules/ArticleTeaserSwiper";
import Accordion from "./modules/Accordion";
// require("fslightbox");

window.addEventListener("DOMContentLoaded", () => {
  new ContentMediaSwiper();
  new SplitContentImageResizer();
  new ArticleTeaserSwiper();
  new Accordion();
});
