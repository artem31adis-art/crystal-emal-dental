import { useLayoutEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { MarchingCubes } from 'three/examples/jsm/objects/MarchingCubes.js';

interface ToothStop {
  scroll: number;
  x: number;
  y: number;
  size: number;
}

interface Bounds {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

function smoothstep(value: number) {
  const t = Math.max(0, Math.min(1, value));
  return t * t * (3 - 2 * t);
}

const MODEL_BOUNDS = 1.13;
const MODEL_SCALE = 2.16;

function findParkingPosition(
  x: number,
  y: number,
  radius: number,
  width: number,
  height: number,
  scroll: number,
  guards: Bounds[]
) {
  const horizontal = Math.min(radius + 14, width * 0.5);
  const vertical = Math.min(radius + 12, height * 0.5);
  const minY = Math.min(vertical + 58, height - vertical);
  const maxY = height - vertical;
  const clamp = THREE.MathUtils.clamp;
  const visible = guards.filter((bounds) => bounds.bottom > scroll && bounds.top < scroll + height);
  const xs = [x, horizontal, width - horizontal];
  const ys = [y, minY, maxY];

  for (const bounds of visible) {
    xs.push(bounds.left - horizontal, bounds.right + horizontal);
    ys.push(bounds.top - scroll - vertical, bounds.bottom - scroll + vertical);
  }

  let parked = { x, y };
  let best = Infinity;
  for (const candidateX of xs) {
    const px = clamp(candidateX, horizontal, width - horizontal);
    for (const candidateY of ys) {
      const py = clamp(candidateY, minY, maxY);
      const pageY = scroll + py;
      const overlap = visible.reduce((area, bounds) => {
        const overlapX = Math.min(px + horizontal, bounds.right) - Math.max(px - horizontal, bounds.left);
        const overlapY = Math.min(pageY + vertical, bounds.bottom) - Math.max(pageY - vertical, bounds.top);
        return area + Math.max(0, overlapX) * Math.max(0, overlapY);
      }, 0);
      const score = overlap * 100 + (px - x) ** 2 + (py - y) ** 2;
      if (score < best) {
        best = score;
        parked = { x: px, y: py };
      }
    }
  }
  return parked;
}

// Smooth minimum / maximum primitives for organic tooth sculpture
function smin(a: number, b: number, k: number): number {
  const h = Math.max(k - Math.abs(a - b), 0.0) / k;
  return Math.min(a, b) - h * h * k * 0.25;
}

function smax(a: number, b: number, k: number): number {
  return -smin(-a, -b, k);
}

function sdEllipsoid(
  px: number,
  py: number,
  pz: number,
  rx: number,
  ry: number,
  rz: number
): number {
  const k0 = Math.sqrt((px / rx) ** 2 + (py / ry) ** 2 + (pz / rz) ** 2);
  if (k0 === 0) return -Math.min(rx, ry, rz);
  const k1 = Math.sqrt((px / (rx * rx)) ** 2 + (py / (ry * ry)) ** 2 + (pz / (rz * rz)) ** 2);
  return (k0 * (k0 - 1.0)) / k1;
}

function sdTaperedSegment(
  px: number,
  py: number,
  pz: number,
  ax: number,
  ay: number,
  az: number,
  bx: number,
  by: number,
  bz: number,
  r1: number,
  r2: number
): number {
  const bax = bx - ax;
  const bay = by - ay;
  const baz = bz - az;
  const pax = px - ax;
  const pay = py - ay;
  const paz = pz - az;

  const baDot = bax * bax + bay * bay + baz * baz;
  const h = Math.max(0, Math.min(1, (pax * bax + pay * bay + paz * baz) / baDot));

  const dx = pax - bax * h;
  const dy = pay - bay * h;
  const dz = paz - baz * h;
  const r = r1 + (r2 - r1) * Math.pow(h, 0.85);
  return Math.sqrt(dx * dx + dy * dy + dz * dz) - r;
}

// Анатомическая SDF-скульптура моляра: 4 бугорка коронки, фиссура, шейка и 3 изогнутых корня
function evaluateMolarSdf(x: number, y: number, z: number): number {
  // 1. Основное тело коронки (слегка квадратно-овальное сечение)
  const crownSquircle =
    Math.pow(Math.abs(x / 0.44), 2.5) +
    Math.pow(Math.abs((y - 0.28) / 0.3), 2.4) +
    Math.pow(Math.abs(z / 0.39), 2.5);
  let d = (Math.pow(crownSquircle, 1 / 2.5) - 1.0) * 0.33;

  // Сужение в области анатомической шейки зуба (CEJ)
  const neckBand = Math.exp(-Math.pow((y - 0.03) / 0.1, 2));
  d += neckBand * 0.042;

  // 2. Четыре жевательных бугорка коронки
  const cusps: [number, number, number, number, number, number][] = [
    [-0.18, 0.42, 0.15, 0.21, 0.18, 0.19],
    [0.18, 0.41, 0.14, 0.2, 0.17, 0.18],
    [-0.17, 0.4, -0.15, 0.2, 0.165, 0.18],
    [0.17, 0.39, -0.15, 0.195, 0.16, 0.18],
  ];

  for (const [cx, cy, cz, rx, ry, rz] of cusps) {
    const dc = sdEllipsoid(x - cx, y - cy, z - cz, rx, ry, rz);
    d = smin(d, dc, 0.085);
  }

  // Лёгкая центральная окклюзионная ямка и фиссуры
  const fossa = sdEllipsoid(x, y - 0.56, z, 0.18, 0.14, 0.16);
  d = smax(d, -fossa, 0.06);

  // 3. Три анатомических корня (щёчно-медиальный, щёчно-дистальный и нёбный)
  // Корень 1 (передний левый, с лёгким изгибом)
  const r1Upper = sdTaperedSegment(x, y, z, -0.15, 0.08, 0.13, -0.22, -0.32, 0.09, 0.15, 0.098);
  const r1Lower = sdTaperedSegment(x, y, z, -0.22, -0.32, 0.09, -0.27, -0.68, -0.02, 0.098, 0.036);
  const root1 = smin(r1Upper, r1Lower, 0.06);

  // Корень 2 (передний правый)
  const r2Upper = sdTaperedSegment(x, y, z, 0.16, 0.08, 0.12, 0.22, -0.3, 0.08, 0.145, 0.092);
  const r2Lower = sdTaperedSegment(x, y, z, 0.22, -0.3, 0.08, 0.25, -0.64, -0.03, 0.092, 0.034);
  const root2 = smin(r2Upper, r2Lower, 0.06);

  // Корень 3 (задний нёбный — чуть длиннее и пластичнее)
  const r3Upper = sdTaperedSegment(x, y, z, 0.0, 0.09, -0.15, 0.01, -0.34, -0.21, 0.16, 0.1);
  const r3Lower = sdTaperedSegment(x, y, z, 0.01, -0.34, -0.21, 0.04, -0.73, -0.17, 0.1, 0.038);
  const root3 = smin(r3Upper, r3Lower, 0.06);

  // Плавная бифуркация корней из основания коронки
  d = smin(d, root1, 0.125);
  d = smin(d, root2, 0.125);
  d = smin(d, root3, 0.13);

  return d;
}

function populateToothMesh(mc: MarchingCubes, shellOffset = 0) {
  const size = mc.size;
  const half = mc.halfsize;
  const size2 = mc.size2;
  mc.isolation = 0.0;

  for (let z = 1; z < size - 1; z++) {
    const fz = (z - half) / half;
    const zOffset = size2 * z;
    for (let y = 1; y < size - 1; y++) {
      const fy = (y - half) / half;
      const yOffset = zOffset + size * y;
      for (let x = 1; x < size - 1; x++) {
        const fx = (x - half) / half;
        // Инвертируем знак SDF, чтобы внутренняя область была > isolation (0)
        mc.field[yOffset + x] = -(evaluateMolarSdf(fx, fy, fz) + shellOffset);
      }
    }
  }
  mc.update();
}

export function GlassToothCanvas({ reducedMotion }: { reducedMotion: boolean }) {
  const containerRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    renderer.setPixelRatio(dpr);
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.transmissionResolutionScale = 0.7;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    // Студийное окружение для чистого ледяного преломления без «грязи»
    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmrem.fromScene(roomEnv, 0.035);
    scene.environment = envTarget.texture;
    roomEnv.dispose();

    const worldHeight = 3.8;
    const halfWidth = worldHeight * container.clientWidth / container.clientHeight * 0.5;
    const camera = new THREE.OrthographicCamera(
      -halfWidth, halfWidth, worldHeight * 0.5, -worldHeight * 0.5, 0.1, 50
    );
    camera.position.set(0, 0, 6.2);

    // Световая схема: чистый холодный верхний ключ + сапфировый контровой блик
    const ambient = new THREE.AmbientLight('#e8f4ff', 0.9);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight('#ffffff', 2.4);
    keyLight.position.set(3.5, 5.2, 4.4);
    scene.add(keyLight);

    const rimIce = new THREE.DirectionalLight('#7ec3f8', 2.2);
    rimIce.position.set(-4.5, 2.2, -3.2);
    scene.add(rimIce);

    const bottomFill = new THREE.DirectionalLight('#1769e0', 1.1);
    bottomFill.position.set(1.4, -4.5, 2.2);
    scene.add(bottomFill);

    const toothGroup = new THREE.Group();
    scene.add(toothGroup);

    // Наружная кристальная эмаль (физическое стекло с преломлением)
    const outerMaterial = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#f2f8ff'),
      transmission: 0.68,
      opacity: 1,
      roughness: 0.095,
      metalness: 0.0,
      ior: 1.52,
      thickness: 1.5,
      attenuationColor: new THREE.Color('#8ac7fa'),
      attenuationDistance: 1.4,
      clearcoat: 1.0,
      clearcoatRoughness: 0.075,
      specularIntensity: 1.35,
      specularColor: new THREE.Color('#ffffff'),
      envMapIntensity: 1.6,
    });

    // Внутреннее ледяное матовое ядро (даёт глубину, как в hero-tooth-concept.png)
    const innerMaterial = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#5a8fc4'),
      emissive: new THREE.Color('#133a6b'),
      emissiveIntensity: 0.25,
      roughness: 0.38,
      metalness: 0.05,
      clearcoat: 0.25,
    });

    const outerTooth = new MarchingCubes(56, outerMaterial, false, false, 96000);
    populateToothMesh(outerTooth, 0);
    outerTooth.scale.set(1.15, 1.15, 1.15);

    const innerCore = new MarchingCubes(36, innerMaterial, false, false, 34000);
    populateToothMesh(innerCore, 0.088);
    innerCore.scale.set(1.12, 1.12, 1.12);

    // Тонкое орбитальное стеклянное кольцо-блик как отсылка к 3D-сканированию
    const ringGeo = new THREE.TorusGeometry(1.16, 0.009, 16, 128);
    const ringMat = new THREE.MeshBasicMaterial({
      color: '#78add7',
      transparent: true,
      opacity: 0.43,
      depthWrite: false,
    });
    const scanRing = new THREE.Mesh(ringGeo, ringMat);
    scanRing.rotation.set(Math.PI * 0.42, 0.28, 0.18);
    scanRing.scale.setScalar(0.9);

    toothGroup.add(innerCore);
    toothGroup.add(outerTooth);
    toothGroup.add(scanRing);

    const hero = document.getElementById('hero')!;
    const anchor = hero.querySelector('.hero__tooth-anchor')!;
    const slots = [...document.querySelectorAll<HTMLElement>('[data-tooth-stop]')];
    const foreground = [...document.querySelectorAll<HTMLElement>('[data-tooth-foreground]')];
    const footer = document.getElementById('footer')!;
    const pointer = new THREE.Vector2();
    const cursor = new THREE.Vector2();
    const position = new THREE.Vector3();
    const target = new THREE.Vector3();
    const orientation = new THREE.Vector3();
    const targetOrientation = new THREE.Vector3();
    const clamp = THREE.MathUtils.clamp;
    const mix = THREE.MathUtils.lerp;

    let width = container.clientWidth;
    let height = container.clientHeight;
    let stops: ToothStop[] = [];
    let guards: Bounds[] = [];
    let parking: { x: number; y: number } | undefined;
    let settleTimer = 0;
    let scrolling = false;
    let footerTop = 0;
    let maxScroll = 1;
    let opacity = 0;
    let frame = 0;
    let lastFrame: number | undefined;

    function requestRender() {
      if (!frame) frame = requestAnimationFrame(animate);
    }

    function measure() {
      if (!container) return;
      const nextWidth = container.clientWidth;
      const nextHeight = container.clientHeight;
      if (!nextWidth || !nextHeight) return;
      if (nextWidth !== width || nextHeight !== height) {
        width = nextWidth;
        height = nextHeight;
        const halfWidth = worldHeight * width / height * 0.5;
        camera.left = -halfWidth;
        camera.right = halfWidth;
        camera.updateProjectionMatrix();
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
        renderer.setSize(width, height);
      }
      const scroll = window.scrollY;
      parking = undefined;
      const rect = anchor.getBoundingClientRect();
      const heroSize = Math.min(rect.width, rect.height, height * 0.85, width - 18);
      const focusY = height * 0.51;
      const heroStop: ToothStop = {
        scroll: 0,
        x: rect.left + rect.width * 0.5,
        y: rect.top + scroll + rect.height * 0.5,
        size: heroSize,
      };
      const sectionStops = slots.flatMap((slot) => {
        const bounds = slot.getBoundingClientRect();
        if (!bounds.width || !bounds.height) return [];
        const side = slot.dataset.toothStop;
        const horizontal = side === 'booking' ? 0.55 : 0.5;
        const center = bounds.top + scroll + Math.min(bounds.height * 0.5, height * 0.58);
        return [{
          scroll: Math.max(1, center - focusY),
          x: bounds.left + bounds.width * horizontal,
          y: focusY,
          size: Math.min(bounds.width - 22, bounds.height - 18, height * 0.74, heroSize),
        }];
      });
      stops = [heroStop, ...sectionStops.sort((a, b) => a.scroll - b.scroll)];
      guards = foreground.map((element) => {
        const bounds = element.getBoundingClientRect();
        return { top: bounds.top + scroll, bottom: bounds.bottom + scroll, left: bounds.left, right: bounds.right };
      });
      footerTop = footer.getBoundingClientRect().top + scroll;
      maxScroll = Math.max(1, document.documentElement.scrollHeight - height);
      requestRender();
    }

    function syncTheme() {
      const dark = document.documentElement.dataset.theme === 'dark';
      rimIce.intensity = dark ? 2.7 : 2.2;
      rimIce.color.set(dark ? '#d9e3ed' : '#7ec3f8');
      bottomFill.intensity = dark ? 0.42 : 1.1;
      innerMaterial.emissiveIntensity = dark ? 0.36 : 0.1;
      ringMat.color.set(dark ? '#a4c8ee' : '#6da4d3');
      requestRender();
    }

    function animate(now: number) {
      frame = 0;
      const scroll = reducedMotion ? 0 : Math.max(0, window.scrollY);
      const elapsed = lastFrame === undefined ? 1000 / 60 : Math.max(0, now - lastFrame);
      const ease = position.z === 0 || reducedMotion ? 1 : 1 - Math.exp(-elapsed / 135);
      lastFrame = now;
      const compact = width < 900;
      const progress = clamp(scroll / maxScroll, 0, 1);
      const unit = worldHeight / height;
      const next = stops.findIndex((stop) => stop.scroll > scroll);
      const arrival = next === -1 ? stops[stops.length - 1] : stops[next];
      const departure = next > 0 ? stops[next - 1] : arrival;
      const distance = Math.max(1, arrival.scroll - departure.scroll);
      const hold = Math.min(distance * 0.37, height * 0.35);
      const along = smoothstep((scroll - departure.scroll - hold) / Math.max(1, distance - hold * 2));
      const x = mix(departure.x, arrival.x, along);
      const y = mix(departure.y, arrival.y, along) - (compact ? scroll * 0.12 : 0);
      const size = Math.max(1, mix(departure.size, arrival.size, along));
      if (!compact && !scrolling && stops[1] && scroll > Math.min(height * 0.65, stops[1].scroll * 0.65) && !parking) {
        parking = findParkingPosition(x, y, size / MODEL_SCALE * MODEL_BOUNDS, width, height, scroll, guards);
      }

      target.set(
        ((parking?.x ?? x) - width * 0.5) * unit,
        (height * 0.5 - (parking?.y ?? y)) * unit,
        size * unit / MODEL_SCALE
      );
      position.lerp(target, ease);
      cursor.lerp(pointer, ease);

      // Reserve the entire silhouette, including the ring and pointer movement.
      const radius = position.z * MODEL_BOUNDS;
      const edgeX = Math.max(0, width * unit * 0.5 - radius - 7 * unit);
      const edgeY = Math.max(0, worldHeight * 0.5 - radius - 10 * unit);
      toothGroup.position.set(
        clamp(position.x + cursor.x * 0.047, -edgeX, edgeX),
        clamp(position.y + cursor.y * 0.043, -edgeY, edgeY),
        0
      );
      toothGroup.scale.setScalar(position.z);
      // Enlarge the enamel inside the orbit so the existing clearance still fits.
      const sideGrowth = compact ? 0 : mix(Number(departure.scroll > 0), Number(arrival.scroll > 0), along);
      outerTooth.scale.setScalar(1.15 * (1 + sideGrowth * 0.12));
      innerCore.scale.setScalar(1.12 * (1 + sideGrowth * 0.12));
      targetOrientation.set(
        0.16 + 0.11 * Math.sin(progress * Math.PI) - cursor.y * 0.15,
        -0.38 + progress * 4.7 + cursor.x * 0.28,
        -0.12 + progress * 0.24
      );
      orientation.lerp(targetOrientation, ease);
      toothGroup.rotation.set(orientation.x, orientation.y, orientation.z);

      const footerEntered = scroll + height - footerTop;
      const fade = reducedMotion ? 1 : compact
        ? 1 - smoothstep(scroll / (height * 0.52))
        : 1 - smoothstep(footerEntered / (height * 0.24));
      const targetOpacity = 0.91 * fade;
      opacity = Math.min(mix(opacity, targetOpacity, ease), fade);
      container!.style.opacity = String(opacity);
      if (opacity > 0.002) renderer.render(scene, camera);

      if (
        position.distanceToSquared(target) > 0.000002 ||
        cursor.distanceToSquared(pointer) > 0.000002 ||
        orientation.distanceToSquared(targetOrientation) > 0.000002 ||
        Math.abs(opacity - targetOpacity) > 0.002
      ) {
        requestRender();
      } else {
        lastFrame = undefined;
      }
    }

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      pointer.set(clamp(e.clientX / width * 2 - 1, -1, 1), clamp(1 - e.clientY / height * 2, -1, 1));
      requestRender();
    };
    const resetPointer = () => {
      pointer.set(0, 0);
      requestRender();
    };

    const handleScroll = () => {
      scrolling = true;
      parking = undefined;
      window.clearTimeout(settleTimer);
      settleTimer = window.setTimeout(() => {
        scrolling = false;
        requestRender();
      }, 130);
      requestRender();
    };

    if (!reducedMotion) {
      window.addEventListener('pointermove', handlePointerMove, { passive: true });
      window.addEventListener('scroll', handleScroll, { passive: true });
      document.documentElement.addEventListener('pointerleave', resetPointer);
      window.addEventListener('blur', resetPointer);
    }
    window.addEventListener('resize', measure);

    const layoutObserver = new ResizeObserver(measure);
    layoutObserver.observe(document.body);
    layoutObserver.observe(anchor);
    [...slots, ...foreground].forEach((element) => layoutObserver.observe(element));
    const themeObserver = new MutationObserver(syncTheme);
    themeObserver.observe(document.documentElement, { attributeFilter: ['data-theme'] });
    if (!reducedMotion) container.classList.add('tooth-stage--rendered');
    measure();
    syncTheme();
    cancelAnimationFrame(frame);
    animate(performance.now());

    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(settleTimer);
      layoutObserver.disconnect();
      themeObserver.disconnect();
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', measure);
      window.removeEventListener('blur', resetPointer);
      document.documentElement.removeEventListener('pointerleave', resetPointer);
      container.classList.remove('tooth-stage--rendered');
      container.style.removeProperty('opacity');
      outerTooth.geometry.dispose();
      innerCore.geometry.dispose();
      ringGeo.dispose();
      outerMaterial.dispose();
      innerMaterial.dispose();
      ringMat.dispose();
      envTarget.dispose();
      pmrem.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [reducedMotion]);

  return (
    <div
      ref={containerRef}
      className={reducedMotion ? 'tooth-stage tooth-stage--still' : 'tooth-stage'}
      aria-hidden="true"
    />
  );
}
