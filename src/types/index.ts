export type UserRole = 'admin' | 'instructor';

export type User = {
    id: string;
    username: string;
    role: UserRole;
    name: string;
};

export type Student = {
    id: string;
    name: string;
    grade: string;
    status: 'active' | 'inactive';
    registeredSubjects?: string[];
};

export type Instructor = {
    id: string;
    name: string;
    subjects: string[];
    teachingRate?: number;
    officeRate?: number;
    transportationCost?: number;
    availableHours?: string[];
};

export type ScheduleStatus = 'normal' | 'reschedule' | 'substitution' | 'hold';

export type WorkType = 'teaching' | 'mtg' | 'coaching' | 'other';

export type ScheduleItem = {
    id: string;
    date: string;
    timeSlot: string;
    subject?: string;
    studentId?: string;
    instructorId: string;
    status: ScheduleStatus;
    workType: WorkType;
    description?: string;
    originalDate?: string;
    notes?: string;
};

export type RecurringSlot = {
    id: string;
    dayOfWeek: string;
    timeSlot: string;
    subject: string;
    studentId: string;
    instructorId: string;
};
