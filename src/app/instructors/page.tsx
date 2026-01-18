'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { ScheduleItem } from '@/types';

export default function InstructorSchedulePage() {
    const { instructors, schedules, getStudentName } = useApp();
    const [selectedInstructorId, setSelectedInstructorId] = useState<string>('');
    const [searchTerm, setSearchTerm] = useState('');

    // View Control
    const [viewMode, setViewMode] = useState<'list' | 'calendar'>('calendar');
    const [currentDate, setCurrentDate] = useState(new Date());

    const filteredInstructors = instructors.filter(i =>
        i.name.includes(searchTerm)
    );

    const selectedInstructor = instructors.find(i => i.id === selectedInstructorId);

    const getDaysInMonth = (year: number, month: number) => {
        return new Date(year, month + 1, 0).getDate();
    };

    const getMonthData = (year: number, month: number) => {
        const daysInMonth = getDaysInMonth(year, month);
        const firstDay = new Date(year, month, 1).getDay(); // 0 = Sun
        const days = [];

        // Empty slots for previous month
        for (let i = 0; i < (firstDay === 0 ? 6 : firstDay - 1); i++) {
            days.push(null);
        }

        // Days
        for (let i = 1; i <= daysInMonth; i++) {
            days.push(new Date(year, month, i));
        }

        return days;
    };

    const shiftToNextMonth = () => {
        setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
    };

    const shiftToPrevMonth = () => {
        setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
    };

    const instructorSchedules = schedules
        .filter(s => s.instructorId === selectedInstructorId)
        .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    const getSchedulesForDate = (date: Date) => {
        const dateStr = date.toISOString().split('T')[0];
        return instructorSchedules.filter(s => s.date === dateStr);
    };

    const getWorkContent = (schedule: ScheduleItem) => {
        if (schedule.workType === 'teaching') return '指導';
        if (schedule.workType === 'mtg') return 'MTG';
        if (schedule.workType === 'coaching') return '自習コーチング';
        return schedule.description || 'その他';
    };

    const handlePrint = () => {
        window.print();
    };

    // Render Calendar Grid
    const renderCalendar = () => {
        const year = currentDate.getFullYear();
        const month = currentDate.getMonth();
        const days = getMonthData(year, month);
        const weekDays = ['月', '火', '水', '木', '金', '土', '日'];

        return (
            <div className="calendar-container">
                <div style={{ textAlign: 'center', marginBottom: '1rem', fontWeight: 'bold', fontSize: '1.2rem' }}>
                    {year}年 {month + 1}月
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', border: '1px solid var(--card-border)' }}>
                    {weekDays.map(d => (
                        <div key={d} style={{ padding: '0.5rem', textAlign: 'center', borderBottom: '1px solid var(--card-border)', background: 'var(--card-bg)' }}>{d}</div>
                    ))}
                    {days.map((date, idx) => {
                        if (!date) return <div key={idx} style={{ borderBottom: '1px solid var(--card-border)', borderRight: '1px solid var(--card-border)' }} />;

                        const daySchedules = getSchedulesForDate(date);
                        return (
                            <div key={idx} style={{
                                minHeight: '100px',
                                padding: '0.5rem',
                                borderBottom: '1px solid var(--card-border)',
                                borderRight: '1px solid var(--card-border)',
                                background: daySchedules.length > 0 ? 'rgba(59, 130, 246, 0.05)' : 'transparent'
                            }}>
                                <div style={{ textAlign: 'right', fontSize: '0.8rem', color: 'var(--secondary)' }}>{date.getDate()}</div>
                                <div style={{ fontSize: '0.75rem', display: 'flex', flexDirection: 'column', gap: '2px' }}>
                                    {daySchedules.map(s => (
                                        <div key={s.id} style={{
                                            background: s.workType === 'teaching' ? 'rgba(59, 130, 246, 0.2)' : 'rgba(16, 185, 129, 0.2)',
                                            padding: '2px 4px',
                                            borderRadius: '4px',
                                            whiteSpace: 'nowrap',
                                            overflow: 'hidden',
                                            textOverflow: 'ellipsis'
                                        }}>
                                            {s.timeSlot.split('-')[0]} {s.workType === 'teaching' ? getStudentName(s.studentId!) : s.description || '業務'}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        );
    };

    return (
        <div className="space-y-6">
            <div className="glass-panel no-print" style={{ padding: '1.5rem', marginBottom: '2rem' }}>
                <h2 style={{ marginBottom: '1rem' }}>講師検索</h2>
                <div style={{ display: 'flex', gap: '1rem' }}>
                    <input
                        type="text"
                        placeholder="講師名で検索..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        style={{ flex: 1 }}
                    />
                </div>
                <div style={{ marginTop: '1rem', display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                    {filteredInstructors.map(instructor => (
                        <button
                            key={instructor.id}
                            onClick={() => setSelectedInstructorId(instructor.id)}
                            className={`btn ${selectedInstructorId === instructor.id ? 'btn-primary' : 'btn-secondary'}`}
                        >
                            {instructor.name}
                        </button>
                    ))}
                </div>
            </div>

            {selectedInstructor && (
                <div className="glass-panel" style={{ padding: '2rem' }}>
                    <div className="no-print" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                        <h2>{selectedInstructor.name} 先生の業務予定</h2>
                        <div style={{ display: 'flex', gap: '1rem' }}>
                            <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                                <button onClick={shiftToPrevMonth} className="btn btn-secondary">◀</button>
                                <span>{currentDate.getFullYear()}年 {currentDate.getMonth() + 1}月</span>
                                <button onClick={shiftToNextMonth} className="btn btn-secondary">▶</button>
                            </div>
                            <button onClick={() => setViewMode(viewMode === 'list' ? 'calendar' : 'list')} className="btn btn-secondary">
                                {viewMode === 'list' ? 'カレンダー表示' : 'リスト表示'}
                            </button>
                            <button onClick={handlePrint} className="btn btn-primary">
                                🖨 印刷する
                            </button>
                        </div>
                    </div>

                    {/* Print only Header */}
                    <div className="only-print" style={{ display: 'none' }}>
                        <h2>{selectedInstructor.name} 先生 - {currentDate.getFullYear()}年{currentDate.getMonth() + 1}月 シフト表</h2>
                    </div>

                    <style jsx>{`
            @media print {
              .only-print { display: block !important; margin-bottom: 20px; }
              /* Force calendar grid to be visible and nice */
              .calendar-container { page-break-inside: avoid; }
            }
          `}</style>

                    {viewMode === 'calendar' ? renderCalendar() : (
                        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                            <thead>
                                <tr style={{ borderBottom: '1px solid var(--card-border)', textAlign: 'left' }}>
                                    <th style={{ padding: '1rem' }}>日付</th>
                                    <th style={{ padding: '1rem' }}>時間</th>
                                    <th style={{ padding: '1rem' }}>業務内容</th>
                                    <th style={{ padding: '1rem' }}>生徒名 / 科目</th>
                                </tr>
                            </thead>
                            <tbody>
                                {instructorSchedules.map(schedule => (
                                    <tr key={schedule.id} style={{ borderBottom: '1px solid var(--card-border)' }}>
                                        <td style={{ padding: '1rem' }}>{schedule.date}</td>
                                        <td style={{ padding: '1rem' }}>{schedule.timeSlot}</td>
                                        <td style={{ padding: '1rem' }}>{getWorkContent(schedule)}</td>
                                        <td style={{ padding: '1rem' }}>
                                            {schedule.workType === 'teaching'
                                                ? `${getStudentName(schedule.studentId || '')} / ${schedule.subject}`
                                                : '-'}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            )}
        </div>
    );
}
