import { useState } from 'react';
import { useMutation, useQuery, useQueryClient, keepPreviousData } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ChevronLeft, ChevronRight, ShieldCheck, Shield, Search } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { ErrorState } from '@/components/ui/error-state';
import { api } from '@/lib/api/endpoints';
import { qk } from '@/lib/api/queryKeys';
import { ApiError } from '@/lib/api/errors';
import { toast } from '@/stores/useToastStore';
import { confirmDialog } from '@/components/ui/confirm-dialog';
import { useAuthStore } from '@/stores/useAuthStore';
import { ADMIN_PAGE_SIZE } from '@/config/constants';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import { cn } from '@/lib/utils/cn';
import type { AdminUsersQuery, User } from '@/types/api';

const CreateAdminSchema = z.object({
  username: z.string().min(3).max(50).regex(/^[A-Za-z0-9_.-]+$/, 'No spaces or symbols'),
  email: z.string().email(),
  password: z.string().min(8).max(128),
});
type CreateAdminValues = z.infer<typeof CreateAdminSchema>;

const PAGE_SIZE_OPTIONS = [5, 10, 15, 20];

type RoleFilter = 'all' | 'admins' | 'users';

export default function UsersPage() {
  const qc = useQueryClient();
  const me = useAuthStore((s) => s.user);

  const [pageSize, setPageSize] = useState<number>(ADMIN_PAGE_SIZE);
  const [page, setPage] = useState(0);
  const [role, setRole] = useState<RoleFilter>('all');
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebouncedValue(search, 350);

  const params: AdminUsersQuery = {
    limit: pageSize,
    offset: page * pageSize,
    role: role === 'all' ? null : role,
    search: debouncedSearch || null,
  };

  const list = useQuery({
    queryKey: qk.admin.users(params),
    queryFn: () => api.admin.users.list(params),
    placeholderData: keepPreviousData,
  });

  const create = useMutation({
    mutationFn: (v: CreateAdminValues) => api.admin.users.createAdmin(v),
    onSuccess: (u) => {
      toast.success(`Admin "${u.username}" created`);
      void qc.invalidateQueries({ queryKey: ['admin', 'users'] });
    },
    onError: (e) => toast.error(e instanceof ApiError ? e.message : 'Failed'),
  });

  const promote = useMutation({
    mutationFn: (id: number) => api.admin.users.promote(id),
    onSuccess: (u) => {
      toast.success(`${u.username} promoted to admin`);
      void qc.invalidateQueries({ queryKey: ['admin', 'users'] });
    },
    onError: (e) => toast.error(e instanceof ApiError ? e.message : 'Failed'),
  });

  const demote = useMutation({
    mutationFn: (id: number) => api.admin.users.demote(id),
    onSuccess: (u) => {
      toast.success(`${u.username} demoted to user`);
      void qc.invalidateQueries({ queryKey: ['admin', 'users'] });
    },
    onError: (e) => toast.error(e instanceof ApiError ? e.message : 'Failed'),
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreateAdminValues>({ resolver: zodResolver(CreateAdminSchema) });

  const total = list.data?.total ?? 0;
  const items = list.data?.items ?? [];
  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-semibold tracking-tight text-text-heading">Users</h1>

      <Card>
        <CardHeader>
          <div>
            <CardTitle>Create admin</CardTitle>
            <CardDescription>Super-admin only · provisions a new admin account.</CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={handleSubmit((v) => {
              create.mutate(v, { onSuccess: () => reset() });
            })}
            className="grid gap-3 md:grid-cols-3"
          >
            <Input placeholder="Username" {...register('username')} />
            <Input placeholder="Email" type="email" {...register('email')} />
            <Input placeholder="Password" type="password" {...register('password')} />
            {errors.username || errors.email || errors.password ? (
              <p className="md:col-span-3 text-xs text-danger">
                {errors.username?.message ?? errors.email?.message ?? errors.password?.message}
              </p>
            ) : null}
            <div className="md:col-span-3 flex justify-end">
              <Button type="submit" disabled={create.isPending}>
                Create admin
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div>
            <CardTitle>All users</CardTitle>
            <CardDescription>
              Promote users to admin or demote them — search, filter, paginate.
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative flex-1 min-w-[180px]">
              <Search
                size={14}
                className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-text-muted"
              />
              <Input
                placeholder="Search username or email…"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(0);
                }}
                className="ps-9"
              />
            </div>

            <div className="flex rounded-xl border border-border bg-card p-1">
              {(['all', 'admins', 'users'] as RoleFilter[]).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => {
                    setRole(r);
                    setPage(0);
                  }}
                  className={cn(
                    'rounded-lg px-3 py-1.5 text-xs font-medium capitalize transition-colors',
                    role === r
                      ? 'bg-primary text-[var(--primary-foreground)]'
                      : 'text-text-muted hover:bg-hover',
                  )}
                >
                  {r}
                </button>
              ))}
            </div>

            <select
              className="input-base h-10 w-auto px-3 text-sm"
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setPage(0);
              }}
            >
              {PAGE_SIZE_OPTIONS.map((n) => (
                <option key={n} value={n}>
                  {n} / page
                </option>
              ))}
            </select>
          </div>

          {list.isLoading ? (
            <div className="mt-4 space-y-2">
              {Array.from({ length: 6 }).map((_, i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : list.isError ? (
            <div className="mt-4">
              <ErrorState onRetry={() => list.refetch()} />
            </div>
          ) : items.length === 0 ? (
            <p className="mt-6 rounded-xl bg-soft p-6 text-center text-sm text-text-muted">
              No users match this filter.
            </p>
          ) : (
            <div className="mt-4 overflow-x-auto rounded-xl border border-border">
              <table className="w-full text-sm">
                <thead className="bg-soft text-xs uppercase tracking-wide text-text-muted">
                  <tr>
                    <th className="px-3 py-2 text-start font-medium">User</th>
                    <th className="px-3 py-2 text-start font-medium">Email</th>
                    <th className="px-3 py-2 text-start font-medium">Role</th>
                    <th className="px-3 py-2 text-end font-medium">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((u) => (
                    <UserRow
                      key={u.user_id}
                      user={u}
                      isSelf={me?.user_id === u.user_id}
                      onPromote={async () => {
                        const ok = await confirmDialog({
                          title: `Promote ${u.username}?`,
                          description: 'Grants the user access to the admin panel.',
                          confirmLabel: 'Promote',
                        });
                        if (ok) promote.mutate(u.user_id);
                      }}
                      onDemote={async () => {
                        const ok = await confirmDialog({
                          title: `Demote ${u.username}?`,
                          description:
                            'Revokes admin access immediately. Their account remains active.',
                          confirmLabel: 'Demote',
                          variant: 'danger',
                        });
                        if (ok) demote.mutate(u.user_id);
                      }}
                      busy={promote.isPending || demote.isPending}
                    />
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-text-muted">
            <span>
              {total === 0
                ? '0 users'
                : `Showing ${page * pageSize + 1}–${Math.min(
                    (page + 1) * pageSize,
                    total,
                  )} of ${total}`}
            </span>
            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="sm"
                disabled={page === 0 || list.isFetching}
                onClick={() => setPage((p) => Math.max(0, p - 1))}
              >
                <ChevronLeft size={14} /> Prev
              </Button>
              <span className="px-2 tabular-nums">
                {page + 1} / {totalPages}
              </span>
              <Button
                variant="ghost"
                size="sm"
                disabled={!list.data?.has_more || list.isFetching}
                onClick={() => setPage((p) => p + 1)}
              >
                Next <ChevronRight size={14} />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function UserRow({
  user,
  isSelf,
  onPromote,
  onDemote,
  busy,
}: {
  user: User;
  isSelf: boolean;
  onPromote: () => void;
  onDemote: () => void;
  busy: boolean;
}) {
  return (
    <tr className="border-t border-border hover:bg-hover">
      <td className="px-3 py-2.5">
        <div className="flex items-center gap-2">
          <span className="grid h-8 w-8 place-items-center rounded-full bg-soft text-xs font-semibold uppercase text-text-heading">
            {user.username.slice(0, 2)}
          </span>
          <div className="min-w-0">
            <p className="truncate font-medium text-text-main">{user.username}</p>
            <p className="text-[11px] text-text-muted">#{user.user_id}</p>
          </div>
        </div>
      </td>
      <td className="px-3 py-2.5 text-text-body">
        <span className="block truncate max-w-[220px]">{user.email}</span>
      </td>
      <td className="px-3 py-2.5">
        <RoleBadge user={user} />
      </td>
      <td className="px-3 py-2.5 text-end">
        {user.is_super_admin ? (
          <span className="text-xs text-text-muted">— locked —</span>
        ) : isSelf ? (
          <span className="text-xs text-text-muted">(you)</span>
        ) : user.is_admin ? (
          <Button variant="danger" size="sm" disabled={busy} onClick={onDemote}>
            Remove admin
          </Button>
        ) : (
          <Button size="sm" disabled={busy} onClick={onPromote}>
            Make admin
          </Button>
        )}
      </td>
    </tr>
  );
}

function RoleBadge({ user }: { user: User }) {
  if (user.is_super_admin) {
    return (
      <span className="pill bg-primary/15 text-primary">
        <ShieldCheck size={12} /> Super admin
      </span>
    );
  }
  if (user.is_admin) {
    return (
      <span className="pill bg-info/15 text-info">
        <ShieldCheck size={12} /> Admin
      </span>
    );
  }
  return (
    <span className="pill bg-soft text-text-muted">
      <Shield size={12} /> User
    </span>
  );
}
