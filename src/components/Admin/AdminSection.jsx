/**
 * POS Shadow v1 – Admin Section
 * 
 * Password-protected admin area containing RSP Calculator.
 * Completely isolated from POS grid - no tile awareness.
 * Creates pricing profiles that can be attached to products later.
 */

import React, { useState } from 'react';
import { Lock, Unlock, Calculator, DollarSign, AlertTriangle } from 'lucide-react';
import { calculateRSP } from '../../data/rspEngine';
import { UNIT_TYPES, PRICE_FORMATS } from '../../data/seedData';
import './Admin.css';

// Simple password - in production would be hashed/server-validated
const ADMIN_PASSWORD = 'admin';

export function AdminSection() {
    const [isUnlocked, setIsUnlocked] = useState(false);
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');

    const handleUnlock = (e) => {
        e.preventDefault();
        if (password === ADMIN_PASSWORD) {
            setIsUnlocked(true);
            setError('');
        } else {
            setError('Incorrect password');
        }
    };

    if (!isUnlocked) {
        return (
            <div className="admin-locked">
                <div className="lock-card">
                    <Lock size={48} />
                    <h2>Admin Access Required</h2>
                    <p>Enter password to access RSP Calculator</p>
                    <form onSubmit={handleUnlock}>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Password"
                            autoFocus
                        />
                        {error && <div className="error-message">{error}</div>}
                        <button type="submit" className="btn btn-primary">
                            <Unlock size={16} />
                            Unlock
                        </button>
                    </form>
                </div>
            </div>
        );
    }

    return (
        <div className="admin-container">
            <div className="admin-header">
                <h1>
                    <Calculator size={24} />
                    RSP Calculator
                </h1>
                <button className="btn btn-secondary" onClick={() => setIsUnlocked(false)}>
                    <Lock size={14} />
                    Lock
                </button>
            </div>
            <div className="admin-content">
                <RSPCalculator />
            </div>
        </div>
    );
}

/**
 * RSP Calculator - Isolated pricing engine
 * No knowledge of grid or tiles
 * Creates pricing profiles independently
 */
