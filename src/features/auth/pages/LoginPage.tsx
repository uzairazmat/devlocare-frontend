import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { LoginSchema, type LoginFormValues } from '@/lib/validation/schemas';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useLogin } from '../hooks/useLogin';
import { ROUTES } from '@/config/routes';
import { ApiError } from '@/lib/api/errors';
import { toast } from '@/stores/useToastStore';

export default function LoginPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from ?? ROUTES.CHAT;

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(LoginSchema),
    defaultValues: { username_or_email: '', password: '' },
  });

  const login = useLogin();

  // Server error code → form field. Login is intentionally vague (we
  // don't disclose which half of the credentials was wrong) — both
  // fields get the same generic error.
  const LOGIN_FIELDS = ['username_or_email', 'password'] as const;

  async function onSubmit(values: LoginFormValues) {
    try {
      await login.mutateAsync(values);
      navigate(from, { replace: true });
    } catch (err) {
      if (err instanceof ApiError) {
        // Specific: FastAPI 422 validation errors → field-level messages.
        const fieldErrors = err.toFieldErrors(LOGIN_FIELDS as unknown as string[]);
        if (fieldErrors.length > 0) {
          fieldErrors.forEach((fe) =>
            setError(fe.field as 'username_or_email' | 'password', {
              type: 'server',
              message: fe.message,
            }),
          );
          return;
        }
        // Generic: 401 invalid credentials — flag both fields.
        if (err.isUnauthorized() || err.code === 'invalid_credentials') {
          const msg = t(
            'errors.invalid_credentials',
            'Username or password is incorrect.',
          );
          setError('username_or_email', { type: 'server', message: msg });
          setError('password', { type: 'server', message: ' ' });
          return;
        }
        if (err.isRateLimited()) {
          toast.error(t('errors.rate_limited', 'Too many attempts. Please slow down.'));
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
            <CardTitle>{t('actions.login')}</CardTitle>
            <CardDescription>{t('appName')} — {t('tagline')}</CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
            <div className="space-y-1.5">
              <label htmlFor="usernameOrEmail" className="text-sm font-medium text-text-heading">
                Username or email
              </label>
              <Input
                id="usernameOrEmail"
                autoComplete="username"
                {...register('username_or_email')}
                aria-invalid={Boolean(errors.username_or_email)}
              />
              {errors.username_or_email ? (
                <p className="text-xs text-danger">{errors.username_or_email.message}</p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="password" className="text-sm font-medium text-text-heading">
                Password
              </label>
              <Input
                id="password"
                type="password"
                autoComplete="current-password"
                {...register('password')}
                aria-invalid={Boolean(errors.password)}
              />
              {errors.password ? (
                <p className="text-xs text-danger">{errors.password.message}</p>
              ) : null}
            </div>

            <Button type="submit" className="w-full" disabled={isSubmitting || login.isPending}>
              {t('actions.login')}
            </Button>
          </form>
        </CardContent>
      </Card>

      <p className="mt-6 text-sm text-text-muted">
        New here?{' '}
        <Link to={ROUTES.REGISTER} className="font-medium text-primary hover:underline">
          {t('actions.register')}
        </Link>
      </p>
    </div>
  );
}
