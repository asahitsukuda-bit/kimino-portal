'use client';

import React, { useState, useEffect } from 'react';
import { ScheduleItem, Instructor, ScheduleStatus } from '@/types';
import { TIME_SLOTS } from '@/lib/constants';

type ActionType = 'reschedule' | 'substitution' | 'hold';

interface ScheduleActionModalProps {
    isOpen: boolean;
    onClose: () => void;
    schedule: ScheduleItem | null;
    instructors: Instructor[];
    onConfirm: (action: ActionType, data: any) => void;
}

export default function ScheduleActionModal({ isOpen, onClose, schedule, instructors, onConfirm }: ScheduleActionModalProps) {
    const [actionType, setActionType] = useState<ActionType>('reschedule');

    // Form States
    const [newDate, setNewDate] = useState('');
    const [newTime, setNewTime] = useState(TIME_SLOTS[0]);
    const [newInstructorId, setNewInstructorId] = useState('');

    useEffect(() => {
        if (isOpen && schedule) {
            // Reset form or set defaults based on schedule
            setNewDate('');
            setNewTime(schedule.timeSlot);
            setNewInstructorId('');

            // Default action based on current status? No, let user choose.
            setActionType('reschedule');
        }
    }, [isOpen, schedule]);

    if (!isOpen || !schedule) return null;

    const handleSubmit = () => {
        let data: any = {};
        if (actionType === 'reschedule') {
            if (!newDate || !newTime) return alert('日付と時間を選択してください');
            data = { date: newDate, timeSlot: newTime };
        } else if (actionType === 'substitution') {
            if (!newInstructorId) return alert('代行講師を選択してください');
            data = { instructorId: newInstructorId };
        }
        // Hold requires no data
        onConfirm(actionType, data);
    };

    return (
        <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100vw',
            height: '100vh',
            backgroundColor: 'rgba(0,0,0,0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 100
        }}>
            <div className="glass-panel" style={{ padding: '2rem', width: '90%', maxWidth: '500px', background: '#1e293b' }}>
                <h3 style={{ marginBottom: '1.5rem', color: 'white' }}>予定の変更操作</h3>

                <div style={{ marginBottom: '1.5rem', display: 'flex', gap: '0.5rem' }}>
                    <button
                        className={`btn ${actionType === 'reschedule' ? 'btn-primary' : 'btn-secondary'}`}
                        onClick={() => setActionType('reschedule')}
                    >
                        振替
                    </button>
                    <button
                        className={`btn ${actionType === 'substitution' ? 'btn-primary' : 'btn-secondary'}`}
                        onClick={() => setActionType('substitution')}
                    >
                        代行
                    </button>
                    <button
                        className={`btn ${actionType === 'hold' ? 'btn-primary' : 'btn-secondary'}`}
                        onClick={() => setActionType('hold')}
                        style={{
                            backgroundColor: actionType === 'hold' ? 'var(--danger)' : undefined,
                            color: actionType === 'hold' ? 'white' : undefined
                        }}
                    >
                        保留
                    </button>
                </div>

                <div style={{ marginBottom: '2rem' }}>
                    {actionType === 'reschedule' && (
                        <div className="space-y-4" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            <div>
                                <label style={{ display: 'block', marginBottom: '0.5rem', color: '#ccc' }}>変更後の日付</label>
                                <input type="date" value={newDate} onChange={(e) => setNewDate(e.target.value)} />
                            </div>
                            <div>
                                <label style={{ display: 'block', marginBottom: '0.5rem', color: '#ccc' }}>変更後の時間帯</label>
                                <select value={newTime} onChange={(e) => setNewTime(e.target.value)}>
                                    {TIME_SLOTS.map(slot => (
                                        <option key={slot} value={slot}>{slot}</option>
                                    ))}
                                </select>
                            </div>
                        </div>
                    )}

                    {actionType === 'substitution' && (
                        <div>
                            <label style={{ display: 'block', marginBottom: '0.5rem', color: '#ccc' }}>代行講師を選択</label>
                            <select value={newInstructorId} onChange={(e) => setNewInstructorId(e.target.value)}>
                                <option value="">講師を選択</option>
                                {instructors.filter(i => i.id !== schedule.instructorId).map(i => (
                                    <option key={i.id} value={i.id}>{i.name}</option>
                                ))}
                            </select>
                        </div>
                    )}

                    {actionType === 'hold' && (
                        <div style={{ padding: '1rem', background: 'rgba(255,0,0,0.1)', borderRadius: '8px' }}>
                            <p>このコマを「保留」状態にします。<br />指導予定一覧からは非表示になり、保留リストに移動します。</p>
                        </div>
                    )}
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
                    <button className="btn btn-secondary" onClick={onClose}>キャンセル</button>
                    <button className="btn btn-primary" onClick={handleSubmit}>確定する</button>
                </div>
            </div>
        </div>
    );
}
