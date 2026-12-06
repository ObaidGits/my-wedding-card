import React, { useEffect, useRef, useCallback } from 'react';
import * as THREE from 'three';
import { InvitationPublicView } from '@wedding/contracts';
import {
  generateInvitationCanvas,
  generateProgrammeVenueCanvas,
  generateBlessingsKeepsakeCanvas,
  generateBackCoverCanvas,
} from './three/CardTextureGenerator';

import { CardThemeId } from '../services/invitationContent';

interface ThreeCanvasCardProps {
  invitation: InvitationPublicView;
  themeId?: CardThemeId;
  activeCardIndex: number;
  onCardChange?: (index: number) => void;
  onFallback?: () => void;
}

export const ThreeCanvasCard: React.FC<ThreeCanvasCardProps> = ({
  invitation,
  themeId = 'royal-ivory',
  activeCardIndex,
  onFallback,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const cardMeshRef = useRef<THREE.Mesh | null>(null);
  const keyLightRef = useRef<THREE.PointLight | null>(null);
  const frontMatRef = useRef<THREE.MeshStandardMaterial | null>(null);
  const animFrameId = useRef<number | null>(null);

  // Interaction tracking
  const isDragging = useRef(false);
  const prevPointer = useRef({ x: 0, y: 0 });
  const rotVelocity = useRef({ x: 0, y: 0 });
  const targetRot = useRef({ x: 0.04, y: 0 });
  const isFlipped = useRef(false);
  const lastInteractTime = useRef(Date.now());
  const initialTouchDistance = useRef<number | null>(null);
  const lastTapTime = useRef(0);

  // Camera Zoom Distance State
  const defaultDistRef = useRef(7.8);
  const targetDistance = useRef(7.8);
  const currentDistance = useRef(7.8);

  // Mathematical Auto-Fit Camera Calculation:
  // Card dimensions: 3.3 width, 4.95 height
  // Vertical FOV: 38 degrees
  // Ensures card occupies ~90% of screen height/width automatically without manual zoom
  const calcIdealDistance = (aspect: number) => {
    const vFOV = (38 * Math.PI) / 180;
    const tanHalfFOV = Math.tan(vFOV / 2);
    // Fit height with 90% viewport fill
    const distForHeight = 4.95 / (2 * tanHalfFOV * 0.9);
    // Fit width with 90% viewport fill
    const distForWidth = 3.3 / (2 * tanHalfFOV * aspect * 0.9);
    return Math.max(distForHeight, distForWidth);
  };

  // Generate canvas texture for active index (3-card architecture)
  const getTextureForIndex = useCallback(
    (index: number) => {
      let canvas: HTMLCanvasElement;
      switch (index) {
        case 0:
          canvas = generateInvitationCanvas(invitation, themeId);
          break;
        case 1:
          canvas = generateProgrammeVenueCanvas(invitation, themeId);
          break;
        case 2:
          canvas = generateBlessingsKeepsakeCanvas(invitation, themeId);
          break;
        default:
          canvas = generateInvitationCanvas(invitation, themeId);
      }
      const tex = new THREE.CanvasTexture(canvas);
      tex.minFilter = THREE.LinearMipmapLinearFilter;
      tex.magFilter = THREE.LinearFilter;
      tex.generateMipmaps = true;
      tex.colorSpace = THREE.SRGBColorSpace;
      return tex;
    },
    [invitation, themeId],
  );

  // Update front texture whenever activeCardIndex, invitation, or themeId changes
  useEffect(() => {
    if (frontMatRef.current) {
      const newTex = getTextureForIndex(activeCardIndex);
      if (frontMatRef.current.map) frontMatRef.current.map.dispose();
      frontMatRef.current.map = newTex;
      frontMatRef.current.emissiveMap = newTex;
      frontMatRef.current.needsUpdate = true;
    }
  }, [activeCardIndex, getTextureForIndex]);

  // Smooth 180° Flip Card Action (Front Face <-> Royal Emerald-Gold Back Cover)
  const handleFlipCard = () => {
    isFlipped.current = !isFlipped.current;
    targetRot.current.y = isFlipped.current ? Math.PI : 0;
    targetRot.current.x = 0;
    lastInteractTime.current = Date.now();
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // 1. WebGL Capability Check
    const hasWebGL = () => {
      try {
        const testCanvas = document.createElement('canvas');
        return !!(
          window.WebGLRenderingContext &&
          (testCanvas.getContext('webgl2') || testCanvas.getContext('webgl'))
        );
      } catch {
        return false;
      }
    };

    if (!hasWebGL()) {
      if (onFallback) onFallback();
      return;
    }

    const width = container.clientWidth || 440;
    const height = container.clientHeight || 640;
    const aspect = width / height;

    const idealDist = calcIdealDistance(aspect);
    defaultDistRef.current = idealDist;
    targetDistance.current = idealDist;
    currentDistance.current = idealDist;

    // 2. Setup Three.js Scene, Camera, Renderer
    const scene = new THREE.Scene();
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(38, aspect, 0.1, 100);
    camera.position.set(0, 0, idealDist);
    cameraRef.current = camera;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      if (onFallback) onFallback();
      return;
    }

    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    // Linear tone mapping preserves exact ink contrast and rich gold luster without washing out
    renderer.toneMapping = THREE.LinearToneMapping;
    renderer.toneMappingExposure = 1.0;
    rendererRef.current = renderer;

    container.replaceChildren(renderer.domElement);

    // 3. True-Color Studio Lighting (Zero Bleaching, Razor-Sharp Contrast)
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.95);
    scene.add(ambientLight);

    const studioKeyLight = new THREE.DirectionalLight(0xfffaee, 0.22);
    studioKeyLight.position.set(3.5, 4.5, 6);
    scene.add(studioKeyLight);

    const rimLight = new THREE.DirectionalLight(0xc6a15b, 0.2);
    rimLight.position.set(-3.5, -2, -4);
    scene.add(rimLight);

    // Warm specular accent light for gold foil edges & highlights
    const interactiveLight = new THREE.PointLight(0xffe89e, 0.22, 14);
    interactiveLight.position.set(0, 0, 4);
    scene.add(interactiveLight);
    keyLightRef.current = interactiveLight;

    // 4. Ground Shadow Plane for Authentic 3D Depth
    const shadowCanvas = document.createElement('canvas');
    shadowCanvas.width = 256;
    shadowCanvas.height = 256;
    const sCtx = shadowCanvas.getContext('2d')!;
    const sGrad = sCtx.createRadialGradient(128, 128, 0, 128, 128, 128);
    sGrad.addColorStop(0, 'rgba(0, 0, 0, 0.65)');
    sGrad.addColorStop(0.35, 'rgba(0, 0, 0, 0.28)');
    sGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    sCtx.fillStyle = sGrad;
    sCtx.fillRect(0, 0, 256, 256);

    const shadowTex = new THREE.CanvasTexture(shadowCanvas);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
    });
    const shadowMesh = new THREE.Mesh(new THREE.PlaneGeometry(4.8, 2.4), shadowMat);
    shadowMesh.rotation.x = -Math.PI / 2;
    shadowMesh.position.y = -2.75;
    scene.add(shadowMesh);

    // 5. Create Card 3D Mesh
    // Dimensions: 3.3 width, 4.95 height, 0.08 depth (600 GSM heavy royal cardstock)
    const cardGeom = new THREE.BoxGeometry(3.3, 4.95, 0.08);

    // Gilded 24K gold foil edges with specular metallic sheen
    const goldEdgeMat = new THREE.MeshStandardMaterial({
      color: 0xdfb746,
      metalness: 0.94,
      roughness: 0.16,
      emissive: 0x3d2904,
      emissiveIntensity: 0.18,
    });

    // Front Face Material: Heavy Matte Cotton Paper with Self-Luminous Warm Emissive Glow (Matches 2D Radiance)
    const frontTexture = getTextureForIndex(activeCardIndex);
    const frontMat = new THREE.MeshStandardMaterial({
      map: frontTexture,
      roughness: 0.25,
      metalness: 0.0,
      emissive: new THREE.Color(0xfffdf7),
      emissiveIntensity: 0.65,
      emissiveMap: frontTexture,
    });
    frontMatRef.current = frontMat;

    // Back Cover Material: Royal Emerald Velvet & Gold Medallion
    const coupleNames =
      invitation.coupleNames && invitation.coupleNames !== 'Groom & Bride'
        ? invitation.coupleNames
        : invitation.settings?.couple?.coupleDisplayName || 'Obaidullah & Hafsha';
    const backCanvas = generateBackCoverCanvas(coupleNames);
    const backTexture = new THREE.CanvasTexture(backCanvas);
    backTexture.minFilter = THREE.LinearMipmapLinearFilter;
    backTexture.generateMipmaps = true;
    backTexture.colorSpace = THREE.SRGBColorSpace;

    const backMat = new THREE.MeshStandardMaterial({
      map: backTexture,
      roughness: 0.72,
      metalness: 0.1,
    });

    // Box faces: [right, left, top, bottom, front, back]
    const materials = [goldEdgeMat, goldEdgeMat, goldEdgeMat, goldEdgeMat, frontMat, backMat];

    const cardMesh = new THREE.Mesh(cardGeom, materials);
    cardMesh.castShadow = true;
    cardMesh.receiveShadow = true;
    scene.add(cardMesh);
    cardMeshRef.current = cardMesh;

    // 6. Natural Pointer & Touch Gesture Handlers
    const onPointerDown = (e: MouseEvent | TouchEvent) => {
      // Check for multi-touch pinch
      if ('touches' in e && e.touches.length === 2 && e.touches[0] && e.touches[1]) {
        isDragging.current = false;
        const dx = e.touches[0].clientX - e.touches[1].clientX;
        const dy = e.touches[0].clientY - e.touches[1].clientY;
        initialTouchDistance.current = Math.hypot(dx, dy);
        return;
      }

      // Check for mobile double-tap to flip
      if ('touches' in e && e.touches.length === 1) {
        const now = Date.now();
        if (now - lastTapTime.current < 320) {
          handleFlipCard();
          lastTapTime.current = 0;
          return;
        }
        lastTapTime.current = now;
      }

      isDragging.current = true;
      const clientX =
        'touches' in e && e.touches[0] ? e.touches[0].clientX : 'clientX' in e ? e.clientX : 0;
      const clientY =
        'touches' in e && e.touches[0] ? e.touches[0].clientY : 'clientY' in e ? e.clientY : 0;
      prevPointer.current = { x: clientX, y: clientY };
      rotVelocity.current = { x: 0, y: 0 };
      lastInteractTime.current = Date.now();
    };

    const onPointerMove = (e: MouseEvent | TouchEvent) => {
      // Handle pinch zoom
      if (
        'touches' in e &&
        e.touches.length === 2 &&
        initialTouchDistance.current !== null &&
        e.touches[0] &&
        e.touches[1]
      ) {
        const dx = e.touches[0].clientX - e.touches[1].clientX;
        const dy = e.touches[0].clientY - e.touches[1].clientY;
        const dist = Math.hypot(dx, dy);
        const factor = (initialTouchDistance.current - dist) * 0.015;
        targetDistance.current = Math.min(
          Math.max(targetDistance.current + factor, 4.5),
          defaultDistRef.current * 1.35,
        );
        initialTouchDistance.current = dist;
        lastInteractTime.current = Date.now();
        return;
      }

      const clientX =
        'touches' in e && e.touches[0] ? e.touches[0].clientX : 'clientX' in e ? e.clientX : 0;
      const clientY =
        'touches' in e && e.touches[0] ? e.touches[0].clientY : 'clientY' in e ? e.clientY : 0;

      // Update interactive point light position for specular glints
      const rect = container.getBoundingClientRect();
      const normX = ((clientX - rect.left) / rect.width) * 2 - 1;
      const normY = -(((clientY - rect.top) / rect.height) * 2 - 1);
      interactiveLight.position.set(normX * 4.0, normY * 4.0, 3.8);

      if (!isDragging.current) return;

      const deltaX = clientX - prevPointer.current.x;
      const deltaY = clientY - prevPointer.current.y;

      prevPointer.current = { x: clientX, y: clientY };

      // Sensitivity: smooth rotational drag
      const sensitivity = 0.0075;
      rotVelocity.current.y = deltaX * sensitivity;
      rotVelocity.current.x = deltaY * sensitivity;

      targetRot.current.y += rotVelocity.current.y;
      targetRot.current.x += rotVelocity.current.x;

      // Clamp pitch to prevent unnatural flipping upside down
      targetRot.current.x = Math.max(-0.6, Math.min(0.6, targetRot.current.x));

      lastInteractTime.current = Date.now();
    };

    const onPointerUp = () => {
      isDragging.current = false;
      initialTouchDistance.current = null;
    };

    // Mouse wheel smooth zoom
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const zoomDelta = e.deltaY * 0.0035;
      targetDistance.current = Math.min(
        Math.max(targetDistance.current + zoomDelta, 4.5),
        defaultDistRef.current * 1.35,
      );
      lastInteractTime.current = Date.now();
    };

    // Desktop Double Click to flip
    const onDblClick = () => {
      handleFlipCard();
    };

    container.addEventListener('mousedown', onPointerDown);
    window.addEventListener('mousemove', onPointerMove);
    window.addEventListener('mouseup', onPointerUp);

    container.addEventListener('touchstart', onPointerDown, { passive: false });
    window.addEventListener('touchmove', onPointerMove, { passive: false });
    window.addEventListener('touchend', onPointerUp);

    container.addEventListener('wheel', onWheel, { passive: false });
    container.addEventListener('dblclick', onDblClick);

    // 7. Responsive Resize Observer with Accurate Auto-Fit Framing
    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width: newW, height: newH } = entry.contentRect;
        if (newW > 0 && newH > 0) {
          const newAspect = newW / newH;
          camera.aspect = newAspect;
          camera.updateProjectionMatrix();
          renderer.setSize(newW, newH);

          // Update default distance on resize
          const newIdeal = calcIdealDistance(newAspect);
          defaultDistRef.current = newIdeal;
          targetDistance.current = newIdeal;
        }
      }
    });
    resizeObserver.observe(container);

    // 8. Animation & Physics Render Loop
    const clock = new THREE.Clock();
    const animate = () => {
      animFrameId.current = requestAnimationFrame(animate);

      const elapsed = clock.getElapsedTime();
      const timeSinceInteract = Date.now() - lastInteractTime.current;

      // Smooth camera distance interpolation (cinematic zoom)
      currentDistance.current += (targetDistance.current - currentDistance.current) * 0.12;
      camera.position.z = currentDistance.current;

      // Gentle auto-showcase tour motion when idle
      if (!isDragging.current && timeSinceInteract > 2500) {
        // Soft royal shimmer rotation
        const swayY = Math.sin(elapsed * 0.75) * 0.2;
        const swayX = Math.cos(elapsed * 0.5) * 0.07;
        cardMesh.rotation.y +=
          ((isFlipped.current ? Math.PI : 0) + swayY - cardMesh.rotation.y) * 0.05;
        cardMesh.rotation.x += (swayX - cardMesh.rotation.x) * 0.05;
      } else {
        // Inertia damping towards target rotation
        cardMesh.rotation.y += (targetRot.current.y - cardMesh.rotation.y) * 0.12;
        cardMesh.rotation.x += (targetRot.current.x - cardMesh.rotation.x) * 0.12;
      }

      // Soft breathing levitation in 3D space
      const floatY = Math.sin(elapsed * 1.8) * 0.06;
      cardMesh.position.y = floatY;

      // Shadow breathing: expands slightly as card moves up
      shadowMesh.scale.set(1 + floatY * 0.4, 1 + floatY * 0.4, 1);
      shadowMat.opacity = 0.8 - floatY * 0.25;

      renderer.render(scene, camera);
    };

    animate();

    // 9. Teardown
    return () => {
      if (animFrameId.current) cancelAnimationFrame(animFrameId.current);
      resizeObserver.disconnect();

      container.removeEventListener('mousedown', onPointerDown);
      window.removeEventListener('mousemove', onPointerMove);
      window.removeEventListener('mouseup', onPointerUp);

      container.removeEventListener('touchstart', onPointerDown);
      window.removeEventListener('touchmove', onPointerMove);
      window.removeEventListener('touchend', onPointerUp);

      container.removeEventListener('wheel', onWheel);
      container.removeEventListener('dblclick', onDblClick);

      cardGeom.dispose();
      goldEdgeMat.dispose();
      frontMat.dispose();
      backMat.dispose();
      shadowTex.dispose();
      shadowMat.dispose();
      renderer.dispose();
    };
  }, [onFallback, activeCardIndex, getTextureForIndex, invitation]);

  return (
    <div
      style={{
        position: 'relative',
        width: 'var(--card-3d-width)',
        height: 'var(--card-3d-height)',
        margin: '0 auto',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
      }}
    >
      {/* 3D Viewport Container - Exact Same Responsive Dimensions as 2D Card */}
      <div
        ref={mountRef}
        style={{
          width: '100%',
          height: '100%',
          cursor: 'grab',
          touchAction: 'none',
          userSelect: 'none',
          filter:
            'drop-shadow(0 28px 65px rgba(0, 0, 0, 0.75)) drop-shadow(0 0 35px rgba(198, 161, 91, 0.28))',
          borderRadius: '16px',
        }}
        title="Double-tap or double-click to flip • Drag to spin in 3D • Pinch or scroll to zoom"
      />
    </div>
  );
};
