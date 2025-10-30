document.addEventListener('DOMContentLoaded', function () { 
  const navHome = document.getElementById('nav-home');
  const navMaps = document.getElementById('nav-maps');
  const allNavItems = document.querySelectorAll('.nav-item');
  
  const homeContent = document.getElementById('home-content');
  const mapContent = document.getElementById('map-content');
 
  const ctaButton = document.querySelector('.cta-button');
  
  const navInfo = document.getElementById('nav-info');    // tombol menu
  const infoContent = document.getElementById('info-content'); // konten halaman
  const nextInfoBtn = document.getElementById('next-info');
const prevInfoBtn = document.getElementById('prev-info');
const page1 = document.getElementById('info-page-1');
const page2 = document.getElementById('info-page-2');

if (nextInfoBtn && prevInfoBtn) {
  nextInfoBtn.addEventListener('click', () => {
    page1.classList.add('hidden');
    page2.classList.remove('hidden');
  });

  prevInfoBtn.addEventListener('click', () => {
    page2.classList.add('hidden');
    page1.classList.remove('hidden');
  });
}

  function showInfo() {
    homeContent.classList.add('hidden');
    mapContent.classList.add('hidden');
    infoContent.classList.remove('hidden'); // tampilkan halaman Informasi
    allNavItems.forEach(item => item.classList.remove('active'));
    navInfo.classList.add('active');
  }   

navInfo.addEventListener('click', showInfo);

  let map;
  let mapInitialized = false;
  let geojsonLayer;
  let allData = null;
  // Referensi ke elemen info panel
  const dasInfo = document.getElementById('DAS-info');
  const infoTitle = document.getElementById('info-title');
  const infoWS = document.getElementById('info-ws');
  const infoOrde = document.getElementById('info-orde');
  const infoKategori = document.getElementById('info-kategori');
  const infoLeng = document.getElementById('info-leng');
  const infoNamaDAS = document.getElementById('info-namadas');
  const typeFilterSelect = document.getElementById('type-filter-select');
  const dasFilterSelect = document.getElementById('das-filter-select');

  // Navigasi
  function showHome() {
    homeContent.classList.remove('hidden');
    mapContent.classList.add('hidden');
    allNavItems.forEach(item => item.classList.remove('active'));
    navHome.classList.add('active');
        // ---- Tambahan agar layer tidak muncul saat pertama kali ----
    typeFilterSelect.value = 'all';
    dasFilterSelect.value  = 'all';

    // Jika sudah ada layer hasil filter sebelumnya, hapus
    if (geojsonLayer) {
      map.removeLayer(geojsonLayer);
    }
    // ------------------------------------------------------------

  }

  function showMaps() {
    homeContent.classList.add('hidden');
    mapContent.classList.remove('hidden');
    allNavItems.forEach(item => item.classList.remove('active'));
    navMaps.classList.add('active');

    if (!mapInitialized) {
      initializeMap();

const toggleBtn = document.getElementById('toggle-routing');
const routingBox = document.getElementById('routing-box');


toggleBtn.addEventListener('click', () => {
  routingBox.classList.toggle('hidden');
});

let routingControl;
let startLatLng = null;
let endLatLng = null;

// Klik peta untuk isi input otomatis
map.on('click', function(e) {
  if (!startLatLng) {
    startLatLng = e.latlng;
    document.getElementById('start-input').value = `${e.latlng.lat.toFixed(5)}, ${e.latlng.lng.toFixed(5)}`;
  } else if (!endLatLng) {
    endLatLng = e.latlng;
    document.getElementById('end-input').value = `${e.latlng.lat.toFixed(5)}, ${e.latlng.lng.toFixed(5)}`;
  }
});

// Tombol tampilkan rute
document.getElementById('route-btn').addEventListener('click', function() {
  if (routingControl) {
    map.removeControl(routingControl);
  }

  const startVal = document.getElementById('start-input').value.split(',');
  const endVal = document.getElementById('end-input').value.split(',');
  const mode = document.getElementById('mode-select').value;

  if (startVal.length < 2 || endVal.length < 2) {
    alert("Isi lokasi awal dan tujuan!");
    return;
  }

  const start = L.latLng(parseFloat(startVal[0]), parseFloat(startVal[1]));
  const end = L.latLng(parseFloat(endVal[0]), parseFloat(endVal[1]));

  routingControl = L.Routing.control({
    waypoints: [start, end],
    routeWhileDragging: true,
    addWaypoints: false,
    show: true,
    router: L.Routing.osrmv1({
      serviceUrl: 'https://router.project-osrm.org/route/v1'
    }),
    createMarker: function(i, wp) {
    return L.marker(wp.latLng, { draggable: true });
  }
  }).addTo(map);

  startLatLng = null;
  endLatLng = null;
});

// Tombol hapus rute
document.getElementById('clear-btn').addEventListener('click', function() {
  if (routingControl) {
    map.removeControl(routingControl);
    routingControl = null;
  }
  document.getElementById('start-input').value = "";
  document.getElementById('end-input').value = "";
  startLatLng = null;
  endLatLng = null;
});

      mapInitialized = true;
    } else {
      setTimeout(() => map.invalidateSize(), 10);
    }
  }

  navHome.addEventListener('click', showHome);
  navMaps.addEventListener('click', showMaps);
  ctaButton.addEventListener('click', showMaps);

// === Inisialisasi Peta ===
function initializeMap() {
  // Buat peta dan set posisi awal
  map = L.map('map').setView([-7.78, 110.38], 11);

  // 🔹 Basemap default: Satelit
  const satellite = L.tileLayer(
    'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    { attribution: 'Tiles © Esri' }
  ).addTo(map); // ✅ tambahkan ke map → Satelit jadi default

  // 🔹 Basemap lain
  const osm = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap contributors'
  });

  const dark = L.tileLayer(
    'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',
    { attribution: '&copy; OpenStreetMap contributors &copy; CartoDB' }
  );

  const topo = L.tileLayer('https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png', {
    attribution:
      'Map data © OpenStreetMap contributors, SRTM | Map style © OpenTopoMap'
  });

  // 🔹 Kontrol untuk pilih layer
  const baseMaps = {
    "Default": osm,
    "Satelit": satellite,
    "Mode Gelap": dark,
    "Topografi": topo
  };

  L.control.layers(baseMaps).addTo(map);

  // === Tambah batas DAS (poligon) ===
  fetch('BATASDAS2.geojson')
    .then(res => res.json())
    .then(dasData => {
      let batasLayer = L.geoJSON(dasData, {
        style: {
          color: "#0078d7",
          weight: 2,
          fillColor: "#0078d7",
          fillOpacity: 0.2,
          pane: "overlayPane" // ✅ pastikan tampil di atas basemap
        },
        onEachFeature: function (feature, layer) {
          let props = feature.properties;
          if (props && props.NAMA_DAS) {
            layer.bindPopup(`<b>Wilayah DAS:</b> ${props.NAMA_DAS}`);
          }
        }
      }).addTo(map);

      // Zoom agar poligon terlihat
      map.fitBounds(batasLayer.getBounds());
    })
    .catch(err => console.error("Gagal load BATASDAS2.geojson:", err));

  // === Load data utama ===
  fetch('DASFIXSEMUA2.geojson')
    .then(res => res.json())
    .then(data => {
      allData = data;
      renderLayer(); // ✅ tampilkan layer sungai langsung
    })
    .catch(err => console.error("Gagal load DASFIXSEMUA2.geojson:", err));
}


