import {
  AmbientLight,
  BoxGeometry,
  Box3,
  BufferGeometry,
  Color,
  DirectionalLight,
  DoubleSide,
  EdgesGeometry,
  Float32BufferAttribute,
  Group,
  LineBasicMaterial,
  LineSegments,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  MOUSE,
  OrthographicCamera,
  Plane,
  PlaneGeometry,
  Raycaster,
  Scene,
  SphereGeometry,
  Vector2,
  Vector3,
  WebGLRenderer
} from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { stationFootprint } from '@pksep/zod-shared/dist/production-model';
import type {
  ProductionModelDimensions,
  ProductionStation,
  ProductionWall,
  ProductionZone
} from '@pksep/zod-shared/dist/production-model';
import type { GridPoint } from './interface';
import type {
  ProductionSceneOptions,
  ProductionViewMode,
  SceneAnchor,
  SceneFrame,
  SceneHit,
  SceneMachine,
  ScenePalette,
  SceneViewState
} from './interface/scene';
import { createEquipmentMesh, disposeSceneObject } from './equipment-mesh';

/** Управляет только изображением и камерой; не читает API, не меняет задания или сохранённую карту. */
export class ProductionScene {
  private readonly scene = new Scene();
  private readonly camera = new OrthographicCamera(-20, 20, 16, -16, 0.1, 500);
  private readonly renderer: WebGLRenderer;
  private readonly controls: OrbitControls;
  private readonly floor = new Group();
  private readonly architecture = new Group();
  private walls: readonly ProductionWall[] = [];
  private zones: readonly ProductionZone[] = [];
  private readonly machines = new Map<string, SceneMachine>();
  private readonly raycaster = new Raycaster();
  private readonly ground = new Plane(new Vector3(0, 1, 0), 0);
  private readonly resizeObserver: ResizeObserver;
  private readonly themeObserver: MutationObserver;
  private palette: ScenePalette;
  private dimensions: ProductionModelDimensions = { columns: 20, rows: 16 };
  private mode: ProductionViewMode = '3d';
  private views: Partial<Record<ProductionViewMode, SceneViewState>> = {};
  private extent = 32;
  private size: GridPoint = { x: 1, y: 1 };
  private selectedId: string | null = null;
  private hoverStation: ProductionStation | null = null;
  private overlay: Mesh | null = null;
  private frameId = 0;
  private disposed = false;
  private initialized = false;

  /** Создаёт WebGL только в контейнере карты; тени на полу намеренно выключены. */
  constructor(
    private readonly host: HTMLElement,
    private readonly options: ProductionSceneOptions
  ) {
    this.palette = this.readPalette();
    this.renderer = new WebGLRenderer({ antialias: true, alpha: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
    this.renderer.domElement.setAttribute('aria-hidden', 'true');
    this.host.appendChild(this.renderer.domElement);
    this.renderer.domElement.addEventListener(
      'webglcontextlost',
      this.contextLost
    );
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = false;
    this.controls.maxPolarAngle = Math.PI * 0.43;
    this.controls.minPolarAngle = Math.PI * 0.06;
    this.controls.minZoom = 0.5;
    this.controls.maxZoom = 8;
    this.controls.zoomSpeed = 0.9;
    this.controls.addEventListener('change', this.invalidate);
    this.controls.addEventListener('start', this.navigationStarted);
    this.controls.addEventListener('end', this.navigationEnded);
    this.scene.add(new AmbientLight(new Color(1, 1, 1), 2));
    const light = new DirectionalLight(new Color(1, 1, 1), 2.5);
    light.position.set(-15, 25, 20);
    this.scene.add(light, this.floor, this.architecture);
    this.resizeObserver = new ResizeObserver(this.resize);
    this.resizeObserver.observe(host);
    this.themeObserver = new MutationObserver(this.themeChanged);
    this.themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class', 'style', 'data-theme']
    });
    this.themeObserver.observe(document.body, {
      attributes: true,
      attributeFilter: ['class', 'style', 'data-theme']
    });
    this.resize();
  }

  /** Палитра берётся из действующей темы системы, а не из независимого набора цветов 3D. */
  private readPalette(): ScenePalette {
    const styles = getComputedStyle(this.host);

    /** Читает вычисленный токен существующей ERP-темы. */
    const token = (name: string): Color =>
      new Color(styles.getPropertyValue(name).trim());

    return {
      body: token('--surface-overlay'),
      brand: token('--surface-brand'),
      accent: token('--text-link'),
      metal: token('--text-secondary'),
      dark: token('--text-primary'),
      border: token('--border-table'),
      floor: token('--surface-overlay')
    };
  }

