/**
 * POS Shadow v1 – Mode Toggle
 * 
 * Switch between Builder and Runtime modes.
 */

import React, { useEffect } from 'react';
import { useMode } from '../../data/store';

export function ModeToggle() {
    const { mode, setMode } = useMode();

    // Keyboard shortcut: Cmd/Ctrl + M
    useEffect(() => {
        const handleKeyDown = (e) => {
            if ((e.metaKey || e.ctrlKey) && e.key === 'm') {
                e.preventDefault();
                setMode(mode === 'builder' ? 'runtime' : 'builder');
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [mode, setMode]);

    return (
        <div className="mode-toggle">
            <button
                className={`mode-toggle-btn ${mode === 'builder' ? 'active' : ''}`}
                onClick={() => setMode('builder')}
            >
                Builder
            </button>
            <button
                className={`mode-toggle-btn ${mode === 'runtime' ? 'active' : ''}`}
                onClick={() => setMode('runtime')}
            >
                Runtime
            </button>
        </div>
    );
}

export default ModeToggle;
