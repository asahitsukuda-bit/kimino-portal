'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { useAuth } from '@/context/AuthContext'; // Import Auth
import { ScheduleItem } from '@/types';
import ScheduleActionModal from '@/components/modals/ScheduleActionModal';
import TaskRegistrationModal from '@/components/modals/TaskRegistrationModal';

export default function OverallSchedulePage() {
    const { schedules, instructors, getStudentName, getInstructorName, updateSchedule, addSchedule } = useApp();
    const { user } = useAuth();
    const isAdmin = user?.role === 'admin';

    const [viewMode, setViewMode] = useState<'all' | 'student' | 'instructor'>('all');
    const [baseDate, setBaseDate] = useState(new Date().toISOString().split('T')[0]);

    // Modals
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
    const [targetSchedule, setTargetSchedule] = useState<ScheduleItem | null>(null);

    const dates = Array.from({ length: 7 }, (_, i) => {
        const d = new Date(baseDate);
        d.setDate(d.getDate() + i);
        return d.toISOString().split('T')[0];
    });

    const dayLabels = dates.map(d => {
        const dateObj = new Date(d);
        return `${dateObj.getMonth() + 1}/${dateObj.getDate()} (${['日', '月', '火', '水', '木', '金', '土'][dateObj.getDay()]})`;
    });

    const timeSlots = Array.from(new Set(schedules.map(s => s.timeSlot))).sort();
    const STANDARD_SLOTS = [
        '13:00-14:00', '14:00-15:00', '15:00-16:00', '16:00-17:00', '17:00-18:00', '18:00-19:00', '19:00-20:00', '20:00-21:00', '21:00-22:00'
    ];
    STANDARD_SLOTS.forEach(s => {
        if (!timeSlots.includes(s)) timeSlots.push(s);
    });
    timeSlots.sort();

    const getSchedulesForCell = (date: string, slot: string) => {
        return schedules.filter(s => s.date === date && s.timeSlot === slot);
    };

    const handleScheduleClick = (schedule: ScheduleItem) => {
        if (!isAdmin) return; // Read Only for non-admin
        setTargetSchedule(schedule);
        setIsModalOpen(true);
    };

    const handleActionConfirm = (actionType: 'reschedule' | 'substitution' | 'hold', data: any) => {
        if (!targetSchedule) return;
        if (actionType === 'hold') {
            updateSchedule(targetSchedule.id, { status: 'hold', originalDate: targetSchedule.date });
        } else if (actionType === 'substitution') {
            updateSchedule(targetSchedule.id, { status: 'substitution', instructorId: data.instructorId });
        } else if (actionType === 'reschedule') {
            updateSchedule(targetSchedule.id, { status: 'reschedule', date: data.date, timeSlot: data.timeSlot, originalDate: targetSchedule.date });
        }
        setIsModalOpen(false);
        setTargetSchedule(null);
    };

    const handleTaskRegister = (data: any) => {
        addSchedule({
            id: `task-${Date.now()}`,
            date: data.date,
            timeSlot: data.timeSlot,
            instructorId: data.instructorId,
            workType: data.workType,
            description: data.description,
            status: 'normal',
            subject: '' // No subject for task
        });
        setIsTaskModalOpen(false);
    };

    return (
        <div className="space-y-6">
            <div className="glass-panel no-print" style={{ padding: '1.5rem', marginBottom: '2rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h2>全体日程</h2>
                    <div style={{ display: 'flex', gap: '1rem' }}>
                        <input type="date" value={baseDate} onChange={(e) => setBaseDate(e.target.value)} />
                        <select value={viewMode} onChange={(e) => setViewMode(e.target.value as any)} className="btn btn-secondary">
                            <option value="all">全体表示</option>
                            <option value="student">生徒中心</option>
                            <option value="instructor">講師中心</option>
                        </select>
                        {isAdmin && (
                            <button onClick={() => setIsTaskModalOpen(true)} className="btn btn-primary">＋ 業務登録</button>
                        )}
                        <button onClick={() => window.print()} className="btn btn-primary">🖨 印刷</button>
                    </div>
                </div>
            </div>

            <div style={{ overflowX: 'auto' }}>
                <div className="only-print" style={{ display: 'none', marginBottom: '1rem', fontWeight: 'bold' }}>
                    全体日程 ({dayLabels[0]} 〜 {dayLabels[6]})
                </div>

                <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '800px', fontSize: '0.8rem' }}>
                    <thead>
                        <tr>
                            <th style={{ padding: '0.5rem', background: 'var(--secondary-bg)', position: 'sticky', left: 0, zIndex: 10, width: '80px' }}>時間</th>
                            {dates.map((date, i) => (
                                <th key={date} style={{ padding: '0.5rem', borderLeft: '1px solid var(--card-border)', background: 'var(--secondary-bg)', minWidth: '120px' }}>
                                    {dayLabels[i]}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {timeSlots.map(slot => (
                            <tr key={slot} style={{ borderTop: '1px solid var(--card-border)', height: '80px' }}>
                                <td style={{ padding: '0.5rem', background: 'var(--secondary-bg)', position: 'sticky', left: 0, fontWeight: 'bold', fontSize: '0.8rem' }}>
                                    {slot.split('-')[0]}
                                    <span style={{ fontSize: '0.7rem', color: 'var(--secondary)', display: 'block' }}>~{slot.split('-')[1]}</span>
                                </td>
                                {dates.map(date => {
                                    const cellSchedules = getSchedulesForCell(date, slot);
                                    return (
                                        <td key={`${date}-${slot}`} style={{ padding: '2px', borderLeft: '1px solid var(--card-border)', verticalAlign: 'top', background: 'white' }}>
                                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '2px' }}>
                                                {cellSchedules.map(s => (
                                                    <div
                                                        key={s.id}
                                                        onClick={() => handleScheduleClick(s)}
                                                        className={`badge badge-${s.status}`}
                                                        style={{
                                                            padding: '4px',
                                                            fontSize: '0.7rem',
                                                            cursor: isAdmin ? 'pointer' : 'default', // Change cursor
                                                            width: '100%',
                                                            textAlign: 'left',
                                                            borderLeftWidth: '3px',
                                                            display: 'flex',
                                                            flexDirection: 'column',
                                                            lineHeight: '1.2',
                                                            background: s.workType !== 'teaching' ? '#f0f9ff' : undefined,
                                                            borderColor: s.workType !== 'teaching' ? '#0ea5e9' : undefined,
                                                            borderLeftColor: s.workType !== 'teaching' ? '#0284c7' : undefined
                                                        }}
                                                    >
                                                        {(viewMode === 'all' || viewMode === 'student') ? (
                                                            s.workType === 'teaching' ? (
                                                                <>
                                                                    <span style={{ fontWeight: 'bold' }}>{getStudentName(s.studentId!)}</span>
                                                                    <span style={{ fontSize: '0.65rem' }}>{s.subject} / {getInstructorName(s.instructorId)}</span>
                                                                </>
                                                            ) : (
                                                                <>
                                                                    <span style={{ fontWeight: 'bold', color: '#0369a1' }}>{s.description || '業務'}</span>
                                                                    <span style={{ fontSize: '0.65rem' }}>{getInstructorName(s.instructorId)}</span>
                                                                </>
                                                            )
                                                        ) : getInstructorName(s.instructorId)}
                                                    </div>
                                                ))}
                                            </div>
                                        </td>
                                    );
                                })}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <ScheduleActionModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                schedule={targetSchedule}
                instructors={instructors}
                onConfirm={handleActionConfirm}
            />

            <TaskRegistrationModal
                isOpen={isTaskModalOpen}
                onClose={() => setIsTaskModalOpen(false)}
                instructors={instructors}
                onConfirm={handleTaskRegister}
            />
        </div>
    );
}
