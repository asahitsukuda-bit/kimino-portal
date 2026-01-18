'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { TIME_SLOTS, DAYS_OF_WEEK } from '@/lib/constants';

export default function StudentRecurringPage() {
    const { students, instructors, recurringSlots, addRecurringSlot, removeRecurringSlot, getStudentName, getInstructorName } = useApp();

    const [selectedStudentId, setSelectedStudentId] = useState('');
    const [day, setDay] = useState(DAYS_OF_WEEK[0].key);
    const [time, setTime] = useState(TIME_SLOTS[0]);
    const [subject, setSubject] = useState('英語');
    const [instructorId, setInstructorId] = useState('');

    // View Mode
    const [viewMode, setViewMode] = useState<'list' | 'add'>('list');

    const selectedStudent = students.find(s => s.id === selectedStudentId);

    // When student changes, reset subject to first registered subject or default
    React.useEffect(() => {
        if (selectedStudent && selectedStudent.registeredSubjects && selectedStudent.registeredSubjects.length > 0) {
            setSubject(selectedStudent.registeredSubjects[0]);
        } else {
            setSubject('英語');
        }
    }, [selectedStudentId]); // eslint-disable-line react-hooks/exhaustive-deps

    const handleAdd = () => {
        if (!selectedStudentId || !instructorId) return alert('生徒と講師を選択してください');

        addRecurringSlot({
            id: `r-${Date.now()}`,
            dayOfWeek: day,
            timeSlot: time,
            subject: subject,
            studentId: selectedStudentId,
            instructorId: instructorId
        });
        alert('定期スケジュールを追加しました');
        setViewMode('list');
    };

    const handleDelete = (id: string) => {
        if (confirm('この定期スケジュールを削除しますか？')) {
            removeRecurringSlot(id);
        }
    };

    return (
        <div className="space-y-6">
            <div className="glass-panel" style={{ padding: '2rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                    <h2>生徒定期スケジュール設定</h2>
                    <button
                        className="btn btn-primary"
                        onClick={() => setViewMode(viewMode === 'list' ? 'add' : 'list')}
                    >
                        {viewMode === 'list' ? '＋ 新規登録' : '一覧に戻る'}
                    </button>
                </div>

                {viewMode === 'add' && (
                    <div style={{ background: 'var(--secondary-bg)', padding: '1.5rem', borderRadius: '12px', marginBottom: '2rem' }}>
                        <h3>新規登録</h3>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginTop: '1rem' }}>
                            <div>
                                <label style={{ display: 'block', marginBottom: '0.5rem' }}>生徒</label>
                                <select value={selectedStudentId} onChange={(e) => setSelectedStudentId(e.target.value)} style={{ width: '100%', padding: '0.5rem' }}>
                                    <option value="">生徒を選択</option>
                                    {students.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                                </select>
                            </div>

                            <div>
                                <label style={{ display: 'block', marginBottom: '0.5rem' }}>曜日</label>
                                <select value={day} onChange={(e) => setDay(e.target.value)} style={{ width: '100%', padding: '0.5rem' }}>
                                    {DAYS_OF_WEEK.map(d => <option key={d.key} value={d.key}>{d.label}</option>)}
                                </select>
                            </div>

                            <div>
                                <label style={{ display: 'block', marginBottom: '0.5rem' }}>時間</label>
                                <select value={time} onChange={(e) => setTime(e.target.value)} style={{ width: '100%', padding: '0.5rem' }}>
                                    {TIME_SLOTS.map(t => <option key={t} value={t}>{t}</option>)}
                                </select>
                            </div>

                            <div>
                                <label style={{ display: 'block', marginBottom: '0.5rem' }}>科目</label>
                                {selectedStudent && selectedStudent.registeredSubjects && selectedStudent.registeredSubjects.length > 0 ? (
                                    <select value={subject} onChange={(e) => setSubject(e.target.value)} style={{ width: '100%', padding: '0.5rem' }}>
                                        {/* Unique subjects to avoid duplicate keys if simple map. Or index based? Usually just value. */}
                                        {Array.from(new Set(selectedStudent.registeredSubjects)).map(subj => (
                                            <option key={subj} value={subj}>{subj}</option>
                                        ))}
                                    </select>
                                ) : (
                                    <select value={subject} onChange={(e) => setSubject(e.target.value)} style={{ width: '100%', padding: '0.5rem' }}>
                                        <option value="英語">英語</option>
                                        <option value="数学">数学</option>
                                        <option value="国語">国語</option>
                                    </select>
                                )}
                            </div>

                            <div>
                                <label style={{ display: 'block', marginBottom: '0.5rem' }}>担当講師</label>
                                <select value={instructorId} onChange={(e) => setInstructorId(e.target.value)} style={{ width: '100%', padding: '0.5rem' }}>
                                    <option value="">講師を選択</option>
                                    {instructors.map(i => <option key={i.id} value={i.id}>{i.name}</option>)}
                                </select>
                            </div>
                        </div>
                        <button className="btn btn-primary" style={{ marginTop: '1rem', width: '100%' }} onClick={handleAdd}>登録</button>
                    </div>
                )}

                {/* List View */}
                <div style={{ maxHeight: '600px', overflowY: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr style={{ borderBottom: '2px solid var(--card-border)', textAlign: 'left' }}>
                                <th style={{ padding: '1rem' }}>曜日</th>
                                <th style={{ padding: '1rem' }}>時間</th>
                                <th style={{ padding: '1rem' }}>生徒</th>
                                <th style={{ padding: '1rem' }}>科目</th>
                                <th style={{ padding: '1rem' }}>担当講師</th>
                                <th style={{ padding: '1rem' }}>操作</th>
                            </tr>
                        </thead>
                        <tbody>
                            {recurringSlots.map(slot => (
                                <tr key={slot.id} style={{ borderBottom: '1px solid var(--card-border)' }}>
                                    <td style={{ padding: '1rem' }}>
                                        {DAYS_OF_WEEK.find(d => d.key === slot.dayOfWeek)?.label || slot.dayOfWeek}
                                    </td>
                                    <td style={{ padding: '1rem' }}>{slot.timeSlot}</td>
                                    <td style={{ padding: '1rem', fontWeight: 'bold' }}>{getStudentName(slot.studentId)}</td>
                                    <td style={{ padding: '1rem' }}>{slot.subject}</td>
                                    <td style={{ padding: '1rem' }}>{getInstructorName(slot.instructorId)}</td>
                                    <td style={{ padding: '1rem' }}>
                                        <button onClick={() => handleDelete(slot.id)} className="btn btn-secondary" style={{ color: 'var(--danger)', fontSize: '0.8rem' }}>削除</button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
