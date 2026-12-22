"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { REGIONAL_HUBS, type HubId, type RegionalHub } from "@/lib/meridian-data";

interface EastAfricaNetwork3DProps {
  activeHubId: HubId;
  onSelectHub: (id: HubId) => void;
}

// True spherical conversion: +Y = North Pole, +Z = Prime Meridian (0 deg), +X = 90 deg E
function latLngToVec3(lat: number, lng: number, radius: number): THREE.Vector3 {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = lng * (Math.PI / 180);
  const x = radius * Math.sin(phi) * Math.sin(theta);
  const y = radius * Math.cos(phi);
  const z = radius * Math.sin(phi) * Math.cos(theta);
  return new THREE.Vector3(x, y, z);
}

function formatCoords(lat: number, lng: number): string {
  const latDeg = Math.floor(Math.abs(lat));
  const latMin = Math.round((Math.abs(lat) - latDeg) * 60);
  const latDir = lat < 0 ? "S" : "N";
  const lngDeg = Math.floor(Math.abs(lng));
  const lngMin = Math.round((Math.abs(lng) - lngDeg) * 60);
  const lngDir = lng < 0 ? "W" : "E";
  const pad = (n: number) => String(n).padStart(2, "0");
  return (
    pad(latDeg) +
    "°" +
    pad(latMin) +
    "'" +
    latDir +
    " · " +
    pad(lngDeg) +
    "°" +
    pad(lngMin) +
    "'" +
    lngDir
  );
}

// Simplified accurate geographic outlines [lat, lng]
const AFRICA_OUTLINE: [number, number][] = [
  [35.8, -5.8], [36.8, 3.0], [37.2, 10.2], [33.5, 11.2], [32.8, 13.2],
  [31.2, 16.5], [32.9, 22.0], [31.3, 27.2], [31.2, 32.3], [29.9, 32.6],
  [27.8, 33.6], [24.0, 35.5], [19.6, 37.2], [15.6, 39.5], [12.6, 43.3],
  [11.5, 43.2], [10.4, 45.0], [11.9, 51.3], [8.0, 49.9], [4.5, 47.9],
  [2.0, 45.3], [-0.5, 42.5], [-1.7, 41.5], [-4.1, 39.7], [-6.8, 39.3],
  [-10.5, 40.5], [-15.0, 40.7], [-19.8, 34.9], [-24.0, 35.4], [-26.0, 32.6],
  [-29.9, 31.0], [-33.9, 25.6], [-34.8, 20.0], [-33.9, 18.4], [-28.6, 16.5],
  [-22.9, 14.5], [-17.3, 11.8], [-12.5, 13.4], [-8.8, 13.2], [-5.8, 12.2],
  [-0.8, 8.8], [3.9, 9.7], [4.5, 7.0], [6.4, 3.4], [5.5, -0.2],
  [4.8, -2.0], [4.4, -7.7], [6.3, -10.8], [9.5, -13.7], [12.5, -16.7],
  [14.7, -17.4], [19.0, -16.2], [21.0, -17.0], [27.0, -13.4], [30.4, -9.6],
  [33.6, -7.6], [35.8, -5.8],
];

const MADAGASCAR_OUTLINE: [number, number][] = [
  [-12.0, 49.3], [-15.5, 50.3], [-18.2, 49.4], [-25.0, 47.0],
  [-25.6, 45.2], [-23.3, 43.7], [-19.9, 44.5], [-15.7, 46.3], [-12.0, 49.3],
];

const LAKE_VICTORIA_OUTLINE: [number, number][] = [
  [-0.2, 33.6], [-1.3, 34.0], [-2.5, 33.3], [-2.7, 32.2],
  [-1.5, 31.7], [-0.2, 32.0], [0.4, 32.7], [-0.2, 33.6],
];

