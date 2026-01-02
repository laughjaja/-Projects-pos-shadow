/**
 * POS Shadow v1 – Seed Data
 * 
 * Initial test products with vendor wholesale prices.
 * Reference: https://sevenmystery.com/
 */

export const SEED_PRODUCTS = [
    {
        id: 'prod_001',
        name: 'Papua New Guinea Jiwaka Arufa | Natural',
        displayName: 'PNG Jiwaka Arufa',
        wholesalePrice: 22.00,
        unitType: 'per bag',
        category: 'Specialty',
        freeShipping: false
    },
    {
        id: 'prod_002',
        name: 'Bensa, Sidama, Ethiopia | Huro Tibiro | Natural',
        displayName: 'Ethiopia Huro Tibiro',
        wholesalePrice: 16.80,
        unitType: 'per bag',
        category: 'Specialty',
        freeShipping: false
    },
    {
        id: 'prod_003',
        name: 'Yunnan Gao San Lin | Honey',
        displayName: 'Yunnan Honey',
        wholesalePrice: 18.00,
        unitType: 'per bag',
        category: 'Specialty',
        freeShipping: false
    },
    {
        id: 'prod_004',
        name: 'Colombia, Washed | Blend Nariño Altura',
        displayName: 'Colombia Nariño',
        wholesalePrice: 15.08,
        unitType: 'per bag',
        category: 'Espresso',
        freeShipping: false
    },
    {
        id: 'prod_005',
        name: 'Ethiopia | Yirgacheffe',
        displayName: 'Yirgacheffe',
        wholesalePrice: 15.08,
        unitType: 'per bag',
        category: 'Specialty',
        freeShipping: false
    },
    {
        id: 'prod_006',
        name: 'FOREST (Medium)',
        displayName: 'FOREST',
        wholesalePrice: 10.95,
        unitType: 'per bag',
        category: 'Espresso',
        freeShipping: false
    },
    {
        id: 'prod_007',
        name: 'FULL MOON (Decaf)',
        displayName: 'FULL MOON',
        wholesalePrice: 11.75,
        unitType: 'per bag',
        category: 'Espresso',
        freeShipping: false
    },
    {
        id: 'prod_008',
        name: 'COMET (Dark)',
        displayName: 'COMET',
        wholesalePrice: 10.75,
        unitType: 'per bag',
        category: 'Espresso',
        freeShipping: false
    },
    {
        id: 'prod_009',
        name: 'HELIX (Light)',
        displayName: 'HELIX',
        wholesalePrice: 12.00,
        unitType: 'per bag',
        category: 'Specialty',
        freeShipping: false
    },
    {
        id: 'prod_010',
        name: 'STARRY PATH (Medium)',
        displayName: 'STARRY PATH',
        wholesalePrice: 11.00,
        unitType: 'per bag',
        category: 'Espresso',
        freeShipping: false
    }
];

export const CATEGORIES = [
    { id: 'espresso', name: 'Espresso', order: 1 },
    { id: 'iced', name: 'Iced', order: 2 },
    { id: 'specialty', name: 'Specialty', order: 3 },
    { id: 'pastry', name: 'Pastry', order: 4 },
    { id: 'utilities', name: 'Utilities', order: 5 }
];

export const UNIT_TYPES = [
    { value: 'per ea', label: 'per ea' },
    { value: 'per bag', label: 'per bag' },
    { value: 'per pack', label: 'per pack' },
    { value: 'per box', label: 'per box' },
    { value: 'per recipe', label: 'per recipe' },
    { value: 'per bundle', label: 'per bundle' }
];

export const PRICE_FORMATS = [
    { value: 'auto', label: 'Auto (Recommended)' },
    { value: 'round', label: 'Round to whole ($25)' },
    { value: '.99', label: 'Ending in .99 ($24.99)' },
    { value: '.49', label: 'Ending in .49 ($24.49)' }
];

export default { SEED_PRODUCTS, CATEGORIES, UNIT_TYPES, PRICE_FORMATS };
