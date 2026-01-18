'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { ScheduleItem, ScheduleStatus } from '@/types';
import ScheduleActionModal from '@/components/modals/ScheduleActionModal';

export default function StudentSchedulePage() {
    const { students, instructors, schedules, updateSchedule, getInstructorName, addSchedule } = useApp();
    const [selectedStudentId, setSelectedStudentId] = useState<string>('');
    const [searchTerm, setSearchTerm] = useState('');

    // Date Range State: Default to Today -> Today + 30 days
    const today = new Date();
    const oneMonthLater = new Date(today.getFullYear(), today.getMonth() + 1, today.getDate());

    const [dateRangeStart, setDateRangeStart] = useState(today.toISOString().split('T')[0]);
    const [dateRangeEnd, setDateRangeEnd] = useState(oneMonthLater.toISOString().split('T')[0]);

    // Modal State
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [targetSchedule, setTargetSchedule] = useState<ScheduleItem | null>(null);

    const filteredStudents = students.filter(s =>
        s.name.includes(searchTerm) || (s.grade && s.grade.includes(searchTerm))
    );

    const selectedStudent = students.find(s => s.id === selectedStudentId);

    // Filter by Date Range
    const activeSchedules = schedules
        .filter(s => {
            return s.studentId === selectedStudentId &&
                s.status !== 'hold' &&
                s.date >= dateRangeStart &&
                s.date <= dateRangeEnd;
        })
        .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    const heldSchedules = schedules
        .filter(s => s.studentId === selectedStudentId && s.status === 'hold')
        .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    const handleActionClick = (schedule: ScheduleItem) => {
        setTargetSchedule(schedule);
        setIsModalOpen(true);
    };

    const handleActionConfirm = (actionType: 'reschedule' | 'substitution' | 'hold', data: any) => {
        if (!targetSchedule) return;

        if (actionType === 'hold') {
            updateSchedule(targetSchedule.id, {
                status: 'hold',
                originalDate: targetSchedule.date
            });
        } else if (actionType === 'substitution') {
            updateSchedule(targetSchedule.id, {
                status: 'substitution',
                instructorId: data.instructorId
            });
        } else if (actionType === 'reschedule') {
            updateSchedule(targetSchedule.id, {
                status: 'reschedule',
                date: data.date,
                timeSlot: data.timeSlot,
                originalDate: targetSchedule.date
            });
        }

        setIsModalOpen(false);
        setTargetSchedule(null);
    };

    const handleRecoverHold = (schedule: ScheduleItem) => {
        setTargetSchedule(schedule);
        setIsModalOpen(true);
    };

    const handlePrint = () => {
        window.print();
    };

    const getHoldExpiration = (originalDate?: string) => {
        if (!originalDate) return '期限不明';
        const d = new Date(originalDate);
        d.setDate(d.getDate() + 14); // 2 weeks
        return d.toLocaleDateString();
    };

    return (
        <div className="space-y-6">
            <div className="glass-panel p-6 no-print" style={{ padding: '1.5rem', marginBottom: '2rem' }}>
                <h2 style={{ marginBottom: '1rem' }}>生徒検索</h2>
                <div style={{ display: 'flex', gap: '1rem' }}>
                    <input
                        type="text"
                        placeholder="生徒名・学年で検索..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        style={{ flex: 1 }}
                    />
                </div>
                <div style={{ marginTop: '1rem', display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                    {filteredStudents.map(student => (
                        <button
                            key={student.id}
                            onClick={() => setSelectedStudentId(student.id)}
                            className={`btn ${selectedStudentId === student.id ? 'btn-primary' : 'btn-secondary'}`}
                        >
                            {student.name} ({student.grade})
                        </button>
                    ))}
                </div>
            </div>

            {selectedStudent && (
                <div className="glass-panel print-clean" style={{ padding: '2rem' }}>
                    {/* Print Fix: Ensure container doesn't force extra pages */}
                    <style jsx global>{`
             @media print {
               body { background: white; -webkit-print-color-adjust: exact; }
               .print-clean { box-shadow: none; border: none; padding: 0 !important; margin: 0 !important; }
               @page { size: portrait; margin: 10mm; }
             }
          `}</style>

                    <div className="no-print" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                        <h2>{selectedStudent.name} さんの指導予定</h2>

                        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--secondary)' }}>
                                <input type="date" value={dateRangeStart} onChange={(e) => setDateRangeStart(e.target.value)} style={{ padding: '0.5rem' }} />
                                <span>〜</span>
                                <input type="date" value={dateRangeEnd} onChange={(e) => setDateRangeEnd(e.target.value)} style={{ padding: '0.5rem' }} />
                            </div>
                            <button onClick={handlePrint} className="btn btn-secondary">
                                🖨 印刷する
                            </button>
                        </div>
                    </div>

                    <div className="only-print" style={{ display: 'none', marginBottom: '1rem' }}>
                        <h2>{selectedStudent.name} ({selectedStudent.grade}) 指導予定表</h2>
                        <p>{dateRangeStart} 〜 {dateRangeEnd}</p>
                    </div>

                    <table style={{ width: '100%', borderCollapse: 'collapse', pageBreakInside: 'auto' }}>
                        <thead>
                            <tr style={{ borderBottom: '1px solid var(--card-border)', textAlign: 'left' }}>
                                <th style={{ padding: '1rem' }}>日付</th>
                                <th style={{ padding: '1rem' }}>時間</th>
                                <th style={{ padding: '1rem' }}>科目</th>
                                <th style={{ padding: '1rem' }}>担当講師</th>
                                <th style={{ padding: '1rem' }}>状態</th>
                                <th style={{ padding: '1rem', textAlign: 'right' }} className="no-print">操作</th>
                            </tr>
                        </thead>
                        <tbody>
                            {activeSchedules.map(schedule => (
                                <tr key={schedule.id} style={{ borderBottom: '1px solid var(--card-border)', pageBreakInside: 'avoid' }}>
                                    <td style={{ padding: '1rem' }}>
                                        {schedule.date}
                                        {schedule.originalDate && (schedule.status === 'reschedule') && (
                                            <div style={{ fontSize: '0.75rem', color: 'var(--success)' }}>
                                                (元: {schedule.originalDate})
                                            </div>
                                        )}
                                    </td>
                                    <td style={{ padding: '1rem' }}>{schedule.timeSlot}</td>
                                    <td style={{ padding: '1rem' }}>{schedule.subject || '-'}</td>
                                    <td style={{ padding: '1rem' }}>{getInstructorName(schedule.instructorId)}</td>
                                    <td style={{ padding: '1rem' }}>
                                        <span className={`badge badge-${schedule.status}`}>
                                            {schedule.status === 'normal' ? '通常' :
                                                schedule.status === 'reschedule' ? '振替' :
                                                    schedule.status === 'substitution' ? '代行' : '保留'}
                                        </span>
                                    </td>
                                    <td style={{ padding: '1rem', textAlign: 'right' }} className="no-print">
                                        <button
                                            className="btn btn-secondary"
                                            style={{ fontSize: '0.8rem', padding: '0.25rem 0.5rem' }}
                                            onClick={() => handleActionClick(schedule)}
                                        >
                                            変更
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>

                    {/* Hold List Section */}
                    <div className="no-print" style={{ marginTop: '3rem', borderTop: '1px solid var(--card-border)', paddingTop: '2rem' }}>
                        <h3>保留中のコマ</h3>
                        <div style={{ marginTop: '1rem' }}>
                            {heldSchedules.length > 0 ? (
                                <ul style={{ listStyle: 'none' }}>
                                    {heldSchedules.map(s => (
                                        <li key={s.id}
                                            style={{
                                                padding: '1rem',
                                                background: '#fee2e2',
                                                marginBottom: '0.5rem',
                                                borderRadius: '8px',
                                                display: 'flex',
                                                justifyContent: 'space-between',
                                                alignItems: 'center',
                                                cursor: 'pointer',
                                                border: '1px solid #fecaca'
                                            }}
                                            onClick={() => handleRecoverHold(s)}
                                            title="クリックして振替"
                                        >
                                            <span>
                                                <strong style={{ color: '#ef4444' }}>[保留]</strong>
                                                {s.originalDate ? ` (元: ${s.originalDate})` : ''}
                                                {s.subject}
                                                <small style={{ marginLeft: '1rem', color: 'var(--secondary-text)' }}>
                                                    有効期限: {getHoldExpiration(s.originalDate || s.date)}
                                                </small>
                                            </span>
                                            <span style={{ fontSize: '0.8rem', color: 'var(--secondary-text)' }}>
                                                クリックして振替 ➔
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                            ) : (
                                <p style={{ color: 'var(--secondary)' }}>保留中のコマはありません。</p>
                            )}
                        </div>
                    </div>
                </div>
            )}

            <ScheduleActionModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                schedule={targetSchedule}
                instructors={instructors}
                onConfirm={handleActionConfirm}
            />
        </div>
    );
}
