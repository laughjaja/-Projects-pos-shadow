import React, { useState } from 'react';
import { Save } from 'lucide-react';
import './PosGrid.css';

export function PosGrid({ data, onUpdate }) {
    const [filterPage, setFilterPage] = useState('ALL');

    const pages = ['ALL', ...new Set(data.map(d => d.page))];

    const filteredData = filterPage === 'ALL'
        ? data
        : data.filter(d => d.page === filterPage);

    const handleInputChange = (id, field, value) => {
        onUpdate(id, field, value);
    };

    return (
        <div className="pos-grid-container">
            <div className="grid-controls">
                <label>Filter by Page: </label>
                <select value={filterPage} onChange={e => setFilterPage(e.target.value)}>
                    {pages.map(p => <option key={p} value={p}>{p}</option>)}
                </select>
                <div className="grid-stats">
                    Showing {filteredData.length} tiles
                </div>
            </div>

            <div className="table-wrapper">
                <table className="pos-grid-table">
                    <thead>
                        <tr>
                            <th>Page</th>
                            <th>Row</th>
                            <th>Col</th>
                            <th>Tile Size</th>
                            <th>Tile Label</th>
                            <th>Square Item Name</th>
                            <th>Category</th>
                            <th>Modifiers Needed</th>
                            <th>Default Size</th>
                            <th>Price Override</th>
                            <th>Active</th>
                            <th>Notes</th>
                            <th>Last Updated</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredData.map((row) => (
                            <tr key={row.id} className={row.active === 'Y' ? 'active-row' : 'inactive-row'}>
                                <td className="read-only">{row.page}</td>
                                <td className="read-only">{row.row}</td>
                                <td className="read-only">{row.col}</td>
                                <td>
                                    <select
                                        value={row.tileSize}
                                        onChange={e => handleInputChange(row.id, 'tileSize', e.target.value)}
                                    >
                                        <option value="">-</option>
                                        <option value="S">S (1x1)</option>
                                        <option value="W">W (2x1)</option>
                                        <option value="T">T (1x2)</option>
                                    </select>
                                </td>
                                <td><input type="text" value={row.tileLabel} onChange={e => handleInputChange(row.id, 'tileLabel', e.target.value)} /></td>
                                <td><input type="text" value={row.squareItemName} onChange={e => handleInputChange(row.id, 'squareItemName', e.target.value)} /></td>
                                <td><input type="text" value={row.category} onChange={e => handleInputChange(row.id, 'category', e.target.value)} /></td>
                                <td><input type="text" value={row.modifiersNeeded} onChange={e => handleInputChange(row.id, 'modifiersNeeded', e.target.value)} /></td>
                                <td><input type="text" value={row.defaultSize} onChange={e => handleInputChange(row.id, 'defaultSize', e.target.value)} /></td>
                                <td><input type="text" value={row.priceOverride} onChange={e => handleInputChange(row.id, 'priceOverride', e.target.value)} /></td>
                                <td>
                                    <select value={row.active} onChange={e => handleInputChange(row.id, 'active', e.target.value)}>
                                        <option value="">-</option>
                                        <option value="Y">Y</option>
                                        <option value="N">N</option>
                                    </select>
                                </td>
                                <td><input type="text" value={row.notes} onChange={e => handleInputChange(row.id, 'notes', e.target.value)} /></td>
                                <td className="read-only timestamp">{row.lastUpdated}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
