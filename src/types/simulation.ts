export type WasteCategory = 'Bottle' | 'Can' | 'Cup' | 'Container' | 'Unknown';
export type WasteMaterial = 'Plastic' | 'Aluminum' | 'Paper' | 'Glass' | 'Organic' | 'Mixed';

export interface WasteItem {
  id: string;
  name: string;
  category: WasteCategory;
  material: WasteMaterial;
  recyclable: boolean;
  rewardPoints: number;
  description: string;
  iconName: string;
  themeColor: string;
  colorHex: string;
}

export enum SimulationState {
  IDLE = 'IDLE',
  WASTE_SELECTED = 'WASTE_SELECTED',
  INSERTING = 'INSERTING',
  SCANNING = 'SCANNING',
  IDENTIFIED = 'IDENTIFIED',
  REWARD = 'REWARD',
  DISPOSED = 'DISPOSED',
  COMPLETE = 'COMPLETE'
}

export interface RecognitionResult {
  wasteItem: WasteItem | null;
  status: 'success' | 'unknown' | 'invalid_placement';
  confidence: number;
  message: string;
  timestamp: number;
}

export interface SimulationStats {
  totalDisposed: number;
  totalPoints: number;
  recycledCount: number;
  history: {
    item: WasteItem;
    points: number;
    timestamp: Date;
  }[];
}
