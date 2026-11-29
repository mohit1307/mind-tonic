import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Cell,
} from 'recharts';
import Card from '../common/Card';

export default function LearningAnalyticsChart({ stats }) {
  if (!stats || !stats.subjectBreakdown || stats.subjectBreakdown.length === 0) {
    return (
      <Card className="p-6 text-center text-slate-500 text-xs">
        No study sessions logged yet. Use the Focus Study Timer to begin accumulating hours.
      </Card>
    );
  }

  const data = stats.subjectBreakdown.map((s) => ({
    name: s.name.length > 15 ? s.name.slice(0, 15) + '...' : s.name,
    hours: s.hours,
  }));

  return (
    <Card className="p-5 space-y-4">
      <div className="flex items-center justify-between">
        <h4 className="text-sm font-bold text-slate-900">
          Hours Studied per Subject
        </h4>
        <span className="text-xs text-slate-500 font-medium">
          Total: {stats.totalStudyHours} hours
        </span>
      </div>

      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 20 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
            <XAxis
              dataKey="name"
              stroke="#64748b"
              fontSize={11}
              tickLine={false}
              interval={0}
              angle={-20}
              textAnchor="end"
            />
            <YAxis stroke="#64748b" fontSize={11} tickLine={false} unit="h" />
            <Tooltip
              contentStyle={{
                backgroundColor: '#ffffff',
                border: '1px solid #e2e8f0',
                borderRadius: '8px',
                color: '#0f172a',
                fontSize: '12px',
                boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
              }}
              formatter={(value) => [`${value} hours`, 'Study Time']}
            />
            <Bar dataKey="hours" radius={[4, 4, 0, 0]} fill="#0f172a" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}
