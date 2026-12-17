// Project Strike — Vanguard operator
// Modular procedural Three.js model. Facing direction: -Z. Pivot: feet.\n// Vanguard visual revision v0.2.
export function createVanguardModel(THREE) {
  const root = new THREE.Group();
  root.name = "Operator_Vanguard";

  const fabric = new THREE.MeshStandardMaterial({ color: 0x20272b, roughness: 0.88, metalness: 0.06 });
  const darkFabric = new THREE.MeshStandardMaterial({ color: 0x11171b, roughness: 0.96 });
  const camo = new THREE.MeshStandardMaterial({ color: 0x293238, roughness: 0.92 });
  const armor = new THREE.MeshStandardMaterial({ color: 0x303a40, roughness: 0.52, metalness: 0.34 });
  const armorEdge = new THREE.MeshStandardMaterial({ color: 0x59666e, roughness: 0.43, metalness: 0.46 });
  const rubber = new THREE.MeshStandardMaterial({ color: 0x090c0e, roughness: 1.0 });
  const visor = new THREE.MeshStandardMaterial({ color: 0xff8a18, emissive: 0xff5400, emissiveIntensity: 1.35, metalness: 0.28, roughness: 0.22 });
  const orange = new THREE.MeshStandardMaterial({ color: 0xff7b16, emissive: 0xb83b00, emissiveIntensity: 0.65, metalness: 0.25, roughness: 0.42 });
  const insignia = new THREE.MeshStandardMaterial({ color: 0xe7e9e7, roughness: 0.72, metalness: 0.12, side: THREE.DoubleSide });

  const addBox = (parent, w, h, d, x, y, z, material) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
    mesh.position.set(x, y, z); parent.add(mesh); return mesh;
  };
  const addSphere = (parent, rx, ry, rz, x, y, z, material, detail = 12) => {
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(1, detail, Math.max(8, detail - 2)), material);
    mesh.scale.set(rx, ry, rz); mesh.position.set(x, y, z); parent.add(mesh); return mesh;
  };
  const addSegment = (parent, a, b, radius, material) => {
    const start = new THREE.Vector3(...a), end = new THREE.Vector3(...b);
    const direction = new THREE.Vector3().subVectors(end, start), length = direction.length();
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.94, radius, length, 10, 1), material);
    mesh.position.copy(start).add(end).multiplyScalar(0.5);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize());
    parent.add(mesh);
    addSphere(parent, radius, radius, radius, ...a, material, 10);
    addSphere(parent, radius * 0.96, radius * 0.96, radius * 0.96, ...b, material, 10);
    return mesh;
  };
  const addPlate = (parent, points, depth, x, y, z, material) => {
    const shape = new THREE.Shape(); shape.moveTo(points[0][0], points[0][1]);
    for (let i = 1; i < points.length; i++) shape.lineTo(points[i][0], points[i][1]);
    shape.closePath();
    const geometry = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelSegments: 2, steps: 1, bevelSize: 0.012, bevelThickness: 0.012 });
    geometry.computeVertexNormals();
    const mesh = new THREE.Mesh(geometry, material); mesh.position.set(x, y, z); parent.add(mesh); return mesh;
  };

  // Torso and neck seal.
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.315, 0.55, 7, 16), fabric);
  torso.position.set(0, 1.16, 0); torso.scale.set(1.04, 1.0, 0.96); root.add(torso);
  const neckSeal = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.17, 0.19, 12), rubber);
  neckSeal.position.set(0, 1.67, 0); root.add(neckSeal);

  // Angular chest armour, abdominal panels and carrier.
  addPlate(root, [[-0.29, 0.22], [0.29, 0.22], [0.33, -0.13], [0.19, -0.25], [-0.19, -0.25], [-0.33, -0.13]], 0.075, 0, 1.34, -0.285, armor);
  addPlate(root, [[-0.235, 0.14], [0.235, 0.14], [0.20, -0.02], [0, -0.10], [-0.20, -0.02]], 0.018, 0, 1.39, -0.365, armorEdge);
  addBox(root, 0.48, 0.13, 0.075, 0, 0.99, -0.29, armor);
  addBox(root, 0.42, 0.045, 0.08, 0, 0.91, -0.30, armorEdge);

  // Raised collar, pectoral overlays and segmented abdominal protection.
  addBox(root, 0.42, 0.075, 0.105, 0, 1.625, -0.225, armorEdge);
  addBox(root, 0.30, 0.045, 0.035, 0, 1.64, -0.285, armor);
  for (const side of [-1, 1]) {
    const pectoral = addPlate(
      root,
      [[-0.135, 0.075], [0.135, 0.075], [0.12, -0.055], [0.02, -0.09], [-0.12, -0.045]],
      0.025, side * 0.145, 1.49, -0.365, armorEdge
    );
    pectoral.rotation.y = side * -0.08;
    addBox(root, 0.19, 0.045, 0.035, side * 0.145, 1.285, -0.365, armor);
  }
  addBox(root, 0.34, 0.055, 0.045, 0, 0.865, -0.325, armorEdge);
  // Harness and four separate chest pouches.
  addSegment(root, [-0.25, 1.57, -0.20], [-0.12, 1.06, -0.31], 0.035, darkFabric);
  addSegment(root, [0.25, 1.57, -0.20], [0.12, 1.06, -0.31], 0.035, darkFabric);
  for (const x of [-0.225, -0.075, 0.075, 0.225]) {
    addBox(root, 0.125, 0.205, 0.12, x, 1.105, -0.385, darkFabric);
    addBox(root, 0.105, 0.035, 0.025, x, 1.205, -0.449, armorEdge);
    addBox(root, 0.04, 0.018, 0.014, x, 1.045, -0.45, rubber);
  }
  addBox(root, 0.13, 0.22, 0.12, -0.245, 1.48, -0.34, armor);
  addBox(root, 0.085, 0.075, 0.035, -0.245, 1.565, -0.412, armorEdge);
  addSegment(root, [-0.29, 1.58, -0.10], [-0.31, 1.82, -0.04], 0.012, armorEdge);
  addBox(root, 0.035, 0.075, 0.025, 0.255, 1.43, -0.37, orange);

  // Shoulder shells and the white geometric left-shoulder insignia.
  for (const side of [-1, 1]) {
    addSphere(root, 0.225, 0.16, 0.245, side * 0.425, 1.49, 0, armor, 18);
    addSphere(root, 0.185, 0.105, 0.20, side * 0.425, 1.52, -0.065, armorEdge, 16);
    addBox(root, 0.12, 0.035, 0.12, side * 0.405, 1.37, -0.015, darkFabric);
  }
  // Layered shoulder shells: raised outer rims and inset armour panels.
  for (const side of [-1, 1]) {
    const rim = addBox(root, 0.255, 0.045, 0.205, side * 0.425, 1.585, -0.025, armorEdge);
    rim.rotation.z = side * -0.10;
    const inset = addBox(root, 0.19, 0.035, 0.145, side * 0.425, 1.605, -0.035, armor);
    inset.rotation.z = side * -0.10;
    addBox(root, 0.115, 0.045, 0.12, side * 0.425, 1.385, -0.055, darkFabric);
  }
  const badgeShape = new THREE.Shape();
  badgeShape.moveTo(-0.085, 0.045); badgeShape.lineTo(0.085, 0.045);
  badgeShape.lineTo(0.015, -0.035); badgeShape.lineTo(0, -0.105);
  badgeShape.lineTo(-0.015, -0.035); badgeShape.closePath();
  const badge = new THREE.Mesh(new THREE.ShapeGeometry(badgeShape), insignia);
  badge.position.set(-0.405, 1.53, -0.211); root.add(badge);

  // Separate upper arms, elbows, forearms, bracers and gloves.
  for (const side of [-1, 1]) {
    const shoulder = [side * 0.43, 1.43, 0.015], elbow = [side * 0.53, 1.11, -0.015], wrist = [side * 0.57, 0.82, -0.065];
    addSegment(root, shoulder, elbow, 0.115, fabric);
    addSegment(root, elbow, wrist, 0.098, fabric);
    addSphere(root, 0.12, 0.105, 0.12, ...elbow, armor);
    const forearm = addBox(root, 0.205, 0.265, 0.155, side * 0.555, 0.98, -0.09, armor);
    forearm.rotation.z = side * -0.12;
    addBox(root, 0.17, 0.045, 0.17, side * 0.555, 1.105, -0.09, armorEdge);
    addBox(root, 0.15, 0.11, 0.17, side * 0.585, 0.77, -0.09, rubber);
    addBox(root, 0.14, 0.09, 0.13, side * 0.585, 0.705, -0.115, darkFabric);
    addBox(root, 0.035, 0.025, 0.025, side * 0.555, 0.99, -0.177, orange);
  }

  // Additional elbow caps and layered forearm shells.
  for (const side of [-1, 1]) {
    const elbowCap = addBox(root, 0.17, 0.12, 0.055, side * 0.53, 1.105, -0.105, armorEdge);
    elbowCap.rotation.z = side * -0.12;
    const forearmInset = addBox(root, 0.12, 0.12, 0.025, side * 0.555, 0.985, -0.177, armor);
    forearmInset.rotation.z = side * -0.12;
    addBox(root, 0.17, 0.035, 0.035, side * 0.585, 0.735, -0.16, armorEdge);
  }

  // Belt, buckle, utility pouches and rear backpack.
  addBox(root, 0.66, 0.105, 0.34, 0, 0.755, 0, darkFabric);
  addBox(root, 0.13, 0.105, 0.035, 0, 0.755, -0.185, armorEdge);
  addBox(root, 0.07, 0.055, 0.025, 0, 0.755, -0.21, orange);
  addBox(root, 0.14, 0.18, 0.16, -0.34, 0.72, -0.01, armor);
  addBox(root, 0.14, 0.18, 0.16, 0.34, 0.72, -0.01, armor);
  addBox(root, 0.14, 0.13, 0.13, 0, 0.67, 0.20, darkFabric);
  addBox(root, 0.39, 0.45, 0.19, 0, 1.30, 0.275, darkFabric);
  addBox(root, 0.31, 0.22, 0.07, 0, 1.39, 0.39, armor);
  addBox(root, 0.09, 0.24, 0.06, -0.22, 1.30, 0.20, armor);
  addBox(root, 0.09, 0.24, 0.06, 0.22, 1.30, 0.20, armor);

  // Legs, reinforced knees, shin guards, boots and thigh pouches.
  for (const side of [-1, 1]) {
    const hip = [side * 0.18, 0.69, 0.015], knee = [side * 0.205, 0.365, -0.005], ankle = [side * 0.215, 0.13, 0.005];
    addSegment(root, hip, knee, 0.145, fabric); addSegment(root, knee, ankle, 0.112, fabric);
    addSphere(root, 0.145, 0.12, 0.13, ...knee, armor);
    addBox(root, 0.205, 0.235, 0.075, side * 0.205, 0.37, -0.105, armor);
    addBox(root, 0.17, 0.045, 0.025, side * 0.205, 0.37, -0.15, armorEdge);
    addBox(root, 0.18, 0.32, 0.105, side * 0.215, 0.205, -0.085, armor);
    addBox(root, 0.15, 0.045, 0.025, side * 0.215, 0.315, -0.145, armorEdge);
    addBox(root, 0.265, 0.155, 0.37, side * 0.215, 0.09, -0.105, rubber);
    addBox(root, 0.23, 0.055, 0.12, side * 0.215, 0.045, -0.265, armor);
    addBox(root, 0.14, 0.20, 0.13, side * 0.315, 0.56, -0.01, darkFabric);
    addBox(root, 0.15, 0.045, 0.025, side * 0.315, 0.64, -0.085, armorEdge);
    addBox(root, 0.15, 0.035, 0.025, side * 0.315, 0.49, -0.085, armorEdge);
    addBox(root, 0.018, 0.22, 0.09, side * 0.27, 0.56, -0.07, camo);
  }

  // Layered thigh plates, boot ankle collars and reinforced toe caps.
  for (const side of [-1, 1]) {
    const thighPlate = addBox(root, 0.205, 0.19, 0.055, side * 0.205, 0.565, -0.105, armor);
    thighPlate.rotation.z = side * -0.035;
    addBox(root, 0.16, 0.035, 0.025, side * 0.205, 0.625, -0.14, armorEdge);
    addBox(root, 0.22, 0.065, 0.10, side * 0.215, 0.155, -0.095, armorEdge);
    addBox(root, 0.22, 0.045, 0.11, side * 0.215, 0.105, -0.245, rubber);
  }

  // Fully concealed helmet with side modules, amber visor and lower faceplate.
  addSphere(root, 0.255, 0.265, 0.245, 0, 1.89, 0.005, armor, 22);
  addSphere(root, 0.225, 0.13, 0.205, 0, 2.055, 0.025, armorEdge, 16);
  addBox(root, 0.37, 0.085, 0.11, 0, 2.105, -0.045, armor);
  addBox(root, 0.49, 0.145, 0.10, 0, 1.925, -0.205, rubber);
  addBox(root, 0.395, 0.095, 0.045, 0, 1.925, -0.267, visor);
  addBox(root, 0.425, 0.035, 0.035, 0, 1.866, -0.278, armorEdge);
  addPlate(root, [[-0.17, 0.09], [0.17, 0.09], [0.13, -0.09], [0, -0.16], [-0.13, -0.09]], 0.065, 0, 1.77, -0.22, armor);
  for (const side of [-1, 1]) {
    addBox(root, 0.09, 0.19, 0.17, side * 0.235, 1.88, 0.015, armor);
    addBox(root, 0.035, 0.055, 0.035, side * 0.252, 1.91, -0.085, orange);
    addBox(root, 0.11, 0.045, 0.11, side * 0.20, 1.73, -0.015, rubber);
  }
  addBox(root, 0.10, 0.045, 0.07, 0, 2.16, 0.055, rubber);
  addBox(root, 0.045, 0.025, 0.045, 0, 2.165, 0.055, armorEdge);

  for (const side of [-1, 1]) {
    addSphere(root, 0.018, 0.018, 0.018, side * 0.285, 1.27, -0.365, armorEdge, 8);
    addSphere(root, 0.016, 0.016, 0.016, side * 0.33, 0.755, -0.19, orange, 8);
  }

  root.traverse(object => {
    if (object.isMesh) { object.castShadow = true; object.receiveShadow = true; }
  });
  return root;
}
