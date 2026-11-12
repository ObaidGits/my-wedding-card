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
import { RotateCw, Maximize2, Compass, ZoomIn, ZoomOut, BookOpen, Play, Pause } from 'lucide-react';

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

  // Camera Zoom Distance State
  const defaultDistRef = useRef(7.0);
  const targetDistance = useRef(7.0);
  const currentDistance = useRef(7.0);

  const [isFrontFacing, setIsFrontFacing] = useState(true);
  const [isCloseUpMode, setIsCloseUpMode] = useState(false);
  const [isAutoShowcase, setIsAutoShowcase] = useState(true);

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
      tex.colorSpace = THREE.SRGBColorSpace;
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
    targetDistance.current = defaultDistRef.current;
    setIsCloseUpMode(false);
    setIsFrontFacing(true);
    lastInteractTime.current = Date.now();
  };

  // Toggle Close-Up Reading Mode
  const handleToggleCloseUp = () => {
    if (isCloseUpMode) {
      targetDistance.current = defaultDistRef.current;
      setIsCloseUpMode(false);
    } else {
      // Zoom close to read typography in full clarity
      targetDistance.current = 4.75;
      targetRot.current.x = 0;
      targetRot.current.y = isFlipped.current ? Math.PI : 0;
      setIsCloseUpMode(true);
    }
    lastInteractTime.current = Date.now();
  };

  // Zoom In Action
  const handleZoomIn = () => {
    targetDistance.current = Math.max(targetDistance.current - 0.7, 4.3);
    setIsCloseUpMode(targetDistance.current <= 5.2);
    lastInteractTime.current = Date.now();
  };

  // Zoom Out Action
  const handleZoomOut = () => {
    targetDistance.current = Math.min(targetDistance.current + 0.7, 9.2);
    setIsCloseUpMode(targetDistance.current <= 5.2);
    lastInteractTime.current = Date.now();
  };

  // Toggle Auto Showcase rotation
  const handleToggleAutoShowcase = () => {
    setIsAutoShowcase((prev) => !prev);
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

    // Dynamically calculate camera framing based on viewport aspect ratio
    // Wide desktop: camera placed close (6.3) so card fills screen majestically
    // Portrait mobile: camera placed comfortably (7.6 - 8.0) to preserve gilded edges
    const idealDist = aspect < 0.65 ? 8.1 : aspect < 0.85 ? 7.4 : aspect < 1.1 ? 6.7 : 6.1;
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
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.0;
    rendererRef.current = renderer;

    container.replaceChildren(renderer.domElement);

    // 3. Calibrated Studio Lighting (Eliminates Bleaching & Specular Text Glare)
    const ambientLight = new THREE.AmbientLight(0xfffdf7, 0.72);
    scene.add(ambientLight);

    const studioKeyLight = new THREE.DirectionalLight(0xfffaee, 0.65);
    studioKeyLight.position.set(3.5, 4.5, 6);
    scene.add(studioKeyLight);

    const rimLight = new THREE.DirectionalLight(0xc6a15b, 0.35);
    rimLight.position.set(-3.5, -2, -4);
    scene.add(rimLight);

    // Warm specular accent light for gold foil edges & highlights
    const interactiveLight = new THREE.PointLight(0xffecc0, 0.65, 14);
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

    // Front Face Material: Heavy Matte Cotton Paper (roughness 0.92, zero metalness)
    // Ensures ink and typography are ultra-crisp, deep, and never washed out by specular glare
    const frontTexture = getTextureForIndex(activeCardIndex);
    const frontMat = new THREE.MeshStandardMaterial({
      map: frontTexture,
      roughness: 0.92,
      metalness: 0.0,
    });
    frontMatRef.current = frontMat;

    // Back Cover Material: Deep Imperial Emerald Velvet
    const coupleNames =
      invitation.coupleNames && invitation.coupleNames !== 'Groom & Bride'
        ? invitation.coupleNames
        : invitation.settings?.couple?.coupleDisplayName || 'Hafsha & Zeeshan';
    const backCanvas = generateBackCoverCanvas(coupleNames);
    const backTexture = new THREE.CanvasTexture(backCanvas);
    backTexture.minFilter = THREE.LinearMipmapLinearFilter;
    backTexture.generateMipmaps = true;
    backTexture.colorSpace = THREE.SRGBColorSpace;

    const backMat = new THREE.MeshStandardMaterial({
      map: backTexture,
      roughness: 0.78,
      metalness: 0.06,
    });

    // Box faces: [right, left, top, bottom, front, back]
    const materials = [goldEdgeMat, goldEdgeMat, goldEdgeMat, goldEdgeMat, frontMat, backMat];

    const cardMesh = new THREE.Mesh(cardGeom, materials);
    cardMesh.castShadow = true;
    cardMesh.receiveShadow = true;
    scene.add(cardMesh);
    cardMeshRef.current = cardMesh;

    // 6. Pointer, Wheel, and Touch Gesture Handlers
    const onPointerDown = (e: MouseEvent | TouchEvent) => {
      if ('touches' in e && e.touches.length === 2 && e.touches[0] && e.touches[1]) {
        // Multi-touch pinch zoom initiated
        isDragging.current = false;
        const dx = e.touches[0].clientX - e.touches[1].clientX;
        const dy = e.touches[0].clientY - e.touches[1].clientY;
        initialTouchDistance.current = Math.hypot(dx, dy);
        return;
      }

      isDragging.current = true;
      const clientX =
        'touches' in e && e.touches[0] ? e.touches[0].clientX : 'clientX' in e ? e.clientX : 0;
      const clientY =
        'touches' in e && e.touches[0] ? e.touches[0].clientY : 'clientY' in e ? e.clientY : 0;
      prevPointer.current = { x: clientX, y: clientY };
      lastInteractTime.current = Date.now();
    };

    const onPointerMove = (e: MouseEvent | TouchEvent) => {
      // Handle 2-finger pinch to zoom
      if (
        'touches' in e &&
        e.touches.length === 2 &&
        e.touches[0] &&
        e.touches[1] &&
        initialTouchDistance.current !== null
      ) {
        const dx = e.touches[0].clientX - e.touches[1].clientX;
        const dy = e.touches[0].clientY - e.touches[1].clientY;
        const dist = Math.hypot(dx, dy);
        const factor = (initialTouchDistance.current - dist) * 0.012;
        targetDistance.current = Math.min(Math.max(targetDistance.current + factor, 4.3), 9.2);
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
      targetDistance.current = Math.min(Math.max(targetDistance.current + zoomDelta, 4.3), 9.2);
      setIsCloseUpMode(targetDistance.current <= 5.2);
      lastInteractTime.current = Date.now();
    };

    // Double click / double tap toggles close-up reading mode
    const onDblClick = (e: MouseEvent) => {
      e.preventDefault();
      handleToggleCloseUp();
    };

    // Attach interaction listeners
    container.addEventListener('mousedown', onPointerDown);
    window.addEventListener('mousemove', onPointerMove);
    window.addEventListener('mouseup', onPointerUp);

    container.addEventListener('touchstart', onPointerDown, { passive: false });
    window.addEventListener('touchmove', onPointerMove, { passive: false });
    window.addEventListener('touchend', onPointerUp);

    container.addEventListener('wheel', onWheel, { passive: false });
    container.addEventListener('dblclick', onDblClick);

    // 7. Responsive Resize Observer
    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width: newW, height: newH } = entry.contentRect;
        if (newW > 0 && newH > 0) {
          const newAspect = newW / newH;
          camera.aspect = newAspect;
          camera.updateProjectionMatrix();
          renderer.setSize(newW, newH);

          // Update default distance on resize
          const newIdeal =
            newAspect < 0.65 ? 8.1 : newAspect < 0.85 ? 7.4 : newAspect < 1.1 ? 6.7 : 6.1;
          defaultDistRef.current = newIdeal;
          if (!isCloseUpMode) {
            targetDistance.current = newIdeal;
          }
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
      if (isAutoShowcase && !isDragging.current && timeSinceInteract > 2500) {
        // Soft royal shimmer rotation
        const swayY = Math.sin(elapsed * 0.75) * 0.22;
        const swayX = Math.cos(elapsed * 0.5) * 0.08;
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
  }, [onFallback, activeCardIndex, getTextureForIndex, invitation, isCloseUpMode, isAutoShowcase]);

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        maxWidth: '720px',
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
          height: 'clamp(540px, 78vh, 760px)',
          cursor: 'grab',
          touchAction: 'none',
          userSelect: 'none',
          filter: 'drop-shadow(0 28px 56px rgba(0, 0, 0, 0.85))',
          borderRadius: '16px',
        }}
        title="Double-click to toggle close-up reading mode • Drag to rotate"
      />

      {/* Floating 3D Interaction Control Dock */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          flexWrap: 'wrap',
          justifyContent: 'center',
          marginTop: '1rem',
          backgroundColor: 'rgba(8, 23, 17, 0.85)',
          border: '1.2px solid rgba(198, 161, 91, 0.45)',
          borderRadius: '28px',
          padding: '6px 14px',
          backdropFilter: 'blur(12px)',
          boxShadow: '0 10px 28px rgba(0, 0, 0, 0.55)',
        }}
      >
        {/* Close-Up Reading Mode Toggle */}
        <button
          onClick={handleToggleCloseUp}
          style={{
            background: isCloseUpMode ? 'rgba(198, 161, 91, 0.28)' : 'transparent',
            border: isCloseUpMode ? '1px solid #C6A15B' : '1px solid transparent',
            borderRadius: '20px',
            color: isCloseUpMode ? '#FFF5DF' : '#F8F2E7',
            fontFamily: "var(--font-display, 'Cinzel', serif)",
            fontSize: '0.74rem',
            fontWeight: 700,
            letterSpacing: '1px',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            cursor: 'pointer',
            padding: '5px 10px',
            transition: 'all 0.2s ease',
          }}
          title="Toggle macro close-up reading mode"
        >
          <BookOpen size={13} color="#C6A15B" />
          <span>{isCloseUpMode ? 'Fit Full View' : 'Inspect Close-Up'}</span>
        </button>

        <span style={{ color: 'rgba(198, 161, 91, 0.35)' }}>|</span>

        {/* Zoom In Button */}
        <button
          onClick={handleZoomIn}
          style={{
            background: 'transparent',
            border: 'none',
            color: '#F8F2E7',
            cursor: 'pointer',
            padding: '4px 6px',
            display: 'inline-flex',
            alignItems: 'center',
            borderRadius: '4px',
          }}
          title="Zoom In (or use mouse wheel / pinch)"
        >
          <ZoomIn size={15} color="#C6A15B" />
        </button>

        {/* Zoom Out Button */}
        <button
          onClick={handleZoomOut}
          style={{
            background: 'transparent',
            border: 'none',
            color: '#F8F2E7',
            cursor: 'pointer',
            padding: '4px 6px',
            display: 'inline-flex',
            alignItems: 'center',
            borderRadius: '4px',
          }}
          title="Zoom Out"
        >
          <ZoomOut size={15} color="#C6A15B" />
        </button>

        <span style={{ color: 'rgba(198, 161, 91, 0.35)' }}>|</span>

        {/* Flip to Back / Front */}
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
          title="Flip card to inspect monogram back cover"
        >
          <RotateCw size={13} color="#C6A15B" />
          <span>{isFrontFacing ? 'Flip to Back' : 'Flip to Face'}</span>
        </button>

        <span style={{ color: 'rgba(198, 161, 91, 0.35)' }}>|</span>

        {/* Auto Showcase Tour Toggle */}
        <button
          onClick={handleToggleAutoShowcase}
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
            gap: '5px',
            cursor: 'pointer',
            padding: '4px 8px',
          }}
          title="Toggle automatic 3D shimmering tour"
        >
          {isAutoShowcase ? (
            <Pause size={12} color="#C6A15B" />
          ) : (
            <Play size={12} color="#C6A15B" />
          )}
          <span>{isAutoShowcase ? 'Pause Tour' : 'Play Tour'}</span>
        </button>

        <span style={{ color: 'rgba(198, 161, 91, 0.35)' }}>|</span>

        {/* Center / Reset View */}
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
            gap: '5px',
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
          marginTop: '0.65rem',
          color: '#9EAA8A',
          fontSize: '0.70rem',
          fontFamily: "var(--font-display, 'Cinzel', serif)",
          letterSpacing: '1px',
          textAlign: 'center',
        }}
      >
        <Compass size={12} color="#C6A15B" />
        <span>Double-tap or pinch to zoom close-up • Drag to spin in 3D</span>
      </div>
    </div>
  );
};
