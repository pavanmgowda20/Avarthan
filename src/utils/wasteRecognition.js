/**
 * Waste Recognition Service Abstraction (JavaScript)
 * Simulates AI computer-vision analysis of inserted waste items.
 */
export const recognizeWaste = async (item) => {
  // Artificial scanning latency to simulate AI camera visual inference
  await new Promise(resolve => setTimeout(resolve, 1500));

  if (!item) {
    return {
      wasteItem: null,
      status: 'invalid_placement',
      confidence: 0,
      message: 'PLEASE PLACE WASTE INSIDE THE INLET',
      timestamp: Date.now()
    };
  }

  if (!item.recyclable) {
    return {
      wasteItem: item,
      status: 'success',
      confidence: 0.88,
      message: `${item.name.toUpperCase()} - NON-RECYCLABLE`,
      timestamp: Date.now()
    };
  }

  return {
    wasteItem: item,
    status: 'success',
    confidence: Number((0.96 + Math.random() * 0.03).toFixed(2)),
    message: `${item.name.toUpperCase()} - RECYCLABLE`,
    timestamp: Date.now()
  };
};