const ARABIA_OUTLINE: [number, number][] = [
  [29.9, 32.6], [28.0, 34.6], [24.0, 38.0], [21.5, 39.1], [16.9, 42.6],
  [12.7, 43.5], [12.8, 45.0], [15.5, 52.0], [17.0, 54.1], [22.5, 59.8],
  [26.2, 56.4], [24.5, 54.4], [26.2, 50.5], [29.4, 48.0], [31.5, 47.5],
  [33.5, 36.0], [31.2, 34.2], [29.9, 32.6],
];

const EUROPE_SOUTH_OUTLINE: [number, number][] = [
  [36.0, -5.6], [37.0, -8.9], [41.1, -8.6], [43.5, -5.5], [43.3, -1.8],
  [43.3, 5.4], [44.4, 8.9], [41.9, 12.5], [38.0, 15.6], [40.4, 18.2],
  [45.5, 13.8], [42.0, 19.3], [37.9, 23.7], [40.6, 26.2], [41.0, 29.0],
  [36.8, 30.7], [36.8, 36.0],
];

const CORRIDOR_LINKS: [HubId, HubId, boolean][] = [
  ["nairobi", "mombasa", true],
  ["nairobi", "kampala", true],
  ["nairobi", "kigali", true],
  ["nairobi", "dar", true],
  ["nairobi", "addis", true],
  ["mombasa", "dar", false],
  ["kampala", "kigali", false],
];

const HUB_SHORT_CODES: Record<HubId, string> = {
  nairobi: "NBI",
  mombasa: "MBA",
  kampala: "KLA",
  kigali: "KGL",
  dar: "DAR",
  addis: "ADD",
};

// Quadrant-matched callout offsets so East African labels never collide
const CALLOUT_OFFSETS: Record<HubId, { dx: number; dy: number; align: "left" | "right" }> = {
  addis: { dx: 44, dy: -20, align: "left" },
  nairobi: { dx: 76, dy: -3, align: "left" },
  mombasa: { dx: 62, dy: 16, align: "left" },
  dar: { dx: 46, dy: 34, align: "left" },
  kampala: { dx: -58, dy: -16, align: "right" },
  kigali: { dx: -64, dy: 16, align: "right" },
};

interface ProjectedLabel {
  id: HubId;
  name: string;
  x: number;
  y: number;
  lx: number;
  ly: number;
  align: "left" | "right";
  visible: boolean;
  isHq: boolean;
}