  /** Смена темы обновляет только материалы сцены, сохраняя камеру и оборудование. */
  private readonly themeChanged = (): void => {
    this.palette = this.readPalette();
    const stations = [...this.machines.values()].map(item => item.station);
    this.clearMachines();
    this.setContent(this.dimensions, stations);
    this.buildFloor();
    this.setArchitecture(this.walls, this.zones);
    this.setHighlight(this.hoverStation, true);
    this.invalidate();
  };

  /** Стены показаны в разрезе, чтобы оставались видны станки; зоны лежат на полу. */
  setArchitecture(
    walls: readonly ProductionWall[] = [],
    zones: readonly ProductionZone[] = []
  ): void {
    this.walls = walls;
    this.zones = zones;
    disposeSceneObject(this.architecture);
    this.architecture.clear();
    zones.forEach(zone => {
      const mesh = new Mesh(
        new BoxGeometry(zone.width, 0.01, zone.depth),
        new MeshBasicMaterial({
          color: zone.color,
          transparent: true,
          opacity: 0.22,
          depthWrite: false
        })
      );
      mesh.position.set(
        zone.x + zone.width / 2,
        0.018,
        zone.y + zone.depth / 2
      );
      this.architecture.add(mesh);
    });
    walls.forEach(wall => {
      const mesh = new Mesh(
        new BoxGeometry(
          Math.abs(wall.x2 - wall.x1) || 0.16,
          1.25,
          Math.abs(wall.y2 - wall.y1) || 0.16
        ),
        new MeshStandardMaterial({
          color: this.palette.body.clone().lerp(this.palette.metal, 0.2),
          roughness: 0.85
        })
      );
      mesh.position.set(
        (wall.x1 + wall.x2) / 2,
        0.625,
        (wall.y1 + wall.y2) / 2
      );
      const edges = new LineSegments(
        new EdgesGeometry(mesh.geometry),
        new LineBasicMaterial({ color: this.palette.metal })
      );
      mesh.add(edges);
      this.architecture.add(mesh);
    });
    this.invalidate();
  }

  /** Изменение размеров панели не сбрасывает пользовательский обзор. */
  private readonly resize = (): void => {
    this.size = {
      x: Math.max(1, this.host.clientWidth),
      y: Math.max(1, this.host.clientHeight)
    };
    this.renderer.setSize(this.size.x, this.size.y);
    const aspect = this.size.x / this.size.y;
    this.camera.left = (-this.extent * aspect) / 2;
    this.camera.right = (this.extent * aspect) / 2;
    this.camera.top = this.extent / 2;
    this.camera.bottom = -this.extent / 2;
    this.camera.updateProjectionMatrix();
    this.invalidate();
  };

  /** Единственная связь моделей со станциями — уже существующие координаты, вид и поворот. */
  setContent(
    dimensions: ProductionModelDimensions,
    stations: ProductionStation[]
  ): void {
    const boundsChanged =
      dimensions.columns !== this.dimensions.columns ||
      dimensions.rows !== this.dimensions.rows;
    this.dimensions = { ...dimensions };
    const ids = new Set(stations.map(station => station.id));
    this.machines.forEach((item, id) => {
      if (!ids.has(id)) {
        this.scene.remove(item.model);
        disposeSceneObject(item.model);
        this.machines.delete(id);
      }
    });
    stations.forEach(station => {
      let entry = this.machines.get(station.id);
      if (
        entry &&
        (entry.station.kind !== station.kind ||
          entry.station.userId !== station.userId)
      ) {
        this.scene.remove(entry.model);
        disposeSceneObject(entry.model);
        this.machines.delete(station.id);
        entry = undefined;
      }
      if (!entry) {
        const model = createEquipmentMesh(station.kind, this.palette);
        model.userData.stationId = station.id;
        if (station.userId !== null) {
          const worker = new Mesh(
            new SphereGeometry(0.14, 12, 8),
            new MeshStandardMaterial({ color: this.palette.accent })
          );
          worker.position.set(1.25, 0.75, 0.7);
          model.add(worker);
        }
        entry = { station: { ...station }, model };
        this.machines.set(station.id, entry);
        this.scene.add(model);
      }
      entry.station = { ...station };
      const footprint = stationFootprint(station);
      entry.model.position.set(
        station.x + footprint.width / 2,
        0.035,
        station.y + footprint.depth / 2
      );
      entry.model.scale.set(station.width / 3, 1, station.depth / 2);
      entry.model.rotation.y = (station.rotation * Math.PI) / 180;
    });
    if (!this.initialized || boundsChanged) {
      this.initialized = true;
      this.buildFloor();
      this.views = {};
      this.resetView();
    }
    this.setSelected(this.selectedId);
    this.invalidate();
  }

