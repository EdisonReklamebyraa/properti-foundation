class EnhancedMap {
  constructor() {
    this.mapContainer = document.querySelectorAll(".enhancedMap");
    this.apiKey = "pk.eyJ1IjoicjhlZGdlIiwiYSI6ImNsOWoydXFscDBkMHUzb3Q1Y2UzcmJxODQifQ.po1JQCpZYtVJfaHfXFxluw";

    this.mapContainer.forEach((container) => {
      let map = this.init(container);
      let coordinates = new mapboxgl.LngLatBounds();
      this.addMarker(container, map, coordinates);
      this.toggleAddress(container, map, coordinates);
      this.toggleMarkers(container, map, coordinates);
      this.setActiveBackground();
      map.on("load", () => {
        map.resize();
      });
    });
  }

  init(container) {
    mapboxgl.accessToken = this.apiKey;
    let mapContainer = container.querySelector(".enhancedMap__map #map");
    let initMap = new mapboxgl.Map({
      container: mapContainer, // container ID
      style: "mapbox://styles/r8edge/closjlp8n00py01pm3wsuhuyv", // style URL
      center: [9.6267803, 59.1365904],
      zoom: 5,
    });
    initMap.scrollZoom.disable();
    initMap.addControl(new mapboxgl.NavigationControl());
    return initMap;
  }

  async addMarker(container, map, coordinates) {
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
        markerEl.className = "marker";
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
    this.defaultMap(map, coordinates);
  }

  setActiveBackground() {
    document.querySelectorAll(".enhancedMap__address").forEach((item) => {
      item.addEventListener("click", () => {
        document.querySelectorAll(".enhancedMap__address.is-active").forEach((el) => el.classList.remove("is-active"));

        item.classList.add("is-active");
      });
    });
  }

  toggleAddress(container, map, coordinates) {
    let prevEl = null;
    let elements = container.querySelectorAll(".enhancedMap__address");
    for (const element of elements) {
      element.addEventListener("click", async () => {
        if (container.querySelector('[active="true"]')) {
          container.querySelector('[active="true"]').removeAttribute("active");
        }
        if (element.getAttribute("active")) {
          element.removeAttribute("active");
        }
        if (prevEl && element == prevEl) {
          this.revealFacts("empty", container);
          this.defaultMap(map, coordinates);
          prevEl = null;
          return;
        }

        if (this.checkString(element.dataset.address)) {
          this.flyToAddress(await this.geoCode(element.dataset.address), element, map);
        } else {
          let address = element.dataset.address.replace('"', "").split(",");
          let coordinate = [parseFloat(address[1]), parseFloat(address[0])];
          this.flyToAddress(coordinate, element, map);
        }
        if (!element.dataset.main_project) {
          let markers = container.querySelectorAll(".mapboxgl-canvas-container .marker");
          markers.forEach((marker) => {
            if (element.dataset.id == marker.id) {
              this.revealFacts(marker, container);
            }
          });
        }
        element.setAttribute("active", true);
        prevEl = element;
      });
    }
  }

  toggleMarkers(container, map, coordinates) {
    let mapEl = container.querySelector(".enhancedMap__map #map");
    let prevEl;
    mapEl.addEventListener("click", async (ev) => {
      if (ev.target.classList.contains("marker")) {
        let addressElements = container.querySelectorAll(".enhancedMap__address");
        addressElements.forEach((el) => {
          if (el.dataset.id == ev.target.id) {
            el.setAttribute("active", true);
          } else {
            el.removeAttribute("active");
          }
        });

        if ((prevEl && prevEl == ev.target) || (container.querySelector(".marker") && container.querySelector(".marker.active") == ev.target)) {
          if (container.querySelector(".enhancedMap__address[active='true']") || container.querySelector(".enhancedMap__address--active")) {
            container.querySelector(".enhancedMap__address[active='true']").removeAttribute("active");
            container.querySelector(".enhancedMap__address--active").classList.remove("enhancedMap__address--active");
          }
          if (container.querySelector(".marker") || container.querySelector(".marker.active")) {
            container.querySelector(".marker.active").classList.remove("active");
          }
          this.revealFacts("empty", container, map);
          this.defaultMap(map, coordinates);
          prevEl = null;
          return;
        } else {
          if (this.checkString(ev.target.dataset.marker_address)) {
            this.flyToAddress(await this.geoCode(ev.target.dataset.marker_address), ev.target, map);
          } else {
            let address = ev.target.dataset.marker_address.replace('"', "").split(",");
            let coordinate = [parseFloat(address[1]), parseFloat(address[0])];
            this.flyToAddress(coordinate, ev.target, map);
          }
        }

        this.revealFacts(ev.target, container);

        prevEl = ev.target;
      }
    });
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

  defaultMap(map, coordinates) {
    document.querySelectorAll(".marker").forEach((mark) => {
      mark.classList.remove("active");
    });
    map.fitBounds(coordinates, {
      padding: 50,
      linear: false,
      speed: 2,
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
