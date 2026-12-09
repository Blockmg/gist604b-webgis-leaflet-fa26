// map.js
// Vermont green space web map: parks (polygons), rivers (lines) and schools (points)
// Data: OpenStreetMap (Geofabrik), exported from my A5 PostGIS database as GeoJSON (EPSG:4326)
// AI assistance: Claude helped draft this script; I tested it in the browser and checked each layer.

// ============================================
// Step 1: Initialize the map
// ============================================

// Center on Vermont: setView([lat, lon], zoom)
const map = L.map('map').setView([44.0, -72.7], 8);


// ============================================
// Step 2: Add a basemap
// ============================================

L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
  maxZoom: 19,
  attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
}).addTo(map);


// ============================================
// Step 3: Add/customize controls
// ============================================

// Move zoom buttons to the top right
map.zoomControl.setPosition('topright');

// Scale bar in both metric and imperial units
L.control.scale({ metric: true, imperial: true }).addTo(map);


// ============================================
// Step 4: Create layer groups
// ============================================

// The GeoJSON files load asynchronously, so they can finish in any order.
// Custom panes with fixed z-index values guarantee the drawing order:
// parks on the bottom, rivers in the middle, schools on top so they stay clickable.
map.createPane('polygonPane').style.zIndex = 410; // bottom
map.createPane('linePane').style.zIndex = 420;    // middle
map.createPane('pointPane').style.zIndex = 430;   // top

const polygonLayer = L.layerGroup().addTo(map);
const lineLayer = L.layerGroup().addTo(map);
const pointLayer = L.layerGroup().addTo(map);

// Layer control to toggle each dataset on and off
L.control.layers(null, {
  'Schools': pointLayer,
  'Rivers': lineLayer,
  'Parks': polygonLayer
}, { collapsed: false }).addTo(map);


// ============================================
// Step 5: Load polygon data (Parks)
// ============================================

fetch('data/vermont_parks.geojson')
  .then(res => res.json())
  .then(data => {
    L.geoJSON(data, {
      pane: 'polygonPane',

      // Style parks as semi-transparent green polygons
      style: {
        color: '#2f4a2f',
        weight: 1,
        fillColor: '#5a9a4a',
        fillOpacity: 0.5
      },

      // Popup with park name and area
      onEachFeature: function (feature, layer) {
        const p = feature.properties;
        layer.bindPopup(`<strong>${p.name}</strong><br>Park area: ${p.area_ha} ha`);
      }

    }).addTo(polygonLayer);
  })
  .catch(err => console.error('Error loading parks:', err));

  // ============================================
// Step 6: Load line data (Rivers)
// ============================================

fetch('data/vermont_rivers.geojson')
  .then(res => res.json())
  .then(data => {
    L.geoJSON(data, {
      pane: 'linePane',

      // Style rivers as blue lines
      style: {
        color: '#3a7ca5',
        weight: 2,
        opacity: 0.8
      },

      // Popup with river name and segment length
      onEachFeature: function (feature, layer) {
        const p = feature.properties;
        layer.bindPopup(`<strong>${p.name}</strong><br>Segment length: ${p.length_km} km`);
      }

    }).addTo(lineLayer);
  })
  .catch(err => console.error('Error loading rivers:', err));


// ============================================
// Step 7: Load point data (Schools)
// ============================================

fetch('data/vermont_schools.geojson')
  .then(res => res.json())
  .then(data => {
    L.geoJSON(data, {

      // Circle markers colored by whether the school is within 400 m of a park
      pointToLayer: function (feature, latlng) {
        const nearPark = feature.properties.near_park;
        return L.circleMarker(latlng, {
          pane: 'pointPane',
          radius: 6,
          fillColor: nearPark ? '#2f4a2f' : '#c8873a',
          color: '#ffffff',
          weight: 1,
          fillOpacity: 0.9
        });
      },

      // Popup using feature attributes
      onEachFeature: function (feature, layer) {
        const p = feature.properties;
        const access = p.near_park ? 'Within 400 m of a park' : 'More than 400 m from a park';
        layer.bindPopup(`<strong>${p.name}</strong><br>${access}`);
      }

    }).addTo(pointLayer);
  })
  .catch(err => console.error('Error loading schools:', err));


// ============================================
// Step 8: Add a legend
// ============================================

const legend = L.control({ position: 'bottomleft' });

legend.onAdd = function () {
  const div = L.DomUtil.create('div', 'legend');
  div.innerHTML = `
    <h4>Legend</h4>
    <span class="legend-swatch circle" style="background:#2f4a2f"></span>School within 400 m of a park<br>
    <span class="legend-swatch circle" style="background:#c8873a"></span>School farther from a park<br>
    <span class="legend-swatch line" style="background:#3a7ca5"></span>River<br>
    <span class="legend-swatch" style="background:#5a9a4a; opacity:0.6; border:1px solid #2f4a2f"></span>Park
  `;
  return div;
};

legend.addTo(map);