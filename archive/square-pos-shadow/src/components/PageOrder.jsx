import React from 'react';
import { Plus, Trash2 } from 'lucide-react';

export function PageOrder({ data, setData }) {
    const handleChange = (id, field, value) => {
        setData(prev => prev.map(item =>
            item.id === id ? { ...item, [field]: value } : item
        ));
    };

    const handleAdd = () => {
        const newId = Math.max(...data.map(d => d.id), 0) + 1;
        setData([...data, {
            id: newId,
            order: data.length + 1,
            pageName: '',
            purpose: '',
            maxTiles: 30,
            notes: ''
        }]);
    };

    const handleDelete = (id) => {
        if (window.confirm('Delete this page order row?')) {
            setData(data.filter(d => d.id !== id));
        }
    };

    return (
        <div className="pos-grid-container">
            <div className="grid-controls">
                <button onClick={handleAdd} style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                    <Plus size={16} /> Add Page
                </button>
            </div>
            <div className="table-wrapper">
                <table className="pos-grid-table">
                    <thead>
                        <tr>
                            <th>Order</th>
                            <th>Page Name</th>
                            <th>Purpose</th>
                            <th>Max Tiles</th>
                            <th>Notes</th>
                            <th style={{ width: 50 }}>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {data.map(row => (
                            <tr key={row.id}>
                                <td><input type="number" value={row.order} onChange={e => handleChange(row.id, 'order', e.target.value)} /></td>
                                <td><input type="text" value={row.pageName} onChange={e => handleChange(row.id, 'pageName', e.target.value)} /></td>
                                <td><input type="text" value={row.purpose} onChange={e => handleChange(row.id, 'purpose', e.target.value)} /></td>
                                <td><input type="number" value={row.maxTiles} onChange={e => handleChange(row.id, 'maxTiles', e.target.value)} /></td>
                                <td><input type="text" value={row.notes} onChange={e => handleChange(row.id, 'notes', e.target.value)} /></td>
                                <td>
                                    <button onClick={() => handleDelete(row.id)} title="Delete" style={{ border: 'none', background: 'transparent', cursor: 'pointer', color: '#cc0000' }}>
                                        <Trash2 size={16} />
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
