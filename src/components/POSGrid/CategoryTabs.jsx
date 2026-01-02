/**
 * POS Shadow v1 – Category Tabs
 * 
 * Square-faithful tab navigation for POS categories.
 */

import React from 'react';
import { CATEGORIES } from '../../data/seedData';
import { useLayout } from '../../data/store';

export function CategoryTabs() {
    const { activeCategory, setCategory } = useLayout();

    return (
        <div className="category-tabs">
            {CATEGORIES.map(cat => (
                <button
                    key={cat.id}
                    className={`category-tab ${activeCategory === cat.id ? 'active' : ''}`}
                    onClick={() => setCategory(cat.id)}
                >
                    {cat.name}
                </button>
            ))}
        </div>
    );
}

export default CategoryTabs;