  /** Пол — одна геометрия и одна сетка, независимо от количества ячеек. */
  private buildFloor(): void {
    this.floor.children.forEach(child => {
      if (child instanceof LineSegments) {
        child.geometry.dispose();
        (child.material as LineBasicMaterial).dispose();
      } else disposeSceneObject(child);
    });
    this.floor.clear();
    const { columns, rows } = this.dimensions;
    const floor = new Mesh(
      new BoxGeometry(columns, 0.16, rows),
      new MeshStandardMaterial({ color: this.palette.floor, roughness: 1 })
    );
    floor.position.set(columns / 2, -0.08, rows / 2);
    this.floor.add(floor);
    const points: number[] = [];
    for (let x = 0; x <= columns; x += 1)
      points.push(x, 0.008, 0, x, 0.008, rows);
    for (let z = 0; z <= rows; z += 1)
      points.push(0, 0.008, z, columns, 0.008, z);
    const grid = new BufferGeometry();
    grid.setAttribute('position', new Float32BufferAttribute(points, 3));
    this.floor.add(
      new LineSegments(
        grid,
        new LineBasicMaterial({ color: this.palette.border })
      )
    );
  }

  /** Переключение камеры не генерирует ни одного события изменения планировки. */
  setMode(mode: ProductionViewMode): void {
    if (mode === this.mode) return;

    this.views[this.mode] = {
      position: this.camera.position.clone(),
      target: this.controls.target.clone(),
      zoom: this.camera.zoom,
      extent: this.extent
    };
    this.mode = mode;
    this.controls.enableRotate = mode === '3d';
    this.controls.mouseButtons.LEFT = mode === 'top' ? MOUSE.PAN : MOUSE.ROTATE;
    this.controls.minPolarAngle = mode === 'top' ? 0 : Math.PI * 0.06;
    this.controls.maxPolarAngle = mode === 'top' ? 0 : Math.PI * 0.43;
    const saved = this.views[mode];
    if (saved) {
      this.camera.position.copy(saved.position);
      this.controls.target.copy(saved.target);
      this.camera.zoom = saved.zoom;
      this.extent = saved.extent;
      this.resize();
      this.camera.updateProjectionMatrix();
      this.controls.update();
    } else this.resetView();
    this.invalidate();
  }

  /** Вписывает всю карту с запасом для читаемых экранных плашек. */
  resetView(): void {
    const { columns, rows } = this.dimensions;
    this.extent =
      this.mode === 'top'
        ? Math.max(
            rows * 1.35,
            (columns / (this.size.x / this.size.y)) * 1.35,
            14
          )
        : Math.max((columns + rows) * 0.68, 18);
    this.controls.target.set(columns / 2, 0, rows / 2);
    const direction =
      this.mode === 'top'
        ? new Vector3(0, 1, 0.00001)
        : new Vector3(1, 1.5, 1.2).normalize();
    this.camera.position
      .copy(this.controls.target)
      .add(direction.multiplyScalar(100));
    this.camera.zoom = 1;
    this.resize();
    this.controls.update();
    this.invalidate();
  }

  /** Управление кнопками и колёсиком использует одни пределы масштаба. */
  changeZoom(factor: number): void {
    this.camera.zoom = Math.max(0.5, Math.min(8, this.camera.zoom * factor));
    this.camera.updateProjectionMatrix();
    this.controls.update();
    this.invalidate();
  }

  /** Позволяет повернуть обзор также кнопками и клавиатурой, не поворачивая оборудование. */
  orbit(angle: number): void {
    if (this.mode !== '3d') return;

    const offset = this.camera.position.clone().sub(this.controls.target);
    offset.applyAxisAngle(new Vector3(0, 1, 0), angle);
    this.camera.position.copy(this.controls.target).add(offset);
    this.controls.update();
    this.invalidate();
  }

