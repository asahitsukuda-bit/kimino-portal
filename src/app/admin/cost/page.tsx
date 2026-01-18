'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';

export default function CostManagementPage() {
    const { instructors, schedules, getInstructorName } = useApp();

    // Date Range (This Month by default)
    const today = new Date();
    const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);
    const lastDay = new Date(today.getFullYear(), today.getMonth() + 1, 0);

    const [startDate, setStartDate] = useState(firstDay.toISOString().split('T')[0]);
    const [endDate, setEndDate] = useState(lastDay.toISOString().split('T')[0]);

    const calculateCost = (instructorId: string) => {
        const instructor = instructors.find(i => i.id === instructorId);
        if (!instructor) return 0;

        const teachingSchedules = schedules.filter(s =>
            s.instructorId === instructorId &&
            s.date >= startDate &&
            s.date <= endDate &&
            s.status !== 'reschedule' &&
            s.workType === 'teaching'
        );

        const officeSchedules = schedules.filter(s =>
            s.instructorId === instructorId &&
            s.date >= startDate &&
            s.date <= endDate &&
            s.status !== 'reschedule' &&
            s.workType !== 'teaching'
        );

        // Count days worked for transport
        const workedDays = new Set(schedules.filter(s =>
            s.instructorId === instructorId &&
            s.date >= startDate &&
            s.date <= endDate &&
            s.status !== 'reschedule'
        ).map(s => s.date)).size;

        const teachingCost = teachingSchedules.length * (instructor.teachingRate || 0);
        const officeCost = officeSchedules.length * (instructor.officeRate || 0);
        const transportCost = workedDays * (instructor.transportationCost || 0);

        return teachingCost + officeCost + transportCost;
    };

    const calculateHours = (instructorId: string) => {
        return schedules.filter(s =>
            s.instructorId === instructorId &&
            s.date >= startDate &&
            s.date <= endDate &&
            s.status !== 'reschedule'
        ).length;
    };

    const totalCost = instructors.reduce((sum, i) => sum + calculateCost(i.id), 0);

    return (
        <div className="space-y-6">
            <div className="glass-panel" style={{ padding: '2rem' }}>
                <h2>人件費管理</h2>

                <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', marginBottom: '2rem' }}>
                    <label>対象期間:</label>
                    <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
                    <span>〜</span>
                    <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
                </div>

                <div style={{ marginBottom: '2rem', padding: '1.5rem', background: 'var(--secondary-bg)', borderRadius: '12px' }}>
                    <h3 style={{ margin: 0 }}>期間合計概算: ¥{totalCost.toLocaleString()}</h3>
                </div>

                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                        <tr style={{ borderBottom: '1px solid var(--card-border)', textAlign: 'left' }}>
                            <th style={{ padding: '1rem' }}>講師名</th>
                            <th style={{ padding: '1rem' }}>時給</th>
                            <th style={{ padding: '1rem' }}>稼働時間 (コマ数)</th>
                            <th style={{ padding: '1rem' }}>概算支給額</th>
                        </tr>
                    </thead>
                    <tbody>
                        {instructors.map(i => {
                            const cost = calculateCost(i.id);
                            const hours = calculateHours(i.id);
                            if (hours === 0) return null; // Hide inactive

                            return (
                                <tr key={i.id} style={{ borderBottom: '1px solid var(--card-border)' }}>
                                    <td style={{ padding: '1rem' }}>{i.name}</td>
                                    <td style={{ padding: '1rem' }}>
                                        <div style={{ fontSize: '0.8rem' }}>指導: ¥{i.teachingRate?.toLocaleString() || '-'}</div>
                                        <div style={{ fontSize: '0.8rem' }}>事務: ¥{i.officeRate?.toLocaleString() || '-'}</div>
                                        <div style={{ fontSize: '0.8rem' }}>交通: ¥{i.transportationCost?.toLocaleString() || '-'}</div>
                                    </td>
                                    <td style={{ padding: '1rem' }}>{hours}h</td>
                                    <td style={{ padding: '1rem', fontWeight: 'bold' }}>¥{cost.toLocaleString()}</td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
