/**
 * Mutual Street Perks · Staff Hub
 * Core Logic - v4.1 (POS Plumbing Only)
 */

const PPG_CODE = "2468";
const LOCKED_HEADERS = ["Item Name", "Variation Name", "Price", "Category"];

// --- RBAC System ---
const ROLES = { ADMIN: 'admin', STAFF: 'staff' };
const PERMISSIONS = {
    [ROLES.ADMIN]: ['manage_posts', 'manage_media', 'manage_pos', 'view_hidden_tabs', 'configure_app', 'perform_ops'],
    [ROLES.STAFF]: ['view_media', 'view_pos', 'create_post_if_enabled']
};

// --- State Management ---
let state = JSON.parse(localStorage.getItem("ppg_state")) || {
    unlocked: false, enablePosting: true, autoExpire: false, expireDays: 7
};
if (!state.expireDays) state.expireDays = 7;

let currentUser = { role: state.unlocked ? ROLES.ADMIN : ROLES.STAFF };

let data = JSON.parse(localStorage.getItem("announcements")) || [];
let mediaLibrary = JSON.parse(localStorage.getItem("media_library")) || []; // Renamed from 'media'


// Data Model: Normalized Baseline
// Structure: { [Category]: { id, name, items: { [ItemName]: { id, name, variations: { [VarName]: { price, ... } } } } } }
let posBaseline = JSON.parse(localStorage.getItem("pos_baseline")) || {};

// POS Shadow Foundation
// Schema: { [PageName]: [Tile1, Tile2...] }
let posLayout = JSON.parse(localStorage.getItem("pos_layout")) || {
    "Espresso": [], "Iced": [], "Specialty": [], "Pastry": [], "Utilities": []
};
let posChangeLog = JSON.parse(localStorage.getItem("pos_changelog")) || [];
const POS_PAGES = ["Espresso", "Iced", "Specialty", "Pastry", "Utilities"];
const POS_GRID = { rows: 6, cols: 5 };

// Session State (Interactive) -> Now Persistent Order Context
let orderContext = JSON.parse(localStorage.getItem("order_context")) || {
    mode: null // 'HOT' | 'ICED' | null
};
let currentCheck = {
    items: [],
    modifiers: []
};

function saveOrderContext() {
    localStorage.setItem("order_context", JSON.stringify(orderContext));
}



// Permission Checker
function hasPermission(perm) {
    return (PERMISSIONS[currentUser.role] || []).includes(perm);
}

// --- DOM Elements ---
function getEl(id) { return document.getElementById(id); }

const els = {
    nav: {
        ann: getEl('btn-ann'), media: getEl('btn-media'), pos: getEl('btn-pos'), ppg: getEl('btn-ppg'), lock: getEl('btn-unlock'),
    },
    sections: {
        ann: getEl('sec-ann'), media: getEl('sec-media'), pos: getEl('sec-pos'), ppg: getEl('sec-ppg'),
    },
    pos: {
        adminTools: getEl('pos-admin-tools'),
        status: getEl('pos-status-area'), // Renamed/New container
        inpCsv: getEl('inp-menu-csv'),
        btnUpload: getEl('btn-upload-menu'),
    }
};

// --- Core Functions ---

function save() {
    state.unlocked = (currentUser.role === ROLES.ADMIN);
    localStorage.setItem("ppg_state", JSON.stringify(state));
    localStorage.setItem("announcements", JSON.stringify(data));
    // localStorage.setItem("media_items", "[]"); // removed legacy key
    localStorage.setItem("media_library", JSON.stringify(mediaLibrary));

    localStorage.setItem("pos_baseline", JSON.stringify(posBaseline));
    localStorage.setItem("pos_layout", JSON.stringify(posLayout));
    localStorage.setItem("pos_changelog", JSON.stringify(posChangeLog));
}

function showTab(tabId) {
    Object.values(els.sections).forEach(el => { if (el) el.classList.add('hidden'); });
    Object.values(els.nav).forEach(el => { if (el) el.classList.remove('active'); });

    if (els.sections[tabId]) {
        els.sections[tabId].classList.remove('hidden');
        const btn = document.getElementById(`btn-${tabId}`);
        if (btn) btn.classList.add('active');
    }
}

function unlockPPG() {
    const c = prompt("Enter PPG Access Code:");
    if (c === PPG_CODE) { currentUser.role = ROLES.ADMIN; save(); boot(); showTab('ppg'); }
    else if (c !== null) { alert("Incorrect code."); }
}

function lockPPG() {
    currentUser.role = ROLES.STAFF; save(); boot(); showTab('ann');
}

