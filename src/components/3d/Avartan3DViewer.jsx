import React, { useEffect, useRef, useCallback } from 'react';
import { SimulationState } from '../../constants/simulation';

/**
 * Avartan3DViewer — Full interactive 3D simulation matching the reference image.
 * 
 * White rectangular body, dark base, green-trimmed inlet, internal AI camera,
 * dynamic LCD display texture, draggable 3D waste objects with raycasting.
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
  const cameraLensRef = useRef(null);
  const scanBeamRef = useRef(null);
  const wasteObjectsRef = useRef([]);
  const activeWasteRef = useRef(null);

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
  // DISPLAY TEXTURE RENDERER
  // ============================================================
  const updateDisplayTexture = useCallback((state, waste, result, points) => {
    const canvas = screenCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;
    const W = canvas.width;
    const H = canvas.height;

    // Dark background
    ctx.fillStyle = '#0A1628';
    ctx.fillRect(0, 0, W, H);

    // Border
    ctx.strokeStyle = '#1E3A5F';
    ctx.lineWidth = 3;
    ctx.strokeRect(4, 4, W - 8, H - 8);

    const drawCentered = (text, y, font, color) => {
      ctx.fillStyle = color;
      ctx.font = font;
      ctx.textAlign = 'center';
      ctx.fillText(text, W / 2, y);
    };

    // State-specific content
    switch (state) {
      case SimulationState.IDLE:
      case SimulationState.DRAGGING:
        // Icon placeholder
        ctx.fillStyle = '#06B6D4';
        ctx.fillRect(W / 2 - 20, 30, 40, 50);
        ctx.fillStyle = '#0A1628';
        ctx.fillRect(W / 2 - 14, 36, 28, 38);
        // Text
        drawCentered('PLACE WASTE', 130, 'bold 28px sans-serif', '#FFFFFF');
        drawCentered('Insert recyclable item', 165, '16px sans-serif', '#94A3B8');
        // Bottom status
        ctx.fillStyle = '#0F2A4A';
        ctx.fillRect(20, H - 55, W - 40, 35);
        drawCentered(`TOTAL: ${points} PTS`, H - 32, 'bold 16px monospace', '#10B981');
        break;

      case SimulationState.INLET_DETECTED:
        drawCentered('DROP WASTE', 100, 'bold 32px sans-serif', '#10B981');
        drawCentered('Release to insert', 140, '16px sans-serif', '#34D399');
        // Animated arrow indicator
        ctx.fillStyle = '#10B981';
        ctx.beginPath();
        ctx.moveTo(W / 2, 165);
        ctx.lineTo(W / 2 - 15, 150);
        ctx.lineTo(W / 2 + 15, 150);
        ctx.closePath();
        ctx.fill();
        break;

      case SimulationState.INSERTING:
        drawCentered('DETECTING...', 120, 'bold 26px sans-serif', '#F59E0B');
        drawCentered('Object entering inlet', 155, '14px sans-serif', '#FCD34D');
        break;

      case SimulationState.SCANNING:
        // Scanning icon
        ctx.strokeStyle = '#06B6D4';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(W / 2, 55, 22, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = '#06B6D4';
        ctx.beginPath();
        ctx.arc(W / 2, 55, 8, 0, Math.PI * 2);
        ctx.fill();

        drawCentered('SCANNING...', 115, 'bold 30px sans-serif', '#06B6D4');
        drawCentered('Identifying material', 148, '15px sans-serif', '#38BDF8');

        // Progress bar
        const progress = (Date.now() % 1500) / 1500;
        ctx.fillStyle = '#1E3A5F';
        ctx.fillRect(40, 170, W - 80, 12);
        ctx.fillStyle = '#06B6D4';
        ctx.fillRect(40, 170, (W - 80) * progress, 12);
        break;

      case SimulationState.IDENTIFIED: {
        const wName = waste ? waste.name.toUpperCase() : 'UNKNOWN';
        const isRecyclable = waste ? waste.recyclable : false;

        // Check icon
        ctx.fillStyle = '#10B981';
        ctx.beginPath();
        ctx.arc(W / 2, 45, 18, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(W / 2 - 8, 45);
        ctx.lineTo(W / 2 - 2, 52);
        ctx.lineTo(W / 2 + 10, 38);
        ctx.stroke();

        drawCentered('WASTE IDENTIFIED', 90, 'bold 20px sans-serif', '#10B981');
        drawCentered(wName, 125, 'bold 26px sans-serif', '#FFFFFF');
        drawCentered(isRecyclable ? 'RECYCLABLE' : 'NON-RECYCLABLE', 158,
          'bold 18px sans-serif', isRecyclable ? '#34D399' : '#F43F5E');
        break;
      }

      case SimulationState.REWARD: {
        const pts = waste ? waste.rewardPoints : 0;
        // Star icon
        ctx.fillStyle = '#F59E0B';
        ctx.font = '40px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('⭐', W / 2, 60);

        drawCentered('REWARD:', 100, 'bold 22px sans-serif', '#F8FAFC');
        drawCentered(`+${pts} POINTS`, 145, 'bold 38px sans-serif', '#10B981');

        ctx.fillStyle = '#0F2A4A';
        ctx.fillRect(20, H - 55, W - 40, 35);
        drawCentered(`TOTAL: ${points} PTS`, H - 32, 'bold 16px monospace', '#10B981');
        break;
      }

      case SimulationState.DISPOSED:
        drawCentered('WASTE ACCEPTED', 110, 'bold 24px sans-serif', '#38BDF8');
        drawCentered('Processing complete', 145, '15px sans-serif', '#94A3B8');
        break;

      case SimulationState.COMPLETE: {
        const pts2 = waste ? waste.rewardPoints : 0;
        ctx.fillStyle = '#10B981';
        ctx.font = '36px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('🌊', W / 2, 55);

        drawCentered('THANK YOU!', 100, 'bold 30px sans-serif', '#FFFFFF');
        drawCentered(`+${pts2} POINTS ADDED`, 135, 'bold 18px sans-serif', '#10B981');
        drawCentered('FOR KEEPING OUR', 170, '13px sans-serif', '#94A3B8');
        drawCentered('BEACHES CLEAN', 188, '13px sans-serif', '#94A3B8');
        break;
      }

      default:
        drawCentered('AVARTAN', 120, 'bold 28px sans-serif', '#FFFFFF');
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
    sceneRef.current = scene;

    // Camera — 3/4 front view
    const camera = new THREE.PerspectiveCamera(40, w / h, 0.1, 100);
    camera.position.set(3.5, 3.5, 6);
    camera.lookAt(0, 1.8, 0);
    cameraRef.current = camera;

    // Renderer — optimized
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance'
    });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // Orbit Controls
    if (THREE.OrbitControls) {
      const controls = new THREE.OrbitControls(camera, renderer.domElement);
      controls.enableDamping = true;
      controls.dampingFactor = 0.08;
      controls.maxPolarAngle = Math.PI / 2 + 0.15;
      controls.minPolarAngle = 0.3;
      controls.minDistance = 4;
      controls.maxDistance = 10;
      controls.enablePan = false;
      controls.target.set(0, 1.8, 0);
      controlsRef.current = controls;
    }

    // Raycaster & mouse for drag
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();
    raycasterRef.current = raycaster;
    mouseRef.current = mouse;

    // Drag plane (invisible horizontal plane for drag tracking)
    const dragPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
    dragPlaneRef.current = dragPlane;

    // ==========================================
    // LIGHTING — Soft studio
    // ==========================================
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.3);
    keyLight.position.set(4, 8, 5);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 20;
    keyLight.shadow.camera.left = -5;
    keyLight.shadow.camera.right = 5;
    keyLight.shadow.camera.top = 5;
    keyLight.shadow.camera.bottom = -5;
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xE0F2FE, 0.5);
    fillLight.position.set(-3, 4, 3);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0x06B6D4, 0.3);
    rimLight.position.set(0, 3, -4);
    scene.add(rimLight);

    // Ground plane (subtle)
    const groundGeo = new THREE.PlaneGeometry(20, 20);
    const groundMat = new THREE.MeshStandardMaterial({ color: 0x0A1628, roughness: 0.9 });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.01;
    ground.receiveShadow = true;
    scene.add(ground);

    // ==========================================
    // BUILD AVARTAN BIN — Matching reference image
    // Rectangular white body, dark base, green inlet trim
    // ==========================================
    const binGroup = new THREE.Group();
    binGroupRef.current = binGroup;

    // Materials
    const whiteMat = new THREE.MeshStandardMaterial({
      color: 0xF0EDE8,
      roughness: 0.35,
      metalness: 0.05
    });
    const darkMat = new THREE.MeshStandardMaterial({
      color: 0x1A1A2E,
      roughness: 0.6,
      metalness: 0.1
    });
    const greenAccent = new THREE.MeshStandardMaterial({
      color: 0x10B981,
      emissive: 0x10B981,
      emissiveIntensity: 0.3,
      roughness: 0.3
    });

    // 1. BASE PEDESTAL — Dark, wider than body
    const baseGeo = new THREE.BoxGeometry(2.0, 0.3, 1.6);
    const baseMesh = new THREE.Mesh(baseGeo, darkMat);
    baseMesh.position.set(0, 0.15, 0);
    baseMesh.castShadow = true;
    baseMesh.receiveShadow = true;
    binGroup.add(baseMesh);

    // Base top inset
    const baseTopGeo = new THREE.BoxGeometry(1.85, 0.08, 1.45);
    const baseTopMesh = new THREE.Mesh(baseTopGeo, new THREE.MeshStandardMaterial({ color: 0x222240, roughness: 0.5 }));
    baseTopMesh.position.set(0, 0.34, 0);
    binGroup.add(baseTopMesh);

    // 2. MAIN BODY — White rectangular, tall
    const bodyGeo = new THREE.BoxGeometry(1.7, 3.2, 1.3);
    const bodyMesh = new THREE.Mesh(bodyGeo, whiteMat);
    bodyMesh.position.set(0, 1.98, 0);
    bodyMesh.castShadow = true;
    binGroup.add(bodyMesh);

    // 3. TOP PANEL — Dark solar panel
    const topGeo = new THREE.BoxGeometry(1.75, 0.12, 1.35);
    const topMesh = new THREE.Mesh(topGeo, darkMat);
    topMesh.position.set(0, 3.64, 0);
    binGroup.add(topMesh);

    // Green LED indicator on top
    const ledGeo = new THREE.SphereGeometry(0.04, 12, 12);
    const ledMat = new THREE.MeshStandardMaterial({
      color: 0x10B981,
      emissive: 0x10B981,
      emissiveIntensity: 1.5
    });
    const ledMesh = new THREE.Mesh(ledGeo, ledMat);
    ledMesh.position.set(0, 3.72, 0.3);
    binGroup.add(ledMesh);

    // 4. "AVARTAN" TEXT STRIP — Dark band at top of front face
    const textBandGeo = new THREE.BoxGeometry(1.72, 0.25, 0.02);
    const textBandMat = new THREE.MeshStandardMaterial({ color: 0x1E293B, roughness: 0.3 });
    const textBandMesh = new THREE.Mesh(textBandGeo, textBandMat);
    textBandMesh.position.set(0, 3.42, 0.66);
    binGroup.add(textBandMesh);

    // AVARTAN label texture
    const labelCanvas = document.createElement('canvas');
    labelCanvas.width = 512;
    labelCanvas.height = 80;
    const lctx = labelCanvas.getContext('2d');
    lctx.fillStyle = '#1E293B';
    lctx.fillRect(0, 0, 512, 80);
    lctx.fillStyle = '#FFFFFF';
    lctx.font = 'bold 36px sans-serif';
    lctx.textAlign = 'center';
    lctx.fillText('AVARTAN', 256, 35);
    lctx.fillStyle = '#94A3B8';
    lctx.font = '14px sans-serif';
    lctx.fillText('AI POWERED SMART WASTE BIN', 256, 62);
    const labelTexture = new THREE.CanvasTexture(labelCanvas);
    const labelPlaneGeo = new THREE.PlaneGeometry(1.68, 0.22);
    const labelPlaneMat = new THREE.MeshBasicMaterial({ map: labelTexture });
    const labelPlane = new THREE.Mesh(labelPlaneGeo, labelPlaneMat);
    labelPlane.position.set(0, 3.42, 0.672);
    binGroup.add(labelPlane);

    // 5. DIGITAL DISPLAY SCREEN — Dynamic canvas texture
    const displayCanvas = document.createElement('canvas');
    displayCanvas.width = 400;
    displayCanvas.height = 280;
    screenCanvasRef.current = displayCanvas;

    const displayTexture = new THREE.CanvasTexture(displayCanvas);
    const displayMat = new THREE.MeshBasicMaterial({ map: displayTexture });
    screenMaterialRef.current = displayMat;

    // Display screen frame (dark bezel)
    const screenFrameGeo = new THREE.BoxGeometry(1.2, 0.95, 0.06);
    const screenFrameMat = new THREE.MeshStandardMaterial({ color: 0x0F172A, roughness: 0.1 });
    const screenFrame = new THREE.Mesh(screenFrameGeo, screenFrameMat);
    screenFrame.position.set(0, 2.75, 0.63);
    binGroup.add(screenFrame);

    // Display screen surface
    const screenGeo = new THREE.PlaneGeometry(1.12, 0.85);
    const screenMesh = new THREE.Mesh(screenGeo, displayMat);
    screenMesh.position.set(0, 2.75, 0.665);
    binGroup.add(screenMesh);

    // 6. WASTE INLET — Opening in the front face
    // Dark cavity
    const inletCavityGeo = new THREE.BoxGeometry(1.05, 0.7, 0.45);
    const inletCavityMat = new THREE.MeshStandardMaterial({ color: 0x050A15, roughness: 0.9 });
    const inletCavity = new THREE.Mesh(inletCavityGeo, inletCavityMat);
    inletCavity.position.set(0, 1.65, 0.45);
    binGroup.add(inletCavity);

    // Inlet drop zone (invisible mesh for raycasting)
    const inletDropGeo = new THREE.BoxGeometry(1.1, 0.75, 0.5);
    const inletDropMat = new THREE.MeshBasicMaterial({ visible: false });
    const inletDropMesh = new THREE.Mesh(inletDropGeo, inletDropMat);
    inletDropMesh.position.set(0, 1.65, 0.55);
    inletDropMesh.userData.isInlet = true;
    binGroup.add(inletDropMesh);
    inletPositionRef.current = new THREE.Vector3(0, 1.65, 0.55);

    // Green LED trim around the inlet
    const trimMat = greenAccent.clone();
    // Top trim
    const trimTopGeo = new THREE.BoxGeometry(1.12, 0.04, 0.06);
    const trimTop = new THREE.Mesh(trimTopGeo, trimMat);
    trimTop.position.set(0, 2.03, 0.65);
    binGroup.add(trimTop);
    // Bottom trim
    const trimBottom = new THREE.Mesh(trimTopGeo, trimMat);
    trimBottom.position.set(0, 1.27, 0.65);
    binGroup.add(trimBottom);
    // Left trim
    const trimSideGeo = new THREE.BoxGeometry(0.04, 0.8, 0.06);
    const trimLeft = new THREE.Mesh(trimSideGeo, trimMat);
    trimLeft.position.set(-0.56, 1.65, 0.65);
    binGroup.add(trimLeft);
    // Right trim
    const trimRight = new THREE.Mesh(trimSideGeo, trimMat);
    trimRight.position.set(0.56, 1.65, 0.65);
    binGroup.add(trimRight);

    // Glow ring for inlet (highlight during drag)
    const inletGlowMat = new THREE.MeshBasicMaterial({
      color: 0x10B981,
      transparent: true,
      opacity: 0.0
    });
    const inletGlow = new THREE.Mesh(
      new THREE.BoxGeometry(1.22, 0.85, 0.02),
      inletGlowMat
    );
    inletGlow.position.set(0, 1.65, 0.68);
    inletGlowRef.current = inletGlow;
    binGroup.add(inletGlow);

    // 7. AI CAMERA — INSIDE the inlet, facing downward into waste
    const cameraGroup = new THREE.Group();
    cameraGroup.position.set(0, 1.98, 0.45); // Top of inlet, inside

    // Camera housing
    const camBodyGeo = new THREE.CylinderGeometry(0.06, 0.06, 0.1, 12);
    const camBodyMat = new THREE.MeshStandardMaterial({ color: 0x1E293B, metalness: 0.7, roughness: 0.2 });
    const camBody = new THREE.Mesh(camBodyGeo, camBodyMat);
    camBody.rotation.x = Math.PI / 2.5;
    cameraGroup.add(camBody);

    // Camera lens
    const lensGeo = new THREE.SphereGeometry(0.04, 12, 12);
    const lensMat = new THREE.MeshStandardMaterial({
      color: 0x06B6D4,
      emissive: 0x06B6D4,
      emissiveIntensity: 0.4,
      metalness: 0.8,
      roughness: 0.1
    });
    const lensMesh = new THREE.Mesh(lensGeo, lensMat);
    lensMesh.position.set(0, -0.04, 0.06);
    cameraLensRef.current = lensMesh;
    cameraGroup.add(lensMesh);

    // Two small LED lights flanking camera (matching reference image)
    [-0.12, 0.12].forEach(x => {
      const irLedGeo = new THREE.SphereGeometry(0.02, 8, 8);
      const irLedMat = new THREE.MeshStandardMaterial({
        color: 0xFFFFFF,
        emissive: 0xFFFFFF,
        emissiveIntensity: 0.6
      });
      const irLed = new THREE.Mesh(irLedGeo, irLedMat);
      irLed.position.set(x, -0.02, 0.05);
      cameraGroup.add(irLed);
    });

    binGroup.add(cameraGroup);

    // Scanning beam (animated during SCANNING state)
    const scanBeamGeo = new THREE.PlaneGeometry(0.8, 0.02);
    const scanBeamMat = new THREE.MeshBasicMaterial({
      color: 0x06B6D4,
      transparent: true,
      opacity: 0.0,
      side: THREE.DoubleSide
    });
    const scanBeam = new THREE.Mesh(scanBeamGeo, scanBeamMat);
    scanBeam.position.set(0, 1.65, 0.5);
    scanBeamRef.current = scanBeam;
    binGroup.add(scanBeam);

    // 8. "AI CAMERA IDENTIFIES WASTE" label below inlet
    const aiLabelCanvas = document.createElement('canvas');
    aiLabelCanvas.width = 300;
    aiLabelCanvas.height = 40;
    const alctx = aiLabelCanvas.getContext('2d');
    alctx.fillStyle = '#F0EDE8';
    alctx.fillRect(0, 0, 300, 40);
    alctx.fillStyle = '#0F2A4A';
    alctx.font = 'bold 14px sans-serif';
    alctx.textAlign = 'center';
    alctx.fillText('AI CAMERA IDENTIFIES WASTE', 150, 25);
    const aiLabelTex = new THREE.CanvasTexture(aiLabelCanvas);
    const aiLabelGeo = new THREE.PlaneGeometry(0.85, 0.12);
    const aiLabelMat = new THREE.MeshBasicMaterial({ map: aiLabelTex });
    const aiLabelMesh = new THREE.Mesh(aiLabelGeo, aiLabelMat);
    aiLabelMesh.position.set(0, 1.18, 0.66);
    binGroup.add(aiLabelMesh);

    // 9. CATEGORY INDICATORS at the bottom front
    const catCanvas = document.createElement('canvas');
    catCanvas.width = 480;
    catCanvas.height = 60;
    const cctx = catCanvas.getContext('2d');
    cctx.fillStyle = '#F0EDE8';
    cctx.fillRect(0, 0, 480, 60);
    const categories = [
      { label: 'PLASTIC', color: '#10B981', icon: '🧴' },
      { label: 'ALUMINUM', color: '#06B6D4', icon: '🥫' },
      { label: 'PAPER', color: '#F59E0B', icon: '☕' },
      { label: 'OTHERS', color: '#64748B', icon: '🗑️' }
    ];
    categories.forEach((cat, i) => {
      const x = 60 + i * 100;
      cctx.fillStyle = cat.color;
      cctx.fillRect(x - 12, 4, 24, 24);
      cctx.fillStyle = '#1E293B';
      cctx.font = 'bold 11px sans-serif';
      cctx.textAlign = 'center';
      cctx.fillText(cat.label, x, 50);
    });
    const catTex = new THREE.CanvasTexture(catCanvas);
    const catGeo = new THREE.PlaneGeometry(1.3, 0.16);
    const catMat = new THREE.MeshBasicMaterial({ map: catTex });
    const catMesh = new THREE.Mesh(catGeo, catMat);
    catMesh.position.set(0, 0.48, 0.66);
    binGroup.add(catMesh);

    // 10. RIGHT SIDE — Swirl logo + ventilation dots
    const sideCanvas = document.createElement('canvas');
    sideCanvas.width = 256;
    sideCanvas.height = 512;
    const sctx = sideCanvas.getContext('2d');
    sctx.fillStyle = '#F0EDE8';
    sctx.fillRect(0, 0, 256, 512);
    // Swirl/wave logo
    sctx.strokeStyle = '#059669';
    sctx.lineWidth = 4;
    sctx.beginPath();
    sctx.arc(128, 160, 50, 0, Math.PI * 1.7);
    sctx.stroke();
    sctx.strokeStyle = '#06B6D4';
    sctx.beginPath();
    sctx.arc(128, 160, 35, 0.3, Math.PI * 1.5);
    sctx.stroke();
    // Ventilation dots
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 6; c++) {
        sctx.fillStyle = '#CBD5E1';
        sctx.beginPath();
        sctx.arc(80 + c * 22, 280 + r * 22, 4, 0, Math.PI * 2);
        sctx.fill();
      }
    }
    const sideTex = new THREE.CanvasTexture(sideCanvas);
    const sideGeo = new THREE.PlaneGeometry(1.3, 3.2);
    const sideMat = new THREE.MeshBasicMaterial({ map: sideTex });
    const sideMesh = new THREE.Mesh(sideGeo, sideMat);
    sideMesh.position.set(0.852, 1.98, 0);
    sideMesh.rotation.y = Math.PI / 2;
    binGroup.add(sideMesh);

    // 11. BOTTOM WAVE PATTERN on front
    const waveMat = new THREE.MeshStandardMaterial({ color: 0xCBD5E1, roughness: 0.5 });
    for (let i = 0; i < 3; i++) {
      const waveGeo = new THREE.BoxGeometry(1.6, 0.015, 0.02);
      const waveMesh = new THREE.Mesh(waveGeo, waveMat);
      waveMesh.position.set(0, 0.65 + i * 0.08, 0.66);
      binGroup.add(waveMesh);
    }

    scene.add(binGroup);

    // ==========================================
    // 3D WASTE OBJECTS (draggable)
    // ==========================================
    const wasteObjects = [];
    const wasteStartPositions = [
      new THREE.Vector3(-2.8, 1.0, 2.5),
      new THREE.Vector3(-2.8, 1.0, 1.0),
      new THREE.Vector3(-2.8, 1.0, -0.5),
      new THREE.Vector3(-2.8, 1.0, -2.0)
    ];

    const createBottle = () => {
      const group = new THREE.Group();
      // Body
      const bGeo = new THREE.CylinderGeometry(0.1, 0.12, 0.4, 12);
      const bMat = new THREE.MeshStandardMaterial({ color: 0x06B6D4, transparent: true, opacity: 0.85, roughness: 0.1 });
      const bMesh = new THREE.Mesh(bGeo, bMat);
      group.add(bMesh);
      // Cap
      const cGeo = new THREE.CylinderGeometry(0.05, 0.05, 0.08, 8);
      const cMat = new THREE.MeshStandardMaterial({ color: 0x0284C7 });
      const cap = new THREE.Mesh(cGeo, cMat);
      cap.position.y = 0.24;
      group.add(cap);
      // Neck
      const nGeo = new THREE.CylinderGeometry(0.05, 0.08, 0.08, 8);
      const nMat = new THREE.MeshStandardMaterial({ color: 0x06B6D4, transparent: true, opacity: 0.85 });
      const neck = new THREE.Mesh(nGeo, nMat);
      neck.position.y = 0.18;
      group.add(neck);
      return group;
    };

    const createCan = () => {
      const group = new THREE.Group();
      const cGeo = new THREE.CylinderGeometry(0.09, 0.09, 0.32, 16);
      const cMat = new THREE.MeshStandardMaterial({ color: 0xDC2626, metalness: 0.7, roughness: 0.2 });
      const can = new THREE.Mesh(cGeo, cMat);
      group.add(can);
      // Top rim
      const rGeo = new THREE.TorusGeometry(0.09, 0.012, 8, 16);
      const rMat = new THREE.MeshStandardMaterial({ color: 0xC0C0C0, metalness: 0.9, roughness: 0.1 });
      const rim = new THREE.Mesh(rGeo, rMat);
      rim.position.y = 0.16;
      rim.rotation.x = Math.PI / 2;
      group.add(rim);
      return group;
    };

    const createCup = () => {
      const group = new THREE.Group();
      const cGeo = new THREE.CylinderGeometry(0.1, 0.08, 0.3, 12);
      const cMat = new THREE.MeshStandardMaterial({ color: 0xF5F0E8, roughness: 0.7 });
      const cup = new THREE.Mesh(cGeo, cMat);
      group.add(cup);
      // Brown band
      const bGeo = new THREE.CylinderGeometry(0.101, 0.081, 0.1, 12);
      const bMat = new THREE.MeshStandardMaterial({ color: 0x92400E });
      const band = new THREE.Mesh(bGeo, bMat);
      band.position.y = -0.05;
      group.add(band);
      return group;
    };

    const creators = [createBottle, createCan, createCup];
    const itemData = wasteItems.length >= 3 ? wasteItems.slice(0, 3) : [
      { id: 'plastic-bottle', name: 'Plastic Bottle' },
      { id: 'aluminum-can', name: 'Aluminum Can' },
      { id: 'paper-cup', name: 'Paper Cup' }
    ];

    itemData.forEach((item, i) => {
      const obj3d = (creators[i] || createBottle)();
      obj3d.position.copy(wasteStartPositions[i]);
      obj3d.userData.wasteId = item.id;
      obj3d.userData.wasteData = item;
      obj3d.userData.startPos = wasteStartPositions[i].clone();
      obj3d.userData.isDraggable = true;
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

      // Check intersection with waste objects
      const allMeshes = [];
      wasteObjects.forEach(w => w.traverse(c => { if (c.isMesh) allMeshes.push(c); }));
      const hits = raycaster.intersectObjects(allMeshes);

      if (hits.length > 0) {
        const hit = hits[0].object;
        const parentWaste = hit.userData.parentWaste || hit.parent;
        if (parentWaste && parentWaste.userData.isDraggable) {
          isDraggingRef.current = true;
          activeWasteRef.current = parentWaste;

          // Disable orbit controls during drag
          if (controlsRef.current) controlsRef.current.enabled = false;

          // Find matching waste data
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

      // Project onto a plane at the waste's Z position
      const planeNormal = new THREE.Vector3(0, 0, 1);
      const pointOnPlane = new THREE.Vector3(0, 0, activeWasteRef.current.position.z);
      const plane = new THREE.Plane();
      plane.setFromNormalAndCoplanarPoint(planeNormal, pointOnPlane);

      const intersection = new THREE.Vector3();
      raycaster.ray.intersectPlane(plane, intersection);

      if (intersection) {
        activeWasteRef.current.position.x = intersection.x;
        activeWasteRef.current.position.y = Math.max(0.5, intersection.y);

        // Move z toward bin as it approaches
        const distToInlet = activeWasteRef.current.position.distanceTo(inletPositionRef.current);
        if (distToInlet < 2.5) {
          const t = 1 - (distToInlet / 2.5);
          activeWasteRef.current.position.z = THREE.MathUtils.lerp(
            activeWasteRef.current.userData.startPos.z,
            inletPositionRef.current.z + 0.3,
            t * 0.7
          );
        }

        // Check proximity to inlet
        const dist2d = Math.sqrt(
          Math.pow(activeWasteRef.current.position.x - inletPositionRef.current.x, 2) +
          Math.pow(activeWasteRef.current.position.y - inletPositionRef.current.y, 2)
        );

        if (dist2d < 0.8 && !isNearInletRef.current) {
          isNearInletRef.current = true;
          if (onDetectInlet) onDetectInlet();
        } else if (dist2d >= 0.8 && isNearInletRef.current) {
          isNearInletRef.current = false;
          if (onLeaveInlet) onLeaveInlet();
        }
      }

      e.preventDefault();
    };

    const onPointerUp = (e) => {
      if (!isDraggingRef.current) return;
      isDraggingRef.current = false;

      // Re-enable orbit
      if (controlsRef.current) controlsRef.current.enabled = true;

      if (isNearInletRef.current && activeWasteRef.current) {
        // Dropped into inlet!
        isNearInletRef.current = false;
        if (onDropIntoInlet) onDropIntoInlet();
      } else {
        // Return to start position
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

    // Touch events for mobile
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
        binGroup.rotation.y = Math.sin(t * 0.3) * 0.04;
      }

      // Inlet glow during drag
      if (inletGlowRef.current) {
        if (currentState === SimulationState.INLET_DETECTED) {
          inletGlowRef.current.material.opacity = 0.3 + Math.sin(t * 6) * 0.15;
          inletGlowRef.current.material.color.setHex(0x10B981);
        } else if (currentState === SimulationState.DRAGGING) {
          inletGlowRef.current.material.opacity = 0.1 + Math.sin(t * 3) * 0.05;
          inletGlowRef.current.material.color.setHex(0x06B6D4);
        } else {
          inletGlowRef.current.material.opacity = 0;
        }
      }

      // Camera lens activation during scanning
      if (cameraLensRef.current) {
        if (currentState === SimulationState.SCANNING) {
          const pulse = (Math.sin(t * 12) + 1) / 2;
          cameraLensRef.current.material.emissiveIntensity = 0.5 + pulse * 2.0;
        } else if (currentState === SimulationState.IDENTIFIED || currentState === SimulationState.REWARD) {
          cameraLensRef.current.material.emissiveIntensity = 1.0;
        } else {
          cameraLensRef.current.material.emissiveIntensity = 0.3;
        }
      }

      // Scan beam animation
      if (scanBeamRef.current) {
        if (currentState === SimulationState.SCANNING) {
          scanBeamRef.current.material.opacity = 0.6;
          scanBeamRef.current.position.y = 1.4 + Math.sin(t * 8) * 0.25;
        } else {
          scanBeamRef.current.material.opacity = 0;
        }
      }

      // Animate waste insertion
      wasteObjects.forEach(wo => {
        const isActive = selectedWasteRef.current && wo.userData.wasteId === selectedWasteRef.current.id;

        if (isActive) {
          if (currentState === SimulationState.INSERTING) {
            // Animate smoothly into the inlet
            wo.position.lerp(inletPositionRef.current, 0.08);
            wo.scale.lerp(new THREE.Vector3(0.6, 0.6, 0.6), 0.05);
          } else if (currentState === SimulationState.SCANNING || currentState === SimulationState.IDENTIFIED) {
            wo.position.copy(inletPositionRef.current);
            wo.scale.set(0.5, 0.5, 0.5);
          } else if (currentState === SimulationState.DISPOSED || currentState === SimulationState.REWARD) {
            // Drop inside the bin
            wo.position.y = Math.max(0.3, wo.position.y - 0.02);
            wo.scale.multiplyScalar(0.97);
          } else if (currentState === SimulationState.COMPLETE || currentState === SimulationState.IDLE) {
            // Reset to start
            wo.visible = true;
            wo.position.copy(wo.userData.startPos);
            wo.scale.set(1, 1, 1);
          }
        } else if (currentState === SimulationState.IDLE) {
          // Idle floating animation for waste objects
          wo.visible = true;
          const offset = wo.userData.startPos.y;
          wo.position.y = offset + Math.sin(t * 1.5 + wasteObjects.indexOf(wo)) * 0.06;
          wo.rotation.y = t * 0.5 + wasteObjects.indexOf(wo);
          wo.scale.set(1, 1, 1);
        }
      });

      // Hide non-active waste during simulation
      if (currentState !== SimulationState.IDLE && currentState !== SimulationState.DRAGGING && currentState !== SimulationState.INLET_DETECTED) {
        wasteObjects.forEach(wo => {
          const isActive = selectedWasteRef.current && wo.userData.wasteId === selectedWasteRef.current.id;
          if (!isActive) wo.visible = false;
        });
      }

      // Update display texture periodically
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

    // Resize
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
      case SimulationState.IDLE: return { text: 'READY', color: 'text-slate-400' };
      case SimulationState.DRAGGING: return { text: 'DRAGGING WASTE', color: 'text-cyan-400' };
      case SimulationState.INLET_DETECTED: return { text: 'DROP TO INSERT', color: 'text-emerald-400' };
      case SimulationState.INSERTING: return { text: 'INSERTING...', color: 'text-amber-400' };
      case SimulationState.SCANNING: return { text: 'AI SCANNING', color: 'text-cyan-400 animate-pulse' };
      case SimulationState.IDENTIFIED: return { text: 'IDENTIFIED ✓', color: 'text-emerald-400' };
      case SimulationState.REWARD: return { text: 'REWARD!', color: 'text-emerald-400 font-black' };
      case SimulationState.DISPOSED: return { text: 'ACCEPTED', color: 'text-blue-400' };
      case SimulationState.COMPLETE: return { text: 'COMPLETE', color: 'text-emerald-400' };
      default: return { text: 'READY', color: 'text-slate-400' };
    }
  };

  const statusInfo = getStateLabel();

  return (
    <div className="relative w-full overflow-hidden rounded-2xl bg-gradient-to-b from-[#0B132B] to-[#0A1628] border border-slate-800/60 shadow-2xl transform-gpu">
      {/* 3D Canvas */}
      <div ref={mountRef} style={{ height }} className="w-full cursor-grab active:cursor-grabbing" />

      {/* Bottom status bar */}
      <div className="absolute bottom-0 left-0 right-0 bg-slate-950/80 backdrop-blur-md border-t border-slate-800/60 px-4 py-2.5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
          <span className="text-xs font-mono text-slate-400">
            AI Camera: Inside Inlet
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className={`text-xs font-mono font-bold ${statusInfo.color}`}>
            {statusInfo.text}
          </span>
        </div>

        <span className="text-xs font-mono text-slate-500">
          Drag to orbit • Grab waste to insert
        </span>
      </div>
    </div>
  );
}