  /** Камера и перенос оборудования не могут одновременно обрабатывать один жест. */
  setNavigationEnabled(enabled: boolean): void {
    this.controls.enabled = enabled;
  }

  /** Штатные жесты камеры фиксируют экранные плашки, не меняя обработку указателя. */
  private readonly navigationStarted = (): void => {
    this.options.onNavigationChange?.(true);
  };

  /** Конец вращения, сдвига или прокрутки разрешает окончательную раскладку плашек. */
  private readonly navigationEnded = (): void => {
    this.options.onNavigationChange?.(false);
  };

  /** Восстанавливает подсветку выбранного оборудования без изменения его данных. */
  setSelected(id: string | null): void {
    this.selectedId = id;
    if (!this.hoverStation)
      this.setHighlight(
        id ? this.machines.get(id)?.station ?? null : null,
        true,
        false
      );
    this.invalidate();
  }

  /** Подсветка свободных ячеек/призрака показывает каноническую площадь, а не тень объекта. */
  setHighlight(
    station: ProductionStation | null,
    valid: boolean,
    hover = true
  ): void {
    if (hover) this.hoverStation = station;
    if (this.overlay) {
      this.scene.remove(this.overlay);
      disposeSceneObject(this.overlay);
      this.overlay = null;
    }
    if (station) {
      const footprint = stationFootprint(station);
      this.overlay = new Mesh(
        new PlaneGeometry(footprint.width, footprint.depth),
        new MeshBasicMaterial({
          color: valid ? this.palette.accent : this.palette.dark,
          transparent: true,
          opacity: 0.18,
          side: DoubleSide,
          depthWrite: false
        })
      );
      this.overlay.rotation.x = -Math.PI / 2;
      this.overlay.add(
        new LineSegments(
          new EdgesGeometry(this.overlay.geometry),
          new LineBasicMaterial({
            color: valid ? this.palette.accent : this.palette.dark
          })
        )
      );
      this.overlay.position.set(
        station.x + footprint.width / 2,
        0.025,
        station.y + footprint.depth / 2
      );
      this.scene.add(this.overlay);
    } else if (hover && this.selectedId)
      this.setHighlight(
        this.machines.get(this.selectedId)?.station ?? null,
        true,
        false
      );
    this.invalidate();
  }

  /** Луч камеры выбирает видимый станок, а координаты пола одинаковы для обоих обзоров. */
  hit(clientX: number, clientY: number): SceneHit {
    const rect = this.host.getBoundingClientRect();
    this.raycaster.setFromCamera(
      new Vector2(
        ((clientX - rect.left) / rect.width) * 2 - 1,
        -((clientY - rect.top) / rect.height) * 2 + 1
      ),
      this.camera
    );
    const ground = this.raycaster.ray.intersectPlane(
      this.ground,
      new Vector3()
    );
    const point = ground ? { x: ground.x, y: ground.z } : null;
    const cell =
      point &&
      point.x >= 0 &&
      point.y >= 0 &&
      point.x < this.dimensions.columns &&
      point.y < this.dimensions.rows
        ? { x: Math.floor(point.x), y: Math.floor(point.y) }
        : null;
    const hits = this.raycaster.intersectObjects(
      [...this.machines.values()].map(item => item.model),
      true
    );
    let stationId: string | null = null;
    let object = hits[0]?.object;
    while (object) {
      if (typeof object.userData.stationId === 'string') {
        stationId = object.userData.stationId;
        break;
      }
      object = object.parent ?? undefined;
    }

    return { cell, ground: point, stationId };
  }

  /** Проекция переводит только экранные координаты, не преобразуя общую карту. */
  private project(point: Vector3): GridPoint & { visible: boolean } {
    const ndc = point.clone().project(this.camera);

    return {
      x: ((ndc.x + 1) * this.size.x) / 2,
      y: ((1 - ndc.y) * this.size.y) / 2,
      visible:
        ndc.z >= -1 &&
        ndc.z <= 1 &&
        ndc.x >= -1 &&
        ndc.x <= 1 &&
        ndc.y >= -1 &&
        ndc.y <= 1
    };
  }

