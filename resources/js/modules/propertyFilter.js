import propertyExplorer from "./propertyExplorer";

class propertyFilter {
  static sqm_lower = document.getElementById("filter_sqm_lower");
  static sqm_upper = document.getElementById("filter_sqm_upper");
  static sqm_current_low = document.getElementById("filter_sqm_current_low");
  static sqm_current_high = document.getElementById("filter_sqm_current_high");
  static sqm_low = document.getElementById("filter_sqm_low");
  static sqm_high = document.getElementById("filter_sqm_high");

  static price_lower = document.getElementById("filter_price_lower");
  static price_upper = document.getElementById("filter_price_upper");
  static price_current_low = document.getElementById("filter_price_current_low");
  static price_current_high = document.getElementById("filter_price_current_high");
  static price_low = document.getElementById("filter_price_low");
  static price_high = document.getElementById("filter_price_high");

  static rooms_lower = document.getElementById("filter_rooms_lower");
  static rooms_upper = document.getElementById("filter_rooms_upper");
  static rooms_current_low = document.getElementById("filter_rooms_current_low");
  static rooms_current_high = document.getElementById("filter_rooms_current_high");
  static rooms_low = document.getElementById("filter_rooms_low");
  static rooms_high = document.getElementById("filter_rooms_high");

  static floor_lower = document.getElementById("filter_floor_lower");
  static floor_upper = document.getElementById("filter_floor_upper");
  static floor_current_low = document.getElementById("filter_floor_current_low");
  static floor_current_high = document.getElementById("filter_floor_current_high");
  static floor_low = document.getElementById("filter_floor_low");
  static floor_high = document.getElementById("filter_floor_high");

  constructor() {
    if (propertyFilter.sqm_lower != undefined) {
      this.sqm_filter();
    }
    if (propertyFilter.price_lower != undefined) {
      this.price_filter();
    }
    if (propertyFilter.rooms_lower != undefined) {
      this.rooms_filter();
    }
    if (propertyFilter.floor_lower != undefined) {
      this.floor_filter();
    }
  }

  // Usable Area filter

  sqm_filter() {
    propertyFilter.reset_sqm_values();

    let lowerVal = parseInt(propertyFilter.sqm_lower.value);
    let upperVal = parseInt(propertyFilter.sqm_upper.value);

    propertyFilter.sqm_upper.addEventListener("input", () => {
      lowerVal = parseInt(propertyFilter.sqm_lower.value);
      upperVal = parseInt(propertyFilter.sqm_upper.value);

      if (upperVal < lowerVal + 1) {
        propertyFilter.sqm_lower.value = upperVal - 1;
        if (lowerVal == propertyFilter.sqm_lower.min) {
          propertyFilter.sqm_upper.value = parseInt(propertyFilter.sqm_lower.min) + 1;
        }
      }
      propertyFilter.update_sqm_values(propertyFilter.sqm_lower.value, propertyFilter.sqm_upper.value);

      // Apply filter
      propertyFilter.apply_filter("sqm");
    });

    propertyFilter.sqm_lower.addEventListener("input", () => {
      lowerVal = parseInt(propertyFilter.sqm_lower.value);
      upperVal = parseInt(propertyFilter.sqm_upper.value);

      if (lowerVal > upperVal - 1) {
        propertyFilter.sqm_upper.value = lowerVal + 1;
        if (upperVal == propertyFilter.sqm_upper.max) {
          propertyFilter.sqm_lower.value = parseInt(propertyFilter.sqm_upper.max) - 1;
        }
      }
      propertyFilter.update_sqm_values(propertyFilter.sqm_lower.value, propertyFilter.sqm_upper.value);

      // Apply filter
      propertyFilter.apply_filter("sqm");
    });
  }

