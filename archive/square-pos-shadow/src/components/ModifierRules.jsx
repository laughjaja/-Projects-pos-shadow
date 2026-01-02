import React from 'react';
import { Plus, Trash2 } from 'lucide-react';

export function ModifierRules({ data, setData }) {
    const handleChange = (id, field, value) => {
        setData(prev => prev.map(item =>
            item.id === id ? { ...item, [field]: value } : item
        ));
    };

    const handleAdd = () => {
        const newId = Date.now();
        setData([...data, {
            id: newId,
            itemName: '',
            modifierGroup: '',
            required: 'N',
            defaultOption: '',
            upcharge: '',
            notes: ''
        }]);
    };

    const handleDelete = (id) => {
        if (window.confirm('Delete this rule?')) {
            setData(data.filter(d => d.id !== id));
        }
    };

    return (
        <div className="pos-grid-container">
            <div className="grid-controls">
                <button onClick={handleAdd} style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                    <Plus size={16} /> Add Rule
                </button>
            </div>
            <div className="table-wrapper">
                <table className="pos-grid-table">
                    <thead>
                        <tr>
                            <th>Item Name</th>
                            <th>Modifier Group</th>
                            <th>Required (Y/N)</th>
                            <th>Default Option</th>
                            <th>Upcharge</th>
                            <th>Notes</th>
                            <th style={{ width: 50 }}>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {data.map(row => (
                            <tr key={row.id}>
                                <td><input type="text" value={row.itemName} onChange={e => handleChange(row.id, 'itemName', e.target.value)} /></td>
                                <td><input type="text" value={row.modifierGroup} onChange={e => handleChange(row.id, 'modifierGroup', e.target.value)} /></td>
                                <td>
                                    <select value={row.required} onChange={e => handleChange(row.id, 'required', e.target.value)}>
                                        <option value="Y">Y</option>
                                        <option value="N">N</option>
                                    </select>
                                </td>
                                <td><input type="text" value={row.defaultOption} onChange={e => handleChange(row.id, 'defaultOption', e.target.value)} /></td>
                                <td><input type="text" value={row.upcharge} onChange={e => handleChange(row.id, 'upcharge', e.target.value)} /></td>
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
