import { Link } from 'react-router-dom';
import {
  Brain,
  Calendar,
  CheckCircle2,
  Bot,
  BarChart3,
  Clock,
  Target,
  ArrowRight,
  Shield,
  Layers,
} from 'lucide-react';
import Button from '../components/common/Button';

const features = [
  {
    icon: Calendar,
    title: 'Smart Timetable',
    description:
      'Engine generates your optimal daily schedule by understanding college commitments, tasks, and preferences.',
  },
  {
    icon: Bot,
    title: 'AI Assistant',
    description:
      'Natural-language commands to manage your day. Quickly adapt routines, shift slots, and query tasks.',
  },
  {
    icon: Clock,
    title: 'Missed Task Recovery',
    description:
      'Missed something? The system finds the next available slot and suggests rescheduling automatically.',
  },
  {
    icon: Target,
    title: 'Habit Tracker',
    description:
      'Build lasting habits with streak tracking, completion rates, and visual progress indicators.',
  },
  {
    icon: BarChart3,
    title: 'Deep Analytics',
    description:
      'Understand your productivity patterns with detailed weekly and monthly insights.',
  },
  {
    icon: Layers,
    title: 'All-in-One Platform',
    description:
      'Tasks, habits, study sessions, documents, expenses — everything managed in one single surface.',
  },
];

const steps = [
  {
    step: '01',
    title: 'Tell us your day',
    description: 'Add your fixed commitments, flexible tasks, and goals — or just describe them naturally.',
  },
  {
    step: '02',
    title: 'System generates schedule',
    description: 'Our scheduling engine creates an optimized timetable respecting your priorities and deadlines.',
  },
  {
    step: '03',
    title: 'Stay on track',
    description: 'Get smart reminders, track habits, and let the AI adapt your schedule when plans change.',
  },
];

export default function Landing() {
  return (
    <div className="min-h-screen bg-[#f4f5f8] text-slate-900">
      {/* ─── Navbar ─── */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-sm border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link to="/" className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-[#0f172a] flex items-center justify-center text-white">
                <Brain size={18} strokeWidth={1.75} />
              </div>
              <span className="text-base font-bold text-slate-900 tracking-tight">
                Mind Tonic
              </span>
            </Link>

            <div className="hidden md:flex items-center gap-8">
              <a href="#features" className="text-xs font-medium text-slate-600 hover:text-slate-900 transition-colors duration-150 ease-out">
                Features
              </a>
              <a href="#how-it-works" className="text-xs font-medium text-slate-600 hover:text-slate-900 transition-colors duration-150 ease-out">
                How It Works
              </a>
            </div>

            <div className="flex items-center gap-2">
              <Link to="/login">
                <Button variant="secondary" size="sm">
                  Sign In
                </Button>
              </Link>
              <Link to="/register">
                <Button size="sm">
                  Get Started
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* ─── Hero Section ─── */}
      <section className="pt-32 pb-20 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 border border-slate-200 text-slate-700 text-xs font-semibold mb-6">
            Intelligent Student & Routine Operating System
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 tracking-tight leading-tight mb-5">
            Your Day, Intelligently Organized.
          </h1>

          <p className="text-sm sm:text-base text-slate-600 max-w-2xl mx-auto mb-8 leading-relaxed">
            Mind Tonic understands your schedule, generates conflict-free timetables around college hours, tracks habits, and adapts when tasks run overtime.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link to="/register">
              <Button size="lg" iconRight={ArrowRight}>
                Start for Free
              </Button>
            </Link>
            <a href="#features">
              <Button variant="secondary" size="lg">
                Explore Features
              </Button>
            </a>
          </div>

          <div className="mt-12 flex items-center justify-center gap-8 text-xs text-slate-500">
            <div className="flex items-center gap-1.5">
              <Shield size={16} strokeWidth={1.75} className="text-slate-700" />
              Secure PostgreSQL Auth
            </div>
            <div className="flex items-center gap-1.5">
              <Bot size={16} strokeWidth={1.75} className="text-slate-700" />
              Conflict-Free Engine
            </div>
            <div className="flex items-center gap-1.5">
              <CheckCircle2 size={16} strokeWidth={1.75} className="text-slate-700" />
              Always Open & Fast
            </div>
          </div>
        </div>
      </section>

      {/* ─── Features Section ─── */}
      <section id="features" className="py-16 px-4 bg-white border-y border-slate-200">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight mb-2">
              Engineered for Focused Execution
            </h2>
            <p className="text-xs text-slate-500 max-w-xl mx-auto">
              A comprehensive system designed to eliminate scheduling friction and help you achieve measurable daily progress.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {features.map((feature) => (
              <div
                key={feature.title}
                className="bg-white border border-slate-200 rounded-xl p-5 hover:border-slate-300 transition-colors duration-150 ease-out space-y-3"
              >
                <div className="w-9 h-9 rounded-lg bg-slate-100 flex items-center justify-center text-slate-800">
                  <feature.icon size={18} strokeWidth={1.75} />
                </div>
                <h3 className="text-sm font-bold text-slate-900">
                  {feature.title}
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── How It Works Section ─── */}
      <section id="how-it-works" className="py-16 px-4">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight mb-2">
              How It Works
            </h2>
            <p className="text-xs text-slate-500 max-w-xl mx-auto">
              Get started in seconds. Let the scheduling engine handle the cognitive load.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {steps.map((item) => (
              <div
                key={item.step}
                className="bg-white border border-slate-200 rounded-xl p-6 text-center space-y-3"
              >
                <div className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-[#0f172a] text-white font-mono text-xs font-bold">
                  {item.step}
                </div>
                <h3 className="text-sm font-bold text-slate-900">
                  {item.title}
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── CTA Section ─── */}
      <section className="py-16 px-4 bg-white border-t border-slate-200">
        <div className="max-w-3xl mx-auto text-center space-y-4">
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            Ready to Take Control of Your Day?
          </h2>
          <p className="text-xs text-slate-600 max-w-md mx-auto">
            Experience conflict-free scheduling, habit consistency, and intelligent task execution.
          </p>
          <div className="pt-2">
            <Link to="/register">
              <Button size="lg" iconRight={ArrowRight}>
                Get Started Now
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* ─── Footer ─── */}
      <footer className="border-t border-slate-200 py-6 px-4 bg-white">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-md bg-[#0f172a] flex items-center justify-center text-white">
              <Brain size={14} strokeWidth={1.75} />
            </div>
            <span className="text-xs font-bold text-slate-900">Mind Tonic</span>
          </div>
          <p className="text-2xs text-slate-500">
            &copy; {new Date().getFullYear()} Mind Tonic. Senior Product Design Implementation.
          </p>
        </div>
      </footer>
    </div>
  );
}
