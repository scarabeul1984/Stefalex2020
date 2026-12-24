import * as THREE from '../vendor/three.module.js';
import { ROOMS, ROOM_SIZE, roomById } from './content.js?v=4';
import { woodTexture, wallTexture, marbleTexture, rugTexture, posterTexture, signTexture, doorTexture } from './textures.js?v=4';

const WALL_H = 4.7;
const DOOR_W = 2.3;
const DOOR_H = 3.25;

export function buildBuilding(scene, photos = {}) {
  const group = new THREE.Group();
  scene.add(group);
  const colliders = [];
  const interactives = [];
  const doors = [];
  const animated = { chandeliers: [], fires: [], samples: [], dust: null, snow: null, treeLights: [] };

  const mat = (opts) => new THREE.MeshStandardMaterial(opts);
  const darkWood = mat({ map: woodTexture('#5d3a1f', 'drept', 512), roughness: 0.62, metalness: 0.04 });
  const midWood = mat({ map: woodTexture('#8a5a33', 'drept', 512), roughness: 0.58, metalness: 0.03 });
  const gold = mat({ color: 0xc99a5b, roughness: 0.32, metalness: 0.72 });
  const brassDark = mat({ color: 0x7c5527, roughness: 0.42, metalness: 0.65 });
  const cream = mat({ color: 0xf3e7d2, roughness: 0.9 });
  const marble = mat({ map: marbleTexture(), roughness: 0.28, metalness: 0.05 });
  const blackMetal = mat({ color: 0x2a211b, roughness: 0.45, metalness: 0.55 });
  const leafGreen = mat({ color: 0x2f5230, roughness: 0.95 });
  const leafLight = mat({ color: 0x40663a, roughness: 0.95 });
  const fabric = (color) => mat({ color, roughness: 0.96 });

  const geoCache = new Map();
  function cachedGeo(key, make) {
    if (!geoCache.has(key)) geoCache.set(key, make());
    return geoCache.get(key);
  }
  function box(w, h, d, material, x, y, z, opts = {}) {
    const mesh = new THREE.Mesh(cachedGeo(`b${w}|${h}|${d}`, () => new THREE.BoxGeometry(w, h, d)), material);
    mesh.position.set(x, y, z);
    if (opts.ry) mesh.rotation.y = opts.ry;
    if (opts.rx) mesh.rotation.x = opts.rx;
    if (opts.rz) mesh.rotation.z = opts.rz;
    mesh.castShadow = opts.cast !== false;
    mesh.receiveShadow = opts.receive !== false;
    (opts.parent || group).add(mesh);
    if (opts.collider) {
      const hw = (opts.colliderW || w) / 2, hd = (opts.colliderD || d) / 2;
      colliders.push({ minX: x - hw, maxX: x + hw, minZ: z - hd, maxZ: z + hd });
    }
    if (opts.userData) Object.assign(mesh.userData, opts.userData);
    if (opts.interactive) interactives.push(mesh);
    return mesh;
  }
  function cyl(rt, rb, h, material, x, y, z, opts = {}) {
    const mesh = new THREE.Mesh(cachedGeo(`c${rt}|${rb}|${h}|${opts.seg || 28}`, () => new THREE.CylinderGeometry(rt, rb, h, opts.seg || 28)), material);
    mesh.position.set(x, y, z);
    if (opts.rx) mesh.rotation.x = opts.rx;
    if (opts.rz) mesh.rotation.z = opts.rz;
    if (opts.ry) mesh.rotation.y = opts.ry;
    mesh.castShadow = opts.cast !== false;
    mesh.receiveShadow = true;
    (opts.parent || group).add(mesh);
    if (opts.collider) {
      const r = Math.max(rt, rb);
      colliders.push({ minX: x - r, maxX: x + r, minZ: z - r, maxZ: z + r });
    }
    if (opts.userData) Object.assign(mesh.userData, opts.userData);
    if (opts.interactive) interactives.push(mesh);
    return mesh;
  }
  function plane(w, h, material, x, y, z, opts = {}) {
    const mesh = new THREE.Mesh(cachedGeo(`p${w}|${h}`, () => new THREE.PlaneGeometry(w, h)), material);
    mesh.position.set(x, y, z);
    if (opts.rx) mesh.rotation.x = opts.rx;
    if (opts.ry) mesh.rotation.y = opts.ry;
    if (opts.rz) mesh.rotation.z = opts.rz;
    mesh.receiveShadow = opts.receive !== false;
    mesh.castShadow = !!opts.cast;
    (opts.parent || group).add(mesh);
    if (opts.userData) Object.assign(mesh.userData, opts.userData);
    if (opts.interactive) interactives.push(mesh);
    return mesh;
  }

  /* ---------- Floors & ceilings ---------- */
  const roomFloors = {};
  for (const room of ROOMS) {
    const tex = woodTexture(room.floor.base, room.floor.pattern, 768);
    tex.repeat.set(5, 5);
    const floorMat = new THREE.MeshPhysicalMaterial({
      map: tex, bumpMap: tex, bumpScale: 0.6,
      roughness: room.id === 'galeria' ? 0.3 : 0.38, metalness: 0.0,
      clearcoat: 0.62, clearcoatRoughness: 0.22, envMapIntensity: 0.7
    });
    const floor = plane(ROOM_SIZE, ROOM_SIZE, floorMat, room.center.x, 0, room.center.z, {
      rx: -Math.PI / 2, userData: { type: 'floor', roomId: room.id }, interactive: true
    });
    roomFloors[room.id] = floor;
    // ceiling with coffers
    const ceilTex = wallTexture('#f6efe4', '#e9dcc6');
    ceilTex.repeat.set(4, 4);
    plane(ROOM_SIZE, ROOM_SIZE, mat({ map: ceilTex, roughness: 0.95 }), room.center.x, WALL_H, room.center.z, { rx: Math.PI / 2 });
    for (let i = -1; i <= 1; i++) {
      box(ROOM_SIZE, 0.15, 0.24, darkWood, room.center.x, WALL_H - 0.1, room.center.z + i * 5.4, { cast: false });
      box(0.24, 0.15, ROOM_SIZE, darkWood, room.center.x + i * 5.4, WALL_H - 0.12, room.center.z, { cast: false });
    }
    // rug
    if (['hol', 'salon', 'lemnului', 'contact'].includes(room.id)) {
      const rug = plane(6.9, 4.7, mat({ map: rugTexture(room.id === 'salon' ? '#5d4030' : '#6e4438'), roughness: 1 }),
        room.center.x, 0.025, room.center.z, { rx: -Math.PI / 2, userData: { type: 'floor', roomId: room.id }, interactive: true });
      rug.receiveShadow = true;
    }
  }

  /* ---------- Walls with door openings ---------- */
  const wallMats = {};
  function wallMaterialFor(room) {
    if (!wallMats[room.id]) {
      const tex = wallTexture(room.wall, room.dark ? '#241811' : '#d8c6a8');
      tex.repeat.set(3, 1);
      wallMats[room.id] = mat({ map: tex, bumpMap: tex, bumpScale: 0.25, roughness: 0.94, envMapIntensity: 0.35 });
    }
    return wallMats[room.id];
  }
  function wallSegment(cx, cz, length, vertical, material) {
    if (length <= 0.02) return;
    const w = vertical ? 0.36 : length;
    const d = vertical ? length : 0.36;
    box(w, WALL_H, d, material, cx, WALL_H / 2, cz, { collider: true });
    // skirting + crown
    box(vertical ? 0.46 : length, 0.24, vertical ? length : 0.46, darkWood, cx, 0.12, cz, { cast: false });
    box(vertical ? 0.48 : length, 0.2, vertical ? length : 0.48, cream, cx, WALL_H - 0.14, cz, { cast: false });
  }
  function wallWithDoor(cx, cz, vertical, roomA, roomB) {
    const material = wallMaterialFor(roomA);
    const half = ROOM_SIZE / 2;
    const segLen = half - DOOR_W / 2;
    if (vertical) {
      wallSegment(cx, cz - DOOR_W / 2 - segLen / 2, segLen, true, material);
      wallSegment(cx, cz + DOOR_W / 2 + segLen / 2, segLen, true, material);
      box(0.36, WALL_H - DOOR_H, DOOR_W, material, cx, DOOR_H + (WALL_H - DOOR_H) / 2, cz, {});
    } else {
      wallSegment(cx - DOOR_W / 2 - segLen / 2, cz, segLen, false, material);
      wallSegment(cx + DOOR_W / 2 + segLen / 2, cz, segLen, false, material);
      box(DOOR_W, WALL_H - DOOR_H, 0.36, material, cx, DOOR_H + (WALL_H - DOOR_H) / 2, cz, {});
    }
    makeDoor(cx, cz, vertical, roomA, roomB);
  }

  const doorTex = doorTexture();
  function makeDoor(cx, cz, vertical, roomA, roomB) {
    const doorGroup = new THREE.Group();
    doorGroup.position.set(cx, 0, cz);
    if (!vertical) doorGroup.rotation.y = Math.PI / 2;
    group.add(doorGroup);
    // frame
    const frameMat = darkWood;
    box(0.24, DOOR_H + 0.18, 0.3, frameMat, 0, (DOOR_H + 0.18) / 2, -DOOR_W / 2 - 0.08, { parent: doorGroup });
    box(0.24, DOOR_H + 0.18, 0.3, frameMat, 0, (DOOR_H + 0.18) / 2, DOOR_W / 2 + 0.08, { parent: doorGroup });
    box(0.24, 0.3, DOOR_W + 0.46, frameMat, 0, DOOR_H + 0.12, 0, { parent: doorGroup });
    // arch trim
    const arch = new THREE.Mesh(new THREE.TorusGeometry(DOOR_W / 2 + 0.12, 0.09, 10, 32, Math.PI), gold);
    arch.position.set(0, DOOR_H - 0.55, 0);
    arch.rotation.y = Math.PI / 2;
    arch.castShadow = true;
    doorGroup.add(arch);

    const pivot = new THREE.Group();
    pivot.position.set(0, 0, -DOOR_W / 2 + 0.08);
    doorGroup.add(pivot);
    const leafW = DOOR_W - 0.16;
    const leafMat = mat({ map: doorTex, bumpMap: doorTex, bumpScale: 0.4, roughness: 0.52, metalness: 0.04, envMapIntensity: 0.6 });
    const doorData = {
      type: 'door', a: roomA.id, b: roomB.id, pivot, group: doorGroup,
      center: new THREE.Vector3(cx, 1.6, cz), vertical,
      open: 0, target: 0, swing: 1
    };
    // leaf built around a glass window so you can peek into the next room
    const parts = [
      // lower panel
      box(0.11, 1.55, leafW, leafMat, 0, 0.82, leafW / 2, { parent: pivot }),
      // stiles beside glass
      box(0.11, 1.55, 0.34, leafMat, 0, 2.38, 0.17, { parent: pivot }),
      box(0.11, 1.55, 0.34, leafMat, 0, 2.38, leafW - 0.17, { parent: pivot }),
      // top rail
      box(0.11, 0.34, leafW, leafMat, 0, 3.08, leafW / 2, { parent: pivot }),
      // mid rail
      box(0.11, 0.2, leafW, leafMat, 0, 1.66, leafW / 2, { parent: pivot })
    ];
    const glass = plane(leafW - 0.68, 1.28,
      new THREE.MeshPhysicalMaterial({ color: 0xffe9bd, transparent: true, opacity: 0.24, roughness: 0.08, metalness: 0, side: THREE.DoubleSide }),
      0, 2.4, leafW / 2, { parent: pivot, ry: Math.PI / 2, receive: false });
    parts.push(glass);
    // glass muntins
    box(0.05, 1.28, 0.055, brassDark, 0, 2.4, leafW / 2, { parent: pivot });
    box(0.05, 0.055, leafW - 0.68, brassDark, 0, 2.4, leafW / 2, { parent: pivot });
    // knob both sides
    for (const side of [-1, 1]) {
      const knob = new THREE.Mesh(new THREE.SphereGeometry(0.085, 20, 16), gold);
      knob.position.set(side * 0.14, 1.52, leafW - 0.28);
      knob.castShadow = true;
      pivot.add(knob);
      cyl(0.035, 0.035, 0.16, brassDark, side * 0.07, 1.52, leafW - 0.28, { parent: pivot, rz: Math.PI / 2 });
    }
    for (const part of parts) {
      part.userData.door = doorData;
      part.userData.type = 'door';
      interactives.push(part);
    }
    // signs on both sides
    const signA = plane(2.5, 0.72, mat({ map: signTexture(vertical ? roomB.name : roomA.name, 'apasă ca să intri'), roughness: 0.6 }),
      -0.24, DOOR_H + 0.62, 0, { parent: doorGroup, ry: -Math.PI / 2, receive: false });
    const signB = plane(2.5, 0.72, mat({ map: signTexture(vertical ? roomA.name : roomB.name, 'apasă ca să intri'), roughness: 0.6 }),
      0.24, DOOR_H + 0.62, 0, { parent: doorGroup, ry: Math.PI / 2, receive: false });
    for (const s of [signA, signB]) { s.userData.door = doorData; s.userData.type = 'door'; interactives.push(s); }
    doors.push(doorData);
    return doorData;
  }

  // vertical internal + outer walls
  for (const gxLine of [-1.5, -0.5, 0.5, 1.5]) {
    const x = gxLine * ROOM_SIZE;
    for (const gz of [-1, 0, 1]) {
      const cz = gz * ROOM_SIZE;
      const left = ROOMS.find(r => r.gx === Math.floor(gxLine) && r.gz === gz);
      const right = ROOMS.find(r => r.gx === Math.ceil(gxLine) && r.gz === gz);
      if (left && right) wallWithDoor(x, cz, true, left, right);
      else wallSegment(x, cz, ROOM_SIZE, true, wallMaterialFor(left || right));
    }
  }
  // horizontal internal + outer walls
  for (const gzLine of [-1.5, -0.5, 0.5, 1.5]) {
    const z = gzLine * ROOM_SIZE;
    for (const gx of [-1, 0, 1]) {
      const cx = gx * ROOM_SIZE;
      const north = ROOMS.find(r => r.gz === Math.floor(gzLine) && r.gx === gx);
      const south = ROOMS.find(r => r.gz === Math.ceil(gzLine) && r.gx === gx);
      if (north && south) wallWithDoor(cx, z, false, north, south);
      else wallSegment(cx, z, ROOM_SIZE, false, wallMaterialFor(north || south));
    }
  }

  /* ---------- Windows on outer walls ---------- */
  let windowCounter = 0;
  function windowUnit(x, z, ry) {
    const g = new THREE.Group();
    g.position.set(x, 2.55, z); g.rotation.y = ry;
    group.add(g);
    let glowMat;
    const windowViews = [photos.windowMarket, photos.windowNight, photos.windowVillage, photos.windowGarden, photos.windowStreet].filter(Boolean);
    if (windowViews.length) {
      const view = windowViews[windowCounter % windowViews.length];
      const wt = new THREE.CanvasTexture(view);
      wt.colorSpace = THREE.SRGBColorSpace;
      wt.wrapS = THREE.RepeatWrapping;
      if (windowCounter % 2 === 1) { wt.repeat.x = -1; }
      wt.offset.x = (windowCounter % 3) * 0.07;
      windowCounter++;
      glowMat = new THREE.MeshBasicMaterial({ map: wt });
      glowMat.color.setScalar(1.12);
    } else {
      glowMat = new THREE.MeshBasicMaterial({ color: 0xffe9bd });
    }
    plane(2.5, 3.1, glowMat, 0, 0, 0.02, { parent: g, receive: false });
    box(2.74, 0.16, 0.14, darkWood, 0, 1.62, 0.05, { parent: g });
    box(2.74, 0.16, 0.14, darkWood, 0, -1.62, 0.05, { parent: g });
    box(0.16, 3.35, 0.14, darkWood, -1.32, 0, 0.05, { parent: g });
    box(0.16, 3.35, 0.14, darkWood, 1.32, 0, 0.05, { parent: g });
    box(0.07, 3.1, 0.08, brassDark, 0, 0, 0.07, { parent: g });
    box(2.5, 0.07, 0.08, brassDark, 0, 0.35, 0.07, { parent: g });
    const arch = new THREE.Mesh(new THREE.TorusGeometry(1.32, 0.09, 10, 32, Math.PI), darkWood);
    arch.position.set(0, 1.58, 0.05); g.add(arch);
    // light shaft
    const shaft = plane(2.4, 6.5, new THREE.MeshBasicMaterial({
      color: 0xffdf9e, transparent: true, opacity: 0.075, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide
    }), 0, -1.15, 2.5, { parent: g, rx: -0.92, receive: false });
    shaft.renderOrder = 5;
  }
  for (const room of ROOMS) {
    if (room.gz === -1) { windowUnit(room.center.x - 4.4, room.center.z - ROOM_SIZE / 2 + 0.22, 0); windowUnit(room.center.x + 4.4, room.center.z - ROOM_SIZE / 2 + 0.22, 0); }
    if (room.gz === 1) { windowUnit(room.center.x - 4.4, room.center.z + ROOM_SIZE / 2 - 0.22, Math.PI); windowUnit(room.center.x + 4.4, room.center.z + ROOM_SIZE / 2 - 0.22, Math.PI); }
    if (room.gx === -1) windowUnit(room.center.x - ROOM_SIZE / 2 + 0.22, room.center.z, Math.PI / 2);
    if (room.gx === 1) windowUnit(room.center.x + ROOM_SIZE / 2 - 0.22, room.center.z, -Math.PI / 2);
  }

  /* ---------- Posters / wall panels ---------- */
  function poster(room, data, side, offset) {
    const g = new THREE.Group();
    const half = ROOM_SIZE / 2 - 0.24;
    if (side === 'north') { g.position.set(room.center.x + offset, 2.45, room.center.z - half); }
    if (side === 'south') { g.position.set(room.center.x + offset, 2.45, room.center.z + half); g.rotation.y = Math.PI; }
    if (side === 'west') { g.position.set(room.center.x - half, 2.45, room.center.z + offset); g.rotation.y = Math.PI / 2; }
    if (side === 'east') { g.position.set(room.center.x + half, 2.45, room.center.z + offset); g.rotation.y = -Math.PI / 2; }
    group.add(g);
    box(1.72, 2.28, 0.09, darkWood, 0, 0, -0.03, { parent: g });
    box(1.6, 2.16, 0.04, gold, 0, 0, 0.015, { parent: g });
    const art = plane(1.5, 2.04, mat({ map: posterTexture(data, photos[data.photo] || null), roughness: 0.55, envMapIntensity: 0.5 }), 0, 0, 0.045,
      { parent: g, userData: { type: 'exhibit', roomId: room.id, label: data.title }, interactive: true });
    // picture light
    cyl(0.035, 0.035, 1.3, brassDark, 0, 1.28, 0.22, { parent: g, rz: Math.PI / 2 });
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.055, 14, 12),
      new THREE.MeshBasicMaterial({ color: 0xffe9bd }));
    bulb.position.set(0, 1.28, 0.24); g.add(bulb);
    return art;
  }
  for (const room of ROOMS) {
    const spots = [
      ['west', -4.6], ['east', 4.6],
      ['north', room.gz === -1 ? 0 : -4.6],
      ['south', room.gz === 1 ? 0 : 4.6],
      ['west', 4.6], ['east', -4.6]
    ];
    room.posters.forEach((data, i) => {
      const [side, offset] = spots[(i * 2 + (room.gx + room.gz + 2)) % spots.length];
      poster(room, data, side, offset);
    });
    // wall panel mouldings
    for (const side of ['north', 'south', 'west', 'east']) {
      for (const offset of [-6.2, 6.2]) {
        const half = ROOM_SIZE / 2 - 0.2;
        let x = room.center.x, z = room.center.z, ry = 0;
        if (side === 'north') { x += offset; z -= half; }
        if (side === 'south') { x += offset; z += half; ry = Math.PI; }
        if (side === 'west') { x -= half; z += offset; ry = Math.PI / 2; }
        if (side === 'east') { x += half; z += offset; ry = -Math.PI / 2; }
        const frame = new THREE.Group();
        frame.position.set(x, 1.55, z); frame.rotation.y = ry;
        group.add(frame);
        const trim = room.dark ? gold : brassDark;
        box(2.5, 0.07, 0.05, trim, 0, 1.05, 0, { parent: frame, cast: false });
        box(2.5, 0.07, 0.05, trim, 0, -1.05, 0, { parent: frame, cast: false });
        box(0.07, 2.17, 0.05, trim, -1.25, 0, 0, { parent: frame, cast: false });
        box(0.07, 2.17, 0.05, trim, 1.25, 0, 0, { parent: frame, cast: false });
      }
    }
  }

  /* ---------- Furniture helpers ---------- */
  const shadowTex = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 256;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(128, 128, 12, 128, 128, 126);
    g.addColorStop(0, 'rgba(24,14,7,0.52)');
    g.addColorStop(0.62, 'rgba(24,14,7,0.30)');
    g.addColorStop(1, 'rgba(24,14,7,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 256, 256);
    return new THREE.CanvasTexture(c);
  })();
  function blobShadow(x, z, w, d, ry = 0) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d),
      new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false }));
    m.rotation.x = -Math.PI / 2; m.rotation.z = ry;
    m.position.set(x, 0.018, z);
    m.renderOrder = 2;
    group.add(m);
    return m;
  }
  function pedestal(room, x, z, sampleBase, samplePattern, label) {
    const g = new THREE.Group(); g.position.set(x, 0, z); group.add(g);
    blobShadow(x, z, 2.0, 2.0);
    cyl(0.52, 0.62, 1.02, marble, 0, 0.51, 0, { parent: g, collider: false });
    colliders.push({ minX: x - 0.62, maxX: x + 0.62, minZ: z - 0.62, maxZ: z + 0.62 });
    cyl(0.58, 0.58, 0.08, gold, 0, 1.06, 0, { parent: g });
    const tex = woodTexture(sampleBase, samplePattern, 512);
    const sample = box(1.25, 0.09, 0.92, mat({ map: tex, roughness: 0.38 }), 0, 1.28, 0,
      { parent: g, rx: -0.42, userData: { type: 'exhibit', roomId: room.id, label }, interactive: true });
    animated.samples.push(sample);
    const plaque = plane(0.92, 0.27, mat({ map: signTexture(label, 'apasă pentru detalii'), roughness: 0.6 }),
      0, 0.72, 0.64, { parent: g, rx: -0.18, userData: { type: 'exhibit', roomId: room.id, label }, interactive: true });
    return g;
  }
  function plant(x, z, scale = 1) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(scale); group.add(g);
    blobShadow(x, z, 1.7 * scale, 1.7 * scale);
    cyl(0.34, 0.46, 0.72, mat({ color: 0x8a5a43, roughness: 0.9 }), 0, 0.36, 0, { parent: g });
    cyl(0.05, 0.07, 0.9, darkWood, 0, 1.05, 0, { parent: g });
    for (let i = 0; i < 9; i++) {
      const s = new THREE.Mesh(new THREE.SphereGeometry(0.27 + (i % 3) * 0.07, 14, 12), i % 2 ? leafGreen : leafLight);
      s.scale.y = 1.45;
      const a = (i / 9) * Math.PI * 2;
      s.position.set(Math.cos(a) * 0.34, 1.55 + (i % 4) * 0.22, Math.sin(a) * 0.34);
      s.castShadow = true; g.add(s);
    }
    colliders.push({ minX: x - 0.5 * scale, maxX: x + 0.5 * scale, minZ: z - 0.5 * scale, maxZ: z + 0.5 * scale });
    return g;
  }
  function sofa(x, z, ry, color = 0x6b4a35) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; group.add(g);
    const f = fabric(color), f2 = fabric(new THREE.Color(color).offsetHSL(0, 0, 0.06).getHex());
    blobShadow(x, z, 4.1, 2.3, -ry);
    box(3.1, 0.62, 1.18, f, 0, 0.48, 0, { parent: g });
    box(3.1, 0.95, 0.32, f, 0, 1.05, -0.48, { parent: g });
    box(0.36, 0.82, 1.18, f, -1.42, 0.82, 0, { parent: g });
    box(0.36, 0.82, 1.18, f, 1.42, 0.82, 0, { parent: g });
    for (const sx of [-0.72, 0.72]) {
      const seat = new THREE.Mesh(new THREE.SphereGeometry(0.72, 24, 18), f2);
      seat.scale.set(0.95, 0.24, 0.68); seat.position.set(sx, 0.84, 0.1);
      seat.castShadow = seat.receiveShadow = true; g.add(seat);
      const back = new THREE.Mesh(new THREE.SphereGeometry(0.68, 24, 18), f2);
      back.scale.set(0.95, 0.52, 0.24); back.position.set(sx, 1.24, -0.32); back.rotation.x = -0.18;
      back.castShadow = back.receiveShadow = true; g.add(back);
      const pillow = new THREE.Mesh(new THREE.SphereGeometry(0.34, 20, 16),
        fabric(sx < 0 ? 0xc99a5b : 0x8a5a43));
      pillow.scale.set(1, 1, 0.42); pillow.position.set(sx * 1.55, 1.08, -0.18); pillow.rotation.z = sx * 0.22;
      pillow.castShadow = true; g.add(pillow);
    }
    for (const ax of [-1.42, 1.42]) {
      const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.21, 0.78, 6, 14), f);
      arm.rotation.x = Math.PI / 2; arm.position.set(ax, 1.24, 0);
      arm.castShadow = true; g.add(arm);
    }
    for (const [lx, lz] of [[-1.35, 0.45], [1.35, 0.45], [-1.35, -0.45], [1.35, -0.45]]) {
      cyl(0.045, 0.045, 0.22, darkWood, lx, 0.11, lz, { parent: g });
    }
    const cos = Math.abs(Math.cos(ry)), sin = Math.abs(Math.sin(ry));
    const hw = (3.1 * cos + 1.18 * sin) / 2, hd = (3.1 * sin + 1.18 * cos) / 2;
    colliders.push({ minX: x - hw, maxX: x + hw, minZ: z - hd, maxZ: z + hd });
    return g;
  }
  function table(x, z, r = 0.95) {
    blobShadow(x, z, r * 2.7, r * 2.7);
    cyl(r, r, 0.09, midWood, x, 0.78, z, {});
    cyl(0.09, 0.14, 0.74, blackMetal, x, 0.39, z, {});
    cyl(r * 0.55, r * 0.62, 0.06, blackMetal, x, 0.04, z, {});
    colliders.push({ minX: x - r, maxX: x + r, minZ: z - r, maxZ: z + r });
  }
  function desk(room, x, z, ry, label) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; group.add(g);
    blobShadow(x, z, 4.4, 3.0, -ry);
    box(3.2, 0.14, 1.35, darkWood, 0, 0.82, 0, { parent: g });
    box(0.16, 0.82, 1.2, darkWood, -1.45, 0.41, 0, { parent: g });
    box(0.16, 0.82, 1.2, darkWood, 1.45, 0.41, 0, { parent: g });
    // laptop
    box(0.78, 0.045, 0.54, blackMetal, -0.45, 0.92, 0.08, { parent: g });
    const screen = box(0.78, 0.52, 0.04, blackMetal, -0.45, 1.18, -0.2, { parent: g, rx: -0.22 });
    plane(0.7, 0.44, new THREE.MeshBasicMaterial({ color: 0xf3d9a7 }), -0.45, 1.19, -0.175,
      { parent: g, rx: -0.22, receive: false, userData: { type: 'exhibit', roomId: room.id, label }, interactive: true });
    // papers + sample stack
    box(0.62, 0.025, 0.86, cream, 0.65, 0.91, 0.05, { parent: g, ry: 0.18 });
    for (let i = 0; i < 4; i++) {
      box(0.95, 0.055, 0.34, mat({ map: woodTexture(['#b98a58', '#77563c', '#68452f', '#d9c7a9'][i], 'drept', 256), roughness: 0.5 }),
        1.12, 0.93 + i * 0.06, -0.28, { parent: g, ry: (i - 1.5) * 0.07 });
    }
    // chair
    box(0.72, 0.1, 0.68, fabric(0x4a382a), 0, 0.52, 1.05, { parent: g });
    box(0.72, 0.85, 0.1, fabric(0x4a382a), 0, 1.0, 1.36, { parent: g });
    cyl(0.05, 0.05, 0.5, blackMetal, 0, 0.27, 1.05, { parent: g });
    const cos = Math.abs(Math.cos(ry)), sin = Math.abs(Math.sin(ry));
    const hw = (3.2 * cos + 2.4 * sin) / 2, hd = (3.2 * sin + 2.4 * cos) / 2;
    colliders.push({ minX: x - hw, maxX: x + hw, minZ: z - hd, maxZ: z + hd });
    return g;
  }
  function chandelier(room, withLight) {
    const g = new THREE.Group();
    g.position.set(room.center.x, WALL_H, room.center.z);
    group.add(g);
    cyl(0.03, 0.03, 0.85, brassDark, 0, -0.42, 0, { parent: g, cast: false });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.92, 0.055, 12, 48), gold);
    ring.rotation.x = Math.PI / 2; ring.position.y = -0.92; ring.castShadow = true; g.add(ring);
    const ring2 = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.04, 12, 40), gold);
    ring2.rotation.x = Math.PI / 2; ring2.position.y = -0.62; g.add(ring2);
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.085, 16, 12),
        new THREE.MeshBasicMaterial({ color: 0xffedb8 }));
      bulb.position.set(Math.cos(a) * 0.92, -0.8, Math.sin(a) * 0.92);
      g.add(bulb);
      cyl(0.025, 0.035, 0.2, cream, Math.cos(a) * 0.92, -0.95, Math.sin(a) * 0.92, { parent: g, cast: false });
    }
    if (withLight) {
      const light = new THREE.PointLight(0xffd9a0, 55, 19, 1.9);
      light.position.set(0, -1.05, 0);
      g.add(light);
    }
    animated.chandeliers.push(g);
    return g;
  }


  /* ---------- Christmas decor helpers ---------- */
  const pineMat = mat({ color: 0x1f4a2e, roughness: 0.95, flatShading: true });
  const pineMat2 = mat({ color: 0x2a5c38, roughness: 0.95, flatShading: true });
  function glowSprite(x, y, z, scale, color = 0xffc37a, opacity = 0.55) {
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(64, 64, 2, 64, 64, 62);
    g.addColorStop(0, 'rgba(255,220,160,1)');
    g.addColorStop(0.35, 'rgba(255,190,110,0.45)');
    g.addColorStop(1, 'rgba(255,170,80,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 128, 128);
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({
      map: new THREE.CanvasTexture(c), color, transparent: true, opacity,
      blending: THREE.AdditiveBlending, depthWrite: false
    }));
    sp.position.set(x, y, z); sp.scale.setScalar(scale);
    group.add(sp);
    return sp;
  }
  function christmasTree(x, z, s = 1) {
    blobShadow(x, z, 3.4 * s, 3.4 * s);
    cyl(0.09 * s, 0.14 * s, 0.75 * s, darkWood, x, 0.37 * s, z, {});
    cyl(0.34 * s, 0.42 * s, 0.3 * s, mat({ color: 0x6e2f2a, roughness: 0.7 }), x, 0.15 * s, z, {});
    // foliage profile: radius at height y (0.7..3.9)
    const radiusAt = (y) => Math.max(0.06, 1.42 - (y - 0.7) * 0.42);
    // dark inner core so no gaps show through
    const core = new THREE.Mesh(new THREE.ConeGeometry(1.28 * s, 3.3 * s, 18),
      mat({ color: 0x16351f, roughness: 1, flatShading: true }));
    core.position.set(x, 2.3 * s, z);
    core.castShadow = core.receiveShadow = true;
    group.add(core);
    // volumetric branch puffs in drooping tiers
    const puffGeo = new THREE.IcosahedronGeometry(1, 1);
    const greens = [0x173d22, 0x1e4a2b, 0x265434, 0x14331c, 0x2b5f38];
    const puffMats = greens.map(c => mat({ color: c, roughness: 0.96, flatShading: true }));
    const surfacePoints = [];
    for (let tier = 0; tier < 11; tier++) {
      const y = 0.78 + tier * 0.3;
      const r = radiusAt(y);
      const count = Math.max(5, Math.round(r * 13));
      for (let i = 0; i < count; i++) {
        const a = (i / count) * Math.PI * 2 + tier * 0.55 + (Math.random() - 0.5) * 0.25;
        const rr = r * (0.86 + Math.random() * 0.18);
        const px = x + Math.cos(a) * rr * s;
        const pz = z + Math.sin(a) * rr * s;
        const py = (y + (Math.random() - 0.5) * 0.12 - rr * 0.1) * s;
        const puff = new THREE.Mesh(puffGeo, puffMats[(tier + i) % puffMats.length]);
        const ps = (0.3 + Math.random() * 0.14) * s * (1.15 - tier * 0.045);
        puff.scale.set(ps * 1.5, ps * 0.72, ps * 1.5);
        puff.position.set(px, py, pz);
        puff.rotation.set(Math.random() * 0.6, a, Math.random() * 0.6);
        puff.castShadow = puff.receiveShadow = true;
        group.add(puff);
        surfacePoints.push({ px, py, pz, a, ps });
      }
    }
    // ornaments sit ON the foliage puffs, slightly embedded, with a tiny cap
    const ornamentCols = [0xb03a2e, 0xd4af37, 0xe8e0cc, 0x8e2f32, 0xf2c879, 0x7a4a6e];
    const ornamentMats = ornamentCols.map(c => mat({ color: c, roughness: 0.18, metalness: 0.75, envMapIntensity: 1.25 }));
    const capMat = mat({ color: 0xc9a24d, roughness: 0.3, metalness: 0.9 });
    const shuffled = surfacePoints.filter((_, i) => i % 2 === 0).sort(() => Math.random() - 0.5);
    shuffled.slice(0, 85).forEach((pt, i) => {
      const r = (0.066 + Math.random() * 0.024) * s;
      const ox = pt.px + Math.cos(pt.a) * pt.ps * 1.3;
      const oz = pt.pz + Math.sin(pt.a) * pt.ps * 1.3;
      const oy = pt.py - r * 0.55;
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 12), ornamentMats[i % ornamentMats.length]);
      bulb.position.set(ox, oy, oz);
      bulb.castShadow = true;
      group.add(bulb);
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.32, r * 0.38, r * 0.45, 8), capMat);
      cap.position.set(ox, oy + r * 1.05, oz);
      group.add(cap);
    });
    // warm light string spiralling on the surface
    for (let i = 0; i < 110; i++) {
      const y = 0.85 + (i / 110) * 2.95;
      const a = i * 0.62;
      const rr = radiusAt(y) * 1.14;
      const lx = x + Math.cos(a) * rr * s;
      const lz = z + Math.sin(a) * rr * s;
      const dot = new THREE.Mesh(new THREE.SphereGeometry(0.034 * s, 8, 6),
        new THREE.MeshBasicMaterial({ color: 0xffd9a0 }));
      dot.position.set(lx, y * s, lz);
      group.add(dot);
      if (i % 6 === 0) animated.treeLights.push(glowSprite(lx, y * s, lz, 0.44 * s, 0xffbe78, 0.55));
    }
    // gold ribbon garland spiralling the other way
    for (let i = 0; i < 60; i++) {
      const y = 0.95 + (i / 60) * 2.7;
      const a = -i * 0.55 + 2;
      const rr = radiusAt(y) * 1.12;
      const bead = new THREE.Mesh(new THREE.SphereGeometry(0.032 * s, 8, 6),
        mat({ color: 0xd4af37, roughness: 0.25, metalness: 0.85, envMapIntensity: 1.1 }));
      bead.position.set(x + Math.cos(a) * rr * s, y * s, z + Math.sin(a) * rr * s);
      group.add(bead);
    }
    const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.17 * s),
      mat({ color: 0xf2c879, roughness: 0.2, metalness: 0.9, emissive: 0x8a5a1a, emissiveIntensity: 0.7 }));
    star.position.set(x, 4.12 * s, z); star.scale.y = 1.5;
    group.add(star);
    glowSprite(x, 4.12 * s, z, 0.95 * s, 0xffd9a0, 0.6);
    const treeLight = new THREE.PointLight(0xffb36b, 15, 9.5, 2);
    treeLight.position.set(x, 2.1 * s, z);
    group.add(treeLight);
    animated.fires.push(treeLight);
    const giftCols = [0x8e2f32, 0x2a5c38, 0xd9c7a9, 0x37505e];
    [[-1.2, 0.6, 0.62], [1.0, 0.8, 0.5], [-0.35, 1.25, 0.44], [1.3, -0.2, 0.4], [-1.35, -0.35, 0.46]].forEach(([gx, gz, gs], i) => {
      box(gs * s, gs * 0.72 * s, gs * s, mat({ color: giftCols[i % 4], roughness: 0.55 }),
        x + gx * s, gs * 0.36 * s, z + gz * s, { ry: i * 0.5 });
      box(gs * 1.02 * s, gs * 0.16 * s, gs * 0.2 * s, gold, x + gx * s, gs * 0.74 * s, z + gz * s, { ry: i * 0.5 });
      box(gs * 0.2 * s, gs * 0.16 * s, gs * 1.02 * s, gold, x + gx * s, gs * 0.74 * s, z + gz * s, { ry: i * 0.5 });
    });
    colliders.push({ minX: x - 1.3 * s, maxX: x + 1.3 * s, minZ: z - 1.3 * s, maxZ: z + 1.3 * s });
  }
  function garland(x, y, z, length, ry = 0) {
    const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; group.add(g);
    for (let i = 0; i <= 16; i++) {
      const px = -length / 2 + (i / 16) * length;
      const sag = Math.sin((i / 16) * Math.PI) * -0.16;
      const puff = new THREE.Mesh(new THREE.SphereGeometry(0.17, 10, 8), i % 2 ? pineMat2 : pineMat);
      puff.scale.set(1.25, 0.8, 0.8);
      puff.position.set(px, sag, 0);
      g.add(puff);
      if (i % 3 === 0) {
        const berry = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6),
          mat({ color: 0xb03a2e, roughness: 0.35 }));
        berry.position.set(px, sag + 0.08, 0.1);
        g.add(berry);
      }
      if (i % 4 === 2) {
        const dot = new THREE.Mesh(new THREE.SphereGeometry(0.026, 8, 6),
          new THREE.MeshBasicMaterial({ color: 0xffd9a0 }));
        dot.position.set(px, sag - 0.04, 0.12);
        g.add(dot);
      }
    }
    return g;
  }
  function candle(x, y, z, h = 0.34) {
    cyl(0.045, 0.05, h, mat({ color: 0xf3ead8, roughness: 0.6 }), x, y + h / 2, z, {});
    const flame = new THREE.Mesh(new THREE.ConeGeometry(0.028, 0.11, 10),
      new THREE.MeshBasicMaterial({ color: 0xffc37a, transparent: true, opacity: 0.95 }));
    flame.position.set(x, y + h + 0.07, z);
    group.add(flame);
    animated.fires.push(flame);
    glowSprite(x, y + h + 0.08, z, 0.42, 0xffbe78, 0.5);
  }

  /* ---------- Furnish each room ---------- */
  for (const room of ROOMS) {
    const { x, z } = room.center;
    chandelier(room, ['hol', 'galeria', 'deviz'].includes(room.id));
    plant(x - 7.25, z - 7.25, 0.88);
    if (room.id === 'hol') {
      pedestal(room, x - 5.7, z + 3.2, '#b98a58', 'herringbone', 'Herringbone');
      pedestal(room, x + 5.7, z + 3.2, '#68452f', 'chevron', 'Chevron');
      sofa(x - 4.9, z + 6.9, Math.PI, 0x5d4030);
      christmasTree(x + 6.3, z + 6.1, 0.78);
      // columns
      for (const [cx, cz] of [[-6.4, -6.4], [6.4, -6.4], [-6.4, 6.4], [6.4, 6.4]]) {
        cyl(0.42, 0.5, WALL_H, marble, x + cx, WALL_H / 2, z + cz, { collider: true });
        cyl(0.58, 0.58, 0.28, gold, x + cx, WALL_H - 0.35, z + cz, {});
        cyl(0.58, 0.64, 0.3, marble, x + cx, 0.15, z + cz, {});
      }
    }
    if (room.id === 'lemnului') {
      pedestal(room, x - 5.1, z - 4.9, '#8a5a33', 'drept', 'Parchet masiv');
      pedestal(room, x + 5.1, z - 4.9, '#c49a68', 'drept', 'Stratificat');
      pedestal(room, x - 5.1, z + 1.9, '#b7a58e', 'drept', 'Laminat');
      pedestal(room, x + 5.1, z + 3.9, '#b98a58', 'herringbone', 'Herringbone');
      // leaning plank rack
      for (let i = 0; i < 6; i++) {
        box(0.62, 3.1, 0.09, mat({ map: woodTexture(['#8a5a33', '#b98a58', '#77563c', '#d9c7a9', '#9a5a3c', '#68452f'][i], 'drept', 256), roughness: 0.5 }),
          x - 6.9 + i * 0.72, 1.42, z + 6.9, { rx: -0.24, userData: { type: 'exhibit', roomId: room.id, label: 'Mostre de lemn' }, interactive: true });
      }
      colliders.push({ minX: x - 7.4, maxX: x - 2.8, minZ: z + 6.2, maxZ: z + 7.6 });
    }
    if (room.id === 'galeria') {
      pedestal(room, x - 5.9, z + 4.4, '#b98a58', 'herringbone', 'Schimbă modelul');
      pedestal(room, x + 5.9, z + 4.4, '#68452f', 'chevron', 'Schimbă lemnul');
      sofa(x - 4.9, z + 6.8, Math.PI, 0x2f2620);
      // rotating sample disc in centre
      cyl(1.55, 1.7, 0.22, marble, x, 0.11, z - 1.2, { collider: true });
      const disc = cyl(1.32, 1.32, 0.09, mat({ map: woodTexture('#b98a58', 'herringbone', 512), roughness: 0.32 }),
        x, 0.27, z - 1.2, { userData: { type: 'galleryDisc', roomId: room.id, label: 'Apasă: alt model' }, interactive: true });
      animated.samples.push(disc);
    }
    if (room.id === 'atelier') {
      // workbench against the north wall, west of the door
      box(4.6, 0.18, 1.5, midWood, x - 4.7, 0.95, z - 7.0, { collider: true, colliderW: 4.6, colliderD: 1.5 });
      for (const sx of [-2.05, 2.05]) box(0.18, 0.95, 1.3, darkWood, x - 4.7 + sx, 0.47, z - 7.0, {});
      for (let i = 0; i < 5; i++) {
        box(2.6, 0.09, 0.42, mat({ map: woodTexture('#b98a58', 'drept', 256), roughness: 0.55 }),
          x - 5.4, 1.1 + i * 0.1, z - 7.1, { ry: (i - 2) * 0.035 });
      }
      const saw = cyl(0.42, 0.42, 0.045, mat({ color: 0xb8bcc2, roughness: 0.3, metalness: 0.85 }),
        x - 3.1, 1.32, z - 6.9, { rx: Math.PI / 2, userData: { type: 'exhibit', roomId: room.id, label: 'Unelte profesionale' }, interactive: true });
      // plank stack along the east wall
      for (let i = 0; i < 6; i++) {
        box(0.44, 0.09, 3.4, mat({ map: woodTexture(i % 2 ? '#a97443' : '#8a5a33', 'drept', 256), roughness: 0.6 }),
          x + 7.35, 0.12 + i * 0.1, z - 4.6, { ry: (i % 3 - 1) * 0.02 });
      }
      colliders.push({ minX: x + 6.9, maxX: x + 7.8, minZ: z - 6.4, maxZ: z - 2.8 });
      animated.samples.push(saw);
      pedestal(room, x - 5.5, z + 4.9, '#77563c', 'chevron', 'Montaj precis');
      pedestal(room, x + 5.5, z + 4.9, '#b98a58', 'herringbone', 'Finisaj premium');
    }
    if (room.id === 'restaurare') {
      // before / after platforms
      const before = box(3.6, 0.22, 3.0, mat({ map: woodTexture('#7a6a55', 'mozaic', 512), roughness: 0.95 }),
        x - 3.7, 0.11, z - 4.7, { collider: true, userData: { type: 'exhibit', roomId: room.id, label: 'Înainte de rașchetare' }, interactive: true });
      const after = box(3.6, 0.22, 3.0, mat({ map: woodTexture('#a97443', 'mozaic', 512), roughness: 0.3 }),
        x + 3.7, 0.11, z - 4.7, { collider: true, userData: { type: 'exhibit', roomId: room.id, label: 'După recondiționare' }, interactive: true });
      plane(1.5, 0.44, mat({ map: signTexture('ÎNAINTE', ''), roughness: 0.6 }), x - 3.7, 0.72, z - 3.05, { rx: -0.25 });
      plane(1.5, 0.44, mat({ map: signTexture('DUPĂ', ''), roughness: 0.6 }), x + 3.7, 0.72, z - 3.05, { rx: -0.25 });
      // sander machine
      const sander = new THREE.Group(); sander.position.set(x + 3.1, 0, z + 5.7); sander.rotation.y = -0.55; group.add(sander);
      box(1.15, 0.62, 0.78, mat({ color: 0x37505e, roughness: 0.45, metalness: 0.35 }), 0, 0.48, 0,
        { parent: sander, userData: { type: 'exhibit', roomId: room.id, label: 'Mașină de rașchetat cu aspirare' }, interactive: true });
      cyl(0.3, 0.3, 0.72, blackMetal, 0, 0.3, 0.48, { parent: sander, rz: Math.PI / 2 });
      cyl(0.045, 0.045, 1.5, blackMetal, 0, 1.25, -0.55, { parent: sander, rx: 0.62 });
      colliders.push({ minX: x + 2.35, maxX: x + 3.85, minZ: z + 5.0, maxZ: z + 6.4 });
      pedestal(room, x - 5.7, z + 5.2, '#8a5a33', 'mozaic', 'Mozaic restaurat');
      pedestal(room, x + 6.1, z + 2.2, '#b98a58', 'drept', 'Lac sau ulei');
    }
    if (room.id === 'salon') {
      sofa(x - 2.95, z + 3.5, Math.PI, 0x74513a);
      sofa(x + 2.95, z + 3.5, Math.PI, 0x5d4030);
      table(x, z + 1.5, 0.95);
      // fireplace on north wall
      box(3.4, 2.5, 0.72, marble, x, 1.25, z - 7.95, { collider: true, colliderW: 3.4, colliderD: 0.9 });
      box(1.7, 1.25, 0.2, blackMetal, x, 0.78, z - 7.55, {});
      const fire = plane(1.35, 0.95, new THREE.MeshBasicMaterial({ color: 0x3a1c0d, transparent: true, opacity: 0.96 }),
        x, 0.72, z - 7.43, { receive: false });
      for (let fi = 0; fi < 5; fi++) {
        const flame = new THREE.Mesh(new THREE.ConeGeometry(0.16 - fi * 0.018, 0.72 - fi * 0.07, 12),
          new THREE.MeshBasicMaterial({ color: fi % 2 ? 0xffb84a : 0xff7a2a, transparent: true, opacity: 0.92 }));
        flame.position.set(x - 0.42 + fi * 0.21, 0.62, z - 7.36);
        group.add(flame);
        animated.fires.push(flame);
      }
      for (const lx of [-0.34, 0.05, 0.4]) {
        cyl(0.075, 0.075, 0.95, darkWood, x + lx, 0.3, z - 7.34, { rz: Math.PI / 2, ry: lx });
      }
      const fireLight = new THREE.PointLight(0xff9a4a, 26, 11, 2);
      fireLight.position.set(x, 1.1, z - 6.9); group.add(fireLight);
      animated.fires.push(fireLight);
      pedestal(room, x - 6.3, z - 1.6, '#9a5a3c', 'versailles', '25+ ani experiență');
      pedestal(room, x + 6.1, z - 5.1, '#b98a58', 'herringbone', '900+ proiecte');
      // Christmas dressing, like the greeting card
      christmasTree(x - 6.15, z - 5.6, 0.92);
      garland(x, 2.62, z - 7.5, 3.5);
      garland(x - 4.6, 4.28, z - 8.28, 2.7);
      garland(x + 4.6, 4.28, z - 8.28, 2.7);
      candle(x - 1.35, 2.5, z - 7.62, 0.4);
      candle(x + 1.35, 2.5, z - 7.62, 0.34);
      candle(x - 0.32, 0.83, z + 1.5, 0.26);
      glowSprite(x, 1.0, z - 6.7, 3.4, 0xff9a4a, 0.32);
    }
    if (room.id === 'ghid') {
      pedestal(room, x - 5.1, z - 4.9, '#d9c7a9', 'drept', 'Umiditatea șapei');
      pedestal(room, x + 5.1, z - 4.9, '#b98a58', 'herringbone', 'Încălzire în pardoseală');
      pedestal(room, x - 5.1, z + 3.6, '#68452f', 'chevron', 'Rost de dilatație');
      sofa(x + 4.6, z + 6.5, Math.PI, 0x8a6a4a);
      table(x + 4.6, z + 4.55, 0.82);
    }
    if (room.id === 'deviz') {
      desk(room, x - 4.8, z - 5.1, 0.12, 'Calculator de deviz');
      pedestal(room, x - 6.1, z + 2.7, '#68452f', 'herringbone', 'Tarife orientative');
      pedestal(room, x + 6.1, z + 2.7, '#b98a58', 'drept', 'Deviz clar');
      sofa(x + 4.7, z + 6.5, Math.PI, 0x33241a);
    }
    if (room.id === 'contact') {
      desk(room, x - 4.7, z - 5.1, 0.12, 'Recepție · 0742 702 929');
      sofa(x - 4.6, z + 6.5, Math.PI, 0x74513a);
      table(x - 4.6, z + 4.55, 0.82);
      pedestal(room, x + 5.9, z + 3.6, '#b98a58', 'versailles', 'București și Ilfov');
    }
  }

  /* ---------- Dust motes in the light ---------- */
  const dustCount = 900;
  const dustPos = new Float32Array(dustCount * 3);
  for (let i = 0; i < dustCount; i++) {
    dustPos[i * 3] = (Math.random() - 0.5) * 49;
    dustPos[i * 3 + 1] = 0.3 + Math.random() * 4.1;
    dustPos[i * 3 + 2] = (Math.random() - 0.5) * 49;
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
  const dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({
    color: 0xffe9bd, size: 0.035, transparent: true, opacity: 0.5, depthWrite: false
  }));
  group.add(dust);
  animated.dust = dust;


  /* ---------- Falling snow beyond the north windows ---------- */
  {
    const snowCount = 1400;
    const snowPos = new Float32Array(snowCount * 3);
    for (let i = 0; i < snowCount; i++) {
      snowPos[i * 3] = (Math.random() - 0.5) * 52;
      snowPos[i * 3 + 1] = Math.random() * 6;
      snowPos[i * 3 + 2] = -26.5 - Math.random() * 3.5;
    }
    const snowGeo = new THREE.BufferGeometry();
    snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPos, 3));
    const snow = new THREE.Points(snowGeo, new THREE.PointsMaterial({
      color: 0xffffff, size: 0.07, transparent: true, opacity: 0.9, depthWrite: false
    }));
    group.add(snow);
    animated.snow = snow;
  }

  function setGalleryFloor(wood, pattern) {
    const floor = roomFloors.galeria;
    if (!floor) return;
    const tex = woodTexture(wood.base, pattern.id);
    tex.repeat.set(3, 3);
    floor.material.map = tex;
    floor.material.needsUpdate = true;
  }

  function update(dt, t) {
    for (const door of doors) {
      door.open += (door.target - door.open) * Math.min(1, dt * 3.4);
      const eased = door.open * door.open * (3 - 2 * door.open);
      door.pivot.rotation.y = -eased * 1.92 * door.swing;
    }
    animated.chandeliers.forEach((g, i) => {
      g.rotation.z = Math.sin(t * 0.55 + i * 1.7) * 0.012;
      g.rotation.x = Math.cos(t * 0.48 + i * 2.1) * 0.01;
    });
    for (const fire of animated.fires) {
      if (fire.isPointLight) fire.intensity = 24 + Math.sin(t * 11) * 4 + Math.sin(t * 23.7) * 3;
      else fire.material.opacity = 0.82 + Math.sin(t * 13) * 0.1;
    }
    if (animated.snow) {
      const pos = animated.snow.geometry.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        let y = pos.getY(i) - dt * (0.55 + (i % 5) * 0.09);
        if (y < 0) y = 6;
        pos.setY(i, y);
        pos.setX(i, pos.getX(i) + Math.sin(t * 1.3 + i) * dt * 0.12);
      }
      pos.needsUpdate = true;
    }
    animated.treeLights.forEach((sp, i) => {
      sp.material.opacity = 0.34 + Math.abs(Math.sin(t * 2.2 + i * 1.7)) * 0.34;
    });
    if (animated.dust) {
      animated.dust.rotation.y = t * 0.004;
      animated.dust.position.y = Math.sin(t * 0.24) * 0.08;
    }
  }

  // Tag every mesh with its room so far rooms can be hidden (big fps win)
  group.updateMatrixWorld(true);
  const tagged = [];
  group.traverse((obj) => {
    if (!obj.isMesh && !obj.isPoints) return;
    const p = new THREE.Vector3();
    obj.getWorldPosition(p);
    const gx = Math.max(-1, Math.min(1, Math.round(p.x / ROOM_SIZE)));
    const gz = Math.max(-1, Math.min(1, Math.round(p.z / ROOM_SIZE)));
    const room = ROOMS.find(r => r.gx === gx && r.gz === gz);
    obj.userData.homeRoom = room ? room.id : 'hol';
    tagged.push(obj);
  });
  function setVisibleRooms(ids) {
    const visible = new Set(ids);
    for (const obj of tagged) obj.visible = visible.has(obj.userData.homeRoom);
  }

  return { group, doors, interactives, colliders, roomFloors, setGalleryFloor, update, setVisibleRooms };
}
