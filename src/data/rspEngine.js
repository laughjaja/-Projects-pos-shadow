/**
 * POS Shadow v1 – RSP Engine
 * 
 * Retail Selling Price calculation engine with hidden internal defaults.
 * All internal assumptions (labor rate, overhead, etc.) are NOT exposed to UI.
 */

// ============================================
// INTERNAL DEFAULTS – NOT VISIBLE TO USERS
// ============================================
const INTERNAL_DEFAULTS = Object.freeze({
    // Labor
    LABOR_RATE: 22,              // $/hour, Toronto café industry standard

    // Labor minutes by product type
    LABOR_MINUTES: {
        'per ea': 2,               // Individual items (cups, pastries)
        'per bag': 5,              // Bagged coffee
        'per pack': 4,             // Packs
        'per box': 8,              // Boxes (more handling)
        'per recipe': 15,          // Recipe items (prep time)
        'per bundle': 10,          // Bundles (assembly)
    },

    // Overhead
    OVERHEAD_PCT: 0.18,          // 18% of COGS (rent, utilities, equipment for M5B 2A9)

    // Margins
    TARGET_MARGIN: 0.55,         // 55% target for retail coffee
    MIN_SAFE_MARGIN: 0.35,       // Below this, warn about thin margins
    LOSS_LEADER_THRESHOLD: 0.15, // Below this, flag as loss leader

    // Shipping
    SHIPPING_THRESHOLD: 75,      // Free shipping viable above this retail price
    ESTIMATED_SHIPPING_COST: 12, // Average shipping cost if offered free

    // Location context (affects overhead calculations)
    LOCATION: {
        city: 'Toronto',
        postalCode: 'M5B 2A9',
        businessType: 'café',
        sector: 'coffee + food'
    }
});

// ============================================
// PRICE FORMATTING
// ============================================
function formatPrice(price, format) {
    switch (format) {
        case 'round':
            return Math.round(price);
        case '.99':
            return Math.floor(price) + 0.99;
        case '.49':
            return Math.floor(price) + 0.49;
        default:
            return Math.round(price * 100) / 100;
    }
}

function recommendPriceFormat(targetPrice) {
    // Psychology-based recommendations
    if (targetPrice < 10) {
        return '.99';  // Under $10, .99 works well
    } else if (targetPrice < 25) {
        return '.49';  // $10-25, .49 feels premium but accessible
    } else {
        return 'round'; // Above $25, round numbers feel premium
    }
}

// ============================================
// RSP CALCULATION
// ============================================
export function calculateRSP(inputs) {
    const {
        wholesalePrice = 0,
        packagingCost = 0,
        freeShipping = false,
        unitType = 'per ea',
        preferredFormat = 'auto'
    } = inputs;

    // Get labor minutes for this unit type
    const laborMinutes = INTERNAL_DEFAULTS.LABOR_MINUTES[unitType] || 5;

    // Calculate component costs
    const baseCost = wholesalePrice + packagingCost;
    const laborCost = (INTERNAL_DEFAULTS.LABOR_RATE / 60) * laborMinutes;
    const overhead = baseCost * INTERNAL_DEFAULTS.OVERHEAD_PCT;
    const shippingCost = freeShipping ? INTERNAL_DEFAULTS.ESTIMATED_SHIPPING_COST : 0;

    // Total landed cost
    const totalCost = baseCost + laborCost + overhead + shippingCost;

    // Calculate target retail using margin formula
    // Margin = (Price - Cost) / Price
    // Price = Cost / (1 - Margin)
    const targetRetail = totalCost / (1 - INTERNAL_DEFAULTS.TARGET_MARGIN);

    // Determine price format
    const formatToUse = preferredFormat === 'auto'
        ? recommendPriceFormat(targetRetail)
        : preferredFormat;

    const suggestedPrice = formatPrice(targetRetail, formatToUse);

    // Calculate actual margin with formatted price
    const actualMargin = (suggestedPrice - totalCost) / suggestedPrice;

    // Break-even is the total cost
    const breakEven = Math.round(totalCost * 100) / 100;

    // Maximum discount before loss
    const maxDiscount = Math.round(((suggestedPrice - totalCost) / suggestedPrice) * 100);

    // Warnings
    const warnings = [];

    if (actualMargin < INTERNAL_DEFAULTS.LOSS_LEADER_THRESHOLD) {
        warnings.push({
            type: 'danger',
            message: 'This item is a loss leader. Consider raising price or reducing costs.'
        });
    } else if (actualMargin < INTERNAL_DEFAULTS.MIN_SAFE_MARGIN) {
        warnings.push({
            type: 'warning',
            message: 'Thin margin. Limited room for discounts or promotions.'
        });
    }

    if (freeShipping && suggestedPrice < INTERNAL_DEFAULTS.SHIPPING_THRESHOLD) {
        warnings.push({
            type: 'warning',
            message: `Free shipping typically viable above $${INTERNAL_DEFAULTS.SHIPPING_THRESHOLD}. Consider bundling.`
        });
    }

    if (maxDiscount < 10) {
        warnings.push({
            type: 'caution',
            message: 'Very limited discount flexibility. Any promotion may result in loss.'
        });
    }

    return {
        suggestedPrice,
        margin: Math.round(actualMargin * 100),
        breakEven,
        maxDiscount,
        recommendedFormat: formatToUse,
        freeShippingViable: suggestedPrice >= INTERNAL_DEFAULTS.SHIPPING_THRESHOLD,
        isLossLeader: actualMargin < INTERNAL_DEFAULTS.LOSS_LEADER_THRESHOLD,
        warnings
    };
}

// ============================================
// SALES STRUCTURE RECOMMENDATION
// ============================================
export function recommendSalesStructure(inputs) {
    const {
        wholesalePrice = 0,
        unitType = 'per ea'
    } = inputs;

    const laborMinutes = INTERNAL_DEFAULTS.LABOR_MINUTES[unitType] || 5;
    const laborCost = (INTERNAL_DEFAULTS.LABOR_RATE / 60) * laborMinutes;
    const laborPct = laborCost / (wholesalePrice + laborCost);

    // Decision logic
    if (unitType === 'per recipe') {
        return {
            recommended: 'recipe',
            reason: 'Recipe items maximize prep efficiency when batched.',
            options: ['recipe', 'individually']
        };
    }

    if (unitType === 'per bundle' || laborPct > 0.3) {
        return {
            recommended: 'bundle',
            reason: 'High labor ratio. Bundling spreads cost across more units.',
            options: ['bundle', 'individually']
        };
    }

    if (wholesalePrice > 20) {
        return {
            recommended: 'individually',
            reason: 'Higher-value item. Individual sale maximizes margin per transaction.',
            options: ['individually', 'bundle']
        };
    }

    return {
        recommended: 'individually',
        reason: 'Standard retail item. Individual sale is most straightforward.',
        options: ['individually', 'bundle', 'recipe']
    };
}

export default { calculateRSP, recommendSalesStructure };
