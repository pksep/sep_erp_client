import type { Color, Group, Vector3 } from 'three';
import type { ProductionStation } from '@pksep/zod-shared/dist/production-model';
import type { GridPoint } from './index';

export type ProductionViewMode = '3d' | 'top';

export interface ScenePalette {
  body: Color;
  brand: Color;
  accent: Color;
  metal: Color;
  dark: Color;
  border: Color;
  floor: Color;
}

export interface SceneAnchor {
  id: string;
  point: GridPoint;
  base: GridPoint;
  visible: boolean;
  span: number;
  bounds?: SceneRectangle;
}

export interface SceneRectangle {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface SceneLabel extends SceneAnchor {
  left: number;
  top: number;
  width: number;
  height: number;
  compact: boolean;
}

export interface SceneFrame {
  zones?: { id: string; name: string; point: GridPoint; visible: boolean }[];
  anchors: SceneAnchor[];
  edges: { axis: 'columns' | 'rows'; point: GridPoint; visible: boolean }[];
  hover: GridPoint | null;
  zoom: number;
}

export interface SceneHit {
  stationId: string | null;
  cell: GridPoint | null;
  ground: GridPoint | null;
}

export interface SceneGesture {
  pointerId: number;
  stationId: string | null;
  start: GridPoint;
  offset: GridPoint;
  moved: boolean;
  candidate: ProductionStation | null;
}

export interface SceneViewState {
  position: Vector3;
  target: Vector3;
  zoom: number;
  extent: number;
}

export interface SceneMachine {
  station: ProductionStation;
  model: Group;
}

export interface ProductionSceneOptions {
  onFrame: (frame: SceneFrame) => void;
  onUnavailable: () => void;
  onNavigationChange?: (active: boolean) => void;
}
