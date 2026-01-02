import React, { useState, useEffect } from 'react';
import { Tabs } from './components/Tabs';
import { PosGrid } from './components/PosGrid';
import { PageOrder } from './components/PageOrder';
import { ModifierRules } from './components/ModifierRules';
import { StaffView } from './components/StaffView';
import { ChangeLog } from './components/ChangeLog';
import './index.css';

const TABS = [
  { id: 'pos_grid', label: '1. POS_GRID' },
  { id: 'page_order', label: '2. PAGE_ORDER' },
  { id: 'modifier_rules', label: '3. MODIFIER_RULES' },
  { id: 'staff_view', label: '4. STAFF_VIEW' },
  { id: 'change_log', label: '5. CHANGE_LOG' },
];

const INITIAL_PAGES = ['ESPRESSO', 'ICED', 'SPECIALTY', 'PASTRY'];

function generateInitialGrid() {
  let grid = [];
  let id = 1;
  INITIAL_PAGES.forEach(page => {
    for (let r = 1; r <= 6; r++) {
      for (let c = 1; c <= 5; c++) {
        grid.push({
          id: id++,
          page,
          row: r,
          col: c,
          tileSize: '',
          tileLabel: '',
          squareItemName: '',
          category: '',
          modifiersNeeded: '',
          defaultSize: '',
          priceOverride: '',
          active: '',
          notes: '',
          lastUpdated: new Date().toISOString().split('T')[0]
        });
      }
    }
  });
  return grid;
}

function App() {
  const [activeTab, setActiveTab] = useState('pos_grid');

  // State
  const [posGridData, setPosGridData] = useState(() => {
    const saved = localStorage.getItem('posGridData');
    return saved ? JSON.parse(saved) : generateInitialGrid();
  });

  const [pageOrderData, setPageOrderData] = useState(() => {
    const saved = localStorage.getItem('pageOrderData');
    return saved ? JSON.parse(saved) : INITIAL_PAGES.map((p, i) => ({
      id: i + 1,
      order: i + 1,
      pageName: p,
      purpose: 'MAIN',
      maxTiles: 30,
      notes: ''
    }));
  });

  const [modifierRulesData, setModifierRulesData] = useState(() => {
    const saved = localStorage.getItem('modifierRulesData');
    return saved ? JSON.parse(saved) : [];
  });

  const [changeLogData, setChangeLogData] = useState(() => {
    const saved = localStorage.getItem('changeLogData');
    return saved ? JSON.parse(saved) : [];
  });

  // Persistence
  useEffect(() => {
    localStorage.setItem('posGridData', JSON.stringify(posGridData));
    localStorage.setItem('pageOrderData', JSON.stringify(pageOrderData));
    localStorage.setItem('modifierRulesData', JSON.stringify(modifierRulesData));
    localStorage.setItem('changeLogData', JSON.stringify(changeLogData));
  }, [posGridData, pageOrderData, modifierRulesData, changeLogData]);

  // Handlers
  const handlePosGridUpdate = (id, field, value) => {
    const oldValue = posGridData.find(d => d.id === id)[field];
    if (oldValue === value) return;

    const newData = posGridData.map(d => {
      if (d.id === id) {
        return { ...d, [field]: value, lastUpdated: new Date().toISOString().split('T')[0] };
      }
      return d;
    });
    setPosGridData(newData);

    // Add to change log
    const item = posGridData.find(d => d.id === id);
    const newLog = {
      id: Date.now(),
      date: new Date().toISOString().split('T')[0],
      changedBy: 'Admin', // Placeholder
      page: item.page,
      tileLabel: item.tileLabel || `Row ${item.row} Col ${item.col}`,
      changeType: 'UPDATE',
      oldValue: String(oldValue),
      newValue: String(value),
      reason: 'Manual Edit'
    };
    setChangeLogData(prev => [newLog, ...prev]);
  };

  return (
    <div className="app-container">
      <header className="app-header">
        <h1>Square POS Shadow Layout</h1>
        <div className="meta-info">
          Planning & Control Canvas
        </div>
      </header>

      <Tabs activeTab={activeTab} onTabChange={setActiveTab} tabs={TABS} />

      <div className="tab-content">
        {activeTab === 'pos_grid' && <PosGrid data={posGridData} onUpdate={handlePosGridUpdate} />}
        {activeTab === 'page_order' && <PageOrder data={pageOrderData} setData={setPageOrderData} />}
        {activeTab === 'modifier_rules' && <ModifierRules data={modifierRulesData} setData={setModifierRulesData} />}
        {activeTab === 'staff_view' && <StaffView data={posGridData} />}
        {activeTab === 'change_log' && <ChangeLog data={changeLogData} />}
      </div>
    </div>
  );
}

export default App;
