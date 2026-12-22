"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { REGIONAL_HUBS, type HubId, type RegionalHub } from "@/lib/meridian-data";

interface EastAfricaNetwork3DProps {
  activeHubId: HubId;
  onSelectHub: (id: HubId) => void;
}

// Sculptural regional projection centered on Nairobi (-1.29 deg, 36.82 deg).
// Preserves authentic East African compass bearings while magnifying angular
// spread (2.65x) so all 6 corridor hubs are unmistakably legible on the sphere.
const CENTER_LAT = -1.29;
const CENTER_LNG = 36.82;
const REGIONAL_SPREAD = 2.65;

function hubToSculpturalAngles(lat: number, lng: number) {
  const sLat = Math.max(-52, Math.min(52, (lat - CENTER_LAT) * REGIONAL_SPREAD));
  const sLng = (lng - CENTER_LNG) * REGIONAL_SPREAD;
  return { sLat, sLng };
}

function sculpturalToVec3(lat: number, lng: number, radius: number): THREE.Vector3 {
  const { sLat, sLng } = hubToSculpturalAngles(lat, lng);
  const phi = (90 - sLat) * (Math.PI / 180);
  const theta = sLng * (Math.PI / 180);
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
  return pad(latDeg) + "°" + pad(latMin) + "'" + latDir + " · " + pad(lngDeg) + "°" + pad(lngMin) + "'" + lngDir;
}

const CORRIDOR_LINKS: [HubId, HubId, boolean][] = [
  ["nairobi", "mombasa", true],
  ["nairobi", "kampala", true],
  ["nairobi", "kigali", true],
  ["nairobi", "dar", true],
  ["nairobi", "addis", true],
  ["mombasa", "dar", false],
  ["kampala", "kigali", false],
];

