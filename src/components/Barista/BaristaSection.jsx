/**
 * POS Shadow v1 – Barista Section
 * 
 * Staff-facing tools with no pricing logic.
 * Contains:
 * - Announcements
 * - Drink Builds
 * - Task Checklist
 * - Inventory Checkoffs
 * - Shift Schedules
 */

import React, { useState } from 'react';
import {
    Megaphone,
    Coffee,
    CheckSquare,
    Package,
    Calendar,
    Plus,
    Check,
    X,
    Clock
} from 'lucide-react';
import './Barista.css';

const BARISTA_TABS = [
    { id: 'announcements', label: 'Announcements', icon: Megaphone },
    { id: 'drinks', label: 'Drink Builds', icon: Coffee },
    { id: 'tasks', label: 'Tasks', icon: CheckSquare },
    { id: 'inventory', label: 'Inventory', icon: Package },
    { id: 'schedule', label: 'Schedule', icon: Calendar }
];

export function BaristaSection() {
    const [activeTab, setActiveTab] = useState('announcements');

    return (
        <div className="barista-container">
            {/* Sidebar Navigation */}
            <aside className="barista-sidebar">
                <div className="sidebar-header">
                    <Coffee size={20} />
                    <span>Barista Hub</span>
                </div>
                <nav className="sidebar-nav">
                    {BARISTA_TABS.map(tab => {
                        const Icon = tab.icon;
                        return (
                            <button
                                key={tab.id}
                                className={`sidebar-tab ${activeTab === tab.id ? 'active' : ''}`}
                                onClick={() => setActiveTab(tab.id)}
                            >
                                <Icon size={18} />
                                {tab.label}
                            </button>
                        );
                    })}
                </nav>
            </aside>

            {/* Main Content */}
            <main className="barista-main">
                {activeTab === 'announcements' && <Announcements />}
                {activeTab === 'drinks' && <DrinkBuilds />}
                {activeTab === 'tasks' && <TaskChecklist />}
                {activeTab === 'inventory' && <InventoryCheckoff />}
                {activeTab === 'schedule' && <ShiftSchedule />}
            </main>
        </div>
    );
}

/* ============================================
   Announcements
   ============================================ */
