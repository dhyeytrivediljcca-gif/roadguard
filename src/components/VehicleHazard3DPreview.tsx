import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RotateCcw } from 'lucide-react';
import { VehicleProfile } from '../types/hazard';
import {
  createRadialShadowTexture,
  createStudioEnvironment,
  detectSoftwareWebGL,
  disposeSceneResources,
  scheduleSoftwareFrame,
} from '../utils/threeHelpers';

interface VehicleHazard3DPreviewProps {
  vehicleProfile: VehicleProfile;
  riskScore: number;
  riskColor: string;
}

function buildVehicleMesh(profile: VehicleProfile): THREE.Group {
  const group = new THREE.Group();

  const navyMat = new THREE.MeshPhysicalMaterial({
    color: 0x0b1f3a,
    metalness: 0.72,
    roughness: 0.22,
    clearcoat: 0.9,
  });
  const silverMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    metalness: 0.85,
    roughness: 0.22,
  });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x93c5fd,
    metalness: 0.1,
    roughness: 0.1,
    clearcoat: 1.0,
  });
  const tireMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.88,
    metalness: 0.08,
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: 0x1d4ed8,
    emissive: 0x1d4ed8,
    emissiveIntensity: 0.4,
    roughness: 0.3,
  });

  if (profile === 'Two-Wheeler' || profile === 'Bicycle') {
    const isMoto = profile === 'Two-Wheeler';
    const wheelR = isMoto ? 0.26 : 0.3;
    const wheelGeo = new THREE.TorusGeometry(wheelR, isMoto ? 0.065 : 0.032, 14, 28);
    const frontWheel = new THREE.Mesh(wheelGeo, tireMat);
    frontWheel.rotation.y = Math.PI / 2;
    frontWheel.position.set(0, wheelR, -0.58);
    const rearWheel = new THREE.Mesh(wheelGeo, tireMat);
    rearWheel.rotation.y = Math.PI / 2;
    rearWheel.position.set(0, wheelR, 0.58);
    group.add(frontWheel, rearWheel);

    // Alloy hubs
    const hubGeo = new THREE.CylinderGeometry(wheelR * 0.52, wheelR * 0.52, 0.05, 16);
    hubGeo.rotateZ(Math.PI / 2);
    const fHub = new THREE.Mesh(hubGeo, silverMat);
    fHub.position.copy(frontWheel.position);
    const rHub = new THREE.Mesh(hubGeo, silverMat);
    rHub.position.copy(rearWheel.position);
    group.add(fHub, rHub);

    // Frame / Tank
    const frame = new THREE.Mesh(
      new THREE.BoxGeometry(isMoto ? 0.24 : 0.08, isMoto ? 0.24 : 0.08, 1.05),
      navyMat
    );
    frame.position.set(0, isMoto ? 0.52 : 0.56, 0);
    group.add(frame);

    // Fork & Handlebars
    const fork = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.62, 10), silverMat);
    fork.position.set(0, 0.55, -0.45);
    fork.rotation.x = 0.28;
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.52, 10), silverMat);
    bar.rotation.z = Math.PI / 2;
    bar.position.set(0, 0.82, -0.36);
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.1, 0.48), tireMat);
    seat.position.set(0, 0.66, 0.28);
    const headlamp = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 12), glassMat);
    headlamp.position.set(0, 0.7, -0.55);
    group.add(fork, bar, seat, headlamp);
    return group;
  }

  if (profile === 'Auto-Rickshaw') {
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.5, 1.35), navyMat);
    body.position.set(0, 0.42, 0.15);
    const canopy = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.52, 1.15), silverMat);
    canopy.position.set(0, 0.92, 0.22);
    const windshield = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.42, 0.08), glassMat);
    windshield.position.set(0, 0.85, -0.42);
    windshield.rotation.x = -0.2;
    group.add(body, canopy, windshield);

    const wGeo = new THREE.CylinderGeometry(0.18, 0.18, 0.12, 18);
    wGeo.rotateZ(Math.PI / 2);
    [
      [0, 0.18, -0.68],
      [-0.48, 0.18, 0.52],
      [0.48, 0.18, 0.52],
    ].forEach(([wx, wy, wz]) => {
      const w = new THREE.Mesh(wGeo, tireMat);
      w.position.set(wx, wy, wz);
      group.add(w);
    });
    return group;
  }

  if (profile === 'Heavy Commercial') {
    const cab = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.95, 0.82), navyMat);
    cab.position.set(0, 0.66, -0.68);
    const cargo = new THREE.Mesh(new THREE.BoxGeometry(1.24, 1.12, 1.65), silverMat);
    cargo.position.set(0, 0.78, 0.62);
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.12, 1.66), accentMat);
    stripe.position.set(0, 0.5, 0.62);
    const windshield = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.38, 0.06), glassMat);
    windshield.position.set(0, 0.86, -1.09);
    group.add(cab, cargo, stripe, windshield);

    const wGeo = new THREE.CylinderGeometry(0.24, 0.24, 0.16, 18);
    wGeo.rotateZ(Math.PI / 2);
    [
      [-0.58, 0.24, -0.72],
      [0.58, 0.24, -0.72],
      [-0.58, 0.24, 0.45],
      [0.58, 0.24, 0.45],
      [-0.58, 0.24, 1.05],
      [0.58, 0.24, 1.05],
    ].forEach(([wx, wy, wz]) => {
      const w = new THREE.Mesh(wGeo, tireMat);
      w.position.set(wx, wy, wz);
      group.add(w);
    });
    return group;
  }

  // Passenger Car default (6-part composite)
  const lower = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.36, 2.15), navyMat);
  lower.position.set(0, 0.36, 0);
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.34, 1.15), glassMat);
  cabin.position.set(0, 0.68, 0.08);
  const roof = new THREE.Mesh(new THREE.BoxGeometry(0.94, 0.06, 0.98), silverMat);
  roof.position.set(0, 0.86, 0.08);
  group.add(lower, cabin, roof);

  const wGeo = new THREE.CylinderGeometry(0.21, 0.21, 0.14, 18);
  wGeo.rotateZ(Math.PI / 2);
  [
    [-0.56, 0.21, -0.68],
    [0.56, 0.21, -0.68],
    [-0.56, 0.21, 0.68],
    [0.56, 0.21, 0.68],
  ].forEach(([wx, wy, wz]) => {
    const w = new THREE.Mesh(wGeo, tireMat);
    w.position.set(wx, wy, wz);
    group.add(w);
  });
  return group;
}

