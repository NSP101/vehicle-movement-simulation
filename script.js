// Initialize the map
const map = L.map('map').setView([17.385044, 78.486671], 15);

L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
  attribution: '© OpenStreetMap contributors'
}).addTo(map);

// Vehicle icon
const vehicleIcon = L.icon({
  iconUrl: 'https://cdn-icons-png.flaticon.com/512/743/743922.png',
  iconSize: [40, 40],
  iconAnchor: [20, 20]
});

// Variables
let fullRoute = [];
let route = [];
let marker;
let polyline;
let index = 0;
let isPlaying = false;
let animationTimeout;

// Load dummy route
fetch('dummy-route.json')
  .then(res => res.json())
  .then(data => {
    fullRoute = data;
    applyFilter('all');
    setupControls();
  });

// Haversine distance
function haversine(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) ** 2 +
            Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

// Bearing for rotation
function computeBearing(lat1, lon1, lat2, lon2) {
  const y = Math.sin((lon2 - lon1) * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180);
  const x = Math.cos(lat1 * Math.PI / 180) * Math.sin(lat2 * Math.PI / 180) -
            Math.sin(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.cos((lon2 - lon1) * Math.PI / 180);
  return (Math.atan2(y, x) * 180 / Math.PI + 360) % 360;
}

// Apply filter
function applyFilter(type) {
  const now = new Date();
  route = fullRoute.filter(p => {
    const d = new Date(p.timestamp);
    const diffDays = (now - d) / (1000 * 60 * 60 * 24);
    switch(type) {
      case 'today': return diffDays < 1;
      case 'yesterday': return diffDays >= 1 && diffDays < 2;
      case 'lastweek': return diffDays < 7;
      case 'thismonth': return d.getMonth() === now.getMonth();
      case 'prevmonth':
        const prev = new Date(); prev.setMonth(now.getMonth()-1);
        return d.getMonth() === prev.getMonth();
      default: return true;
    }
  });

  resetAnimation();
}

// Reset animation
function resetAnimation() {
  clearTimeout(animationTimeout);
  isPlaying = false;
  index = 0;
  if(polyline) polyline.remove();
  if(marker) marker.remove();

  if(route.length > 0) {
    const start = route[0];
    marker = L.marker([start.latitude, start.longitude], {icon: vehicleIcon, rotationAngle: 0}).addTo(map);
    polyline = L.polyline([[start.latitude, start.longitude]], {color: 'blue'}).addTo(map);
    map.setView([start.latitude, start.longitude], 15);
    updateInfo(start, 0);
  }
}

// Animate vehicle
function animate() {
  if(!isPlaying || index >= route.length - 1) return;

  const start = route[index];
  const end = route[index+1];
  const distanceKm = haversine(start.latitude, start.longitude, end.latitude, end.longitude);
  const t1 = new Date(start.timestamp).getTime();
  const t2 = new Date(end.timestamp).getTime();
  const timeDiffHours = (t2 - t1) / (1000*60*60);
  const speedKmh = timeDiffHours > 0 ? distanceKm / timeDiffHours : 0;

  const steps = 100;
  let stepCount = 0;
  const latStep = (end.latitude - start.latitude)/steps;
  const lngStep = (end.longitude - start.longitude)/steps;
  const rotation = computeBearing(start.latitude, start.longitude, end.latitude, end.longitude);

  function step() {
    if(!isPlaying) return;
    const newLat = start.latitude + latStep*stepCount;
    const newLng = start.longitude + lngStep*stepCount;
    marker.setLatLng([newLat, newLng]);
    marker.options.rotationAngle = rotation;
    polyline.addLatLng([newLat, newLng]);
    map.panTo([newLat, newLng], {animate:true});
    updateInfo(end, speedKmh);

    stepCount++;
    if(stepCount <= steps) {
      animationTimeout = setTimeout(step, 50);
    } else {
      index++;
      animate();
    }
  }
  step();
}

// Update info panel
function updateInfo(point, speed) {
  const info = document.getElementById('info');
  info.textContent = `Coords: ${point.latitude.toFixed(5)}, ${point.longitude.toFixed(5)} | Speed: ${speed.toFixed(2)} km/h | Battery: ${point.battery}% | Time: ${new Date(point.timestamp).toLocaleTimeString()}`;
}

// Controls
function setupControls() {
  document.getElementById('playBtn').addEventListener('click', () => {
    if(!isPlaying) { isPlaying = true; animate(); }
  });

  document.getElementById('pauseBtn').addEventListener('click', () => {
    isPlaying = false;
    clearTimeout(animationTimeout);
  });

  document.getElementById('filterSelect').addEventListener('change', e => {
    applyFilter(e.target.value);
  });
}
