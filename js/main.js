import * as THREE from '../vendor/three.module.js';
import { buildBuilding } from './building.js?v=8';
import { ROOMS, ROOM_SIZE, roomById, TOUR_ORDER, drawerHTML, bindDrawer } from './content.js?v=4';
import { WOODS, PATTERNS } from './textures.js?v=4';
import { PHOTOS } from './photos.js?v=8';

const config = window.siteConfig || {};
const $ = (s) => document.querySelector(s);
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const loaderBar = $('#loaderBar');
const loaderText = $('#loaderText');
function progress(pct, text) {
  loaderBar.style.width = pct + '%';
  if (text) loaderText.textContent = text;
}

/* ---------- Renderer / scene ---------- */
progress(18, 'Ridicăm pereții expoziției…');
const container = $('#scene');
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.45));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.shadowMap.autoUpdate = false; // static sun shadows: render once, keep 60fps
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;
renderer.outputColorSpace = THREE.SRGBColorSpace;
container.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0xf2d5a0);
scene.fog = new THREE.Fog(0xe8d3ae, 34, 78);

const camera = new THREE.PerspectiveCamera(68, window.innerWidth / window.innerHeight, 0.08, 140);
camera.rotation.order = 'YXZ';

scene.add(new THREE.HemisphereLight(0xfff2dc, 0x5d4030, 1.05));
scene.add(new THREE.AmbientLight(0xffe9c4, 0.32));
const sun = new THREE.DirectionalLight(0xffdfae, 2.5);
sun.position.set(22, 30, -28);
sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024);
sun.shadow.camera.left = -34; sun.shadow.camera.right = 34;
sun.shadow.camera.top = 34; sun.shadow.camera.bottom = -34;
sun.shadow.camera.near = 2; sun.shadow.camera.far = 90;
sun.shadow.bias = -0.0006;
scene.add(sun);
const fill = new THREE.DirectionalLight(0xfff6e0, 0.55);
fill.position.set(-18, 20, 24);
scene.add(fill);

progress(42, 'Montăm parchetul, cameră cu cameră…');
const buildStart = performance.now();
const photoImages = {};
await Promise.all(Object.entries(PHOTOS).map(([key, src]) => new Promise((resolve) => {
  const img = new Image();
  img.onload = () => { photoImages[key] = img; resolve(); };
  img.onerror = () => resolve();
  img.src = src;
})));
// Image-based lighting: a tiny virtual room gives realistic reflections
{
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x8a6a4a);
  const winMat = new THREE.MeshBasicMaterial({ color: 0xfff2dc });
  winMat.color.multiplyScalar(6);
  for (const [x, y, z, ry] of [[-6, 3, 0, Math.PI / 2], [6, 3, -2, -Math.PI / 2], [0, 3, -7, 0]]) {
    const win = new THREE.Mesh(new THREE.PlaneGeometry(5, 4), winMat);
    win.position.set(x, y, z); win.rotation.y = ry; envScene.add(win);
  }
  const floorGlow = new THREE.Mesh(new THREE.PlaneGeometry(14, 14),
    new THREE.MeshBasicMaterial({ color: 0x6b4a35 }));
  floorGlow.rotation.x = -Math.PI / 2; floorGlow.position.y = -2; envScene.add(floorGlow);
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(envScene, 0.06).texture;
  scene.environmentIntensity = 0.36;
  pmrem.dispose();
}
const building = buildBuilding(scene, photoImages);
console.info('[Casa Parchetului] building built in', Math.round(performance.now() - buildStart), 'ms');
progress(78, 'Aprindem candelabrele…');

/* ---------- Player state ---------- */
const player = {
  pos: new THREE.Vector3(0, 1.68, 4.9),
  yaw: 0,
  pitch: -0.04,
  roomId: 'hol',
  bobPhase: 0,
  wheelImpulse: 0
};
const keys = new Set();
let travel = null;
let tour = null;
const gallery = { wood: WOODS[0], pattern: PATTERNS[1] };

function roomAt(pos) {
  const gx = Math.max(-1, Math.min(1, Math.round(pos.x / ROOM_SIZE)));
  const gz = Math.max(-1, Math.min(1, Math.round(pos.z / ROOM_SIZE)));
  return ROOMS.find(r => r.gx === gx && r.gz === gz) || roomById.hol;
}
function forwardVec() {
  return new THREE.Vector3(-Math.sin(player.yaw), 0, -Math.cos(player.yaw));
}
function rightVec() {
  return new THREE.Vector3(Math.cos(player.yaw), 0, -Math.sin(player.yaw));
}