// === Fungsi Helper ===

// cepat: konversi derajat -> meter (aproksimasi)
function degToMeters(deg) {
  const n = parseFloat(deg);
  return isNaN(n) ? 0 : n * 111111;
}

// akurat: hitung panjang geodesik (meter) dari geometri LineString / MultiLineString
function computeFeatureLengthMeters(feature) {
  if (!feature || !feature.geometry || !map) return 0;
  let len = 0;
  const geom = feature.geometry;

  if (geom.type === 'LineString') {
    const coords = geom.coordinates;
    for (let i = 1; i < coords.length; i++) {
      const a = L.latLng(coords[i - 1][1], coords[i - 1][0]);
      const b = L.latLng(coords[i][1], coords[i][0]);
      len += map.distance(a, b); // meter
    }
  } else if (geom.type === 'MultiLineString') {
    geom.coordinates.forEach(line => {
      for (let i = 1; i < line.length; i++) {
        const a = L.latLng(line[i - 1][1], line[i - 1][0]);
        const b = L.latLng(line[i][1], line[i][0]);
        len += map.distance(a, b);
      }
    });
  }
  return len;
}


// === Popup & klik fitur ===
function onEachFeature(feature, layer) {
  const props = feature.properties;
  const popupContent = `${props.Popupinfo}<br>`;
  layer.bindPopup(popupContent);

  layer.on('click', function () {
    infoTitle.textContent = "Informasi DAS";
    infoWS.textContent = props.WS || "-";
    infoOrde.textContent = props.Orde || "-";
    infoKategori.textContent = props.Popupinfo || "-";

    // hitung panjang geodesik
    let lenMeters = computeFeatureLengthMeters(feature);
    if (!lenMeters || lenMeters === 0) {
      lenMeters = (props && props.Shape_Leng) ? degToMeters(props.Shape_Leng) : 0;
    }
    infoLeng.textContent = lenMeters ? lenMeters.toFixed(2) + " m" : "-";

    infoNamaDAS.textContent = props.Kode || "-";
    dasInfo.classList.remove('hidden');
  });
}

