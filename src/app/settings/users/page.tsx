'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';

export default function UserManagementPage() {
    const { students, instructors, addStudent, removeStudent, addInstructor, removeInstructor } = useApp();
    const [activeTab, setActiveTab] = useState<'student' | 'instructor'>('student');

    // Student Form
    const [sName, setSName] = useState('');
    const [sGrade, setSGrade] = useState('');
    // Use a list builder for subjects. Length defines frequency.
    const [sRegisteredSubjects, setSRegisteredSubjects] = useState<string[]>([]);
    const [sTempSubject, setSTempSubject] = useState('英語');

    // Instructor Form
    const [iName, setIName] = useState('');
    const [iTeachingRate, setITeachingRate] = useState('');
    const [iOfficeRate, setIOfficeRate] = useState('');
    const [iTransportCost, setITransportCost] = useState('');
    const [iSelectedSubjects, setISelectedSubjects] = useState<string[]>([]);

    const AVAILABLE_SUBJECTS = ['英語', '数学', '国語', '理科', '社会', '物理', '化学', '生物', '日本史', '世界史'];

    // Student Subject Management
    const addStudentSubject = (subj: string) => {
        setSRegisteredSubjects([...sRegisteredSubjects, subj]);
    };
    const removeStudentSubject = (index: number) => {
        setSRegisteredSubjects(sRegisteredSubjects.filter((_, i) => i !== index));
    };

    const handleInstructorSubjectToggle = (subj: string) => {
        if (iSelectedSubjects.includes(subj)) {
            setISelectedSubjects(iSelectedSubjects.filter(s => s !== subj));
        } else {
            setISelectedSubjects([...iSelectedSubjects, subj]);
        }
    };

    const handleAddStudent = () => {
        if (!sName || !sGrade) return alert('名前と学年を入力してください');
        addStudent({
            id: `s-${Date.now()}`,
            name: sName,
            grade: sGrade,
            status: 'active',
            registeredSubjects: sRegisteredSubjects
        });
        setSName('');
        setSGrade('');
        setSRegisteredSubjects([]);
        alert('生徒を追加しました');
    };

    const handleRemoveStudent = (id: string, name: string) => {
        if (confirm(`${name} さんを削除（退塾）しますか？`)) {
            removeStudent(id);
        }
    };

    const handleAddInstructor = () => {
        if (!iName) return alert('名前を入力してください');
        addInstructor({
            id: `t-${Date.now()}`,
            name: iName,
            subjects: iSelectedSubjects,
            teachingRate: iTeachingRate ? parseInt(iTeachingRate) : undefined,
            officeRate: iOfficeRate ? parseInt(iOfficeRate) : undefined,
            transportationCost: iTransportCost ? parseInt(iTransportCost) : undefined
        });
        setIName('');
        setITeachingRate('');
        setIOfficeRate('');
        setITransportCost('');
        setISelectedSubjects([]);
        alert('講師を追加しました');
    };

    const handleRemoveInstructor = (id: string, name: string) => {
        if (confirm(`${name} 先生を削除しますか？`)) {
            removeInstructor(id);
        }
    };

    return (
        <div className="space-y-6">
            <div className="glass-panel" style={{ padding: '3rem', maxWidth: '1000px', margin: '0 auto' }}>
                <h2 style={{ marginBottom: '2rem', textAlign: 'center' }}>生徒・講師登録</h2>

                <div style={{ display: 'flex', gap: '1rem', marginBottom: '2.5rem', borderBottom: '1px solid var(--card-border)' }}>
                    <button
                        onClick={() => setActiveTab('student')}
                        style={{
                            flex: 1,
                            padding: '1rem',
                            borderBottom: activeTab === 'student' ? '2px solid var(--primary)' : '2px solid transparent',
                            color: activeTab === 'student' ? 'var(--primary)' : 'var(--secondary)',
                            background: 'none', border: 'none', cursor: 'pointer', fontWeight: 'bold',
                            transition: 'all 0.3s'
                        }}
                    >
                        生徒登録・一覧
                    </button>
                    <button
                        onClick={() => setActiveTab('instructor')}
                        style={{
                            flex: 1,
                            padding: '1rem',
                            borderBottom: activeTab === 'instructor' ? '2px solid var(--primary)' : '2px solid transparent',
                            color: activeTab === 'instructor' ? 'var(--primary)' : 'var(--secondary)',
                            background: 'none', border: 'none', cursor: 'pointer', fontWeight: 'bold',
                            transition: 'all 0.3s'
                        }}
                    >
                        講師登録・一覧
                    </button>
                </div>

                {activeTab === 'student' && (
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
                        {/* Form */}
                        <div className="space-y-6">
                            <h3>新規登録</h3>
                            <div>
                                <label style={{ display: 'block', marginBottom: '0.8rem', color: 'var(--secondary)', fontSize: '0.9rem' }}>生徒名</label>
                                <input
                                    type="text"
                                    value={sName}
                                    onChange={(e) => setSName(e.target.value)}
                                    placeholder="例: 佐藤 健太"
                                    style={{ fontSize: '1.1rem' }}
                                />
                            </div>
                            <div>
                                <label style={{ display: 'block', marginBottom: '0.8rem', color: 'var(--secondary)', fontSize: '0.9rem' }}>学年</label>
                                <select value={sGrade} onChange={(e) => setSGrade(e.target.value)} style={{ fontSize: '1.1rem' }}>
                                    <option value="">選択</option>
                                    <option value="小4">小4</option>
                                    <option value="小5">小5</option>
                                    <option value="小6">小6</option>
                                    <option value="中1">中1</option>
                                    <option value="中2">中2</option>
                                    <option value="中3">中3</option>
                                    <option value="高1">高1</option>
                                    <option value="高2">高2</option>
                                    <option value="高3">高3</option>
                                    <option value="既卒">既卒</option>
                                </select>
                            </div>

                            <div>
                                <label style={{ display: 'block', marginBottom: '0.8rem', color: 'var(--secondary)', fontSize: '0.9rem' }}>受講科目（コマ数設定）</label>
                                <div style={{ marginBottom: '1rem', background: '#f8fafc', padding: '1rem', borderRadius: '8px', border: '1px solid var(--card-border)' }}>
                                    <p style={{ fontSize: '0.8rem', marginBottom: '0.5rem', fontWeight: 'bold' }}>科目追加</p>
                                    <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.5rem' }}>
                                        <select value={sTempSubject} onChange={e => setSTempSubject(e.target.value)} style={{ flex: 1 }}>
                                            {AVAILABLE_SUBJECTS.map(s => <option key={s} value={s}>{s}</option>)}
                                        </select>
                                        <button type="button" className="btn btn-secondary" onClick={() => addStudentSubject(sTempSubject)}>単科追加</button>
                                    </div>

                                    <p style={{ fontSize: '0.8rem', margin: '0.8rem 0 0.5rem', fontWeight: 'bold' }}>複数科目（1コマで複数実施）</p>
                                    <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                                        <span style={{ fontSize: '0.8rem' }}>例: 英語・国語</span>
                                        <input
                                            type="text"
                                            placeholder="自由入力 (例: 英・数)"
                                            id="customSubj"
                                            style={{ flex: 1 }}
                                        />
                                        <button type="button" className="btn btn-secondary" onClick={() => {
                                            const val = (document.getElementById('customSubj') as HTMLInputElement).value;
                                            if (val) {
                                                addStudentSubject(val);
                                                (document.getElementById('customSubj') as HTMLInputElement).value = '';
                                            }
                                        }}>複合追加</button>
                                    </div>
                                </div>
                                <div style={{ border: '1px solid var(--card-border)', borderRadius: '8px', padding: '1rem', minHeight: '100px', background: '#f8fafc' }}>
                                    {sRegisteredSubjects.length === 0 ? (
                                        <span style={{ color: 'var(--secondary)' }}>科目が登録されていません</span>
                                    ) : (
                                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                                            {sRegisteredSubjects.map((subj, idx) => (
                                                <div key={idx} className="badge badge-normal" style={{ padding: '0.5rem 0.8rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                                    {subj}
                                                    <span
                                                        onClick={() => removeStudentSubject(idx)}
                                                        style={{ cursor: 'pointer', fontWeight: 'bold', color: 'var(--danger)' }}
                                                    >×</span>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                                <div style={{ textAlign: 'right', marginTop: '0.2rem', fontWeight: 'bold', color: 'var(--primary)' }}>
                                    週 {sRegisteredSubjects.length} コマ
                                </div>
                            </div>

                            <button className="btn btn-primary" style={{ width: '100%', marginTop: '1rem', padding: '1rem' }} onClick={handleAddStudent}>登録する</button>
                        </div>

                        {/* List */}
                        <div>
                            <h3>登録済み生徒 ({students.length})</h3>
                            <div style={{ marginTop: '1rem', maxHeight: '600px', overflowY: 'auto' }}>
                                <ul className="space-y-2">
                                    {students.map(s => (
                                        <li key={s.id} className="glass-panel" style={{ padding: '0.8rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                            <div style={{ flex: 1 }}>
                                                <div style={{ fontWeight: 'bold' }}>{s.name} ({s.grade})</div>
                                                <div style={{ fontSize: '0.8rem', color: 'var(--secondary)', display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginTop: '0.3rem' }}>
                                                    <span style={{ fontWeight: 'bold', color: 'var(--info)' }}>週{s.registeredSubjects?.length || 0}回:</span>
                                                    {s.registeredSubjects?.map((sub, i) => <span key={i} style={{ background: '#e2e8f0', padding: '0 4px', borderRadius: '4px' }}>{sub}</span>)}
                                                </div>
                                            </div>
                                            <button onClick={() => handleRemoveStudent(s.id, s.name)} className="btn btn-secondary" style={{ fontSize: '0.8rem', padding: '0.3rem 0.6rem', color: 'var(--danger)', marginLeft: '0.5rem' }}>削除</button>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'instructor' && (
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
                        <div className="space-y-6">
                            <h3>新規登録</h3>
                            <div>
                                <label style={{ display: 'block', marginBottom: '0.8rem', color: 'var(--secondary)', fontSize: '0.9rem' }}>講師名</label>
                                <input
                                    type="text"
                                    value={iName}
                                    onChange={(e) => setIName(e.target.value)}
                                    placeholder="例: 山田 太郎"
                                    style={{ fontSize: '1.1rem' }}
                                />
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.5rem' }}>
                                <div>
                                    <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--secondary)' }}>指導時給</label>
                                    <input type="number" value={iTeachingRate} onChange={e => setITeachingRate(e.target.value)} placeholder="0" />
                                </div>
                                <div>
                                    <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--secondary)' }}>事務時給</label>
                                    <input type="number" value={iOfficeRate} onChange={e => setIOfficeRate(e.target.value)} placeholder="0" />
                                </div>
                                <div>
                                    <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--secondary)' }}>交通費(日)</label>
                                    <input type="number" value={iTransportCost} onChange={e => setITransportCost(e.target.value)} placeholder="0" />
                                </div>
                            </div>

                            <div>
                                <label style={{ display: 'block', marginBottom: '0.8rem', color: 'var(--secondary)', fontSize: '0.9rem' }}>指導可能科目</label>
                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                                    {AVAILABLE_SUBJECTS.map(subj => (
                                        <button
                                            key={subj}
                                            onClick={() => handleInstructorSubjectToggle(subj)}
                                            style={{
                                                padding: '0.4rem 0.8rem',
                                                borderRadius: '20px',
                                                border: `1px solid ${iSelectedSubjects.includes(subj) ? 'var(--primary)' : 'var(--card-border)'}`,
                                                background: iSelectedSubjects.includes(subj) ? 'rgba(59, 130, 246, 0.2)' : 'transparent',
                                                color: iSelectedSubjects.includes(subj) ? 'var(--primary)' : 'var(--secondary)',
                                                cursor: 'pointer',
                                                fontSize: '0.8rem'
                                            }}
                                        >
                                            {subj}
                                        </button>
                                    ))}
                                </div>
                            </div>
                            <button className="btn btn-primary" style={{ width: '100%', marginTop: '1rem', padding: '1rem' }} onClick={handleAddInstructor}>登録する</button>
                        </div>

                        {/* List */}
                        <div>
                            <h3>登録済み講師 ({instructors.length})</h3>
                            <div style={{ marginTop: '1rem', maxHeight: '600px', overflowY: 'auto' }}>
                                <ul className="space-y-2">
                                    {instructors.map(i => (
                                        <li key={i.id} className="glass-panel" style={{ padding: '0.8rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                            <div style={{ flex: 1 }}>
                                                <div style={{ fontWeight: 'bold', fontSize: '0.9rem' }}>{i.name}</div>
                                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', fontSize: '0.75rem', color: 'var(--secondary)' }}>
                                                    <span>指導: ¥{i.teachingRate || '-'}</span>
                                                    <span>事務: ¥{i.officeRate || '-'}</span>
                                                    <span>交通: ¥{i.transportationCost || '-'}</span>
                                                </div>
                                            </div>
                                            <button onClick={() => handleRemoveInstructor(i.id, i.name)} className="btn btn-secondary" style={{ fontSize: '0.8rem', padding: '0.3rem 0.6rem', color: 'var(--danger)' }}>削除</button>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
