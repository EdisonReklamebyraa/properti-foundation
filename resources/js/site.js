import ContentMediaSwiper from "./modules/ContentMediaSwiper";
import SplitContentImageResizer from "./modules/SplitContentImageResizer";
import ArticleTeaserSwiper from "./modules/ArticleTeaserSwiper";
import Accordion from "./modules/Accordion";
import Timeline from "./modules/Timeline";
import FormHandler from "./modules/FormHandler";
import SunPath from "./modules/SunPath";
import mapBlock from "./modules/MapBlock";
import EnhancedMap from "./modules/EnhancedMap";
import PropertySwiper from "./modules/PropertySwiper";
import ImageToggleProperty from "./modules/ImageToggleProperty";

window.addEventListener("DOMContentLoaded", () => {
  new Timeline();
  new ContentMediaSwiper();
  new SplitContentImageResizer();
  new ArticleTeaserSwiper();
  new Accordion();
  new FormHandler();
  new SunPath();
  new mapBlock();
  new EnhancedMap();
  new PropertySwiper();
  new ImageToggleProperty().init();
});
