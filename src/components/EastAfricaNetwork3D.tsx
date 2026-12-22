"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { REGIONAL_HUBS, type HubId, type RegionalHub } from "@/lib/meridian-data";

interface EastAfricaNetwork3DProps {
  activeHubId: HubId;
  onSelectHub: (id: HubId) => void;
}

function latLngToVec3(lat: number, lng: number, radius: number): THREE.Vector3 {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lng + 180) * (Math.PI / 180);
  const x = -radius * Math.sin(phi) * Math.cos(theta);
  const z = radius * Math.sin(phi) * Math.sin(theta);
  const y = radius * Math.cos(phi);
  return new THREE.Vector3(x, y, z);
}

// Compute initial Y rotation so Nairobi (lng ~36.8°) faces the front camera (+Z)
const INITIAL_ROT_Y = -((36.8 + 180) * (Math.PI / 180)) + Math.PI / 2 - 0.18;
const INITIAL_ROT_X = 0.14;

export default function EastAfricaNetwork3D({
  activeHubId,
  onSelectHub,
}: EastAfricaNetwork3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const activeHubRef = useRef<HubId>(activeHubId);
  const onSelectHubRef = useRef(onSelectHub);
  const [webglFailed, setWebglFailed] = useState(false);
  const [hoveredHub, setHoveredHub] = useState<string | null>(null);

  useEffect(() => {
    activeHubRef.current = activeHubId;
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

    const width = container.clientWidth || 440;
    const height = container.clientHeight || 360;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 100);
    camera.position.set(0, 0.25, 4.35);
    camera.lookAt(0, 0, 0);

    // Restrained architectural lighting (warm key + cool rim)
    const ambient = new THREE.AmbientLight(0xf8f7f4, 1.35);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xfff5e4, 1.4);
    keyLight.position.set(4, 3, 5);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x9fb8ad, 0.7);
    rimLight.position.set(-4, -2, -3);
    scene.add(rimLight);

    const globeGroup = new THREE.Group();
    globeGroup.rotation.y = INITIAL_ROT_Y;
    globeGroup.rotation.x = INITIAL_ROT_X;
    scene.add(globeGroup);

    const RADIUS = 1.32;

    // 1. Matte brushed-slate architectural sphere core
    const coreGeo = new THREE.SphereGeometry(RADIUS * 0.992, 48, 48);
    const coreMat = new THREE.MeshStandardMaterial({
      color: 0x16202c,
      roughness: 0.78,
      metalness: 0.18,
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    globeGroup.add(coreMesh);

    // 2. Subtle architectural graticule wireframe (latitude & longitude rings)
    const graticuleMat = new THREE.LineBasicMaterial({
      color: 0x64748b,
      transparent: true,
      opacity: 0.26,
    });

    // Latitude circles
    for (let lat = -60; lat <= 60; lat += 20) {
      const r = RADIUS * Math.cos((lat * Math.PI) / 180);
      const y = RADIUS * Math.sin((lat * Math.PI) / 180);
      const pts: THREE.Vector3[] = [];
      for (let i = 0; i <= 72; i++) {
        const a = (i / 72) * Math.PI * 2;
        pts.push(new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r));
      }
      const lineGeo = new THREE.BufferGeometry().setFromPoints(pts);
      globeGroup.add(new THREE.Line(lineGeo, graticuleMat));
    }

    // Longitude meridians
    for (let lng = 0; lng < 180; lng += 20) {
      const pts: THREE.Vector3[] = [];
      const rad = (lng * Math.PI) / 180;
      for (let i = 0; i <= 72; i++) {
        const a = (i / 72) * Math.PI * 2;
        const x = RADIUS * Math.cos(a) * Math.cos(rad);
        const y = RADIUS * Math.sin(a);
        const z = RADIUS * Math.cos(a) * Math.sin(rad);
        pts.push(new THREE.Vector3(x, y, z));
      }
      const lineGeo = new THREE.BufferGeometry().setFromPoints(pts);
      globeGroup.add(new THREE.Line(lineGeo, graticuleMat));
    }

    // 3. Sculptural brushed antique-brass orbital meridian rings
    const brassRingGeo = new THREE.TorusGeometry(RADIUS * 1.14, 0.0055, 12, 120);
    const brassRingMat = new THREE.MeshStandardMaterial({
      color: 0x9a7b4f,
      roughness: 0.35,
      metalness: 0.8,
      transparent: true,
      opacity: 0.65,
    });
    const brassRing = new THREE.Mesh(brassRingGeo, brassRingMat);
    brassRing.rotation.x = Math.PI / 2 - 0.28;
    brassRing.rotation.y = 0.22;
    scene.add(brassRing);

    const outerRingGeo = new THREE.TorusGeometry(RADIUS * 1.24, 0.003, 8, 120);
    const outerRingMat = new THREE.MeshBasicMaterial({
      color: 0x9a7b4f,
      transparent: true,
      opacity: 0.22,
    });
    const outerRing = new THREE.Mesh(outerRingGeo, outerRingMat);
    outerRing.rotation.x = Math.PI / 2 + 0.35;
    outerRing.rotation.z = 0.4;
    scene.add(outerRing);

    // 4. East Africa regional landmass contour dots (subtle sculptural relief)
    const eaDotCoords: [number, number][] = [
      [11, 41], [9, 39], [6, 37], [4, 35], [2, 34], [0, 32], [-1, 30], [-3, 29],
      [-6, 31], [-8, 33], [-10, 36], [-10, 39], [-7, 39], [-4, 39.5], [-2, 41],
      [2, 44], [5, 46], [8, 44], [10, 43], [1, 36], [-2, 36.8], [-3, 35],
      [0.5, 35.5], [-1.5, 33.5], [-4.5, 34.5], [-5.5, 37], [3, 38], [6, 40],
      [-2.5, 38], [1.5, 39], [-7.5, 36], [4.5, 33],
    ];
    const dotPositions: number[] = [];
    for (const [lat, lng] of eaDotCoords) {
      const v = latLngToVec3(lat, lng, RADIUS * 1.006);
      dotPositions.push(v.x, v.y, v.z);
    }
    const dotsGeo = new THREE.BufferGeometry();
    dotsGeo.setAttribute("position", new THREE.Float32BufferAttribute(dotPositions, 3));
    const dotsMat = new THREE.PointsMaterial({
      color: 0xc4a46f,
      size: 0.032,
      transparent: true,
      opacity: 0.55,
    });
    globeGroup.add(new THREE.Points(dotsGeo, dotsMat));

    // 5. Hub nodes + interactive hit targets
    const hubMeshes: {
      hub: RegionalHub;
      mesh: THREE.Mesh;
      ring: THREE.Mesh;
      hitMesh: THREE.Mesh;
      pos: THREE.Vector3;
    }[] = [];

    const hitTargets: THREE.Object3D[] = [];

    for (const hub of REGIONAL_HUBS) {
      const pos = latLngToVec3(hub.lat, hub.lng, RADIUS * 1.018);

      const nodeGeo = new THREE.SphereGeometry(hub.isHq ? 0.052 : 0.038, 20, 20);
      const nodeMat = new THREE.MeshStandardMaterial({
        color: hub.isHq ? 0x2d6a4f : 0xc4a46f,
        emissive: hub.isHq ? 0x1b4332 : 0x5c4728,
        emissiveIntensity: 0.45,
        roughness: 0.3,
        metalness: 0.6,
      });
      const mesh = new THREE.Mesh(nodeGeo, nodeMat);
      mesh.position.copy(pos);
      globeGroup.add(mesh);

      // Subtle architectural ring aligned to sphere normal
      const ringGeo = new THREE.RingGeometry(
        hub.isHq ? 0.072 : 0.055,
        hub.isHq ? 0.088 : 0.068,
        32
      );
      const ringMat = new THREE.MeshBasicMaterial({
        color: hub.isHq ? 0x6ee7b7 : 0xc4a46f,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.85,
      });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.position.copy(pos.clone().multiplyScalar(1.008));
      ring.lookAt(pos.clone().multiplyScalar(2));
      globeGroup.add(ring);

      // Invisible larger sphere for comfortable click/hover raycasting
      const hitGeo = new THREE.SphereGeometry(0.11, 12, 12);
      const hitMat = new THREE.MeshBasicMaterial({ visible: false });
      const hitMesh = new THREE.Mesh(hitGeo, hitMat);
      hitMesh.position.copy(pos);
      hitMesh.userData = { hubId: hub.id, hubName: hub.name };
      globeGroup.add(hitMesh);
      hitTargets.push(hitMesh);

      hubMeshes.push({ hub, mesh, ring, hitMesh, pos });
    }

    // 6. Smooth geodesic arcs from Nairobi HQ to the 5 regional hubs + traveling brass pulses
    const hqPos = hubMeshes.find((h) => h.hub.isHq)!.pos;
    const corridorPulses: { curve: THREE.QuadraticBezierCurve3; dot: THREE.Mesh; speed: number; offset: number }[] = [];

    for (let idx = 0; idx < hubMeshes.length; idx++) {
      const target = hubMeshes[idx];
      if (target.hub.isHq) continue;

      const mid = hqPos
        .clone()
        .add(target.pos)
        .multiplyScalar(0.5)
        .normalize()
        .multiplyScalar(RADIUS * 1.18);

      const curve = new THREE.QuadraticBezierCurve3(hqPos, mid, target.pos);
      const arcPts = curve.getPoints(48);
      const arcGeo = new THREE.BufferGeometry().setFromPoints(arcPts);
      const arcMat = new THREE.LineBasicMaterial({
        color: 0xc4a46f,
        transparent: true,
        opacity: 0.72,
      });
      globeGroup.add(new THREE.Line(arcGeo, arcMat));

      const pulseGeo = new THREE.SphereGeometry(0.02, 10, 10);
      const pulseMat = new THREE.MeshBasicMaterial({
        color: 0xf5e6c8,
      });
      const dot = new THREE.Mesh(pulseGeo, pulseMat);
      globeGroup.add(dot);
      corridorPulses.push({
        curve,
        dot,
        speed: 0.24 + (idx % 3) * 0.06,
        offset: idx * 0.21,
      });
    }

    // Drag-to-rotate + raycasting interaction
    let isDragging = false;
    let dragMoved = false;
    let prevX = 0;
    let prevY = 0;
    let velX = 0;
    let velY = 0;

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();

    const updatePointer = (clientX: number, clientY: number) => {
      const rect = renderer!.domElement.getBoundingClientRect();
      pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    };

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      dragMoved = false;
      prevX = e.clientX;
      prevY = e.clientY;
    };

    const onPointerMove = (e: PointerEvent) => {
      updatePointer(e.clientX, e.clientY);
      if (isDragging) {
        const dx = e.clientX - prevX;
        const dy = e.clientY - prevY;
        if (Math.abs(dx) > 2 || Math.abs(dy) > 2) dragMoved = true;
        velY = dx * 0.0065;
        velX = dy * 0.0045;
        globeGroup.rotation.y += velY;
        globeGroup.rotation.x = Math.max(-0.55, Math.min(0.65, globeGroup.rotation.x + velX));
        prevX = e.clientX;
        prevY = e.clientY;
      } else {
        raycaster.setFromCamera(pointer, camera);
        const hits = raycaster.intersectObjects(hitTargets, false);
        if (hits.length > 0) {
          const name = hits[0].object.userData.hubName as string;
          setHoveredHub(name);
          renderer!.domElement.style.cursor = "pointer";
        } else {
          setHoveredHub(null);
          renderer!.domElement.style.cursor = "grab";
        }
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!dragMoved) {
        updatePointer(e.clientX, e.clientY);
        raycaster.setFromCamera(pointer, camera);
        const hits = raycaster.intersectObjects(hitTargets, false);
        if (hits.length > 0) {
          const hubId = hits[0].object.userData.hubId as HubId;
          onSelectHubRef.current(hubId);
        }
      }
      isDragging = false;
    };

    const domEl = renderer.domElement;
    domEl.style.cursor = "grab";
    domEl.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);

    const onResize = () => {
      if (!container || !renderer) return;
      const w = container.clientWidth || 440;
      const h = container.clientHeight || 360;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", onResize);

    // Animation loop (always runs regardless of OS reduced-motion setting)
    let animId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      if (!isDragging) {
        globeGroup.rotation.y += velY;
        globeGroup.rotation.x = Math.max(-0.55, Math.min(0.65, globeGroup.rotation.x + velX));
        velX *= 0.92;
        velY *= 0.92;
        // Gentle sculptural sway around East Africa so the 6 hubs stay framed
        globeGroup.rotation.y += Math.sin(t * 0.35) * 0.00055;
      }

      brassRing.rotation.z = t * 0.06;
      outerRing.rotation.z = -t * 0.04;

      // Update active hub highlight & subtle ring pulse
      const currentActive = activeHubRef.current;
      for (const item of hubMeshes) {
        const isActive = item.hub.id === currentActive;
        const mat = item.mesh.material as THREE.MeshStandardMaterial;
        const rMat = item.ring.material as THREE.MeshBasicMaterial;
        if (isActive) {
          const pulse = 1 + Math.sin(t * 3.4) * 0.24;
          item.ring.scale.set(pulse, pulse, 1);
          rMat.opacity = 0.95;
          rMat.color.setHex(0xe5c88f);
          mat.emissiveIntensity = 0.85;
          item.mesh.scale.setScalar(1.22);
        } else {
          item.ring.scale.set(1, 1, 1);
          rMat.opacity = 0.42;
          rMat.color.setHex(item.hub.isHq ? 0x6ee7b7 : 0xc4a46f);
          mat.emissiveIntensity = 0.38;
          item.mesh.scale.setScalar(1);
        }
      }

      // Move antique-brass trade signals along each corridor arc
      for (const p of corridorPulses) {
        const u = (t * p.speed + p.offset) % 1;
        p.dot.position.copy(p.curve.getPoint(u));
      }

      renderer!.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(animId);
      domEl.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("resize", onResize);
      renderer?.dispose();
    };
  }, []);

  const activeHub =
    REGIONAL_HUBS.find((h) => h.id === activeHubId) || REGIONAL_HUBS[0];

  return (
    <div className="relative flex flex-col border border-[rgba(17,24,39,0.14)] bg-[#111827] text-[#F8F7F4]">
      {/* Top architectural coordinate bar */}
      <div className="flex items-center justify-between border-b border-white/10 px-4 py-2.5 text-[11px] tracking-[0.14em] uppercase">
        <span className="font-tabular text-[#C4A46F]">
          EAC CORRIDOR NETWORK · 3D
        </span>
        <span className="font-tabular text-white/60">
          {hoveredHub ? `Inspect: ${hoveredHub}` : "01°17'S · 36°49'E"}
        </span>
      </div>

      {/* 3D Canvas or Architectural SVG Fallback */}
      <div className="relative h-[220px] w-full sm:h-[228px]">
        {!webglFailed ? (
          <div ref={mountRef} className="h-full w-full" aria-label="Interactive 3D East African trade corridor globe" />
        ) : (
          <svg
            viewBox="0 0 420 280"
            className="h-full w-full p-4"
            role="img"
            aria-label="East African regional advisory corridors"
          >
            <circle cx="210" cy="140" r="108" fill="#16202C" stroke="#9A7B4F" strokeOpacity="0.45" />
            <ellipse cx="210" cy="140" rx="108" ry="38" fill="none" stroke="#64748B" strokeOpacity="0.3" />
            <ellipse cx="210" cy="140" rx="44" ry="108" fill="none" stroke="#64748B" strokeOpacity="0.3" />
            <line x1="218" y1="138" x2="256" y2="176" stroke="#C4A46F" strokeWidth="1.2" />
            <line x1="218" y1="138" x2="152" y2="146" stroke="#C4A46F" strokeWidth="1.2" />
            <line x1="218" y1="138" x2="174" y2="112" stroke="#C4A46F" strokeWidth="1.2" />
            <line x1="218" y1="138" x2="246" y2="206" stroke="#C4A46F" strokeWidth="1.2" />
            <line x1="218" y1="138" x2="230" y2="62" stroke="#C4A46F" strokeWidth="1.2" />
            <circle cx="218" cy="138" r="6" fill="#2D6A4F" stroke="#F8F7F4" strokeWidth="1.5" />
          </svg>
        )}

        <div className="pointer-events-none absolute bottom-2.5 left-4 text-[10px] tracking-[0.12em] text-white/50 uppercase">
          Drag to rotate · Select any hub
        </div>
      </div>

      {/* Synced Regional Hub Selector + Live Practice Readout */}
      <div className="border-t border-white/10 bg-[#0D131E] px-4 py-2.5">
        <div className="flex flex-wrap gap-1.5">
          {REGIONAL_HUBS.map((hub) => {
            const isSelected = hub.id === activeHubId;
            return (
              <button
                key={hub.id}
                type="button"
                onClick={() => onSelectHub(hub.id)}
                className={`cursor-pointer border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                  isSelected
                    ? "border-[#C4A46F] bg-[#1B4332] text-[#F8F7F4]"
                    : "border-white/15 bg-transparent text-white/70 hover:border-white/40 hover:text-white"
                }`}
              >
                {hub.name}
              </button>
            );
          })}
        </div>

        <div className="mt-3 grid grid-cols-1 gap-2 border-t border-white/10 pt-2.5 sm:grid-cols-[1fr_auto] sm:items-end">
          <div>
            <p className="text-[11px] tracking-[0.12em] text-[#C4A46F] uppercase">
              {activeHub.country} · {activeHub.role}
            </p>
            <p className="mt-0.5 text-xs leading-relaxed text-white/85">
              {activeHub.focus}
            </p>
          </div>
          <div className="flex items-baseline gap-2 sm:flex-col sm:items-end sm:gap-0">
            <span className="font-tabular text-lg font-medium text-[#F8F7F4]">
              {activeHub.activeClients}
            </span>
            <span className="text-[10px] tracking-[0.12em] text-white/55 uppercase">
              Active Mandates
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
