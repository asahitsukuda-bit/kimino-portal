
-- Students Table
CREATE TABLE IF NOT EXISTS students (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  grade TEXT,
  status TEXT DEFAULT 'active',
  registered_subjects TEXT[] DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Instructors Table
CREATE TABLE IF NOT EXISTS instructors (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  subjects TEXT[] DEFAULT '{}',
  teaching_rate INTEGER,
  office_rate INTEGER,
  transportation_cost INTEGER,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Recurring Slots Table
CREATE TABLE IF NOT EXISTS recurring_slots (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  day_of_week TEXT NOT NULL,
  time_slot TEXT NOT NULL,
  subject TEXT,
  student_id UUID REFERENCES students(id) ON DELETE CASCADE,
  instructor_id UUID REFERENCES instructors(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Schedules Table
CREATE TABLE IF NOT EXISTS schedules (
  id TEXT PRIMARY KEY, -- Using composite IDs or custom strings for now
  date DATE NOT NULL,
  time_slot TEXT NOT NULL,
  subject TEXT,
  student_id UUID REFERENCES students(id) ON DELETE CASCADE,
  instructor_id UUID REFERENCES instructors(id) ON DELETE CASCADE,
  status TEXT DEFAULT 'normal',
  work_type TEXT DEFAULT 'teaching',
  description TEXT,
  original_date DATE,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- RLS (Row Level Security) - Simplified for now (allowing all authenticated/anon for prototype)
ALTER TABLE students ENABLE ROW LEVEL SECURITY;
ALTER TABLE instructors ENABLE ROW LEVEL SECURITY;
ALTER TABLE recurring_slots ENABLE ROW LEVEL SECURITY;
ALTER TABLE schedules ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow all for anon" ON students FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all for anon" ON instructors FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all for anon" ON recurring_slots FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all for anon" ON schedules FOR ALL USING (true) WITH CHECK (true);
