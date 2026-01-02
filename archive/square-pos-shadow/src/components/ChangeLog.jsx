import React from 'react';

export function ChangeLog({ data }) {
    return (
        <div className="pos-grid-container">
            <div className="grid-controls">
                <div className="grid-stats">
                    {data.length} change records
                </div>
            </div>
            <div className="table-wrapper">
                <table className="pos-grid-table">
                    <thead>
                        <tr>
                            <th>Date</th>
                            <th>Changed By</th>
                            <th>Page</th>
                            <th>Tile Label</th>
                            <th>Change Type</th>
                            <th>Old Value</th>
                            <th>New Value</th>
                            <th>Reason</th>
                        </tr>
                    </thead>
                    <tbody>
                        {data.map(row => (
                            <tr key={row.id}>
                                <td className="read-only">{row.date}</td>
                                <td className="read-only">{row.changedBy}</td>
                                <td className="read-only">{row.page}</td>
                                <td className="read-only">{row.tileLabel}</td>
                                <td className="read-only">{row.changeType}</td>
                                <td className="read-only" style={{ color: '#d9534f' }}>{row.oldValue}</td>
                                <td className="read-only" style={{ color: '#5cb85c' }}>{row.newValue}</td>
                                <td className="read-only">{row.reason}</td>
                            </tr>
                        ))}
                        {data.length === 0 && (
                            <tr>
                                <td colSpan={8} style={{ textAlign: 'center', padding: 20, color: '#999' }}>
                                    No changes recorded yet.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