  static reset_sqm_values() {
    let minVal = 9999;
    let maxVal = 0;
    let inputEls = document.querySelectorAll("tr[data-usable_area]");
    inputEls.forEach((item) => {
      if (!item.classList.contains("hidden")) {
        if (item.dataset.usable_area < minVal) minVal = Math.floor(item.dataset.usable_area);
        if (item.dataset.usable_area > maxVal) maxVal = Math.ceil(item.dataset.usable_area);
      }
    });
    propertyFilter.sqm_lower.min = minVal;
    propertyFilter.sqm_upper.min = minVal;
    propertyFilter.sqm_upper.max = maxVal;
    propertyFilter.sqm_lower.max = maxVal;
    propertyFilter.sqm_lower.value = minVal;
    propertyFilter.sqm_upper.value = maxVal;
    propertyFilter.sqm_low.innerHTML = minVal;
    propertyFilter.sqm_high.innerHTML = maxVal;
    propertyFilter.update_sqm_values(minVal, maxVal);
  }

  static update_sqm_values(current_low, current_high) {
    propertyFilter.sqm_current_high.innerHTML = current_high;
    propertyFilter.sqm_current_low.innerHTML = current_low;
  }

  // Price filter

  price_filter() {
    propertyFilter.reset_price_values();

    let lowerVal = parseInt(propertyFilter.price_lower.value);
    let upperVal = parseInt(propertyFilter.price_upper.value);

    propertyFilter.price_upper.addEventListener("input", () => {
      lowerVal = parseInt(propertyFilter.price_lower.value);
      upperVal = parseInt(propertyFilter.price_upper.value);

      if (upperVal < lowerVal + 100) {
        propertyFilter.price_lower.value = upperVal - 100;
        if (lowerVal == propertyFilter.price_lower.min) {
          propertyFilter.price_upper.value = 100;
        }
      }
      propertyFilter.update_price_values(propertyFilter.price_lower.value * 10, propertyFilter.price_upper.value * 10);

      // Apply filter
      propertyFilter.apply_filter("price");
    });

    propertyFilter.price_lower.addEventListener("input", () => {
      lowerVal = parseInt(propertyFilter.price_lower.value);
      upperVal = parseInt(propertyFilter.price_upper.value);

      if (lowerVal > upperVal - 100) {
        propertyFilter.price_upper.value = lowerVal + 100;
        if (upperVal == propertyFilter.price_upper.max) {
          propertyFilter.price_lower.value = parseInt(propertyFilter.price_upper.max) - 100;
        }
      }
      propertyFilter.update_price_values(propertyFilter.price_lower.value * 10, propertyFilter.price_upper.value * 10);

      // Apply filter
      propertyFilter.apply_filter("price");
    });
  }

  static reset_price_values() {
    let minVal = 99999999;
    let maxVal = 0;
    let inputEls = document.querySelectorAll("tr[data-price]");
    inputEls.forEach((item) => {
      if (!item.classList.contains("hidden")) {
        if (item.dataset.price < minVal) minVal = Math.floor(item.dataset.price);
        if (item.dataset.price > maxVal) maxVal = Math.ceil(item.dataset.price);
      }
    });
    propertyFilter.price_lower.min = minVal / 10;
    propertyFilter.price_upper.min = minVal / 10;
    propertyFilter.price_upper.max = maxVal / 10;
    propertyFilter.price_lower.max = maxVal / 10;
    propertyFilter.price_lower.value = minVal / 10;
    propertyFilter.price_upper.value = maxVal / 10;
    propertyFilter.price_low.innerHTML = Intl.NumberFormat("no-NO", { style: "currency", currency: "NOK", maximumFractionDigits: 0 }).format(minVal);
    propertyFilter.price_high.innerHTML = Intl.NumberFormat("no-NO", { style: "currency", currency: "NOK", maximumFractionDigits: 0 }).format(maxVal);
    propertyFilter.update_price_values(minVal, maxVal);
  }

