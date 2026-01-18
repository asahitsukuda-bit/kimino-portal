'use client';

import React, { useState } from 'react';
import { Instructor } from '@/types';
import { TIME_SLOTS } from '@/lib/constants';

type Props = {
    isOpen: boolean;
    onClose: () => void;
    instructors: Instructor[];
    onConfirm: (data: any) => void;
};

export default function TaskRegistrationModal({ isOpen, onClose, instructors, onConfirm }: Props) {
    if (!isOpen) return null;

    const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
    const [startTime, setStartTime] = useState('15:00');
    const [endTime, setEndTime] = useState('15:30');
    const [instructorId, setInstructorId] = useState('');
    const [workType, setWorkType] = useState('mtg');
    const [description, setDescription] = useState('');

    const handleSubmit = () => {
        if (!instructorId) return alert('講師を選択してください');
        onConfirm({
            date,
            timeSlot: `${startTime}-${endTime}`,
            instructorId,
            workType,
            description
        });
        // Reset defaults
        setInstructorId('');
        setDescription('');
    };

    return (
        <div style={{
            position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
            background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000
        }}>
            <div className="glass-panel" style={{ background: 'white', padding: '2rem', width: '500px', maxWidth: '90%' }}>
                <h3 style={{ marginBottom: '1.5rem' }}>業務登録 (非指導)</h3>

                <div className="space-y-4">
                    <div>
                        <label className="block mb-1 text-sm text-gray-600">日付</label>
                        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="w-full p-2 border rounded" />
                    </div>

                    <div>
                        <div className="grid grid-cols-2 gap-2">
                            <div>
                                <label className="block mb-1 text-sm text-gray-600">開始時間</label>
                                <input
                                    type="time"
                                    value={startTime}
                                    onChange={(e) => setStartTime(e.target.value)}
                                    className="w-full p-2 border rounded"
                                />
                            </div>
                            <div>
                                <label className="block mb-1 text-sm text-gray-600">終了時間</label>
                                <input
                                    type="time"
                                    value={endTime}
                                    onChange={(e) => setEndTime(e.target.value)}
                                    className="w-full p-2 border rounded"
                                />
                            </div>
                        </div>
                    </div>

                    <div>
                        <label className="block mb-1 text-sm text-gray-600">担当講師</label>
                        <select value={instructorId} onChange={(e) => setInstructorId(e.target.value)} className="w-full p-2 border rounded">
                            <option value="">選択してください</option>
                            {instructors.map(i => <option key={i.id} value={i.id}>{i.name}</option>)}
                        </select>
                    </div>

                    <div>
                        <label className="block mb-1 text-sm text-gray-600">業務種別</label>
                        <select value={workType} onChange={(e) => setWorkType(e.target.value)} className="w-full p-2 border rounded">
                            <option value="mtg">ミーティング</option>
                            <option value="coaching">コーチング・面談</option>
                            <option value="prep">予習・準備</option>
                            <option value="other">その他事務</option>
                        </select>
                    </div>

                    <div>
                        <label className="block mb-1 text-sm text-gray-600">内容詳細</label>
                        <input
                            type="text"
                            placeholder="例: 全体MTG, チラシ作成"
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            className="w-full p-2 border rounded"
                        />
                    </div>

                    <div className="flex gap-2 justify-end mt-4">
                        <button onClick={onClose} className="btn btn-secondary">キャンセル</button>
                        <button onClick={handleSubmit} className="btn btn-primary">登録</button>
                    </div>

                </div>
            </div>
        </div>
    );
}
