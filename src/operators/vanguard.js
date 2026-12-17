// Project Strike — Vanguard operator v0.3
// Modular procedural model; facing direction -Z; feet pivot at y=0.
// Geometry remains compatible with the existing createVanguardModel(THREE) call.
export function createVanguardModel(THREE) {
  const root = new THREE.Group();
  root.name = "Operator_Vanguard";
  // Standardize Vanguard to a 1.9 m game-world height while keeping the feet pivot.
  root.scale.setScalar(0.88);

  const material = (color, roughness = 0.8, metalness = 0.08, emissive = 0x000000, intensity = 0) =>
    new THREE.MeshStandardMaterial({ color, roughness, metalness, emissive, emissiveIntensity: intensity });
  const fabric = material(0x171e23, 0.96);
  const fabric2 = material(0x252e34, 0.92);
  const armor = material(0x303a40, 0.58, 0.28);
  const armorDark = material(0x20282e, 0.72, 0.18);
  const edge = material(0x59666d, 0.48, 0.42);
  const rubber = material(0x090d10, 1);
  const orange = material(0xff7918, 0.35, 0.2, 0xb94300, 0.7);
  const visor = material(0xff8b20, 0.2, 0.35, 0xff4b00, 1.5);
  const white = material(0xe6e9e8, 0.7, 0.12);

  const box = (parent, w, h, d, x, y, z, mat, bevel = false) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    mesh.position.set(x, y, z);
    parent.add(mesh);
    return mesh;
  };
  const sphere = (parent, sx, sy, sz, x, y, z, mat, detail = 12) => {
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(1, detail, Math.max(8, detail - 2)), mat);
    mesh.scale.set(sx, sy, sz);
    mesh.position.set(x, y, z);
    parent.add(mesh);
    return mesh;
  };
  const cylinder = (parent, rt, rb, h, x, y, z, mat, sides = 10) => {
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, sides), mat);
    mesh.position.set(x, y, z);
    parent.add(mesh);
    return mesh;
  };
  const segment = (parent, a, b, radius, mat) => {
    const start = new THREE.Vector3(...a), end = new THREE.Vector3(...b);
    const direction = new THREE.Vector3().subVectors(end, start);
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.94, radius, direction.length(), 10), mat);
    mesh.position.copy(start).add(end).multiplyScalar(0.5);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize());
    parent.add(mesh);
    sphere(parent, radius, radius, radius, ...a, mat, 10);
    sphere(parent, radius, radius, radius, ...b, mat, 10);
    return mesh;
  };

  // Core suit and neck seal.
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.30, 0.54, 7, 14), fabric);
  torso.position.set(0, 1.16, 0);
  torso.scale.set(1.03, 1, 0.94);
  root.add(torso);
  cylinder(root, 0.145, 0.16, 0.17, 0, 1.66, 0, rubber, 12);

  // Compact plate carrier with layered chest and abdominal protection.
  box(root, 0.57, 0.48, 0.12, 0, 1.34, -0.285, armor);
  box(root, 0.49, 0.32, 0.035, 0, 1.405, -0.36, armorDark);
  box(root, 0.42, 0.055, 0.045, 0, 1.625, -0.285, edge);
  for (const side of [-1, 1]) {
    const p = box(root, 0.225, 0.19, 0.055, side * 0.135, 1.49, -0.375, edge);
    p.rotation.y = side * -0.07;
    box(root, 0.19, 0.045, 0.035, side * 0.135, 1.285, -0.36, armor);
  }
  // Four distinct magazine pouches and fastening tabs.
  for (const x of [-0.225, -0.075, 0.075, 0.225]) {
    box(root, 0.125, 0.19, 0.12, x, 1.105, -0.385, fabric2);
    box(root, 0.105, 0.035, 0.025, x, 1.20, -0.45, edge);
    box(root, 0.035, 0.018, 0.014, x, 1.035, -0.45, rubber);
  }
  // Harness straps and side utility pouch.
  segment(root, [-0.25, 1.57, -0.19], [-0.12, 1.03, -0.30], 0.026, rubber);
  segment(root, [0.25, 1.57, -0.19], [0.12, 1.03, -0.30], 0.026, rubber);
  box(root, 0.13, 0.22, 0.13, -0.30, 1.43, -0.30, armorDark);
  box(root, 0.07, 0.065, 0.025, -0.30, 1.51, -0.375, edge);
  box(root, 0.07, 0.13, 0.10, 0.30, 1.42, -0.02, fabric2);

  // Belt and rear pack. Pack is deliberately compact to keep the silhouette clean.
  box(root, 0.65, 0.105, 0.31, 0, 0.755, 0, rubber);
  box(root, 0.13, 0.10, 0.035, 0, 0.755, -0.17, edge);
  box(root, 0.055, 0.05, 0.02, 0, 0.755, -0.195, orange);
  box(root, 0.15, 0.18, 0.15, -0.34, 0.72, 0, armorDark);
  box(root, 0.15, 0.18, 0.15, 0.34, 0.72, 0, armorDark);
  box(root, 0.37, 0.42, 0.18, 0, 1.30, 0.275, fabric2);
  box(root, 0.29, 0.20, 0.075, 0, 1.39, 0.39, armor);
  box(root, 0.24, 0.32, 0.07, 0, 1.31, 0.405, edge);
  box(root, 0.18, 0.12, 0.06, 0, 1.10, 0.39, armorDark);
  for (const side of [-1, 1]) {
    box(root, 0.075, 0.26, 0.13, side * 0.19, 1.29, 0.42, armor);
    box(root, 0.08, 0.13, 0.10, side * 0.20, 1.10, 0.39, fabric);
  }
  box(root, 0.16, 0.04, 0.025, 0, 1.16, 0.49, edge);

  // Shoulder shells: narrower profile, inset top plates and restrained insignia.
  for (const side of [-1, 1]) {
    sphere(root, 0.185, 0.135, 0.205, side * 0.405, 1.49, 0, armor, 16);
    sphere(root, 0.15, 0.085, 0.165, side * 0.405, 1.52, -0.055, edge, 14);
    const rim = box(root, 0.22, 0.04, 0.18, side * 0.405, 1.575, -0.025, edge);
    rim.rotation.z = side * -0.09;
    const inset = box(root, 0.17, 0.03, 0.13, side * 0.405, 1.595, -0.035, armor);
    inset.rotation.z = side * -0.09;
    box(root, 0.105, 0.035, 0.10, side * 0.405, 1.385, -0.045, rubber);
  }
  // Geometric white insignia on the operator's left shoulder.
  const badgeShape = new THREE.Shape();
  badgeShape.moveTo(-0.075, 0.04); badgeShape.lineTo(0.075, 0.04);
  badgeShape.lineTo(0.012, -0.035); badgeShape.lineTo(0, -0.09);
  badgeShape.lineTo(-0.012, -0.035); badgeShape.closePath();
  const badge = new THREE.Mesh(new THREE.ShapeGeometry(badgeShape), white);
  badge.position.set(-0.405, 1.53, -0.19);
  root.add(badge);

  // Arms, elbow caps, forearm guards and gloves.
  for (const side of [-1, 1]) {
    const shoulder = [side * 0.42, 1.43, 0.01];
    const elbow = [side * 0.51, 1.10, -0.015];
    const wrist = [side * 0.55, 0.82, -0.06];
    segment(root, shoulder, elbow, 0.105, fabric);
    segment(root, elbow, wrist, 0.09, fabric);
    sphere(root, 0.105, 0.09, 0.11, ...elbow, armorDark);
    const guard = box(root, 0.18, 0.25, 0.145, side * 0.54, 0.97, -0.085, armor);
    guard.rotation.z = side * -0.11;
    box(root, 0.15, 0.04, 0.16, side * 0.54, 1.095, -0.085, edge);
    box(root, 0.14, 0.105, 0.15, side * 0.57, 0.77, -0.08, rubber);
    box(root, 0.13, 0.075, 0.13, side * 0.57, 0.70, -0.10, fabric2);
    box(root, 0.03, 0.022, 0.02, side * 0.54, 0.98, -0.165, orange);
  }

  // Legs, layered thigh panels, knee guards and reinforced boots.
  for (const side of [-1, 1]) {
    const hip = [side * 0.18, 0.69, 0.015];
    const knee = [side * 0.20, 0.365, -0.005];
    const ankle = [side * 0.21, 0.13, 0.005];
    segment(root, hip, knee, 0.135, fabric);
    segment(root, knee, ankle, 0.105, fabric);
    box(root, 0.19, 0.17, 0.055, side * 0.20, 0.56, -0.105, armorDark);
    box(root, 0.17, 0.22, 0.075, side * 0.20, 0.365, -0.105, armor);
    box(root, 0.14, 0.035, 0.025, side * 0.20, 0.37, -0.15, edge);
    box(root, 0.16, 0.29, 0.085, side * 0.21, 0.205, -0.075, armorDark);
    box(root, 0.14, 0.035, 0.025, side * 0.21, 0.31, -0.12, edge);
    box(root, 0.245, 0.14, 0.34, side * 0.21, 0.085, -0.10, rubber);
    box(root, 0.205, 0.045, 0.11, side * 0.21, 0.045, -0.245, armor);
    box(root, 0.13, 0.17, 0.12, side * 0.30, 0.56, -0.01, fabric2);
    box(root, 0.13, 0.035, 0.025, side * 0.30, 0.62, -0.08, edge);
  }

  // Helmet, concealed lower face, amber visor and side comms modules.
  sphere(root, 0.245, 0.255, 0.235, 0, 1.89, 0.005, armor, 20);
  sphere(root, 0.215, 0.115, 0.19, 0, 2.045, 0.025, edge, 16);
  box(root, 0.36, 0.075, 0.10, 0, 2.095, -0.045, armor);
  box(root, 0.465, 0.14, 0.095, 0, 1.925, -0.195, rubber);
  box(root, 0.38, 0.09, 0.04, 0, 1.925, -0.255, visor);
  box(root, 0.41, 0.03, 0.03, 0, 1.865, -0.265, edge);
  box(root, 0.25, 0.17, 0.10, 0, 1.765, -0.19, armorDark);
  for (const side of [-1, 1]) {
    box(root, 0.085, 0.18, 0.15, side * 0.225, 1.88, 0.015, armor);
    box(root, 0.03, 0.05, 0.03, side * 0.245, 1.91, -0.075, orange);
    box(root, 0.095, 0.04, 0.10, side * 0.19, 1.73, -0.01, rubber);
  }
  box(root, 0.09, 0.04, 0.06, 0, 2.145, 0.05, rubber);
  box(root, 0.04, 0.02, 0.035, 0, 2.15, 0.05, edge);

  root.traverse((object) => {
    if (object.isMesh) {
      object.castShadow = true;
      object.receiveShadow = true;
    }
  });
  return root;
}
