import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import {
  createStudioEnvironment,
  detectSoftwareWebGL,
  disposeSceneResources,
  scheduleSoftwareFrame,
} from '../utils/threeHelpers';

interface IntroRevealOverlayProps {
  onComplete: () => void;
}

const PIPELINE_STEPS = ['DETECT', 'LOCATE', 'VERIFY', 'ASSESS', 'ALERT', 'RESOLVE'];

export const IntroRevealOverlay: React.FC<IntroRevealOverlayProps> = ({ onComplete }) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [exiting, setExiting] = useState(false);
  const [activeStepIdx, setActiveStepIdx] = useState(0);
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  const triggerExit = () => {
    if (exiting) return;
    setExiting(true);
    window.setTimeout(() => {
      onComplete();
    }, 450);
  };

  // Auto-advance pipeline indicator & smooth auto-exit after ~2.9s
  useEffect(() => {
    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      const fastTimer = window.setTimeout(triggerExit, 750);
      return () => window.clearTimeout(fastTimer);
    }

    const stepTimers = PIPELINE_STEPS.map((_, idx) =>
      window.setTimeout(() => setActiveStepIdx(idx), 320 + idx * 310)
    );
    const finishTimer = window.setTimeout(triggerExit, 2850);

    return () => {
      stepTimers.forEach((t) => window.clearTimeout(t));
      window.clearTimeout(finishTimer);
    };
  }, []);

  // Three.js 3D Executive Shield & Orbital LiDAR Emblem
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglUnavailable(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth || 320, container.clientHeight || 320);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const envMap = createStudioEnvironment(renderer);
    scene.environment = envMap;

    const camera = new THREE.PerspectiveCamera(
      40,
      (container.clientWidth || 320) / (container.clientHeight || 320),
      0.1,
      50
    );
    camera.position.set(0, 0.35, 6.2);

    // Three-point studio lighting
    const hemi = new THREE.HemisphereLight(0x93c5fd, 0x0b1f3a, 0.95);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfffbeb, 2.2);
    keyLight.position.set(4, 5, 5);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x38bdf8, 1.8);
    rimLight.position.set(-4, 2, -4);
    scene.add(rimLight);

    // Composite 3D Emblem Group (6 distinct extruded / precision parts)
    const emblemGroup = new THREE.Group();
    scene.add(emblemGroup);

    // 1. Outer Shield Frame (ExtrudeGeometry)
    const shieldShape = new THREE.Shape();
    shieldShape.moveTo(0, 1.35);
    shieldShape.lineTo(1.1, 0.9);
    shieldShape.lineTo(1.1, -0.05);
    shieldShape.quadraticCurveTo(1.05, -0.95, 0, -1.42);
    shieldShape.quadraticCurveTo(-1.05, -0.95, -1.1, -0.05);
    shieldShape.lineTo(-1.1, 0.9);
    shieldShape.closePath();

    const shieldGeo = new THREE.ExtrudeGeometry(shieldShape, {
      depth: 0.22,
      bevelEnabled: true,
      bevelThickness: 0.06,
      bevelSize: 0.05,
      bevelSegments: 4,
    });
    shieldGeo.center();

    const navyMetalMat = new THREE.MeshPhysicalMaterial({
      color: 0x0b1f3a,
      metalness: 0.78,
      roughness: 0.24,
      clearcoat: 1.0,
      clearcoatRoughness: 0.12,
    });
    const shieldMesh = new THREE.Mesh(shieldGeo, navyMetalMat);
    emblemGroup.add(shieldMesh);

    // 2. Inner Silver-Titanium Bevel Crest
    const crestGeo = new THREE.ExtrudeGeometry(shieldShape, {
      depth: 0.08,
      bevelEnabled: true,
      bevelThickness: 0.02,
      bevelSize: 0.02,
      bevelSegments: 2,
    });
    crestGeo.center();
    const titaniumMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      metalness: 0.92,
      roughness: 0.18,
    });
    const crestMesh = new THREE.Mesh(crestGeo, titaniumMat);
    crestMesh.scale.set(0.78, 0.78, 1.15);
    crestMesh.position.z = 0.11;
    emblemGroup.add(crestMesh);

    // 3. Central Road Chevron / Beacon Core
    const laneGeo = new THREE.BoxGeometry(0.14, 1.1, 0.12);
    const skyGlowMat = new THREE.MeshStandardMaterial({
      color: 0x3b82f6,
      emissive: 0x2563eb,
      emissiveIntensity: 1.4,
      metalness: 0.3,
      roughness: 0.25,
    });
    const laneBar = new THREE.Mesh(laneGeo, skyGlowMat);
    laneBar.position.z = 0.2;
    emblemGroup.add(laneBar);

    // 4 & 5. Outer Orbital LiDAR Gyro Rings
    const ringMat = new THREE.MeshStandardMaterial({
      color: 0x93c5fd,
      metalness: 0.85,
      roughness: 0.2,
    });
    const outerRing = new THREE.Mesh(new THREE.TorusGeometry(1.75, 0.028, 16, 72), ringMat);
    outerRing.rotation.x = Math.PI * 0.36;
    emblemGroup.add(outerRing);

    const innerRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.48, 0.02, 14, 64),
      new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x0284c7,
        emissiveIntensity: 0.9,
        metalness: 0.7,
        roughness: 0.25,
      })
    );
    innerRing.rotation.y = Math.PI * 0.25;
    emblemGroup.add(innerRing);

    // 6. Instanced Telemetry Orbit Nodes
    const nodeGeo = new THREE.SphereGeometry(0.055, 12, 12);
    const nodeMat = new THREE.MeshStandardMaterial({
      color: 0x60a5fa,
      emissive: 0x3b82f6,
      emissiveIntensity: 1.2,
    });
    const nodeCount = 24;
    const orbitNodes = new THREE.InstancedMesh(nodeGeo, nodeMat, nodeCount);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < nodeCount; i++) {
      const theta = (i / nodeCount) * Math.PI * 2;
      const r = 2.15 + (i % 3) * 0.14;
      dummy.position.set(Math.cos(theta) * r, Math.sin(theta) * 0.55, Math.sin(theta) * r * 0.45);
      dummy.scale.setScalar(i % 4 === 0 ? 1.3 : 0.85);
      dummy.updateMatrix();
      orbitNodes.setMatrixAt(i, dummy.matrix);
    }
    orbitNodes.computeBoundingSphere();
    scene.add(orbitNodes);

    // Initial dramatic entrance rotation
    emblemGroup.rotation.y = -Math.PI * 0.65;
    emblemGroup.scale.setScalar(0.7);

    let frameId = 0;
    let disposed = false;
    const clock = new THREE.Clock();

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setWebglUnavailable(true);
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);

    const handleResize = () => {
      if (!container || disposed) return;
      const w = container.clientWidth || 320;
      const h = container.clientHeight || 320;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    const tick = () => {
      if (disposed) return;
      const delta = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();

      // Smooth exponential damping to front-facing lock-in, then subtle float
      const targetRotY = Math.sin(elapsed * 0.9) * 0.18;
      emblemGroup.rotation.y = THREE.MathUtils.damp(emblemGroup.rotation.y, targetRotY, 3.8, delta);
      emblemGroup.position.y = Math.sin(elapsed * 1.8) * 0.06;

      const s = THREE.MathUtils.damp(emblemGroup.scale.x, 1.0, 4.5, delta);
      emblemGroup.scale.setScalar(s);

      outerRing.rotation.z += delta * 0.7;
      innerRing.rotation.x += delta * 0.55;
      orbitNodes.rotation.y -= delta * 0.35;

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
      disposeSceneResources(scene);
      envMap.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <motion.div
      initial={{ opacity: 1 }}
      animate={{ opacity: exiting ? 0 : 1, y: exiting ? -16 : 0 }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      className="fixed inset-0 z-[100] bg-[#0B1F3A] text-[#FFFFFF] flex flex-col justify-between p-6 sm:p-10 overflow-hidden"
    >
      {/* Top Bar */}
      <div className="flex items-center justify-between max-w-6xl w-full mx-auto">
        <div className="text-xs font-mono tracking-widest text-[#93C5FD]">
          PREDICTIVE MOBILITY PLATFORM · PROTOTYPE
        </div>
        <button
          type="button"
          onClick={triggerExit}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-[#132D52] hover:bg-[#1D4ED8] border border-[#FFFFFF]/15 text-xs font-semibold text-[#FFFFFF] transition-colors"
        >
          <span>Skip Intro</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Center 3D Emblem + Choreographed Corporate Reveal */}
      <div className="flex-1 flex flex-col items-center justify-center text-center max-w-3xl mx-auto">
        <div ref={mountRef} className="w-64 h-56 sm:w-80 sm:h-64 relative">
          {webglUnavailable && (
            <div className="w-full h-full flex items-center justify-center">
              <div className="w-24 h-24 rounded-xl bg-[#132D52] border border-[#60A5FA]/40 flex items-center justify-center">
                <span className="text-2xl font-bold text-[#FFFFFF]">RG</span>
              </div>
            </div>
          )}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
          className="space-y-3 mt-1"
        >
          <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-[#FFFFFF]">
            ROADGUARD <span className="text-[#60A5FA]">AI</span>
          </h1>

          <motion.div
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 0.55, delay: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="h-px w-48 mx-auto bg-gradient-to-r from-transparent via-[#60A5FA] to-transparent"
          />

          <p className="text-xs sm:text-sm tracking-[0.16em] uppercase font-medium text-[#CBD5E1]">
            Beyond Navigation. Towards Predictive Road Safety.
          </p>
        </motion.div>

        {/* Animated 6-Stage System Pipeline */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.4, delay: 0.7 }}
          className="mt-8 flex flex-wrap items-center justify-center gap-2 sm:gap-3"
        >
          {PIPELINE_STEPS.map((step, idx) => {
            const active = idx <= activeStepIdx;
            return (
              <React.Fragment key={step}>
                <span
                  className={`font-mono text-[11px] font-semibold transition-colors duration-200 ${
                    active ? 'text-[#FFFFFF]' : 'text-[#64748B]'
                  }`}
                >
                  {step}
                </span>
                {idx < PIPELINE_STEPS.length - 1 && (
                  <span className="text-[#475569] text-xs" aria-hidden="true">
                    →
                  </span>
                )}
              </React.Fragment>
            );
          })}
        </motion.div>
      </div>

      {/* Bottom Legal / Prototype Note */}
      <div className="max-w-6xl w-full mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-[#93C5FD]/80">
        <span>Ahmedabad Corridor Safety Intelligence Prototype</span>
        <span className="font-mono">Simulated Telemetry · Interactive 3D Demo</span>
      </div>
    </motion.div>
  );
};
