-- ==============================================================================
-- MIND TONIC: PRODUCTION SUPABASE POSTGRESQL SCHEMA, RBAC, RLS & REALTIME
-- Run this idempotent script in Supabase SQL Editor:
-- https://supabase.com/dashboard/project/vyjqzwjgtgominrllmzf/sql
-- ==============================================================================

-- 1. EXTENSIONS
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ==============================================================================
-- 2. PROFILES, PROTECTED USER ROLES & PREFERENCES
-- ==============================================================================

CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT,
    full_name TEXT NOT NULL DEFAULT 'Student',
    avatar_url TEXT,
    college_name TEXT DEFAULT '',
    semester INTEGER DEFAULT 1,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'suspended', 'deleted')),
    last_active_at TIMESTAMPTZ DEFAULT NOW(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Protected Role Table (Users CANNOT self-assign or modify roles)
CREATE TABLE IF NOT EXISTS public.user_roles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE,
    role TEXT NOT NULL DEFAULT 'student' CHECK (role IN ('student', 'admin')),
    assigned_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_user_roles_user_id ON public.user_roles(user_id);
CREATE INDEX IF NOT EXISTS idx_profiles_created_at ON public.profiles(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_profiles_status ON public.profiles(status);

-- Ensure column alignment if profiles existed from an earlier draft
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS email TEXT;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'active';
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS last_active_at TIMESTAMPTZ DEFAULT NOW();

CREATE TABLE IF NOT EXISTS public.user_preferences (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE,
    working_hours_start TEXT DEFAULT '09:00',
    working_hours_end TEXT DEFAULT '18:00',
    sleep_start TEXT DEFAULT '23:00',
    sleep_end TEXT DEFAULT '07:00',
    break_duration INTEGER DEFAULT 15,
    timezone TEXT DEFAULT 'Asia/Kolkata',
    theme TEXT DEFAULT 'light',
    notifications_enabled BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.user_preferences ADD COLUMN IF NOT EXISTS notifications_enabled BOOLEAN DEFAULT TRUE;

-- ==============================================================================
-- 3. TASKS
-- ==============================================================================

CREATE TABLE IF NOT EXISTS public.tasks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    description TEXT DEFAULT '',
    category TEXT DEFAULT 'study',
    priority TEXT DEFAULT 'medium',
    status TEXT DEFAULT 'pending',
    estimated_duration INTEGER DEFAULT 60,
    deadline TIMESTAMPTZ,
    is_fixed BOOLEAN DEFAULT FALSE,
    fixed_start_time TEXT,
    fixed_end_time TEXT,
    is_recurring BOOLEAN DEFAULT FALSE,
    recurrence_pattern TEXT,
    tags TEXT[] DEFAULT '{}',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.tasks ADD COLUMN IF NOT EXISTS is_recurring BOOLEAN DEFAULT FALSE;
ALTER TABLE public.tasks ADD COLUMN IF NOT EXISTS recurrence_pattern TEXT;

CREATE INDEX IF NOT EXISTS idx_tasks_user_id ON public.tasks(user_id);
CREATE INDEX IF NOT EXISTS idx_tasks_status ON public.tasks(status);
CREATE INDEX IF NOT EXISTS idx_tasks_deadline ON public.tasks(deadline);
CREATE INDEX IF NOT EXISTS idx_tasks_created_at ON public.tasks(created_at DESC);

-- ==============================================================================
-- 4. SCHEDULES & SCHEDULE EVENTS
-- ==============================================================================

CREATE TABLE IF NOT EXISTS public.schedules (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    date DATE NOT NULL,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'completed', 'cancelled', 'archived')),
    is_draft BOOLEAN DEFAULT FALSE,
    total_focus_minutes INTEGER DEFAULT 0,
    completed_minutes INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(user_id, date)
);

ALTER TABLE public.schedules ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'active';
ALTER TABLE public.schedules ADD COLUMN IF NOT EXISTS is_draft BOOLEAN DEFAULT FALSE;
ALTER TABLE public.schedules ADD COLUMN IF NOT EXISTS total_focus_minutes INTEGER DEFAULT 0;
ALTER TABLE public.schedules ADD COLUMN IF NOT EXISTS completed_minutes INTEGER DEFAULT 0;

CREATE INDEX IF NOT EXISTS idx_schedules_user_date ON public.schedules(user_id, date);
CREATE INDEX IF NOT EXISTS idx_schedules_status_date ON public.schedules(status, date);

CREATE TABLE IF NOT EXISTS public.schedule_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    schedule_id UUID NOT NULL REFERENCES public.schedules(id) ON DELETE CASCADE,
    task_id UUID REFERENCES public.tasks(id) ON DELETE SET NULL,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    start_time TEXT NOT NULL,
    end_time TEXT NOT NULL,
    type TEXT DEFAULT 'flexible',
    status TEXT DEFAULT 'scheduled',
    priority TEXT DEFAULT 'medium',
    category TEXT DEFAULT 'study',
    notes TEXT DEFAULT '',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_schedule_events_schedule ON public.schedule_events(schedule_id);
CREATE INDEX IF NOT EXISTS idx_schedule_events_user ON public.schedule_events(user_id);

-- ==============================================================================
-- 5. HABITS & HABIT LOGS
-- ==============================================================================

CREATE TABLE IF NOT EXISTS public.habits (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    description TEXT DEFAULT '',
    category TEXT DEFAULT 'health',
    frequency TEXT DEFAULT 'daily',
    target_days_per_week INTEGER DEFAULT 7,
    color TEXT DEFAULT '#0f172a',
    current_streak INTEGER DEFAULT 0,
    longest_streak INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.habits ADD COLUMN IF NOT EXISTS target_days_per_week INTEGER DEFAULT 7;
ALTER TABLE public.habits ADD COLUMN IF NOT EXISTS current_streak INTEGER DEFAULT 0;
ALTER TABLE public.habits ADD COLUMN IF NOT EXISTS longest_streak INTEGER DEFAULT 0;

CREATE TABLE IF NOT EXISTS public.habit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    habit_id UUID NOT NULL REFERENCES public.habits(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    date DATE NOT NULL,
    completed BOOLEAN DEFAULT TRUE,
    notes TEXT DEFAULT '',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(habit_id, date)
);

CREATE INDEX IF NOT EXISTS idx_habits_user ON public.habits(user_id);
CREATE INDEX IF NOT EXISTS idx_habit_logs_date ON public.habit_logs(user_id, date);

-- ==============================================================================
-- 6. LEARNING: STUDY SUBJECTS, REVISION SCHEDULES (SM-2), STUDY SESSIONS
-- ==============================================================================

CREATE TABLE IF NOT EXISTS public.study_subjects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    code TEXT DEFAULT '',
    color TEXT DEFAULT '#0f172a',
    icon TEXT DEFAULT 'BookOpen',
    target_hours INTEGER DEFAULT 40,
    total_study_minutes INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_study_subjects_user ON public.study_subjects(user_id);

CREATE TABLE IF NOT EXISTS public.revision_schedules (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    subject_id UUID NOT NULL REFERENCES public.study_subjects(id) ON DELETE CASCADE,
    topic_name TEXT NOT NULL,
    notes TEXT DEFAULT '',
    difficulty TEXT DEFAULT 'medium',
    repetitions INTEGER DEFAULT 0,
    interval INTEGER DEFAULT 1,
    easiness_factor NUMERIC(4,2) DEFAULT 2.50,
    next_review_date DATE DEFAULT CURRENT_DATE,
    confidence INTEGER DEFAULT 3,
    last_reviewed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_revision_user_due ON public.revision_schedules(user_id, next_review_date);
CREATE INDEX IF NOT EXISTS idx_revision_subject ON public.revision_schedules(subject_id);

CREATE TABLE IF NOT EXISTS public.study_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    subject_id UUID NOT NULL REFERENCES public.study_subjects(id) ON DELETE CASCADE,
    topic_name TEXT DEFAULT '',
    duration_minutes INTEGER NOT NULL DEFAULT 30,
    focus_rating INTEGER DEFAULT 4,
    notes TEXT DEFAULT '',
    started_at TIMESTAMPTZ,
    ended_at TIMESTAMPTZ DEFAULT NOW(),
    date DATE NOT NULL DEFAULT CURRENT_DATE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_study_sessions_user_date ON public.study_sessions(user_id, date);

-- ==============================================================================
-- 7. DOCUMENTS & EXPENSES
-- ==============================================================================

CREATE TABLE IF NOT EXISTS public.documents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    original_name TEXT NOT NULL,
    file_path TEXT NOT NULL,
    file_type TEXT NOT NULL,
    file_size BIGINT NOT NULL,
    category TEXT DEFAULT 'receipt',
    ocr_status TEXT DEFAULT 'pending',
    ocr_text TEXT DEFAULT '',
    ocr_data JSONB DEFAULT '{}'::jsonb,
    is_linked_to_expense BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_documents_user ON public.documents(user_id);
CREATE INDEX IF NOT EXISTS idx_documents_category ON public.documents(category);

CREATE TABLE IF NOT EXISTS public.expenses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    amount NUMERIC(12,2) NOT NULL,
    category TEXT DEFAULT 'other',
    payment_method TEXT DEFAULT 'upi',
    date DATE NOT NULL,
    is_college_fee BOOLEAN DEFAULT FALSE,
    fee_details JSONB DEFAULT '{}'::jsonb,
    status TEXT DEFAULT 'paid',
    due_date DATE,
    document_id UUID REFERENCES public.documents(id) ON DELETE SET NULL,
    notes TEXT DEFAULT '',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_expenses_user ON public.expenses(user_id);
CREATE INDEX IF NOT EXISTS idx_expenses_date ON public.expenses(date);

-- ==============================================================================
-- 8. NOTIFICATIONS & AI CONVERSATIONS
-- ==============================================================================

CREATE TABLE IF NOT EXISTS public.notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    type TEXT DEFAULT 'schedule',
    priority TEXT DEFAULT 'medium',
    is_read BOOLEAN DEFAULT FALSE,
    link TEXT DEFAULT '',
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.notifications ADD COLUMN IF NOT EXISTS priority TEXT DEFAULT 'medium';
ALTER TABLE public.notifications ADD COLUMN IF NOT EXISTS is_read BOOLEAN DEFAULT FALSE;
ALTER TABLE public.notifications ADD COLUMN IF NOT EXISTS link TEXT DEFAULT '';
ALTER TABLE public.notifications ADD COLUMN IF NOT EXISTS metadata JSONB DEFAULT '{}'::jsonb;

CREATE INDEX IF NOT EXISTS idx_notifications_user ON public.notifications(user_id);

CREATE TABLE IF NOT EXISTS public.ai_conversations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    title TEXT DEFAULT 'Productivity Assistant',
    messages JSONB DEFAULT '[]'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_ai_conversations_user ON public.ai_conversations(user_id);

-- ==============================================================================
-- 9. PLATFORM ACTIVITY LOGS, FEATURE EVENTS & SYSTEM SETTINGS (ADMIN)
-- ==============================================================================

CREATE TABLE IF NOT EXISTS public.system_settings (
    id TEXT PRIMARY KEY DEFAULT 'global_settings',
    maintenance_mode BOOLEAN DEFAULT FALSE,
    registration_open BOOLEAN DEFAULT TRUE,
    ai_assistant_enabled BOOLEAN DEFAULT TRUE,
    max_daily_tasks_per_user INTEGER DEFAULT 50,
    backup_schedule TEXT DEFAULT 'Daily at 02:00 AM',
    updated_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO public.system_settings (id) VALUES ('global_settings') ON CONFLICT (id) DO NOTHING;

CREATE TABLE IF NOT EXISTS public.activity_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    event_type TEXT NOT NULL DEFAULT 'system',
    title TEXT NOT NULL,
    description TEXT DEFAULT '',
    icon_type TEXT DEFAULT 'system',
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.activity_logs ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL;
ALTER TABLE public.activity_logs ADD COLUMN IF NOT EXISTS event_type TEXT NOT NULL DEFAULT 'system';
ALTER TABLE public.activity_logs ADD COLUMN IF NOT EXISTS metadata JSONB DEFAULT '{}'::jsonb;
ALTER TABLE public.activity_logs ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ NOT NULL DEFAULT NOW();

CREATE INDEX IF NOT EXISTS idx_activity_logs_created ON public.activity_logs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_activity_logs_user ON public.activity_logs(user_id);

CREATE TABLE IF NOT EXISTS public.feature_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    feature TEXT NOT NULL CHECK (feature IN ('routine', 'tasks', 'habits', 'ai_assistant', 'learning', 'documents', 'expenses')),
    action TEXT NOT NULL,
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_feature_events_created ON public.feature_events(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_feature_events_feature ON public.feature_events(feature);

-- ==============================================================================
-- 10. SECURITY DEFINER ROLE CHECK & AUTH TRIGGERS
-- ==============================================================================

CREATE OR REPLACE FUNCTION public.is_admin(check_user_id UUID DEFAULT auth.uid())
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = check_user_id
      AND role = 'admin'
  );
$$;

-- Trigger: Provision clean student workspace + protected role on new signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_name TEXT;
BEGIN
  v_name := COALESCE(
    NULLIF(TRIM(NEW.raw_user_meta_data->>'full_name'), ''),
    NULLIF(TRIM(NEW.raw_user_meta_data->>'name'), ''),
    SPLIT_PART(NEW.email, '@', 1),
    'Student'
  );

  INSERT INTO public.profiles (id, email, full_name, status)
  VALUES (NEW.id, NEW.email, v_name, 'active')
  ON CONFLICT (id) DO UPDATE SET
    email = EXCLUDED.email,
    full_name = COALESCE(NULLIF(public.profiles.full_name, ''), EXCLUDED.full_name);

  -- Always assign 'student' on public registration (admin must be promoted explicitly via DB/trusted admin)
  INSERT INTO public.user_roles (user_id, role)
  VALUES (NEW.id, 'student')
  ON CONFLICT (user_id) DO NOTHING;

  INSERT INTO public.user_preferences (user_id)
  VALUES (NEW.id)
  ON CONFLICT (user_id) DO NOTHING;

  INSERT INTO public.activity_logs (user_id, event_type, title, description, icon_type, metadata)
  VALUES (
    NEW.id,
    'user_registered',
    'New user registered',
    v_name || ' created a Mind Tonic account',
    'user',
    jsonb_build_object('role', 'student')
  );

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Backfill any pre-existing auth.users rows safely (non-destructive)
INSERT INTO public.profiles (id, email, full_name, status, created_at)
SELECT
  u.id,
  u.email,
  COALESCE(NULLIF(TRIM(u.raw_user_meta_data->>'full_name'), ''), NULLIF(TRIM(u.raw_user_meta_data->>'name'), ''), SPLIT_PART(u.email, '@', 1)),
  'active',
  u.created_at
FROM auth.users u
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.user_roles (user_id, role)
SELECT u.id, 'student'
FROM auth.users u
ON CONFLICT (user_id) DO NOTHING;

-- ==============================================================================
-- 11. AUTOMATIC REAL-TIME AUDIT & FEATURE TELEMETRY TRIGGERS
-- ==============================================================================

CREATE OR REPLACE FUNCTION public.log_task_activity()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_name TEXT;
BEGIN
  SELECT COALESCE(full_name, 'Student') INTO v_name FROM public.profiles WHERE id = NEW.user_id;

  IF TG_OP = 'INSERT' THEN
    INSERT INTO public.activity_logs (user_id, event_type, title, description, icon_type, metadata)
    VALUES (NEW.user_id, 'task_created', 'Task created', v_name || ' added task "' || LEFT(NEW.title, 60) || '"', 'task', jsonb_build_object('task_id', NEW.id, 'priority', NEW.priority));

    INSERT INTO public.feature_events (user_id, feature, action, metadata)
    VALUES (NEW.user_id, 'tasks', 'create_task', jsonb_build_object('task_id', NEW.id));
  ELSIF TG_OP = 'UPDATE' AND OLD.status IS DISTINCT FROM NEW.status AND NEW.status = 'completed' THEN
    INSERT INTO public.activity_logs (user_id, event_type, title, description, icon_type, metadata)
    VALUES (NEW.user_id, 'task_completed', 'Task completed', v_name || ' completed "' || LEFT(NEW.title, 60) || '"', 'task', jsonb_build_object('task_id', NEW.id));

    INSERT INTO public.feature_events (user_id, feature, action, metadata)
    VALUES (NEW.user_id, 'tasks', 'complete_task', jsonb_build_object('task_id', NEW.id));
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_task_activity ON public.tasks;
CREATE TRIGGER trg_task_activity
  AFTER INSERT OR UPDATE ON public.tasks
  FOR EACH ROW EXECUTE FUNCTION public.log_task_activity();

CREATE OR REPLACE FUNCTION public.log_schedule_activity()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_name TEXT;
BEGIN
  SELECT COALESCE(full_name, 'Student') INTO v_name FROM public.profiles WHERE id = NEW.user_id;

  IF TG_OP = 'INSERT' THEN
    INSERT INTO public.activity_logs (user_id, event_type, title, description, icon_type, metadata)
    VALUES (NEW.user_id, 'schedule_created', 'Schedule generated', v_name || ' generated routine for ' || NEW.date::TEXT, 'calendar', jsonb_build_object('schedule_id', NEW.id, 'date', NEW.date));

    INSERT INTO public.feature_events (user_id, feature, action, metadata)
    VALUES (NEW.user_id, 'routine', 'generate_schedule', jsonb_build_object('schedule_id', NEW.id));
  ELSIF TG_OP = 'UPDATE' THEN
    INSERT INTO public.activity_logs (user_id, event_type, title, description, icon_type, metadata)
    VALUES (NEW.user_id, 'schedule_updated', 'Schedule updated', v_name || ' updated timetable for ' || NEW.date::TEXT, 'calendar', jsonb_build_object('schedule_id', NEW.id));
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_schedule_activity ON public.schedules;
CREATE TRIGGER trg_schedule_activity
  AFTER INSERT OR UPDATE ON public.schedules
  FOR EACH ROW EXECUTE FUNCTION public.log_schedule_activity();

CREATE OR REPLACE FUNCTION public.log_habit_activity()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_name TEXT;
  v_habit TEXT;
BEGIN
  SELECT COALESCE(full_name, 'Student') INTO v_name FROM public.profiles WHERE id = NEW.user_id;
  SELECT COALESCE(name, 'Habit') INTO v_habit FROM public.habits WHERE id = NEW.habit_id;

  INSERT INTO public.activity_logs (user_id, event_type, title, description, icon_type, metadata)
  VALUES (NEW.user_id, 'habit_completed', 'Habit check-in', v_name || ' logged "' || LEFT(v_habit, 50) || '"', 'habit', jsonb_build_object('habit_id', NEW.habit_id));

  INSERT INTO public.feature_events (user_id, feature, action, metadata)
  VALUES (NEW.user_id, 'habits', 'complete_habit', jsonb_build_object('habit_id', NEW.habit_id));

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_habit_log_activity ON public.habit_logs;
CREATE TRIGGER trg_habit_log_activity
  AFTER INSERT ON public.habit_logs
  FOR EACH ROW EXECUTE FUNCTION public.log_habit_activity();

CREATE OR REPLACE FUNCTION public.log_study_session_activity()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_name TEXT;
BEGIN
  SELECT COALESCE(full_name, 'Student') INTO v_name FROM public.profiles WHERE id = NEW.user_id;

  INSERT INTO public.activity_logs (user_id, event_type, title, description, icon_type, metadata)
  VALUES (NEW.user_id, 'study_session_logged', 'Study session logged', v_name || ' completed ' || NEW.duration_minutes || 'm focus session', 'learning', jsonb_build_object('session_id', NEW.id, 'duration_minutes', NEW.duration_minutes));

  INSERT INTO public.feature_events (user_id, feature, action, metadata)
  VALUES (NEW.user_id, 'learning', 'study_session', jsonb_build_object('duration_minutes', NEW.duration_minutes));

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_study_session_activity ON public.study_sessions;
CREATE TRIGGER trg_study_session_activity
  AFTER INSERT ON public.study_sessions
  FOR EACH ROW EXECUTE FUNCTION public.log_study_session_activity();

-- ==============================================================================
-- 12. ROW LEVEL SECURITY (RLS) POLICIES
-- ==============================================================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.schedules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.schedule_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.habits ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.habit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.study_subjects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.revision_schedules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.study_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.expenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.system_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activity_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.feature_events ENABLE ROW LEVEL SECURITY;

-- Profiles: Users read/update own safe fields (never status/role escalation), Admin reads all
DROP POLICY IF EXISTS "Users can view own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can insert own profile" ON public.profiles;
DROP POLICY IF EXISTS "Admins can view all profiles" ON public.profiles;
DROP POLICY IF EXISTS "Admins can update all profiles" ON public.profiles;

CREATE POLICY "Users can view own profile" ON public.profiles
  FOR SELECT USING (auth.uid() = id OR public.is_admin(auth.uid()));
CREATE POLICY "Users can insert own profile" ON public.profiles
  FOR INSERT WITH CHECK (auth.uid() = id AND status = 'active');
CREATE POLICY "Users can update own profile" ON public.profiles
  FOR UPDATE USING (auth.uid() = id)
  WITH CHECK (
    auth.uid() = id
    AND status = (SELECT p.status FROM public.profiles p WHERE p.id = auth.uid())
  );
CREATE POLICY "Admins can update all profiles" ON public.profiles
  FOR UPDATE USING (public.is_admin(auth.uid()));

-- User Roles: Users can ONLY read their own role; only Admins can manage roles
DROP POLICY IF EXISTS "Users can read own role" ON public.user_roles;
DROP POLICY IF EXISTS "Admins can manage roles" ON public.user_roles;

CREATE POLICY "Users can read own role" ON public.user_roles
  FOR SELECT USING (auth.uid() = user_id OR public.is_admin(auth.uid()));
CREATE POLICY "Admins can manage roles" ON public.user_roles
  FOR ALL USING (public.is_admin(auth.uid())) WITH CHECK (public.is_admin(auth.uid()));

-- Strictly Owner-Isolated Student Tables
DROP POLICY IF EXISTS "Users manage own preferences" ON public.user_preferences;
CREATE POLICY "Users manage own preferences" ON public.user_preferences
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users manage own tasks" ON public.tasks;
CREATE POLICY "Users manage own tasks" ON public.tasks
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users manage own schedules" ON public.schedules;
CREATE POLICY "Users manage own schedules" ON public.schedules
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users manage own schedule_events" ON public.schedule_events;
CREATE POLICY "Users manage own schedule_events" ON public.schedule_events
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users manage own habits" ON public.habits;
CREATE POLICY "Users manage own habits" ON public.habits
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users manage own habit_logs" ON public.habit_logs;
CREATE POLICY "Users manage own habit_logs" ON public.habit_logs
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users manage own study_subjects" ON public.study_subjects;
CREATE POLICY "Users manage own study_subjects" ON public.study_subjects
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users manage own revision_schedules" ON public.revision_schedules;
CREATE POLICY "Users manage own revision_schedules" ON public.revision_schedules
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users manage own study_sessions" ON public.study_sessions;
CREATE POLICY "Users manage own study_sessions" ON public.study_sessions
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users manage own documents" ON public.documents;
CREATE POLICY "Users manage own documents" ON public.documents
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users manage own expenses" ON public.expenses;
CREATE POLICY "Users manage own expenses" ON public.expenses
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users manage own notifications" ON public.notifications;
CREATE POLICY "Users manage own notifications" ON public.notifications
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users manage own ai_conversations" ON public.ai_conversations;
CREATE POLICY "Users manage own ai_conversations" ON public.ai_conversations
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- System Settings: Authenticated users can read non-sensitive flags, only Admins can modify
DROP POLICY IF EXISTS "Authenticated users read system settings" ON public.system_settings;
DROP POLICY IF EXISTS "Admins update system settings" ON public.system_settings;
CREATE POLICY "Authenticated users read system settings" ON public.system_settings
  FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Admins update system settings" ON public.system_settings
  FOR ALL USING (public.is_admin(auth.uid())) WITH CHECK (public.is_admin(auth.uid()));

-- Activity Logs & Feature Events: Users insert own telemetry, ONLY Admins can read platform logs/telemetry
DROP POLICY IF EXISTS "Admins read activity_logs" ON public.activity_logs;
DROP POLICY IF EXISTS "Users insert own activity_logs" ON public.activity_logs;
CREATE POLICY "Admins read activity_logs" ON public.activity_logs
  FOR SELECT USING (public.is_admin(auth.uid()));
CREATE POLICY "Users insert own activity_logs" ON public.activity_logs
  FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Admins read feature_events" ON public.feature_events;
DROP POLICY IF EXISTS "Users insert own feature_events" ON public.feature_events;
CREATE POLICY "Admins read feature_events" ON public.feature_events
  FOR SELECT USING (public.is_admin(auth.uid()));
CREATE POLICY "Users insert own feature_events" ON public.feature_events
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- ==============================================================================
-- 13. SECURE ADMIN AGGREGATION RPC FUNCTIONS (ONLY CALLABLE BY ADMIN)
-- ==============================================================================

CREATE OR REPLACE FUNCTION public.admin_get_overview(p_days INTEGER DEFAULT 30)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_since TIMESTAMPTZ;
  v_total_users INTEGER;
  v_active_users INTEGER;
  v_total_tasks INTEGER;
  v_completed_tasks INTEGER;
  v_active_schedules INTEGER;
  v_feature_total INTEGER;
  v_growth JSONB;
  v_features JSONB;
  v_recent_users JSONB;
  v_recent_logs JSONB;
BEGIN
  IF NOT public.is_admin(auth.uid()) THEN
    RAISE EXCEPTION 'Forbidden: Administrator role required' USING ERRCODE = '42501';
  END IF;

  v_since := CASE
    WHEN p_days IS NULL OR p_days <= 0 THEN '1970-01-01'::TIMESTAMPTZ
    ELSE NOW() - (p_days || ' days')::INTERVAL
  END;

  -- Active registered users (excluding deleted/suspended when active)
  SELECT COUNT(*) INTO v_total_users FROM public.profiles WHERE status != 'deleted';
  SELECT COUNT(*) INTO v_active_users FROM public.profiles WHERE status = 'active';

  SELECT COUNT(*) INTO v_total_tasks
  FROM public.tasks
  WHERE created_at >= v_since;

  SELECT COUNT(*) INTO v_completed_tasks
  FROM public.tasks
  WHERE status = 'completed' AND created_at >= v_since;

  SELECT COUNT(*) INTO v_active_schedules
  FROM public.schedules
  WHERE status = 'active' AND date >= CURRENT_DATE;

  -- Daily registration timeline (within requested period, capped to last 14 buckets or 7/30 days)
  WITH day_series AS (
    SELECT generate_series(
      GREATEST(CURRENT_DATE - LEAST(COALESCE(NULLIF(p_days, 0), 30), 30) + 1, (SELECT COALESCE(MIN(created_at)::DATE, CURRENT_DATE) FROM public.profiles)),
      CURRENT_DATE,
      '1 day'::INTERVAL
    )::DATE AS day_date
  ),
  daily_counts AS (
    SELECT created_at::DATE AS d, COUNT(*) AS cnt
    FROM public.profiles
    WHERE status != 'deleted'
    GROUP BY created_at::DATE
  )
  SELECT COALESCE(jsonb_agg(
    jsonb_build_object(
      'date', TO_CHAR(ds.day_date, 'Mon DD'),
      'isoDate', ds.day_date,
      'newUsers', COALESCE(dc.cnt, 0),
      'users', (SELECT COUNT(*) FROM public.profiles p WHERE p.created_at::DATE <= ds.day_date AND p.status != 'deleted')
    ) ORDER BY ds.day_date
  ), '[]'::jsonb)
  INTO v_growth
  FROM day_series ds
  LEFT JOIN daily_counts dc ON dc.d = ds.day_date;

  -- Feature Usage Breakdown from real feature_events
  SELECT COUNT(*) INTO v_feature_total FROM public.feature_events WHERE created_at >= v_since;

  SELECT COALESCE(jsonb_agg(
    jsonb_build_object(
      'feature', f.feature,
      'count', f.cnt,
      'percentage', CASE WHEN v_feature_total > 0 THEN ROUND((f.cnt::NUMERIC / v_feature_total) * 100) ELSE 0 END
    ) ORDER BY f.cnt DESC
  ), '[]'::jsonb)
  INTO v_features
  FROM (
    SELECT feature, COUNT(*) AS cnt
    FROM public.feature_events
    WHERE created_at >= v_since
    GROUP BY feature
  ) f;

  -- Recent Registered Users
  SELECT COALESCE(jsonb_agg(
    jsonb_build_object(
      'id', r.id,
      'name', r.full_name,
      'email', r.email,
      'role', COALESCE(ur.role, 'student'),
      'status', r.status,
      'createdAt', r.created_at
    ) ORDER BY r.created_at DESC
  ), '[]'::jsonb)
  INTO v_recent_users
  FROM (
    SELECT * FROM public.profiles WHERE status != 'deleted' ORDER BY created_at DESC LIMIT 5
  ) r
  LEFT JOIN public.user_roles ur ON ur.user_id = r.id;

  -- Recent Activity Logs
  SELECT COALESCE(jsonb_agg(
    jsonb_build_object(
      'id', l.id,
      'userId', l.user_id,
      'eventType', l.event_type,
      'title', l.title,
      'description', l.description,
      'iconType', l.icon_type,
      'createdAt', l.created_at
    ) ORDER BY l.created_at DESC
  ), '[]'::jsonb)
  INTO v_recent_logs
  FROM (
    SELECT * FROM public.activity_logs ORDER BY created_at DESC LIMIT 10
  ) l;

  RETURN jsonb_build_object(
    'totalUsers', v_total_users,
    'activeUsers', v_active_users,
    'totalTasks', v_total_tasks,
    'completedTasks', v_completed_tasks,
    'activeSchedules', v_active_schedules,
    'featureTotalEvents', v_feature_total,
    'userGrowth', v_growth,
    'featureBreakdown', v_features,
    'recentUsers', v_recent_users,
    'activityLogs', v_recent_logs,
    'generatedAt', NOW()
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.admin_get_users(
  p_search TEXT DEFAULT NULL,
  p_status TEXT DEFAULT NULL,
  p_role TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_users JSONB;
BEGIN
  IF NOT public.is_admin(auth.uid()) THEN
    RAISE EXCEPTION 'Forbidden: Administrator role required' USING ERRCODE = '42501';
  END IF;

  SELECT COALESCE(jsonb_agg(row_obj ORDER BY created_at DESC), '[]'::jsonb)
  INTO v_users
  FROM (
    SELECT
      p.created_at,
      jsonb_build_object(
        'id', p.id,
        'name', p.full_name,
        'email', p.email,
        'role', COALESCE(ur.role, 'student'),
        'status', p.status,
        'tasksCount', COALESCE(tc.cnt, 0),
        'createdAt', p.created_at,
        'lastActiveAt', p.last_active_at
      ) AS row_obj
    FROM public.profiles p
    LEFT JOIN public.user_roles ur ON ur.user_id = p.id
    LEFT JOIN (
      SELECT user_id, COUNT(*) AS cnt FROM public.tasks GROUP BY user_id
    ) tc ON tc.user_id = p.id
    WHERE (p_status IS NULL OR p_status = 'all' OR p.status = p_status)
      AND (p_role IS NULL OR p_role = 'all' OR COALESCE(ur.role, 'student') = p_role)
      AND (
        p_search IS NULL OR TRIM(p_search) = ''
        OR LOWER(p.full_name) LIKE '%' || LOWER(TRIM(p_search)) || '%'
        OR LOWER(COALESCE(p.email, '')) LIKE '%' || LOWER(TRIM(p_search)) || '%'
      )
  ) sub;

  RETURN v_users;
END;
$$;

CREATE OR REPLACE FUNCTION public.admin_update_user_status(
  p_target_user_id UUID,
  p_status TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_updated public.profiles%ROWTYPE;
BEGIN
  IF NOT public.is_admin(auth.uid()) THEN
    RAISE EXCEPTION 'Forbidden: Administrator role required' USING ERRCODE = '42501';
  END IF;

  IF p_status NOT IN ('active', 'suspended') THEN
    RAISE EXCEPTION 'Invalid status value';
  END IF;

  IF p_target_user_id = auth.uid() AND p_status = 'suspended' THEN
    RAISE EXCEPTION 'Administrators cannot suspend their own account';
  END IF;

  UPDATE public.profiles
  SET status = p_status, updated_at = NOW()
  WHERE id = p_target_user_id
  RETURNING * INTO v_updated;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'User not found';
  END IF;

  INSERT INTO public.activity_logs (user_id, event_type, title, description, icon_type, metadata)
  VALUES (
    auth.uid(),
    'admin_user_status',
    'User status updated',
    v_updated.full_name || ' account marked as ' || p_status,
    'system',
    jsonb_build_object('target_user_id', p_target_user_id, 'status', p_status)
  );

  RETURN jsonb_build_object(
    'id', v_updated.id,
    'name', v_updated.full_name,
    'email', v_updated.email,
    'status', v_updated.status
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.admin_get_analytics(p_days INTEGER DEFAULT 30)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_since TIMESTAMPTZ;
  v_dau INTEGER;
  v_wau INTEGER;
  v_completed_tasks INTEGER;
  v_schedules_generated INTEGER;
  v_active_streaks INTEGER;
  v_hourly JSONB;
BEGIN
  IF NOT public.is_admin(auth.uid()) THEN
    RAISE EXCEPTION 'Forbidden: Administrator role required' USING ERRCODE = '42501';
  END IF;

  v_since := CASE
    WHEN p_days IS NULL OR p_days <= 0 THEN '1970-01-01'::TIMESTAMPTZ
    ELSE NOW() - (p_days || ' days')::INTERVAL
  END;

  SELECT COUNT(DISTINCT user_id) INTO v_dau
  FROM public.activity_logs
  WHERE user_id IS NOT NULL AND created_at >= NOW() - INTERVAL '1 day';

  SELECT COUNT(DISTINCT user_id) INTO v_wau
  FROM public.activity_logs
  WHERE user_id IS NOT NULL AND created_at >= NOW() - INTERVAL '7 days';

  SELECT COUNT(*) INTO v_completed_tasks
  FROM public.tasks
  WHERE status = 'completed' AND updated_at >= v_since;

  SELECT COUNT(*) INTO v_schedules_generated
  FROM public.schedules
  WHERE created_at >= v_since;

  SELECT COUNT(*) INTO v_active_streaks
  FROM public.habits
  WHERE is_active = TRUE AND current_streak > 0;

  WITH hours AS (
    SELECT generate_series(0, 23) AS hr
  ),
  counts AS (
    SELECT EXTRACT(HOUR FROM created_at)::INTEGER AS hr, COUNT(*) AS cnt
    FROM public.activity_logs
    WHERE created_at >= v_since
    GROUP BY EXTRACT(HOUR FROM created_at)::INTEGER
  )
  SELECT COALESCE(jsonb_agg(
    jsonb_build_object(
      'hour', LPAD(h.hr::TEXT, 2, '0') || ':00',
      'count', COALESCE(c.cnt, 0)
    ) ORDER BY h.hr
  ), '[]'::jsonb)
  INTO v_hourly
  FROM hours h
  LEFT JOIN counts c ON c.hr = h.hr;

  RETURN jsonb_build_object(
    'dailyActiveUsers', v_dau,
    'weeklyActiveUsers', v_wau,
    'completedTasks', v_completed_tasks,
    'schedulesGenerated', v_schedules_generated,
    'activeHabitStreaks', v_active_streaks,
    'hourlyDistribution', v_hourly,
    'generatedAt', NOW()
  );
END;
$$;

-- Grant execution of RPCs ONLY to authenticated role (function body enforces is_admin)
REVOKE ALL ON FUNCTION public.admin_get_overview(INTEGER) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.admin_get_users(TEXT, TEXT, TEXT) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.admin_update_user_status(UUID, TEXT) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.admin_get_analytics(INTEGER) FROM PUBLIC;

GRANT EXECUTE ON FUNCTION public.admin_get_overview(INTEGER) TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_get_users(TEXT, TEXT, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_update_user_status(UUID, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_get_analytics(INTEGER) TO authenticated;

-- ==============================================================================
-- 14. ENABLE SUPABASE REALTIME PUBLICATION
-- ==============================================================================

DO $$
DECLARE
  v_tables TEXT[] := ARRAY[
    'profiles',
    'user_roles',
    'tasks',
    'schedules',
    'habits',
    'habit_logs',
    'study_sessions',
    'activity_logs',
    'feature_events',
    'system_settings'
  ];
  v_t TEXT;
BEGIN
  FOREACH v_t IN ARRAY v_tables LOOP
    IF NOT EXISTS (
      SELECT 1 FROM pg_publication_tables
      WHERE pubname = 'supabase_realtime'
        AND schemaname = 'public'
        AND tablename = v_t
    ) THEN
      EXECUTE format('ALTER PUBLICATION supabase_realtime ADD TABLE public.%I', v_t);
    END IF;
  END LOOP;
END $$;
