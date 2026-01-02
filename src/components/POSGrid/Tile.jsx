/**
 * POS Shadow v1 – Tile Component
 * 
 * Individual tile in the 4x6 POS grid.
 * Supports empty, product, and action tile types.
 */

import React from 'react';
import { useMode, useProducts, useLayout } from '../../data/store';

export function Tile({ tile, position }) {
    const { isBuilder, isRuntime } = useMode();
    const { products } = useProducts();
    const { selectedTile, selectTile, activeCategory } = useLayout();

    const { productId, tileType } = tile;
    const product = productId ? products[productId] : null;
    const isSelected = selectedTile?.position === position && selectedTile?.category === activeCategory;

    const modeClass = isBuilder ? 'builder-mode' : 'runtime-mode';

    const handleClick = () => {
        if (isRuntime) return;
        selectTile({ position, category: activeCategory, tile });
    };

    // Empty tile
    if (tileType === 'empty' || !productId) {
        return (
            <div
                className={`tile tile-empty ${modeClass} ${isSelected ? 'selected' : ''}`}
                onClick={handleClick}
            >
                {isBuilder && <span className="tile-empty-icon">+</span>}
            </div>
        );
    }

    // Action/System tile (no color, neutral)
    if (tileType === 'action') {
        return (
            <div
                className={`tile tile-action ${modeClass} ${isSelected ? 'selected' : ''}`}
                onClick={handleClick}
            >
                <span className="tile-action-label">{product?.displayName || product?.name || 'Action'}</span>
            </div>
        );
    }

    // Product tile (text only)
    return (
        <div
            className={`tile tile-product ${modeClass} ${isSelected ? 'selected' : ''}`}
            onClick={handleClick}
        >
            <span className="tile-product-name">
                {product?.displayName || product?.name || 'Unnamed'}
            </span>
        </div>
    );
}

export default Tile;
