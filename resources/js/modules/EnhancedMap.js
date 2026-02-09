class EnhancedMap {
  constructor() {
    this.mapContainer = document.querySelectorAll(".enhancedMap");
    this.apiKey = "pk.eyJ1IjoicjhlZGdlIiwiYSI6ImNsOWoydXFscDBkMHUzb3Q1Y2UzcmJxODQifQ.po1JQCpZYtVJfaHfXFxluw";

    this.mapContainer.forEach((container) => {
      let mapZoom = parseInt(container.dataset.mapZoom) || 5;
      let map = this.init(container);
      let coordinates = new mapboxgl.LngLatBounds();
      this.addMarker(container, map, coordinates, mapZoom);
      this.toggleAddress(container, map, coordinates, mapZoom);
      this.toggleMarkers(container, map, coordinates, mapZoom);
      this.setupZoomToggle(container, map);
      // this.setActiveBackground();
      map.on("load", () => {
        map.resize();
      });
    });
  }

  init(container) {
    mapboxgl.accessToken = this.apiKey;
    let mapContainer = container.querySelector(".enhancedMap__map #map");
    let initMap = new mapboxgl.Map({
      container: mapContainer,
      style: "mapbox://styles/r8edge/closjlp8n00py01pm3wsuhuyv",
      center: [9.6267803, 59.1365904],
      zoom: 5,
    });
    // Start with zoom disabled to prevent accidental zooming while scrolling
    initMap.scrollZoom.disable();
    initMap.touchZoomRotate.disable();
    initMap.addControl(new mapboxgl.NavigationControl());
    return initMap;
  }

  async addMarker(container, map, coordinates, mapZoom) {
    let addresses = container.querySelectorAll(".enhancedMap__address");
    let marker;
    for (const addressEl of addresses) {
      if (this.checkString(addressEl.dataset.address)) {
        const address = await this.geoCode(addressEl.dataset.address);
        const markerEl = document.createElement("button");
        if (addressEl.classList.contains("enhancedMap__address--is-main")) {
          markerEl.innerHTML = addressEl.querySelector(".enhancedMap__address--house-icon").innerHTML;
        } else {
          markerEl.innerHTML = addressEl.querySelector(".enhancedMap__active-status").innerHTML;
        }
        markerEl.setAttribute("data-marker_address", addressEl.dataset.address);
        markerEl.className = "marker cursor-pointer";
        markerEl.id = addressEl.dataset.id;
        marker = new mapboxgl.Marker(markerEl).setLngLat(address).addTo(map);
        coordinates.extend(address);
      } else {
        let address = addressEl.dataset.address.replace('"', "").split(",");
        const markerEl = document.createElement("button");
        markerEl.innerHTML = addressEl.querySelector(".enhancedMap__active-status").innerHTML;
        markerEl.setAttribute("data-marker_address", address);
        markerEl.className = "marker";
        markerEl.id = addressEl.dataset.id;
        marker = new mapboxgl.Marker(markerEl).setLngLat([parseFloat(address[1]), parseFloat(address[0])]).addTo(map);
        coordinates.extend([parseFloat(address[1]), parseFloat(address[0])]);
      }
    }

    // Check if there's a default starting point
    const defaultStart = container.querySelector('.enhancedMap__address[data-default-start="true"]');
    if (defaultStart) {
      // Fly to the default starting point
      if (this.checkString(defaultStart.dataset.address)) {
        this.geoCode(defaultStart.dataset.address).then(coords => {
          this.flyToAddress(coords, defaultStart, map);
        });
      } else {
        let address = defaultStart.dataset.address.replace('"', '').split(',');
        let coordinate = [parseFloat(address[1]), parseFloat(address[0])];
        this.flyToAddress(coordinate, defaultStart, map);
      }
    } else {
      // Default behavior: fit all bounds with configured zoom
      this.defaultMap(map, coordinates, mapZoom);
    }
  }

  // setActiveBackground() {
  //   document.querySelectorAll(".enhancedMap__address").forEach((item) => {
  //     item.addEventListener("click", () => {
  //       document.querySelectorAll(".enhancedMap__address.is-active").forEach((el) => el.classList.remove("is-active"));

  //       item.classList.add("is-active");
  //     });
  //   });
  // }

  toggleAddress(container, map, coordinates, mapZoom) {
    const elements = container.querySelectorAll(".enhancedMap__address");

    elements.forEach((element) => {
      element.addEventListener("click", async () => {
        const isAlreadyActive = element.getAttribute("active") === "true";

        // If this one is already active → toggle OFF
        if (isAlreadyActive) {
          element.removeAttribute("active");
          element.classList.remove("is-active");
          this.animateDetailsSection(element, false);
          this.revealFacts("empty", container);
          this.defaultMap(map, coordinates, mapZoom);
          return;
        }

        // Otherwise: deactivate all, then activate this one
        elements.forEach((el) => {
          el.removeAttribute("active");
          el.classList.remove("is-active");
          this.animateDetailsSection(el, false);
        });

        element.setAttribute("active", "true");
        element.classList.add("is-active");
        this.animateDetailsSection(element, true);

        // Fly to the address
        if (this.checkString(element.dataset.address)) {
          this.flyToAddress(await this.geoCode(element.dataset.address), element, map);
        } else {
          let address = element.dataset.address.replace('"', "").split(",");
          let coordinate = [parseFloat(address[1]), parseFloat(address[0])];
          this.flyToAddress(coordinate, element, map);
        }

        // Reveal facts + sync with marker (if not main project)
        if (!element.dataset.main_project) {
          let markers = container.querySelectorAll(".mapboxgl-canvas-container .marker");
          markers.forEach((marker) => {
            if (element.dataset.id == marker.id) {
              this.revealFacts(marker, container);
            }
          });
        }

        this.revealFacts(element, container);
      });
    });
  }

  toggleMarkers(container, map, coordinates, mapZoom) {
    const mapEl = container.querySelector(".enhancedMap__map #map");

    mapEl.addEventListener("click", async (ev) => {
      // Find the nearest .marker ancestor (button) even if you clicked the inner SVG/icon
      const marker = ev.target.closest(".marker");
      if (!marker) return;

      const markers = container.querySelectorAll(".marker");
      const addressElements = container.querySelectorAll(".enhancedMap__address");
      const isAlreadyActive = marker.classList.contains("active");

      // If marker already active → toggle OFF
      if (isAlreadyActive) {
        markers.forEach((m) => m.classList.remove("active"));
        addressElements.forEach((el) => {
          el.removeAttribute("active");
          el.classList.remove("is-active");
          this.animateDetailsSection(el, false);
        });
        this.revealFacts("empty", container);
        this.defaultMap(map, coordinates, mapZoom);
        return;
      }

      // Otherwise: deactivate everything
      markers.forEach((m) => m.classList.remove("active"));
      addressElements.forEach((el) => {
        el.removeAttribute("active");
        el.classList.remove("is-active");
        this.animateDetailsSection(el, false);
      });

      // Activate this marker
      marker.classList.add("active");

      // Set corresponding address active
      addressElements.forEach((el) => {
        if (el.dataset.id == marker.id) {
          el.setAttribute("active", "true");
          el.classList.add("is-active");
          this.animateDetailsSection(el, true);
        }
      });

      // Fly to marker position
      if (this.checkString(marker.dataset.marker_address)) {
        this.flyToAddress(await this.geoCode(marker.dataset.marker_address), marker, map);
      } else {
        let address = marker.dataset.marker_address.replace('"', "").split(",");
        let coordinate = [parseFloat(address[1]), parseFloat(address[0])];
        this.flyToAddress(coordinate, marker, map);
      }

      // Show facts / popup
      this.revealFacts(marker, container);
    });
  }

  setupZoomToggle(container, map) {
    const toggleButton = container.querySelector('.enhancedMap__zoom-toggle');
    if (!toggleButton) return;

    toggleButton.addEventListener('click', () => {
      const isEnabled = toggleButton.dataset.zoomEnabled === 'true';
      const toggleText = toggleButton.querySelector('.zoom-toggle-text');

      if (isEnabled) {
        // Disable zoom
        map.scrollZoom.disable();
        map.touchZoomRotate.disable();
        toggleButton.dataset.zoomEnabled = 'false';
        toggleText.textContent = 'Enable Zoom';
        toggleButton.classList.remove('bg-blue-500', 'hover:bg-blue-600', 'text-white');
        toggleButton.classList.add('bg-white', 'hover:bg-gray-100', 'text-gray-800');
      } else {
        // Enable zoom
        map.scrollZoom.setWheelZoomRate(1/200);
        map.scrollZoom.enable();
        map.touchZoomRotate.enable();
        toggleButton.dataset.zoomEnabled = 'true';
        toggleText.textContent = 'Disable Zoom';
        toggleButton.classList.remove('bg-white', 'hover:bg-gray-100', 'text-gray-800');
        toggleButton.classList.add('bg-blue-500', 'hover:bg-blue-600', 'text-white');
      }
    });
  }

  animateDetailsSection(element, show) {
    // Find the details section (the one with Google Maps link)
    const detailsSection = element.querySelector(".flex.gap-4.enhancedMap__status-icon.enhancedMap__status-icon--active");

    if (!detailsSection) return;

    if (show) {
      // Set initial state for animation
      detailsSection.style.maxHeight = "0px";
      detailsSection.style.opacity = "0";
      detailsSection.style.overflow = "hidden";
      detailsSection.style.transition = "max-height 0.4s ease-out, opacity 0.3s ease-out, margin-top 0.3s ease-out";

      // Force reflow
      detailsSection.offsetHeight;

      // Animate to visible state
      requestAnimationFrame(() => {
        detailsSection.style.maxHeight = "100px"; // Adjust based on your content height
        detailsSection.style.opacity = "1";
        detailsSection.style.marginTop = "0";
      });
    } else {
      // Animate to hidden state
      detailsSection.style.transition = "max-height 0.3s ease-in, opacity 0.2s ease-in, margin-top 0.2s ease-in";
      detailsSection.style.maxHeight = "0px";
      detailsSection.style.opacity = "0";
      detailsSection.style.marginTop = "-0.5rem";
    }
  }

  checkString(string) {
    let stringArr = string.split(",");
    let isStringAddress = false;
    stringArr.forEach((arr) => {
      if (isNaN(arr)) {
        isStringAddress = true;
      }
    });
    return isStringAddress;
  }

  revealFacts(element, container) {
    container.querySelectorAll("[data-id]").forEach((item) => {
      if (element == "empty") {
        item.classList.remove("enhancedMap__address--active");
      } else if (item.dataset.id == element.dataset.id) {
        item.classList.add("enhancedMap__address--active");
      } else if (item.dataset.id == element.id) {
        item.classList.add("enhancedMap__address--active");
      } else {
        item.classList.remove("enhancedMap__address--active");
      }
    });
    let popupsContainer = container.querySelectorAll(".enhancedMap__popup");
    popupsContainer.forEach((popup) => {
      if (popup.dataset.popup_id != element.id && popup.classList.contains("enhancedMap__popup--active")) {
        popup.classList.remove("enhancedMap__popup--active");
      }
    });
    if (element != "empty") {
      let popup = container.querySelector(`[data-popup_id="${element.id}"]`);
      popup.classList.add("popup-active");

      // popup.style.transform = `translate(${this.getPosition(element).translateX - 220 }px ,${this.getPosition(element).translateY + 30 }px)`;

      if (!popup.classList.contains("enhancedMap__popup--active")) {
        popup.classList.add("enhancedMap__popup--active");
      } else {
        popup.classList.remove("enhancedMap__popup--active");
      }
    }
  }

  async geoCode(address) {
    if (this.checkString(address)) {
      const request = await fetch("https://api.mapbox.com/geocoding/v5/mapbox.places/" + encodeURIComponent(address) + ".json?access_token=" + this.apiKey);
      const response = await request.json();
      const result = response.features[0].center;
      return result;
    } else {
      return address;
    }
  }

  defaultMap(map, coordinates, mapZoom) {
    document.querySelectorAll(".marker").forEach((mark) => {
      mark.classList.remove("active");
    });
    map.fitBounds(coordinates, {
      padding: 50,
      linear: false,
      speed: 2,
      maxZoom: mapZoom,
    });
  }

  flyToAddress(coordinates, element, map) {
    map.flyTo({
      center: coordinates,
      zoom: 15,
      speed: 2,
    });
    document.querySelectorAll(".marker").forEach((mark) => {
      mark.classList.remove("active");
    });
    if (element.id) {
      document.querySelector(`#${element.id}`).classList.add("active");
    } else if (element.dataset.id) {
      document.querySelector(`#${element.dataset.id}`).classList.add("active");
    }
  }

  getPosition(element) {
    const style = window.getComputedStyle(element);
    const matrix = new DOMMatrixReadOnly(style.transform);
    return {
      translateX: matrix.m41,
      translateY: matrix.m42,
    };
  }
}

export default EnhancedMap;
