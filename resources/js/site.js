import ContentMediaSwiper from "./modules/ContentMediaSwiper";
import SplitContentImageResizer from "./modules/SplitContentImageResizer";
import ArticleTeaserSwiper from "./modules/ArticleTeaserSwiper";

window.addEventListener("DOMContentLoaded", () => {
  new ContentMediaSwiper();
  new SplitContentImageResizer();
  new ArticleTeaserSwiper();
});
