import {
  BoxGeometry,
  BufferGeometry,
  CylinderGeometry,
  Group,
  LineSegments,
  Mesh,
  MeshStandardMaterial,
  Object3D,
  SphereGeometry,
  Vector3
} from 'three';
import type { Material } from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { ProductionStationKind } from '@pksep/zod-shared/dist/production-model';
import type { ScenePalette } from './interface/scene';

/** Собирает настоящую объёмную модель внутри единого основания 3 × 2. */
export const createEquipmentMesh = (
  kind: ProductionStationKind,
  palette: ScenePalette
): Group => {
  const group = new Group();
  group.name = kind;
  const materials = [
    new MeshStandardMaterial({
      color: palette.body,
      roughness: 0.45,
      metalness: 0.16
    }),
    new MeshStandardMaterial({
      color: palette.accent,
      roughness: 0.4,
      metalness: 0.22
    }),
    new MeshStandardMaterial({
      color: palette.metal,
      roughness: 0.35,
      metalness: 0.55
    }),
    new MeshStandardMaterial({
      color: palette.dark,
      roughness: 0.45,
      metalness: 0.25
    }),
    new MeshStandardMaterial({ color: palette.brand, roughness: 0.6 }),
    new MeshStandardMaterial({
      color: palette.dark.clone().lerp(palette.accent, 0.3),
      roughness: 0.22,
      metalness: 0.3
    })
  ];

  /** Добавляет деталь с материалом из палитры ERP, без текстур, шрифтов и внешних файлов. */
  const part = (
    geometry: BufferGeometry,
    material: number,
    x: number,
    y: number,
    z: number
  ): Mesh => {
    const mesh = new Mesh(geometry, materials[material]);
    mesh.position.set(x, y, z);
    group.add(mesh);

    return mesh;
  };

  /** Корпус, стол, направляющие и панель управления используют одинаковую единицу сетки. */
  const box = (
    w: number,
    h: number,
    d: number,
    x: number,
    y: number,
    z: number,
    material = 0
  ): Mesh => part(new BoxGeometry(w, h, d), material, x, y, z);

  /** Цилиндры дают объём патрону, шпинделю, роликам и суставам робота. */
  const cylinder = (
    r: number,
    h: number,
    x: number,
    y: number,
    z: number,
    material = 2
  ): Mesh => part(new CylinderGeometry(r, r, h, 16), material, x, y, z);

  /** Панель имеет рамку, экран и физические клавиши, видимые при повороте камеры. */
  const control = (x: number, y: number, z: number): void => {
    box(0.38, 0.64, 0.16, x, y, z, 0);
    box(0.28, 0.24, 0.03, x, y + 0.12, z + 0.1, 5);
    for (let i = 0; i < 3; i += 1)
      box(0.055, 0.055, 0.035, x - 0.09 + i * 0.09, y - 0.1, z + 0.1, 1);
    box(0.1, 0.1, 0.04, x, y - 0.24, z + 0.1, 3);
  };

  /** Четыре опоры без тени на полу. */
  const legs = (top: number, wide = 1.9, deep = 1.1): void => {
    for (const x of [-wide / 2, wide / 2]) {
      for (const z of [-deep / 2, deep / 2])
        box(0.14, top, 0.14, x, top / 2, z, 2);
    }
  };

  if (kind === 'cnc') {
    box(2.65, 0.35, 1.6, 0, 0.18, 0, 2);
    box(2.65, 1.65, 1.48, 0, 1.16, -0.04);
    box(1.7, 1.05, 0.055, -0.22, 1.18, 0.73, 3);
    for (const x of [-0.64, 0.2]) {
      box(0.8, 1.05, 0.07, x, 1.18, 0.77);
      box(0.62, 0.65, 0.025, x, 1.33, 0.815, 5);
      box(0.04, 0.33, 0.06, x + 0.3, 1.05, 0.84, 2);
    }
    control(1.02, 1.35, 0.79);
    cylinder(0.05, 0.24, 1.12, 2.15, -0.4, 1);
    box(2.4, 0.09, 1.2, 0, 2.03, -0.12, 1);
  } else if (kind === 'lathe') {
    box(2.6, 0.22, 1.2, 0, 0.78, 0, 2);
    box(0.66, 0.67, 1.12, -0.9, 0.39, 0);
    box(0.55, 0.67, 1.12, 0.97, 0.39, 0);
    box(0.62, 0.85, 1.02, -0.92, 1.27, -0.05, 1);
    const chuck = cylinder(0.26, 0.2, -0.47, 1.35, -0.05);
    chuck.rotation.z = Math.PI / 2;
    for (const z of [-0.35, 0.25]) box(1.74, 0.07, 0.09, 0.3, 0.97, z, 3);
    box(0.63, 0.21, 0.96, 0.21, 1.05, 0, 0);
    box(0.22, 0.32, 0.22, 0.21, 1.3, 0, 2);
    box(0.38, 0.4, 0.55, 1.01, 1.19, -0.05);
    const shaft = cylinder(0.045, 1.33, 0.23, 1.35, -0.05);
    shaft.rotation.z = Math.PI / 2;
    const wheel = cylinder(0.15, 0.06, 0.22, 0.99, 0.57, 3);
    wheel.rotation.x = Math.PI / 2;
  } else if (kind === 'milling') {
    box(2.1, 0.28, 1.55, 0, 0.14, 0, 2);
    box(0.72, 1.95, 0.66, 0, 1.12, -0.45, 1);
    box(0.62, 0.56, 1.1, 0, 1.84, -0.05);
    cylinder(0.14, 0.5, 0, 1.51, 0.31);
    cylinder(0.055, 0.27, 0, 1.18, 0.31, 3);
    box(1.8, 0.22, 0.88, 0, 0.95, 0.15, 2);
    for (let i = 0; i < 5; i += 1)
      box(1.65, 0.025, 0.035, 0, 1.072, -0.15 + i * 0.15, 3);
    box(0.52, 0.62, 0.72, 0, 0.59, 0.14);
    control(0.92, 1.44, 0.1);
  } else if (kind === 'cutting') {
    legs(0.7, 2.1, 1.1);
    box(2.6, 0.15, 1.45, 0, 0.75, 0, 2);
    box(1.5, 0.22, 0.7, -0.2, 0.96, 0, 1);
    box(0.24, 0.88, 0.26, -0.92, 1.28, -0.18, 1);
    box(0.24, 0.88, 0.26, 0.32, 1.28, -0.18, 1);
    box(1.47, 0.22, 0.3, -0.3, 1.68, -0.18, 1);
    box(1.23, 0.03, 0.035, -0.3, 1.31, -0.01, 3);
    box(0.42, 0.18, 0.38, -0.15, 1.08, 0.17, 2);
    for (let i = 0; i < 4; i += 1) {
      const roller = cylinder(0.07, 0.93, 0.65 + i * 0.18, 0.91, 0, 2);
      roller.rotation.x = Math.PI / 2;
    }
    control(-1.05, 1.3, 0.49);
  } else if (kind === 'welding') {
    legs(0.86, 1.7, 1);
    box(1.9, 0.15, 1.24, -0.22, 0.94, 0.15, 2);
    for (let x = 0; x < 6; x += 1) {
      for (let z = 0; z < 4; z += 1)
        cylinder(0.028, 0.016, -0.95 + x * 0.27, 1.027, -0.3 + z * 0.28, 3);
    }
    cylinder(0.29, 0.55, 0.78, 0.29, -0.47, 1);
    const joints = [
      new Vector3(0.78, 0.66, -0.47),
      new Vector3(0.52, 1.65, -0.47),
      new Vector3(-0.12, 1.7, -0.21),
      new Vector3(-0.4, 1.17, 0.03)
    ];
    joints.forEach((joint, index) => {
      part(new SphereGeometry(0.14, 12, 10), 2, joint.x, joint.y, joint.z);
      const next = joints[index + 1];
      if (!next) return;

      const middle = joint.clone().add(next).multiplyScalar(0.5);
      const link = cylinder(
        0.1,
        joint.distanceTo(next),
        middle.x,
        middle.y,
        middle.z,
        1
      );
      link.quaternion.setFromUnitVectors(
        new Vector3(0, 1, 0),
        next.clone().sub(joint).normalize()
      );
    });
    box(0.42, 0.22, 0.38, -0.46, 1.13, 0.12, 0);
    box(0.42, 0.69, 0.4, 1.08, 0.39, 0.55, 1);
  } else if (kind === 'assembly') {
    legs(0.9, 2.15, 1.05);
    box(2.5, 0.15, 1.35, 0, 0.96, 0, 2);
    box(2.3, 0.84, 0.11, 0, 1.45, -0.59, 0);
    for (let i = 0; i < 6; i += 1)
      box(0.04, 0.32, 0.065, -0.8 + i * 0.3, 1.46, -0.5, i % 2 ? 1 : 3);
    box(0.68, 0.65, 1.05, -0.79, 0.5, 0, 1);
    for (let i = 0; i < 3; i += 1) {
      box(0.55, 0.02, 0.045, -0.79, 0.39 + i * 0.21, 0.56, 3);
      box(0.24, 0.03, 0.05, -0.79, 0.47 + i * 0.21, 0.58, 2);
    }
    box(0.5, 0.18, 0.38, 0.65, 1.12, 0.16, 4);
  } else if (kind === 'storage') {
    for (const x of [-1.12, 1.12]) {
      for (const z of [-0.61, 0.61]) box(0.08, 2.15, 0.08, x, 1.08, z, 1);
    }
    for (let level = 0; level < 3; level += 1) {
      box(2.35, 0.09, 1.32, 0, 0.2 + level * 0.67, 0, 2);
      for (let i = 0; i < 3; i += 1) {
        box(
          0.6,
          0.4,
          0.82,
          -0.73 + i * 0.73,
          0.45 + level * 0.67,
          0,
          (level + i) % 2 ? 4 : 0
        );
        box(0.22, 0.1, 0.01, -0.73 + i * 0.73, 0.48 + level * 0.67, 0.416, 2);
      }
    }
  } else {
    box(2.25, 0.23, 1.46, 0, 0.14, 0, 2);
    box(2.18, 1.5, 1.32, 0, 1, 0, 0);
    box(0.94, 1.15, 0.04, -0.49, 1.05, 0.69, 4);
    box(0.04, 0.28, 0.06, -0.13, 1.04, 0.74, 2);
    control(0.66, 1.23, 0.68);
    for (let i = 0; i < 5; i += 1)
      box(0.39, 0.025, 0.04, 0.64, 0.51 + i * 0.065, 0.69, 3);
    box(2.12, 0.06, 1.24, 0, 1.79, 0, 1);
  }

  // Одинаковые материалы объединяем: десятки станков не создают тысячи вызовов отрисовки.
  group.updateMatrixWorld(true);
  const parts = [...group.children];
  materials.forEach(material => {
    const geometries: BufferGeometry[] = [];
    parts.forEach(object => {
      if (object instanceof Mesh && object.material === material) {
        geometries.push(
          object.geometry.clone().applyMatrix4(object.matrixWorld)
        );
      }
    });
    if (geometries.length) {
      const merged = mergeGeometries(geometries);
      if (merged) group.add(new Mesh(merged, material));
      geometries.forEach(geometry => geometry.dispose());
    } else material.dispose();
  });
  parts.forEach(object => {
    if (object instanceof Mesh) object.geometry.dispose();
    group.remove(object);
  });

  return group;
};

/** Освобождает ресурсы снятого оборудования/сцены, включая материалы после объединения. */
export const disposeSceneObject = (object: Object3D): void => {
  const materials = new Set<Material>();
  object.traverse(child => {
    if (!(child instanceof Mesh) && !(child instanceof LineSegments)) return;

    child.geometry.dispose();
    const list = Array.isArray(child.material)
      ? child.material
      : [child.material];
    list.forEach(material => {
      materials.add(material);
    });
  });
  materials.forEach(material => material.dispose());
};