/* ---------- UI helpers ---------- */
let toastTimer = null;
function toast(text, ms = 3400) {
  const el = $('#toast');
  el.textContent = text;
  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.hidden = true; }, ms);
}
function updateRoomPanel(room) {
  $('#roomKicker').textContent = room.kicker;
  $('#roomTitle').textContent = room.name;
  $('#roomText').textContent = room.text;
  document.querySelectorAll('.plan-room').forEach(btn => {
    btn.classList.toggle('current', btn.dataset.room === room.id);
  });
}
function refreshVisibility(room) {
  const ids = [room.id, ...neighbors(room).map(r => r.id)];
  building.setVisibleRooms(ids);
}
function setRoom(room, announce = true) {
  if (player.roomId === room.id) { updateRoomPanel(room); return; }
  player.roomId = room.id;
  refreshVisibility(room);
  updateRoomPanel(room);
  if (announce && document.body.classList.contains('entered')) {
    toast(`Ai intrat în ${room.name}`);
  }
}
function openDrawer(roomId = player.roomId) {
  const room = roomById[roomId] || roomById.hol;
  $('#drawerKicker').textContent = room.kicker;
  $('#drawerTitle').textContent = room.name;
  $('#drawerBody').innerHTML = drawerHTML(room, config);
  $('#drawer').hidden = false;
  $('#drawerBackdrop').hidden = false;
  bindDrawer(room, config, { goRoom, gallery, setGallery });
}
function closeDrawer() {
  $('#drawer').hidden = true;
  $('#drawerBackdrop').hidden = true;
}
function setGallery(wood, pattern) {
  gallery.wood = wood;
  gallery.pattern = pattern;
  building.setGalleryFloor(wood, pattern);
  toast(`Podeaua Galeriei: ${wood.name} · ${pattern.name}`);
}

