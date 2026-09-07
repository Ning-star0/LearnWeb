import 'katex/dist/katex.min.css';
import { AppShell } from '@/components/mistake-atlas/app-shell';
import { requireUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { getSiteSettings } from '@/lib/site-settings';
import { getCurrentSubject } from '@/lib/current-subject';

export default async function WorkspaceLayout({ children }: { children: React.ReactNode }) {
  const currentSubject = await getCurrentSubject();
  const [user, site, subjects, reviewCount] = await Promise.all([
    requireUser(),
    getSiteSettings(),
    prisma.subject.findMany({
      select: { id: true, slug: true, name: true, shortName: true, enabled: true, color: true },
      orderBy: { sortOrder: 'asc' },
    }),
    prisma.question.count({ where: { subjectId: currentSubject.id, status: 'ACTIVE', nextReviewAt: { lte: new Date() } } }),
  ]);
  return (
    <AppShell
      site={{ name: site.siteName, subtitle: site.siteSubtitle, brandColor: site.brandColor }}
      user={{ username: user.username, displayName: user.displayName, mustChangePassword: user.mustChangePassword }}
      subjects={subjects}
      currentSubject={currentSubject.slug}
      counts={{ review: reviewCount }}
    >
      {children}
    </AppShell>
  );
}
