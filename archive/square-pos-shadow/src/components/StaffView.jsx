import React from 'react';

export function StaffView({ data }) {
    // Filter where Active = Y
    const activeItems = data
        .filter(d => d.active === 'Y')
        .sort((a, b) => {
            // Sort by Page -> Row -> Col
            if (a.page !== b.page) return a.page.localeCompare(b.page);
            if (a.row !== b.row) return a.row - b.row;
            return a.col - b.col;
        });

    return (
        <div className="pos-grid-container">
            <div className="grid-controls">
                <div className="grid-stats">
                    Showing {activeItems.length} active tiles (Staff View)
                </div>
            </div>
            <div className="table-wrapper">
                <table className="pos-grid-table">
                    <thead>
                        <tr>
                            <th>Page</th>
                            <th>Tile Label</th>
                            <th>Price Override</th>
                            <th>Notes</th>
                        </tr>
                    </thead>
                    <tbody>
                        {activeItems.map(row => (
                            <tr key={row.id}>
                                <td className="read-only">{row.page}</td>
                                <td className="read-only">{row.tileLabel || '(No Label)'}</td>
                                <td className="read-only">{row.priceOverride}</td>
                                <td className="read-only">{row.notes}</td>
                            </tr>
                        ))}
                        {activeItems.length === 0 && (
                            <tr>
                                <td colSpan={4} style={{ textAlign: 'center', padding: 20, color: '#999' }}>
                                    No active tiles found. Mark tiles as Active = 'Y' in POS_GRID.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
