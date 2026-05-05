import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { ROUTES } from '@/config/routes';

export default function NotFoundPage() {
  return (
    <div className="mx-auto flex min-h-screen w-full max-w-md flex-col items-center justify-center gap-3 px-4 text-center">
      <p className="text-sm font-medium uppercase tracking-wider text-primary">404</p>
      <h1 className="text-3xl font-semibold text-text-heading">Page not found</h1>
      <p className="text-sm text-text-muted">
        The page you’re looking for doesn’t exist or has been moved.
      </p>
      <Button asChild className="mt-2">
        <Link to={ROUTES.HOME}>Go home</Link>
      </Button>
    </div>
  );
}
