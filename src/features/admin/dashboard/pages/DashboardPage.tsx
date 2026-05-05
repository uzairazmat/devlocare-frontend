import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { api } from '@/lib/api/endpoints';
import { qk } from '@/lib/api/queryKeys';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { ErrorState } from '@/components/ui/error-state';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import type { DashboardResponse } from '@/types/api';

const PALETTE = [
  'var(--chart-1)',
  'var(--chart-2)',
  'var(--chart-3)',
  'var(--chart-4)',
  'var(--chart-5)',
];

export default function DashboardPage() {
  const { t } = useTranslation();
  const q = useQuery({
    queryKey: qk.admin.dashboard,
    queryFn: () => api.admin.dashboard(10),
  });

  if (q.isLoading) {
    return (
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-24" />
        ))}
        <Skeleton className="h-72 lg:col-span-2" />
        <Skeleton className="h-72 lg:col-span-2" />
      </div>
    );
  }
  if (q.isError || !q.data) {
    return <ErrorState onRetry={() => q.refetch()} />;
  }
  return <DashboardView data={q.data} t={t} />;
}

function DashboardView({ data, t }: { data: DashboardResponse; t: (k: string) => string }) {
  const { counters } = data;
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-semibold tracking-tight text-text-heading">
        {t('nav.dashboard')}
      </h1>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Kpi label="Total" value={counters.total_consultations} />
        <Kpi label="Today" value={counters.today_consultations} />
        <Kpi label="Urgent" value={counters.urgent_cases} />
        <Kpi label="Avg rating" value={counters.average_feedback_rating.toFixed(2)} />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Top diseases</CardTitle>
              <CardDescription>Most predicted conditions</CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            <div className="h-[280px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.top_diseases}>
                  <XAxis dataKey="main_condition" tick={{ fontSize: 11 }} interval={0} angle={-15} dy={6} />
                  <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
                  <Tooltip />
                  <Bar dataKey="count" fill="var(--chart-1)" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div>
              <CardTitle>Triage distribution</CardTitle>
              <CardDescription>Across saved consultations</CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            <DonutChart
              data={data.triage_distribution.map((s) => ({ name: s.triage_level, value: s.count }))}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div>
              <CardTitle>Language usage</CardTitle>
              <CardDescription>UI language picked by users</CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            <DonutChart
              data={data.language_usage.map((s) => ({ name: s.language, value: s.count }))}
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function Kpi({ label, value }: { label: string; value: number | string }) {
  return (
    <Card>
      <p className="text-xs uppercase tracking-wide text-text-muted">{label}</p>
      <p className="mt-2 text-3xl font-semibold tabular-nums text-text-heading">{value}</p>
    </Card>
  );
}

function DonutChart({ data }: { data: Array<{ name: string; value: number }> }) {
  return (
    <div className="h-[280px]">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            dataKey="value"
            nameKey="name"
            innerRadius={60}
            outerRadius={90}
            paddingAngle={2}
          >
            {data.map((_, i) => (
              <Cell key={i} fill={PALETTE[i % PALETTE.length]} />
            ))}
          </Pie>
          <Tooltip />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
