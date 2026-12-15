import * as THREE from "three";
import "./style.css";

const $ = (id) => document.getElementById(id);
const boot = $("boot");
const hud = $("hud");
const errorScreen = $("error-screen");
const bootStatus = $("boot-status");

function showFatal(error) {
  console.error("[Project Strike boot]", error);
  $("error-message").textContent = `${error?.name || "Error"}: ${error?.message || String(error)}\n\n${error?.stack || "No stack trace available."}`;
  errorScreen.classList.remove("hidden");
  boot.classList.add("hidden");
}
window.addEventListener("error", (event) => {
  if (event.error) showFatal(event.error);
});
window.addEventListener("unhandledrejection", (event) => showFatal(event.reason));

try {
  bootStatus.textContent = "CREATING WEBGL RENDERER…";
  const canvas = $("game");
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: false,
    alpha: false,
    powerPreference: "high-performance",
    failIfMajorPerformanceCaveat: false
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setClearColor(0x07111c, 1);

  bootStatus.textContent = "BUILDING TRAINING ARENA…";
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x07111c);
  scene.fog = new THREE.Fog(0x07111c, 28, 85);

  const camera = new THREE.PerspectiveCamera(76, innerWidth / innerHeight, 0.1, 120);
  camera.rotation.order = "YXZ";

  scene.add(new THREE.HemisphereLight(0x9bdfff, 0x14202b, 1.7));
  const keyLight = new THREE.DirectionalLight(0xc5eaff, 2.0);
  keyLight.position.set(-8, 16, 7);
  scene.add(keyLight);

  const arena = new THREE.Group();
  scene.add(arena);

  const floorMat = new THREE.MeshStandardMaterial({ color: 0x1b2c3b, metalness: 0.35, roughness: 0.8 });
  const wallMat = new THREE.MeshStandardMaterial({ color: 0x263b4b, metalness: 0.35, roughness: 0.65 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x0b1722, metalness: 0.2, roughness: 0.7 });
  const cyanMat = new THREE.MeshStandardMaterial({ color: 0x20dfff, emissive: 0x007c99, emissiveIntensity: 1.8, metalness: 0.2, roughness: 0.35 });
  const orangeMat = new THREE.MeshStandardMaterial({ color: 0xffa45a, emissive: 0x9c3500, emissiveIntensity: 1.5, roughness: 0.4 });

  function addBox(parent, w, h, d, x, y, z, material) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
    mesh.position.set(x, y, z);
    parent.add(mesh);
    return mesh;
  }

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(54, 54), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.08;
  arena.add(floor);
  const grid = new THREE.GridHelper(54, 54, 0x24758b, 0x244052);
  grid.position.y = -0.04;
  arena.add(grid);

  for (let i = -1; i <= 1; i++) {
    addBox(arena, 2.6, 5, 0.8, i * 13, 2.5, -19, wallMat);
    addBox(arena, 2.6, 5, 0.8, i * 13, 2.5, 19, wallMat);
    addBox(arena, 0.8, 5, 2.6, -19, 2.5, i * 13, wallMat);
    addBox(arena, 0.8, 5, 2.6, 19, 2.5, i * 13, wallMat);
  }
  for (let x = -18; x <= 18; x += 6) addBox(arena, 0.12, 0.1, 38, x, 0.02, 0, cyanMat);
  for (let z = -18; z <= 18; z += 6) addBox(arena, 38, 0.1, 0.12, 0, 0.02, z, cyanMat);

  for (const [x, z] of [[-14,-13],[14,-13],[-14,13],[14,13],[-7,0],[7,0]]) {
    addBox(arena, 1.5, 6, 1.5, x, 3, z, darkMat);
    addBox(arena, 1.62, 0.12, 1.62, x, 5.2, z, cyanMat);
  }
  addBox(arena, 30, 0.45, 0.7, 0, 7, -20, darkMat);

  // Simple procedural player marker; a true 3D character model can replace it later.
  const player = new THREE.Group();
  scene.add(player);
  const suitMat = new THREE.MeshStandardMaterial({ color: 0x34536a, metalness: 0.45, roughness: 0.42 });
  const visorMat = new THREE.MeshStandardMaterial({ color: 0x06131d, emissive: 0x006b86, emissiveIntensity: 1.1, metalness: 0.5, roughness: 0.2 });
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.38, 0.65, 4, 8), suitMat);
  torso.position.y = 1.0;
  player.add(torso);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.25, 16, 12), suitMat);
  head.position.y = 1.75;
  player.add(head);
  const visor = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.1, 0.08), visorMat);
  visor.position.set(0, 1.77, -0.2);
  player.add(visor);
  player.position.set(0, 0, 8);

  const drones = [];
  const droneGeo = new THREE.IcosahedronGeometry(0.58, 1);
  const ringGeo = new THREE.TorusGeometry(0.78, 0.035, 6, 24);
  function makeDrone(x, z, phase) {
    const group = new THREE.Group();
    const shell = new THREE.Mesh(droneGeo, wallMat);
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.22, 14, 10), orangeMat);
    const ring = new THREE.Mesh(ringGeo, cyanMat);
    ring.rotation.x = Math.PI / 2;
    group.add(shell, core, ring);
    for (const side of [-1, 1]) {
      const fin = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.1, 0.22), darkMat);
      fin.position.x = side * 0.68;
      group.add(fin);
      const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 8), cyanMat);
      lamp.position.x = side * 0.95;
      group.add(lamp);
    }
    group.position.set(x, 2.2, z);
    scene.add(group);
    drones.push({ group, x, z, phase, tagged: false, cooldown: 0 });
  }
  makeDrone(-8, -9, 0);
  makeDrone(7, -12, 1.8);
  makeDrone(11, 3, 3.1);
  makeDrone(-10, 7, 4.5);
  makeDrone(0, -16, 2.4);

  const state = {
    started: false, paused: false, score: 0, tags: 0,
    yaw: 0, pitch: 0, view: "FPS", jumpVelocity: 0, grounded: true,
    moveX: 0, moveY: 0, keys: new Set(), lastToast: 0
  };
  const clock = new THREE.Clock();
  const fixedStep = 1 / 60;
  let accumulator = 0;
  let simTime = 0;

  function toast(message) {
    $("toast").textContent = message;
    state.lastToast = 1.0;
  }
  function updateHud() {
    $("score").textContent = `SCORE ${String(state.score).padStart(4, "0")}`;
    $("target-count").textContent = `TAGS ${String(state.tags).padStart(2, "0")} / 05`;
  }
  function setView(view) {
    state.view = view;
    player.visible = view === "TPS";
    $("view-button").textContent = view === "FPS" ? "TPS" : "FPS";
  }
  function tagTarget() {
    if (!state.started || state.paused) return;
    const ray = new THREE.Raycaster();
    ray.setFromCamera(new THREE.Vector2(0, 0), camera);
    const hits = ray.intersectObjects(drones.filter(d => !d.tagged).map(d => d.group), true);
    if (!hits.length || hits[0].distance > 32) {
      toast("NO DRONE IN SIGHT");
      return;
    }
    let root = hits[0].object;
    while (root.parent && !drones.some(d => d.group === root)) root = root.parent;
    const target = drones.find(d => d.group === root);
    if (target && !target.tagged) {
      target.tagged = true;
      target.group.visible = false;
      state.score += 100;
      state.tags += 1;
      updateHud();
      toast(state.tags === 5 ? "DRILL COMPLETE // 500 POINTS" : "+100 // DRONE TAGGED");
    }
  }

  function updatePlayer(dt) {
    const keyX = (state.keys.has("KeyD") || state.keys.has("ArrowRight") ? 1 : 0) - (state.keys.has("KeyA") || state.keys.has("ArrowLeft") ? 1 : 0);
    const keyY = (state.keys.has("KeyW") || state.keys.has("ArrowUp") ? 1 : 0) - (state.keys.has("KeyS") || state.keys.has("ArrowDown") ? 1 : 0);
    const x = state.moveX || keyX;
    const y = state.moveY || keyY;
    const forwardX = Math.sin(state.yaw), forwardZ = -Math.cos(state.yaw);
    const rightX = Math.cos(state.yaw), rightZ = Math.sin(state.yaw);
    let dx = forwardX * y + rightX * x;
    let dz = forwardZ * y + rightZ * x;
    const length = Math.hypot(dx, dz);
    if (length > 1) { dx /= length; dz /= length; }
    const speed = 5.2;
    player.position.x = THREE.MathUtils.clamp(player.position.x + dx * speed * dt, -17, 17);
    player.position.z = THREE.MathUtils.clamp(player.position.z + dz * speed * dt, -17, 17);
    if (!state.grounded) {
      player.position.y += state.jumpVelocity * dt;
      state.jumpVelocity -= 17 * dt;
      if (player.position.y <= 0) {
        player.position.y = 0;
        state.jumpVelocity = 0;
        state.grounded = true;
      }
    }
    player.rotation.y = state.yaw;
  }

  function jump() {
    if (state.started && !state.paused && state.grounded) {
      state.jumpVelocity = 6.2;
      state.grounded = false;
    }
  }

  function updateCamera(dt) {
    const eye = new THREE.Vector3(player.position.x, player.position.y + 1.62, player.position.z);
    const forward = new THREE.Vector3(Math.sin(state.yaw), 0, -Math.cos(state.yaw));
    if (state.view === "FPS") {
      camera.position.copy(eye);
      camera.rotation.set(state.pitch, state.yaw, 0);
    } else {
      const desired = eye.clone().addScaledVector(forward, -5.2).add(new THREE.Vector3(0, 1.15, 0));
      camera.position.lerp(desired, 1 - Math.pow(0.001, dt));
      camera.lookAt(eye.clone().addScaledVector(forward, 4));
    }
  }

  function fixedUpdate(dt) {
    if (!state.started || state.paused) return;
    simTime += dt;
    updatePlayer(dt);
    for (const drone of drones) {
      if (!drone.tagged) {
        drone.group.position.x = drone.x + Math.sin(simTime * 0.8 + drone.phase) * 1.8;
        drone.group.position.y = 2.2 + Math.sin(simTime * 1.5 + drone.phase) * 0.25;
        drone.group.rotation.y += dt * 0.55;
      }
    }
    if (state.lastToast > 0) {
      state.lastToast -= dt;
      if (state.lastToast <= 0) $("toast").textContent = "";
    }
  }

  function frame() {
    const dt = Math.min(clock.getDelta(), 0.1);
    if (state.started && !state.paused) {
      accumulator += dt;
      while (accumulator >= fixedStep) {
        fixedUpdate(fixedStep);
        accumulator -= fixedStep;
      }
      updateCamera(dt);
    }
    renderer.render(scene, camera);
  }
  renderer.setAnimationLoop(frame);

  function resize() {
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(innerWidth, innerHeight);
  }
  addEventListener("resize", resize);
  addEventListener("orientationchange", resize);

  addEventListener("keydown", (event) => {
    state.keys.add(event.code);
    if (event.code === "Space") { event.preventDefault(); tagTarget(); }
    if (event.code === "KeyE") jump();
    if (event.code === "KeyV") setView(state.view === "FPS" ? "TPS" : "FPS");
    if (event.code === "Escape" && state.started) togglePause();
  });
  addEventListener("keyup", (event) => state.keys.delete(event.code));
  addEventListener("blur", () => state.keys.clear());

  // Pointer-look is active on the right side; touch joystick owns the left.
  let lookId = null, lastX = 0, lastY = 0;
  canvas.addEventListener("pointerdown", (event) => {
    if (!state.started || state.paused || event.clientX < innerWidth * 0.4) return;
    lookId = event.pointerId; lastX = event.clientX; lastY = event.clientY;
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener("pointermove", (event) => {
    if (event.pointerId !== lookId) return;
    const dx = event.clientX - lastX, dy = event.clientY - lastY;
    lastX = event.clientX; lastY = event.clientY;
    state.yaw -= dx * 0.004;
    state.pitch = THREE.MathUtils.clamp(state.pitch - dy * 0.003, -1.15, 1.15);
  });
  const endLook = (event) => { if (event.pointerId === lookId) lookId = null; };
  canvas.addEventListener("pointerup", endLook);
  canvas.addEventListener("pointercancel", endLook);
  canvas.addEventListener("lostpointercapture", endLook);

  const zone = $("move-zone"), stick = $("stick");
  let stickId = null;
  function moveStick(event) {
    const rect = zone.getBoundingClientRect();
    let dx = event.clientX - (rect.left + rect.width / 2);
    let dy = event.clientY - (rect.top + rect.height / 2);
    const max = 30, len = Math.hypot(dx, dy);
    if (len > max) { dx = dx / len * max; dy = dy / len * max; }
    stick.style.transform = `translate(${dx}px, ${dy}px)`;
    state.moveX = dx / max;
    state.moveY = -dy / max;
  }
  zone.addEventListener("pointerdown", (event) => {
    if (!state.started || state.paused) return;
    stickId = event.pointerId;
    zone.setPointerCapture(event.pointerId);
    moveStick(event);
  });
  zone.addEventListener("pointermove", (event) => { if (event.pointerId === stickId) moveStick(event); });
  function releaseStick(event) {
    if (event.pointerId !== stickId) return;
    stickId = null; state.moveX = 0; state.moveY = 0;
    stick.style.transform = "translate(0,0)";
  }
  zone.addEventListener("pointerup", releaseStick);
  zone.addEventListener("pointercancel", releaseStick);
  zone.addEventListener("lostpointercapture", releaseStick);

  function togglePause() {
    if (!state.started) return;
    state.paused = !state.paused;
    $("pause-screen").classList.toggle("hidden", !state.paused);
  }
  $("start-button").addEventListener("click", () => {
    state.started = true;
    boot.classList.add("hidden");
    hud.classList.remove("hidden");
    updateHud();
    updateCamera(1 / 60);
  });
  $("tag-button").addEventListener("pointerdown", (e) => { e.preventDefault(); tagTarget(); });
  $("jump-button").addEventListener("pointerdown", (e) => { e.preventDefault(); jump(); });
  $("view-button").addEventListener("click", () => setView(state.view === "FPS" ? "TPS" : "FPS"));
  $("pause-button").addEventListener("click", togglePause);
  $("resume-button").addEventListener("click", togglePause);
  $("restart-button").addEventListener("click", () => location.reload());

  bootStatus.textContent = "READY // THREE.JS RENDERER ONLINE";
} catch (error) {
  showFatal(error);
}