/* ---------- Routing through doors ---------- */
function neighbors(room) {
  return ROOMS.filter(r => Math.abs(r.gx - room.gx) + Math.abs(r.gz - room.gz) === 1);
}
function doorBetween(a, b) {
  return building.doors.find(d => (d.a === a.id && d.b === b.id) || (d.a === b.id && d.b === a.id));
}
function routeRooms(from, to) {
  if (from.id === to.id) return [from];
  const queue = [[from]];
  const seen = new Set([from.id]);
  while (queue.length) {
    const path = queue.shift();
    const last = path[path.length - 1];
    for (const next of neighbors(last)) {
      if (seen.has(next.id)) continue;
      const extended = [...path, next];
      if (next.id === to.id) return extended;
      seen.add(next.id);
      queue.push(extended);
    }
  }
  return [from, to];
}
function startTravel(points, opts = {}) {
  $('#hoverLabel').hidden = true;
  const clean = [];
  for (const p of points) {
    const v = new THREE.Vector3(p.x, 1.68, p.z);
    if (!clean.length || clean[clean.length - 1].distanceTo(v) > 0.35) clean.push(v);
  }
  if (clean.length < 2) { if (opts.onDone) opts.onDone(); return; }
  const lengths = [0];
  let total = 0;
  for (let i = 1; i < clean.length; i++) {
    total += clean[i].distanceTo(clean[i - 1]);
    lengths.push(total);
  }
  travel = {
    points: clean, lengths, total,
    dist: 0,
    speed: opts.speed || 3.35,
    onDone: opts.onDone || null,
    lookAtEnd: opts.lookAtEnd || null
  };
  // open every door near the path right away, so you see through before entering
  for (const door of building.doors) {
    if (clean.some(p => Math.hypot(p.x - door.center.x, p.z - door.center.z) < 2.6)) {
      door.target = 1;
      door.swing = swingFor(door, player.pos);
    }
  }
}
function swingFor(door, fromPos) {
  if (door.vertical) return fromPos.x < door.center.x ? 1 : -1;
  return fromPos.z < door.center.z ? -1 : 1;
}
function goRoom(roomId, opts = {}) {
  const target = roomById[roomId];
  if (!target) return;
  closeDrawer();
  $('#minimap').hidden = true;
  enterExhibition(false);
  const from = roomAt(player.pos);
  const route = routeRooms(from, target);
  const points = [player.pos.clone()];
  for (let i = 0; i < route.length - 1; i++) {
    const door = doorBetween(route[i], route[i + 1]);
    if (door) {
      const dir = new THREE.Vector3(route[i + 1].center.x - route[i].center.x, 0, route[i + 1].center.z - route[i].center.z).normalize();
      points.push(new THREE.Vector3(door.center.x - dir.x * 1.7, 1.68, door.center.z - dir.z * 1.7));
      points.push(new THREE.Vector3(door.center.x, 1.68, door.center.z));
      points.push(new THREE.Vector3(door.center.x + dir.x * 1.7, 1.68, door.center.z + dir.z * 1.7));
    }
  }
  const dest = opts.point || new THREE.Vector3(target.center.x, 1.68, target.center.z + (target.id === 'hol' ? 4.6 : 3.4));
  points.push(dest);
  startTravel(points, {
    speed: opts.speed,
    onDone: () => {
      setRoom(target);
      if (opts.openDrawer) openDrawer(target.id);
      if (opts.onDone) opts.onDone();
    }
  });
}
function goPoint(point, room) {
  const clamped = new THREE.Vector3(
    Math.max(room.center.x - 7.4, Math.min(room.center.x + 7.4, point.x)),
    1.68,
    Math.max(room.center.z - 7.4, Math.min(room.center.z + 7.4, point.z))
  );
  if (room.id === roomAt(player.pos).id) {
    startTravel([player.pos.clone(), clamped]);
  } else {
    goRoom(room.id, { point: clamped });
  }
}
function updateTravel(dt) {
  if (!travel) return false;
  travel.dist += travel.speed * dt;
  const d = Math.min(travel.dist, travel.total);
  let i = 1;
  while (i < travel.lengths.length - 1 && travel.lengths[i] < d) i++;
  const segLen = travel.lengths[i] - travel.lengths[i - 1] || 1;
  const t = (d - travel.lengths[i - 1]) / segLen;
  const eased = t * t * (3 - 2 * t) * 0.35 + t * 0.65;
  const pos = travel.points[i - 1].clone().lerp(travel.points[i], eased);
  const dir = travel.points[i].clone().sub(travel.points[i - 1]);
  player.pos.copy(pos);
  if (dir.lengthSq() > 0.001) {
    const targetYaw = Math.atan2(-dir.x, -dir.z);
    let diff = targetYaw - player.yaw;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    player.yaw += diff * Math.min(1, dt * 3.2);
    player.pitch += (-0.03 - player.pitch) * Math.min(1, dt * 3);
  }
  if (!reducedMotion) player.bobPhase += dt * 7.2;
  setRoom(roomAt(player.pos), false);
  if (travel.dist >= travel.total) {
    const done = travel.onDone;
    travel = null;
    setRoom(roomAt(player.pos));
    if (done) done();
  }
  return true;
}

/* ---------- Collision ---------- */
function collides(pos) {
  const r = 0.42;
  for (const c of building.colliders) {
    if (pos.x > c.minX - r && pos.x < c.maxX + r && pos.z > c.minZ - r && pos.z < c.maxZ + r) return true;
  }
  for (const door of building.doors) {
    if (door.open > 0.62) continue;
    const hw = door.vertical ? 0.34 : 1.18;
    const hd = door.vertical ? 1.18 : 0.34;
    if (Math.abs(pos.x - door.center.x) < hw + r && Math.abs(pos.z - door.center.z) < hd + r) return true;
  }
  return false;
}
function tryMove(delta) {
  const nextX = player.pos.clone(); nextX.x += delta.x;
  if (!collides(nextX)) player.pos.x = nextX.x;
  const nextZ = player.pos.clone(); nextZ.z += delta.z;
  if (!collides(nextZ)) player.pos.z = nextZ.z;
  player.pos.x = Math.max(-24.6, Math.min(24.6, player.pos.x));
  player.pos.z = Math.max(-24.6, Math.min(24.6, player.pos.z));
}

/* ---------- Pointer: look, hover, click ---------- */
const raycaster = new THREE.Raycaster();
const pointerNDC = new THREE.Vector2();
let dragging = false;
let dragMoved = 0;
let lastPointer = { x: 0, y: 0 };
let downAt = 0;
let hoverDoor = null;

