// Merges the thousand-odd plain boxes of the Temple Mount and the monuments into a few meshes.
// Each box used to be its own draw call (and another one in the shadow pass). Here boxes that
// share a material and lie in the same area become one mesh, so the graphics chip gets a few
// dozen calls instead of about a thousand.
// The original boxes stay in memory, out of the scene, for walking collisions (player/walk.js
// keeps its own list of them), so nothing about walking changes.
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {scene} from '../core/renderer.js';
import {UB,takeBoxes} from './helpers.js';
import {texMat} from './materials.js';

const CELL = 260; // size of an area, in cubits: keeps each merged mesh small enough to be culled off screen

export function batchStaticBoxes() {
  const boxes = takeBoxes();
  const groups = new Map();
  let kept = 0;
  for (const m of boxes) {
    const mat = m.material;
    if (m.parent !== scene || !m.visible || Array.isArray(mat) || mat.transparent || m.geometry !== UB ||
        m.rotation.x || m.rotation.y || m.rotation.z) { kept++; continue }
    // textured stone: bake the texture repeat into the box's own coordinates, so boxes of every size share one material
    const tex = mat.userData.tex;
    const base = tex ? texMat(tex.kind, 1, 1) : mat;
    const cx = Math.floor(m.position.x / CELL), cz = Math.floor(m.position.z / CELL);
    const key = base.uuid + (m.castShadow ? 'c' : 'n') + cx + ',' + cz;
    let g = groups.get(key);
    if (!g) groups.set(key, g = { mat: base, cast: m.castShadow, list: [] });
    g.list.push({ m, rx: tex ? tex.rx : 1, ry: tex ? tex.ry : 1 });
  }
  let made = 0;
  for (const g of groups.values()) {
    if (g.list.length < 2) { kept += g.list.length; continue }
    const geos = g.list.map(({ m, rx, ry }) => {
      m.updateMatrix();
      const geo = UB.clone().applyMatrix4(m.matrix);
      if (rx !== 1 || ry !== 1) { const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * rx, uv.getY(i) * ry) }
      return geo;
    });
    const merged = mergeGeometries(geos);
    geos.forEach(x => x.dispose());
    const mesh = new THREE.Mesh(merged, g.mat);
    mesh.castShadow = g.cast; mesh.receiveShadow = true; mesh.matrixAutoUpdate = false;
    mesh.name = 'boxes';
    scene.add(mesh);
    for (const { m } of g.list) { m.updateMatrixWorld(true); scene.remove(m) }
    made++;
  }
  return { boxes: boxes.length, meshes: made, kept };
}
