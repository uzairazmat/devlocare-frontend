import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { api } from '@/lib/api/endpoints';
import { ApiError } from '@/lib/api/errors';
import { toast } from '@/stores/useToastStore';
import { confirmDialog } from '@/components/ui/confirm-dialog';

const CreateAdminSchema = z.object({
  username: z.string().min(3).max(50),
  email: z.string().email(),
  password: z.string().min(8).max(128),
});
type CreateAdminValues = z.infer<typeof CreateAdminSchema>;

export default function UsersPage() {
  const create = useMutation({
    mutationFn: (v: CreateAdminValues) => api.admin.users.createAdmin(v),
    onSuccess: (u) => toast.success(`Admin "${u.username}" created`),
    onError: (e) => toast.error(e instanceof ApiError ? e.message : 'Failed'),
  });

  const promote = useMutation({
    mutationFn: (id: number) => api.admin.users.promote(id),
    onSuccess: (u) => toast.success(`${u.username} promoted to admin`),
    onError: (e) => toast.error(e instanceof ApiError ? e.message : 'Failed'),
  });

  const demote = useMutation({
    mutationFn: (id: number) => api.admin.users.demote(id),
    onSuccess: (u) => toast.success(`${u.username} demoted to user`),
    onError: (e) => toast.error(e instanceof ApiError ? e.message : 'Failed'),
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreateAdminValues>({ resolver: zodResolver(CreateAdminSchema) });

  const [promoteId, setPromoteId] = useState('');
  const [demoteId, setDemoteId] = useState('');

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

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Promote user</CardTitle>
              <CardDescription>Grant admin to an existing user by ID.</CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex gap-2">
              <Input
                placeholder="user_id"
                inputMode="numeric"
                value={promoteId}
                onChange={(e) => setPromoteId(e.target.value)}
              />
              <Button
                disabled={!promoteId || promote.isPending}
                onClick={async () => {
                  const ok = await confirmDialog({
                    title: `Promote user ${promoteId} to admin?`,
                    description:
                      'This grants the user access to the admin panel. They’ll see all consultations, feedback, and the knowledge base.',
                    confirmLabel: 'Promote',
                  });
                  if (ok) promote.mutate(Number(promoteId));
                }}
              >
                Promote
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div>
              <CardTitle>Demote admin</CardTitle>
              <CardDescription>Revoke admin from a user by ID.</CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex gap-2">
              <Input
                placeholder="user_id"
                inputMode="numeric"
                value={demoteId}
                onChange={(e) => setDemoteId(e.target.value)}
              />
              <Button
                variant="danger"
                disabled={!demoteId || demote.isPending}
                onClick={async () => {
                  const ok = await confirmDialog({
                    title: `Demote user ${demoteId}?`,
                    description:
                      'This revokes admin access immediately. The user keeps their account and can still log in as a regular patient.',
                    confirmLabel: 'Demote',
                    variant: 'danger',
                  });
                  if (ok) demote.mutate(Number(demoteId));
                }}
              >
                Demote
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
