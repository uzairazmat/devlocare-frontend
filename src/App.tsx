/**
 * Kept as a thin convenience export. The actual app is mounted from
 * `main.tsx` via <RouterProvider>. Tests sometimes import this file
 * to render the entire app without a DOM root.
 */
import { RouterProvider } from 'react-router-dom';
import { router } from '@/app/router';
import { AppProviders } from '@/app/providers/AppProviders';

export default function App() {
  return (
    <AppProviders>
      <RouterProvider router={router} />
    </AppProviders>
  );
}
