import React from 'react';
import { Calendar, Bell, Sparkles, TrendingUp, Lightbulb } from 'lucide-react';
import './Home.css';

export const HomeSection = () => {
    const today = new Date().toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });

    const schedule = [
        { day: 'Today', shift: '08:00 AM - 04:00 PM', role: 'Barista (Opening)' },
        { day: 'Tomorrow', shift: '10:00 AM - 06:00 PM', role: 'Floor Lead' },
        { day: 'Saturday', shift: 'OFF', role: '-' }
    ];

    const announcements = [
        { id: 1, title: 'Holiday Hours', content: 'We will be closing at 2 PM on New Years Eve. Please ensure closing checklists are started by noon.', type: 'urgent' },
        { id: 2, title: 'New Oat Milk Vendor', content: 'Switching to Minor Figures starting Friday. Note the different frothing profile.', type: 'standard' }
    ];

    const upsells = [
        { item: 'Double Shot', benefit: 'Increases caffeine kick + $1.50 margin', tip: 'Mention it to customers ordering small lattes.' },
        { item: 'House Granola', benefit: 'Fresh batch today', tip: 'Pairs perfectly with the new seasonal honey latte.' }
    ];

    return (
        <div className="home-dashboard">
            <header className="home-header">
                <h1>Welcome Back</h1>
                <p className="current-date">{today}</p>
            </header>

            <div className="home-grid">
                {/* Schedule Card */}
                <section className="dashboard-card schedule-card">
                    <div className="card-header">
                        <Calendar size={20} className="icon-gold" />
                        <h2>Your Schedule</h2>
                    </div>
                    <div className="card-content">
                        {schedule.map((item, index) => (
                            <div key={index} className="schedule-item">
                                <span className="day">{item.day}</span>
                                <div className="shift-info">
                                    <span className="time">{item.shift}</span>
                                    <span className="role">{item.role}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>

                {/* Announcement Board */}
                <section className="dashboard-card announcements-card">
                    <div className="card-header">
                        <Bell size={20} className="icon-blue" />
                        <h2>Announcement Board</h2>
                    </div>
                    <div className="card-content">
                        {announcements.map(item => (
                            <div key={item.id} className={`announcement-item ${item.type}`}>
                                <h3>{item.title}</h3>
                                <p>{item.content}</p>
                            </div>
                        ))}
                    </div>
                </section>

                {/* What's New & Upsell */}
                <div className="card-column">
                    <section className="dashboard-card whats-new-card">
                        <div className="card-header">
                            <Sparkles size={20} className="icon-purple" />
                            <h2>What's New</h2>
                        </div>
                        <div className="card-content">
                            <p><strong>POS Update:</strong> RSP Calculator now includes shipping cost estimates.</p>
                            <p><strong>Seasonals:</strong> Winter Spice Latte is now official.</p>
                        </div>
                    </section>

                    <section className="dashboard-card upsell-card">
                        <div className="card-header">
                            <TrendingUp size={20} className="icon-green" />
                            <h2>Daily Upsell Focus</h2>
                        </div>
                        <div className="card-content">
                            {upsells.map((upsell, index) => (
                                <div key={index} className="upsell-item">
                                    <div className="upsell-title">
                                        <strong>{upsell.item}</strong>
                                        <span className="benefit">{upsell.benefit}</span>
                                    </div>
                                    <p className="tip">{upsell.tip}</p>
                                </div>
                            ))}
                        </div>
                    </section>
                </div>

                {/* Admin Tips & Tricks */}
                <section className="dashboard-card tips-card full-width">
                    <div className="card-header">
                        <Lightbulb size={20} className="icon-orange" />
                        <h2>Strategic Tips & Tricks</h2>
                    </div>
                    <div className="card-content flex-row">
                        <div className="tip-box">
                            <h4>Batch Prep Efficiency</h4>
                            <p>Always prep cold brew concentrate 24 hours in advance. Running out mid-shift creates immediate friction for specialty orders.</p>
                        </div>
                        <div className="tip-box">
                            <h4>Margin Protection</h4>
                            <p>Check the RSP Calculator before approving any discount requests over 15%. Protecting the "Perk" margin is priority #1.</p>
                        </div>
                    </div>
                </section>
            </div>
        </div>
    );
};
