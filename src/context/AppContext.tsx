'use client';

import React, { createContext, useContext, useState, ReactNode, useEffect, useRef } from 'react';
import { Student, Instructor, ScheduleItem, ScheduleStatus, RecurringSlot } from '@/types';
import { TIME_SLOTS, DAYS_OF_WEEK } from '@/lib/constants';
import { supabase } from '@/lib/supabase';

interface AppContextType {
    students: Student[];
    instructors: Instructor[];
    schedules: ScheduleItem[];
    recurringSlots: RecurringSlot[];
    loading: boolean;
    refreshData: () => Promise<void>;
    addSchedule: (item: ScheduleItem) => Promise<void>;
    updateSchedule: (id: string, updates: Partial<ScheduleItem>) => Promise<void>;
    addStudent: (student: Student) => Promise<void>;
    removeStudent: (id: string) => Promise<void>;
    addInstructor: (instructor: Instructor) => Promise<void>;
    removeInstructor: (id: string) => Promise<void>;
    addRecurringSlot: (slot: RecurringSlot) => Promise<void>;
    removeRecurringSlot: (id: string) => Promise<void>;
    getStudentName: (id: string) => string;
    getInstructorName: (id: string) => string;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
    const [students, setStudents] = useState<Student[]>([]);
    const [instructors, setInstructors] = useState<Instructor[]>([]);
    const [recurringSlots, setRecurringSlots] = useState<RecurringSlot[]>([]);
    const [schedules, setSchedules] = useState<ScheduleItem[]>([]);
    const [loading, setLoading] = useState(true);

