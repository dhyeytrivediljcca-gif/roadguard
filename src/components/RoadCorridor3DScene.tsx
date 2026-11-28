import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Eye } from 'lucide-react';
import {
  createAsphaltRoadTexture,
  createRadialShadowTexture,
  createStudioEnvironment,
  detectSoftwareWebGL,
  disposeSceneResources,
  scheduleSoftwareFrame,
} from '../utils/threeHelpers';

type CameraPreset = 'chase' | 'aerial' | 'scan';

interface RoadCorridor3DSceneProps {
  onInspectHazard?: () => void;
}

const _targetPos = new THREE.Vector3();
const _lookAtPos = new THREE.Vector3();

const CAMERA_PRESETS: Record<
  CameraPreset,
  { pos: [number, number, number]; look: [number, number, number]; label: string }
> = {
  chase: { pos: [3.6, 2.25, 5.1], look: [0, 0.55, -2.2], label: 'Chase Cam' },
  aerial: { pos: [6.4, 6.2, 5.8], look: [0, 0.2, -3.5], label: 'Corridor Aerial' },
  scan: { pos: [-3.4, 1.85, 2.4], look: [0.3, 0.45, -3.8], label: 'Hazard Scan' },
};

export const RoadCorridor3DScene: React.FC<RoadCorridor3DSceneProps> = ({
  onInspectHazard,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const presetRef = useRef<CameraPreset>('chase');
  const pointerRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  const [preset, setPreset] = useState<CameraPreset>('chase');
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  const handlePresetChange = (next: CameraPreset) => {
    setPreset(next);
    presetRef.current = next;
  };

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

    const width = container.clientWidth || 520;
    const height = container.clientHeight || 280;

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setSize(width, height);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x07162b);
    scene.fog = new THREE.FogExp2(0x07162b, 0.036);

    const envMap = createStudioEnvironment(renderer);
    scene.environment = envMap;

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 80);
    camera.position.set(...CAMERA_PRESETS.chase.pos);

    // 3-Point Studio & Corridor Lighting
    const hemiLight = new THREE.HemisphereLight(0x93c5fd, 0x0b1f3a, 0.95);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfffbeb, 2.0);
    keyLight.position.set(8, 12, 6);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.left = -10;
      keyLight.shadow.camera.right = 10;
      keyLight.shadow.camera.top = 10;
      keyLight.shadow.camera.bottom = -10;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x38bdf8, 1.4);
    rimLight.position.set(-7, 4, -9);
    scene.add(rimLight);

    // Ground Blueprint Grid Plane
    const groundGeo = new THREE.PlaneGeometry(70, 70);
    const groundMat = new THREE.MeshStandardMaterial({
      color: 0x0a1c36,
      roughness: 0.92,
      metalness: 0.08,
    });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.02;
    ground.receiveShadow = true;
    scene.add(ground);

    const gridHelper = new THREE.GridHelper(60, 36, 0x1e40af, 0x132d52);
    gridHelper.position.y = -0.005;
    (gridHelper.material as THREE.Material).transparent = true;
    (gridHelper.material as THREE.Material).opacity = 0.45;
    scene.add(gridHelper);

    // Highway Corridor Asphalt Deck
    const roadTex = createAsphaltRoadTexture(renderer.capabilities.getMaxAnisotropy());
    const roadGeo = new THREE.BoxGeometry(5.6, 0.08, 48);
    const roadMat = new THREE.MeshStandardMaterial({
      map: roadTex,
      roughness: 0.78,
      metalness: 0.06,
    });
    const roadMesh = new THREE.Mesh(roadGeo, roadMat);
    roadMesh.position.set(0, 0.02, -10);
    roadMesh.receiveShadow = true;
    scene.add(roadMesh);

    // Raised Concrete Curbs
    const curbGeo = new THREE.BoxGeometry(0.24, 0.16, 48);
    const curbMat = new THREE.MeshStandardMaterial({
      color: 0xcbd5e1,
      roughness: 0.65,
      metalness: 0.1,
    });
    const leftCurb = new THREE.Mesh(curbGeo, curbMat);
    leftCurb.position.set(-2.92, 0.08, -10);
    const rightCurb = new THREE.Mesh(curbGeo, curbMat);
    rightCurb.position.set(2.92, 0.08, -10);
    scene.add(leftCurb, rightCurb);

    // Instanced Roadside Telemetry Bollards
    const postGeo = new THREE.CylinderGeometry(0.045, 0.055, 0.72, 10);
    const postMat = new THREE.MeshStandardMaterial({
      color: 0x60a5fa,
      emissive: 0x1d4ed8,
      emissiveIntensity: 0.45,
      metalness: 0.5,
      roughness: 0.3,
    });
    const postCount = 24;
    const postsMesh = new THREE.InstancedMesh(postGeo, postMat, postCount);
    const dummy = new THREE.Object3D();
    const postOffsetsZ: number[] = [];
    for (let i = 0; i < postCount; i++) {
      const side = i % 2 === 0 ? -3.18 : 3.18;
      const z = 10 - Math.floor(i / 2) * 3.8;
      postOffsetsZ.push(z);
      dummy.position.set(side, 0.36, z);
      dummy.updateMatrix();
      postsMesh.setMatrixAt(i, dummy.matrix);
    }
    postsMesh.computeBoundingSphere();
    postsMesh.frustumCulled = false;
    scene.add(postsMesh);

    // Composite 10-Part Procedural Safety Patrol Vehicle
    const vehicleGroup = new THREE.Group();
    vehicleGroup.position.set(-1.15, 0.06, 0.8);
    scene.add(vehicleGroup);

    // Contact Shadow beneath vehicle
    const shadowTex = createRadialShadowTexture();
    const shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(2.3, 3.8),
      new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        depthWrite: false,
        opacity: 0.6,
      })
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = 0.02;
    vehicleGroup.add(shadowPlane);

    // 1. Extruded Vehicle Chassis (Corporate Navy Clearcoat)
    const bodyShape = new THREE.Shape();
    bodyShape.moveTo(-1.35, 0.18);
    bodyShape.lineTo(1.38, 0.18);
    bodyShape.lineTo(1.32, 0.52);
    bodyShape.lineTo(0.7, 0.62);
    bodyShape.lineTo(0.32, 0.96);
    bodyShape.lineTo(-0.72, 0.96);
    bodyShape.lineTo(-1.18, 0.62);
    bodyShape.lineTo(-1.35, 0.52);
    bodyShape.closePath();

    const chassisGeo = new THREE.ExtrudeGeometry(bodyShape, {
      depth: 1.24,
      bevelEnabled: true,
      bevelThickness: 0.08,
      bevelSize: 0.06,
      bevelSegments: 3,
    });
    chassisGeo.center();
    const navyPaintMat = new THREE.MeshPhysicalMaterial({
      color: 0x0f294a,
      metalness: 0.72,
      roughness: 0.2,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
    });
    const chassisMesh = new THREE.Mesh(chassisGeo, navyPaintMat);
    chassisMesh.rotation.y = Math.PI / 2; // align forward along -Z
    chassisMesh.position.y = 0.55;
    chassisMesh.castShadow = !isSoftwareGl;
    vehicleGroup.add(chassisMesh);

    // 2. White Corporate Roof Trim & Cabin Glass Band
    const canopyMat = new THREE.MeshPhysicalMaterial({
      color: 0x93c5fd,
      metalness: 0.15,
      roughness: 0.08,
      clearcoat: 1.0,
    });
    const canopy = new THREE.Mesh(new THREE.BoxGeometry(1.14, 0.3, 1.32), canopyMat);
    canopy.position.set(0, 0.82, -0.1);
    vehicleGroup.add(canopy);

    // 3. Roof LiDAR Turret + Sky-Blue Scan Ring
    const lidarBase = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.22, 0.12, 20),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, metalness: 0.4, roughness: 0.35 })
    );
    lidarBase.position.set(0, 1.03, -0.05);
    vehicleGroup.add(lidarBase);

    const lidarRing = new THREE.Mesh(
      new THREE.CylinderGeometry(0.15, 0.15, 0.07, 20),
      new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x0284c7,
        emissiveIntensity: 1.5,
      })
    );
    lidarRing.position.set(0, 1.12, -0.05);
    vehicleGroup.add(lidarRing);

    // 4. Translucent LiDAR Forward Scan Wedge
    const scanConeGeo = new THREE.ConeGeometry(1.85, 4.6, 24, 1, true);
    scanConeGeo.rotateX(-Math.PI / 2);
    const scanConeMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.12,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const scanCone = new THREE.Mesh(scanConeGeo, scanConeMat);
    scanCone.position.set(0, 0.72, -2.55);
    vehicleGroup.add(scanCone);

    // 5 & 6. LED Headlamp & Taillight Bars
    const headLightBar = new THREE.Mesh(
      new THREE.BoxGeometry(1.16, 0.07, 0.06),
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        emissive: 0xbfdbfe,
        emissiveIntensity: 2.0,
      })
    );
    headLightBar.position.set(0, 0.48, -1.4);
    vehicleGroup.add(headLightBar);

    const tailLightBar = new THREE.Mesh(
      new THREE.BoxGeometry(1.16, 0.07, 0.06),
      new THREE.MeshStandardMaterial({
        color: 0xef4444,
        emissive: 0xdc2626,
        emissiveIntensity: 1.8,
      })
    );
    tailLightBar.position.set(0, 0.52, 1.38);
    vehicleGroup.add(tailLightBar);

    // 7-10. Four Composite Wheels (Tire + Alloy Rim)
    const tireGeo = new THREE.CylinderGeometry(0.26, 0.26, 0.18, 20);
    tireGeo.rotateZ(Math.PI / 2);
    const tireMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.88, metalness: 0.1 });
    const rimGeo = new THREE.CylinderGeometry(0.15, 0.15, 0.19, 14);
    rimGeo.rotateZ(Math.PI / 2);
    const rimMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.9, roughness: 0.2 });

    const wheelCoords: [number, number, number][] = [
      [-0.68, 0.26, -0.88],
      [0.68, 0.26, -0.88],
      [-0.68, 0.26, 0.88],
      [0.68, 0.26, 0.88],
    ];
    const wheelMeshes: THREE.Group[] = [];
    wheelCoords.forEach(([wx, wy, wz]) => {
      const wg = new THREE.Group();
      wg.position.set(wx, wy, wz);
      wg.add(new THREE.Mesh(tireGeo, tireMat));
      wg.add(new THREE.Mesh(rimGeo, rimMat));
      vehicleGroup.add(wg);
      wheelMeshes.push(wg);
    });

    // 3D Hazard Beacons along Corridor
    const hazardNodes: {
      group: THREE.Group;
      ring: THREE.Mesh;
      baseZ: number;
      laneX: number;
    }[] = [];

    const beaconConfigs = [
      { x: -1.15, z: -5.5, color: 0xef4444 }, // Critical Pothole
      { x: 1.15, z: -13.5, color: 0xf97316 }, // High Waterlogging
      { x: -1.05, z: -21.0, color: 0xeab308 }, // Moderate Speed Breaker
    ];

    beaconConfigs.forEach((cfg) => {
      const hg = new THREE.Group();
      hg.position.set(cfg.x, 0.065, cfg.z);

      const patch = new THREE.Mesh(
        new THREE.CylinderGeometry(0.58, 0.64, 0.03, 24),
        new THREE.MeshStandardMaterial({
          color: cfg.color,
          emissive: cfg.color,
          emissiveIntensity: 0.55,
          roughness: 0.4,
          polygonOffset: true,
          polygonOffsetFactor: -1,
          polygonOffsetUnits: -1,
        })
      );
      hg.add(patch);

      const pylon = new THREE.Mesh(
        new THREE.CylinderGeometry(0.025, 0.025, 1.35, 10),
        new THREE.MeshStandardMaterial({
          color: cfg.color,
          emissive: cfg.color,
          emissiveIntensity: 1.2,
          transparent: true,
          opacity: 0.8,
        })
      );
      pylon.position.y = 0.68;
      hg.add(pylon);

      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(0.75, 0.025, 12, 36),
        new THREE.MeshBasicMaterial({
          color: cfg.color,
          transparent: true,
          opacity: 0.75,
        })
      );
      ring.rotation.x = Math.PI / 2;
      ring.position.y = 0.06;
      hg.add(ring);

      scene.add(hg);
      hazardNodes.push({ group: hg, ring, baseZ: cfg.z, laneX: cfg.x });
    });

    let frameId = 0;
    let disposed = false;
    const clock = new THREE.Clock();

    const handlePointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      pointerRef.current.x = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      pointerRef.current.y = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    };
    container.addEventListener('pointermove', handlePointerMove);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setWebglUnavailable(true);
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);

    const handleResize = () => {
      if (!container || disposed) return;
      const w = container.clientWidth || 520;
      const h = container.clientHeight || 280;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    const tick = () => {
      if (disposed) return;
      const delta = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();

      // Scroll road markings smoothly
      roadTex.offset.y -= delta * 1.45;

      // Scroll instanced bollards
      for (let i = 0; i < postCount; i++) {
        postOffsetsZ[i] += delta * 5.8;
        if (postOffsetsZ[i] > 10) {
          postOffsetsZ[i] -= 45.6;
        }
        const side = i % 2 === 0 ? -3.18 : 3.18;
        dummy.position.set(side, 0.36, postOffsetsZ[i]);
        dummy.updateMatrix();
        postsMesh.setMatrixAt(i, dummy.matrix);
      }
      postsMesh.instanceMatrix.needsUpdate = true;

      // Scroll & animate 3D hazard beacons + gentle lane-avoidance sway on vehicle
      let hazardClose = false;
      hazardNodes.forEach((node) => {
        node.group.position.z += delta * 5.8;
        if (node.group.position.z > 7) {
          node.group.position.z -= 26;
        }
        const wave = ((elapsed * 1.3 + Math.abs(node.baseZ) * 0.2) % 1);
        node.ring.scale.setScalar(0.75 + wave * 0.9);
        (node.ring.material as THREE.MeshBasicMaterial).opacity = (1 - wave) * 0.75;

        if (node.group.position.z > -5.5 && node.group.position.z < 1.5 && node.laneX < 0) {
          hazardClose = true;
        }
      });

      // Autonomous lane-shift avoidance around upcoming hazard
      const desiredLaneX = hazardClose ? 1.05 : -1.15;
      vehicleGroup.position.x = THREE.MathUtils.damp(
        vehicleGroup.position.x,
        desiredLaneX,
        3.5,
        delta
      );
      vehicleGroup.rotation.z = THREE.MathUtils.damp(
        vehicleGroup.rotation.z,
        (vehicleGroup.position.x - desiredLaneX) * 0.12,
        4.5,
        delta
      );

      // Spin wheels & LiDAR scan cone
      wheelMeshes.forEach((wg) => {
        wg.rotation.x -= delta * 12;
      });
      scanCone.rotation.z = Math.sin(elapsed * 2.2) * 0.12;

      // Smooth damped camera preset + pointer parallax
      const cfg = CAMERA_PRESETS[presetRef.current];
      _targetPos.set(
        cfg.pos[0] + pointerRef.current.x * 0.55,
        cfg.pos[1] - pointerRef.current.y * 0.35,
        cfg.pos[2]
      );
      camera.position.x = THREE.MathUtils.damp(camera.position.x, _targetPos.x, 4.2, delta);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, _targetPos.y, 4.2, delta);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, _targetPos.z, 4.2, delta);

      _lookAtPos.set(cfg.look[0], cfg.look[1], cfg.look[2]);
      camera.lookAt(_lookAtPos);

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
      container.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('resize', handleResize);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      disposeSceneResources(scene);
      envMap.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div className="relative w-full h-64 sm:h-72 lg:h-full min-h-[260px] rounded-lg overflow-hidden border border-[#FFFFFF]/15 bg-[#07162B]">
      {/* Isolated WebGL Mount Container */}
      <div ref={mountRef} className="w-full h-full" />

      {webglUnavailable && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#07162B] text-center p-4">
          <span className="text-xs font-mono text-[#93C5FD]">3D CORRIDOR SIMULATION</span>
          <span className="text-sm font-semibold text-[#FFFFFF] mt-1">
            Ahmedabad Digital Corridor Twin
          </span>
        </div>
      )}

      {/* Top Left Compact Viewport Label */}
      <div className="absolute top-3 left-3 pointer-events-none">
        <div className="bg-[#0B1F3A]/90 border border-[#FFFFFF]/15 rounded px-2.5 py-1 text-[11px] font-mono text-[#93C5FD]">
          3D CORRIDOR TWIN · LIDAR AVOIDANCE DEMO
        </div>
      </div>

      {/* Bottom Dock Controls (Zero Center Occlusion) */}
      <div className="absolute bottom-3 inset-x-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1 bg-[#0B1F3A]/90 border border-[#FFFFFF]/15 rounded-md p-1">
          {(Object.keys(CAMERA_PRESETS) as CameraPreset[]).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => handlePresetChange(key)}
              className={`px-2.5 py-1 rounded text-[11px] font-semibold transition-colors whitespace-nowrap ${
                preset === key
                  ? 'bg-[#FFFFFF] text-[#0B1F3A]'
                  : 'text-[#CBD5E1] hover:text-[#FFFFFF]'
              }`}
            >
              {CAMERA_PRESETS[key].label}
            </button>
          ))}
        </div>

        {onInspectHazard && (
          <button
            type="button"
            onClick={onInspectHazard}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-[#0B1F3A]/90 hover:bg-[#1D4ED8] border border-[#FFFFFF]/20 text-[11px] font-semibold text-[#FFFFFF] transition-colors whitespace-nowrap"
          >
            <Eye className="w-3.5 h-3.5 text-[#93C5FD]" />
            <span>Inspect Hazard</span>
          </button>
        )}
      </div>
    </div>
  );
};