function pick(clientX, clientY) {
  pointerNDC.x = (clientX / window.innerWidth) * 2 - 1;
  pointerNDC.y = -(clientY / window.innerHeight) * 2 + 1;
  raycaster.setFromCamera(pointerNDC, camera);
  raycaster.far = 40;
  const hits = raycaster.intersectObjects(building.interactives, false);
  return hits.length ? hits[0] : null;
}
function doorLabel(door) {
  const current = roomAt(player.pos).id;
  const destId = current === door.a ? door.b : current === door.b ? door.a : door.b;
  return `🚪 ${roomById[destId].name} — apasă ca să intri`;
}
function handlePick(hit) {
  if (!hit) return;
  const data = hit.object.userData;
  cancelTour();
  enterExhibition(false);
  if (data.type === 'door' && data.door) {
    const door = data.door;
    const current = roomAt(player.pos).id;
    const destId = current === door.a ? door.b : door.a;
    door.target = 1;
    door.swing = swingFor(door, player.pos);
    goRoom(destId);
    return;
  }
  if (data.type === 'galleryDisc') {
    const idx = PATTERNS.findIndex(p => p.id === gallery.pattern.id);
    setGallery(gallery.wood, PATTERNS[(idx + 1) % PATTERNS.length]);
    return;
  }
  if (data.type === 'exhibit') {
    openDrawer(data.roomId);
    return;
  }
  if (data.type === 'floor') {
    goPoint(hit.point, roomById[data.roomId]);
  }
}

const el = renderer.domElement;
el.addEventListener('pointerdown', (e) => {
  dragging = true;
  dragMoved = 0;
  downAt = performance.now();
  lastPointer = { x: e.clientX, y: e.clientY };
  el.setPointerCapture(e.pointerId);
});
el.addEventListener('pointermove', (e) => {
  if (dragging) {
    const dx = e.clientX - lastPointer.x;
    const dy = e.clientY - lastPointer.y;
    dragMoved += Math.abs(dx) + Math.abs(dy);
    if (dragMoved > 5) {
      cancelTour();
      travel = null;
      player.yaw -= dx * 0.0034;
      player.pitch = Math.max(-1.15, Math.min(1.15, player.pitch - dy * 0.0032));
    }
    lastPointer = { x: e.clientX, y: e.clientY };
    return;
  }
  // hover (mouse only)
  if (e.pointerType !== 'mouse') return;
  const hit = pick(e.clientX, e.clientY);
  const label = $('#hoverLabel');
  hoverDoor = null;
  if (!hit) { label.hidden = true; el.style.cursor = 'grab'; return; }
  const data = hit.object.userData;
  if (data.type === 'door' && data.door) {
    hoverDoor = data.door;
    label.textContent = doorLabel(data.door);
    label.hidden = false;
    el.style.cursor = 'pointer';
    // peek: door cracks open when you look at it from nearby
    if (player.pos.distanceTo(data.door.center) < 8.5) {
      data.door.target = Math.max(data.door.target, 0.58);
      data.door.swing = swingFor(data.door, player.pos);
    }
  } else if (data.type === 'exhibit' || data.type === 'galleryDisc') {
    label.textContent = `✦ ${data.label || 'Exponat'} — apasă pentru detalii`;
    label.hidden = false;
    el.style.cursor = 'pointer';
  } else if (data.type === 'floor') {
    label.textContent = 'Apasă pe podea ca să mergi acolo';
    label.hidden = false;
    el.style.cursor = 'pointer';
  } else {
    label.hidden = true;
    el.style.cursor = 'grab';
  }
});
el.addEventListener('pointerup', (e) => {
  const wasClick = dragging && dragMoved <= 6 && performance.now() - downAt < 600;
  dragging = false;
  if (wasClick) handlePick(pick(e.clientX, e.clientY));
});
el.addEventListener('pointercancel', () => { dragging = false; });
el.addEventListener('wheel', (e) => {
  e.preventDefault();
  cancelTour();
  travel = null;
  enterExhibition(false);
  player.wheelImpulse += (e.deltaY < 0 ? 1 : -1) * 1.15;
  player.wheelImpulse = Math.max(-3.2, Math.min(3.2, player.wheelImpulse));
}, { passive: false });
el.addEventListener('contextmenu', (e) => e.preventDefault());

window.addEventListener('keydown', (e) => {
  const tag = document.activeElement?.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
  const key = e.key.toLowerCase();
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) e.preventDefault();
  if (key === 'escape') { closeDrawer(); $('#minimap').hidden = true; cancelTour(); return; }
  if (key === 'm') { togglePlan(); return; }
  if (key === 'e') {
    const hit = pick(window.innerWidth / 2, window.innerHeight / 2);
    if (hit) handlePick(hit);
    return;
  }
  keys.add(key);
  if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(key)) {
    cancelTour();
    travel = null;
    enterExhibition(false);
  }
});
window.addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()));
window.addEventListener('blur', () => keys.clear());

