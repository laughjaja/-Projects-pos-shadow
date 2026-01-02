/**
 * POS Shadow v1 – Main Application
 * 
 * Production-grade internal tooling app with three sections:
 * - POS: Square-faithful grid simulator (Builder/Runtime modes)
 * - Barista: Staff tools (announcements, tasks, inventory)
 * - Admin: Password-protected pricing engine (RSP Calculator)
 */

import React, { useState } from 'react';
import { StoreProvider } from './data/store';
import { POSGrid } from './components/POSGrid';
import { BuilderPanel } from './components/BuilderPanel';
import { AdminSection } from './components/Admin';
import { BaristaSection } from './components/Barista';
import { HomeSection } from './components/Home/HomeSection';
import { Logo } from './components/Logo';
import { Home, Grid3X3, Coffee, Lock } from 'lucide-react';
import './App.css';

const TABS = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'pos', label: 'POS', icon: Grid3X3 },
    { id: 'barista', label: 'Barista', icon: Coffee },
    { id: 'admin', label: 'Admin', icon: Lock }
];

function AppContent() {
    const [activeSection, setActiveSection] = useState('home');

    return (
        <div className="app-wrapper">
            {/* Top Navigation */}
            <nav className="app-nav">
                <div className="nav-brand">
                    <Logo size={60} />
                    <div className="brand-text">
                        <span className="brand-title">Mutual Street Perks</span>
                        <span className="brand-subtitle">POS Shadow</span>
                    </div>
                </div>
                <div className="nav-tabs">
                    {TABS.map(tab => {
                        const Icon = tab.icon;
                        return (
                            <button
                                key={tab.id}
                                className={`nav-tab ${activeSection === tab.id ? 'active' : ''}`}
                                onClick={() => setActiveSection(tab.id)}
                            >
                                <Icon size={16} />
                                {tab.label}
                            </button>
                        );
                    })}
                </div>
            </nav>

            {/* Content */}
            <main className="app-content">
                {activeSection === 'home' && <HomeSection />}
                {activeSection === 'pos' && (
                    <div className="app-container">
                        <div className="app-main">
                            <POSGrid />
                        </div>
                        <div className="app-sidebar">
                            <BuilderPanel />
                        </div>
                    </div>
                )}
                {activeSection === 'barista' && <BaristaSection />}
                {activeSection === 'admin' && <AdminSection />}
            </main>
        </div>
    );
}

function App() {
    return (
        <StoreProvider>
            <AppContent />
        </StoreProvider>
    );
}

export default App;