// === Fungsi untuk memberi warna berdasarkan kategori ===
function styleByCategory(feature) {
  const kategori = (feature.properties.Popupinfo || "").toLowerCase();

  if (kategori.includes("sungai")) {
    return { color: "#00a8ff", weight: 2.5, opacity: 1 }; // biru muda
  } 
  else if (kategori.includes("drainase")) {
    return { color: "#e67e22", weight: 2.5, opacity: 1 }; // oranye
  } 
  else if (kategori.includes("irigasi")) {
    return { color: "#1e8449", weight: 2.5, opacity: 1 }; // hijau tua
  } 
  else {
    return { color: "#7f8c8d", weight: 2, opacity: 0.8 }; // abu-abu default
  }
}


// === Render layer berdasarkan filter ===
function renderLayer() {
  if (geojsonLayer) {
    map.removeLayer(geojsonLayer);
  }

  const kategoriFilter = (typeFilterSelect?.value || 'all').trim();
  const dasFilter      = (dasFilterSelect?.value   || 'all').trim();

  let totalLength = 0; // inisialisasi total panjang

  geojsonLayer = L.geoJSON(allData, {
    filter: function (feature) {
      const kategori = String(feature.properties.Popupinfo || '').trim();
      const das      = String(feature.properties.Kode      || '').trim();

      const kategoriOK = (kategoriFilter === 'all' || kategori === kategoriFilter);
      const dasOK      = (dasFilter       === 'all' || das      === dasFilter);

      const keep = kategoriOK && dasOK;

      if (keep) {
        // hitung panjang geodesik
        let lenMeters = computeFeatureLengthMeters(feature);
        if (!lenMeters || lenMeters === 0) {
          const propLen = feature.properties && feature.properties.Shape_Leng;
          if (propLen) lenMeters = degToMeters(propLen);
        }
        totalLength += lenMeters;
      }

      return keep;   // ✅ WAJIB: kembalikan true/false
    },
  style: styleByCategory,
  onEachFeature: onEachFeature
}).addTo(map);


  // tampilkan hasil di HTML
  const totalLengthEl = document.getElementById('total-length');
  if (totalLengthEl) {
    totalLengthEl.textContent = totalLength.toFixed(2);
  }

  if (geojsonLayer.getLayers().length) {
    map.fitBounds(geojsonLayer.getBounds());
  }
}


 typeFilterSelect.addEventListener('change', renderLayer);
 dasFilterSelect.addEventListener('change', renderLayer);

// === Tombol Reset Filter ===
const resetBtn = document.getElementById('reset-filter');
if (resetBtn) {
  resetBtn.addEventListener('click', () => {
    // kembalikan dropdown ke "all"
    typeFilterSelect.value = 'all';
    dasFilterSelect.value  = 'all';

    // sembunyikan info & set total panjang ke 0
    dasInfo.classList.add('hidden');
    const totalLengthEl = document.getElementById('total-length');
    if (totalLengthEl) totalLengthEl.textContent = '0';

    // hapus layer sungai dari peta
    if (geojsonLayer) {
      map.removeLayer(geojsonLayer);
      geojsonLayer = null;
    }

    // ❌ tidak memanggil renderLayer() agar peta tetap kosong
  });
}

})

const sidebar = document.getElementById('sidebar');
const toggleSidebar = document.getElementById('toggle-sidebar');

toggleSidebar.addEventListener('click', () => {
  sidebar.classList.toggle('collapsed');

  if (sidebar.classList.contains('collapsed')) {
    toggleSidebar.textContent = "⮞"; // panah ke kanan
  } else {
    toggleSidebar.textContent = "⮜"; // panah ke kiri
  }

  if (map) {
    setTimeout(() => map.invalidateSize(), 300);
  }
});




