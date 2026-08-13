export const WASTE_ITEMS = [
  {
    id: 'plastic-bottle',
    name: 'Plastic Bottle',
    category: 'Bottle',
    material: 'Plastic',
    recyclable: true,
    rewardPoints: 10,
    description: 'PET single-use plastic water bottle commonly found on beach shores.',
    iconName: 'Bottle',
    themeColor: 'cyan',
    colorHex: '#06B6D4'
  },
  {
    id: 'aluminum-can',
    name: 'Aluminum Can',
    category: 'Can',
    material: 'Aluminum',
    recyclable: true,
    rewardPoints: 10,
    description: 'Recyclable aluminum beverage container.',
    iconName: 'Can',
    themeColor: 'amber',
    colorHex: '#F59E0B'
  },
  {
    id: 'paper-cup',
    name: 'Paper Cup',
    category: 'Cup',
    material: 'Paper',
    recyclable: true,
    rewardPoints: 5,
    description: 'Disposable paper coffee cup with bio-degradable fibers.',
    iconName: 'Cup',
    themeColor: 'emerald',
    colorHex: '#10B981'
  },
  {
    id: 'mixed-wrapper',
    name: 'Styrofoam Pack',
    category: 'Container',
    material: 'Mixed',
    recyclable: false,
    rewardPoints: 0,
    description: 'Non-recyclable composite food container (Edge case demo).',
    iconName: 'Package',
    themeColor: 'rose',
    colorHex: '#F43F5E'
  }
];

export const getWasteItemById = (id) => {
  return WASTE_ITEMS.find(item => item.id === id);
};