  static update_price_values(current_low, current_high) {
    propertyFilter.price_current_high.innerHTML = Intl.NumberFormat("no-NO", { style: "currency", currency: "NOK", maximumFractionDigits: 0 }).format(current_high);
    propertyFilter.price_current_low.innerHTML = Intl.NumberFormat("no-NO", { style: "currency", currency: "NOK", maximumFractionDigits: 0 }).format(current_low);
  }

  // Rooms filter

  rooms_filter() {
    propertyFilter.reset_rooms_values();

    let lowerVal = parseInt(propertyFilter.rooms_lower.value);
    let upperVal = parseInt(propertyFilter.rooms_upper.value);

    propertyFilter.rooms_upper.addEventListener("input", () => {
      lowerVal = parseInt(propertyFilter.rooms_lower.value);
      upperVal = parseInt(propertyFilter.rooms_upper.value);

      if (upperVal < lowerVal + 1) {
        propertyFilter.rooms_lower.value = upperVal - 1;
        if (lowerVal == propertyFilter.rooms_lower.min) {
          propertyFilter.rooms_upper.value = parseInt(propertyFilter.rooms_lower.min) + 1;
        }
      }
      propertyFilter.update_rooms_values(propertyFilter.rooms_lower.value, propertyFilter.rooms_upper.value);

      // Apply filter
      propertyFilter.apply_filter("rooms");
    });

    propertyFilter.rooms_lower.addEventListener("input", () => {
      lowerVal = parseInt(propertyFilter.rooms_lower.value);
      upperVal = parseInt(propertyFilter.rooms_upper.value);

      if (lowerVal > upperVal - 1) {
        propertyFilter.rooms_upper.value = lowerVal + 1;
        if (upperVal == propertyFilter.rooms_upper.max) {
          propertyFilter.rooms_lower.value = parseInt(propertyFilter.rooms_upper.max) - 1;
        }
      }
      propertyFilter.update_rooms_values(propertyFilter.rooms_lower.value, propertyFilter.rooms_upper.value);

      // Apply filter
      propertyFilter.apply_filter("rooms");
    });
  }

  static reset_rooms_values() {
    let minVal = 9999;
    let maxVal = 0;
    let inputEls = document.querySelectorAll("tr[data-rooms]");
    inputEls.forEach((item) => {
      if (!item.classList.contains("hidden")) {
        if (item.dataset.rooms < minVal) minVal = Math.floor(item.dataset.rooms);
        if (item.dataset.rooms > maxVal) maxVal = Math.ceil(item.dataset.rooms);
      }
    });
    propertyFilter.rooms_lower.min = minVal;
    propertyFilter.rooms_upper.min = minVal;
    propertyFilter.rooms_upper.max = maxVal;
    propertyFilter.rooms_lower.max = maxVal;
    propertyFilter.rooms_lower.value = minVal;
    propertyFilter.rooms_upper.value = maxVal;
    propertyFilter.rooms_low.innerHTML = minVal;
    propertyFilter.rooms_high.innerHTML = maxVal;
    propertyFilter.update_rooms_values(minVal, maxVal);
  }

  static update_rooms_values(current_low, current_high) {
    propertyFilter.rooms_current_high.innerHTML = current_high;
    propertyFilter.rooms_current_low.innerHTML = current_low;
  }

  // Usable Area filter

  floor_filter() {
    propertyFilter.reset_floor_values();

    let lowerVal = parseInt(propertyFilter.floor_lower.value);
    let upperVal = parseInt(propertyFilter.floor_upper.value);

    propertyFilter.floor_upper.addEventListener("input", () => {
      lowerVal = parseInt(propertyFilter.floor_lower.value);
      upperVal = parseInt(propertyFilter.floor_upper.value);

      if (upperVal < lowerVal + 1) {
        propertyFilter.floor_lower.value = upperVal - 1;
        if (lowerVal == propertyFilter.floor_lower.min) {
          propertyFilter.floor_upper.value = parseInt(propertyFilter.floor_lower.min) + 1;
        }
      }
      propertyFilter.update_floor_values(propertyFilter.floor_lower.value, propertyFilter.floor_upper.value);

      // Apply filter
      propertyFilter.apply_filter("floor");
    });

    propertyFilter.floor_lower.addEventListener("input", () => {
      lowerVal = parseInt(propertyFilter.floor_lower.value);
      upperVal = parseInt(propertyFilter.floor_upper.value);

      if (lowerVal > upperVal - 1) {
        propertyFilter.floor_upper.value = lowerVal + 1;
        if (upperVal == propertyFilter.floor_upper.max) {
          propertyFilter.floor_lower.value = parseInt(propertyFilter.floor_upper.max) - 1;
        }
      }
      propertyFilter.update_floor_values(propertyFilter.floor_lower.value, propertyFilter.floor_upper.value);

      // Apply filter
      propertyFilter.apply_filter("floor");
    });
  }

