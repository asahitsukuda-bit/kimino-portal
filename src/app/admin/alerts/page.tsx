'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';

export default function AlertsPage() {
    const { schedules, getStudentName, updateSchedule, instructors, students, recurringSlots } = useApp();

    // 1. Unassigned Schedules (No Instructor) - Removed as requested
    /*
    const unassignedSchedules = schedules.filter(s => 
      (!s.instructorId || s.instructorId === '') && 
      new Date(s.date) >= new Date()
    ).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    */

    // 2. All Holds
    const heldSchedules = schedules.filter(s =>
        s.status === 'hold'
    ).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    // 3. Students with Insufficient Scheduled vs Desired Frequency
    const attentionStudents = students.filter(s => {
        // If no registered subjects, assume freq 0
        const desiredFreq = s.registeredSubjects ? s.registeredSubjects.length : 0;
        if (desiredFreq === 0) return false;

        const slotCount = recurringSlots.filter(r => r.studentId === s.id).length;
        return slotCount < desiredFreq;
    }).map(s => {
        const currentSlots = recurringSlots.filter(r => r.studentId === s.id);
        return {
            ...s,
            desiredFreq: s.registeredSubjects?.length || 0,
            currentSlots
        };
    });

    const getHoldExpiration = (originalDate?: string) => {
        if (!originalDate) return '期限不明';
        const d = new Date(originalDate);
        d.setDate(d.getDate() + 14); // 2 weeks
        return d.toISOString().split('T')[0];
    };

    return (
        <div className="space-y-6">
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '2rem' }}>

                {/* Incomplete Config Section */}
                <div className="glass-panel" style={{ padding: '2rem' }}>
                    <h2 style={{ color: 'var(--info)', marginBottom: '1rem' }}>ℹ️ 定期設定不足 (コマ数未達)</h2>
                    {attentionStudents.length === 0 ? (
                        <p style={{ color: 'var(--secondary)' }}>設定不足の生徒はいません。</p>
                    ) : (
                        <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
                            {attentionStudents.map(s => (
                                <div key={s.id} style={{
                                    padding: '1rem',
                                    marginBottom: '1rem',
                                    border: '1px solid var(--info)',
                                    background: '#eff6ff',
                                    borderRadius: '8px'
                                }}>
                                    <div style={{ fontWeight: 'bold' }}>{s.name} ({s.grade})</div>
                                    <div style={{ fontSize: '0.9rem' }}>
                                        希望: 週{s.desiredFreq}コマ / 現在: {s.currentSlots.length}コマ
                                    </div>
                                    <div style={{ fontSize: '0.8rem', color: 'var(--secondary)', marginTop: '0.5rem' }}>
                                        ※ 定期登録画面でスケジュールを追加してください
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Holds Section */}
                <div className="glass-panel" style={{ padding: '2rem' }}>
                    <h2 style={{ color: 'var(--danger)', marginBottom: '1rem' }}>⚠️ 全生徒の保留コマ一覧</h2>
                    {heldSchedules.length === 0 ? (
                        <p style={{ color: 'var(--secondary)' }}>保留中のコマはありません。</p>
                    ) : (
                        <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
                            <table style={{ width: '100%', fontSize: '0.9rem' }}>
                                <thead>
                                    <tr style={{ textAlign: 'left', color: 'var(--secondary)' }}>
                                        <th style={{ padding: '0.5rem' }}>生徒</th>
                                        <th style={{ padding: '0.5rem' }}>元日程</th>
                                        <th style={{ padding: '0.5rem' }}>有効期限</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {heldSchedules.map(s => {
                                        const expiration = getHoldExpiration(s.originalDate || s.date);
                                        const isExpired = new Date(expiration) < new Date();
                                        return (
                                            <tr key={s.id} style={{ background: isExpired ? '#fee2e2' : 'transparent', borderBottom: '1px solid var(--card-border)' }}>
                                                <td style={{ padding: '0.5rem' }}>{getStudentName(s.studentId!)}</td>
                                                <td style={{ padding: '0.5rem' }}>{s.originalDate || s.date}</td>
                                                <td style={{ padding: '0.5rem', fontWeight: 'bold', color: isExpired ? 'red' : 'inherit' }}>
                                                    {expiration}
                                                    {isExpired && ' (期限切れ)'}
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>

            </div>
        </div>
    );
}