export default function EastAfricaNetwork3D({
  activeHubId,
  onSelectHub,
}: EastAfricaNetwork3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const activeHubRef = useRef<HubId>(activeHubId);
  const onSelectHubRef = useRef(onSelectHub);
  const targetRotRef = useRef<{ x: number; y: number } | null>(null);
  const [webglFailed, setWebglFailed] = useState(false);
  const [hoveredHub, setHoveredHub] = useState<string | null>(null);

  useEffect(() => {
    activeHubRef.current = activeHubId;
    const hub = REGIONAL_HUBS.find((h) => h.id === activeHubId);
    if (hub) {
      const { sLat, sLng } = hubToSculpturalAngles(hub.lat, hub.lng);
      targetRotRef.current = {
        y: (-(sLng * Math.PI) / 180) * 0.55,
        x: ((sLat * Math.PI) / 180) * 0.42 + 0.08,
      };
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

    const width = container.clientWidth || 320;
    const height = container.clientHeight || 260;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, width / height, 0.1, 100);
    camera.position.set(0, 0.14, 4.55);
    camera.lookAt(0, 0, 0);

    const ambient = new THREE.AmbientLight(0xf3efe6, 1.15);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xfff4df, 1.65);
    keyLight.position.set(4.5, 3.5, 5.5);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x6ee7b7, 0.75);
    rimLight.position.set(-4.5, -1.5, -2.5);
    scene.add(rimLight);

    const brassAccent = new THREE.PointLight(0xd4b47c, 0.9, 10);
    brassAccent.position.set(1.8, 1.6, 3.2);
    scene.add(brassAccent);

    const globeGroup = new THREE.Group();
    globeGroup.rotation.set(0.08, -0.06, 0);
    scene.add(globeGroup);

    const RADIUS = 1.28;

    // 1. Brushed obsidian-slate architectural sphere core
    const coreGeo = new THREE.SphereGeometry(RADIUS * 0.985, 56, 56);
    const coreMat = new THREE.MeshStandardMaterial({
      color: 0x0f1c18,
      roughness: 0.56,
      metalness: 0.34,
    });
    globeGroup.add(new THREE.Mesh(coreGeo, coreMat));

    // 2. Subtle emerald-slate atmospheric rim shell
    const rimGeo = new THREE.SphereGeometry(RADIUS * 1.022, 48, 48);
    const rimMat = new THREE.MeshBasicMaterial({
      color: 0x2d6a4f,
      transparent: true,
      opacity: 0.16,
      side: THREE.BackSide,
    });
    globeGroup.add(new THREE.Mesh(rimGeo, rimMat));

    // 3. Precision architectural graticule
    const graticuleMat = new THREE.LineBasicMaterial({
      color: 0x94a3b8,
      transparent: true,
      opacity: 0.17,
    });
    const equatorMat = new THREE.LineBasicMaterial({
      color: 0xc4a46f,
      transparent: true,
      opacity: 0.36,
    });

    for (let lat = -60; lat <= 60; lat += 20) {
      const r = RADIUS * Math.cos((lat * Math.PI) / 180);
      const y = RADIUS * Math.sin((lat * Math.PI) / 180);
      const pts: THREE.Vector3[] = [];
      for (let i = 0; i <= 72; i++) {
        const a = (i / 72) * Math.PI * 2;
        pts.push(new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r));
      }
      const lineGeo = new THREE.BufferGeometry().setFromPoints(pts);
      globeGroup.add(new THREE.Line(lineGeo, lat === 0 ? equatorMat : graticuleMat));
    }

    for (let lng = 0; lng < 180; lng += 30) {
      const rad = (lng * Math.PI) / 180;
      const pts: THREE.Vector3[] = [];
      for (let i = 0; i <= 72; i++) {
        const a = (i / 72) * Math.PI * 2;
        pts.push(
          new THREE.Vector3(
            RADIUS * Math.cos(a) * Math.cos(rad),
            RADIUS * Math.sin(a),
            RADIUS * Math.cos(a) * Math.sin(rad)
          )
        );
      }
      const lineGeo = new THREE.BufferGeometry().setFromPoints(pts);
      globeGroup.add(new THREE.Line(lineGeo, graticuleMat));
    }

    // 4. Sculptural brushed-brass armillary orbital rings
    const armillary1Geo = new THREE.TorusGeometry(RADIUS * 1.19, 0.006, 16, 128);
    const armillary1Mat = new THREE.MeshStandardMaterial({
      color: 0xd8b67a,
      emissive: 0x5c441e,
      emissiveIntensity: 0.35,
      roughness: 0.24,
      metalness: 0.86,
      transparent: true,
      opacity: 0.82,
    });
    const armillary1 = new THREE.Mesh(armillary1Geo, armillary1Mat);
    armillary1.rotation.set(Math.PI * 0.42, 0.25, -0.18);
    scene.add(armillary1);

    const armillary2Geo = new THREE.TorusGeometry(RADIUS * 1.3, 0.0035, 12, 128);
    const armillary2Mat = new THREE.MeshStandardMaterial({
      color: 0xc9a465,
      roughness: 0.35,
      metalness: 0.72,
      transparent: true,
      opacity: 0.42,
    });
    const armillary2 = new THREE.Mesh(armillary2Geo, armillary2Mat);
    armillary2.rotation.set(Math.PI * 0.56, -0.35, 0.22);
    scene.add(armillary2);

    // 5. Hub positions, vertical architectural pin spires, nodes & pulsing reticles
    const hubVecs = new Map<HubId, THREE.Vector3>();
    const hubMeshes: {
      hub: RegionalHub;
      hitMesh: THREE.Mesh;
      coreMesh: THREE.Mesh;
      outerRing: THREE.Mesh;
      pulseRing: THREE.Mesh;
      spireMat: THREE.LineBasicMaterial;
    }[] = [];

    for (const hub of REGIONAL_HUBS) {
      const surfacePos = sculpturalToVec3(hub.lat, hub.lng, RADIUS * 1.005);
      const normal = surfacePos.clone().normalize();
      const spireHeight = hub.isHq ? 0.14 : 0.085;
      const tipPos = normal.clone().multiplyScalar(RADIUS + spireHeight);
      hubVecs.set(hub.id, tipPos);

      const spireGeo = new THREE.BufferGeometry().setFromPoints([surfacePos, tipPos]);
      const spireMat = new THREE.LineBasicMaterial({
        color: hub.isHq ? 0xe5c98b : 0x94a3b8,
        transparent: true,
        opacity: hub.isHq ? 0.9 : 0.55,
      });
      globeGroup.add(new THREE.Line(spireGeo, spireMat));

      const baseGeo = new THREE.RingGeometry(0.018, 0.032, 24);
      const baseMat = new THREE.MeshBasicMaterial({
        color: 0xc4a46f,
        transparent: true,
        opacity: 0.45,
        side: THREE.DoubleSide,
      });
      const baseDisc = new THREE.Mesh(baseGeo, baseMat);
      baseDisc.position.copy(surfacePos.clone().multiplyScalar(1.004));
      baseDisc.lookAt(normal.clone().multiplyScalar(3));
      globeGroup.add(baseDisc);

      const nodeGeo = new THREE.SphereGeometry(hub.isHq ? 0.056 : 0.038, 24, 24);
      const nodeMat = new THREE.MeshStandardMaterial({
        color: hub.isHq ? 0x2d6a4f : 0xe5c98b,
        emissive: hub.isHq ? 0x1b4332 : 0x9a7b4f,
        emissiveIntensity: hub.isHq ? 0.7 : 0.45,
        roughness: 0.25,
        metalness: 0.5,
      });
      const coreMesh = new THREE.Mesh(nodeGeo, nodeMat);
      coreMesh.position.copy(tipPos);
      globeGroup.add(coreMesh);

      const outerGeo = new THREE.RingGeometry(
        hub.isHq ? 0.075 : 0.055,
        hub.isHq ? 0.092 : 0.068,
        32
      );
      const outerMat = new THREE.MeshBasicMaterial({
        color: 0xe5c98b,
        transparent: true,
        opacity: 0.75,
        side: THREE.DoubleSide,
      });
      const outerRing = new THREE.Mesh(outerGeo, outerMat);
      outerRing.position.copy(tipPos.clone().addScaledVector(normal, 0.004));
      outerRing.lookAt(normal.clone().multiplyScalar(5));
      globeGroup.add(outerRing);

      const pulseGeo = new THREE.RingGeometry(0.06, 0.074, 32);
      const pulseMat = new THREE.MeshBasicMaterial({
        color: 0x6ee7b7,
        transparent: true,
        opacity: 0.5,
        side: THREE.DoubleSide,
      });
      const pulseRing = new THREE.Mesh(pulseGeo, pulseMat);
      pulseRing.position.copy(tipPos.clone().addScaledVector(normal, 0.006));
      pulseRing.lookAt(normal.clone().multiplyScalar(5));
      globeGroup.add(pulseRing);

      const hitGeo = new THREE.SphereGeometry(0.14, 12, 12);
      const hitMat = new THREE.MeshBasicMaterial({ visible: false });
      const hitMesh = new THREE.Mesh(hitGeo, hitMat);
      hitMesh.position.copy(tipPos);
      hitMesh.userData = { hubId: hub.id, hubName: hub.name };
      globeGroup.add(hitMesh);

      hubMeshes.push({ hub, hitMesh, coreMesh, outerRing, pulseRing, spireMat });
    }

    // 6. Elevated geodesic corridor arcs + continuous animated trade-pulse particles
    const corridorCurves: {
      from: HubId;
      to: HubId;
      curve: THREE.QuadraticBezierCurve3;
      lineMat: THREE.LineBasicMaterial;
      pulseMesh: THREE.Mesh;
      speed: number;
      phase: number;
      primary: boolean;
    }[] = [];

    CORRIDOR_LINKS.forEach(([fromId, toId, primary], idx) => {
      const p1 = hubVecs.get(fromId);
      const p2 = hubVecs.get(toId);
      if (!p1 || !p2) return;

      const mid = p1.clone().add(p2).multiplyScalar(0.5);
      const dist = p1.distanceTo(p2);
      mid.normalize().multiplyScalar(RADIUS + 0.22 + dist * 0.26);

      const curve = new THREE.QuadraticBezierCurve3(p1, mid, p2);
      const points = curve.getPoints(48);
      const arcGeo = new THREE.BufferGeometry().setFromPoints(points);
      const lineMat = new THREE.LineBasicMaterial({
        color: primary ? 0xd4b47c : 0x64748b,
        transparent: true,
        opacity: primary ? 0.65 : 0.32,
      });
      globeGroup.add(new THREE.Line(arcGeo, lineMat));

      const pulseGeo = new THREE.SphereGeometry(primary ? 0.022 : 0.016, 12, 12);
      const pulseMat = new THREE.MeshBasicMaterial({
        color: primary ? 0xf5e6c4 : 0x6ee7b7,
      });
      const pulseMesh = new THREE.Mesh(pulseGeo, pulseMat);
      globeGroup.add(pulseMesh);

      corridorCurves.push({
        from: fromId,
        to: toId,
        curve,
        lineMat,
        pulseMesh,
        speed: primary ? 0.24 + (idx % 3) * 0.04 : 0.18,
        phase: (idx * 0.19) % 1,
        primary,
      });
    });

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let isDragging = false;
    let movedDist = 0;
    let prevX = 0;
    let prevY = 0;
    let velY = 0;
    let velX = 0;

    const getPointerCoords = (e: PointerEvent) => {
      const rect = renderer!.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    };

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      movedDist = 0;
      prevX = e.clientX;
      prevY = e.clientY;
      targetRotRef.current = null;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (isDragging) {
        const dx = e.clientX - prevX;
        const dy = e.clientY - prevY;
        movedDist += Math.abs(dx) + Math.abs(dy);
        globeGroup.rotation.y += dx * 0.006;
        globeGroup.rotation.x = Math.max(-0.65, Math.min(0.65, globeGroup.rotation.x + dy * 0.0045));
        velY = dx * 0.0005;
        velX = dy * 0.0004;
        prevX = e.clientX;
        prevY = e.clientY;
      } else {
        getPointerCoords(e);
        raycaster.setFromCamera(pointer, camera);
        const hits = raycaster.intersectObjects(hubMeshes.map((h) => h.hitMesh));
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
      if (isDragging && movedDist < 6) {
        getPointerCoords(e);
        raycaster.setFromCamera(pointer, camera);
        const hits = raycaster.intersectObjects(hubMeshes.map((h) => h.hitMesh));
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

    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(200, Math.floor(entry.contentRect.width));
        const h = Math.max(180, Math.floor(entry.contentRect.height));
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer!.setSize(w, h);
      }
    });
    ro.observe(container);

    // Continuous animation loop (intentionally runs regardless of prefers-reduced-motion)
    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      const activeId = activeHubRef.current;

      if (!isDragging) {
        if (targetRotRef.current) {
          globeGroup.rotation.y += (targetRotRef.current.y - globeGroup.rotation.y) * 0.055;
          globeGroup.rotation.x += (targetRotRef.current.x - globeGroup.rotation.x) * 0.055;
          globeGroup.rotation.y += Math.sin(t * 0.45) * 0.00045;
        } else {
          globeGroup.rotation.y += 0.0014 + velY;
          globeGroup.rotation.x = Math.max(-0.6, Math.min(0.6, globeGroup.rotation.x + velX));
          velY *= 0.94;
          velX *= 0.94;
        }
      }

      armillary1.rotation.z = -0.18 + Math.sin(t * 0.25) * 0.06;
      armillary2.rotation.z = 0.22 - t * 0.04;

      for (const item of hubMeshes) {
        const isActive = item.hub.id === activeId;
        const mat = item.coreMesh.material as THREE.MeshStandardMaterial;
        const outerMat = item.outerRing.material as THREE.MeshBasicMaterial;
        const pulseMat = item.pulseRing.material as THREE.MeshBasicMaterial;

        const targetScale = isActive ? 1.38 : 1.0;
        item.coreMesh.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.12);

        if (isActive) {
          mat.color.setHex(0x34d399);
          mat.emissive.setHex(0x1b4332);
          mat.emissiveIntensity = 1.1;
          outerMat.color.setHex(0xf5e6c4);
          outerMat.opacity = 0.95;
          item.spireMat.opacity = 1.0;

          const wave = (t * 0.85) % 1;
          const pScale = 1 + wave * 2.1;
          item.pulseRing.scale.set(pScale, pScale, 1);
          pulseMat.opacity = (1 - wave) * 0.7;
          item.pulseRing.visible = true;
        } else {
          mat.color.setHex(item.hub.isHq ? 0x2d6a4f : 0xd4b47c);
          mat.emissive.setHex(item.hub.isHq ? 0x1b4332 : 0x7c5e34);
          mat.emissiveIntensity = 0.45;
          outerMat.color.setHex(0xc4a46f);
          outerMat.opacity = 0.45;
          item.spireMat.opacity = 0.55;
          item.pulseRing.visible = false;
        }
      }

      for (const c of corridorCurves) {
        const connected = c.from === activeId || c.to === activeId;
        c.lineMat.opacity = connected ? 0.92 : c.primary ? 0.42 : 0.22;
        c.lineMat.color.setHex(connected ? 0xe5c98b : c.primary ? 0x9a7b4f : 0x64748b);

        const u = (t * c.speed + c.phase) % 1;
        c.curve.getPointAt(u, c.pulseMesh.position);
        const s = connected ? 1.25 : 0.85;
        c.pulseMesh.scale.set(s, s, s);
      }

      renderer!.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      domEl.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      renderer?.dispose();
    };
  }, []);

  const activeHub =
    REGIONAL_HUBS.find((h) => h.id === activeHubId) ?? REGIONAL_HUBS[0];

  return (
    <div className="relative flex min-w-0 w-full max-w-full flex-col text-[#F5F2EB]">
      {/* Seamless floating telemetry header — no heavy box frame */}
      <div className="flex items-center justify-between gap-2 pb-1">
        <div className="flex items-center gap-2">
          <span className="h-1.5 w-1.5 rounded-full bg-[#C9A465]" />
          <span className="font-tabular whitespace-nowrap text-[9px] tracking-[0.14em] text-[#C9A465] uppercase sm:text-[10px] sm:tracking-[0.18em]">
            EAC Corridor · 3D
          </span>
        </div>
        <span className="font-tabular whitespace-nowrap text-[9px] tracking-[0.1em] text-[#F5F2EB]/55 sm:text-[10px] sm:tracking-[0.14em]">
          {formatCoords(activeHub.lat, activeHub.lng)}
        </span>
      </div>

      {/* Borderless obsidian stage with subtle architectural corner ticks */}
      <div className="relative h-[220px] w-full overflow-hidden sm:h-[255px] lg:h-[250px] xl:h-[295px]">
        <span className="pointer-events-none absolute top-0 left-0 h-3 w-3 border-t border-l border-[#C9A465]/40" aria-hidden="true" />
        <span className="pointer-events-none absolute top-0 right-0 h-3 w-3 border-t border-r border-[#C9A465]/40" aria-hidden="true" />
        <span className="pointer-events-none absolute bottom-0 left-0 h-3 w-3 border-b border-l border-[#C9A465]/40" aria-hidden="true" />
        <span className="pointer-events-none absolute bottom-0 right-0 h-3 w-3 border-b border-r border-[#C9A465]/40" aria-hidden="true" />

        {webglFailed ? (
          <div className="flex h-full flex-col items-center justify-center px-6 text-center">
            <p className="font-editorial text-xl text-[#F5F2EB]">
              East African Corridor Network
            </p>
            <p className="mt-1 text-xs text-[#F5F2EB]/65">
              Nairobi HQ · Mombasa · Kigali · Kampala · Dar es Salaam · Addis Ababa
            </p>
          </div>
        ) : (
          <div
            ref={mountRef}
            className="h-full w-full cursor-grab active:cursor-grabbing"
            aria-label="Interactive 3D East African corridor network"
          />
        )}

        {hoveredHub && (
          <div className="pointer-events-none absolute top-3 left-3 border border-[#C9A465]/55 bg-[#0B1411]/90 px-2.5 py-1 font-tabular text-[10px] tracking-[0.12em] text-[#F5F2EB] uppercase backdrop-blur-sm">
            {hoveredHub}
          </div>
        )}

        <div className="pointer-events-none absolute bottom-2 right-3 font-tabular text-[9px] tracking-[0.14em] text-[#F5F2EB]/40 uppercase">
          Drag to orbit · Click hub
        </div>
      </div>

      {/* Minimal architectural hub selector & active mandate readout */}
      <div className="mt-2 border-t border-white/10 pt-2.5">
        <div className="flex flex-wrap gap-1.5">
          {REGIONAL_HUBS.map((hub) => {
            const active = hub.id === activeHubId;
            return (
              <button
                key={hub.id}
                type="button"
                onClick={() => onSelectHub(hub.id)}
                className={
                  "cursor-pointer border px-2 py-0.5 font-tabular text-[10px] tracking-[0.06em] transition-all duration-200 " +
                  (active
                    ? "border-[#C9A465] bg-[#C9A465]/18 text-[#F5F2EB]"
                    : "border-white/12 bg-transparent text-[#F5F2EB]/62 hover:border-[#C9A465]/50 hover:text-[#F5F2EB]")
                }
              >
                {hub.name}
              </button>
            );
          })}
        </div>

        <div className="mt-2.5 flex items-end justify-between gap-4 border-t border-white/10 pt-2.5">
          <div className="min-w-0">
            <p className="font-tabular text-[10px] tracking-[0.14em] text-[#C9A465] uppercase">
              {activeHub.country} · {activeHub.role}
            </p>
            <p className="mt-0.5 line-clamp-1 text-xs text-[#F5F2EB]/85">
              {activeHub.focus}
            </p>
          </div>
          <div className="shrink-0 text-right">
            <p className="font-tabular text-lg leading-none font-semibold text-[#F5F2EB]">
              {activeHub.activeClients}
            </p>
            <p className="mt-0.5 font-tabular whitespace-nowrap text-[9px] tracking-[0.14em] text-[#F5F2EB]/50 uppercase">
              Mandates
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
