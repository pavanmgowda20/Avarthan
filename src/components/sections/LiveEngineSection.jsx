import React, { useState, useRef, useCallback, useEffect } from 'react';

/**
 * LiveEngineSection — Real-time AI waste detection using the device camera.
 * Uses TensorFlow.js + COCO-SSD model to detect bottles, cups, and cans
 * directly from the camera feed. Runs entirely in the browser.
 */

// Waste classification map: COCO-SSD class → Avarthan category
const WASTE_CLASS_MAP = {
  // ---- PLASTIC ----
  bottle: {
    name: 'Plastic Bottle',
    category: 'Plastic',
    recyclable: true,
    points: 10,
    color: '#06B6D4',
    bgColor: 'rgba(6, 182, 212, 0.18)',
    borderColor: 'rgba(6, 182, 212, 0.9)',
    icon: '🧴'
  },

  // ---- PAPER & CARDBOARD ----
  cup: {
    name: 'Paper Cup / Glass',
    category: 'Paper',
    recyclable: true,
    points: 6,
    color: '#F59E0B',
    bgColor: 'rgba(245, 158, 11, 0.18)',
    borderColor: 'rgba(245, 158, 11, 0.9)',
    icon: '☕'
  },
  book: {
    name: 'Paper / Book Waste',
    category: 'Paper',
    recyclable: true,
    points: 5,
    color: '#F59E0B',
    bgColor: 'rgba(245, 158, 11, 0.18)',
    borderColor: 'rgba(245, 158, 11, 0.9)',
    icon: '📖'
  },
  box: {
    name: 'Cardboard Box / Paper',
    category: 'Paper',
    recyclable: true,
    points: 8,
    color: '#F59E0B',
    bgColor: 'rgba(245, 158, 11, 0.18)',
    borderColor: 'rgba(245, 158, 11, 0.9)',
    icon: '📦'
  },
  paper: {
    name: 'Paper Waste',
    category: 'Paper',
    recyclable: true,
    points: 5,
    color: '#F59E0B',
    bgColor: 'rgba(245, 158, 11, 0.18)',
    borderColor: 'rgba(245, 158, 11, 0.9)',
    icon: '📄'
  },

  // ---- GLASS ----
  wine_glass: {
    name: 'Glass / Wine Glass',
    category: 'Glass',
    recyclable: true,
    points: 10,
    color: '#8B5CF6',
    bgColor: 'rgba(139, 92, 246, 0.18)',
    borderColor: 'rgba(139, 92, 246, 0.9)',
    icon: '🥂'
  },
  vase: {
    name: 'Glass Container / Vase',
    category: 'Glass',
    recyclable: true,
    points: 8,
    color: '#8B5CF6',
    bgColor: 'rgba(139, 92, 246, 0.18)',
    borderColor: 'rgba(139, 92, 246, 0.9)',
    icon: '🏺'
  },
  glass: {
    name: 'Glass Bottle / Cup',
    category: 'Glass',
    recyclable: true,
    points: 10,
    color: '#8B5CF6',
    bgColor: 'rgba(139, 92, 246, 0.18)',
    borderColor: 'rgba(139, 92, 246, 0.9)',
    icon: '🥛'
  },

  // ---- DRY WASTE & CONTAINERS ----
  bowl: {
    name: 'Food Pack / Dry Waste',
    category: 'Dry Waste',
    recyclable: true,
    points: 5,
    color: '#10B981',
    bgColor: 'rgba(16, 185, 129, 0.18)',
    borderColor: 'rgba(16, 185, 129, 0.9)',
    icon: '🥣'
  },
  can: {
    name: 'Aluminum Can / Metal',
    category: 'Dry Waste',
    recyclable: true,
    points: 10,
    color: '#10B981',
    bgColor: 'rgba(16, 185, 129, 0.18)',
    borderColor: 'rgba(16, 185, 129, 0.9)',
    icon: '🥫'
  },
  handbag: {
    name: 'Dry Packaging / Bag',
    category: 'Dry Waste',
    recyclable: true,
    points: 5,
    color: '#10B981',
    bgColor: 'rgba(16, 185, 129, 0.18)',
    borderColor: 'rgba(16, 185, 129, 0.9)',
    icon: '🛍️'
  },
  backpack: {
    name: 'Dry Waste / Material',
    category: 'Dry Waste',
    recyclable: true,
    points: 5,
    color: '#10B981',
    bgColor: 'rgba(16, 185, 129, 0.18)',
    borderColor: 'rgba(16, 185, 129, 0.9)',
    icon: '🎒'
  },
  fork: {
    name: 'Plastic Cutlery / Dry Waste',
    category: 'Dry Waste',
    recyclable: true,
    points: 3,
    color: '#10B981',
    bgColor: 'rgba(16, 185, 129, 0.18)',
    borderColor: 'rgba(16, 185, 129, 0.9)',
    icon: '🍴'
  },
  knife: {
    name: 'Plastic Cutlery / Dry Waste',
    category: 'Dry Waste',
    recyclable: true,
    points: 3,
    color: '#10B981',
    bgColor: 'rgba(16, 185, 129, 0.18)',
    borderColor: 'rgba(16, 185, 129, 0.9)',
    icon: '🍴'
  },
  spoon: {
    name: 'Plastic Cutlery / Dry Waste',
    category: 'Dry Waste',
    recyclable: true,
    points: 3,
    color: '#10B981',
    bgColor: 'rgba(16, 185, 129, 0.18)',
    borderColor: 'rgba(16, 185, 129, 0.9)',
    icon: '🥄'
  },
  toothbrush: {
    name: 'Toothbrush / Plastic Waste',
    category: 'Dry Waste',
    recyclable: true,
    points: 5,
    color: '#10B981',
    bgColor: 'rgba(16, 185, 129, 0.18)',
    borderColor: 'rgba(16, 185, 129, 0.9)',
    icon: '🪥'
  },
  scissors: {
    name: 'Metal / Scissors Waste',
    category: 'Dry Waste',
    recyclable: true,
    points: 5,
    color: '#10B981',
    bgColor: 'rgba(16, 185, 129, 0.18)',
    borderColor: 'rgba(16, 185, 129, 0.9)',
    icon: '✂️'
  },

  // ---- E-WASTE ----
  cell_phone: {
    name: 'Mobile E-Waste',
    category: 'Electronic',
    recyclable: true,
    points: 15,
    color: '#3B82F6',
    bgColor: 'rgba(59, 130, 246, 0.18)',
    borderColor: 'rgba(59, 130, 246, 0.9)',
    icon: '📱'
  },
  remote: {
    name: 'Remote E-Waste',
    category: 'Electronic',
    recyclable: true,
    points: 12,
    color: '#3B82F6',
    bgColor: 'rgba(59, 130, 246, 0.18)',
    borderColor: 'rgba(59, 130, 246, 0.9)',
    icon: '🔋'
  },
  mouse: {
    name: 'Computer Mouse E-Waste',
    category: 'Electronic',
    recyclable: true,
    points: 10,
    color: '#3B82F6',
    bgColor: 'rgba(59, 130, 246, 0.18)',
    borderColor: 'rgba(59, 130, 246, 0.9)',
    icon: '🖱️'
  },
  keyboard: {
    name: 'Keyboard E-Waste',
    category: 'Electronic',
    recyclable: true,
    points: 12,
    color: '#3B82F6',
    bgColor: 'rgba(59, 130, 246, 0.18)',
    borderColor: 'rgba(59, 130, 246, 0.9)',
    icon: '⌨️'
  },
  laptop: {
    name: 'Laptop E-Waste',
    category: 'Electronic',
    recyclable: true,
    points: 20,
    color: '#3B82F6',
    bgColor: 'rgba(59, 130, 246, 0.18)',
    borderColor: 'rgba(59, 130, 246, 0.9)',
    icon: '💻'
  }
};