function boot() {
    const isAdmin = (currentUser.role === ROLES.ADMIN);

    els.nav.ppg.classList.toggle('hidden', !hasPermission('view_hidden_tabs'));
    els.nav.lock.textContent = isAdmin ? '🔓' : '🔒';
    els.nav.lock.onclick = isAdmin ? lockPPG : unlockPPG;

    if (els.pos.adminTools) els.pos.adminTools.classList.toggle('hidden', !hasPermission('manage_pos'));

    const canPost = hasPermission('manage_posts') || (hasPermission('create_post_if_enabled') && state.enablePosting);
    const postArea = getEl('area-post');
    if (postArea) postArea.classList.toggle('hidden', !canPost);

    const btnAddMedia = getEl('btn-add-media');
    if (btnAddMedia) btnAddMedia.classList.toggle('hidden', !hasPermission('manage_media'));

    const chkPost = getEl('chk-enable-posting');
    if (chkPost) chkPost.checked = state.enablePosting;

    renderPosts();
    migrateMedia();
    renderMedia();

    renderPOSStatus(); // Changed from renderPOS
}

// --- POS Plumbing (Strict Import) ---

function parseLockedCSV(text) {
    const lines = text.trim().split('\n');
    if (lines.length < 2) throw new Error("File empty or too short.");

    const headers = lines[0].split(',').map(h => h.trim().replace(/"/g, ''));

    // Strict Header Check
    if (headers.length !== LOCKED_HEADERS.length) throw new Error(`Column count mismatch. Expected ${LOCKED_HEADERS.length}, got ${headers.length}.`);

    for (let i = 0; i < LOCKED_HEADERS.length; i++) {
        if (headers[i] !== LOCKED_HEADERS[i]) {
            throw new Error(`Header mismatch. Expected '${LOCKED_HEADERS[i]}', found '${headers[i]}'.`);
        }
    }

    const items = [];
    // Parse Rows
    for (let i = 1; i < lines.length; i++) {
        const row = lines[i].split(',').map(c => c.trim().replace(/"/g, ''));
        if (row.length < headers.length) continue; // skip broken lines or handle error? Standard: skip or warn.

        // Schema: Item Name, Variation Name, Price, Category
        const [name, variation, priceRaw, category] = row;

        if (!name) continue; // Skip empty rows

        const price = parseFloat(priceRaw);
        if (isNaN(price)) {
            console.warn(`Row ${i + 1}: Invalid price '${priceRaw}' for item '${name}'. Converting to 0.`);
        }

        items.push({
            itemName: name,
            variationName: variation || 'Regular',
            price: isNaN(price) ? 0 : price,
            category: category || 'Uncategorized'
        });
    }
    return items;
}

function normalizeMenuData(flatItems) {
    // Structure: { [Category]: { items: [] } } -> Simplified for now
    // Or: { categories: Object, totalItems: number }
    const tree = {};
    let count = 0;

    flatItems.forEach(item => {
        const cat = item.category;
        if (!tree[cat]) tree[cat] = [];
        tree[cat].push(item);
        count++;
    });

    return { tree, count, timestamp: Date.now() };
}

function handleMenuUpload(e) {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
        try {
            const flatItems = parseLockedCSV(event.target.result);
            if (flatItems && flatItems.length > 0) {
                if (confirm(`Parsed ${flatItems.length} items. This will REPLACE the Baseline Menu.`)) {
                    const normalized = normalizeMenuData(flatItems);
                    posBaseline = normalized;
                    save();
                    renderPOSStatus();
                    alert(`Success. Imported ${flatItems.length} items.`);
                }
            } else {
                alert("No valid items found.");
            }
        } catch (err) {
            alert(`Import Failed: ${err.message}`);
        }
    };
    reader.readAsText(file);
    e.target.value = '';
}

// --- POS Shadow Logic (Builder v1) ---

let currentPosPage = "Espresso";
let editingTilePos = null; // {r, c}
let builderMode = false;   // Local state (admin only)
let dragSrc = null;        // {r, c, page}

function toggleBuilderMode() {
    if (currentUser.role !== ROLES.ADMIN) return;
    builderMode = !builderMode;

    // Update UI Button
    const btn = getEl('btn-toggle-builder');
    if (btn) {
        btn.textContent = builderMode ? "Disable Builder" : "Enable Builder";
        btn.classList.toggle('primary', builderMode);
        btn.classList.toggle('secondary', !builderMode);
    }

    // Toggle Workspace Class
    const ws = document.querySelector('.pos-workspace');
    if (ws) ws.classList.toggle('builder-active', builderMode);

    renderPosGrid(currentPosPage);
}

function renderPOSStatus() {
    const area = els.pos.status;
    const layoutContainer = getEl('pos-layout-container');

    if (!posBaseline || !posBaseline.count) {
        if (area) area.innerHTML = `<div class="empty-state">No Menu Data. Admin must upload CSV.</div>`;
        if (layoutContainer) layoutContainer.classList.add('hidden');
        return;
    }

    if (area) area.classList.add('hidden'); // Hide status once loaded
    if (layoutContainer) layoutContainer.classList.remove('hidden');

    renderPosTabs();
    // Auto-inject Defaults (Hot/Iced Modes) if missing
    ensureDefaultTiles();

    renderPosTabs();
    renderPosGrid(currentPosPage);
    renderPosCheck(); // Render the cart/check
}

function ensureDefaultTiles() {
    // Strict "Espresso" Page Defaults
    const p = "Espresso";
    // Wipe if it looks like the old default (check for HOT_MODE tile)
    if (posLayout[p] && posLayout[p].find(t => t.refId === 'HOT_MODE')) {
        posLayout[p] = [];
    }

    if (!posLayout[p] || posLayout[p].length === 0) {
        posLayout[p] = [
            { id: "t1", type: "item", refId: "Espresso", label: "Espresso", pos: { r: 0, c: 0 }, size: "small", bg: "default" },
            { id: "t2", type: "item", refId: "Americano", label: "Americano", pos: { r: 0, c: 1 }, size: "small", bg: "default" },
            { id: "t3", type: "item", refId: "Latte", label: "Latte", pos: { r: 0, c: 2 }, size: "small", bg: "default" },
            { id: "t4", type: "item", refId: "Cappuccino", label: "Cappuccino", pos: { r: 0, c: 3 }, size: "small", bg: "default" },
            { id: "t5", type: "item", refId: "Flat White", label: "Flat White", pos: { r: 0, c: 4 }, size: "small", bg: "default" },
            // Row 1
            { id: "t6", type: "item", refId: "Cortado", label: "Cortado", pos: { r: 1, c: 0 }, size: "small", bg: "default" },
            { id: "t7", type: "item", refId: "Mocha", label: "Mocha", pos: { r: 1, c: 1 }, size: "small", bg: "default" },
            { id: "t8", type: "item", refId: "Macchiato", label: "Macchiato", pos: { r: 1, c: 2 }, size: "small", bg: "default" }
        ];
    }
}

function renderPosCheck() {
    // We need to target the cart/check area. 
    // It's currently in index.html as part of ".pos-cart" but we might need to be specific.
    // Let's assume there's a container. If not, we'll need to create/target it better in the HTML step.
    // For now, let's rely on finding a specific ID we will add: 'pos-check-content'
    const el = getEl('pos-check-content');
    if (!el) return;

    let html = `
        <div class="check-header">
            Active Check <span style="float:right">#99</span>
            <div class="context-strip" style="font-size:0.75rem; margin-top:4px; color:#555;">
                CONTEXT: 
                <span class="ctx-toggle ${orderContext.mode === 'HOT' ? 'active' : ''}" onclick="setMode('HOT')">HOT</span> · 
                <span class="ctx-toggle ${orderContext.mode === 'ICED' ? 'active' : ''}" onclick="setMode('ICED')">ICED</span>
                <span style="margin-left:8px; cursor:pointer;" onclick="setMode(null)">[x]</span>
            </div>
        </div>`;

    // Mode Indicator
    if (orderContext.mode) {
        // Visual feedback on the check (Persistent marker)
        const color = orderContext.mode === 'HOT' ? '#ffeaa7' : '#74b9ff';
        const txtColor = orderContext.mode === 'HOT' ? '#d35400' : '#0984e3';
        html += `<div class="check-mode-line" style="background:${color}; color:${txtColor}">> MODE: <strong>${orderContext.mode}</strong></div>`;
    } else {
        html += `<div class="check-mode-line" style="color:#ccc;">(No Mode Set)</div>`;
    }

    // Items (Mock)
    if (currentCheck.items.length === 0) {
        html += `<div style="padding:20px; text-align:center; color:#ccc; font-size:0.8rem;">Check is empty</div>`;
    } else {
        html += `<div style="padding:10px;">`;
        currentCheck.items.forEach(i => {
            html += `<div style="margin-bottom:8px; border-bottom:1px dashed #eee; padding-bottom:4px;">
                <div style="font-weight:600;">${i.name}</div>
                <div style="font-size:0.8rem; color:#666;">${i.mods.join(', ')}</div>
            </div>`;
        });
        html += `</div>`;
    }

    el.innerHTML = html;
}


function renderPosTabs() {
    const c = getEl('pos-page-tabs');
    if (!c) return;
    c.innerHTML = POS_PAGES.map(p =>
        `<button class="pos-tab-btn ${p === currentPosPage ? 'active' : ''}" onclick="switchPosPage('${p}')">${p}</button>`
    ).join('');
}

function switchPosPage(p) {
    currentPosPage = p;
    renderPosTabs();
    renderPosGrid(p);
}

function renderPosGrid(pageName) {
    const grid = getEl('pos-grid-target');
    if (!grid) return;
    grid.innerHTML = "";

    const pageTiles = posLayout[pageName] || [];
    const isAdmin = (currentUser.role === ROLES.ADMIN);

    // Create 5x6 grid map
    // We iterate by cell. r:0-5, c:0-4.
    // If a cell is occupied by a multi-cell tile, we skip rendering in subsequent cells.

    const occupied = new Set(); // store "r,c" strings

    for (let r = 0; r < POS_GRID.rows; r++) {
        for (let c = 0; c < POS_GRID.cols; c++) {
            if (occupied.has(`${r},${c}`)) continue;

            // Find tile starting at this pos
            const tile = pageTiles.find(t => t.pos.r === r && t.pos.c === c);

            if (tile) {
                // Mark occupied
                markOccupied(occupied, r, c, tile.size);

                const div = document.createElement("div");
                div.className = `pos-tile tile-${tile.size} tile-color-${tile.colors}`;
                if (tile.bg && tile.bg !== 'default') div.classList.add(`tile-color-${tile.bg}`); // using simple mapping for now

                div.textContent = tile.label || tile.refId;

                // Interaction
                if (builderMode) {
                    div.classList.add('draggable');
                    div.setAttribute('draggable', 'true');
                    div.ondragstart = (e) => handleDragStart(e, r, c, tile);
                    // Disable click actions in builder mode
                    div.onclick = null;
                    // Add edit via double click? Or keep single click for select?
                    // Let's keep distinct: builder = move. edit modal = dedicated list or alt-click.
                    // For now, removing click to prevent mis-firing.
                } else {
                    div.onclick = () => handleTileClick(r, c, tile);
                }

                // Style overrides
                if (tile.bg && tile.bg.startsWith('#')) {
                    div.style.backgroundColor = tile.bg;
                    div.style.color = '#fff';
                    div.style.textShadow = '0 1px 2px rgba(0,0,0,0.3)';
                }

                grid.appendChild(div);

            } else {
                // Empty Slot
                const div = document.createElement("div");
                div.className = "pos-tile empty-slot";
                // div.textContent = "+"; // Remove + to reduce clutter in builder

                if (builderMode) {
                    // Empty slots are drop targets
                    div.ondragover = (e) => handleDragOver(e);
                    div.ondrop = (e) => handleDrop(e, r, c);
                } else if (isAdmin) {
                    div.textContent = "+";
                    div.onclick = () => openTileModal(r, c, null);
                } else {
                    div.style.opacity = "0"; // Invisible to staff
                    div.style.cursor = "default";
                    div.onclick = null;
                }

                grid.appendChild(div);
            }
        }
    }
}

// --- Drag & Drop Logic ---

function handleDragStart(e, r, c, tile) {
    if (!builderMode) return;
    dragSrc = { r, c, page: currentPosPage, id: tile.id };
    e.dataTransfer.effectAllowed = 'move';
    e.target.classList.add('dragging');
}

function handleDragOver(e) {
    if (e.preventDefault) e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    return false;
}

function handleDrop(e, r, c) {
    if (e.stopPropagation) e.stopPropagation();

    // Cleanup visuals
    document.querySelectorAll('.dragging').forEach(el => el.classList.remove('dragging'));

    if (!dragSrc || dragSrc.page !== currentPosPage) return false;
    if (dragSrc.r === r && dragSrc.c === c) return false;

    // Move Logic
    moveTile(dragSrc, { r, c });
    return false;
}

function moveTile(src, dest) {
    let pageTiles = posLayout[currentPosPage];
    const tile = pageTiles.find(t => t.pos.r === src.r && t.pos.c === src.c);

    if (!tile) return;

    // Check collision at Dest
    // Simple v1: Only allow if Dest is empty.
    const destOccupied = pageTiles.find(t => t.pos.r === dest.r && t.pos.c === dest.c);

    if (destOccupied) {
        alert("Destination occupied. Swap not yet implemented.");
        return;
    }

    // Update Position
    tile.pos.r = dest.r;
    tile.pos.c = dest.c;
    tile.updatedAt = Date.now();

    logPosChange('MOVE', `Moved '${tile.label || tile.refId}' to [${dest.r},${dest.c}]`);
    save();
    renderPosGrid(currentPosPage);
}

function markOccupied(set, rStart, cStart, size) {
    let rSpan = 1, cSpan = 1;
    if (size === 'wide') cSpan = 2;
    if (size === 'tall') rSpan = 2;

    for (let r = 0; r < rSpan; r++) {
        for (let c = 0; c < cSpan; c++) {
            set.add(`${rStart + r},${cStart + c}`);
        }
    }
}

// --- Interactive Logic ---

function handleTileClick(r, c, tile) {
    const isAdmin = (currentUser.role === ROLES.ADMIN);

    // Edit Mode (Priority)
    if (isAdmin && state.unlocked) {
        openTileModal(r, c, tile);
        return;
    }

    // Staff Mode (Interactive)
    if (!tile) return; // Ignore empty slots

    if (tile.type === 'action') {
        const mode = tile.refId === 'HOT_MODE' ? 'HOT' : (tile.refId === 'ICED_MODE' ? 'ICED' : null);
        if (mode) setMode(mode); // Always SET, do not toggle off
    } else if (tile.type === 'item') {
        onDrinkSelected(tile.refId);
    }
}

// --- Drink Selection Flow ---

function onDrinkSelected(itemName) {
    showSizeModal(itemName, (size) => {
        showTemperatureModal(itemName, size);
    });
}

function showSizeModal(item, cb) {
    const sizes = ["Short", "Tall", "Grande", "Venti"];
    showOptionModal(`Size for ${item}`, sizes, null, cb);
}

function showTemperatureModal(item, size) {
    const defaultTemp = orderContext.mode || "HOT";

    openTempModal({
        default: defaultTemp,
        onConfirm: (temp) => {
            addItemToCheck(item, size, temp);
        }
    });
}

function openTempModal({ default: defaultTemp, onConfirm }) {
    const temps = ["Hot", "Iced"];
    // Map internal HOT/ICED to display Hot/Iced for highlighting
    const rec = defaultTemp === 'HOT' ? 'Hot' : (defaultTemp === 'ICED' ? 'Iced' : 'Hot');
    showOptionModal("Select Temperature", temps, rec, onConfirm);
}

function addItemToCheck(item, size, temp) {
    currentCheck.items.push({
        name: item,
        mods: [`Size: ${size}`, `Temp: ${temp}`],
        price: 0
    });
    renderPosCheck();
}

function showOptionModal(title, options, recommended, callback) {
    const modal = getEl('modal-options-overlay');
    const h3 = getEl('opt-modal-title');
    const container = getEl('opt-modal-grid');
    const btnCancel = getEl('btn-opt-cancel');

    h3.textContent = title;
    container.innerHTML = "";

    options.forEach(opt => {
        const btn = document.createElement("button");
        btn.className = "poS-option-btn"; // styled below or inline
        btn.style.padding = "15px";
        btn.style.fontSize = "1rem";
        btn.style.cursor = "pointer";
        btn.style.border = "1px solid #ccc";
        btn.style.borderRadius = "4px";
        btn.style.backgroundColor = "#fff";

        // Highlight recommended
        if (recommended && opt === recommended) {
            btn.style.border = "2px solid #000";
            btn.style.background = "#fff3cd"; // light yellow highlight
            btn.textContent = `${opt} (Auto)`;
        } else {
            btn.textContent = opt;
        }

        btn.onclick = () => {
            modal.classList.add('hidden');
            callback(opt);
        };
        container.appendChild(btn);
    });

    btnCancel.onclick = () => modal.classList.add('hidden');
    modal.classList.remove('hidden');
}

function setMode(mode) {
    orderContext.mode = mode;
    saveOrderContext();
    addModeMarkerToCheck(mode);
    renderActiveMode();
}

function renderActiveMode() {
    const el = document.getElementById("active-mode-indicator");
    if (!el) return;

    if (!orderContext.mode) {
        el.textContent = "";
        el.className = "";
        return;
    }

    // Updated to be minimal as per spec. 
    // The main toggle is now in the check header (Context Strip).
    // This indicator might just be a fallback or removed if spec says "Context Strip" only.
    // Spec: "Context Model... Displayed as a small inline indicator or badge".
    // I will keep the badge but ensure it is strictly informational if the toggle is elsewhere.

    // Actually, let's keep it sync.
    el.textContent = orderContext.mode ? `CTX: ${orderContext.mode}` : "";
    el.className = orderContext.mode ? "mode-badge" : ""; // simplified class
}

function addModeMarkerToCheck(mode) {
    if (!mode) {
        // If mode is null, maybe clear the marker? 
        // User request didn't specify null handling logic in detail, but implied removing specific ones.
        // If setMode(null) is called toggle logic, clear starting with MODE:
        currentCheck.modifiers = currentCheck.modifiers.filter(m => !m.name.startsWith("MODE:"));
    } else {
        // remove existing mode marker
        currentCheck.modifiers = currentCheck.modifiers.filter(
            m => !m.name.startsWith("MODE:")
        );

        currentCheck.modifiers.push({
            name: `MODE: ${mode}`,
            price: 0,
            system: true
        });
    }
    renderPosCheck();
}

// --- Tile Editing ---

function openTileModal(r, c, existingTile) {
    editingTilePos = { r, c };
    const modal = getEl('modal-pos-overlay');

    // Fields
    const iType = getEl('tile-type'); // New field
    const iRef = getEl('tile-ref-id');
    const iLabel = getEl('tile-label');
    const iSize = getEl('tile-size');
    const iColor = getEl('tile-color');
    const btnDel = getEl('btn-tile-delete');

    // Builder Mode UI Language (Corrected)
    getEl('modal-pos-title').textContent = "Position Tile"; // Was "Edit Tile"
    // Labels are static in HTML, might need to update them via JS or assume I'll fix HTML too.
    // Let's assume HTML fix for labels in next step or use JS to enforce.

    getEl('tile-validation-msg').textContent = "";
    getEl('tile-type-container').classList.remove('hidden');

    // Helper Text Logic
    const helperParams = {
        action: "System actions follow Square limitations and cannot be styled.",
        item: "Items link to Menu Baseline."
    };

    // Auto-update helper on change
    iType.onchange = () => {
        getEl('tile-helper-text').textContent = helperParams[iType.value] || "";
        // Disable color for action
        if (iType.value === 'action') {
            iColor.value = 'default';
            iColor.disabled = true;
        } else {
            iColor.disabled = false;
        }
    };

    // Defaults / Populate
    if (existingTile) {
        iType.value = existingTile.type || 'item';
        iRef.value = existingTile.refId;
        iLabel.value = existingTile.label || "";
        iSize.value = existingTile.size;
        iColor.value = existingTile.bg || "default";
        btnDel.classList.remove('hidden');
    } else {
        iType.value = "item";
        iRef.value = "";
        iLabel.value = "";
        iSize.value = "small";
        iColor.value = "default";
        btnDel.classList.add('hidden');
    }

    modal.classList.remove('hidden');
}

function closeTileModal() {
    getEl('modal-pos-overlay').classList.add('hidden');
    editingTilePos = null;
}

function saveTile() {
    if (!editingTilePos) return;

    const type = getEl('tile-type').value;
    const refId = getEl('tile-ref-id').value.trim();
    if (!refId) { alert("Reference ID required."); return; }

    // VALIDATION (Only for Items)
    if (type === 'item') {
        let found = false;
        Object.values(posBaseline.tree).forEach(grp => {
            if (grp.find(i => i.itemName === refId)) found = true;
        });

        if (!found) {
            getEl('tile-validation-msg').textContent = "Item not found in Baseline.";
            return;
        }
    }

    const tile = {
        id: `tile-${Date.now()}`,
        type: type,
        refId: refId,
        label: getEl('tile-label').value.trim(),
        size: getEl('tile-size').value,
        bg: getEl('tile-color').value,
        pos: editingTilePos,
        updatedAt: Date.now()
    };

    // Remove existing
    let pageTiles = posLayout[currentPosPage];
    pageTiles = pageTiles.filter(t => t.pos.r !== editingTilePos.r || t.pos.c !== editingTilePos.c);

    pageTiles.push(tile);
    posLayout[currentPosPage] = pageTiles;

    logPosChange('ADD_UPDATE', `Added/Updated tile '${refId}' at ${currentPosPage}`);

    save();
    renderPosGrid(currentPosPage);
    closeTileModal();
}

function deleteTile() {
    if (!editingTilePos) return;
    if (!confirm("Delete this tile?")) return;

    let pageTiles = posLayout[currentPosPage];
    posLayout[currentPosPage] = pageTiles.filter(t => t.pos.r !== editingTilePos.r || t.pos.c !== editingTilePos.c);

    logPosChange('DELETE', `Deleted tile at ${currentPosPage} [${editingTilePos.r},${editingTilePos.c}]`);

    save();
    renderPosGrid(currentPosPage);
    closeTileModal();
}

function logPosChange(action, details) {
    posChangeLog.push({
        t: Date.now(),
        user: 'PPG',
        act: action,
        det: details
    });
    // Limit log size?
    if (posChangeLog.length > 50) posChangeLog.shift();
}

// --- Other Logic Preserved ---
function createPost(title, body, isStartOfShift = false) {
    if (!title || !body) return;
    const newPost = {
        id: `post-${Date.now()}`, t: title, b: body, time: Date.now(),
        author: (currentUser.role === ROLES.ADMIN) ? 'PPG' : 'Staff', pinned: isStartOfShift, archived: false
    };
    data.unshift(newPost); save(); renderPosts();
}
function renderPosts() {
    const list = getEl('list-posts'); if (!list) return; list.innerHTML = "";
    const now = Date.now();
    if (state.autoExpire) { let touched = false; data.forEach(a => { if (!a.archived && (now - a.time > state.expireDays * 86400000)) { a.archived = true; touched = true; } }); if (touched) save(); }
    const active = data.filter(a => !a.archived).sort((a, b) => (a.pinned === b.pinned) ? b.time - a.time : (a.pinned ? -1 : 1));
    if (active.length === 0) { list.innerHTML = `<div class="empty-state">No active announcements.</div>`; return; }
    active.forEach(a => {
        const div = document.createElement("div"); div.className = `card ${a.pinned ? 'pinned' : ''}`;
        const dateStr = new Date(a.time).toLocaleDateString([], { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' });
        let badges = a.pinned ? `<span class="badge ppg">PINNED</span>` : '';
        if (now - a.time < 86400000) badges += `<span class="badge new">NEW</span>`;
        let actions = '';
        if (hasPermission('manage_posts')) {
            actions = `<div class="post-actions"><span class="action-link" onclick="togglePin('${a.id}')">${a.pinned ? 'Unpin' : 'Pin'}</span><span class="action-link" onclick="startEdit('${a.id}')">Edit</span><span class="action-link danger" onclick="softDelete('${a.id}')" style="margin-left:auto">Delete</span></div>`;
        }
        div.innerHTML = `<div class="post-header"><span class="post-title">${escapeHtml(a.t)} ${badges}</span></div><div class="post-body">${escapeHtml(a.b).replace(/\n/g, '<br>')}</div><span class="timestamp">Posted ${dateStr} by ${a.author}</span>${actions}`;
        list.appendChild(div);
    });
}
// --- Media Hub (Schema v1) ---

function migrateMedia() {
    let dirty = false;
    mediaLibrary.forEach(m => {
        // Backfill new fields
        if (!m.type) { m.type = 'link'; dirty = true; }
        if (!m.category) { m.category = 'General'; dirty = true; }
        if (!m.visibility) { m.visibility = 'staff'; dirty = true; }
        if (!m.createdAt) { m.createdAt = Date.now(); dirty = true; }
        if (!m.tags) { m.tags = []; dirty = true; }
        if (!m.related) { m.related = {}; dirty = true; }
        // Ensure active state
        if (m.active === undefined) { m.active = true; dirty = true; }
    });
    if (dirty) save();
}

function renderMedia() {
    const content = getEl('media-content');
    if (!content) return;
    content.innerHTML = "";

    // 1. Filter by Validity & Role
    const isAdmin = (currentUser.role === ROLES.ADMIN);
    const visibleItems = mediaLibrary.filter(m => {
        if (!m.active) return false; // Soft deleted
        if (m.visibility === 'ppg' && !isAdmin) return false; // Hidden from staff
        return true;
    });

    // 2. Group by Category
    const grouped = {};
    visibleItems.forEach(m => {
        const c = m.category || 'General';
        if (!grouped[c]) grouped[c] = [];
        grouped[c].push(m);
    });

    if (Object.keys(grouped).length === 0) {
        content.innerHTML = `<div class="empty-state">No resources available.</div>`;
        return;
    }

    // 3. Render
    const typeIcons = { doc: '📄', video: '📺', image: '🖼️', link: '🔗' };

    Object.keys(grouped).sort().forEach(cat => {
        const h = document.createElement("div");
        h.className = "category-header";
        h.textContent = cat;
        content.appendChild(h);

        const grid = document.createElement("div");
        grid.className = "media-grid";

        grouped[cat].forEach(m => {
            const item = document.createElement("div");
            item.className = "media-item";

            // Primary click: Open URL
            item.onclick = (e) => {
                // Prevent opening if clicking actions
                if (e.target.closest('.media-actions')) return;
                window.open(m.url, '_blank');
            };
            item.style.cursor = "pointer";

            const icon = typeIcons[m.type] || '🔗';
            let badges = "";
            if (m.visibility === 'ppg') badges += `<span class="badge ppg" style="margin-right:4px;">PPG</span>`;

            // Tags
            let tagHtml = "";
            if (m.tags && m.tags.length > 0) {
                tagHtml = `<div style="margin-top:6px; font-size:0.75rem; color:#888;">${m.tags.join(', ')}</div>`;
            }

            // Related Item
            let relHtml = "";
            if (m.related && m.related.itemName) {
                relHtml = `<div style="margin-top:4px; font-size:0.75rem; color:#2980b9;">🔗 ${m.related.itemName}</div>`;
            }

            item.innerHTML = `
                <span class="media-icon">${icon}</span>
                <span class="media-title">${badges}${escapeHtml(m.title)}</span>
                ${relHtml}
                ${tagHtml}
            `;

            if (isAdmin) {
                item.innerHTML += `
                    <div class="media-actions">
                        <span class="action-link" onclick="openMediaModal('${m.id}')">Edit</span>
                        <span class="action-link danger" onclick="deleteMedia('${m.id}')">Remove</span>
                    </div>
                `;
            }
            grid.appendChild(item);
        });
        content.appendChild(grid);
    });
}

// --- Media Modal & CRUD ---

let currentMediaId = null; // null = create mode

function openMediaModal(id = null) {
    currentMediaId = id;
    const modal = getEl('modal-media-overlay');
    const title = getEl('media-modal-title');

    // Elements
    const iTitle = getEl('m-title');
    const iType = getEl('m-type');
    const iCat = getEl('m-category');
    const iUrl = getEl('m-url');
    const iTags = getEl('m-tags');
    const iRelItem = getEl('m-rel-item');
    const iNotes = getEl('m-notes');
    const iVisStaff = document.querySelector('input[name="m-vis"][value="staff"]');
    const iVisPPG = document.querySelector('input[name="m-vis"][value="ppg"]');

    if (id) {
        // Edit Mode
        const m = mediaLibrary.find(x => x.id === id);
        if (!m) return;
        title.textContent = "Edit Resource";
        iTitle.value = m.title;
        iType.value = m.type;
        iCat.value = m.category;
        iUrl.value = m.url;
        iTags.value = (m.tags || []).join(', ');
        iRelItem.value = m.related?.itemName || '';
        iNotes.value = m.notes || '';

        if (m.visibility === 'ppg') iVisPPG.checked = true; else iVisStaff.checked = true;
    } else {
        // Create Mode
        title.textContent = "New Resource";
        iTitle.value = "";
        iType.value = "link";
        iCat.value = ""; // blank default to force choice or typing? or Default
        iUrl.value = "";
        iTags.value = "";
        iRelItem.value = "";
        iNotes.value = "";
        iVisStaff.checked = true;
    }

    modal.classList.remove('hidden');
}

function closeMediaModal() {
    getEl('modal-media-overlay').classList.add('hidden');
    currentMediaId = null;
}

function saveMediaFromModal() {
    const title = getEl('m-title').value.trim();
    const url = getEl('m-url').value.trim();
    if (!title || !url) { alert("Title and URL are required."); return; }

    const type = getEl('m-type').value;
    const Category = getEl('m-category').value.trim() || 'General';
    const tags = getEl('m-tags').value.split(',').map(t => t.trim()).filter(t => t);

    // Get Visibility
    const visEl = document.querySelector('input[name="m-vis"]:checked');
    const vis = visEl ? visEl.value : 'staff';

    const relItem = getEl('m-rel-item').value.trim();
    const notes = getEl('m-notes').value;

    // Validation: Item Name
    if (relItem) {
        // Only warn if we have a baseline loaded
        if (posBaseline && posBaseline.tree) {
            let found = false;
            // baseline structure is { [Category]: [items...] } based on last code, wait. 
            // In 'parseLockedCSV', we built: { tree: { [Cat]: [items] } }
            // Let's search deeply.
            Object.values(posBaseline.tree).forEach(items => {
                if (items.find(i => i.itemName === relItem)) found = true;
            });

            if (!found) {
                if (!confirm(`Warning: Item "${relItem}" not found in Menu Baseline. Save anyway?`)) return;
            }
        }
    }

    if (currentMediaId) {
        // Update
        const m = mediaLibrary.find(x => x.id === currentMediaId);
        if (m) {
            m.title = title; m.url = url; m.type = type; m.category = Category;
            m.tags = tags; m.visibility = vis; m.notes = notes;
            m.related = { ...m.related, itemName: relItem };
            m.updatedAt = Date.now();
        }
    } else {
        // Create
        const newDoc = {
            id: `media-${Date.now()}`,
            type, title, url, category: Category, tags,
            visibility: vis,
            related: { itemName: relItem },
            notes,
            active: true,
            createdAt: Date.now()
        };
        mediaLibrary.push(newDoc);
    }

    save();
    renderMedia();
    closeMediaModal();
}

window.togglePin = (id) => { const p = data.find(x => x.id === id); if (p) { p.pinned = !p.pinned; save(); renderPosts(); } };
window.softDelete = (id) => { if (confirm("Delete?")) { const p = data.find(x => x.id === id); if (p) { p.archived = true; save(); renderPosts(); } } };
window.startEdit = (id) => { const p = data.find(x => x.id === id); if (!p) return; const t = prompt("Subject:", p.t); if (!t) return; const p2 = prompt("Details:", p.b); if (!p2) return; p.t = t; p.b = p2; save(); renderPosts(); };
window.deleteMedia = (id) => { if (confirm("Remove resource?")) { mediaLibrary = mediaLibrary.filter(m => m.id !== id); save(); renderMedia(); } };
function escapeHtml(text) { if (!text) return ""; return String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }

document.addEventListener('DOMContentLoaded', () => {
    getEl('btn-ann').onclick = () => showTab('ann');
    getEl('btn-media').onclick = () => showTab('media');
    getEl('btn-pos').onclick = () => showTab('pos');
    getEl('btn-ppg').onclick = () => showTab('ppg');
    getEl('btn-post').onclick = () => { createPost(getEl('inp-title').value, getEl('inp-body').value); getEl('inp-title').value = ''; getEl('inp-body').value = ''; };
    getEl('btn-lock-ppg').onclick = lockPPG;
    getEl('btn-add-media').onclick = () => openMediaModal();
    getEl('btn-media-cancel').onclick = closeMediaModal;
    getEl('btn-media-save').onclick = saveMediaFromModal;

    getEl('btn-tile-cancel').onclick = closeTileModal;
    getEl('btn-tile-save').onclick = saveTile;
    getEl('btn-tile-delete').onclick = deleteTile;

    // Deploy Checklist
    if (getEl('btn-deploy-plan')) getEl('btn-deploy-plan').onclick = openDeployModal;
    if (getEl('btn-deploy-close')) getEl('btn-deploy-close').onclick = closeDeployModal;
    if (getEl('btn-deploy-copy')) getEl('btn-deploy-copy').onclick = copyDeployPlan;

    if (getEl('btn-upload-menu')) getEl('btn-upload-menu').onclick = () => getEl('inp-menu-csv').click();
    if (getEl('btn-toggle-builder')) getEl('btn-toggle-builder').onclick = toggleBuilderMode;

    if (getEl('inp-menu-csv')) getEl('inp-menu-csv').onchange = handleMenuUpload;

    document.addEventListener('keydown', (e) => { if ((e.metaKey || e.ctrlKey) && e.shiftKey && e.code === 'KeyP') { e.preventDefault(); currentUser.role === ROLES.ADMIN ? lockPPG() : unlockPPG(); } });

    boot();
    showTab(state.unlocked ? 'ppg' : 'ann');
});
