/**
 * POS Shadow v1 – POS Grid
 * 
 * Fixed 4×6 grid layout (24 tiles exactly).
 * Renders tiles based on current category layout.
 */

import React from 'react';
import { CategoryTabs } from './CategoryTabs';
import { Tile } from './Tile';
import { useLayout, useMode } from '../../data/store';
import './POSGrid.css';

export function POSGrid() {
    const { currentLayout, activeCategory } = useLayout();
    const { isBuilder } = useMode();

    // Count stats
    const filledTiles = currentLayout.filter(t => t.productId !== null).length;
    const emptyTiles = 24 - filledTiles;

    return (
        <div className="pos-grid-container">
            <CategoryTabs />

            <div className="grid-wrapper">
                <div className="pos-grid">
                    {currentLayout.map((tile, index) => (
                        <Tile
                            key={`${activeCategory}-${index}`}
                            tile={tile}
                            position={index}
                        />
                    ))}
                </div>
            </div>

            <div className="grid-info">
                <span>
                    <strong>Grid:</strong> 4 × 6
                </span>
                <span>
                    <strong>Filled:</strong> {filledTiles}/24
                </span>
                <span>
                    <strong>Empty:</strong> {emptyTiles}
                </span>
                <span>
                    <strong>Mode:</strong> {isBuilder ? 'Builder' : 'Runtime'}
                </span>
            </div>
        </div>
    );
}

export default POSGrid;