// Smart dynamic classifier for objects not in exact dictionary
const getWasteInfo = (className) => {
  if (WASTE_CLASS_MAP[className]) return WASTE_CLASS_MAP[className];

  const lower = className.toLowerCase();

  if (lower.includes('paper') || lower.includes('book') || lower.includes('box') || lower.includes('card')) {
    return {
      name: `${className.toUpperCase()} (Paper)`,
      category: 'Paper',
      recyclable: true,
      points: 5,
      color: '#F59E0B',
      bgColor: 'rgba(245, 158, 11, 0.18)',
      borderColor: 'rgba(245, 158, 11, 0.9)',
      icon: '📄'
    };
  }

  if (lower.includes('glass') || lower.includes('vase') || lower.includes('mirror')) {
    return {
      name: `${className.toUpperCase()} (Glass)`,
      category: 'Glass',
      recyclable: true,
      points: 8,
      color: '#8B5CF6',
      bgColor: 'rgba(139, 92, 246, 0.18)',
      borderColor: 'rgba(139, 92, 246, 0.9)',
      icon: '🥂'
    };
  }

  if (lower.includes('bottle') || lower.includes('plastic') || lower.includes('container') || lower.includes('bucket')) {
    return {
      name: `${className.toUpperCase()} (Plastic)`,
      category: 'Plastic',
      recyclable: true,
      points: 10,
      color: '#06B6D4',
      bgColor: 'rgba(6, 182, 212, 0.18)',
      borderColor: 'rgba(6, 182, 212, 0.9)',
      icon: '🧴'
    };
  }

  if (lower.includes('bag') || lower.includes('pack') || lower.includes('can') || lower.includes('tin') || lower.includes('cup') || lower.includes('bowl')) {
    return {
      name: `${className.toUpperCase()} (Dry Waste)`,
      category: 'Dry Waste',
      recyclable: true,
      points: 5,
      color: '#10B981',
      bgColor: 'rgba(16, 185, 129, 0.18)',
      borderColor: 'rgba(16, 185, 129, 0.9)',
      icon: '🗑️'
    };
  }

  return null;
};