export const VehicleHazard3DPreview: React.FC<VehicleHazard3DPreviewProps> = ({
  vehicleProfile,
  riskScore,
  riskColor,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const vehicleAnchorRef = useRef<THREE.Group | null>(null);
  const riskRingRef = useRef<THREE.Mesh | null>(null);
  const hazardPatchRef = useRef<THREE.Mesh | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);

  const riskScoreRef = useRef(riskScore);
  riskScoreRef.current = riskScore;

  const [webglUnavailable, setWebglUnavailable] = useState(false);

  // Initialize Three.js Studio Scene once
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglUnavailable(true);
      return;
    }

    const w = container.clientWidth || 440;
    const h = container.clientHeight || 220;

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(w, h);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf1f5f9);
    scene.fog = new THREE.FogExp2(0xf1f5f9, 0.055);

    const envMap = createStudioEnvironment(renderer);
    scene.environment = envMap;

    const camera = new THREE.PerspectiveCamera(38, w / h, 0.1, 40);
    camera.position.set(3.2, 2.2, 3.6);
    cameraRef.current = camera;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enablePan = false;
    controls.enableZoom = false;
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.maxPolarAngle = Math.PI / 2 - 0.12;
    controls.minPolarAngle = 0.35;
    controls.target.set(0, 0.35, -0.35);
    controlsRef.current = controls;

    // Warm/Cool Lighting Rig
    const hemi = new THREE.HemisphereLight(0xffffff, 0xcbd5e1, 1.15);
    scene.add(hemi);

    const key = new THREE.DirectionalLight(0xfffbeb, 1.8);
    key.position.set(4, 6, 4);
    scene.add(key);

    const rim = new THREE.DirectionalLight(0x3b82f6, 0.9);
    rim.position.set(-4, 3, -4);
    scene.add(rim);

    // Asphalt Road Slab
    const roadSlab = new THREE.Mesh(
      new THREE.BoxGeometry(3.4, 0.12, 5.2),
      new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.82, metalness: 0.08 })
    );
    roadSlab.position.set(0, -0.06, -0.2);
    scene.add(roadSlab);

    // Subtle Grid Floor
    const grid = new THREE.GridHelper(18, 22, 0xcbd5e1, 0xe2e8f0);
    grid.position.y = -0.12;
    scene.add(grid);

    // Hazard Cavity & Dynamic Risk Pulse Ring
    const hazardPatch = new THREE.Mesh(
      new THREE.CylinderGeometry(0.45, 0.5, 0.03, 24),
      new THREE.MeshStandardMaterial({
        color: new THREE.Color(riskColor),
        emissive: new THREE.Color(riskColor),
        emissiveIntensity: 0.4,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      })
    );
    hazardPatch.position.set(0, 0.015, -1.28);
    scene.add(hazardPatch);
    hazardPatchRef.current = hazardPatch;

    const riskRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.65, 0.025, 12, 36),
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(riskColor),
        transparent: true,
        opacity: 0.8,
      })
    );
    riskRing.rotation.x = Math.PI / 2;
    riskRing.position.set(0, 0.035, -1.28);
    scene.add(riskRing);
    riskRingRef.current = riskRing;

    // Vehicle Anchor
    const vehicleAnchor = new THREE.Group();
    vehicleAnchor.position.set(0, 0, 0.55);
    const shadow = new THREE.Mesh(
      new THREE.PlaneGeometry(2.0, 2.8),
      new THREE.MeshBasicMaterial({
        map: createRadialShadowTexture(),
        transparent: true,
        depthWrite: false,
        opacity: 0.45,
      })
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.01;
    vehicleAnchor.add(shadow);
    vehicleAnchor.add(buildVehicleMesh(vehicleProfile));
    scene.add(vehicleAnchor);
    vehicleAnchorRef.current = vehicleAnchor;

    let frameId = 0;
    let disposed = false;
    const clock = new THREE.Clock();

    const handleResize = () => {
      if (!container || disposed) return;
      const cw = container.clientWidth || 440;
      const ch = container.clientHeight || 220;
      camera.aspect = cw / ch;
      camera.updateProjectionMatrix();
      renderer.setSize(cw, ch);
    };
    window.addEventListener('resize', handleResize);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setWebglUnavailable(true);
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);

    const tick = () => {
      if (disposed) return;
      const delta = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();

      if (vehicleAnchorRef.current) {
        vehicleAnchorRef.current.rotation.y = Math.sin(elapsed * 0.5) * 0.14;
      }

      if (riskRingRef.current) {
        const speed = 0.8 + (riskScoreRef.current / 100) * 1.4;
        const t = (elapsed * speed) % 1;
        const maxScale = 0.85 + (riskScoreRef.current / 100) * 0.9;
        riskRingRef.current.scale.setScalar(0.65 + t * maxScale);
        (riskRingRef.current.material as THREE.MeshBasicMaterial).opacity = (1 - t) * 0.85;
      }

      controls.update();
      renderer.render(scene, camera);

      if (isSoftwareGl) {
        scheduleSoftwareFrame(renderer, tick, (id) => {
          frameId = id;
        });
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', handleResize);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      controls.dispose();
      disposeSceneResources(scene);
      envMap.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  // Swap composite vehicle geometry smoothly when Vehicle Profile changes
  useEffect(() => {
    const anchor = vehicleAnchorRef.current;
    if (!anchor) return;
    // Keep child 0 (contact shadow) and replace child 1 (vehicle)
    while (anchor.children.length > 1) {
      const old = anchor.children[1];
      anchor.remove(old);
      disposeSceneResources(old);
    }
    anchor.add(buildVehicleMesh(vehicleProfile));
  }, [vehicleProfile]);

  // Sync risk field color
  useEffect(() => {
    if (riskRingRef.current) {
      (riskRingRef.current.material as THREE.MeshBasicMaterial).color.set(riskColor);
    }
    if (hazardPatchRef.current) {
      const mat = hazardPatchRef.current.material as THREE.MeshStandardMaterial;
      mat.color.set(riskColor);
      mat.emissive.set(riskColor);
    }
  }, [riskColor]);

  const handleResetOrbit = () => {
    if (cameraRef.current && controlsRef.current) {
      cameraRef.current.position.set(3.2, 2.2, 3.6);
      controlsRef.current.target.set(0, 0.35, -0.35);
      controlsRef.current.update();
    }
  };

  return (
    <div className="relative w-full h-52 rounded-md border border-[#E2E8F0] bg-[#F1F5F9] overflow-hidden">
      <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      {webglUnavailable && (
        <div className="absolute inset-0 flex items-center justify-center text-xs text-[#475569]">
          3D Vehicle Exposure Preview ({vehicleProfile})
        </div>
      )}

      <div className="absolute top-2.5 left-2.5 pointer-events-none bg-[#FFFFFF]/90 border border-[#CBD5E1] rounded px-2 py-0.5 text-[10px] font-mono font-semibold text-[#0B1F3A]">
        3D EXPOSURE MODEL · DRAG TO ORBIT
      </div>

      <button
        type="button"
        onClick={handleResetOrbit}
        aria-label="Reset 3D camera"
        className="absolute top-2.5 right-2.5 p-1.5 rounded bg-[#FFFFFF]/90 hover:bg-[#FFFFFF] border border-[#CBD5E1] text-[#0B1F3A] transition-colors"
      >
        <RotateCcw className="w-3 h-3" />
      </button>
    </div>
  );
};