/* Joystick + forward button (touch) */
const joy = { active: false, x: 0, y: 0, pointerId: null };
const joystickEl = $('#joystick');
const knobEl = $('#joystickKnob');
joystickEl.addEventListener('pointerdown', (e) => {
  e.preventDefault();
  e.stopPropagation();
  joy.active = true;
  joy.pointerId = e.pointerId;
  try { joystickEl.setPointerCapture(e.pointerId); } catch {}
  moveJoystick(e);
});
window.addEventListener('pointermove', (e) => {
  if (joy.active && e.pointerId === joy.pointerId) {
    e.preventDefault();
    moveJoystick(e);
  }
}, { passive: false });
const endJoy = (e) => {
  if (e && joy.pointerId !== null && e.pointerId !== joy.pointerId) return;
  joy.active = false; joy.x = 0; joy.y = 0; joy.pointerId = null;
  knobEl.style.transform = 'translate(-50%,-50%)';
};
window.addEventListener('pointerup', endJoy);
window.addEventListener('pointercancel', endJoy);
function moveJoystick(e) {
  const rect = joystickEl.getBoundingClientRect();
  let dx = e.clientX - (rect.left + rect.width / 2);
  let dy = e.clientY - (rect.top + rect.height / 2);
  const max = rect.width / 2 - 8;
  const len = Math.hypot(dx, dy);
  if (len > max) { dx = dx / len * max; dy = dy / len * max; }
  joy.x = dx / max;
  joy.y = dy / max;
  knobEl.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;
  cancelTour();
  travel = null;
  enterExhibition(false);
}
let forwardHeld = false;
const forwardBtn = $('#forwardBtn');
forwardBtn.addEventListener('pointerdown', (e) => { e.preventDefault(); forwardHeld = true; enterExhibition(false); });
['pointerup', 'pointerleave', 'pointercancel'].forEach(ev =>
  forwardBtn.addEventListener(ev, () => { forwardHeld = false; }));

/* ---------- UI wiring ---------- */
function enterExhibition(announce = true) {
  if (document.body.classList.contains('entered')) return;
  document.body.classList.add('entered');
  $('#introCard').classList.add('hidden');
  updateRoomPanel(roomById[player.roomId]);
  if (announce) toast('Trage cu mouse-ul ca să privești în jur. Apasă pe o ușă ca să intri în cameră.');
}
function togglePlan(force) {
  const plan = $('#minimap');
  const show = force !== undefined ? force : plan.hidden;
  plan.hidden = !show;
  $('#planBtn').setAttribute('aria-expanded', String(show));
}
function buildPlan() {
  const grid = $('#planGrid');
  const ordered = [...ROOMS].sort((a, b) => (a.gz - b.gz) || (a.gx - b.gx));
  grid.innerHTML = ordered.map(room =>
    `<button type="button" class="plan-room${room.id === player.roomId ? ' current' : ''}" data-room="${room.id}">
       <strong>${room.name}</strong><small>${room.kicker.split('·')[1]?.trim() || ''}</small>
     </button>`).join('');
  grid.querySelectorAll('.plan-room').forEach(btn => {
    btn.addEventListener('click', () => { cancelTour(); goRoom(btn.dataset.room); });
  });
}
function startTour() {
  enterExhibition(false);
  closeDrawer();
  togglePlan(false);
  const startIdx = Math.max(0, TOUR_ORDER.indexOf(player.roomId));
  const sequence = [...TOUR_ORDER.slice(startIdx + 1), ...TOUR_ORDER.slice(0, startIdx + 1)];
  tour = { sequence, index: 0, timer: null };
  toast('Tur ghidat pornit. Trage cu mouse-ul oricând ca să preiei controlul.', 4200);
  nextTourStop();
}
function nextTourStop() {
  if (!tour) return;
  if (tour.index >= tour.sequence.length) {
    tour = null;
    toast('Turul s-a încheiat în Hol. Explorează liber sau sună echipa: 0742 702 929.', 5200);
    return;
  }
  const roomId = tour.sequence[tour.index++];
  goRoom(roomId, {
    speed: 3.0,
    onDone: () => {
      if (!tour) return;
      tour.timer = setTimeout(nextTourStop, 2600);
    }
  });
}
function cancelTour() {
  if (!tour) return;
  clearTimeout(tour.timer);
  tour = null;
}

