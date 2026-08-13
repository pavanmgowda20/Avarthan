import React, { useEffect, useRef, useCallback } from 'react';
import { SimulationState } from '../../constants/simulation';

/**
 * Avartan3DViewer — Premium 3D interactive simulation matching the reference design.
 * 
 * Brushed silver metallic body, dark green top banner with "Avarthan" branding,
 * circular waste inlet, large touchscreen display, QR scanner panel, green LED
 * accent strips, side labels, bottom banner, and AI camera inside inlet.
 */
export function Avartan3DViewer({
  simulationState = SimulationState.IDLE,
  selectedWaste = null,
  recognitionResult = null,
  totalPoints = 0,
  onStartDrag = null,
  onDetectInlet = null,
  onLeaveInlet = null,
  onCancelDrag = null,
  onDropIntoInlet = null,
  wasteItems = [],
  height = '560px'
}) {
  const mountRef = useRef(null);
  const rendererRef = useRef(null);
  const sceneRef = useRef(null);
  const cameraRef = useRef(null);
  const controlsRef = useRef(null);
  const isVisibleRef = useRef(true);
  const stateRef = useRef(simulationState);
  const selectedWasteRef = useRef(selectedWaste);
  const recognitionRef = useRef(recognitionResult);
  const totalPointsRef = useRef(totalPoints);

  // 3D mesh references
  const binGroupRef = useRef(null);
  const screenMaterialRef = useRef(null);
  const screenCanvasRef = useRef(null);
  const inletGlowRef = useRef(null);
  const inletRingRef = useRef(null);
  const cameraLensRef = useRef(null);
  const scanBeamRef = useRef(null);
  const wasteObjectsRef = useRef([]);
  const activeWasteRef = useRef(null);
  const ledStripsRef = useRef([]);
  const particlesRef = useRef(null);

  // Drag state
  const isDraggingRef = useRef(false);
  const dragPlaneRef = useRef(null);
  const raycasterRef = useRef(null);
  const mouseRef = useRef(null);
  const inletPositionRef = useRef(null);
  const isNearInletRef = useRef(false);

  // Keep refs in sync with props
  useEffect(() => { stateRef.current = simulationState; }, [simulationState]);
  useEffect(() => { selectedWasteRef.current = selectedWaste; }, [selectedWaste]);
  useEffect(() => { recognitionRef.current = recognitionResult; }, [recognitionResult]);
  useEffect(() => { totalPointsRef.current = totalPoints; }, [totalPoints]);

  // ============================================================
  // DISPLAY TEXTURE RENDERER — Matches reference touchscreen UI
  // ============================================================
  const updateDisplayTexture = useCallback((state, waste, result, points) => {
    const canvas = screenCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;
    const W = canvas.width;
    const H = canvas.height;

    // Clear
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, W, H);

    // Helper functions
    const drawCentered = (text, y, font, color) => {
      ctx.fillStyle = color;
      ctx.font = font;
      ctx.textAlign = 'center';
      ctx.fillText(text, W / 2, y);
    };

    const drawRoundedRect = (x, y, w, h, r, fill, stroke) => {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.lineTo(x + w - r, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + r);
      ctx.lineTo(x + w, y + h - r);
      ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      ctx.lineTo(x + r, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - r);
      ctx.lineTo(x, y + r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.closePath();
      if (fill) { ctx.fillStyle = fill; ctx.fill(); }
      if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 2; ctx.stroke(); }
    };

    // State-specific content
    switch (state) {
      case SimulationState.IDLE:
      case SimulationState.DRAGGING: {
        // Header - Avarthan logo
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, W, H);

        // Avarthan brand header
        drawCentered('Avarthan', 52, 'bold 36px sans-serif', '#1A1A2E');
        ctx.fillStyle = '#10B981';
        ctx.font = 'italic 14px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('For a Clean Tomorrow', W / 2, 72);

        // Separator line
        ctx.fillStyle = '#E5E7EB';
        ctx.fillRect(30, 82, W - 60, 2);

        // Main message
        drawCentered('Return plastic.', 120, '600 22px sans-serif', '#1E293B');
        ctx.fillStyle = '#10B981';
        ctx.font = 'bold 24px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('Get rewarded.', W / 2, 150);
        drawCentered('Create impact.', 178, '600 22px sans-serif', '#1E293B');

        // Water bottle illustration area
        const gradient = ctx.createLinearGradient(0, 195, 0, 310);
        gradient.addColorStop(0, '#E0F7FA');
        gradient.addColorStop(1, '#B2DFDB');
        ctx.fillStyle = gradient;
        drawRoundedRect(40, 195, W - 80, 115, 12, gradient);

        // Draw bottle icon
        ctx.fillStyle = '#29B6F6';
        ctx.fillRect(W / 2 - 12, 215, 24, 55);
        ctx.fillStyle = '#0288D1';
        ctx.fillRect(W / 2 - 7, 205, 14, 15);
        ctx.fillStyle = '#01579B';
        ctx.fillRect(W / 2 - 5, 198, 10, 10);

        // Leaves
        ctx.fillStyle = '#4CAF50';
        ctx.beginPath();
        ctx.ellipse(W / 2 + 30, 240, 12, 6, Math.PI / 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(W / 2 - 28, 250, 10, 5, -Math.PI / 3, 0, Math.PI * 2);
        ctx.fill();

        // START button
        const btnGradient = ctx.createLinearGradient(80, 330, W - 80, 330);
        btnGradient.addColorStop(0, '#10B981');
        btnGradient.addColorStop(1, '#059669');
        drawRoundedRect(80, 325, W - 160, 48, 24, btnGradient);
        drawCentered('▶  START', 356, 'bold 20px sans-serif', '#FFFFFF');

        // SCAN YOUR QR text
        drawCentered('SCAN YOUR QR TO BEGIN', 400, '600 12px sans-serif', '#64748B');

        // Stats row at bottom
        const statsY = 420;
        ctx.fillStyle = '#F8FAFC';
        ctx.fillRect(20, statsY, W - 40, 60);
        ctx.fillStyle = '#E5E7EB';
        ctx.fillRect(20, statsY, W - 40, 1);

        const stats = [
          { value: '83,121', label: 'Bottles' },
          { value: '13,110', label: 'Users' },
          { value: '545 kg', label: 'Plastic' },
          { value: '1.30', label: 'Ton CO₂' }
        ];
        stats.forEach((s, i) => {
          const sx = 55 + i * ((W - 80) / 4);
          ctx.fillStyle = '#1E293B';
          ctx.font = 'bold 14px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(s.value, sx, statsY + 25);
          ctx.fillStyle = '#94A3B8';
          ctx.font = '10px sans-serif';
          ctx.fillText(s.label, sx, statsY + 42);
        });

        // Points display
        if (points > 0) {
          ctx.fillStyle = '#0F172A';
          drawRoundedRect(W - 110, 8, 100, 30, 15, '#0F172A');
          ctx.fillStyle = '#10B981';
          ctx.font = 'bold 14px monospace';
          ctx.textAlign = 'center';
          ctx.fillText(`${points} PTS`, W - 60, 28);
        }
        break;
      }

      case SimulationState.INLET_DETECTED: {
        // Green theme - ready to accept
        const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
        bgGrad.addColorStop(0, '#ECFDF5');
        bgGrad.addColorStop(1, '#D1FAE5');
        ctx.fillStyle = bgGrad;
        ctx.fillRect(0, 0, W, H);

        // Pulsing down arrow
        ctx.fillStyle = '#10B981';
        ctx.beginPath();
        ctx.moveTo(W / 2, 180);
        ctx.lineTo(W / 2 - 30, 140);
        ctx.lineTo(W / 2 - 10, 140);
        ctx.lineTo(W / 2 - 10, 100);
        ctx.lineTo(W / 2 + 10, 100);
        ctx.lineTo(W / 2 + 10, 140);
        ctx.lineTo(W / 2 + 30, 140);
        ctx.closePath();
        ctx.fill();

        drawCentered('DROP WASTE', 240, 'bold 36px sans-serif', '#065F46');
        drawCentered('Release to insert into bin', 275, '18px sans-serif', '#047857');

        // Animated ring
        ctx.strokeStyle = '#10B981';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(W / 2, 350, 40, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(W / 2, 350, 30, 0, Math.PI * 2);
        ctx.stroke();

        drawCentered(waste ? waste.name : '', 430, 'bold 20px sans-serif', '#1E293B');
        break;
      }

      case SimulationState.INSERTING: {
        const bgGrad2 = ctx.createLinearGradient(0, 0, 0, H);
        bgGrad2.addColorStop(0, '#FFFBEB');
        bgGrad2.addColorStop(1, '#FEF3C7');
        ctx.fillStyle = bgGrad2;
        ctx.fillRect(0, 0, W, H);

        // Hourglass icon
        ctx.fillStyle = '#F59E0B';
        ctx.font = '60px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('⏳', W / 2, 160);

        drawCentered('DETECTING...', 220, 'bold 32px sans-serif', '#92400E');
        drawCentered('Object entering intake chamber', 260, '16px sans-serif', '#B45309');

        // Loading dots
        const dotPhase = (Date.now() % 1200) / 400;
        for (let i = 0; i < 3; i++) {
          ctx.fillStyle = i <= dotPhase ? '#F59E0B' : '#FCD34D';
          ctx.beginPath();
          ctx.arc(W / 2 - 20 + i * 20, 310, 6, 0, Math.PI * 2);
          ctx.fill();
        }
        break;
      }

      case SimulationState.SCANNING: {
        // Dark scanning UI
        ctx.fillStyle = '#0A1628';
        ctx.fillRect(0, 0, W, H);

        // Scanning crosshair
        const centerX = W / 2;
        const centerY = 160;
        ctx.strokeStyle = '#06B6D4';
        ctx.lineWidth = 2;

        // Outer circle
        ctx.beginPath();
        ctx.arc(centerX, centerY, 60, 0, Math.PI * 2);
        ctx.stroke();

        // Inner circle
        ctx.beginPath();
        ctx.arc(centerX, centerY, 35, 0, Math.PI * 2);
        ctx.stroke();

        // Crosshair lines
        ctx.beginPath();
        ctx.moveTo(centerX - 70, centerY);
        ctx.lineTo(centerX - 40, centerY);
        ctx.moveTo(centerX + 40, centerY);
        ctx.lineTo(centerX + 70, centerY);
        ctx.moveTo(centerX, centerY - 70);
        ctx.lineTo(centerX, centerY - 40);
        ctx.moveTo(centerX, centerY + 40);
        ctx.lineTo(centerX, centerY + 70);
        ctx.stroke();

        // Center dot
        ctx.fillStyle = '#06B6D4';
        ctx.beginPath();
        ctx.arc(centerX, centerY, 8, 0, Math.PI * 2);
        ctx.fill();

        // Corner brackets
        const bs = 15;
        ctx.lineWidth = 3;
        [[centerX - 50, centerY - 50, 1, 1], [centerX + 50, centerY - 50, -1, 1],
         [centerX - 50, centerY + 50, 1, -1], [centerX + 50, centerY + 50, -1, -1]].forEach(([x, y, dx, dy]) => {
          ctx.beginPath();
          ctx.moveTo(x, y + dy * bs);
          ctx.lineTo(x, y);
          ctx.lineTo(x + dx * bs, y);
          ctx.stroke();
        });

        drawCentered('AI SCANNING...', 270, 'bold 28px sans-serif', '#06B6D4');
        drawCentered('Identifying material composition', 300, '14px sans-serif', '#38BDF8');

        // Animated scan progress bar
        const progress = (Date.now() % 2000) / 2000;
        ctx.fillStyle = '#1E3A5F';
        drawRoundedRect(40, 330, W - 80, 16, 8, '#1E3A5F');
        const progressGrad = ctx.createLinearGradient(40, 330, 40 + (W - 80) * progress, 346);
        progressGrad.addColorStop(0, '#06B6D4');
        progressGrad.addColorStop(1, '#22D3EE');
        drawRoundedRect(40, 330, (W - 80) * progress, 16, 8, progressGrad);

        // Confidence percentage
        drawCentered(`${Math.floor(progress * 98)}%`, 380, 'bold 24px monospace', '#22D3EE');

        // Waste name
        if (waste) {
          drawCentered(waste.name.toUpperCase(), 430, 'bold 18px sans-serif', '#94A3B8');
        }

        // Scan lines effect
        ctx.globalAlpha = 0.15;
        for (let i = 0; i < H; i += 4) {
          ctx.fillStyle = '#06B6D4';
          ctx.fillRect(0, i, W, 1);
        }
        ctx.globalAlpha = 1;
        break;
      }

      case SimulationState.IDENTIFIED: {
        const wName = waste ? waste.name.toUpperCase() : 'UNKNOWN';
        const isRecyclable = waste ? waste.recyclable : false;

        const bgColor = isRecyclable ? '#ECFDF5' : '#FFF1F2';
        ctx.fillStyle = bgColor;
        ctx.fillRect(0, 0, W, H);

        // Success/fail icon
        const iconColor = isRecyclable ? '#10B981' : '#F43F5E';
        ctx.fillStyle = iconColor;
        ctx.beginPath();
        ctx.arc(W / 2, 100, 40, 0, Math.PI * 2);
        ctx.fill();

        if (isRecyclable) {
          // Checkmark
          ctx.strokeStyle = '#FFFFFF';
          ctx.lineWidth = 6;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(W / 2 - 18, 100);
          ctx.lineTo(W / 2 - 4, 116);
          ctx.lineTo(W / 2 + 22, 82);
          ctx.stroke();
        } else {
          // X mark
          ctx.strokeStyle = '#FFFFFF';
          ctx.lineWidth = 6;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(W / 2 - 16, 84);
          ctx.lineTo(W / 2 + 16, 116);
          ctx.moveTo(W / 2 + 16, 84);
          ctx.lineTo(W / 2 - 16, 116);
          ctx.stroke();
        }

        drawCentered('WASTE IDENTIFIED', 175, 'bold 22px sans-serif', '#374151');
        drawCentered(wName, 215, 'bold 30px sans-serif', '#1E293B');

        // Classification badge
        const badgeColor = isRecyclable ? '#10B981' : '#F43F5E';
        const badgeText = isRecyclable ? '♻ RECYCLABLE' : '✕ NON-RECYCLABLE';
        drawRoundedRect(W / 2 - 100, 235, 200, 40, 20, badgeColor);
        drawCentered(badgeText, 261, 'bold 16px sans-serif', '#FFFFFF');

        // Material info
        if (waste) {
          drawCentered(`Material: ${waste.material}`, 310, '16px sans-serif', '#64748B');
          drawCentered(`Category: ${waste.category}`, 335, '16px sans-serif', '#64748B');
          if (isRecyclable) {
            drawCentered(`Confidence: ${result?.confidence ? (result.confidence * 100).toFixed(0) + '%' : '98%'}`, 360, 'bold 16px monospace', '#10B981');
          }
        }
        break;
      }

      case SimulationState.REWARD: {
        const pts = waste ? waste.rewardPoints : 0;

        // Celebration gradient
        const celGrad = ctx.createLinearGradient(0, 0, 0, H);
        celGrad.addColorStop(0, '#ECFDF5');
        celGrad.addColorStop(0.5, '#D1FAE5');
        celGrad.addColorStop(1, '#A7F3D0');
        ctx.fillStyle = celGrad;
        ctx.fillRect(0, 0, W, H);

        // Star burst
        ctx.fillStyle = '#F59E0B';
        ctx.font = '64px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('⭐', W / 2, 110);

        // Sparkles
        const sparkles = ['✨', '🎉', '💚'];
        sparkles.forEach((s, i) => {
          ctx.font = '24px sans-serif';
          const angle = (i * Math.PI * 2) / 3 + Date.now() * 0.002;
          const sx = W / 2 + Math.cos(angle) * 80;
          const sy = 90 + Math.sin(angle) * 40;
          ctx.fillText(s, sx, sy);
        });

        drawCentered('REWARD EARNED!', 170, 'bold 28px sans-serif', '#065F46');

        // Big points display
        ctx.fillStyle = '#10B981';
        ctx.font = 'bold 56px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(`+${pts}`, W / 2, 250);
        drawCentered('POINTS', 280, 'bold 20px sans-serif', '#047857');

        // Total points
        drawRoundedRect(W / 2 - 90, 310, 180, 50, 25, '#065F46');
        drawCentered(`TOTAL: ${points} PTS`, 342, 'bold 18px monospace', '#FFFFFF');

        // Thank you message
        drawCentered('Thank you for recycling! 🌍', 400, '16px sans-serif', '#374151');
        break;
      }

      case SimulationState.DISPOSED: {
        const bgGrad3 = ctx.createLinearGradient(0, 0, 0, H);
        bgGrad3.addColorStop(0, '#EFF6FF');
        bgGrad3.addColorStop(1, '#DBEAFE');
        ctx.fillStyle = bgGrad3;
        ctx.fillRect(0, 0, W, H);

        ctx.fillStyle = '#3B82F6';
        ctx.font = '50px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('🔄', W / 2, 140);

        drawCentered('PROCESSING', 200, 'bold 30px sans-serif', '#1E40AF');
        drawCentered('Waste accepted & sorted', 235, '18px sans-serif', '#3B82F6');

        // Animated processing bars
        for (let i = 0; i < 3; i++) {
          const barProgress = ((Date.now() + i * 200) % 1000) / 1000;
          ctx.fillStyle = '#BFDBFE';
          drawRoundedRect(60, 270 + i * 30, W - 120, 14, 7, '#BFDBFE');
          const pGrad = ctx.createLinearGradient(60, 0, 60 + (W - 120) * barProgress, 0);
          pGrad.addColorStop(0, '#3B82F6');
          pGrad.addColorStop(1, '#60A5FA');
          drawRoundedRect(60, 270 + i * 30, (W - 120) * barProgress, 14, 7, pGrad);
        }

        drawCentered('Smart Sorting Active', 390, '14px sans-serif', '#64748B');
        break;
      }

      case SimulationState.COMPLETE: {
        const pts2 = waste ? waste.rewardPoints : 0;

        const completeBg = ctx.createLinearGradient(0, 0, 0, H);
        completeBg.addColorStop(0, '#ECFDF5');
        completeBg.addColorStop(1, '#F0FDF4');
        ctx.fillStyle = completeBg;
        ctx.fillRect(0, 0, W, H);

        // Earth icon
        ctx.fillStyle = '#10B981';
        ctx.font = '56px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('🌊', W / 2, 110);

        drawCentered('THANK YOU!', 165, 'bold 34px sans-serif', '#1E293B');
        drawCentered(`+${pts2} Points Added`, 200, 'bold 20px sans-serif', '#10B981');

        // Divider
        ctx.fillStyle = '#D1FAE5';
        ctx.fillRect(80, 220, W - 160, 2);

        drawCentered('YOUR ACTION.', 260, 'bold 18px sans-serif', '#1E293B');
        drawCentered('CLEANER PLANET.', 285, 'bold 18px sans-serif', '#1E293B');
        ctx.fillStyle = '#10B981';
        ctx.font = 'bold 18px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('BETTER TOMORROW.', W / 2, 310);

        // Ready for next
        drawRoundedRect(W / 2 - 80, 340, 160, 40, 20, '#10B981');
        drawCentered('INSERT NEXT', 366, 'bold 14px sans-serif', '#FFFFFF');

        drawCentered(`Session Total: ${points} pts`, 420, '14px monospace', '#64748B');
        break;
      }

      default:
        drawCentered('Avarthan', 250, 'bold 36px sans-serif', '#1E293B');
        drawCentered('For a Clean Tomorrow', 280, 'italic 16px sans-serif', '#10B981');
        break;
    }

    if (screenMaterialRef.current && screenMaterialRef.current.map) {
      screenMaterialRef.current.map.needsUpdate = true;
    }
  }, []);

  // ============================================================
  // THREE.JS SCENE SETUP
  // ============================================================
  useEffect(() => {
    if (!mountRef.current || !window.THREE) return;
    const THREE = window.THREE;
    const container = mountRef.current;
    const w = container.clientWidth;
    const h = container.clientHeight;

    // Scene
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0B132B);
    scene.fog = new THREE.FogExp2(0x0B132B, 0.035);
    sceneRef.current = scene;

    // Camera — 3/4 front view
    const camera = new THREE.PerspectiveCamera(38, w / h, 0.1, 100);
    camera.position.set(4.5, 3.8, 6.5);
    camera.lookAt(0, 1.8, 0);
    cameraRef.current = camera;

    // Renderer
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance'
    });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    renderer.outputEncoding = THREE.sRGBEncoding;
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // Orbit Controls
    if (THREE.OrbitControls) {
      const controls = new THREE.OrbitControls(camera, renderer.domElement);
      controls.enableDamping = true;
      controls.dampingFactor = 0.06;
      controls.maxPolarAngle = Math.PI / 2 + 0.1;
      controls.minPolarAngle = 0.2;
      controls.minDistance = 4;
      controls.maxDistance = 12;
      controls.enablePan = false;
      controls.target.set(0, 1.8, 0);
      controls.autoRotate = false;
      controlsRef.current = controls;
    }

    // Raycaster & mouse for drag
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();
    raycasterRef.current = raycaster;
    mouseRef.current = mouse;

    const dragPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
    dragPlaneRef.current = dragPlane;

    // ==========================================
    // LIGHTING — Studio-quality
    // ==========================================
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
    scene.add(ambientLight);

    // Key light — warm from upper right
    const keyLight = new THREE.DirectionalLight(0xFFF5E6, 1.4);
    keyLight.position.set(5, 8, 4);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = 2048;
    keyLight.shadow.mapSize.height = 2048;
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 25;
    keyLight.shadow.camera.left = -6;
    keyLight.shadow.camera.right = 6;
    keyLight.shadow.camera.top = 6;
    keyLight.shadow.camera.bottom = -6;
    keyLight.shadow.bias = -0.001;
    scene.add(keyLight);

    // Fill light — cool from left
    const fillLight = new THREE.DirectionalLight(0xE0F2FE, 0.55);
    fillLight.position.set(-4, 5, 3);
    scene.add(fillLight);

    // Rim/back light — cyan accent
    const rimLight = new THREE.DirectionalLight(0x06B6D4, 0.35);
    rimLight.position.set(-1, 3, -5);
    scene.add(rimLight);

    // Bottom bounce light
    const bounceLight = new THREE.DirectionalLight(0x334155, 0.2);
    bounceLight.position.set(0, -2, 3);
    scene.add(bounceLight);

    // Spot light on bin front face
    const spotLight = new THREE.SpotLight(0xFFFFFF, 0.5);
    spotLight.position.set(0, 6, 8);
    spotLight.angle = Math.PI / 8;
    spotLight.penumbra = 0.6;
    spotLight.target.position.set(0, 1.8, 0);
    scene.add(spotLight);
    scene.add(spotLight.target);

    // ==========================================
    // GROUND — Reflective studio floor
    // ==========================================
    const groundGeo = new THREE.PlaneGeometry(30, 30);
    const groundMat = new THREE.MeshStandardMaterial({
      color: 0xF1F5F9,
      roughness: 0.65,
      metalness: 0.05
    });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.01;
    ground.receiveShadow = true;
    scene.add(ground);

    // Ground grid lines
    const gridHelper = new THREE.GridHelper(20, 40, 0x94A3B8, 0xE2E8F0);
    gridHelper.position.y = 0.001;
    gridHelper.material.opacity = 0.4;
    gridHelper.material.transparent = true;
    scene.add(gridHelper);

    // ==========================================
    // BUILD AVARTHAN BIN — Matching reference design exactly
    // ==========================================
    const binGroup = new THREE.Group();
    binGroupRef.current = binGroup;

    // ==========================================
    // PROCEDURAL FALLBACK MESH GROUP
    // ==========================================
    const proceduralGroup = new THREE.Group();
    binGroup.add(proceduralGroup);

    // ==========================================
    // LOAD USER 3D GLB MODEL
    // ==========================================
    const glbGroup = new THREE.Group();
    binGroup.add(glbGroup);

    if (window.THREE && window.THREE.GLTFLoader) {
      const loader = new window.THREE.GLTFLoader();
      loader.load(
        '/Hi3D_Untitled_allparts_20260813_154631.glb',
        (gltf) => {
          const model = gltf.scene;
          
          // Calculate bounding box for auto-fit scaling & centering
          const box = new THREE.Box3().setFromObject(model);
          const size = box.getSize(new THREE.Vector3());
          const center = box.getCenter(new THREE.Vector3());

          const targetHeight = 3.6;
          const scale = targetHeight / (size.y > 0 ? size.y : 1);
          model.scale.set(scale, scale, scale);

          // Center the loaded GLB model
          model.position.x = -center.x * scale;
          model.position.y = -box.min.y * scale;
          model.position.z = -center.z * scale;

          model.traverse((child) => {
            if (child.isMesh) {
              child.castShadow = true;
              child.receiveShadow = true;
              if (child.material) {
                child.material.envMapIntensity = 1.2;
              }
            }
          });

          glbGroup.add(model);
          // Hide procedural skeleton body when GLB model loads successfully
          proceduralGroup.visible = false;
          console.log('✅ Loaded GLB 3D Model successfully! Hiding procedural skeleton.');
        },
        undefined,
        (error) => {
          console.warn('GLB load fallback to procedural model:', error);
        }
      );
    }

    // Materials matching reference: brushed silver/metallic
    const silverMat = new THREE.MeshStandardMaterial({
      color: 0xC8CDD3,
      roughness: 0.3,
      metalness: 0.65
    });

    const darkPanelMat = new THREE.MeshStandardMaterial({
      color: 0x1A2332,
      roughness: 0.5,
      metalness: 0.15
    });

    const darkGreenMat = new THREE.MeshStandardMaterial({
      color: 0x1B3A2A,
      roughness: 0.4,
      metalness: 0.1
    });

    const greenAccentMat = new THREE.MeshStandardMaterial({
      color: 0x10B981,
      emissive: 0x10B981,
      emissiveIntensity: 0.4,
      roughness: 0.2,
      metalness: 0.3
    });

    const blackMat = new THREE.MeshStandardMaterial({
      color: 0x0A0A0A,
      roughness: 0.8,
      metalness: 0.05
    });

    // Dimensions (matching reference proportions)
    const BW = 2.0;   // Body width
    const BH = 3.6;   // Body height
    const BD = 1.4;   // Body depth

    // ---- 1. FEET / BASE ----
    const footMat = new THREE.MeshStandardMaterial({ color: 0x2A2A3E, roughness: 0.6, metalness: 0.2 });
    [[-0.75, 0, -0.5], [0.75, 0, -0.5], [-0.75, 0, 0.5], [0.75, 0, 0.5]].forEach(([fx, fy, fz]) => {
      const footGeo = new THREE.BoxGeometry(0.12, 0.15, 0.12);
      const foot = new THREE.Mesh(footGeo, footMat);
      foot.position.set(fx, 0.075, fz);
      foot.castShadow = true;
      proceduralGroup.add(foot);
    });

    // ---- 2. MAIN BODY — Brushed silver with rounded corners (approximated) ----
    const bodyGeo = new THREE.BoxGeometry(BW, BH, BD);
    const bodyMesh = new THREE.Mesh(bodyGeo, silverMat);
    bodyMesh.position.set(0, BH / 2 + 0.15, 0);
    bodyMesh.castShadow = true;
    bodyMesh.receiveShadow = true;
    proceduralGroup.add(bodyMesh);

    // Side edge chamfers (dark strips on edges)
    const edgeMat = new THREE.MeshStandardMaterial({ color: 0x374151, roughness: 0.4, metalness: 0.5 });
    // Front left edge
    const edgeGeo = new THREE.BoxGeometry(0.04, BH, 0.04);
    [[-BW / 2 + 0.02, BH / 2 + 0.15, BD / 2 - 0.02],
     [BW / 2 - 0.02, BH / 2 + 0.15, BD / 2 - 0.02],
     [-BW / 2 + 0.02, BH / 2 + 0.15, -BD / 2 + 0.02],
     [BW / 2 - 0.02, BH / 2 + 0.15, -BD / 2 + 0.02]].forEach(([ex, ey, ez]) => {
      const edge = new THREE.Mesh(edgeGeo, edgeMat);
      edge.position.set(ex, ey, ez);
      proceduralGroup.add(edge);
    });

    // ---- 3. TOP PANEL — Dark green banner with Avarthan branding ----
    const topPanelGeo = new THREE.BoxGeometry(BW + 0.04, 0.35, BD + 0.04);
    const topPanel = new THREE.Mesh(topPanelGeo, darkGreenMat);
    topPanel.position.set(0, BH + 0.15 + 0.02, 0);
    topPanel.castShadow = true;
    proceduralGroup.add(topPanel);

    // Top panel green LED strip
    const topLedGeo = new THREE.BoxGeometry(BW + 0.06, 0.03, BD + 0.06);
    const topLedMat = new THREE.MeshStandardMaterial({
      color: 0x10B981,
      emissive: 0x10B981,
      emissiveIntensity: 0.8,
      roughness: 0.1
    });
    const topLed = new THREE.Mesh(topLedGeo, topLedMat);
    topLed.position.set(0, BH + 0.15 - 0.14, 0);
    ledStripsRef.current.push(topLed);
    proceduralGroup.add(topLed);

    // "Avarthan" text on top panel front
    const topLabelCanvas = document.createElement('canvas');
    topLabelCanvas.width = 512;
    topLabelCanvas.height = 100;
    const tlctx = topLabelCanvas.getContext('2d');
    tlctx.fillStyle = '#1B3A2A';
    tlctx.fillRect(0, 0, 512, 100);
    // "A" with leaf
    tlctx.fillStyle = '#FFFFFF';
    tlctx.font = 'bold 48px sans-serif';
    tlctx.textAlign = 'center';
    tlctx.fillText('Avarthan', 256, 52);
    tlctx.fillStyle = '#A7F3D0';
    tlctx.font = '16px sans-serif';
    tlctx.fillText('For a Clean Tomorrow', 256, 80);
    // Green leaf accent on the "A"
    tlctx.fillStyle = '#10B981';
    tlctx.beginPath();
    tlctx.ellipse(156, 22, 10, 5, -Math.PI / 4, 0, Math.PI * 2);
    tlctx.fill();
    const topLabelTex = new THREE.CanvasTexture(topLabelCanvas);
    const topLabelGeo = new THREE.PlaneGeometry(BW - 0.1, 0.30);
    const topLabelMat = new THREE.MeshBasicMaterial({ map: topLabelTex });
    const topLabelMesh = new THREE.Mesh(topLabelGeo, topLabelMat);
    topLabelMesh.position.set(0, BH + 0.16, BD / 2 + 0.022);
    proceduralGroup.add(topLabelMesh);

    // ---- 4. TOUCHSCREEN DISPLAY — Large, on left portion of front face ----
    const displayCanvas = document.createElement('canvas');
    displayCanvas.width = 400;
    displayCanvas.height = 500;
    screenCanvasRef.current = displayCanvas;

    const displayTexture = new THREE.CanvasTexture(displayCanvas);
    displayTexture.minFilter = THREE.LinearFilter;
    displayTexture.magFilter = THREE.LinearFilter;
    const displayMat = new THREE.MeshBasicMaterial({ map: displayTexture });
    screenMaterialRef.current = displayMat;

    // Display screen bezel (dark frame)
    const screenW = 1.15;
    const screenH = 2.0;
    const screenBezelGeo = new THREE.BoxGeometry(screenW + 0.08, screenH + 0.08, 0.06);
    const screenBezelMat = new THREE.MeshStandardMaterial({ color: 0x0F172A, roughness: 0.1, metalness: 0.3 });
    const screenBezel = new THREE.Mesh(screenBezelGeo, screenBezelMat);
    screenBezel.position.set(-0.25, 2.3, BD / 2 + 0.01);
    binGroup.add(screenBezel);

    // Display surface
    const screenGeo = new THREE.PlaneGeometry(screenW, screenH);
    const screenMesh = new THREE.Mesh(screenGeo, displayMat);
    screenMesh.position.set(-0.25, 2.3, BD / 2 + 0.045);
    binGroup.add(screenMesh);

    // ---- 5. CIRCULAR WASTE INLET — Right side of front face ----
    const inletCenterX = 0.6;
    const inletCenterY = 2.85;

    // "INSERT WASTE HERE" label above inlet
    const insertLabelCanvas = document.createElement('canvas');
    insertLabelCanvas.width = 256;
    insertLabelCanvas.height = 64;
    const ilctx = insertLabelCanvas.getContext('2d');
    ilctx.fillStyle = '#C8CDD3';
    ilctx.fillRect(0, 0, 256, 64);
    ilctx.fillStyle = '#1E293B';
    ilctx.font = 'bold 22px sans-serif';
    ilctx.textAlign = 'center';
    ilctx.fillText('INSERT WASTE', 128, 28);
    ilctx.fillText('HERE', 128, 52);
    const insertLabelTex = new THREE.CanvasTexture(insertLabelCanvas);
    const insertLabelGeo = new THREE.PlaneGeometry(0.6, 0.15);
    const insertLabelMat = new THREE.MeshBasicMaterial({ map: insertLabelTex });
    const insertLabelMesh = new THREE.Mesh(insertLabelGeo, insertLabelMat);
    insertLabelMesh.position.set(inletCenterX, inletCenterY + 0.45, BD / 2 + 0.02);
    binGroup.add(insertLabelMesh);

    // ==========================================
    // DEEP PITCH-BLACK HOLE CAVITY (Fits GLB Intake Opening)
    // ==========================================
    const blackHoleGroup = new THREE.Group();
    binGroup.add(blackHoleGroup);

    const holeX = 0.58;
    const holeY = 2.82;
    const holeFrontZ = BD / 2 + 0.01;

    // 1. Backing Pitch-Black Disc — blocks all see-through mesh behind the hole completely
    const blackDiscGeo = new THREE.CircleGeometry(0.32, 32);
    const blackDiscMat = new THREE.MeshBasicMaterial({ color: 0x000000, side: THREE.DoubleSide });
    const blackDisc = new THREE.Mesh(blackDiscGeo, blackDiscMat);
    blackDisc.position.set(holeX, holeY, holeFrontZ - 0.40);
    blackHoleGroup.add(blackDisc);

    // 2. Interior Dark Chamber Tunnel (Pitch black cylinder)
    const blackTunnelGeo = new THREE.CylinderGeometry(0.30, 0.30, 0.42, 32, 1, true);
    const blackTunnelMat = new THREE.MeshStandardMaterial({
      color: 0x010204,
      roughness: 0.98,
      metalness: 0.02,
      side: THREE.DoubleSide
    });
    const blackTunnel = new THREE.Mesh(blackTunnelGeo, blackTunnelMat);
    blackTunnel.position.set(holeX, holeY, holeFrontZ - 0.20);
    blackTunnel.rotation.x = Math.PI / 2;
    blackHoleGroup.add(blackTunnel);

    // 3. Metallic Outer Bezel Ring (Sleek dark metallic finish for GLB hole edge)
    const darkRimGeo = new THREE.RingGeometry(0.24, 0.32, 32);
    const darkRimMat = new THREE.MeshStandardMaterial({
      color: 0x111722,
      roughness: 0.25,
      metalness: 0.85,
      side: THREE.DoubleSide
    });
    const darkRim = new THREE.Mesh(darkRimGeo, darkRimMat);
    darkRim.position.set(holeX, holeY, holeFrontZ + 0.02);
    blackHoleGroup.add(darkRim);

    // 4. Subtle Inner Shadow Ring (Smooth dark gradient feel around inner rim)
    const shadowRingGeo = new THREE.RingGeometry(0.22, 0.30, 32);
    const shadowRingMat = new THREE.MeshBasicMaterial({
      color: 0x000000,
      transparent: true,
      opacity: 0.9,
      side: THREE.DoubleSide
    });
    const shadowRing = new THREE.Mesh(shadowRingGeo, shadowRingMat);
    shadowRing.position.set(holeX, holeY, holeFrontZ + 0.015);
    blackHoleGroup.add(shadowRing);

    // 5. Inlet drop zone (invisible for raycasting)
    const inletDropGeo = new THREE.SphereGeometry(0.4, 16, 16);
    const inletDropMat = new THREE.MeshBasicMaterial({ visible: false });
    const inletDropMesh = new THREE.Mesh(inletDropGeo, inletDropMat);
    inletDropMesh.position.set(holeX, holeY, holeFrontZ + 0.2);
    inletDropMesh.userData.isInlet = true;
    blackHoleGroup.add(inletDropMesh);
    inletPositionRef.current = new THREE.Vector3(holeX, holeY, holeFrontZ + 0.2);

    // 6. Glowing LED Ring around black hole rim
    const glowRingGeo = new THREE.RingGeometry(0.31, 0.35, 32);
    const glowRingMat = new THREE.MeshBasicMaterial({
      color: 0x10B981,
      transparent: true,
      opacity: 0.85,
      side: THREE.DoubleSide
    });
    const glowRing = new THREE.Mesh(glowRingGeo, glowRingMat);
    glowRing.position.set(holeX, holeY, holeFrontZ + 0.025);
    inletGlowRef.current = glowRing;
    blackHoleGroup.add(glowRing);

    // ---- 6. QR SCANNER PANEL — Below inlet ----
    const qrPanelCanvas = document.createElement('canvas');
    qrPanelCanvas.width = 256;
    qrPanelCanvas.height = 200;
    const qctx = qrPanelCanvas.getContext('2d');
    // Dark background
    qctx.fillStyle = '#0F172A';
    qctx.fillRect(0, 0, 256, 200);
    // Green border
    qctx.strokeStyle = '#10B981';
    qctx.lineWidth = 3;
    qctx.strokeRect(4, 4, 248, 192);
    // QR SCANNER title
    qctx.fillStyle = '#FFFFFF';
    qctx.font = 'bold 16px sans-serif';
    qctx.textAlign = 'center';
    qctx.fillText('QR SCANNER', 128, 30);
    // Camera icon placeholder
    qctx.fillStyle = '#1E293B';
    qctx.fillRect(88, 45, 80, 60);
    qctx.fillStyle = '#06B6D4';
    qctx.beginPath();
    qctx.arc(128, 75, 15, 0, Math.PI * 2);
    qctx.fill();
    // Text
    qctx.fillStyle = '#94A3B8';
    qctx.font = '12px sans-serif';
    qctx.fillText('SCAN YOUR QR', 128, 125);
    qctx.fillText('Or Enter phone number.', 128, 143);
    // AI badge
    qctx.fillStyle = '#10B981';
    qctx.font = 'bold 12px sans-serif';
    qctx.fillText('AI POWERED', 128, 170);
    qctx.fillStyle = '#64748B';
    qctx.font = '10px sans-serif';
    qctx.fillText('SMART SORTING INSIDE', 128, 185);
    const qrTex = new THREE.CanvasTexture(qrPanelCanvas);

    const qrPanelBgGeo = new THREE.BoxGeometry(0.65, 0.8, 0.04);
    const qrPanelBgMat = new THREE.MeshStandardMaterial({ color: 0x0F172A, roughness: 0.2 });
    const qrPanelBg = new THREE.Mesh(qrPanelBgGeo, qrPanelBgMat);
    qrPanelBg.position.set(inletCenterX, 1.7, BD / 2 + 0.01);
    binGroup.add(qrPanelBg);

    const qrPanelGeo = new THREE.PlaneGeometry(0.6, 0.7);
    const qrPanelMat = new THREE.MeshBasicMaterial({ map: qrTex });
    const qrPanel = new THREE.Mesh(qrPanelGeo, qrPanelMat);
    qrPanel.position.set(inletCenterX, 1.7, BD / 2 + 0.035);
    binGroup.add(qrPanel);

    // Green LED accent strip under QR panel
    const qrLedGeo = new THREE.BoxGeometry(0.65, 0.02, 0.02);
    const qrLed = new THREE.Mesh(qrLedGeo, topLedMat.clone());
    qrLed.position.set(inletCenterX, 1.32, BD / 2 + 0.02);
    ledStripsRef.current.push(qrLed);
    binGroup.add(qrLed);

    // ---- 7. AI CAMERA inside inlet ----
    const cameraGroup = new THREE.Group();
    cameraGroup.position.set(inletCenterX, inletCenterY + 0.15, BD / 2 - 0.1);

    // Camera housing
    const camBodyGeo = new THREE.CylinderGeometry(0.05, 0.05, 0.08, 12);
    const camBodyMat = new THREE.MeshStandardMaterial({ color: 0x1E293B, metalness: 0.7, roughness: 0.15 });
    const camBody = new THREE.Mesh(camBodyGeo, camBodyMat);
    camBody.rotation.x = Math.PI / 2.5;
    cameraGroup.add(camBody);

    // Camera lens
    const lensGeo = new THREE.SphereGeometry(0.035, 12, 12);
    const lensMat = new THREE.MeshStandardMaterial({
      color: 0x06B6D4,
      emissive: 0x06B6D4,
      emissiveIntensity: 0.5,
      metalness: 0.9,
      roughness: 0.05
    });
    const lensMesh = new THREE.Mesh(lensGeo, lensMat);
    lensMesh.position.set(0, -0.03, 0.05);
    cameraLensRef.current = lensMesh;
    cameraGroup.add(lensMesh);

    // IR LEDs
    [-0.09, 0.09].forEach(x => {
      const irGeo = new THREE.SphereGeometry(0.015, 8, 8);
      const irMat = new THREE.MeshStandardMaterial({
        color: 0xFFFFFF,
        emissive: 0xFFFFFF,
        emissiveIntensity: 0.8
      });
      const ir = new THREE.Mesh(irGeo, irMat);
      ir.position.set(x, -0.01, 0.04);
      cameraGroup.add(ir);
    });
    binGroup.add(cameraGroup);

    // Scanning beam
    const scanBeamGeo = new THREE.PlaneGeometry(0.35, 0.01);
    const scanBeamMat = new THREE.MeshBasicMaterial({
      color: 0x06B6D4,
      transparent: true,
      opacity: 0.0,
      side: THREE.DoubleSide
    });
    const scanBeam = new THREE.Mesh(scanBeamGeo, scanBeamMat);
    scanBeam.position.set(inletCenterX, inletCenterY, BD / 2 + 0.05);
    scanBeamRef.current = scanBeam;
    binGroup.add(scanBeam);

    // ---- 8. BOTTOM BANNER — Dark with tagline ----
    const bottomBannerGeo = new THREE.BoxGeometry(BW + 0.02, 0.4, 0.04);
    const bottomBanner = new THREE.Mesh(bottomBannerGeo, darkPanelMat);
    bottomBanner.position.set(0, 0.35, BD / 2 + 0.01);
    binGroup.add(bottomBanner);

    // Bottom banner text
    const bottomCanvas = document.createElement('canvas');
    bottomCanvas.width = 512;
    bottomCanvas.height = 100;
    const bctx = bottomCanvas.getContext('2d');
    bctx.fillStyle = '#1A2332';
    bctx.fillRect(0, 0, 512, 100);
    // Leaf icon
    bctx.fillStyle = '#10B981';
    bctx.font = '24px sans-serif';
    bctx.fillText('🌿', 30, 55);
    // Text
    bctx.fillStyle = '#FFFFFF';
    bctx.font = 'bold 16px sans-serif';
    bctx.textAlign = 'left';
    bctx.fillText('YOUR ACTION.', 75, 35);
    bctx.fillText('CLEANER PLANET.', 75, 58);
    bctx.fillStyle = '#10B981';
    bctx.font = 'bold 18px sans-serif';
    bctx.fillText('BETTER TOMORROW.', 75, 82);
    const bottomTex = new THREE.CanvasTexture(bottomCanvas);
    const bottomLabelGeo = new THREE.PlaneGeometry(BW - 0.1, 0.35);
    const bottomLabelMat = new THREE.MeshBasicMaterial({ map: bottomTex });
    const bottomLabel = new THREE.Mesh(bottomLabelGeo, bottomLabelMat);
    bottomLabel.position.set(0, 0.35, BD / 2 + 0.035);
    proceduralGroup.add(bottomLabel);

    // Green LED strip at very bottom
    const bottomLedGeo = new THREE.BoxGeometry(BW + 0.04, 0.02, BD + 0.04);
    const bottomLed = new THREE.Mesh(bottomLedGeo, topLedMat.clone());
    bottomLed.position.set(0, 0.15, 0);
    ledStripsRef.current.push(bottomLed);
    proceduralGroup.add(bottomLed);

    // Green LED corner accents at bottom
    [[BW / 2, 0.15, BD / 2], [-BW / 2, 0.15, BD / 2],
     [BW / 2, 0.15, -BD / 2], [-BW / 2, 0.15, -BD / 2]].forEach(([cx, cy, cz]) => {
      const cornerGeo = new THREE.SphereGeometry(0.03, 8, 8);
      const cornerMat = new THREE.MeshStandardMaterial({
        color: 0x10B981,
        emissive: 0x10B981,
        emissiveIntensity: 1.2
      });
      const corner = new THREE.Mesh(cornerGeo, cornerMat);
      corner.position.set(cx, cy, cz);
      proceduralGroup.add(corner);
    });

    // ---- 9. LEFT SIDE — "RETURN", "REWARD." labels ----
    const leftSideCanvas = document.createElement('canvas');
    leftSideCanvas.width = 256;
    leftSideCanvas.height = 512;
    const lsctx = leftSideCanvas.getContext('2d');
    lsctx.fillStyle = '#C8CDD3';
    lsctx.fillRect(0, 0, 256, 512);

    // "M" Metro icon
    lsctx.fillStyle = '#1E293B';
    lsctx.fillRect(30, 50, 40, 40);
    lsctx.fillStyle = '#FFFFFF';
    lsctx.font = 'bold 24px sans-serif';
    lsctx.textAlign = 'center';
    lsctx.fillText('M', 50, 80);

    // RETURN label with icon
    lsctx.fillStyle = '#1E293B';
    lsctx.font = 'bold 24px sans-serif';
    lsctx.textAlign = 'left';
    lsctx.fillText('RETURN', 30, 160);

    // Arrow icon
    lsctx.fillStyle = '#374151';
    lsctx.beginPath();
    lsctx.moveTo(190, 145);
    lsctx.lineTo(210, 155);
    lsctx.lineTo(190, 165);
    lsctx.closePath();
    lsctx.fill();

    // REWARD. label
    lsctx.fillStyle = '#1E293B';
    lsctx.font = 'bold 24px sans-serif';
    lsctx.fillText('REWARD.', 30, 250);

    // Reward icon (gift box)
    lsctx.fillStyle = '#10B981';
    lsctx.fillRect(185, 232, 30, 22);
    lsctx.fillStyle = '#059669';
    lsctx.fillRect(185, 225, 30, 10);
    lsctx.fillStyle = '#FFFFFF';
    lsctx.fillRect(198, 225, 4, 29);

    // REWARD (second one with QR icon)
    lsctx.fillStyle = '#1E293B';
    lsctx.font = 'bold 24px sans-serif';
    lsctx.fillText('REWARD', 30, 340);

    // QR icon placeholder
    lsctx.fillStyle = '#374151';
    lsctx.fillRect(185, 315, 30, 30);
    lsctx.fillStyle = '#FFFFFF';
    lsctx.fillRect(190, 320, 8, 8);
    lsctx.fillRect(202, 320, 8, 8);
    lsctx.fillRect(190, 332, 8, 8);

    // Recycling leaf pattern at bottom
    lsctx.fillStyle = '#10B981';
    lsctx.globalAlpha = 0.15;
    lsctx.font = '60px sans-serif';
    lsctx.fillText('🌿', 60, 440);
    lsctx.globalAlpha = 1;

    const leftTex = new THREE.CanvasTexture(leftSideCanvas);
    const leftGeo = new THREE.PlaneGeometry(BD, BH);
    const leftMat = new THREE.MeshBasicMaterial({ map: leftTex });
    const leftMesh = new THREE.Mesh(leftGeo, leftMat);
    leftMesh.position.set(-BW / 2 - 0.005, BH / 2 + 0.15, 0);
    leftMesh.rotation.y = -Math.PI / 2;
    proceduralGroup.add(leftMesh);

    // ---- 10. RIGHT SIDE — "INSERT WASTE HERE" with circular opening ----
    const rightSideCanvas = document.createElement('canvas');
    rightSideCanvas.width = 256;
    rightSideCanvas.height = 512;
    const rsctx = rightSideCanvas.getContext('2d');
    rsctx.fillStyle = '#C8CDD3';
    rsctx.fillRect(0, 0, 256, 512);

    // "INSERT WASTE HERE" text
    rsctx.fillStyle = '#1E293B';
    rsctx.font = 'bold 20px sans-serif';
    rsctx.textAlign = 'center';
    rsctx.fillText('INSERT WASTE', 128, 120);
    rsctx.fillText('HERE', 128, 148);

    // Arrow pointing to inlet
    rsctx.fillStyle = '#374151';
    rsctx.beginPath();
    rsctx.moveTo(128, 170);
    rsctx.lineTo(113, 185);
    rsctx.lineTo(143, 185);
    rsctx.closePath();
    rsctx.fill();

    // Recycling symbol
    rsctx.fillStyle = '#10B981';
    rsctx.globalAlpha = 0.2;
    rsctx.font = '80px sans-serif';
    rsctx.fillText('♻', 128, 340);
    rsctx.globalAlpha = 1;

    const rightTex = new THREE.CanvasTexture(rightSideCanvas);
    const rightGeo = new THREE.PlaneGeometry(BD, BH);
    const rightMat = new THREE.MeshBasicMaterial({ map: rightTex });
    const rightMesh = new THREE.Mesh(rightGeo, rightMat);
    rightMesh.position.set(BW / 2 + 0.005, BH / 2 + 0.15, 0);
    rightMesh.rotation.y = Math.PI / 2;
    proceduralGroup.add(rightMesh);

    // ---- 11. BACK SIDE — Clean with ventilation ----
    const backCanvas = document.createElement('canvas');
    backCanvas.width = 256;
    backCanvas.height = 512;
    const bkctx = backCanvas.getContext('2d');
    bkctx.fillStyle = '#B8BCC2';
    bkctx.fillRect(0, 0, 256, 512);
    // Ventilation grid
    for (let r = 0; r < 12; r++) {
      for (let c = 0; c < 10; c++) {
        bkctx.fillStyle = '#9CA3AF';
        bkctx.beginPath();
        bkctx.arc(48 + c * 18, 80 + r * 28, 3, 0, Math.PI * 2);
        bkctx.fill();
      }
    }
    // Power socket
    bkctx.fillStyle = '#374151';
    bkctx.fillRect(100, 430, 56, 30);
    bkctx.fillStyle = '#1E293B';
    bkctx.beginPath();
    bkctx.arc(118, 445, 4, 0, Math.PI * 2);
    bkctx.fill();
    bkctx.beginPath();
    bkctx.arc(138, 445, 4, 0, Math.PI * 2);
    bkctx.fill();
    const backTex = new THREE.CanvasTexture(backCanvas);
    const backGeo = new THREE.PlaneGeometry(BW, BH);
    const backMat = new THREE.MeshBasicMaterial({ map: backTex });
    const backMesh = new THREE.Mesh(backGeo, backMat);
    backMesh.position.set(0, BH / 2 + 0.15, -BD / 2 - 0.005);
    backMesh.rotation.y = Math.PI;
    proceduralGroup.add(backMesh);

    // ---- 12. TOP SURFACE — with handle/drawer ----
    const topSurfCanvas = document.createElement('canvas');
    topSurfCanvas.width = 256;
    topSurfCanvas.height = 256;
    const tsctx = topSurfCanvas.getContext('2d');
    tsctx.fillStyle = '#1B3A2A';
    tsctx.fillRect(0, 0, 256, 256);
    // Handle
    tsctx.fillStyle = '#64748B';
    tsctx.fillRect(88, 100, 80, 12);
    tsctx.fillStyle = '#4B5563';
    tsctx.font = '12px sans-serif';
    tsctx.textAlign = 'center';
    tsctx.fillText('Top Up', 128, 140);
    tsctx.fillText('▼', 128, 155);
    // Avarthan text
    tsctx.fillStyle = '#94A3B8';
    tsctx.font = 'italic 14px sans-serif';
    tsctx.fillText('Avarthan', 128, 200);
    const topSurfTex = new THREE.CanvasTexture(topSurfCanvas);
    const topSurfGeo = new THREE.PlaneGeometry(BW - 0.1, BD - 0.1);
    const topSurfMat = new THREE.MeshBasicMaterial({ map: topSurfTex });
    const topSurfMesh = new THREE.Mesh(topSurfGeo, topSurfMat);
    topSurfMesh.position.set(0, BH + 0.35, 0);
    topSurfMesh.rotation.x = -Math.PI / 2;
    proceduralGroup.add(topSurfMesh);

    // ---- 13. SPEAKER GRILL on front (below bottom banner) ----
    const speakerGeo = new THREE.BoxGeometry(0.5, 0.08, 0.02);
    const speakerMat = new THREE.MeshStandardMaterial({ color: 0x374151, roughness: 0.6, metalness: 0.3 });
    const speaker = new THREE.Mesh(speakerGeo, speakerMat);
    speaker.position.set(0, 0.62, BD / 2 + 0.02);
    binGroup.add(speaker);

    // Speaker dots
    for (let i = 0; i < 8; i++) {
      const dotGeo = new THREE.CircleGeometry(0.008, 8);
      const dotMat = new THREE.MeshBasicMaterial({ color: 0x1E293B });
      const dot = new THREE.Mesh(dotGeo, dotMat);
      dot.position.set(-0.18 + i * 0.05, 0.62, BD / 2 + 0.032);
      binGroup.add(dot);
    }

    scene.add(binGroup);

    // ==========================================
    // PARTICLE SYSTEM — Ambient floating particles
    // ==========================================
    const particleCount = 60;
    const particleGeo = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const pColors = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 12;
      positions[i * 3 + 1] = Math.random() * 6;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 12;
      // Green / cyan mix
      const isCyan = Math.random() > 0.5;
      pColors[i * 3] = isCyan ? 0.024 : 0.063;
      pColors[i * 3 + 1] = isCyan ? 0.714 : 0.725;
      pColors[i * 3 + 2] = isCyan ? 0.831 : 0.506;
    }
    particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    particleGeo.setAttribute('color', new THREE.BufferAttribute(pColors, 3));
    const particleMat = new THREE.PointsMaterial({
      size: 0.03,
      vertexColors: true,
      transparent: true,
      opacity: 0.5
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    particlesRef.current = particles;
    scene.add(particles);

    // ==========================================
    // 3D WASTE OBJECTS (draggable)
    // ==========================================
    const wasteObjects = [];
    // All waste items positioned in a line in front of the bin, at the same Z
    // so they can actually be dragged to the inlet (inletZ ≈ 0.9)
    const wasteStartPositions = [
      new THREE.Vector3(-2.8, 1.5, 1.8),
      new THREE.Vector3(-2.8, 2.2, 1.8),
      new THREE.Vector3(-2.8, 2.9, 1.8)
    ];

    // Label plates for waste items
    const createLabel = (text, color) => {
      const labelCanvas = document.createElement('canvas');
      labelCanvas.width = 200;
      labelCanvas.height = 50;
      const lc = labelCanvas.getContext('2d');
      lc.fillStyle = 'rgba(10, 22, 40, 0.8)';
      lc.fillRect(0, 0, 200, 50);
      lc.fillStyle = color;
      lc.font = 'bold 16px sans-serif';
      lc.textAlign = 'center';
      lc.fillText(text, 100, 32);
      const tex = new THREE.CanvasTexture(labelCanvas);
      const geo = new THREE.PlaneGeometry(0.5, 0.12);
      const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true });
      return new THREE.Mesh(geo, mat);
    };

    const createBottle = () => {
      const group = new THREE.Group();
      // Body — translucent blue
      const bGeo = new THREE.CylinderGeometry(0.09, 0.11, 0.4, 16);
      const bMat = new THREE.MeshStandardMaterial({
        color: 0x29B6F6,
        transparent: true,
        opacity: 0.8,
        roughness: 0.1,
        metalness: 0.1
      });
      group.add(new THREE.Mesh(bGeo, bMat));
      // Shoulder taper
      const sGeo = new THREE.CylinderGeometry(0.05, 0.09, 0.08, 16);
      const sMat = new THREE.MeshStandardMaterial({ color: 0x29B6F6, transparent: true, opacity: 0.8, roughness: 0.1 });
      const shoulder = new THREE.Mesh(sGeo, sMat);
      shoulder.position.y = 0.24;
      group.add(shoulder);
      // Neck
      const nGeo = new THREE.CylinderGeometry(0.04, 0.05, 0.1, 12);
      const nMat = new THREE.MeshStandardMaterial({ color: 0x29B6F6, transparent: true, opacity: 0.85, roughness: 0.1 });
      const neck = new THREE.Mesh(nGeo, nMat);
      neck.position.y = 0.33;
      group.add(neck);
      // Cap
      const cGeo = new THREE.CylinderGeometry(0.045, 0.045, 0.06, 12);
      const cMat = new THREE.MeshStandardMaterial({ color: 0x0277BD, roughness: 0.3 });
      const cap = new THREE.Mesh(cGeo, cMat);
      cap.position.y = 0.39;
      group.add(cap);
      // Label band
      const lGeo = new THREE.CylinderGeometry(0.115, 0.115, 0.12, 16);
      const lMat = new THREE.MeshStandardMaterial({ color: 0x0288D1, roughness: 0.4 });
      const label = new THREE.Mesh(lGeo, lMat);
      label.position.y = 0.02;
      group.add(label);

      // Name label
      const nameLabel = createLabel('Plastic Bottle', '#06B6D4');
      nameLabel.position.set(0, -0.32, 0.15);
      group.add(nameLabel);
      return group;
    };

    const createCan = () => {
      const group = new THREE.Group();
      // Body
      const cGeo = new THREE.CylinderGeometry(0.08, 0.08, 0.32, 20);
      const cMat = new THREE.MeshStandardMaterial({ color: 0xDC2626, metalness: 0.8, roughness: 0.15 });
      group.add(new THREE.Mesh(cGeo, cMat));
      // Top rim
      const rGeo = new THREE.TorusGeometry(0.08, 0.01, 8, 20);
      const rMat = new THREE.MeshStandardMaterial({ color: 0xE5E7EB, metalness: 0.9, roughness: 0.1 });
      const rim = new THREE.Mesh(rGeo, rMat);
      rim.position.y = 0.16;
      rim.rotation.x = Math.PI / 2;
      group.add(rim);
      // Bottom rim
      const brim = rim.clone();
      brim.position.y = -0.16;
      group.add(brim);
      // Pull tab
      const tabGeo = new THREE.RingGeometry(0.015, 0.03, 8);
      const tabMat = new THREE.MeshStandardMaterial({ color: 0xE5E7EB, metalness: 0.9, roughness: 0.1, side: THREE.DoubleSide });
      const tab = new THREE.Mesh(tabGeo, tabMat);
      tab.position.set(0.02, 0.17, 0);
      tab.rotation.x = -Math.PI / 2;
      group.add(tab);
      // Label band
      const lGeo2 = new THREE.CylinderGeometry(0.083, 0.083, 0.15, 20);
      const lMat2 = new THREE.MeshStandardMaterial({ color: 0xB91C1C, metalness: 0.7, roughness: 0.2 });
      const label2 = new THREE.Mesh(lGeo2, lMat2);
      label2.position.y = -0.02;
      group.add(label2);

      const nameLabel = createLabel('Aluminum Can', '#F59E0B');
      nameLabel.position.set(0, -0.28, 0.12);
      group.add(nameLabel);
      return group;
    };

    const createCup = () => {
      const group = new THREE.Group();
      // Body — tapered
      const cGeo = new THREE.CylinderGeometry(0.09, 0.07, 0.3, 16);
      const cMat = new THREE.MeshStandardMaterial({ color: 0xFAF5EB, roughness: 0.7 });
      group.add(new THREE.Mesh(cGeo, cMat));
      // Brown sleeve
      const slGeo = new THREE.CylinderGeometry(0.092, 0.072, 0.12, 16);
      const slMat = new THREE.MeshStandardMaterial({ color: 0x78350F, roughness: 0.5 });
      const sleeve = new THREE.Mesh(slGeo, slMat);
      sleeve.position.y = -0.04;
      group.add(sleeve);
      // Lid
      const lidGeo = new THREE.CylinderGeometry(0.095, 0.09, 0.02, 16);
      const lidMat = new THREE.MeshStandardMaterial({ color: 0xF5F5F0, roughness: 0.3 });
      const lid = new THREE.Mesh(lidGeo, lidMat);
      lid.position.y = 0.16;
      group.add(lid);
      // Drinking hole
      const holeGeo = new THREE.CircleGeometry(0.02, 8);
      const holeMat = new THREE.MeshBasicMaterial({ color: 0x78350F });
      const hole = new THREE.Mesh(holeGeo, holeMat);
      hole.position.set(0.04, 0.171, 0);
      hole.rotation.x = -Math.PI / 2;
      group.add(hole);

      const nameLabel = createLabel('Paper Cup', '#10B981');
      nameLabel.position.set(0, -0.26, 0.12);
      group.add(nameLabel);
      return group;
    };

    const creators = [createBottle, createCan, createCup];
    const itemData = wasteItems.length >= 3 ? wasteItems.slice(0, 3) : [
      { id: 'plastic-bottle', name: 'Plastic Bottle' },
      { id: 'aluminum-can', name: 'Aluminum Can' },
      { id: 'paper-cup', name: 'Paper Cup' }
    ];

    // Floating platform for waste items
    itemData.forEach((item, i) => {
      // Platform
      const platGeo = new THREE.CylinderGeometry(0.25, 0.25, 0.04, 24);
      const platMat = new THREE.MeshStandardMaterial({
        color: 0x1E3A5F,
        emissive: 0x06B6D4,
        emissiveIntensity: 0.1,
        roughness: 0.3,
        metalness: 0.5,
        transparent: true,
        opacity: 0.6
      });
      const platform = new THREE.Mesh(platGeo, platMat);
      platform.position.copy(wasteStartPositions[i]);
      platform.position.y -= 0.3;
      scene.add(platform);

      // Waste object
      const obj3d = (creators[i] || createBottle)();
      obj3d.position.copy(wasteStartPositions[i]);
      obj3d.userData.wasteId = item.id;
      obj3d.userData.wasteData = item;
      obj3d.userData.startPos = wasteStartPositions[i].clone();
      obj3d.userData.isDraggable = true;
      obj3d.userData.platform = platform;
      obj3d.castShadow = true;

      // Make children raycastable
      obj3d.traverse(child => {
        if (child.isMesh) {
          child.userData.parentWaste = obj3d;
          child.userData.wasteId = item.id;
        }
      });

      scene.add(obj3d);
      wasteObjects.push(obj3d);
    });
    wasteObjectsRef.current = wasteObjects;

    // ==========================================
    // POINTER / DRAG EVENTS
    // ==========================================
    const getPointerPos = (e) => {
      const rect = renderer.domElement.getBoundingClientRect();
      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      const clientY = e.touches ? e.touches[0].clientY : e.clientY;
      mouse.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    };

    const onPointerDown = (e) => {
      if (stateRef.current !== SimulationState.IDLE) return;
      getPointerPos(e);
      raycaster.setFromCamera(mouse, camera);

      const allMeshes = [];
      wasteObjects.forEach(w => w.traverse(c => { if (c.isMesh) allMeshes.push(c); }));
      const hits = raycaster.intersectObjects(allMeshes);

      if (hits.length > 0) {
        const hit = hits[0].object;
        const parentWaste = hit.userData.parentWaste || hit.parent;
        if (parentWaste && parentWaste.userData.isDraggable) {
          isDraggingRef.current = true;
          activeWasteRef.current = parentWaste;

          if (controlsRef.current) controlsRef.current.enabled = false;

          const wasteData = parentWaste.userData.wasteData;
          if (onStartDrag && wasteData) {
            onStartDrag(wasteData);
          }

          e.preventDefault();
          e.stopPropagation();
        }
      }
    };

    const onPointerMove = (e) => {
      if (!isDraggingRef.current || !activeWasteRef.current) return;
      getPointerPos(e);
      raycaster.setFromCamera(mouse, camera);

      const startZ = activeWasteRef.current.userData.startPos.z;
      const inletPos = inletPositionRef.current;

      // Use a simple Z-facing plane at a fixed depth between waste start and inlet
      // This gives the most predictable drag behavior
      const dragDepth = inletPos.z + 0.5;
      const planeNormal = new THREE.Vector3(0, 0, 1);
      const pointOnPlane = new THREE.Vector3(0, 0, dragDepth);
      const plane = new THREE.Plane();
      plane.setFromNormalAndCoplanarPoint(planeNormal, pointOnPlane);

      const intersection = new THREE.Vector3();
      const hit = raycaster.ray.intersectPlane(plane, intersection);

      if (hit) {
        // Update X and Y from mouse projection
        activeWasteRef.current.position.x = intersection.x;
        activeWasteRef.current.position.y = Math.max(0.3, intersection.y);

        // Calculate 2D distance to inlet center (X/Y only)
        const dx = activeWasteRef.current.position.x - inletPos.x;
        const dy = activeWasteRef.current.position.y - inletPos.y;
        const dist2d = Math.sqrt(dx * dx + dy * dy);

        // Smoothly move Z toward the inlet as we approach
        if (dist2d < 4.0) {
          const t = 1 - (dist2d / 4.0);
          activeWasteRef.current.position.z = THREE.MathUtils.lerp(
            dragDepth,
            inletPos.z + 0.1,
            t * t
          );
        } else {
          activeWasteRef.current.position.z = dragDepth;
        }

        // MAGNETIC SNAP: when very close, snap toward the inlet center
        if (dist2d < 0.6) {
          activeWasteRef.current.position.x = THREE.MathUtils.lerp(
            activeWasteRef.current.position.x, inletPos.x, 0.15
          );
          activeWasteRef.current.position.y = THREE.MathUtils.lerp(
            activeWasteRef.current.position.y, inletPos.y, 0.15
          );
          activeWasteRef.current.position.z = THREE.MathUtils.lerp(
            activeWasteRef.current.position.z, inletPos.z, 0.15
          );
        }

        // Detect proximity to inlet — very generous radius of 2.0 units
        if (dist2d < 2.0 && !isNearInletRef.current) {
          isNearInletRef.current = true;
          if (onDetectInlet) onDetectInlet();
        } else if (dist2d >= 2.0 && isNearInletRef.current) {
          isNearInletRef.current = false;
          if (onLeaveInlet) onLeaveInlet();
        }
      }

      e.preventDefault();
    };

    const onPointerUp = (e) => {
      if (!isDraggingRef.current) return;
      isDraggingRef.current = false;

      if (controlsRef.current) controlsRef.current.enabled = true;

      // Check both the ref flag AND do a direct distance check as fallback
      let shouldDrop = isNearInletRef.current;

      if (!shouldDrop && activeWasteRef.current && inletPositionRef.current) {
        const dx = activeWasteRef.current.position.x - inletPositionRef.current.x;
        const dy = activeWasteRef.current.position.y - inletPositionRef.current.y;
        const directDist = Math.sqrt(dx * dx + dy * dy);
        shouldDrop = directDist < 2.5; // Even more generous on release
      }

      if (shouldDrop && activeWasteRef.current) {
        isNearInletRef.current = false;
        // Snap to inlet position for clean animation
        activeWasteRef.current.position.copy(inletPositionRef.current);
        if (onDropIntoInlet) onDropIntoInlet();
      } else {
        if (activeWasteRef.current) {
          const startPos = activeWasteRef.current.userData.startPos;
          activeWasteRef.current.position.copy(startPos);
        }
        if (onCancelDrag) onCancelDrag();
      }

      activeWasteRef.current = null;
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerup', onPointerUp);
    renderer.domElement.addEventListener('pointerleave', onPointerUp);

    renderer.domElement.addEventListener('touchstart', onPointerDown, { passive: false });
    renderer.domElement.addEventListener('touchmove', onPointerMove, { passive: false });
    renderer.domElement.addEventListener('touchend', onPointerUp);

    // ==========================================
    // INTERSECTION OBSERVER
    // ==========================================
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => { isVisibleRef.current = entry.isIntersecting; });
      },
      { threshold: 0.05 }
    );
    observer.observe(container);

    // ==========================================
    // ANIMATION LOOP
    // ==========================================
    let animId;
    const clock = new THREE.Clock();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      if (!isVisibleRef.current) return;

      const t = clock.getElapsedTime();
      const currentState = stateRef.current;

      // Subtle idle bin breathing
      if (currentState === SimulationState.IDLE && !isDraggingRef.current) {
        binGroup.rotation.y = Math.sin(t * 0.25) * 0.03;
      }

      // LED strip pulsing
      ledStripsRef.current.forEach((led, i) => {
        if (led.material) {
          const pulse = 0.4 + Math.sin(t * 2 + i * 0.5) * 0.3;
          led.material.emissiveIntensity = pulse;
        }
      });

      // Particle animation
      if (particlesRef.current) {
        const pPos = particlesRef.current.geometry.attributes.position.array;
        for (let i = 0; i < particleCount; i++) {
          pPos[i * 3 + 1] += 0.003;
          pPos[i * 3] += Math.sin(t + i) * 0.001;
          if (pPos[i * 3 + 1] > 6) pPos[i * 3 + 1] = 0;
        }
        particlesRef.current.geometry.attributes.position.needsUpdate = true;
        particlesRef.current.rotation.y = t * 0.02;
      }

      // Inlet glow effects
      if (inletGlowRef.current) {
        if (currentState === SimulationState.INLET_DETECTED) {
          inletGlowRef.current.material.opacity = 0.5 + Math.sin(t * 8) * 0.25;
          inletGlowRef.current.material.color.setHex(0x10B981);
        } else if (currentState === SimulationState.DRAGGING) {
          inletGlowRef.current.material.opacity = 0.15 + Math.sin(t * 3) * 0.08;
          inletGlowRef.current.material.color.setHex(0x06B6D4);
        } else if (currentState === SimulationState.SCANNING) {
          inletGlowRef.current.material.opacity = 0.4 + Math.sin(t * 12) * 0.2;
          inletGlowRef.current.material.color.setHex(0x06B6D4);
        } else {
          // Subtle idle breathing
          inletGlowRef.current.material.opacity = 0.05 + Math.sin(t * 1.5) * 0.03;
          inletGlowRef.current.material.color.setHex(0x10B981);
        }
      }

      // Inlet ring pulsing
      if (inletRingRef.current) {
        if (currentState === SimulationState.INLET_DETECTED || currentState === SimulationState.SCANNING) {
          inletRingRef.current.material.emissiveIntensity = 0.5 + Math.sin(t * 6) * 0.3;
        } else {
          inletRingRef.current.material.emissiveIntensity = 0.15 + Math.sin(t * 1.5) * 0.1;
        }
      }

      // Camera lens
      if (cameraLensRef.current) {
        if (currentState === SimulationState.SCANNING) {
          cameraLensRef.current.material.emissiveIntensity = 0.5 + (Math.sin(t * 15) + 1) * 1.5;
        } else if (currentState === SimulationState.IDENTIFIED || currentState === SimulationState.REWARD) {
          cameraLensRef.current.material.emissiveIntensity = 1.2;
        } else {
          cameraLensRef.current.material.emissiveIntensity = 0.3 + Math.sin(t * 2) * 0.1;
        }
      }

      // Scan beam
      if (scanBeamRef.current) {
        if (currentState === SimulationState.SCANNING) {
          scanBeamRef.current.material.opacity = 0.7;
          scanBeamRef.current.position.y = inletCenterY - 0.15 + Math.sin(t * 10) * 0.15;
          scanBeamRef.current.scale.x = 1 + Math.sin(t * 5) * 0.2;
        } else {
          scanBeamRef.current.material.opacity = 0;
        }
      }

      // Target position inside the black hole chamber
      const insideHolePos = new THREE.Vector3(0.58, 2.82, 0.42);

      // Waste object animations
      wasteObjects.forEach((wo, idx) => {
        const isActive = selectedWasteRef.current && wo.userData.wasteId === selectedWasteRef.current.id;

        if (isActive) {
          if (currentState === SimulationState.INSERTING) {
            // Smoothly pull waste item INSIDE the black hole opening (Z axis entry)
            wo.position.lerp(insideHolePos, 0.14);
            wo.scale.lerp(new THREE.Vector3(0.35, 0.35, 0.35), 0.12);
            wo.rotation.x = THREE.MathUtils.lerp(wo.rotation.x, Math.PI / 2, 0.12);
            wo.rotation.z += 0.08;
          } else if (currentState === SimulationState.SCANNING || currentState === SimulationState.IDENTIFIED) {
            // Waste is held inside the black hole chamber, rotating under AI laser scan
            wo.position.copy(insideHolePos);
            wo.scale.set(0.35, 0.35, 0.35);
            wo.rotation.x = Math.PI / 2;
            if (currentState === SimulationState.SCANNING) {
              wo.rotation.y += 0.05;
            }
          } else if (currentState === SimulationState.REWARD) {
            // Gently float inside hole while reward animation plays
            wo.position.copy(insideHolePos);
            wo.scale.set(0.32, 0.32, 0.32);
            wo.rotation.y += 0.03;
          } else if (currentState === SimulationState.DISPOSED) {
            // Pull waste deep INTO the bin interior compartment and shrink out of view
            wo.position.z = THREE.MathUtils.lerp(wo.position.z, 0.0, 0.1);
            wo.position.y = THREE.MathUtils.lerp(wo.position.y, 1.2, 0.1);
            wo.scale.multiplyScalar(0.90);
            wo.rotation.z += 0.05;
          } else if (currentState === SimulationState.COMPLETE || currentState === SimulationState.IDLE) {
            wo.visible = true;
            wo.position.copy(wo.userData.startPos);
            wo.scale.set(1, 1, 1);
            wo.rotation.set(0, 0, 0);
          }
        } else if (currentState === SimulationState.IDLE) {
          wo.visible = true;
          const offset = wo.userData.startPos.y;
          wo.position.y = offset + Math.sin(t * 1.2 + idx * 1.8) * 0.08;
          wo.rotation.y = t * 0.4 + idx * 2.1;
          wo.scale.set(1, 1, 1);
        }
      });

      // Hide non-active waste during simulation
      if (![SimulationState.IDLE, SimulationState.DRAGGING, SimulationState.INLET_DETECTED].includes(currentState)) {
        wasteObjects.forEach(wo => {
          const isActive = selectedWasteRef.current && wo.userData.wasteId === selectedWasteRef.current.id;
          if (!isActive) wo.visible = false;
        });
      }

      // Update display texture
      updateDisplayTexture(
        currentState,
        selectedWasteRef.current,
        recognitionRef.current,
        totalPointsRef.current
      );

      if (controlsRef.current) controlsRef.current.update();
      renderer.render(scene, camera);
    };
    animate();

    // Resize handler
    const onResize = () => {
      if (!container || !renderer || !camera) return;
      const nw = container.clientWidth;
      const nh = container.clientHeight;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };
    window.addEventListener('resize', onResize, { passive: true });

    // Cleanup
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', onResize);
      cancelAnimationFrame(animId);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('pointerleave', onPointerUp);
      renderer.domElement.removeEventListener('touchstart', onPointerDown);
      renderer.domElement.removeEventListener('touchmove', onPointerMove);
      renderer.domElement.removeEventListener('touchend', onPointerUp);
      if (container && renderer.domElement) {
        container.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, []);

  // Update display when props change
  useEffect(() => {
    updateDisplayTexture(simulationState, selectedWaste, recognitionResult, totalPoints);
  }, [simulationState, selectedWaste, recognitionResult, totalPoints, updateDisplayTexture]);

  // State label mapping
  const getStateLabel = () => {
    switch (simulationState) {
      case SimulationState.IDLE: return { text: 'READY — Grab waste to begin', color: 'text-slate-400' };
      case SimulationState.DRAGGING: return { text: 'DRAGGING → Move to inlet', color: 'text-cyan-400' };
      case SimulationState.INLET_DETECTED: return { text: 'INLET DETECTED — Release to drop', color: 'text-emerald-400 animate-pulse' };
      case SimulationState.INSERTING: return { text: 'INSERTING...', color: 'text-amber-400' };
      case SimulationState.SCANNING: return { text: 'AI SCANNING', color: 'text-cyan-400 animate-pulse' };
      case SimulationState.IDENTIFIED: return { text: 'IDENTIFIED ✓', color: 'text-emerald-400' };
      case SimulationState.REWARD: return { text: 'REWARD EARNED! 🎉', color: 'text-emerald-400 font-black' };
      case SimulationState.DISPOSED: return { text: 'PROCESSING...', color: 'text-blue-400' };
      case SimulationState.COMPLETE: return { text: 'COMPLETE ✓', color: 'text-emerald-400' };
      default: return { text: 'READY', color: 'text-slate-400' };
    }
  };

  const statusInfo = getStateLabel();

  return (
    <div className="relative w-full overflow-hidden rounded-2xl bg-gradient-to-b from-slate-100 via-sky-50 to-white border border-slate-200 shadow-xl transform-gpu">
      {/* 3D Canvas */}
      <div ref={mountRef} style={{ height }} className="w-full cursor-grab active:cursor-grabbing" />

      {/* Bottom status bar */}
      <div className="absolute bottom-0 left-0 right-0 bg-white/90 backdrop-blur-md border-t border-slate-200/80 px-5 py-3 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-3">
          <span className="relative flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
          </span>
          <span className="text-xs font-mono text-slate-600 font-medium">
            AI Camera Active • Smart Sorting Inside
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className={`text-xs font-mono font-bold ${statusInfo.color.replace('text-cyan-400', 'text-blue-600').replace('text-slate-400', 'text-slate-500')}`}>
            {statusInfo.text}
          </span>
        </div>

        <span className="text-xs font-mono text-slate-500 hidden sm:inline font-medium">
          🖱 Drag to orbit • Grab waste to insert
        </span>
      </div>

      {/* Top-left indicator */}
      <div className="absolute top-3 left-3 flex items-center gap-2 bg-white/90 backdrop-blur-md px-3 py-1.5 rounded-full border border-slate-200 shadow-sm text-slate-800">
        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
        <span className="text-[10px] font-mono text-emerald-300 font-bold uppercase tracking-wider">3D SIMULATION • CUSTOM GLB MODEL</span>
      </div>

      {/* Points indicator */}
      {totalPoints > 0 && (
        <div className="absolute top-3 right-3 bg-emerald-500/20 backdrop-blur-sm px-4 py-1.5 rounded-full border border-emerald-500/30">
          <span className="text-sm font-mono font-bold text-emerald-400">{totalPoints} PTS</span>
        </div>
      )}
    </div>
  );
}
