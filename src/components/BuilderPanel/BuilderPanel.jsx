/**
 * POS Shadow v1 – Builder Panel
 * 
 * Right sidebar for Builder Mode.
 * Contains ONLY:
 * - Mode toggle (Builder/Runtime)
 * - Product Intake (data capture only)
 * - Product list for tile assignment
 * 
 * ❌ NO RSP Calculator (moved to Admin)
 * ❌ NO Sales Structure (moved to Admin)
 * ❌ NO pricing logic
 */

import React from 'react';
import { ModeToggle } from './ModeToggle';
import { ProductIntake } from './ProductIntake';
import { useMode, useProducts, useLayout } from '../../data/store';
import { Grid, Package, Trash2 } from 'lucide-react';
import './BuilderPanel.css';

export function BuilderPanel() {
    const { isBuilder } = useMode();
    const { products, productList } = useProducts();
    const { selectedTile, activeCategory, clearTile, assignTile } = useLayout();

    // Get current tile's product data if selected
    const tileProduct = selectedTile?.tile?.productId
        ? products[selectedTile.tile.productId]
        : null;

    const handleAssignToTile = (productId) => {
        if (selectedTile) {
            assignTile(activeCategory, selectedTile.position, productId, 'product');
        }
    };

    const handleClearTile = () => {
        if (selectedTile) {
            clearTile(activeCategory, selectedTile.position);
        }
    };

    return (
        <div className="builder-panel">
            <div className="panel-header">
                <span className="panel-title">POS Shadow</span>
                <ModeToggle />
            </div>

            <div className="panel-content">
                {isBuilder ? (
                    <>
                        {/* Selected Tile Info */}
                        {selectedTile && (
                            <div className="selected-tile-info">
                                <h4>
                                    <Grid size={14} style={{ marginRight: '6px' }} />
                                    Tile Selected: Position {selectedTile.position + 1}
                                </h4>
                                {tileProduct ? (
                                    <p>
                                        <strong>{tileProduct.displayName || tileProduct.name}</strong>
                                        <button
                                            className="btn btn-secondary"
                                            style={{ marginLeft: '8px', padding: '4px 8px', fontSize: '11px' }}
                                            onClick={handleClearTile}
                                        >
                                            <Trash2 size={12} /> Clear
                                        </button>
                                    </p>
                                ) : (
                                    <p>Empty tile - Select a product below to assign</p>
                                )}
                            </div>
                        )}

                        {/* Existing Products - for tile assignment */}
                        {selectedTile && !tileProduct && productList.length > 0 && (
                            <div className="panel-section">
                                <h3 className="section-title">Existing Products</h3>
                                <div className="product-list">
                                    {productList.map(product => (
                                        <div
                                            key={product.id}
                                            className="product-list-item"
                                            onClick={() => handleAssignToTile(product.id)}
                                        >
                                            <span className="product-list-name">
                                                {product.displayName || product.name}
                                            </span>
                                            {product.retailPrice && (
                                                <span className="product-list-price">
                                                    ${product.retailPrice.toFixed(2)}
                                                </span>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Product Intake - Data capture only */}
                        <ProductIntake />
                    </>
                ) : (
                    <div className="no-selection">
                        <Package size={48} className="no-selection-icon" />
                        <p className="no-selection-text">Runtime Mode</p>
                        <p style={{ fontSize: '12px', color: 'var(--color-text-muted)', marginTop: '8px' }}>
                            Switch to Builder Mode to edit layout
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
}

export default BuilderPanel;
