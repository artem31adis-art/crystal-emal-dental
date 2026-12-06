import { useEffect, useRef, useState } from 'react';
import { Move, RotateCcw } from 'lucide-react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

function createMillingModel() {
  const model = new THREE.Group();
  const base = new THREE.MeshStandardMaterial({ color: '#303b46', metalness: 0.38, roughness: 0.44 });
  const metal = new THREE.MeshStandardMaterial({ color: '#9aaab6', metalness: 0.45, roughness: 0.3 });
  const ceramic = new THREE.MeshStandardMaterial({ color: '#d3dde2', roughness: 0.36 });
  const enamel = new THREE.MeshPhysicalMaterial({
    color: '#f1f3eb', roughness: 0.29, clearcoat: 0.48,
  });
  const guide = new THREE.LineBasicMaterial({ color: '#4387bf', transparent: true, opacity: 0.85 });

  const clampPlate = new THREE.Mesh(new THREE.CylinderGeometry(1.68, 1.77, 0.24, 64), base);
  clampPlate.position.y = -0.75;
  model.add(clampPlate);

  // The cavity in the ceramic blank follows the outer contour of the restoration.
  const blankShape = new THREE.Shape();
  blankShape.absarc(0, 0, 1.52, 0, Math.PI * 2, false);
  const pocket = new THREE.Path();
  const pocketX = -0.42;
  pocket.moveTo(pocketX + 0.6, 0);
  pocket.bezierCurveTo(pocketX + 0.62, -0.57, pocketX + 0.21, -0.54, pocketX - 0.04, -0.52);
  pocket.bezierCurveTo(pocketX - 0.67, -0.58, pocketX - 0.63, -0.2, pocketX - 0.61, 0.08);
  pocket.bezierCurveTo(pocketX - 0.64, 0.63, pocketX - 0.15, 0.53, pocketX + 0.09, 0.54);
  pocket.bezierCurveTo(pocketX + 0.49, 0.53, pocketX + 0.62, 0.34, pocketX + 0.6, 0);
  blankShape.holes.push(pocket);
  const blank = new THREE.Mesh(new THREE.ExtrudeGeometry(blankShape, {
    depth: 0.26, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, curveSegments: 48,
  }), ceramic);
  blank.rotation.x = -Math.PI * 0.5;
  blank.position.y = -0.61;
  model.add(blank);

  for (const [radius, height, bottom] of [[1.52, 0.02, -0.35], [1.73, 0.035, -0.65]]) {
    const rim = new THREE.Mesh(new THREE.TorusGeometry(radius, height, 8, 64), metal);
    rim.rotation.x = Math.PI * 0.5;
    rim.position.y = bottom;
    model.add(rim);
  }

  for (const offset of [1.07, 1.19, 1.31]) {
    const contour = pocket.getPoints(48).map(({ x, y }) => new THREE.Vector3(
      pocketX + (x - pocketX) * offset, -0.301, -y * offset,
    ));
    model.add(new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(contour), guide));
  }

  const spindle = new THREE.Group();
  spindle.position.set(pocketX, 0, 0);
  for (const [top, bottom, height, center, material] of [
    [0.33, 0.33, 0.75, 1.72, base],
    [0.33, 0.22, 0.26, 1.22, metal],
    [0.22, 0.16, 0.19, 1.01, base],
    [0.07, 0.038, 0.89, 0.48, metal],
  ] as const) {
    const part = new THREE.Mesh(new THREE.CylinderGeometry(top, bottom, height, 40), material);
    part.position.y = center;
    spindle.add(part);
  }
  for (let turn = 0; turn < 2; turn++) {
    const points = Array.from({ length: 42 }, (_, index) => {
      const t = index / 41;
      const angle = Math.PI * (turn + t * 5);
      const radius = 0.041 + t * 0.017;
      return new THREE.Vector3(Math.cos(angle) * radius, 0.13 + 0.43 * t, Math.sin(angle) * radius);
    });
    spindle.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(points), guide));
  }
  model.add(spindle);

  const profile = [
    [0.38, -0.32], [0.51, -0.34], [0.58, -0.26], [0.68, -0.06], [0.72, 0.14],
    [0.68, 0.31], [0.55, 0.41], [0.35, 0.4], [0.16, 0.32], [0, 0.29],
  ];
  const crownGeometry = new THREE.LatheGeometry(
    profile.map(([radius, height]) => new THREE.Vector2(radius, height)), 60,
  );
  const vertices = crownGeometry.attributes.position;
  for (let index = 0; index < vertices.count; index++) {
    const x = vertices.getX(index);
    const y = vertices.getY(index);
    const z = vertices.getZ(index);
    const cusps = Math.sin(Math.atan2(z, x) * 4);
    vertices.setXYZ(index, x * (1 - 0.09 * cusps), y + Math.max(0, y - 0.12) * 0.48 * cusps, z * 0.85);
  }
  crownGeometry.computeVertexNormals();
  const crown = new THREE.Mesh(crownGeometry, enamel);
  crown.rotation.z = -0.23;
  crown.position.set(1.06, 0.98, 0.46);
  model.add(crown);

  const plan = new THREE.GridHelper(4.5, 14, '#728a9d', '#a2b3bf');
  plan.position.y = -0.89;
  plan.material.transparent = true;
  plan.material.opacity = 0.43;
  model.add(plan);

  return model;
}

