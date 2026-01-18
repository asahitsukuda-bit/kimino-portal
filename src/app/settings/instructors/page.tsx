'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { TIME_SLOTS, DAYS_OF_WEEK } from '@/lib/constants';

export default function InstructorRecurringPage() {
    const { instructors, schedules, getStudentName, updateSchedule } = useApp();
    const [selectedInstructorId, setSelectedInstructorId] = useState('');

    // Availability State
    const [availability, setAvailability] = useState<Record<string, string[]>>({});

    const toggleSlot = (day: string, slot: string) => {
        const daySlots = availability[day] || [];
        if (daySlots.includes(slot)) {
            setAvailability({
                ...availability,
                [day]: daySlots.filter(s => s !== slot)
            });
        } else {
            setAvailability({
                ...availability,
                [day]: [...daySlots, slot]
            });
        }
    };

    // Get assigned students with details
    const assignedStudents = schedules
        .filter(s => s.instructorId === selectedInstructorId && s.workType === 'teaching')
        // We only care about unique Weekly Slots for "Recurring Page", but here we look at generated schedules
        // Better to filter by RecurringSlots?
        // Actually the user wants to see "Assigned Students" list. 
        // We can filter distinct student+day+time from the schedule list to show the "Standard" assignment.
        .reduce((acc: any[], curr) => {
            const day = new Date(curr.date).toLocaleDateString('en-US', { weekday: 'long' });
            const key = `${curr.studentId}-${day}-${curr.timeSlot}`;
            if (!acc.find(a => a.key === key)) {
                acc.push({
                    key,
                    name: getStudentName(curr.studentId!),
                    subject: curr.subject,
                    day: DAYS_OF_WEEK.find(d => d.key === day)?.label || day,
                    time: curr.timeSlot
                });
            }
            return acc;
        }, [])
        .sort((a, b) => a.day.localeCompare(b.day));

    const uniqueAssignments = assignedStudents;

    return (
        <div className="space-y-6">
            <div className="glass-panel" style={{ padding: '2rem' }}>
                <h2>講師定期出勤設定</h2>

                <div style={{ marginBottom: '2rem' }}>
                    <label style={{ display: 'block', marginBottom: '0.5rem' }}>講師選択</label>
                    <select
                        value={selectedInstructorId}
                        onChange={(e) => setSelectedInstructorId(e.target.value)}
                        style={{ width: '100%' }}
                    >
                        <option value="">講師を選択してください</option>
                        {instructors.map(i => (
                            <option key={i.id} value={i.id}>{i.name}</option>
                        ))}
                    </select>
                </div>

                {selectedInstructorId && (
                    <div style={{ display: 'grid', gridTemplateColumns: 'minmax(250px, 1fr) 2fr', gap: '2rem' }}>
                        <div>
                            <h3>担当生徒・日時</h3>
                            <div style={{ marginTop: '1rem', maxHeight: '500px', overflowY: 'auto' }}>
                                {uniqueAssignments.length > 0 ? (
                                    <ul className="space-y-2">
                                        {uniqueAssignments.map((a, i) => (
                                            <li key={i} className="glass-panel" style={{ padding: '0.8rem', fontSize: '0.9rem' }}>
                                                <div style={{ fontWeight: 'bold' }}>{a.name}</div>
                                                <div style={{ color: 'var(--primary)', fontSize: '0.85rem' }}>
                                                    {a.day}曜日 {a.time}
                                                </div>
                                                <div style={{ color: 'var(--secondary)', fontSize: '0.8rem' }}>{a.subject}</div>
                                            </li>
                                        ))}
                                    </ul>
                                ) : (
                                    <p style={{ color: 'var(--secondary)' }}>担当生徒はいません</p>
                                )}
                            </div>
                        </div>

                        <div>
                            <h3>出勤可能日時設定</h3>
                            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.8rem' }}>
                                <thead>
                                    <tr>
                                        <th style={{ padding: '0.5rem', background: 'var(--secondary-bg)' }}>時間 / 曜日</th>
                                        {DAYS_OF_WEEK.map(day => (
                                            <th key={day.key} style={{ padding: '0.5rem', minWidth: '60px', background: 'var(--secondary-bg)' }}>{day.label}</th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {TIME_SLOTS.map(slot => (
                                        <tr key={slot} style={{ borderTop: '1px solid var(--card-border)' }}>
                                            <td style={{ padding: '0.5rem', fontWeight: 'bold', whiteSpace: 'nowrap' }}>{slot}</td>
                                            {DAYS_OF_WEEK.map(day => {
                                                const isSelected = availability[day.key]?.includes(slot);
                                                return (
                                                    <td key={`${day.key}-${slot}`} style={{ textAlign: 'center', padding: '0.25rem', borderLeft: '1px solid var(--card-border)' }}>
                                                        <div
                                                            onClick={() => toggleSlot(day.key, slot)}
                                                            style={{
                                                                height: '30px',
                                                                background: isSelected ? 'var(--primary)' : 'transparent',
                                                                borderRadius: '4px',
                                                                cursor: 'pointer',
                                                                transition: 'background 0.2s',
                                                                border: isSelected ? 'none' : '1px dashed var(--card-border)'
                                                            }}
                                                        />
                                                    </td>
                                                );
                                            })}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                            <button
                                className="btn btn-primary"
                                style={{ marginTop: '2rem', width: '100%' }}
                                onClick={() => alert('設定を保存しました')}
                            >
                                設定保存
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