  static reset_floor_values() {
    let minVal = 99;
    let maxVal = 0;
    let inputEls = document.querySelectorAll("tr[data-floor]");
    inputEls.forEach((item) => {
      if (!item.classList.contains("hidden")) {
        if (item.dataset.floor < minVal) minVal = Math.floor(item.dataset.floor);
        if (item.dataset.floor > maxVal) maxVal = Math.ceil(item.dataset.floor);
      }
    });
    propertyFilter.floor_lower.min = minVal;
    propertyFilter.floor_upper.min = minVal;
    propertyFilter.floor_upper.max = maxVal;
    propertyFilter.floor_lower.max = maxVal;
    propertyFilter.floor_lower.value = minVal;
    propertyFilter.floor_upper.value = maxVal;
    propertyFilter.floor_low.innerHTML = minVal;
    propertyFilter.floor_high.innerHTML = maxVal;
    propertyFilter.update_floor_values(minVal, maxVal);
  }

  static update_floor_values(current_low, current_high) {
    propertyFilter.floor_current_high.innerHTML = current_high;
    propertyFilter.floor_current_low.innerHTML = current_low;
  }

  static apply_filter(type) {
    let properti_items = document.querySelectorAll("tr[data-slug]");
    properti_items.forEach((item) => {
      let hidden = false;
      switch (type) {
        case "sqm":
          if (item.dataset.usable_area > propertyFilter.sqm_upper.value || item.dataset.usable_area < propertyFilter.sqm_lower.value) hidden = true;
          break;
        case "price":
          if (item.dataset.price > propertyFilter.price_upper.value * 10 || item.dataset.price < propertyFilter.price_lower.value * 10) hidden = true;
          break;
        case "rooms":
          if (item.dataset.rooms > propertyFilter.rooms_upper.value || item.dataset.rooms < propertyFilter.rooms_lower.value) hidden = true;
          break;
        case "floor":
          if (item.dataset.floor > propertyFilter.floor_upper.value || item.dataset.floor < propertyFilter.floor_lower.value) hidden = true;
          break;
        default:
          console.log("type not specified");
      }

      let items = document.querySelectorAll('[data-slug="' + item.dataset.slug + '"]');
      items.forEach((sub_item) => {
        if (hidden) {
          sub_item.classList.add("hidden");
        } else {
          sub_item.classList.remove("hidden");
        }
      });
    });

    switch (type) {
      case "sqm":
        propertyFilter.reset_price_values();
        propertyFilter.reset_rooms_values();
        propertyFilter.reset_floor_values();
        break;
      case "price":
        propertyFilter.reset_sqm_values();
        propertyFilter.reset_rooms_values();
        propertyFilter.reset_floor_values();
        break;
      case "rooms":
        propertyFilter.reset_sqm_values();
        propertyFilter.reset_price_values();
        propertyFilter.reset_floor_values();
        break;
      case "floor":
        propertyFilter.reset_sqm_values();
        propertyFilter.reset_price_values();
        propertyFilter.reset_rooms_values();
        break;
      default:
        console.log("type not specified");
    }

    propertyExplorer.update_floor_headings();
  }
}

export default propertyFilter;
