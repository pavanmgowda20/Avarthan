import { useState, useCallback, useRef, useEffect } from 'react';
import { SimulationState } from '../constants/simulation';
import { recognizeWaste } from '../utils/wasteRecognition';

export function useAvartanSimulation() {
  const [state, setState] = useState(SimulationState.IDLE);
  const [selectedWaste, setSelectedWaste] = useState(null);
  const [recognitionResult, setRecognitionResult] = useState(null);
  const [totalPoints, setTotalPoints] = useState(0);
  const [history, setHistory] = useState([]);
  
  const timerRef = useRef(null);
  const stateRef = useRef(state);
  const selectedWasteRef = useRef(selectedWaste);

  // Keep refs in sync
  useEffect(() => { stateRef.current = state; }, [state]);
  useEffect(() => { selectedWasteRef.current = selectedWaste; }, [selectedWaste]);

  const clearAllTimers = () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  // User starts dragging a waste item
  const startDrag = useCallback((wasteItem) => {
    if (stateRef.current !== SimulationState.IDLE) return;
    setSelectedWaste(wasteItem);
    setState(SimulationState.DRAGGING);
  }, []);

  // Waste is near the inlet
  const detectInlet = useCallback(() => {
    if (stateRef.current !== SimulationState.DRAGGING) return;
    setState(SimulationState.INLET_DETECTED);
  }, []);

  // Waste moved away from inlet
  const leaveInlet = useCallback(() => {
    if (stateRef.current !== SimulationState.INLET_DETECTED) return;
    setState(SimulationState.DRAGGING);
  }, []);

  // User cancelled the drag (dropped outside inlet)
  const cancelDrag = useCallback(() => {
    if (stateRef.current !== SimulationState.DRAGGING && stateRef.current !== SimulationState.INLET_DETECTED) return;
    setSelectedWaste(null);
    setState(SimulationState.IDLE);
  }, []);

  // Core insertion sequence — runs the full state machine after drop
  const runInsertionSequence = useCallback((item) => {
    if (!item) return;

    setState(SimulationState.INSERTING);

    timerRef.current = setTimeout(async () => {
      setState(SimulationState.SCANNING);

      const result = await recognizeWaste(item);
      setRecognitionResult(result);

      setState(SimulationState.IDENTIFIED);

      timerRef.current = setTimeout(() => {
        setState(SimulationState.REWARD);

        if (result.status === 'success' && item.rewardPoints > 0) {
          setTotalPoints(prev => prev + item.rewardPoints);
          setHistory(prev => [
            { id: Date.now().toString(), item, points: item.rewardPoints, timestamp: new Date() },
            ...prev
          ]);

          if (window.confetti) {
            try {
              window.confetti({ particleCount: 40, spread: 55, origin: { y: 0.6 } });
            } catch (_) {}
          }
        }

        timerRef.current = setTimeout(() => {
          setState(SimulationState.DISPOSED);

          timerRef.current = setTimeout(() => {
            setState(SimulationState.COMPLETE);

            timerRef.current = setTimeout(() => {
              setState(SimulationState.IDLE);
              setSelectedWaste(null);
              setRecognitionResult(null);
            }, 2500);
          }, 1200);
        }, 2000);
      }, 1500);
    }, 800);
  }, []);

  // User dropped waste into the inlet
  const dropIntoInlet = useCallback(() => {
    const currentState = stateRef.current;
    const currentWaste = selectedWasteRef.current;
    if (currentState !== SimulationState.INLET_DETECTED && currentState !== SimulationState.DRAGGING) return;
    if (!currentWaste) return;
    runInsertionSequence(currentWaste);
  }, [runInsertionSequence]);

  const resetSimulation = useCallback(() => {
    clearAllTimers();
    setState(SimulationState.IDLE);
    setSelectedWaste(null);
    setRecognitionResult(null);
    setTotalPoints(0);
    setHistory([]);
  }, []);

  useEffect(() => {
    return () => clearAllTimers();
  }, []);

  return {
    state,
    selectedWaste,
    recognitionResult,
    totalPoints,
    history,
    startDrag,
    detectInlet,
    leaveInlet,
    cancelDrag,
    dropIntoInlet,
    resetSimulation
  };
}
