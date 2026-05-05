import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { useSearchParams } from 'react-router-dom';
import { Search } from 'lucide-react';
import { api } from '@/lib/api/endpoints';
import { qk } from '@/lib/api/queryKeys';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { TriagePill } from '@/components/ui/pill';
import { Skeleton } from '@/components/ui/skeleton';
import { ErrorState } from '@/components/ui/error-state';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import { ADMIN_PAGE_SIZE } from '@/config/constants';
import { fromNow } from '@/lib/utils/format';
import type { ConsultationsQuery, Language, TriageLevel } from '@/types/api';
import { ConsultationDetailDrawer } from '../components/ConsultationDetailDrawer';

export default function ConsultationsPage() {
  const { t } = useTranslation();
  const [disease, setDisease] = useState('');
  const [triage, setTriage] = useState<TriageLevel | ''>('');
  const [language, setLanguage] = useState<Language | ''>('');
  const [offset, setOffset] = useState(0);
  const debouncedDisease = useDebouncedValue(disease, 350);

  // Drawer is URL-driven via ?detail=NNN so the detail view is link-able and
  // refresh-safe.
  const [searchParams, setSearchParams] = useSearchParams();
  const rawDetail = searchParams.get('detail');
  const detailId = rawDetail && /^\d+$/.test(rawDetail) ? Number(rawDetail) : null;

  function openDetail(id: number) {
    const next = new URLSearchParams(searchParams);
    next.set('detail', String(id));
    setSearchParams(next, { replace: false });
  }
  function closeDetail() {
    const next = new URLSearchParams(searchParams);
    next.delete('detail');
    setSearchParams(next, { replace: true });
  }

  const params: ConsultationsQuery = {
    disease: debouncedDisease || null,
    triage: (triage || null) as TriageLevel | null,
    language: (language || null) as Language | null,
    limit: ADMIN_PAGE_SIZE,
    offset,
  };

  const q = useQuery({
    queryKey: qk.admin.consultations(params),
    queryFn: () => api.admin.consultations(params),
  });

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-semibold tracking-tight text-text-heading">
        {t('nav.consultations')}
      </h1>

      <Card className="space-y-3 md:flex md:items-end md:gap-3 md:space-y-0">
        <label className="block flex-1">
          <span className="mb-1 block text-xs text-text-muted">Disease</span>
          <div className="relative">
            <Search size={14} className="absolute start-3 top-1/2 -translate-y-1/2 text-text-muted" />
            <Input
              value={disease}
              onChange={(e) => {
                setOffset(0);
                setDisease(e.target.value);
              }}
              className="ps-9"
              placeholder="Search predicted condition…"
            />
          </div>
        </label>
        <label className="block">
          <span className="mb-1 block text-xs text-text-muted">Triage</span>
          <select
            className="input-base"
            value={triage}
            onChange={(e) => {
              setOffset(0);
              setTriage(e.target.value as TriageLevel);
            }}
          >
            <option value="">All</option>
            <option value="self_care">{t('triage.self_care')}</option>
            <option value="see_gp">{t('triage.see_gp')}</option>
            <option value="urgent_care">{t('triage.urgent_care')}</option>
          </select>
        </label>
        <label className="block">
          <span className="mb-1 block text-xs text-text-muted">Language</span>
          <select
            className="input-base"
            value={language}
            onChange={(e) => {
              setOffset(0);
              setLanguage(e.target.value as Language);
            }}
          >
            <option value="">All</option>
            <option>English</option>
            <option>Urdu</option>
          </select>
        </label>
      </Card>

      {q.isLoading ? (
        <Skeleton className="h-96 w-full" />
      ) : q.isError ? (
        <ErrorState onRetry={() => q.refetch()} />
      ) : (
        <Card className="overflow-hidden p-0">
          <table className="w-full text-sm">
            <thead className="bg-soft text-xs uppercase tracking-wide text-text-muted">
              <tr>
                <Th>ID</Th>
                <Th>User</Th>
                <Th>Condition</Th>
                <Th>Triage</Th>
                <Th>Language</Th>
                <Th>When</Th>
              </tr>
            </thead>
            <tbody>
              {q.data!.items.map((it) => (
                <tr
                  key={it.log_id}
                  className="cursor-pointer border-t border-border hover:bg-hover focus-within:bg-hover"
                  onClick={() => openDetail(it.log_id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      openDetail(it.log_id);
                    }
                  }}
                  tabIndex={0}
                  role="button"
                  aria-label={`Open consultation ${it.log_id}`}
                >
                  <Td className="font-mono text-xs">{it.log_id}</Td>
                  <Td>{it.username ?? '—'}</Td>
                  <Td className="font-medium text-text-main">{it.main_condition ?? '—'}</Td>
                  <Td>
                    {it.triage_level ? (
                      <TriagePill level={it.triage_level} label={it.triage_level} />
                    ) : '—'}
                  </Td>
                  <Td>{it.language ?? '—'}</Td>
                  <Td className="text-text-muted">{fromNow(it.created_at)}</Td>
                </tr>
              ))}
              {q.data!.items.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-sm text-text-muted">
                    No matches.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
          <div className="flex items-center justify-between border-t border-border bg-card p-3 text-xs text-text-muted">
            <span>
              {offset + 1}–{offset + q.data!.items.length} of {q.data!.total}
            </span>
            <div className="flex gap-2">
              <Button
                variant="ghost"
                size="sm"
                disabled={offset === 0}
                onClick={() => setOffset((o) => Math.max(0, o - ADMIN_PAGE_SIZE))}
              >
                Prev
              </Button>
              <Button
                variant="ghost"
                size="sm"
                disabled={!q.data!.has_more}
                onClick={() => setOffset((o) => o + ADMIN_PAGE_SIZE)}
              >
                Next
              </Button>
            </div>
          </div>
        </Card>
      )}

      <ConsultationDetailDrawer logId={detailId} onClose={closeDetail} />
    </div>
  );
}

function Th({ children }: { children: React.ReactNode }) {
  return <th className="px-4 py-2 text-start font-medium">{children}</th>;
}
function Td({ children, className }: { children: React.ReactNode; className?: string }) {
  return <td className={`px-4 py-3 ${className ?? ''}`}>{children}</td>;
}