function RSPCalculator() {
    const [inputs, setInputs] = useState({
        wholesalePrice: '',
        packagingCost: '',
        freeShipping: false,
        unitType: 'per ea',
        preferredFormat: 'auto'
    });

    const [result, setResult] = useState(null);
    const [savedProfiles, setSavedProfiles] = useState(() => {
        const saved = localStorage.getItem('pos-shadow-pricing-profiles');
        return saved ? JSON.parse(saved) : [];
    });

    const handleChange = (field, value) => {
        setInputs(prev => ({ ...prev, [field]: value }));
        setResult(null); // Clear result when inputs change
    };

    const handleCalculate = () => {
        if (!inputs.wholesalePrice || parseFloat(inputs.wholesalePrice) <= 0) {
            return;
        }
        const rspResult = calculateRSP({
            wholesalePrice: parseFloat(inputs.wholesalePrice),
            packagingCost: parseFloat(inputs.packagingCost) || 0,
            freeShipping: inputs.freeShipping,
            unitType: inputs.unitType,
            preferredFormat: inputs.preferredFormat
        });
        setResult(rspResult);
    };

    const handleSaveProfile = () => {
        if (!result) return;

        const profile = {
            id: `profile_${Date.now()}`,
            createdAt: new Date().toISOString(),
            inputs: { ...inputs },
            suggestedPrice: result.suggestedPrice,
            margin: result.margin,
            breakEven: result.breakEven
        };

        const updated = [profile, ...savedProfiles];
        setSavedProfiles(updated);
        localStorage.setItem('pos-shadow-pricing-profiles', JSON.stringify(updated));
    };

    const formatCurrency = (value) => {
        return new Intl.NumberFormat('en-CA', {
            style: 'currency',
            currency: 'CAD'
        }).format(value);
    };

    return (
        <div className="rsp-calculator">
            <div className="calculator-grid">
                {/* Inputs Column */}
                <div className="calculator-inputs">
                    <h3>Pricing Inputs</h3>

                    <div className="form-group">
                        <label>Vendor Wholesale Price *</label>
                        <input
                            type="number"
                            step="0.01"
                            min="0"
                            value={inputs.wholesalePrice}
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
                            value={inputs.packagingCost}
                            onChange={(e) => handleChange('packagingCost', e.target.value)}
                            placeholder="0.00"
                        />
                    </div>

                    <div className="form-group">
                        <label>Unit Type</label>
                        <select
                            value={inputs.unitType}
                            onChange={(e) => handleChange('unitType', e.target.value)}
                        >
                            {UNIT_TYPES.map(ut => (
                                <option key={ut.value} value={ut.value}>{ut.label}</option>
                            ))}
                        </select>
                    </div>

                    <div className="form-group">
                        <div className="checkbox-group">
                            <input
                                type="checkbox"
                                id="freeShipping"
                                checked={inputs.freeShipping}
                                onChange={(e) => handleChange('freeShipping', e.target.checked)}
                            />
                            <label htmlFor="freeShipping">Include Free Shipping</label>
                        </div>
                    </div>

                    <div className="form-group">
                        <label>Pricing Style</label>
                        <select
                            value={inputs.preferredFormat}
                            onChange={(e) => handleChange('preferredFormat', e.target.value)}
                        >
                            {PRICE_FORMATS.map(pf => (
                                <option key={pf.value} value={pf.value}>{pf.label}</option>
                            ))}
                        </select>
                    </div>

                    <button
                        className="btn btn-primary btn-calculate"
                        onClick={handleCalculate}
                        disabled={!inputs.wholesalePrice}
                    >
                        <Calculator size={16} />
                        Calculate RSP
                    </button>
                </div>

                {/* Results Column */}
                <div className="calculator-results">
                    <h3>Pricing Results</h3>

                    {result ? (
                        <>
                            <div className="rsp-suggested-price">
                                <div className="label">Suggested Retail Price</div>
                                <div className="price">{formatCurrency(result.suggestedPrice)}</div>
                            </div>

                            <div className="rsp-metrics">
                                <div className="metric">
                                    <span className="metric-label">Margin</span>
                                    <span className={`metric-value ${result.margin >= 50 ? 'success' : result.margin >= 35 ? 'warning' : 'danger'}`}>
                                        {result.margin}%
                                    </span>
                                </div>

                                <div className="metric">
                                    <span className="metric-label">Break-Even</span>
                                    <span className="metric-value">{formatCurrency(result.breakEven)}</span>
                                </div>

                                <div className="metric">
                                    <span className="metric-label">Max Safe Discount</span>
                                    <span className={`metric-value ${result.maxDiscount >= 20 ? 'success' : result.maxDiscount >= 10 ? 'warning' : 'danger'}`}>
                                        {result.maxDiscount}%
                                    </span>
                                </div>

                                <div className="metric">
                                    <span className="metric-label">Free Shipping Viable</span>
                                    <span className={`metric-value ${result.freeShippingViable ? 'success' : 'warning'}`}>
                                        {result.freeShippingViable ? 'Yes' : 'No'}
                                    </span>
                                </div>
                            </div>

                            {result.warnings.length > 0 && (
                                <div className="rsp-warnings">
                                    {result.warnings.map((warning, index) => (
                                        <div key={index} className={`rsp-warning ${warning.type}`}>
                                            <AlertTriangle size={16} />
                                            <span>{warning.message}</span>
                                        </div>
                                    ))}
                                </div>
                            )}

                            <button className="btn btn-secondary btn-save" onClick={handleSaveProfile}>
                                Save Pricing Profile
                            </button>
                        </>
                    ) : (
                        <div className="no-result">
                            <DollarSign size={48} />
                            <p>Enter wholesale price and click Calculate</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Saved Profiles */}
            {savedProfiles.length > 0 && (
                <div className="saved-profiles">
                    <h3>Saved Pricing Profiles</h3>
                    <div className="profiles-list">
                        {savedProfiles.slice(0, 5).map(profile => (
                            <div key={profile.id} className="profile-item">
                                <div className="profile-price">{formatCurrency(profile.suggestedPrice)}</div>
                                <div className="profile-details">
                                    <span>Wholesale: {formatCurrency(parseFloat(profile.inputs.wholesalePrice))}</span>
                                    <span>Margin: {profile.margin}%</span>
                                    <span>{profile.inputs.unitType}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}

export default AdminSection;
