import { useState } from 'react';
import { AppProviders } from '@/app/providers';
import { AppRoutes } from '@/app/routes';
import { AppShell } from '@/components/layout';
import type { NavSection } from '@/types';

export function App() {
  const [activeSection, setActiveSection] = useState<NavSection>('overview');

  return (
    <AppProviders>
      <AppShell activeSection={activeSection} onSelectSection={setActiveSection}>
        <AppRoutes activeSection={activeSection} onNavigate={setActiveSection} />
      </AppShell>
    </AppProviders>
  );
}

export default App;
