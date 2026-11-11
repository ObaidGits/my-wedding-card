import React, { useEffect, useRef, useState, useCallback } from 'react';
import * as THREE from 'three';
import { InvitationPublicView } from '@wedding/contracts';
import {
  generateInvitationCanvas,
  generateScheduleCanvas,
  generateVenueCanvas,
  generateBlessingsCanvas,
  generateKeepsakeCanvas,
  generateBackCoverCanvas,
} from './three/CardTextureGenerator';
import { RotateCw, Maximize2, Compass } from 'lucide-react';

interface ThreeCanvasCardProps {
  invitation: InvitationPublicView;
  activeCardIndex: number;
  onCardChange?: (index: number) => void;
  onFallback?: () => void;
}

export const ThreeCanvasCard: React.FC<ThreeCanvasCardProps> = ({
  invitation,
  activeCardIndex,
  onFallback,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cardMeshRef = useRef<THREE.Mesh | null>(null);
  const keyLightRef = useRef<THREE.PointLight | null>(null);
  const frontMatRef = useRef<THREE.MeshStandardMaterial | null>(null);
  const animFrameId = useRef<number | null>(null);

  // Interaction tracking
  const isDragging = useRef(false);
  const prevPointer = useRef({ x: 0, y: 0 });
  const rotVelocity = useRef({ x: 0, y: 0 });
  const targetRot = useRef({ x: 0.05, y: 0 });
  const isFlipped = useRef(false);
  const lastInteractTime = useRef(Date.now());

  const [isFrontFacing, setIsFrontFacing] = useState(true);

  // Generate canvas texture for active index
  const getTextureForIndex = useCallback(
    (index: number) => {
      let canvas: HTMLCanvasElement;
      switch (index) {
        case 0:
          canvas = generateInvitationCanvas(invitation);
          break;
        case 1:
          canvas = generateScheduleCanvas();
          break;
        case 2:
          canvas = generateVenueCanvas();
          break;
        case 3:
          canvas = generateBlessingsCanvas();
          break;
        case 4:
          canvas = generateKeepsakeCanvas(invitation);
          break;
        default:
          canvas = generateInvitationCanvas(invitation);
      }
      const tex = new THREE.CanvasTexture(canvas);
      tex.minFilter = THREE.LinearMipmapLinearFilter;
      tex.magFilter = THREE.LinearFilter;
      tex.generateMipmaps = true;
      return tex;
    },
    [invitation],
  );

  // Update front texture whenever activeCardIndex changes
  useEffect(() => {
    if (frontMatRef.current) {
      const newTex = getTextureForIndex(activeCardIndex);
      if (frontMatRef.current.map) frontMatRef.current.map.dispose();
      frontMatRef.current.map = newTex;
      frontMatRef.current.needsUpdate = true;
    }
  }, [activeCardIndex, getTextureForIndex]);

  // Flip Card Action
  const handleFlipCard = () => {
    isFlipped.current = !isFlipped.current;
    targetRot.current.y = isFlipped.current ? Math.PI : 0;
    targetRot.current.x = 0;
    setIsFrontFacing(!isFlipped.current);
    lastInteractTime.current = Date.now();
  };

  // Center / Reset View Action
  const handleResetView = () => {
    isFlipped.current = false;
    targetRot.current.x = 0;
    targetRot.current.y = 0;
    setIsFrontFacing(true);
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

    const width = container.clientWidth || 380;
    const height = container.clientHeight || 560;

    // 2. Setup Three.js Scene, Camera, Renderer
    const scene = new THREE.Scene();
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 100);
    camera.position.set(0, 0, 8.2);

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
    rendererRef.current = renderer;

    container.replaceChildren(renderer.domElement);

    // 3. Lighting Setup
    const ambientLight = new THREE.AmbientLight(0xfff5e6, 0.95);
    scene.add(ambientLight);

    const studioKeyLight = new THREE.DirectionalLight(0xfffdf5, 1.25);
    studioKeyLight.position.set(3, 4, 6);
    scene.add(studioKeyLight);

    const rimLight = new THREE.DirectionalLight(0xc6a15b, 0.85);
    rimLight.position.set(-3, -2, -4);
    scene.add(rimLight);

    // Dynamic point light that tracks cursor/touch
    const interactiveLight = new THREE.PointLight(0xffecd2, 1.4, 15);
    interactiveLight.position.set(0, 0, 4);
    scene.add(interactiveLight);
    keyLightRef.current = interactiveLight;

    // 4. Create Card 3D Mesh
    // Dimensions: 3.3 width, 4.95 height, 0.08 depth (realistic heavy cardstock)
    const cardGeom = new THREE.BoxGeometry(3.3, 4.95, 0.08);

    // Gilded gold foil edges
    const goldEdgeMat = new THREE.MeshStandardMaterial({
      color: 0xd4af37,
      metalness: 0.85,
      roughness: 0.22,
    });

    // Front Face Material
    const frontTexture = getTextureForIndex(activeCardIndex);
    const frontMat = new THREE.MeshStandardMaterial({
      map: frontTexture,
      roughness: 0.35,
      metalness: 0.18,
    });
    frontMatRef.current = frontMat;

    // Back Cover Material
    const coupleNames =
      invitation.coupleNames && invitation.coupleNames !== 'Groom & Bride'
        ? invitation.coupleNames
        : invitation.settings?.couple?.coupleDisplayName || 'Hafsha & Zeeshan';
    const backCanvas = generateBackCoverCanvas(coupleNames);
    const backTexture = new THREE.CanvasTexture(backCanvas);
    backTexture.minFilter = THREE.LinearMipmapLinearFilter;
    backTexture.generateMipmaps = true;

    const backMat = new THREE.MeshStandardMaterial({
      map: backTexture,
      roughness: 0.45,
      metalness: 0.28,
    });

    // Box faces: [right, left, top, bottom, front, back]
    const materials = [goldEdgeMat, goldEdgeMat, goldEdgeMat, goldEdgeMat, frontMat, backMat];

    const cardMesh = new THREE.Mesh(cardGeom, materials);
    cardMesh.castShadow = true;
    cardMesh.receiveShadow = true;
    scene.add(cardMesh);
    cardMeshRef.current = cardMesh;

    // 5. Pointer & Touch Event Handlers
    const onPointerDown = (e: MouseEvent | TouchEvent) => {
      isDragging.current = true;
      const clientX =
        'touches' in e && e.touches[0] ? e.touches[0].clientX : 'clientX' in e ? e.clientX : 0;
      const clientY =
        'touches' in e && e.touches[0] ? e.touches[0].clientY : 'clientY' in e ? e.clientY : 0;
      prevPointer.current = { x: clientX, y: clientY };
      lastInteractTime.current = Date.now();
    };

    const onPointerMove = (e: MouseEvent | TouchEvent) => {
      const clientX =
        'touches' in e && e.touches[0] ? e.touches[0].clientX : 'clientX' in e ? e.clientX : 0;
      const clientY =
        'touches' in e && e.touches[0] ? e.touches[0].clientY : 'clientY' in e ? e.clientY : 0;

      // Update interactive light position
      const rect = container.getBoundingClientRect();
      const normX = ((clientX - rect.left) / rect.width) * 2 - 1;
      const normY = -(((clientY - rect.top) / rect.height) * 2 - 1);
      interactiveLight.position.set(normX * 3.5, normY * 3.5, 3.5);

      if (!isDragging.current) return;

      const deltaX = clientX - prevPointer.current.x;
      const deltaY = clientY - prevPointer.current.y;
      prevPointer.current = { x: clientX, y: clientY };

      rotVelocity.current.y = deltaX * 0.008;
      rotVelocity.current.x = deltaY * 0.008;

      targetRot.current.y += rotVelocity.current.y;
      targetRot.current.x = Math.max(
        -0.45,
        Math.min(0.45, targetRot.current.x + rotVelocity.current.x),
      );

      lastInteractTime.current = Date.now();
    };

    const onPointerUp = () => {
      isDragging.current = false;
      lastInteractTime.current = Date.now();
    };

    // Attach listeners
    const el = renderer.domElement;
    el.addEventListener('mousedown', onPointerDown);
    window.addEventListener('mousemove', onPointerMove);
    window.addEventListener('mouseup', onPointerUp);

    el.addEventListener('touchstart', onPointerDown, { passive: true });
    window.addEventListener('touchmove', onPointerMove, { passive: true });
    window.addEventListener('touchend', onPointerUp);

    // 6. Resize Observer
    const resizeObserver = new ResizeObserver(() => {
      if (!container || !renderer) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w === 0 || h === 0) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    // 7. Render Loop with Smooth Damping & Idle Breathing
    const startTime = performance.now();
    const animate = () => {
      const now = Date.now();
      const time = (performance.now() - startTime) * 0.001;

      if (cardMesh) {
        // Smooth interpolation towards target rotation
        cardMesh.rotation.y += (targetRot.current.y - cardMesh.rotation.y) * 0.1;
        cardMesh.rotation.x += (targetRot.current.x - cardMesh.rotation.x) * 0.1;

        // Idle floating motion when not interacted with for > 1.8s
        const idleDuration = now - lastInteractTime.current;
        if (!isDragging.current && idleDuration > 1800) {
          cardMesh.position.y = Math.sin(time * 1.4) * 0.06;
          cardMesh.rotation.z = Math.sin(time * 0.9) * 0.015;
        } else {
          cardMesh.position.y += (0 - cardMesh.position.y) * 0.1;
          cardMesh.rotation.z += (0 - cardMesh.rotation.z) * 0.1;
        }
      }

      renderer.render(scene, camera);
      animFrameId.current = requestAnimationFrame(animate);
    };

    animate();

    // 8. Cleanup
    return () => {
      if (animFrameId.current) cancelAnimationFrame(animFrameId.current);
      resizeObserver.disconnect();
      el.removeEventListener('mousedown', onPointerDown);
      window.removeEventListener('mousemove', onPointerMove);
      window.removeEventListener('mouseup', onPointerUp);
      el.removeEventListener('touchstart', onPointerDown);
      window.removeEventListener('touchmove', onPointerMove);
      window.removeEventListener('touchend', onPointerUp);
      renderer.dispose();
      cardGeom.dispose();
      goldEdgeMat.dispose();
      frontMat.dispose();
      backMat.dispose();
      frontTexture.dispose();
      backTexture.dispose();
    };
  }, [activeCardIndex, getTextureForIndex, invitation, onFallback]);

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        maxWidth: '460px',
        margin: '0 auto',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
      }}
    >
      {/* 3D Viewport Container */}
      <div
        ref={mountRef}
        style={{
          width: '100%',
          height: 'clamp(460px, 68vh, 600px)',
          cursor: 'grab',
          touchAction: 'none',
          userSelect: 'none',
          filter: 'drop-shadow(0 24px 45px rgba(0, 0, 0, 0.75))',
        }}
        title="Drag to rotate card in 3D space"
      />

      {/* Floating 3D Interaction Control Pill */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          marginTop: '0.75rem',
          backgroundColor: 'rgba(8, 23, 17, 0.75)',
          border: '1.2px solid rgba(198, 161, 91, 0.4)',
          borderRadius: '24px',
          padding: '6px 14px',
          backdropFilter: 'blur(10px)',
          boxShadow: '0 8px 24px rgba(0, 0, 0, 0.5)',
        }}
      >
        <button
          onClick={handleFlipCard}
          style={{
            background: 'transparent',
            border: 'none',
            color: '#F8F2E7',
            fontFamily: "var(--font-display, 'Cinzel', serif)",
            fontSize: '0.74rem',
            fontWeight: 700,
            letterSpacing: '1px',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            cursor: 'pointer',
            padding: '4px 8px',
          }}
          title="Flip card to inspect back monogram cover"
        >
          <RotateCw size={13} color="#C6A15B" />
          <span>{isFrontFacing ? 'Flip to Monogram Back' : 'Flip to Invitation Face'}</span>
        </button>

        <span style={{ color: 'rgba(198, 161, 91, 0.4)' }}>|</span>

        <button
          onClick={handleResetView}
          style={{
            background: 'transparent',
            border: 'none',
            color: '#CBD5E1',
            fontFamily: "var(--font-display, 'Cinzel', serif)",
            fontSize: '0.74rem',
            fontWeight: 600,
            letterSpacing: '1px',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            cursor: 'pointer',
            padding: '4px 8px',
          }}
          title="Center and align card to front"
        >
          <Maximize2 size={12} color="#C6A15B" />
          <span>Center</span>
        </button>
      </div>

      {/* Interactive Micro-hint */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          marginTop: '0.5rem',
          color: '#919780',
          fontSize: '0.68rem',
          fontFamily: "var(--font-display, 'Cinzel', serif)",
          letterSpacing: '1.2px',
        }}
      >
        <Compass size={11} color="#C6A15B" />
        <span>Drag or swipe to rotate in 3D • Tilt phone for living light</span>
      </div>
    </div>
  );
};
