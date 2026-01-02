/* AG Commercial Decision Engine */

const CONSTANTS = {
    LABOR_RATE_MIN: 18 / 60, // $0.30 per minute
    MARGIN_RED: 30, // Below 30% is Loss/Risk
    MARGIN_AMBER: 50, // 30-50% is OK
    // >50% is Green
};

const STATE = {
    name: '',
    vendorCost: 0,
    laborMins: 0,
    packaging: 0,
    overhead: 0,
    rsp: 0,
    discount: 0,
    shippingAbsorbed: false
};

// --- DOM Elements ---
const el = (id) => document.getElementById(id);
const inputs = [
    'in-name', 'in-cost', 'in-size', 'in-category', 'in-strategy',
    'in-labor-time', 'in-pack-cost', 'in-overhead', 'in-rsp',
    'in-discount', 'in-shipping'
];

function init() {
    inputs.forEach(id => {
        const element = el(id);
        if (element) {
            element.addEventListener('input', updateAll);
            element.addEventListener('change', updateAll);
        }
    });
    updateAll();
}

// --- Logic ---

function updateAll() {
    readState();
    const strategy = calcStrategy();
    const cost = calcCost();
    const metrics = calcMetrics(cost);

    renderStrategy(strategy);
    renderCost(cost);
    renderMetrics(metrics);
    validateGate(strategy, cost, metrics);
}

function readState() {
    STATE.name = el('in-name').value;
    STATE.vendorCost = parseFloat(el('in-cost').value) || 0;
    STATE.laborMins = parseFloat(el('in-labor-time').value) || 0;
    STATE.packaging = parseFloat(el('in-pack-cost').value) || 0;
    STATE.overhead = parseFloat(el('in-overhead').value) || 0;
    STATE.rsp = parseFloat(el('in-rsp').value) || 0;
    STATE.discount = parseFloat(el('in-discount').value) || 0;
    STATE.shippingAbsorbed = el('in-shipping').checked;
}

function calcStrategy() {
    const manual = el('in-strategy').value;
    if (manual !== 'auto') return { type: manual, note: "User Override" };

    const cat = el('in-category').value;
    if (cat === 'beans') return { type: 'retail', note: "Strategy: Retail Bean Sales (High Comp)" };
    if (cat === 'food') return { type: 'retail', note: "Strategy: Bakery/Food Item" };
    if (cat === 'ingredient') return { type: 'recipe', note: "Strategy: Recipe Input (Not for direct sale)" };

    return { type: 'hybrid', note: "Strategy: General Merchandise" };
}

function calcCost() {
    const laborCost = STATE.laborMins * CONSTANTS.LABOR_RATE_MIN;
    const total = STATE.vendorCost + laborCost + STATE.packaging + STATE.overhead;
    return total;
}

function calcMetrics(cost) {
    // Effective RSP after discount and shipping
    let effectiveRsp = STATE.rsp;

    // Apply discount
    if (STATE.discount > 0) {
        effectiveRsp = effectiveRsp * (1 - (STATE.discount / 100));
    }

    // Subtract shipping if absorbed (Assume flat $5? Or just warn? Let's assume margin impact of $0 for now, just flag).
    // Actually per spec "Bake cost into pricing". User should add overhead for shipping.
    // For now, we calculate raw margin.

    const marginDollar = effectiveRsp - cost;
    const marginPercent = effectiveRsp > 0 ? ((marginDollar / effectiveRsp) * 100) : 0;

    return { effectiveRsp, marginDollar, marginPercent };
}

// --- Renderers ---

function renderStrategy(strat) {
    const display = el('strategy-recommendation');
    display.textContent = strat.note;
    display.className = 'status-indicator'; // reset
}

function renderCost(cost) {
    el('out-total-cost').textContent = '$' + cost.toFixed(2);
}

function renderMetrics(m) {
    const pEl = el('out-margin-percent');
    const dEl = el('out-margin-dollar');

    pEl.textContent = m.marginPercent.toFixed(1) + '%';
    dEl.textContent = '$' + m.marginDollar.toFixed(2) + ' Margin';

    // Color Coding
    if (m.marginPercent < CONSTANTS.MARGIN_RED) {
        pEl.style.color = 'var(--status-red)';
    } else if (m.marginPercent < CONSTANTS.MARGIN_AMBER) {
        pEl.style.color = 'var(--status-amber)';
    } else {
        pEl.style.color = 'var(--status-green)';
    }

    // Promo Warning
    const warn = el('promo-warning');
    if (STATE.discount > 0 && m.marginPercent < 15) {
        warn.textContent = "WARNING: Promo erodes safe margin.";
    } else {
        warn.textContent = "";
    }
}

function validateGate(strat, cost, metrics) {
    const btn = el('btn-approve');
    const notes = el('out-pos-notes');
    const summary = el('gate-summary');

    // Rules
    const hasName = STATE.name.length > 2;
    const hasCost = cost > 0;
    const hasRsp = STATE.rsp > 0;
    const isProfitable = metrics.marginPercent > 0; // Absolute baseline

    if (hasName && hasCost && hasRsp && isProfitable) {
        btn.disabled = false;
        summary.textContent = "READY FOR APPROVAL";
        summary.style.color = "var(--status-green)";

        // Generate Notes
        const noteText =
            `[POS ENTRY]
Name: ${STATE.name}
Strategy: ${strat.type.toUpperCase()}
Price: $${STATE.rsp.toFixed(2)}
Cost Basis: $${cost.toFixed(2)}
Margin: ${metrics.marginPercent.toFixed(1)}%
Notes: ${el('in-size').value || 'N/A'}`;

        notes.value = noteText;

    } else {
        btn.disabled = true;
        summary.textContent = "Incomplete: Check Name, Cost, Price, or Profitability.";
        summary.style.color = "var(--text-secondary)";
        notes.value = "Pending validation...";
    }
}

// Helper: Pricing Formats
window.applyFormat = (fmt) => {
    let val = STATE.rsp;
    if (val === 0) return;

    let base = Math.floor(val);

    if (fmt === '.99') el('in-rsp').value = (base + 0.99).toFixed(2);
    if (fmt === '.49') el('in-rsp').value = (base + 0.49).toFixed(2);
    if (fmt === '.00') el('in-rsp').value = base.toFixed(2);

    updateAll(); // Trigger recalc
};

// Boot
init();
