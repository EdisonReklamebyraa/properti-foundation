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

      fetch("https://api.mapbox.com/geocoding/v5/mapbox.places/" + encodeURIComponent(address) + ".json?limit=1&access_token=pk.eyJ1IjoicjhlZGdlIiwiYSI6ImNsOWoydXFscDBkMHUzb3Q1Y2UzcmJxODQifQ.po1JQCpZYtVJfaHfXFxluw")
        .then((response) => response.json())
        .then((data) => {
          let addressGeo = data.features[0].center;

          mapboxgl.accessToken = "pk.eyJ1IjoicjhlZGdlIiwiYSI6ImNsOWoydXFscDBkMHUzb3Q1Y2UzcmJxODQifQ.po1JQCpZYtVJfaHfXFxluw";
          const map = new mapboxgl.Map({
            container: container,
            style: "mapbox://styles/r8edge/closjlp8n00py01pm3wsuhuyv",
            center: addressGeo,
            zoom: 14,
            projection: "globe",
          });
          const marker = new mapboxgl.Marker({ color: "#eb4335" }).setLngLat(addressGeo).addTo(map);
          const nav = new mapboxgl.NavigationControl({ showCompass: false });
          map.addControl(nav, "top-right");
          map.on("wheel", (e) => {
            e.preventDefault();
          });
        });
    });
  }
}

export default mapBlock;