$('#enterBtn').addEventListener('click', () => enterExhibition(true));
$('#introTourBtn').addEventListener('click', startTour);
$('#tourBtn').addEventListener('click', startTour);
$('#planBtn').addEventListener('click', () => togglePlan());
$('#dockPlan').addEventListener('click', () => togglePlan());
$('#closePlan').addEventListener('click', () => togglePlan(false));
$('#detailsBtn').addEventListener('click', () => openDrawer(player.roomId));
$('#nextRoomBtn').addEventListener('click', () => {
  cancelTour();
  const idx = TOUR_ORDER.indexOf(player.roomId);
  goRoom(TOUR_ORDER[(idx + 1) % TOUR_ORDER.length]);
});
$('#dockQuote').addEventListener('click', () => {
  cancelTour();
  if (player.roomId === 'deviz') openDrawer('deviz');
  else goRoom('deviz', { openDrawer: true });
});
$('#closeDrawer').addEventListener('click', closeDrawer);
$('#drawerBackdrop').addEventListener('click', closeDrawer);
$('#brandHome').addEventListener('click', (e) => {
  e.preventDefault();
  cancelTour();
  goRoom('hol');
});

/* ---------- Movement update ---------- */
function updateMovement(dt) {
  if (updateTravel(dt)) return;
  const move = new THREE.Vector3();
  const fwd = forwardVec();
  const right = rightVec();
  if (keys.has('w') || keys.has('arrowup')) move.add(fwd);
  if (keys.has('s') || keys.has('arrowdown')) move.sub(fwd);
  if (keys.has('d') || keys.has('arrowright')) move.add(right);
  if (keys.has('a') || keys.has('arrowleft')) move.sub(right);
  if (keys.has('q')) player.yaw += dt * 1.7;
  if (keys.has('e')) player.yaw -= dt * 1.7;
  if (joy.active) {
    const dead = 0.12;
    const jx = Math.abs(joy.x) < dead ? 0 : joy.x;
    const jy = Math.abs(joy.y) < dead ? 0 : joy.y;
    // left/right on the stick turns the camera; up/down walks
    player.yaw -= jx * dt * 2.05;
    move.add(forwardVec().multiplyScalar(-jy));
    move.add(rightVec().multiplyScalar(jx * 0.32));
  }
  if (forwardHeld) move.add(fwd);
  let speed = keys.has('shift') ? 5.4 : 3.15;
  if (move.lengthSq() > 0) {
    move.normalize().multiplyScalar(speed * dt);
    tryMove(move);
    if (!reducedMotion) player.bobPhase += dt * 8.4;
  }
  if (Math.abs(player.wheelImpulse) > 0.01) {
    const step = player.wheelImpulse * dt * 2.6;
    tryMove(fwd.clone().multiplyScalar(step));
    player.wheelImpulse *= Math.pow(0.12, dt);
    if (!reducedMotion) player.bobPhase += dt * 6;
  }
  setRoom(roomAt(player.pos));
  // doors open as you approach, close behind you
  for (const door of building.doors) {
    const dist = player.pos.distanceTo(door.center);
    if (dist < 3.1) {
      door.target = 1;
      door.swing = swingFor(door, player.pos);
    } else if (door !== hoverDoor && dist > 4.6) {
      door.target = 0;
    }
  }
}

/* ---------- Main loop ---------- */
const clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  const t = clock.elapsedTime;
  updateMovement(dt);
  building.update(dt, t);
  const bob = reducedMotion ? 0 : Math.sin(player.bobPhase) * 0.035;
  camera.position.set(player.pos.x, player.pos.y + bob, player.pos.z);
  camera.rotation.y = player.yaw;
  camera.rotation.x = player.pitch;
  camera.rotation.z = reducedMotion ? 0 : Math.sin(player.bobPhase * 0.5) * 0.0035;
  renderer.render(scene, camera);
}

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

/* ---------- Boot ---------- */
renderer.shadowMap.needsUpdate = true;
window.__casa = { scene, renderer, camera, player, building, goRoom,
  teleport(roomId, yaw = 0) {
    const room = roomById[roomId];
    player.pos.set(room.center.x, 1.68, room.center.z + 4.9);
    player.yaw = yaw; player.pitch = -0.04;
    player.roomId = '__none__';
    setRoom(room, false);
    enterExhibition(false);
  } };
buildPlan();
refreshVisibility(roomById.hol);
updateRoomPanel(roomById.hol);
camera.position.copy(player.pos);
animate();
progress(100, 'Ușile sunt deschise. Bine ai venit!');
setTimeout(() => $('#loader').classList.add('done'), 450);
