import {
  BoxGeometry, CapsuleGeometry, CatmullRomCurve3, CylinderGeometry, ExtrudeGeometry,
  Group, Mesh, MeshPhysicalMaterial, Shape, TubeGeometry, Vector3,
} from 'three';

export function buildInstrumentModels() {
  const resources = [];
  const material = (color, metalness = 0, roughness = .6) => {
    const value = new MeshPhysicalMaterial({ color, metalness, roughness, anisotropy: .26, clearcoat: .28, clearcoatRoughness: .12, envMapIntensity: 1.4 });
    resources.push(value);
    return value;
  };
  const steel = material(0xe0e7ef, .97, .14);
  const satin = material(0xaebdc9, .94, .24);
  const gold = material(0xd9ae70, .91, .18);
  const blue = material(0xb9ccd6, .96, .17);
  function add(group, geometry, surface, position, scale) {
    const mesh = new Mesh(geometry, surface);
    resources.push(geometry);
    mesh.position.set(...position);
    if (scale) mesh.scale.set(...scale);
    group.add(mesh);
    return mesh;
  }

  function tube(group, points, radius, surface, closed = false) {
    const curve = new CatmullRomCurve3(points.map(point => new Vector3(...point)), closed);
    return add(group, new TubeGeometry(curve, 40, radius, 10, closed), surface, [0, 0, 0]);
  }

  function extrusion(group, points, thickness, surface, position = [0, 0, 0]) {
    const shape = new Shape(points.map(([x, y]) => ({ x, y })));
    const bevel = Math.min(.025, thickness * .36);
    const geometry = new ExtrudeGeometry(shape, { depth: thickness, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 3 });
    geometry.translate(0, 0, -thickness / 2);
    return add(group, geometry, surface, position);
  }

  const holder = new Group();
  for (const sign of [-1, 1]) {
    const ring = Array.from({ length: 16 }, (_, index) => {
      const angle = index * Math.PI / 8;
      return [sign * .24 + Math.cos(angle) * .155, -.63 + Math.sin(angle) * .2, 0];
    });
    tube(holder, ring, .048, gold, true);
    tube(holder, [[sign * .18, -.47, 0], [sign * .14, -.25, 0], [0, .10, 0], [sign * .035, .54, .005]], .045, steel);
  }
  const pivot = add(holder, new CylinderGeometry(.085, .085, .06, 24), satin, [0, .10, .025]);
  pivot.rotation.x = Math.PI / 2;

  const scalpel = new Group();
  add(scalpel, new CapsuleGeometry(.086, .94, 5, 14), satin, [0, -.17, 0]);
  extrusion(scalpel, [[-.054, .23], [-.041, .76], [.03, .88], [.087, .75], [.085, .25]], .035, steel);
  for (let index = 0; index < 7; index++) add(scalpel, new BoxGeometry(.102, .018, .016), steel, [0, -.28 + index * .052, .083]);

  const forceps = new Group();
  const bayonet = new Group();
  for (const sign of [-1, 1]) {
    extrusion(forceps, [[0, -.70], [.115 * sign, -.51], [.152 * sign, -.04], [.058 * sign, .67], [.024 * sign, .65], [.084 * sign, -.05], [.061 * sign, -.51]], .054, blue);
    extrusion(bayonet, [[0, -.66], [.16 * sign, -.49], [.15 * sign, -.16], [.14 + .084 * sign, .13], [.15 + .042 * sign, .67], [.15 + .017 * sign, .67], [.13 + .034 * sign, .15], [.086 * sign, -.15], [.096 * sign, -.49]], .045, steel);
    for (let i = 0; i < 6; i++) {
      add(forceps, new BoxGeometry(.054, .013, .012), satin, [sign * .104, -.38 + i * .045, .039]);
    }
  }
  return { instruments: [holder, scalpel, forceps, bayonet], resources };
}
