class mapBlock {
  constructor() {
    this.mapEls = document.querySelectorAll(".map");
    if (this.mapEls.length != 0) {
      this.init();
    }
  }

  init() {
    this.mapEls.forEach((mapEl) => {
      let address = mapEl.dataset.address;
      let container = mapEl.id;
      let zoom = parseFloat(mapEl.dataset.mapZoom) || 14;

      const coordMatch = address.match(/^\s*(-?\d+\.?\d*)\s*,\s*(-?\d+\.?\d*)\s*$/);
      if (coordMatch) {
        const center = [parseFloat(coordMatch[2]), parseFloat(coordMatch[1])];
        this.initMap(container, center, zoom);
      } else {
        fetch("https://api.mapbox.com/geocoding/v5/mapbox.places/" + encodeURIComponent(address) + ".json?limit=1&access_token=pk.eyJ1IjoicjhlZGdlIiwiYSI6ImNsOWoydXFscDBkMHUzb3Q1Y2UzcmJxODQifQ.po1JQCpZYtVJfaHfXFxluw")
          .then((response) => response.json())
          .then((data) => {
            this.initMap(container, data.features[0].center, zoom);
          });
      }
    });
  }

  initMap(container, center, zoom = 14) {
    mapboxgl.accessToken = "pk.eyJ1IjoicjhlZGdlIiwiYSI6ImNsOWoydXFscDBkMHUzb3Q1Y2UzcmJxODQifQ.po1JQCpZYtVJfaHfXFxluw";
    const map = new mapboxgl.Map({
      container: container,
      style: "mapbox://styles/r8edge/closjlp8n00py01pm3wsuhuyv",
      center: center,
      zoom: zoom,
      projection: "globe",
    });
    new mapboxgl.Marker({ color: "#eb4335" }).setLngLat(center).addTo(map);
    map.addControl(new mapboxgl.NavigationControl({ showCompass: false }), "top-right");
    map.on("wheel", (e) => {
      e.preventDefault();
    });
  }
}

export default mapBlock;
