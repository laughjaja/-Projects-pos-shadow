/**
 * POS Shadow v1 – Product Intake
 * 
 * DATA CAPTURE ONLY - No pricing logic here.
 * Creates raw product records.
 * 
 * ❌ NO margin calculation
 * ❌ NO suggested retail
 * ❌ NO rounding rules
 * ❌ NO discount logic
 * ❌ NO labor logic
 */

import React, { useState, useEffect } from 'react';
import { Upload, Package } from 'lucide-react';
import { UNIT_TYPES } from '../../data/seedData';
import { useProducts, useLayout } from '../../data/store';

export function ProductIntake() {
    const { addProduct, updateProduct, products, selectedProduct, selectProduct } = useProducts();
    const { selectedTile, assignTile, activeCategory } = useLayout();

    const [formData, setFormData] = useState({
        name: '',
        displayName: '',
        unitType: 'per ea',
        freeShipping: false,
        wholesalePrice: '',
        packagingCost: ''
    });

    // Load product data when editing
    useEffect(() => {
        if (selectedProduct && products[selectedProduct]) {
            const p = products[selectedProduct];
            setFormData({
                name: p.name || '',
                displayName: p.displayName || '',
                unitType: p.unitType || 'per ea',
                freeShipping: p.freeShipping || false,
                wholesalePrice: p.wholesalePrice || '',
                packagingCost: p.packagingCost || ''
            });
        }
    }, [selectedProduct, products]);

    const handleChange = (field, value) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        if (!formData.name.trim()) return;

        // Raw product data - NO pricing calculations
        const productData = {
            name: formData.name.trim(),
            displayName: formData.displayName.trim() || formData.name.trim(),
            unitType: formData.unitType,
            freeShipping: formData.freeShipping,
            wholesalePrice: parseFloat(formData.wholesalePrice) || 0,
            packagingCost: parseFloat(formData.packagingCost) || 0,
            // Retail price comes from Admin-attached pricing profile later
            retailPrice: null,
            pricingProfileId: null
        };

        if (selectedProduct) {
            // Update existing product
            updateProduct(selectedProduct, productData);
        } else {
            // Create new product
            const newProduct = {
                id: `prod_${Date.now()}`,
                ...productData,
                category: activeCategory,
                createdAt: new Date().toISOString()
            };
            addProduct(newProduct);

            // If a tile is selected, assign this product to it
            if (selectedTile) {
                assignTile(activeCategory, selectedTile.position, newProduct.id, 'product');
            }
        }

        // Reset form
        resetForm();
    };

    const resetForm = () => {
        setFormData({
            name: '',
            displayName: '',
            unitType: 'per ea',
            freeShipping: false,
            wholesalePrice: '',
            packagingCost: ''
        });
        selectProduct(null);
    };

    return (
        <div className="panel-section">
            <h3 className="section-title">
                <Package size={14} style={{ marginRight: '6px' }} />
                Product Intake
            </h3>

            <form onSubmit={handleSubmit}>
                {/* Product Name */}
                <div className="form-group">
                    <label>Product Name *</label>
                    <input
                        type="text"
                        value={formData.name}
                        onChange={(e) => handleChange('name', e.target.value)}
                        placeholder="e.g., Ethiopia Yirgacheffe"
                        required
                    />
                </div>

                {/* Custom Display Name */}
                <div className="form-group">
                    <label>Custom Display Name</label>
                    <input
                        type="text"
                        value={formData.displayName}
                        onChange={(e) => handleChange('displayName', e.target.value)}
                        placeholder="Short name for POS tile"
                    />
                </div>

                {/* Unit Type */}
                <div className="form-group">
                    <label>Unit Type</label>
                    <select
                        value={formData.unitType}
                        onChange={(e) => handleChange('unitType', e.target.value)}
                    >
                        {UNIT_TYPES.map(ut => (
                            <option key={ut.value} value={ut.value}>{ut.label}</option>
                        ))}
                    </select>
                </div>

                {/* Free Shipping */}
                <div className="form-group">
                    <div className="checkbox-group">
                        <input
                            type="checkbox"
                            id="freeShipping"
                            checked={formData.freeShipping}
                            onChange={(e) => handleChange('freeShipping', e.target.checked)}
                        />
                        <label htmlFor="freeShipping">Free Shipping?</label>
                    </div>
                </div>

                {/* Image/Invoice Upload */}
                <div className="form-group">
                    <label>Product Source</label>
                    <div className="file-upload">
                        <div className="file-upload-icon">
                            <Upload size={24} />
                        </div>
                        <div className="file-upload-text">
                            Drop image/invoice or click to upload
                        </div>
                    </div>
                </div>

                {/* Vendor Wholesale Price (raw input) */}
                <div className="form-row">
                    <div className="form-group">
                        <label>Vendor Wholesale Price</label>
                        <input
                            type="number"
                            step="0.01"
                            min="0"
                            value={formData.wholesalePrice}
                            onChange={(e) => handleChange('wholesalePrice', e.target.value)}
                            placeholder="0.00"
                        />
                    </div>
                    <div className="form-group">
                        <label>Packaging Cost</label>
                        <input
                            type="number"
                            step="0.01"
                            min="0"
                            value={formData.packagingCost}
                            onChange={(e) => handleChange('packagingCost', e.target.value)}
                            placeholder="0.00"
                        />
                    </div>
                </div>

                {/* Actions */}
                <div style={{ display: 'flex', gap: '8px', marginTop: '16px' }}>
                    <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                        {selectedProduct ? 'Update Product' : 'Create Product'}
                    </button>
                    {(selectedProduct || formData.name) && (
                        <button type="button" className="btn btn-secondary" onClick={resetForm}>
                            Clear
                        </button>
                    )}
                </div>
            </form>
        </div>
    );
}

export default ProductIntake;
