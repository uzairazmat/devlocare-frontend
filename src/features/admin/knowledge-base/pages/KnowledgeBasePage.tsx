import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { api } from '@/lib/api/endpoints';
import { qk } from '@/lib/api/queryKeys';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { ErrorState } from '@/components/ui/error-state';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import { confirmDialog } from '@/components/ui/confirm-dialog';
import { KB_PAGE_SIZE } from '@/config/constants';
import { KbItemSchema, type KbItemFormValues } from '@/lib/validation/schemas';
import { ApiError } from '@/lib/api/errors';
import { toast } from '@/stores/useToastStore';
import type { DiseaseKBItem, TriageLevel } from '@/types/api';

export default function KnowledgeBasePage() {
  const { t } = useTranslation();
  const qc = useQueryClient();
  const [search, setSearch] = useState('');
  const debounced = useDebouncedValue(search, 350);
  const [editing, setEditing] = useState<DiseaseKBItem | null>(null);
  const [creating, setCreating] = useState(false);

  const params = { search: debounced || null, limit: KB_PAGE_SIZE, offset: 0 };
  const q = useQuery({
    queryKey: qk.admin.kb(params),
    queryFn: () => api.admin.kbList(params),
  });

  const del = useMutation({
    mutationFn: (id: number) => api.admin.kbDelete(id),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['admin', 'kb'] });
      toast.success('Disease deleted');
    },
    onError: (err) => toast.error(err instanceof ApiError ? err.message : t('errors.generic')),
  });

  return (
    <div className="space-y-6">
      <header className="flex items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-text-heading">
            {t('nav.knowledgeBase')}
          </h1>
          <p className="text-sm text-text-muted">Manage disease entries used by the predictor.</p>
        </div>
        <Button onClick={() => setCreating(true)}>
          <Plus size={14} /> Add disease
        </Button>
      </header>

      <Input
        placeholder="Search by name…"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      {q.isLoading ? (
        <Skeleton className="h-96 w-full" />
      ) : q.isError ? (
        <ErrorState onRetry={() => q.refetch()} />
      ) : (
        <Card className="overflow-hidden p-0">
          <table className="w-full text-sm">
            <thead className="bg-soft text-xs uppercase tracking-wide text-text-muted">
              <tr>
                <Th>Name (EN)</Th>
                <Th>Name (UR)</Th>
                <Th>Specialist</Th>
                <Th>Triage</Th>
                <Th />
              </tr>
            </thead>
            <tbody>
              {q.data!.items.map((d) => (
                <tr key={d.disease_id} className="border-t border-border hover:bg-hover">
                  <Td className="font-medium text-text-main">{d.name_en}</Td>
                  <Td>{d.name_ur ?? '—'}</Td>
                  <Td>{d.specialist_type ?? '—'}</Td>
                  <Td>{d.triage_category ?? '—'}</Td>
                  <Td className="text-end">
                    <div className="flex justify-end gap-1">
                      <Button variant="ghost" size="icon" onClick={() => setEditing(d)}>
                        <Pencil size={14} />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={async () => {
                          const ok = await confirmDialog({
                            title: `Delete "${d.name_en}"?`,
                            description:
                              'This permanently removes the disease from the knowledge base. Predictions for it will fall back to the default specialist + tips.',
                            confirmLabel: 'Delete',
                            variant: 'danger',
                          });
                          if (ok) del.mutate(d.disease_id);
                        }}
                      >
                        <Trash2 size={14} />
                      </Button>
                    </div>
                  </Td>
                </tr>
              ))}
              {q.data!.items.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-sm text-text-muted">
                    {t('states.empty')}
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </Card>
      )}

      {/* `key` forces a fresh form mount each time we switch between
          create-mode and editing a different disease — without it, the
          react-hook-form instance hangs onto whatever the previous
          session typed (e.g. opening "Add new" right after closing
          an edit would show the edited disease's fields). */}
      <KbDialog
        key={editing ? `edit-${editing.disease_id}` : creating ? 'create' : 'closed'}
        open={creating || Boolean(editing)}
        onOpenChange={(o) => {
          if (!o) {
            setEditing(null);
            setCreating(false);
          }
        }}
        existing={editing}
      />
    </div>
  );
}

function Th({ children }: { children?: React.ReactNode }) {
  return <th className="px-4 py-2 text-start font-medium">{children}</th>;
}
function Td({ children, className }: { children: React.ReactNode; className?: string }) {
  return <td className={`px-4 py-3 ${className ?? ''}`}>{children}</td>;
}

function KbDialog({
  open,
  onOpenChange,
  existing,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  existing: DiseaseKBItem | null;
}) {
  const qc = useQueryClient();
  const { t } = useTranslation();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<KbItemFormValues>({
    resolver: zodResolver(KbItemSchema),
    defaultValues: {
      name_en: existing?.name_en ?? '',
      name_ur: existing?.name_ur ?? '',
      specialist_type: existing?.specialist_type ?? '',
      triage_category: (existing?.triage_category as TriageLevel | null) ?? null,
      care_tips_en: existing?.care_tips_en ?? '',
      care_tips_ur: existing?.care_tips_ur ?? '',
      red_flags: existing?.red_flags ?? '',
    },
    values: existing
      ? {
          name_en: existing.name_en,
          name_ur: existing.name_ur ?? '',
          specialist_type: existing.specialist_type ?? '',
          triage_category: existing.triage_category,
          care_tips_en: existing.care_tips_en ?? '',
          care_tips_ur: existing.care_tips_ur ?? '',
          red_flags: existing.red_flags ?? '',
        }
      : undefined,
  });

  const save = useMutation({
    mutationFn: async (values: KbItemFormValues) => {
      if (existing) {
        return api.admin.kbUpdate(existing.disease_id, values);
      }
      return api.admin.kbCreate(values);
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['admin', 'kb'] });
      toast.success(existing ? 'Disease updated' : 'Disease created');
      reset();
      onOpenChange(false);
    },
    onError: (err) => toast.error(err instanceof ApiError ? err.message : t('errors.generic')),
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{existing ? 'Edit disease' : 'Add disease'}</DialogTitle>
          <DialogDescription>
            Bilingual entries surface to patients in their language of choice.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit((v) => save.mutate(v))} className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <Input placeholder="Name (EN)" {...register('name_en')} />
            <Input placeholder="Name (UR)" {...register('name_ur')} />
          </div>
          {errors.name_en ? <p className="text-xs text-danger">{errors.name_en.message}</p> : null}

          <Input placeholder="Specialist (e.g. Cardiologist)" {...register('specialist_type')} />

          <select className="input-base" {...register('triage_category')}>
            <option value="">Triage —</option>
            <option value="self_care">self_care</option>
            <option value="see_gp">see_gp</option>
            <option value="urgent_care">urgent_care</option>
          </select>

          <textarea
            className="textarea-base"
            placeholder="Care tips (EN)"
            {...register('care_tips_en')}
          />
          <textarea
            className="textarea-base"
            placeholder="Care tips (UR)"
            {...register('care_tips_ur')}
          />
          <textarea
            className="textarea-base min-h-[80px]"
            placeholder="Red flags"
            {...register('red_flags')}
          />

          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting || save.isPending}>
              Save
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