export function CadCamViewer() {
  const viewerRef = useRef<HTMLDivElement>(null);
  const resetView = useRef<() => void>(() => {});
  const [interactive, setInteractive] = useState(false);

  useEffect(() => {
    const viewer = viewerRef.current;
    if (!viewer) return;
    let cleanup: (() => void) | undefined;

    function init(mount: HTMLDivElement) {
      let renderer: THREE.WebGLRenderer;
      try {
        renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
      } catch {
        return;
      }

      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.35;
      renderer.domElement.setAttribute('aria-hidden', 'true');
      mount.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      const model = createMillingModel();
      scene.add(model, new THREE.HemisphereLight('#f0f6ff', '#566471', 2.45));

      const key = new THREE.DirectionalLight('#ffffff', 3.4);
      key.position.set(-4, 7, 5);
      scene.add(key);
      const rim = new THREE.DirectionalLight('#c7dded', 1.85);
      rim.position.set(3, 5, -4);
      scene.add(rim);

      const view = new THREE.OrthographicCamera(-3, 3, 3, -3, 0.1, 50);
      view.position.set(4.7, 4.3, 7.4);
      const controls = new OrbitControls(view, renderer.domElement);
      controls.enableZoom = false;
      controls.enablePan = false;
      controls.rotateSpeed = 0.72;
      controls.dampingFactor = 0.1;
      controls.minPolarAngle = Math.PI * 0.19;
      controls.maxPolarAngle = Math.PI * 0.48;
      controls.target.set(0, 0.48, 0);
      controls.update();
      controls.saveState();

      const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
      const syncMotion = () => {
        controls.enableDamping = !motion.matches;
        controls.update();
      };

      let frame = 0;
      const requestRender = () => {
        if (frame) return;
        frame = requestAnimationFrame(() => {
          frame = 0;
          controls.update();
          renderer.render(scene, view);
        });
      };
      controls.addEventListener('change', requestRender);
      syncMotion();
      motion.addEventListener('change', syncMotion);

      const resize = () => {
        const { clientWidth: width, clientHeight: height } = mount;
        if (!width || !height) return;
        const aspect = width / height;
        const extent = Math.max(2.48, 2.57 / aspect);
        view.left = -extent * aspect;
        view.right = extent * aspect;
        view.top = extent;
        view.bottom = -extent;
        view.updateProjectionMatrix();
        renderer.setSize(width, height, false);
        requestRender();
      };
      const observer = new ResizeObserver(resize);
      observer.observe(mount);
      resize();

      resetView.current = () => {
        controls.enableDamping = false;
        controls.update();
        controls.reset();
        syncMotion();
        requestRender();
      };
      const rotateWithKeys = (event: KeyboardEvent) => {
        const angles = { ArrowLeft: [-0.16, 0], ArrowRight: [0.16, 0], ArrowUp: [0, -0.12], ArrowDown: [0, 0.12] };
        const delta = angles[event.key as keyof typeof angles];
        if (!delta) return;
        event.preventDefault();
        const offset = view.position.clone().sub(controls.target);
        const angle = new THREE.Spherical().setFromVector3(offset);
        angle.theta += delta[0];
        angle.phi = THREE.MathUtils.clamp(angle.phi + delta[1], controls.minPolarAngle, controls.maxPolarAngle);
        view.position.copy(offset.setFromSpherical(angle).add(controls.target));
        controls.update();
        requestRender();
      };
      mount.addEventListener('keydown', rotateWithKeys);
      setInteractive(true);

      cleanup = () => {
        cancelAnimationFrame(frame);
        observer.disconnect();
        motion.removeEventListener('change', syncMotion);
        mount.removeEventListener('keydown', rotateWithKeys);
        controls.removeEventListener('change', requestRender);
        controls.dispose();
        const materials = new Set<THREE.Material>();
        model.traverse((object) => {
          if (!(object instanceof THREE.Mesh || object instanceof THREE.Line)) return;
          object.geometry.dispose();
          for (const material of [object.material].flat()) materials.add(material);
        });
        materials.forEach((material) => material.dispose());
        renderer.dispose();
        renderer.domElement.remove();
      };
    }

    const observer = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting) return;
      observer.disconnect();
      init(viewer);
    }, { rootMargin: '320px' });
    observer.observe(viewer);

    return () => {
      observer.disconnect();
      cleanup?.();
    };
  }, []);

  return (
    <figure className="cadcam-stage" aria-labelledby="cadcam-title">
      <div className="cadcam-stage__heading">
        <h3 id="cadcam-title">Цифровое фрезерование</h3>
        <span>CAD/CAM</span>
      </div>
      <div
        ref={viewerRef}
        className="cadcam-stage__viewer"
        tabIndex={interactive ? 0 : undefined}
        role="group"
        aria-label={interactive ? 'Вращаемая 3D-модель фрезерования. Используйте стрелки.' : 'Схема фрезерования'}
        aria-describedby="cadcam-caption"
      >
        {!interactive && (
          <img
            className="cadcam-stage__preview"
            src={new URL('../assets/cadcam-diagram.svg', import.meta.url).href}
            width={480}
            height={350}
            alt=""
            loading="lazy"
          />
        )}
      </div>
      <figcaption className="cadcam-stage__caption" id="cadcam-caption">
        <p>Фреза, керамическая заготовка с траекторией инструмента и готовая реставрация.</p>
        {interactive && (
          <div className="cadcam-stage__controls">
            <span><Move size={16} aria-hidden="true" /> Перетащите для вращения</span>
            <button type="button" onClick={() => resetView.current()} title="Вернуть исходный ракурс">
              <RotateCcw size={17} aria-hidden="true" />
              <span className="sr-only">Вернуть исходный ракурс</span>
            </button>
          </div>
        )}
      </figcaption>
    </figure>
  );
}