    const refreshData = async () => {
        setLoading(true);
        try {
            const [
                { data: stData },
                { data: instData },
                { data: slotData },
                { data: schData }
            ] = await Promise.all([
                supabase.from('students').select('*').order('name'),
                supabase.from('instructors').select('*').order('name'),
                supabase.from('recurring_slots').select('*'),
                supabase.from('schedules').select('*')
            ]);

            const studentsList = stData ? stData.map(s => ({
                id: s.id,
                name: s.name,
                grade: s.grade,
                status: s.status,
                registeredSubjects: s.registered_subjects
            })) : [];

            const instructorsList = instData ? instData.map(i => ({
                id: i.id,
                name: i.name,
                subjects: i.subjects,
                teachingRate: i.teaching_rate,
                officeRate: i.office_rate,
                transportationCost: i.transportation_cost
            })) : [];

            const recurringList = slotData ? slotData.map(r => ({
                id: r.id,
                dayOfWeek: r.day_of_week,
                timeSlot: r.time_slot,
                subject: r.subject,
                studentId: r.student_id,
                instructorId: r.instructor_id
            })) : [];

            const manualSchedules = schData ? schData.map(s => ({
                id: s.id,
                date: s.date,
                timeSlot: s.time_slot,
                subject: s.subject,
                studentId: s.student_id,
                instructorId: s.instructor_id,
                status: s.status as ScheduleStatus,
                workType: s.work_type,
                description: s.description,
                originalDate: s.original_date,
                notes: s.notes
            })) : [];

            // Project recurring slots into instances
            const generated: ScheduleItem[] = [];
            const today = new Date();
            const startDate = new Date(today);
            startDate.setMonth(today.getMonth() - 1);
            const endDate = new Date(today);
            endDate.setMonth(today.getMonth() + 3);

            for (let d = new Date(startDate); d <= endDate; d.setDate(d.getDate() + 1)) {
                const dayName = d.toLocaleDateString('en-US', { weekday: 'long' });
                const daySlots = recurringList.filter(r => r.dayOfWeek === dayName);

                daySlots.forEach(slot => {
                    const dateStr = d.toISOString().split('T')[0];
                    const instanceId = `sch-${slot.id}-${dateStr}`;

                    // Only add if no manual override exists for THIS specific slot and date
                    if (!manualSchedules.some(m => m.id === instanceId)) {
                        generated.push({
                            id: instanceId,
                            date: dateStr,
                            timeSlot: slot.timeSlot,
                            subject: slot.subject,
                            studentId: slot.studentId,
                            instructorId: slot.instructorId,
                            status: 'normal',
                            workType: 'teaching'
                        });
                    }
                });
            }

            setStudents(studentsList);
            setInstructors(instructorsList);
            setRecurringSlots(recurringList);
            setSchedules([...manualSchedules, ...generated]);

        } catch (error) {
            console.error('Error fetching data:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        refreshData();
    }, []);

    const addStudent = async (student: Student) => {
        const { id, ...data } = student;
        const { error } = await supabase.from('students').insert({
            name: data.name,
            grade: data.grade,
            status: data.status,
            registered_subjects: data.registeredSubjects
        });
        if (error) console.error(error);
        await refreshData();
    };

    const removeStudent = async (id: string) => {
        await supabase.from('students').delete().eq('id', id);
        await refreshData();
    };

    const addInstructor = async (instructor: Instructor) => {
        const { id, ...data } = instructor;
        const { error } = await supabase.from('instructors').insert({
            name: data.name,
            subjects: data.subjects,
            teaching_rate: data.teachingRate,
            office_rate: data.officeRate,
            transportation_cost: data.transportationCost
        });
        if (error) console.error(error);
        await refreshData();
    };

    const removeInstructor = async (id: string) => {
        await supabase.from('instructors').delete().eq('id', id);
        await refreshData();
    };

    const addRecurringSlot = async (slot: RecurringSlot) => {
        const { id, ...data } = slot;
        const { error } = await supabase.from('recurring_slots').insert({
            day_of_week: data.dayOfWeek,
            time_slot: data.timeSlot,
            subject: data.subject,
            student_id: data.studentId,
            instructor_id: data.instructorId
        });
        if (error) console.error(error);

        // After adding a recurring slot, we theoretically should generate future schedules in DB
        // For simplicity in this step, let's just refresh the data.
        // real logic would involve a trigger or a function to populate 'schedules' table
        await refreshData();
    };

    const removeRecurringSlot = async (id: string) => {
        await supabase.from('recurring_slots').delete().eq('id', id);
        await refreshData();
    };

    const addSchedule = async (item: ScheduleItem) => {
        const { error } = await supabase.from('schedules').insert({
            id: item.id,
            date: item.date,
            time_slot: item.timeSlot,
            subject: item.subject,
            student_id: item.studentId,
            instructor_id: item.instructorId,
            status: item.status,
            work_type: item.workType,
            description: item.description,
            original_date: item.originalDate,
            notes: item.notes
        });
        if (error) console.error(error);
        await refreshData();
    };

    const updateSchedule = async (id: string, updates: Partial<ScheduleItem>) => {
        const dbUpdates: any = {};
        if (updates.date) dbUpdates.date = updates.date;
        if (updates.timeSlot) dbUpdates.time_slot = updates.timeSlot;
        if (updates.subject) dbUpdates.subject = updates.subject;
        if (updates.studentId) dbUpdates.student_id = updates.studentId;
        if (updates.instructorId) dbUpdates.instructor_id = updates.instructorId;
        if (updates.status) dbUpdates.status = updates.status;
        if (updates.workType) dbUpdates.work_type = updates.workType;
        if (updates.description) dbUpdates.description = updates.description;
        if (updates.notes) dbUpdates.notes = updates.notes;

        const { error } = await supabase.from('schedules').update(dbUpdates).eq('id', id);
        if (error) console.error(error);
        await refreshData();
    };

    const getStudentName = (id: string) => students.find(s => s.id === id)?.name || 'Unknown';
    const getInstructorName = (id: string) => instructors.find(i => i.id === id)?.name || 'Unknown';

    return (
        <AppContext.Provider value={{
            students,
            instructors,
            schedules,
            recurringSlots,
            loading,
            refreshData,
            addSchedule,
            updateSchedule,
            addStudent,
            removeStudent,
            addInstructor,
            removeInstructor,
            addRecurringSlot,
            removeRecurringSlot,
            getStudentName,
            getInstructorName
        }}>
            {children}
        </AppContext.Provider>
    );
}

export function useApp() {
    const context = useContext(AppContext);
    if (context === undefined) {
        throw new Error('useApp must be used within an AppProvider');
    }
    return context;
}
