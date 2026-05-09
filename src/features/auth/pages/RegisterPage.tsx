import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { RegisterSchema, type RegisterFormValues } from '@/lib/validation/schemas';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useRegister } from '../hooks/useRegister';
import { ROUTES } from '@/config/routes';
import { ApiError } from '@/lib/api/errors';
import { toast } from '@/stores/useToastStore';

export default function RegisterPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(RegisterSchema),
    defaultValues: { language_pref: 'English' },
  });

  const reg = useRegister();

  // Known business codes from the backend register flow and where they go.
  const REG_FIELDS = ['username', 'email', 'password', 'age', 'sex'] as const;
  const CODE_TO_FIELD: Record<string, string> = {
    username_taken: 'username',
    email_taken: 'email',
    weak_password: 'password',
  };

  async function onSubmit(values: RegisterFormValues) {
    // Belt-and-braces: trim once more before sending so accidental
    // whitespace from autofill never reaches the backend (it would 500
    // on payloads like "usman uzair " under the username column).
    const payload: RegisterFormValues = {
      ...values,
      username: values.username.trim(),
      email: values.email.trim(),
    };

    try {
      await reg.mutateAsync(payload);
      navigate(ROUTES.CHAT, { replace: true });
    } catch (err) {
      if (err instanceof ApiError) {
        const fieldErrors = err.toFieldErrors(
          REG_FIELDS as unknown as string[],
          CODE_TO_FIELD,
        );
        if (fieldErrors.length > 0) {
          fieldErrors.forEach((fe) =>
            setError(fe.field as keyof RegisterFormValues, {
              type: 'server',
              message: fe.message,
            }),
          );
          return;
        }
        if (err.isRateLimited()) {
          toast.error(t('errors.rate_limited', 'Too many attempts. Please try later.'));
          return;
        }
        if (err.isValidation()) {
          toast.error(
            t(
              'errors.validation',
              'Some fields are invalid. Please check your username, email, and password.',
            ),
          );
          return;
        }
        if (err.isServer()) {
          toast.error(
            t(
              'errors.server',
              "Server couldn't process this signup. Try a different username (no spaces) or contact support.",
            ),
          );
          return;
        }
        if (err.isNetwork()) {
          toast.error(t('errors.network', 'Network error — check your connection and retry.'));
          return;
        }
        toast.error(err.message);
        return;
      }
      toast.error(t('errors.generic'));
    }
  }

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-md flex-col items-center justify-center px-4 py-10">
      <Card className="w-full">
        <CardHeader>
          <div>
            <CardTitle>{t('actions.register')}</CardTitle>
            <CardDescription>{t('appName')}</CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
            <Field
              label="Username"
              error={errors.username?.message}
              input={
                <Input autoComplete="username" {...register('username')} />
              }
            />
            <Field
              label="Email"
              error={errors.email?.message}
              input={<Input type="email" autoComplete="email" {...register('email')} />}
            />
            <Field
              label="Password"
              error={errors.password?.message}
              input={
                <Input type="password" autoComplete="new-password" {...register('password')} />
              }
            />

            <div className="grid grid-cols-2 gap-3">
              <Field
                label="Age"
                error={errors.age?.message}
                input={
                  <Input
                    type="number"
                    min={0}
                    max={120}
                    {...register('age', {
                      setValueAs: (v) => (v === '' || v == null ? null : Number(v)),
                    })}
                  />
                }
              />
              <Field
                label="Sex"
                error={errors.sex?.message}
                input={
                  <select
                    className="input-base"
                    {...register('sex', { setValueAs: (v) => (v === '' ? null : v) })}
                  >
                    <option value="">—</option>
                    <option>Male</option>
                    <option>Female</option>
                    <option>Other</option>
                  </select>
                }
              />
            </div>

            <Field
              label="Preferred language"
              input={
                <select className="input-base" {...register('language_pref')}>
                  <option>English</option>
                  <option>Urdu</option>
                </select>
              }
            />

            <Button type="submit" className="w-full" disabled={isSubmitting || reg.isPending}>
              {t('actions.register')}
            </Button>
          </form>
        </CardContent>
      </Card>

      <p className="mt-6 text-sm text-text-muted">
        Already have an account?{' '}
        <Link to={ROUTES.LOGIN} className="font-medium text-primary hover:underline">
          {t('actions.login')}
        </Link>
      </p>
    </div>
  );
}

function Field({
  label,
  input,
  error,
}: {
  label: string;
  input: React.ReactNode;
  error?: string;
}) {
  return (
    <div className="space-y-1.5">
      <label className="text-sm font-medium text-text-heading">{label}</label>
      {input}
      {error ? <p className="text-xs text-danger">{error}</p> : null}
    </div>
  );
}
