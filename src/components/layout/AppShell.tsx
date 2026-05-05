import type { PropsWithChildren } from 'react';
import { Topbar } from './Topbar';
import { Sidebar } from './Sidebar';
import { MobileSidebar } from './MobileSidebar';

export function AppShell({ children }: PropsWithChildren) {
  return (
    <div className="flex min-h-screen flex-col bg-app">
      <a href="#main" className="skip-to-content">
        Skip to content
      </a>
      <Topbar />
      <div className="flex flex-1">
        <Sidebar />
        <main id="main" className="flex min-w-0 flex-1 flex-col">
          {children}
        </main>
      </div>
      <MobileSidebar />
    </div>
  );
}
