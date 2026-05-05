import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslation } from 'react-i18next';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  UpdateProfileSchema,
  type UpdateProfileFormValues,
} from '@/lib/validation/schemas';
import { useAuthStore } from '@/stores/useAuthStore';
import { useThemeStore } from '@/stores/useThemeStore';
import { useLanguageStore } from '@/stores/useLanguageStore';
import { useUpdateProfile } from '../hooks/useUpdateProfile';
import { ApiError } from '@/lib/api/errors';
import { toast } from '@/stores/useToastStore';

export default function SettingsPage() {
  const { t } = useTranslation();
  const user = useAuthStore((s) => s.user);
  const setLanguage = useLanguageStore((s) => s.setLanguage);
  const { theme, setTheme } = useThemeStore();
  const update = useUpdateProfile();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<UpdateProfileFormValues>({
    resolver: zodResolver(UpdateProfileSchema),
    defaultValues: {
      age: user?.age ?? null,
      sex: (user?.sex as UpdateProfileFormValues['sex']) ?? null,
      language_pref: user?.language_pref ?? 'English',
    },
  });

  async function onSubmit(values: UpdateProfileFormValues) {
    try {
      const updated = await update.mutateAsync(values);
      if (updated.language_pref) setLanguage(updated.language_pref);
      toast.success('Profile updated');
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : t('errors.generic'));
    }
  }

  return (
    <div className="mx-auto w-full max-w-2xl space-y-6 px-4 py-8 md:px-6">
      <h1 className="text-3xl font-semibold tracking-tight text-text-heading">
        {t('nav.settings')}
      </h1>

      <Card>
        <CardHeader>
          <div>
            <CardTitle>Profile</CardTitle>
            <CardDescription>Update your demographic info and language.</CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <label className="block">
                <span className="mb-1 block text-sm font-medium">Age</span>
                <Input
                  type="number"
                  min={0}
                  max={120}
                  {...register('age', {
                    setValueAs: (v) => (v === '' || v == null ? null : Number(v)),
                  })}
                />
                {errors.age ? <p className="text-xs text-danger">{errors.age.message}</p> : null}
              </label>
              <label className="block">
                <span className="mb-1 block text-sm font-medium">Sex</span>
                <select
                  className="input-base"
                  {...register('sex', { setValueAs: (v) => (v === '' ? null : v) })}
                >
                  <option value="">—</option>
                  <option>Male</option>
                  <option>Female</option>
                  <option>Other</option>
                </select>
              </label>
            </div>
            <label className="block">
              <span className="mb-1 block text-sm font-medium">Preferred language</span>
              <select className="input-base" {...register('language_pref')}>
                <option>English</option>
                <option>Urdu</option>
              </select>
            </label>
            <div className="flex justify-end">
              <Button type="submit" disabled={isSubmitting || update.isPending}>
                {t('actions.save')}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div>
            <CardTitle>Appearance</CardTitle>
            <CardDescription>Theme is stored locally on this device.</CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {(['light', 'dark'] as const).map((m) => (
              <Button
                key={m}
                variant={m === theme ? 'primary' : 'secondary'}
                size="sm"
                onClick={() => setTheme(m)}
                className="capitalize"
              >
                {m}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