  /** Плашки находятся в HTML-слое, поэтому их текст не уменьшается вместе с 3D-сценой. */
  private anchors(): SceneAnchor[] {
    return [...this.machines.values()].map(({ station, model }) => {
      const base = this.project(model.position);
      const top = this.project(
        model.position.clone().add(new Vector3(0, 2.35, 0))
      );
      const size = stationFootprint(station);
      const corners = [
        this.project(new Vector3(station.x, 0, station.y)),
        this.project(new Vector3(station.x + size.width, 0, station.y)),
        this.project(
          new Vector3(station.x + size.width, 0, station.y + size.depth)
        ),
        this.project(new Vector3(station.x, 0, station.y + size.depth))
      ];
      // Используем реальные габариты модели, а не одинаковый высокий параллелепипед.
      const box = new Box3().setFromObject(model);
      const bounds = [];
      for (const x of [box.min.x, box.max.x]) {
        for (const y of [box.min.y, box.max.y]) {
          for (const z of [box.min.z, box.max.z])
            bounds.push(this.project(new Vector3(x, y, z)));
        }
      }
      const left = Math.min(...bounds.map(point => point.x));
      const right = Math.max(...bounds.map(point => point.x));
      const upper = Math.min(...bounds.map(point => point.y));
      const bottom = Math.max(...bounds.map(point => point.y));

      return {
        id: station.id,
        bounds: {
          left,
          top: upper,
          width: right - left,
          height: bottom - upper
        },
        visible: base.visible,
        base: { x: base.x, y: Math.max(...corners.map(point => point.y)) + 8 },
        point: {
          x: top.x,
          y: upper
        },
        span:
          Math.max(...corners.map(point => point.x)) -
          Math.min(...corners.map(point => point.x))
      };
    });
  }

  /** На неподвижной карте нет бесконечного цикла: рисуем только изменения камеры/данных. */
  private readonly invalidate = (): void => {
    if (this.disposed || this.frameId) return;

    this.frameId = requestAnimationFrame(this.render);
  };

  /** Обновляет экранные якоря после фактической отрисовки камеры. */
  private readonly render = (): void => {
    this.frameId = 0;
    if (this.disposed) return;

    this.camera.updateMatrixWorld();
    this.scene.updateMatrixWorld(true);
    this.renderer.render(this.scene, this.camera);
    const frame: SceneFrame = {
      anchors: this.anchors(),
      zones: this.zones.map(zone => ({
        id: zone.id,
        name: zone.name,
        ...this.edge(zone.x + zone.width / 2, zone.y + 0.5)
      })),
      zoom: this.camera.zoom,
      edges: [
        {
          axis: 'columns',
          ...this.edge(this.dimensions.columns + 1, this.dimensions.rows / 2)
        },
        {
          axis: 'rows',
          ...this.edge(this.dimensions.columns / 2, this.dimensions.rows + 1)
        }
      ],
      hover: this.hoverStation
        ? this.project(this.overlay?.position ?? new Vector3())
        : null
    };
    this.options.onFrame(frame);
  };

  /** Два плюса расширения остаются привязанными к настоящим краям поля при повороте. */
  private edge(x: number, z: number): { point: GridPoint; visible: boolean } {
    const point = this.project(new Vector3(x, 0, z));

    return { point, visible: point.visible };
  }

  /** При потере WebGL редактор переключается на прежнюю карту, не теряя черновик. */
  private readonly contextLost = (event: Event): void => {
    event.preventDefault();
    this.options.onUnavailable();
  };

  /** Снятые ресурсы не остаются в GPU после смены страницы или предпросмотра. */
  private clearMachines(): void {
    this.machines.forEach(item => {
      this.scene.remove(item.model);
      disposeSceneObject(item.model);
    });
    this.machines.clear();
  }

  /** Отключает все подписки, наблюдатели и отложенные кадры сцены. */
  dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    this.resizeObserver.disconnect();
    this.themeObserver.disconnect();
    this.controls.removeEventListener('change', this.invalidate);
    this.controls.removeEventListener('start', this.navigationStarted);
    this.controls.removeEventListener('end', this.navigationEnded);
    this.controls.dispose();
    this.renderer.domElement.removeEventListener(
      'webglcontextlost',
      this.contextLost
    );
    this.clearMachines();
    disposeSceneObject(this.architecture);
    this.floor.children.forEach(child => {
      if (child instanceof LineSegments) {
        child.geometry.dispose();
        (child.material as LineBasicMaterial).dispose();
      } else disposeSceneObject(child);
    });
    if (this.overlay) disposeSceneObject(this.overlay);
    this.renderer.dispose();
    this.renderer.forceContextLoss();
    this.renderer.domElement.remove();
  }
}
