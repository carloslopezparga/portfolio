import { Group, Matrix4, SphereGeometry, TorusGeometry, CylinderGeometry, Vector3 } from "three";
import { LAND, LAND_H, LAND_W } from "../land";
import { Parts, steel } from "../solid";
import type { Make } from "../types";
import { smooth } from "../util";

const R = 2.7;
const TILT = 0.38;
const at = (lat: number, lon: number, r: number): [number, number, number] => {
  const a = (lat * Math.PI) / 180;
  const o = (lon * Math.PI) / 180;
  return [Math.cos(a) * Math.sin(o) * r, Math.sin(a) * r, Math.cos(a) * Math.cos(o) * r];
};
const MADRID: [number, number] = [40.42, -3.7];

/** La esfera de la versión anterior, ahora con continentes. Una luz encendida: Madrid. */
export const globo: Make = (n, low) => {
  const raw = atob(LAND);
  const land = (lat: number, lon: number) => {
    const i = Math.min(LAND_W - 1, Math.floor(((lon + 180) / 360) * LAND_W));
    const j = Math.min(LAND_H - 1, Math.floor(((90 - lat) / 180) * LAND_H));
    const k = j * LAND_W + i;
    return (raw.charCodeAt(k >> 3) >> (k & 7)) & 1;
  };
  const RING = 64;
  const sea = Math.floor(n * 0.12);
  const want = n - RING - 1 - sea;
  const pts: number[] = [];
  const tot = Math.floor(want / 0.292);
  const G = Math.PI * (3 - Math.sqrt(5));
  const dry: number[][] = [];
  const wet: number[][] = [];
  for (let i = 0; i < tot; i++) {
    const y = 1 - ((i + 0.5) / tot) * 2;
    const lat = (Math.asin(y) * 180) / Math.PI;
    const lon = ((((i * G * 180) / Math.PI) % 360) + 360) % 360 - 180;
    (land(lat, lon) ? dry : wet).push([lat, lon]);
  }
  const rl = low ? 0.026 : 0.0175;
  const rad: number[] = [];
  for (let i = 0; i < want; i++) {
    const q = dry[i];
    if (q) pts.push(...at(q[0], q[1], R + 0.018));
    else pts.push(0, 0, 0);
    rad.push(q ? rl : 0);
  }
  for (let i = 0; i < sea; i++) {
    const q = wet[Math.floor((i / sea) * wet.length)];
    pts.push(...at(q[0], q[1], R + 0.004));
    rad.push(0.007);
  }
  const N = want + sea;

  const spin = new Group();
  const ball = new Parts();
  ball.add(new SphereGeometry(R - 0.01, low ? 48 : 96, low ? 32 : 64), { c: "#182333", rough: 0.62, metal: 0.55 });
  const bm = steel();
  bm.u.uWipe.value.set(-3.4, 4.2);
  spin.add(ball.mesh(bm));
  const group = new Group();
  group.add(spin);
  // soporte de globo de despacho: un arco de acero con sus dos pernos
  const arm = new Parts();
  const f = { rough: 0.2 };
  arm.add(new TorusGeometry(R + 0.34, 0.045, 14, low ? 60 : 120, Math.PI).rotateZ(-Math.PI / 2), f);
  for (const s of [1, -1]) {
    arm.add(new CylinderGeometry(0.03, 0.03, 0.42, 16).translate(0, s * (R + 0.16), 0), f);
    arm.add(new SphereGeometry(0.085, 20, 14).translate(0, s * (R + 0.4), 0), f);
  }
  const am = steel();
  am.u.uWipe.value.set(-3.4, 4.6);
  const armMesh = arm.mesh(am);
  // inclinado como el eje de la Tierra y volcado hacia quien mira: Europa queda en el centro
  const axis = new Matrix4().makeRotationX(0.36).multiply(new Matrix4().makeRotationZ(-TILT));
  armMesh.applyMatrix4(axis);
  group.add(armMesh);

  const v = new Vector3();
  const rot = new Matrix4();
  // Madrid mira a la cámara, un poco por encima del centro
  const face = (t: number) => (-MADRID[1] * Math.PI) / 180 - 0.16 + Math.sin(t * 0.11) * 0.3;
  const m0 = new Vector3(...at(MADRID[0], MADRID[1], 1));
  const e1 = new Vector3(0, 1, 0).cross(m0).normalize();
  const e2 = m0.clone().cross(e1);
  return {
    group,
    mats: [bm, am],
    solids: (t) => {
      spin.rotation.set(0, 0, 0);
      rot.makeRotationY(face(t)).premultiply(axis);
      spin.setRotationFromMatrix(rot);
      bm.u.uT.value = am.u.uT.value = t;
    },
    marks: [
      {
        id: "madrid",
        from: 1.6,
        at: (t, o) => {
          rot.makeRotationY(face(t)).premultiply(axis);
          o.copy(m0).multiplyScalar(R + 0.06).applyMatrix4(rot);
        },
      },
    ],
    beads: (t, _e, { p, c }) => {
      rot.makeRotationY(face(t)).premultiply(axis);
      const m = rot.elements;
      for (let i = 0; i < N; i++) {
        const x = pts[i * 3];
        const y = pts[i * 3 + 1];
        const z = pts[i * 3 + 2];
        const j = i * 4;
        p[j] = m[0] * x + m[4] * y + m[8] * z;
        p[j + 1] = m[1] * x + m[5] * y + m[9] * z;
        p[j + 2] = m[2] * x + m[6] * y + m[10] * z;
        p[j + 3] = rad[i];
        const q = i * 3;
        c[q] = 0;
        c[q + 1] = i < want ? 0.95 : 0.5;
        c[q + 2] = 0;
      }
      // el faro y su onda
      v.copy(m0).multiplyScalar(R + 0.05).applyMatrix4(rot);
      p.set([v.x, v.y, v.z, 0.06], N * 4);
      c.set([1, 1, 1.4], N * 3);
      const w = (t / 3.2) % 1;
      for (let k = 0; k < RING; k++) {
        const a = (k / RING) * Math.PI * 2;
        const s = 0.08 + w * 0.42;
        v.copy(m0).addScaledVector(e1, Math.cos(a) * s).addScaledVector(e2, Math.sin(a) * s).normalize().multiplyScalar(R + 0.03).applyMatrix4(rot);
        p.set([v.x, v.y, v.z, 0.011 * smooth(1, 0.5, w)], (N + 1 + k) * 4);
        c.set([1, 1, 1 - w], (N + 1 + k) * 3);
      }
    },
  };
};