export default function EastAfricaNetwork3D({
  activeHubId,
  onSelectHub,
}: EastAfricaNetwork3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const activeHubRef = useRef<HubId>(activeHubId);
  const onSelectHubRef = useRef(onSelectHub);
  const targetRotRef = useRef<{ x: number; y: number } | null>(null);
  const [webglFailed, setWebglFailed] = useState(false);
  const [hoveredHub, setHoveredHub] = useState<HubId | null>(null);
  const [labels, setLabels] = useState<ProjectedLabel[]>([]);
  const [canvasSize, setCanvasSize] = useState<{ w: number; h: number }>({ w: 360, h: 320 });

  // Center rotation for East Africa facing camera
  const BASE_ROT_Y = -0.56; // ~32 deg E facing camera so Africa & East Africa fill the sphere
  const BASE_ROT_X = -0.04;

  useEffect(() => {
    activeHubRef.current = activeHubId;
    const hub = REGIONAL_HUBS.find((h) => h.id === activeHubId);
    if (hub) {
      // Gently pivot toward the selected hub while keeping Africa framed
      const targetY = -((hub.lng - 4) * Math.PI) / 180;
      const targetX = (hub.lat * Math.PI) / 180 * 0.45;
      targetRotRef.current = { x: targetX, y: targetY };
    }
  }, [activeHubId]);

  useEffect(() => {
    onSelectHubRef.current = onSelectHub;
  }, [onSelectHub]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    let width = container.clientWidth || 360;
    let height = container.clientHeight || 320;
    setCanvasSize({ w: width, h: height });

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(31, width / height, 0.1, 100);
    camera.position.set(0, 0.04, 4.95);
    camera.lookAt(0, 0, 0);

    // Bright editorial daylight illumination for lithographic alabaster sphere
    const ambient = new THREE.AmbientLight(0xffffff, 1.35);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xfffdf9, 0.95);
    keyLight.position.set(3.5, 4.0, 5.0);
    scene.add(keyLight);

    const coolRim = new THREE.DirectionalLight(0xd7e2f7, 0.7);
    coolRim.position.set(-4.0, -2.0, 2.5);
    scene.add(coolRim);

    const globeGroup = new THREE.Group();
    globeGroup.rotation.set(BASE_ROT_X, BASE_ROT_Y, 0);
    scene.add(globeGroup);

    const RADIUS = 1.24;

    // 1. Crisp alabaster/newsprint paper sphere core
    const coreGeo = new THREE.SphereGeometry(RADIUS * 0.992, 64, 64);
    const coreMat = new THREE.MeshStandardMaterial({
      color: 0xfcfbf8,
      roughness: 0.88,
      metalness: 0.02,
    });
    globeGroup.add(new THREE.Mesh(coreGeo, coreMat));

    // 2. Soft cobalt-blue Fresnel atmospheric limb shading (matches mockup rim glow)
    const fresnelMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: {
        uColorInner: { value: new THREE.Color(0xd7e2f7) },
        uColorEdge: { value: new THREE.Color(0x6d93d6) },
      },
      vertexShader: `
        varying vec3 vNormalView;
        varying vec3 vViewDir;
        void main() {
          vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
          vNormalView = normalize(normalMatrix * normal);
          vViewDir = normalize(-mvPos.xyz);
          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: `
        uniform vec3 uColorInner;
        uniform vec3 uColorEdge;
        varying vec3 vNormalView;
        varying vec3 vViewDir;
        void main() {
          float ndotv = max(dot(vNormalView, vViewDir), 0.0);
          float fresnel = pow(1.0 - ndotv, 2.0);
          vec3 col = mix(uColorInner, uColorEdge, fresnel);
          float alpha = fresnel * 0.52;
          gl_FragColor = vec4(col, alpha);
        }
      `,
    });
    const fresnelSphere = new THREE.Mesh(
      new THREE.SphereGeometry(RADIUS * 1.004, 64, 64),
      fresnelMat
    );
    globeGroup.add(fresnelSphere);

    // 3. Delicate architectural graticule (15-degree latitude & longitude)
    const graticuleMat = new THREE.LineBasicMaterial({
      color: 0x64748b,
      transparent: true,
      opacity: 0.2,
    });
    const accentMeridianMat = new THREE.LineBasicMaterial({
      color: 0x1d3e8a,
      transparent: true,
      opacity: 0.24,
    });

    for (let lat = -75; lat <= 75; lat += 15) {
      const pts: THREE.Vector3[] = [];
      for (let lng = -180; lng <= 180; lng += 4) {
        pts.push(latLngToVec3(lat, lng, RADIUS * 1.001));
      }
      const line = new THREE.Line(
        new THREE.BufferGeometry().setFromPoints(pts),
        lat === 0 ? accentMeridianMat : graticuleMat
      );
      globeGroup.add(line);
    }

    for (let lng = -180; lng < 180; lng += 15) {
      const pts: THREE.Vector3[] = [];
      for (let lat = -84; lat <= 84; lat += 4) {
        pts.push(latLngToVec3(lat, lng, RADIUS * 1.001));
      }
      const line = new THREE.Line(
        new THREE.BufferGeometry().setFromPoints(pts),
        lng === 30 || lng === 45 ? accentMeridianMat : graticuleMat
      );
      globeGroup.add(line);
    }

    // 4. Crisp architectural continent & coastline outlines
    const addCoastline = (
      coords: [number, number][],
      color: number,
      opacity: number,
      elevation = 1.005
    ) => {
      const pts = coords.map(([lat, lng]) => latLngToVec3(lat, lng, RADIUS * elevation));
      const geo = new THREE.BufferGeometry().setFromPoints(pts);
      const mat = new THREE.LineBasicMaterial({ color, transparent: true, opacity });
      globeGroup.add(new THREE.Line(geo, mat));
    };

    addCoastline(AFRICA_OUTLINE, 0x1f2937, 0.72, 1.006);
    addCoastline(MADAGASCAR_OUTLINE, 0x1f2937, 0.65, 1.006);
    addCoastline(LAKE_VICTORIA_OUTLINE, 0x1d3e8a, 0.55, 1.007);
    addCoastline(ARABIA_OUTLINE, 0x475569, 0.42, 1.005);
    addCoastline(EUROPE_SOUTH_OUTLINE, 0x64748b, 0.34, 1.005);

    // 5. Outer architectural silhouette ring (fixed in camera-facing plane)
    const silhouettePts: THREE.Vector3[] = [];
    for (let i = 0; i <= 128; i++) {
      const a = (i / 128) * Math.PI * 2;
      silhouettePts.push(new THREE.Vector3(Math.cos(a) * RADIUS * 1.012, Math.sin(a) * RADIUS * 1.012, 0));
    }
    const silhouetteRing = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(silhouettePts),
      new THREE.LineBasicMaterial({ color: 0x334155, transparent: true, opacity: 0.45 })
    );
    scene.add(silhouetteRing);

    // 6. Hub Pins (Deep Cobalt-Navy #1D3E8A)
    const hubMap = new Map<HubId, { pos: THREE.Vector3; hub: RegionalHub }>();
    const clickableMeshes: THREE.Mesh[] = [];
    const pinMeshes = new Map<HubId, THREE.Mesh>();
    const pulseRings: { mesh: THREE.Mesh; phase: number; isHq: boolean }[] = [];

    REGIONAL_HUBS.forEach((hub, idx) => {
      const pos = latLngToVec3(hub.lat, hub.lng, RADIUS * 1.012);
      hubMap.set(hub.id, { pos, hub });

      const normal = pos.clone().normalize();

      // White crisp collar beneath pin so it pops over coastlines
      const collarGeo = new THREE.RingGeometry(hub.isHq ? 0.036 : 0.025, hub.isHq ? 0.05 : 0.036, 28);
      const collarMat = new THREE.MeshBasicMaterial({
        color: 0xf9f8f5,
        side: THREE.DoubleSide,
      });
      const collar = new THREE.Mesh(collarGeo, collarMat);
      collar.position.copy(pos.clone().multiplyScalar(1.002));
      collar.lookAt(pos.clone().add(normal));
      globeGroup.add(collar);

      // Cobalt pin sphere
      const pinGeo = new THREE.SphereGeometry(hub.isHq ? 0.036 : 0.024, 20, 20);
      const pinMat = new THREE.MeshBasicMaterial({
        color: 0x1d3e8a,
      });
      const pin = new THREE.Mesh(pinGeo, pinMat);
      pin.position.copy(pos);
      pin.userData = { hubId: hub.id };
      globeGroup.add(pin);
      clickableMeshes.push(pin);
      pinMeshes.set(hub.id, pin);

      // Invisible larger hit target for effortless click/hover
      const hitMesh = new THREE.Mesh(
        new THREE.SphereGeometry(0.085, 12, 12),
        new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
      );
      hitMesh.position.copy(pos);
      hitMesh.userData = { hubId: hub.id };
      globeGroup.add(hitMesh);
      clickableMeshes.push(hitMesh);

      // Concentric cobalt radar ring
      const ringGeo = new THREE.RingGeometry(
        hub.isHq ? 0.048 : 0.032,
        hub.isHq ? 0.062 : 0.042,
        32
      );
      const ringMat = new THREE.MeshBasicMaterial({
        color: 0x1d3e8a,
        transparent: true,
        opacity: hub.isHq ? 0.72 : 0.42,
        side: THREE.DoubleSide,
      });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.position.copy(pos.clone().multiplyScalar(1.005));
      ring.lookAt(pos.clone().add(normal));
      globeGroup.add(ring);
      pulseRings.push({ mesh: ring, phase: idx * 0.9, isHq: Boolean(hub.isHq) });
    });

    // 7. Animated Geodesic Corridor Arcs
    const travelPackets: {
      curve: THREE.QuadraticBezierCurve3;
      mesh: THREE.Mesh;
      speed: number;
      offset: number;
    }[] = [];

    CORRIDOR_LINKS.forEach(([fromId, toId, isPrimary], idx) => {
      const a = hubMap.get(fromId)?.pos;
      const b = hubMap.get(toId)?.pos;
      if (!a || !b) return;

      const mid = a.clone().add(b).multiplyScalar(0.5);
      const dist = a.distanceTo(b);
      mid.normalize().multiplyScalar(RADIUS * (1.03 + dist * 0.16));

      const curve = new THREE.QuadraticBezierCurve3(a, mid, b);
      const arcPts = curve.getPoints(36);
      const arcGeo = new THREE.BufferGeometry().setFromPoints(arcPts);
      const arcMat = new THREE.LineBasicMaterial({
        color: isPrimary ? 0x1d3e8a : 0x4b6cb7,
        transparent: true,
        opacity: isPrimary ? 0.7 : 0.38,
      });
      globeGroup.add(new THREE.Line(arcGeo, arcMat));

      const packet = new THREE.Mesh(
        new THREE.SphereGeometry(isPrimary ? 0.015 : 0.011, 10, 10),
        new THREE.MeshBasicMaterial({ color: 0x1d3e8a })
      );
      globeGroup.add(packet);
      travelPackets.push({
        curve,
        mesh: packet,
        speed: isPrimary ? 0.28 + (idx % 3) * 0.04 : 0.22,
        offset: idx * 0.19,
      });
    });

    // Pointer interaction (drag-to-rotate + hub click)
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let isDragging = false;
    let movedDuringDrag = false;
    let prevX = 0;
    let prevY = 0;
    let userHasDragged = false;

    const getPointerCoords = (e: PointerEvent) => {
      const rect = renderer!.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    };

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      movedDuringDrag = false;
      prevX = e.clientX;
      prevY = e.clientY;
      targetRotRef.current = null;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (isDragging) {
        const dx = e.clientX - prevX;
        const dy = e.clientY - prevY;
        if (Math.abs(dx) > 2 || Math.abs(dy) > 2) {
          movedDuringDrag = true;
          userHasDragged = true;
        }
        globeGroup.rotation.y += dx * 0.006;
        globeGroup.rotation.x = Math.max(
          -0.65,
          Math.min(0.65, globeGroup.rotation.x + dy * 0.005)
        );
        prevX = e.clientX;
        prevY = e.clientY;
        return;
      }

      getPointerCoords(e);
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(clickableMeshes, false);
      if (hits.length > 0) {
        const id = hits[0].object.userData.hubId as HubId;
        setHoveredHub(id);
        renderer!.domElement.style.cursor = "pointer";
      } else {
        setHoveredHub(null);
        renderer!.domElement.style.cursor = "grab";
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      const wasClick = isDragging && !movedDuringDrag;
      isDragging = false;
      if (wasClick) {
        getPointerCoords(e);
        raycaster.setFromCamera(pointer, camera);
        const hits = raycaster.intersectObjects(clickableMeshes, false);
        if (hits.length > 0) {
          const id = hits[0].object.userData.hubId as HubId;
          onSelectHubRef.current(id);
        }
      }
    };

    const domEl = renderer.domElement;
    domEl.style.cursor = "grab";
    domEl.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(240, Math.floor(entry.contentRect.width));
        const h = Math.max(220, Math.floor(entry.contentRect.height));
        width = w;
        height = h;
        setCanvasSize({ w, h });
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer?.setSize(w, h);
      }
    });
    resizeObserver.observe(container);

    // Animation loop (always active regardless of prefers-reduced-motion)
    let animId = 0;
    const startTime = performance.now();
    const tmpVec = new THREE.Vector3();
    let frameCount = 0;

    const animate = (now: number) => {
      animId = requestAnimationFrame(animate);
      const t = (now - startTime) * 0.001;
      frameCount++;

      // Smooth continuous orbital motion around East Africa
      if (!isDragging) {
        if (targetRotRef.current) {
          const targetY = targetRotRef.current.y + Math.sin(t * 0.35) * 0.06;
          const targetX = targetRotRef.current.x + Math.cos(t * 0.25) * 0.025;
          globeGroup.rotation.y += (targetY - globeGroup.rotation.y) * 0.045;
          globeGroup.rotation.x += (targetX - globeGroup.rotation.x) * 0.045;
        } else if (!userHasDragged) {
          globeGroup.rotation.y = BASE_ROT_Y + Math.sin(t * 0.32) * 0.1;
          globeGroup.rotation.x = BASE_ROT_X + Math.cos(t * 0.24) * 0.035;
        } else {
          globeGroup.rotation.y += 0.0014;
        }
      }

      // Highlight active hub pin scale
      const currentActive = activeHubRef.current;
      pinMeshes.forEach((mesh, id) => {
        const targetScale = id === currentActive ? 1.32 : 1.0;
        mesh.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.12);
      });

      // Pulse concentric cobalt rings
      pulseRings.forEach(({ mesh, phase, isHq }) => {
        const cycle = (t * (isHq ? 0.65 : 0.45) + phase) % 1;
        const s = 1 + cycle * (isHq ? 1.65 : 1.15);
        mesh.scale.set(s, s, 1);
        const mat = mesh.material as THREE.MeshBasicMaterial;
        mat.opacity = (1 - cycle) * (isHq ? 0.7 : 0.36);
      });

      // Move corridor data pulses along geodesic arcs
      travelPackets.forEach(({ curve, mesh, speed, offset }) => {
        const u = (t * speed + offset) % 1;
        curve.getPointAt(u, mesh.position);
      });

      renderer!.render(scene, camera);

      // Update projected Swiss leader labels every 2 frames for silky performance
      if (frameCount % 2 === 0) {
        globeGroup.updateMatrixWorld();
        const nextLabels: ProjectedLabel[] = [];

        hubMap.forEach(({ pos, hub }, id) => {
          tmpVec.copy(pos).applyMatrix4(globeGroup.matrixWorld);
          const frontVisible = tmpVec.z > 0.18;
          tmpVec.project(camera);
          const px = (tmpVec.x * 0.5 + 0.5) * width;
          const py = (-tmpVec.y * 0.5 + 0.5) * height;
          const off = CALLOUT_OFFSETS[id];

          // Scale offsets gently on narrow mobile containers
          const scale = Math.min(1, width / 380);
          const lx = Math.max(8, Math.min(width - 8, px + off.dx * scale));
          const ly = Math.max(14, Math.min(height - 14, py + off.dy * scale));

          nextLabels.push({
            id,
            name: hub.name.toUpperCase(),
            x: px,
            y: py,
            lx,
            ly,
            align: off.align,
            visible: frontVisible,
            isHq: Boolean(hub.isHq),
          });
        });

        setLabels(nextLabels);
      }
    };

    animId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animId);
      resizeObserver.disconnect();
      domEl.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      renderer?.dispose();
    };
  }, []);

  const activeHub =
    REGIONAL_HUBS.find((h) => h.id === (hoveredHub ?? activeHubId)) ?? REGIONAL_HUBS[0];

  return (
    <div className="relative flex flex-col">
      {/* Interactive Light-Mode 3D Blueprint Globe Stage */}
      <div className="relative h-[280px] w-full select-none sm:h-[310px] lg:h-[292px] xl:h-[340px]">
        {webglFailed ? (
          <div className="flex h-full items-center justify-center border border-[rgba(13,13,13,0.14)] bg-[#F9F8F5] px-6 text-center font-tabular text-xs text-[#4A4E57]">
            East Africa Trade Corridor Blueprint · 6 Regional Hubs Active
          </div>
        ) : (
          <div ref={mountRef} className="h-full w-full" aria-label="Interactive 3D East African Corridor Globe" />
        )}

        {/* Crisp Swiss Cobalt Leader Lines & Labels Overlay */}
        {!webglFailed && labels.length > 0 && (
          <svg
            className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
            viewBox={`0 0 ${canvasSize.w} ${canvasSize.h}`}
            aria-hidden="true"
          >
            {labels.map((lbl) => {
              if (!lbl.visible) return null;
              const isSelected = lbl.id === activeHubId || lbl.id === hoveredHub;
              return (
                <g key={lbl.id} className="transition-opacity duration-200">
                  <line
                    x1={lbl.x}
                    y1={lbl.y}
                    x2={lbl.lx}
                    y2={lbl.ly}
                    stroke="#1D3E8A"
                    strokeWidth={isSelected ? 1.4 : 0.9}
                    strokeOpacity={isSelected ? 0.95 : 0.65}
                  />
                  <circle
                    cx={lbl.x}
                    cy={lbl.y}
                    r={lbl.isHq ? 3.5 : 2.5}
                    fill="#1D3E8A"
                  />
                  <text
                    x={lbl.align === "left" ? lbl.lx + 5 : lbl.lx - 5}
                    y={lbl.ly + 3}
                    textAnchor={lbl.align === "left" ? "start" : "end"}
                    fill={isSelected ? "#1D3E8A" : "#0D0D0D"}
                    fontSize={canvasSize.w < 340 ? "8.5" : "9.5"}
                    fontWeight={lbl.isHq || isSelected ? "700" : "600"}
                    letterSpacing="0.11em"
                    stroke="#F9F8F5"
                    strokeWidth="3"
                    paintOrder="stroke"
                    className="font-sans"
                  >
                    {lbl.name}
                  </text>
                </g>
              );
            })}
          </svg>
        )}
      </div>

      {/* Swiss Hairline Corridor Readout & Hub Switcher */}
      <div className="border-t border-[rgba(13,13,13,0.14)] pt-2.5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 bg-[#1D3E8A]" aria-hidden="true" />
            <span className="text-xs font-semibold tracking-[0.08em] text-[#0D0D0D] uppercase">
              {activeHub.name}
            </span>
            <span className="text-[11px] text-[#4A4E57]">— {activeHub.role}</span>
          </div>
          <span className="font-tabular text-[10px] tracking-[0.08em] text-[#1D3E8A]">
            {formatCoords(activeHub.lat, activeHub.lng)}
          </span>
        </div>

        <p className="mt-1 text-[11.5px] leading-snug text-[#4A4E57]">
          {activeHub.corridorMetric} · Lead: {activeHub.leadPartner}
        </p>

        {/* Compact 6-Hub Swiss Selector Strip */}
        <div className="mt-2 flex flex-wrap gap-1.5">
          {REGIONAL_HUBS.map((hub) => {
            const isSelected = hub.id === activeHubId;
            return (
              <button
                key={hub.id}
                type="button"
                onClick={() => onSelectHub(hub.id)}
                className={
                  "cursor-pointer border px-2 py-1 font-tabular text-[10px] font-medium tracking-[0.12em] uppercase transition-colors " +
                  (isSelected
                    ? "border-[#1D3E8A] bg-[#1D3E8A] text-[#F9F8F5]"
                    : "border-[rgba(13,13,13,0.16)] bg-transparent text-[#0D0D0D] hover:border-[#1D3E8A] hover:text-[#1D3E8A]")
                }
              >
                {HUB_SHORT_CODES[hub.id]}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