function Announcements() {
    const [announcements, setAnnouncements] = useState(() => {
        const saved = localStorage.getItem('pos-shadow-announcements');
        return saved ? JSON.parse(saved) : [
            { id: 1, text: 'New oat milk arriving Tuesday', priority: 'normal', date: '2024-12-31' },
            { id: 2, text: 'Holiday hours: Closing at 3pm on Jan 1', priority: 'high', date: '2024-12-31' }
        ];
    });
    const [newAnnouncement, setNewAnnouncement] = useState('');

    const addAnnouncement = () => {
        if (!newAnnouncement.trim()) return;
        const updated = [
            { id: Date.now(), text: newAnnouncement, priority: 'normal', date: new Date().toISOString().split('T')[0] },
            ...announcements
        ];
        setAnnouncements(updated);
        localStorage.setItem('pos-shadow-announcements', JSON.stringify(updated));
        setNewAnnouncement('');
    };

    const removeAnnouncement = (id) => {
        const updated = announcements.filter(a => a.id !== id);
        setAnnouncements(updated);
        localStorage.setItem('pos-shadow-announcements', JSON.stringify(updated));
    };

    return (
        <div className="barista-panel">
            <h2><Megaphone size={20} /> Announcements</h2>

            <div className="input-row">
                <input
                    type="text"
                    value={newAnnouncement}
                    onChange={(e) => setNewAnnouncement(e.target.value)}
                    placeholder="Add new announcement..."
                    onKeyDown={(e) => e.key === 'Enter' && addAnnouncement()}
                />
                <button className="btn btn-primary" onClick={addAnnouncement}>
                    <Plus size={16} />
                </button>
            </div>

            <div className="list">
                {announcements.map(a => (
                    <div key={a.id} className={`list-item ${a.priority === 'high' ? 'priority-high' : ''}`}>
                        <span className="item-text">{a.text}</span>
                        <span className="item-date">{a.date}</span>
                        <button className="btn-icon" onClick={() => removeAnnouncement(a.id)}>
                            <X size={14} />
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
}

/* ============================================
   Drink Builds
   ============================================ */
function DrinkBuilds() {
    const [drinks] = useState([
        { id: 1, name: 'Cortado', steps: ['Double shot', '4oz steamed milk', 'Latte art'] },
        { id: 2, name: 'Flat White', steps: ['Double ristretto', '6oz microfoam', 'Thin layer foam'] },
        { id: 3, name: 'Americano', steps: ['Double shot', 'Hot water to 12oz', 'Room for cream'] },
        { id: 4, name: 'Pour Over', steps: ['Rinse filter', '22g coffee', '350g water', '3:30 total time'] }
    ]);

    return (
        <div className="barista-panel">
            <h2><Coffee size={20} /> Drink Builds</h2>

            <div className="drink-grid">
                {drinks.map(drink => (
                    <div key={drink.id} className="drink-card">
                        <h3>{drink.name}</h3>
                        <ol className="drink-steps">
                            {drink.steps.map((step, i) => (
                                <li key={i}>{step}</li>
                            ))}
                        </ol>
                    </div>
                ))}
            </div>
        </div>
    );
}

/* ============================================
   Task Checklist
   ============================================ */
function TaskChecklist() {
    const [tasks, setTasks] = useState(() => {
        const saved = localStorage.getItem('pos-shadow-tasks');
        return saved ? JSON.parse(saved) : [
            { id: 1, text: 'Wipe down espresso machine', done: false, shift: 'open' },
            { id: 2, text: 'Restock cups and lids', done: false, shift: 'mid' },
            { id: 3, text: 'Clean grinder hoppers', done: false, shift: 'close' },
            { id: 4, text: 'Check milk dates', done: true, shift: 'open' }
        ];
    });
    const [newTask, setNewTask] = useState('');

    const toggleTask = (id) => {
        const updated = tasks.map(t => t.id === id ? { ...t, done: !t.done } : t);
        setTasks(updated);
        localStorage.setItem('pos-shadow-tasks', JSON.stringify(updated));
    };

    const addTask = () => {
        if (!newTask.trim()) return;
        const updated = [...tasks, { id: Date.now(), text: newTask, done: false, shift: 'any' }];
        setTasks(updated);
        localStorage.setItem('pos-shadow-tasks', JSON.stringify(updated));
        setNewTask('');
    };

    return (
        <div className="barista-panel">
            <h2><CheckSquare size={20} /> Task Checklist</h2>

            <div className="input-row">
                <input
                    type="text"
                    value={newTask}
                    onChange={(e) => setNewTask(e.target.value)}
                    placeholder="Add new task..."
                    onKeyDown={(e) => e.key === 'Enter' && addTask()}
                />
                <button className="btn btn-primary" onClick={addTask}>
                    <Plus size={16} />
                </button>
            </div>

            <div className="list">
                {tasks.map(task => (
                    <div
                        key={task.id}
                        className={`list-item task-item ${task.done ? 'done' : ''}`}
                        onClick={() => toggleTask(task.id)}
                    >
                        <span className="task-check">
                            {task.done ? <Check size={16} /> : <span className="check-empty" />}
                        </span>
                        <span className="item-text">{task.text}</span>
                        <span className="task-shift">{task.shift}</span>
                    </div>
                ))}
            </div>
        </div>
    );
}

/* ============================================
   Inventory Checkoff
   ============================================ */
function InventoryCheckoff() {
    const [items, setItems] = useState(() => {
        const saved = localStorage.getItem('pos-shadow-inventory');
        return saved ? JSON.parse(saved) : [
            { id: 1, name: 'Oat Milk', checked: false, lastChecked: null },
            { id: 2, name: 'Whole Milk', checked: true, lastChecked: '2024-12-31' },
            { id: 3, name: 'Espresso Beans', checked: false, lastChecked: null },
            { id: 4, name: 'Paper Cups (12oz)', checked: true, lastChecked: '2024-12-31' },
            { id: 5, name: 'Lids (12oz)', checked: false, lastChecked: null }
        ];
    });

    const toggleItem = (id) => {
        const updated = items.map(item => {
            if (item.id === id) {
                return {
                    ...item,
                    checked: !item.checked,
                    lastChecked: !item.checked ? new Date().toISOString().split('T')[0] : item.lastChecked
                };
            }
            return item;
        });
        setItems(updated);
        localStorage.setItem('pos-shadow-inventory', JSON.stringify(updated));
    };

    return (
        <div className="barista-panel">
            <h2><Package size={20} /> Inventory Checkoff</h2>

            <div className="list">
                {items.map(item => (
                    <div
                        key={item.id}
                        className={`list-item inventory-item ${item.checked ? 'checked' : ''}`}
                        onClick={() => toggleItem(item.id)}
                    >
                        <span className="task-check">
                            {item.checked ? <Check size={16} /> : <span className="check-empty" />}
                        </span>
                        <span className="item-text">{item.name}</span>
                        {item.lastChecked && (
                            <span className="item-date">Last: {item.lastChecked}</span>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
}

/* ============================================
   Shift Schedule
   ============================================ */
function ShiftSchedule() {
    const [schedule] = useState([
        { day: 'Monday', shifts: [{ time: '6am-2pm', name: 'Alex' }, { time: '2pm-10pm', name: 'Jordan' }] },
        { day: 'Tuesday', shifts: [{ time: '6am-2pm', name: 'Sam' }, { time: '2pm-10pm', name: 'Alex' }] },
        { day: 'Wednesday', shifts: [{ time: '6am-2pm', name: 'Jordan' }, { time: '2pm-10pm', name: 'Sam' }] },
        { day: 'Thursday', shifts: [{ time: '6am-2pm', name: 'Alex' }, { time: '2pm-10pm', name: 'Jordan' }] },
        { day: 'Friday', shifts: [{ time: '6am-2pm', name: 'Sam' }, { time: '2pm-10pm', name: 'Alex' }] }
    ]);

    return (
        <div className="barista-panel">
            <h2><Calendar size={20} /> Shift Schedule</h2>

            <div className="schedule-grid">
                {schedule.map(day => (
                    <div key={day.day} className="schedule-day">
                        <h3>{day.day}</h3>
                        {day.shifts.map((shift, i) => (
                            <div key={i} className="shift-slot">
                                <Clock size={14} />
                                <span className="shift-time">{shift.time}</span>
                                <span className="shift-name">{shift.name}</span>
                            </div>
                        ))}
                    </div>
                ))}
            </div>
        </div>
    );
}

export default BaristaSection;