export function LiveEngineSection() {
  const [engineState, setEngineState] = useState('idle'); // idle | loading | active | error
  const [modelLoaded, setModelLoaded] = useState(false);
  const [detections, setDetections] = useState([]);
  const [sessionStats, setSessionStats] = useState({ detected: 0, recyclable: 0, points: 0 });
  const [latestAlert, setLatestAlert] = useState(null);
  const [detectionLogs, setDetectionLogs] = useState([]);
  const [errorMsg, setErrorMsg] = useState('');
  const [fps, setFps] = useState(0);

  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const modelRef = useRef(null);
  const streamRef = useRef(null);
  const animFrameRef = useRef(null);
  const fpsCounterRef = useRef({ frames: 0, lastTime: performance.now() });
  const detectionHistoryRef = useRef(new Map()); // Track unique detections for points

  // Trigger real-time detection alert banner + credits update + confetti
  const triggerAlert = useCallback((wasteInfo) => {
    const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    const alertData = {
      id: Date.now(),
      name: wasteInfo.name,
      points: wasteInfo.points,
      icon: wasteInfo.icon,
      category: wasteInfo.category,
      color: wasteInfo.color,
      time: timeStr
    };

    setLatestAlert(alertData);
    setDetectionLogs(prev => [alertData, ...prev.slice(0, 5)]);

    // Trigger celebratory confetti burst
    if (typeof window !== 'undefined' && window.confetti) {
      try {
        window.confetti({
          particleCount: 30,
          spread: 60,
          origin: { y: 0.6 }
        });
      } catch (e) {}
    }

    // Auto dismiss toast banner after 3.5 seconds
    setTimeout(() => {
      setLatestAlert(curr => (curr && curr.id === alertData.id ? null : curr));
    }, 3500);
  }, []);

  // Load TF.js and COCO-SSD model
  const loadModel = useCallback(async () => {
    try {
      setEngineState('loading');
      setErrorMsg('');

      // Dynamic import to avoid loading on page load
      const tf = await import('@tensorflow/tfjs');
      await tf.ready();

      const cocoSsd = await import('@tensorflow-models/coco-ssd');
      const model = await cocoSsd.load({
        base: 'lite_mobilenet_v2' // Lighter model for faster inference
      });

      modelRef.current = model;
      setModelLoaded(true);
      return model;
    } catch (err) {
      console.error('Model loading failed:', err);
      setErrorMsg('Failed to load AI model. Please check your connection and try again.');
      setEngineState('error');
      return null;
    }
  }, []);

  // Start camera
  const startCamera = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: 'environment', // Prefer rear camera on mobile
          width: { ideal: 640 },
          height: { ideal: 480 }
        },
        audio: false
      });

      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play().catch(() => {});
      }

      return true;
    } catch (err) {
      console.error('Camera access failed:', err);
      if (err.name === 'NotAllowedError') {
        setErrorMsg('Camera permission denied. Please allow camera access and try again.');
      } else if (err.name === 'NotFoundError') {
        setErrorMsg('No camera found. Please connect a camera and try again.');
      } else {
        setErrorMsg(`Camera error: ${err.message}`);
      }
      setEngineState('error');
      return false;
    }
  }, []);

  // Run detection loop
  const runDetection = useCallback(async () => {
    const model = modelRef.current;
    const video = videoRef.current;
    const canvas = canvasRef.current;

    if (!model || !video || !canvas) {
      animFrameRef.current = requestAnimationFrame(runDetection);
      return;
    }

    const ctx = canvas.getContext('2d');
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;

    try {
      // Run COCO-SSD detection
      const predictions = await model.detect(video, 20, 0.4);

      // Clear canvas
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Filter for waste-related objects
      const wasteDetections = [];

      predictions.forEach(pred => {
        const wasteInfo = getWasteInfo(pred.class);
        const [x, y, width, height] = pred.bbox;
        const confidence = pred.score;

        // Draw bounding box for all detections
        if (wasteInfo) {
          // Recognized waste item — bright colored box
          ctx.strokeStyle = wasteInfo.borderColor;
          ctx.lineWidth = 3;
          ctx.setLineDash([]);

          // Glow effect
          ctx.shadowColor = wasteInfo.color;
          ctx.shadowBlur = 12;
          ctx.strokeRect(x, y, width, height);
          ctx.shadowBlur = 0;

          // Fill background
          ctx.fillStyle = wasteInfo.bgColor;
          ctx.fillRect(x, y, width, height);

          // Corner brackets for sci-fi look
          const bracketLen = Math.min(20, width * 0.2, height * 0.2);
          ctx.strokeStyle = wasteInfo.color;
          ctx.lineWidth = 3;
          ctx.setLineDash([]);

          // Top-left
          ctx.beginPath();
          ctx.moveTo(x, y + bracketLen);
          ctx.lineTo(x, y);
          ctx.lineTo(x + bracketLen, y);
          ctx.stroke();
          // Top-right
          ctx.beginPath();
          ctx.moveTo(x + width - bracketLen, y);
          ctx.lineTo(x + width, y);
          ctx.lineTo(x + width, y + bracketLen);
          ctx.stroke();
          // Bottom-left
          ctx.beginPath();
          ctx.moveTo(x, y + height - bracketLen);
          ctx.lineTo(x, y + height);
          ctx.lineTo(x + bracketLen, y + height);
          ctx.stroke();
          // Bottom-right
          ctx.beginPath();
          ctx.moveTo(x + width - bracketLen, y + height);
          ctx.lineTo(x + width, y + height);
          ctx.lineTo(x + width, y + height - bracketLen);
          ctx.stroke();

          // Label background
          const labelText = `${wasteInfo.icon} ${wasteInfo.name} (${(confidence * 100).toFixed(0)}%)`;
          ctx.font = 'bold 14px sans-serif';
          const textWidth = ctx.measureText(labelText).width;
          const labelPadding = 8;

          ctx.fillStyle = wasteInfo.color;
          ctx.fillRect(x, y - 28, textWidth + labelPadding * 2, 26);

          // Label triangle
          ctx.beginPath();
          ctx.moveTo(x + 8, y);
          ctx.lineTo(x + 18, y);
          ctx.lineTo(x + 13, y + 5);
          ctx.closePath();
          ctx.fill();

          // Label text
          ctx.fillStyle = '#FFFFFF';
          ctx.font = 'bold 13px sans-serif';
          ctx.fillText(labelText, x + labelPadding, y - 10);

          // Recyclable badge
          if (wasteInfo.recyclable) {
            const badgeText = '♻ RECYCLABLE';
            ctx.font = 'bold 11px sans-serif';
            const badgeWidth = ctx.measureText(badgeText).width;
            ctx.fillStyle = 'rgba(16, 185, 129, 0.9)';
            ctx.fillRect(x, y + height + 4, badgeWidth + 12, 20);
            ctx.fillStyle = '#FFFFFF';
            ctx.fillText(badgeText, x + 6, y + height + 18);
          }

          // Points display
          if (wasteInfo.points > 0) {
            const pointsText = `+${wasteInfo.points} PTS`;
            ctx.font = 'bold 12px monospace';
            const pWidth = ctx.measureText(pointsText).width;
            ctx.fillStyle = 'rgba(16, 185, 129, 0.9)';
            ctx.fillRect(x + width - pWidth - 12, y + height + 4, pWidth + 12, 20);
            ctx.fillStyle = '#FFFFFF';
            ctx.fillText(pointsText, x + width - pWidth - 6, y + height + 18);
          }

          wasteDetections.push({
            ...wasteInfo,
            confidence,
            bbox: { x, y, width, height },
            class: pred.class
          });

          // Track unique detections for session stats & credits alert
          const detectionKey = `${pred.class}_${Math.round(x / 80)}_${Math.round(y / 80)}`;
          const nowTime = Date.now();
          const lastAlertTime = detectionHistoryRef.current.get(detectionKey) || 0;

          if (nowTime - lastAlertTime > 3000) {
            detectionHistoryRef.current.set(detectionKey, nowTime);
            setSessionStats(prev => ({
              detected: prev.detected + 1,
              recyclable: prev.recyclable + (wasteInfo.recyclable ? 1 : 0),
              points: prev.points + wasteInfo.points
            }));
            triggerAlert(wasteInfo);
          }
        } else {
          // Non-waste object — subtle dashed outline
          ctx.strokeStyle = 'rgba(100, 116, 139, 0.4)';
          ctx.lineWidth = 1;
          ctx.setLineDash([4, 4]);
          ctx.strokeRect(x, y, width, height);
          ctx.setLineDash([]);

          // Small label
          ctx.fillStyle = 'rgba(100, 116, 139, 0.6)';
          ctx.font = '11px sans-serif';
          ctx.fillText(pred.class, x + 4, y - 4);
        }
      });

      setDetections(wasteDetections);

      // FPS counter
      fpsCounterRef.current.frames++;
      const now = performance.now();
      if (now - fpsCounterRef.current.lastTime >= 1000) {
        setFps(fpsCounterRef.current.frames);
        fpsCounterRef.current.frames = 0;
        fpsCounterRef.current.lastTime = now;
      }

    } catch (err) {
      console.error('Detection error:', err);
    }

    animFrameRef.current = requestAnimationFrame(runDetection);
  }, []);

  // Start the engine
  const startEngine = useCallback(async () => {
    setEngineState('loading');

    // Load model if not already loaded
    let model = modelRef.current;
    if (!model) {
      model = await loadModel();
      if (!model) return;
    }

    // Start camera
    const cameraOk = await startCamera();
    if (!cameraOk) return;

    // Transition immediately to active & start detection loop
    setEngineState('active');
    runDetection();
  }, [loadModel, startCamera, runDetection]);

  // Stop the engine
  const stopEngine = useCallback(() => {
    if (animFrameRef.current) {
      cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = null;
    }

    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }

    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }

    setEngineState('idle');
    setDetections([]);
    detectionHistoryRef.current.clear();
  }, []);

  // Reset session
  const resetSession = useCallback(() => {
    setSessionStats({ detected: 0, recyclable: 0, points: 0 });
    detectionHistoryRef.current.clear();
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  return (
    <section id="live-engine" className="py-24 bg-white text-slate-900 relative overflow-hidden">
      
      {/* Background effects */}
      <div className="absolute top-0 left-0 w-full h-full bg-dots-pattern opacity-10 pointer-events-none" />
      <div className="absolute top-1/4 right-1/3 w-[600px] h-[600px] bg-blue-400/6 rounded-full blur-[200px] pointer-events-none" />
      <div className="absolute bottom-1/4 left-1/3 w-[400px] h-[400px] bg-cyan-400/6 rounded-full blur-[160px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-10">

        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-5">
          <span className="inline-flex items-center gap-2 text-xs font-mono tracking-widest text-blue-700 uppercase bg-blue-100/80 px-5 py-2 rounded-full border border-blue-200 font-semibold shadow-sm">
            <span className="w-1.5 h-1.5 rounded-full bg-blue-600 animate-pulse" />
            AI-POWERED DETECTION
          </span>
          <h2 className="text-3xl sm:text-5xl lg:text-6xl font-display font-extrabold tracking-tight text-blue-950 leading-tight">
            LIVE <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-700 via-cyan-600 to-emerald-600">ENGINE</span>
          </h2>
          <p className="text-base sm:text-xl text-slate-700 font-medium italic max-w-xl mx-auto">
            "See Avarthan's AI eyes in action — real-time waste detection."
          </p>
          <p className="text-sm text-slate-600 max-w-2xl mx-auto leading-relaxed font-medium">
            Activate your camera and show a plastic bottle, cup, or can.
            Our TensorFlow.js AI model identifies waste objects instantly — right in your browser.
          </p>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">

          {/* LEFT: Camera Viewport — 8 columns */}
          <div className="lg:col-span-8">
            <div className="relative w-full overflow-hidden rounded-2xl bg-gradient-to-b from-[#0B132B] to-[#0A1628] border border-slate-800/60 shadow-2xl">

              {/* Camera Feed */}
              <div className="relative w-full" style={{ minHeight: '480px' }}>

                {/* Video element (hidden, used as source) */}
                <video
                  ref={videoRef}
                  className="absolute inset-0 w-full h-full object-cover"
                  playsInline
                  muted
                  style={{ display: engineState === 'active' ? 'block' : 'none' }}
                />

                {/* Detection overlay canvas */}
                <canvas
                  ref={canvasRef}
                  className="absolute inset-0 w-full h-full object-cover"
                  style={{ display: engineState === 'active' ? 'block' : 'none', pointerEvents: 'none' }}
                />

                {/* LATEST DETECTION POPUP BANNER */}
                {latestAlert && (
                  <div className="absolute top-6 left-1/2 transform -translate-x-1/2 z-30 animate-bounce transition-all">
                    <div className="flex items-center gap-3 bg-slate-950/95 border-2 border-emerald-400 text-white px-5 py-3 rounded-2xl shadow-[0_0_35px_rgba(16,185,129,0.6)] backdrop-blur-xl">
                      <span className="text-3xl">{latestAlert.icon}</span>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-display font-black text-sm text-emerald-300 tracking-wider uppercase">
                            {latestAlert.name} DETECTED!
                          </span>
                          <span className="bg-emerald-500/20 text-emerald-300 text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full border border-emerald-500/50">
                            {latestAlert.category}
                          </span>
                        </div>
                        <p className="text-xs text-slate-200 font-mono flex items-center gap-1.5 mt-0.5">
                          <span>🎉</span>
                          <span className="text-emerald-400 font-bold text-sm">+{latestAlert.points} CREDITS</span>
                          <span className="text-slate-300 font-normal">ADDED TO YOUR TOTAL!</span>
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Idle State — Start Button */}
                {engineState === 'idle' && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center space-y-8 bg-gradient-to-b from-ocean-900/95 to-slate-950/95 backdrop-blur-sm">
                    {/* Camera icon with scanning animation */}
                    <div className="relative">
                      <div className="w-32 h-32 rounded-full border-2 border-cyan-500/30 flex items-center justify-center relative">
                        <div className="absolute inset-0 rounded-full border-2 border-cyan-400/20 animate-ping" style={{ animationDuration: '3s' }} />
                        <div className="absolute inset-2 rounded-full border border-dashed border-cyan-500/20 animate-spin" style={{ animationDuration: '8s' }} />
                        <svg className="w-14 h-14 text-cyan-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M6.827 6.175A2.31 2.31 0 0 1 5.186 7.23c-.38.054-.757.112-1.134.175C2.999 7.58 2.25 8.507 2.25 9.574V18a2.25 2.25 0 0 0 2.25 2.25h15A2.25 2.25 0 0 0 21.75 18V9.574c0-1.067-.75-1.994-1.802-2.169a47.865 47.865 0 0 0-1.134-.175 2.31 2.31 0 0 1-1.64-1.055l-.822-1.316a2.192 2.192 0 0 0-1.736-1.039 48.774 48.774 0 0 0-5.232 0 2.192 2.192 0 0 0-1.736 1.039l-.821 1.316Z" />
                          <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 12.75a4.5 4.5 0 1 1-9 0 4.5 4.5 0 0 1 9 0ZM18.75 10.5h.008v.008h-.008V10.5Z" />
                        </svg>
                      </div>
                    </div>

                    <div className="text-center space-y-2">
                      <h3 className="text-xl font-display font-bold text-white">Activate Live Detection</h3>
                      <p className="text-sm text-slate-400 max-w-md mx-auto">
                        Click below to start your camera and let our AI identify waste objects in real time
                      </p>
                    </div>

                    <button
                      onClick={startEngine}
                      className="group relative px-8 py-4 rounded-2xl bg-gradient-to-r from-cyan-500 to-emerald-500 text-white font-display font-bold text-lg shadow-lg shadow-cyan-500/25 hover:shadow-cyan-500/40 transition-all duration-300 hover:scale-105 active:scale-95 cursor-pointer"
                    >
                      <span className="flex items-center gap-3">
                        <svg className="w-6 h-6 group-hover:animate-pulse" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="m15.75 10.5 4.72-4.72a.75.75 0 0 1 1.28.53v11.38a.75.75 0 0 1-1.28.53l-4.72-4.72M4.5 18.75h9a2.25 2.25 0 0 0 2.25-2.25v-9a2.25 2.25 0 0 0-2.25-2.25h-9A2.25 2.25 0 0 0 2.25 7.5v9a2.25 2.25 0 0 0 2.25 2.25Z" />
                        </svg>
                        START CAMERA
                      </span>
                      <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-cyan-400 to-emerald-400 opacity-0 group-hover:opacity-20 transition-opacity" />
                    </button>

                    {/* Supported objects */}
                    <div className="flex flex-wrap gap-2 justify-center max-w-md">
                      {['📄 Paper & Cardboard', '🥂 Glass Objects', '🧴 Plastic Bottles', '🗑️ Dry Waste', '📱 E-Waste'].map(item => (
                        <span key={item} className="text-[11px] font-mono text-slate-300 bg-slate-900/80 px-3 py-1 rounded-full border border-slate-700/60 shadow-sm">
                          {item}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Loading State */}
                {engineState === 'loading' && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center space-y-6 bg-gradient-to-b from-ocean-900/98 to-slate-950/98">
                    {/* Loading spinner */}
                    <div className="relative w-24 h-24">
                      <div className="absolute inset-0 rounded-full border-4 border-slate-800" />
                      <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-cyan-400 animate-spin" />
                      <div className="absolute inset-3 rounded-full border-4 border-transparent border-t-emerald-400 animate-spin" style={{ animationDirection: 'reverse', animationDuration: '1.5s' }} />
                      <div className="absolute inset-0 flex items-center justify-center">
                        <span className="text-2xl">🧠</span>
                      </div>
                    </div>
                    <div className="text-center space-y-2">
                      <h3 className="text-lg font-display font-bold text-white">
                        {modelLoaded ? 'Starting Camera...' : 'Loading AI Model...'}
                      </h3>
                      <p className="text-xs text-slate-400 font-mono">
                        {modelLoaded ? 'Requesting camera access' : 'TensorFlow.js + COCO-SSD • MobileNet v2'}
                      </p>
                      {!modelLoaded && (
                        <div className="w-48 h-1.5 bg-slate-800 rounded-full mx-auto mt-3 overflow-hidden">
                          <div className="h-full bg-gradient-to-r from-cyan-400 to-emerald-400 rounded-full animate-pulse" style={{ width: '60%' }} />
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Error State */}
                {engineState === 'error' && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center space-y-6 bg-gradient-to-b from-ocean-900/98 to-slate-950/98">
                    <div className="w-20 h-20 rounded-full bg-rose-500/10 border border-rose-500/30 flex items-center justify-center">
                      <svg className="w-10 h-10 text-rose-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9 3.75h.008v.008H12v-.008Z" />
                      </svg>
                    </div>
                    <div className="text-center space-y-2 max-w-md">
                      <h3 className="text-lg font-display font-bold text-rose-400">Detection Failed</h3>
                      <p className="text-sm text-slate-400">{errorMsg}</p>
                    </div>
                    <button
                      onClick={() => { setEngineState('idle'); setErrorMsg(''); }}
                      className="px-6 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-sm font-mono text-slate-300 border border-slate-700 transition-all cursor-pointer"
                    >
                      TRY AGAIN
                    </button>
                  </div>
                )}

                {/* Active state scanning lines overlay */}
                {engineState === 'active' && (
                  <>
                    {/* Scan line effect */}
                    <div
                      className="absolute left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-cyan-400 to-transparent opacity-40 pointer-events-none animate-laser-sweep"
                    />
                    {/* Corner HUD brackets */}
                    <div className="absolute top-4 left-4 w-8 h-8 border-l-2 border-t-2 border-cyan-400/50 pointer-events-none" />
                    <div className="absolute top-4 right-4 w-8 h-8 border-r-2 border-t-2 border-cyan-400/50 pointer-events-none" />
                    <div className="absolute bottom-14 left-4 w-8 h-8 border-l-2 border-b-2 border-cyan-400/50 pointer-events-none" />
                    <div className="absolute bottom-14 right-4 w-8 h-8 border-r-2 border-b-2 border-cyan-400/50 pointer-events-none" />
                  </>
                )}
              </div>

              {/* Bottom status bar */}
              <div className="bg-gradient-to-r from-slate-950/90 via-ocean-900/90 to-slate-950/90 backdrop-blur-md border-t border-slate-800/40 px-5 py-3 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="relative flex h-2.5 w-2.5">
                    {engineState === 'active' ? (
                      <>
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75" />
                        <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-cyan-500" />
                      </>
                    ) : (
                      <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-slate-600" />
                    )}
                  </span>
                  <span className="text-xs font-mono text-slate-400">
                    {engineState === 'active' ? `Live Detection • ${fps} FPS` : 'Camera Inactive'}
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  {engineState === 'active' && (
                    <>
                      <span className="text-xs font-mono text-cyan-400">
                        {detections.length} object{detections.length !== 1 ? 's' : ''} detected
                      </span>
                      <button
                        onClick={stopEngine}
                        className="px-3 py-1.5 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 text-xs font-mono text-rose-400 border border-rose-500/30 transition-all cursor-pointer"
                      >
                        ■ STOP
                      </button>
                    </>
                  )}
                </div>

                <span className="text-xs font-mono text-slate-500 hidden sm:inline">
                  TensorFlow.js • COCO-SSD
                </span>
              </div>
            </div>
          </div>

          {/* RIGHT: Stats & Info Panel — 4 columns */}
          <div className="lg:col-span-4 space-y-4">

            {/* Live Detections */}
            <div className="p-5 rounded-2xl bg-gradient-to-br from-ocean-900/90 to-ocean-900/60 border border-slate-800/80 backdrop-blur-xl space-y-4 shadow-lg">
              <div className="flex items-center justify-between">
                <h3 className="font-display font-bold text-sm text-white uppercase tracking-wide flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                  Live Detections
                </h3>
                <span className="text-[10px] font-mono text-slate-500">{engineState === 'active' ? 'SCANNING' : 'STANDBY'}</span>
              </div>

              {detections.length > 0 ? (
                <div className="space-y-2">
                  {detections.map((det, i) => (
                    <div
                      key={`${det.class}-${i}`}
                      className="flex items-center justify-between p-3 rounded-xl border transition-all duration-300"
                      style={{
                        backgroundColor: det.bgColor,
                        borderColor: det.borderColor
                      }}
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="text-xl">{det.icon}</span>
                        <div>
                          <span className="block text-xs font-semibold text-white">{det.name}</span>
                          <span className="block text-[10px] font-mono" style={{ color: det.color }}>
                            {det.category} • {(det.confidence * 100).toFixed(0)}%
                          </span>
                        </div>
                      </div>
                      <div className="text-right">
                        {det.recyclable ? (
                          <span className="text-xs font-mono font-bold text-emerald-400">+{det.points}</span>
                        ) : (
                          <span className="text-xs font-mono text-rose-400">N/A</span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-6 space-y-2">
                  <span className="text-3xl">📷</span>
                  <p className="text-xs text-slate-500 font-mono">
                    {engineState === 'active' ? 'Point camera at waste items...' : 'Start camera to begin detection'}
                  </p>
                </div>
              )}
            </div>

            {/* Session Stats */}
            <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-md space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-display font-bold text-sm text-blue-950 uppercase tracking-wide flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  Session Stats
                </h3>
                <button
                  onClick={resetSession}
                  className="text-[10px] font-mono text-slate-500 hover:text-slate-700 font-semibold cursor-pointer transition-colors"
                >
                  RESET
                </button>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="text-center p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="block text-2xl font-extrabold font-mono text-blue-600">{sessionStats.detected}</span>
                  <span className="block text-[9px] font-mono text-slate-500 uppercase tracking-wider font-semibold mt-1">Detected</span>
                </div>
                <div className="text-center p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="block text-2xl font-extrabold font-mono text-emerald-600">{sessionStats.recyclable}</span>
                  <span className="block text-[9px] font-mono text-slate-500 uppercase tracking-wider font-semibold mt-1">Recyclable</span>
                </div>
                <div className="text-center p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="block text-2xl font-extrabold font-mono text-amber-600">{sessionStats.points}</span>
                  <span className="block text-[9px] font-mono text-slate-500 uppercase tracking-wider font-semibold mt-1">Points</span>
                </div>
              </div>
            </div>

            {/* Recent Credit Earnings Activity */}
            {detectionLogs.length > 0 && (
              <div className="p-4 rounded-2xl bg-white border border-emerald-300 space-y-2.5 shadow-md">
                <h4 className="text-[11px] font-mono font-semibold text-emerald-700 uppercase tracking-widest flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
                    Live Credit Log
                  </span>
                  <span className="text-[10px] text-slate-500 font-normal">REAL-TIME</span>
                </h4>
                <div className="space-y-1.5">
                  {detectionLogs.map(log => (
                    <div key={log.id} className="flex items-center justify-between text-xs font-mono bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                      <div className="flex items-center gap-2">
                        <span className="text-base">{log.icon}</span>
                        <div>
                          <span className="text-slate-900 font-bold block">{log.name}</span>
                          <span className="text-[9px] text-slate-500">{log.category} • {log.time}</span>
                        </div>
                      </div>
                      <span className="text-emerald-600 font-bold text-sm bg-emerald-50 px-2 py-1 rounded-lg border border-emerald-300">
                        +{log.points} PTS
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* How It Works */}
            <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-md space-y-3">
              <h4 className="text-[11px] font-mono font-semibold text-slate-700 uppercase tracking-widest flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-600" />
                How It Works
              </h4>
              <div className="space-y-2.5 text-xs text-slate-600 font-medium">
                {[
                  'Click "Start Camera" to activate your webcam',
                  'Point the camera at a plastic bottle, cup, or can',
                  'AI identifies the object type and material',
                  'Recyclable items earn reward points instantly'
                ].map((step, i) => (
                  <p key={i} className="flex gap-2 items-start group">
                    <span className="text-blue-600 font-bold mt-0.5 font-mono w-4 text-right flex-shrink-0">{i + 1}.</span>
                    <span className="group-hover:text-blue-900 transition-colors">{step}</span>
                  </p>
                ))}
              </div>
            </div>

            {/* AI Model Info */}
            <div className="p-4 rounded-2xl bg-ocean-900/40 border border-slate-800/40 space-y-2">
              <h4 className="text-[10px] font-mono font-semibold text-slate-500 uppercase tracking-widest">Engine Details</h4>
              <div className="grid grid-cols-2 gap-2 text-[10px] font-mono">
                <div className="flex justify-between text-slate-500">
                  <span>Model</span>
                  <span className="text-slate-400">COCO-SSD</span>
                </div>
                <div className="flex justify-between text-slate-500">
                  <span>Backend</span>
                  <span className="text-slate-400">TF.js</span>
                </div>
                <div className="flex justify-between text-slate-500">
                  <span>Network</span>
                  <span className="text-slate-400">MobileNet v2</span>
                </div>
                <div className="flex justify-between text-slate-500">
                  <span>Classes</span>
                  <span className="text-slate-400">80 objects</span>
                </div>
              </div>
              <p className="text-[9px] text-slate-600 leading-relaxed mt-1">
                All processing runs locally in your browser. No images are sent to any server.
                Privacy-first AI detection powered by Google's TensorFlow.js.
              </p>
            </div>

          </div>
        </div>

      </div>
    </section>
  );
}
