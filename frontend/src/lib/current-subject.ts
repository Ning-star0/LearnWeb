import { cache } from 'react';
import { cookies } from 'next/headers';
import { prisma } from '@/lib/prisma';
import { resolveStudySubject, studySubjects, SUBJECT_COOKIE } from '@/lib/study-subjects';

export const getCurrentSubject = cache(async () => {
  const slug = resolveStudySubject((await cookies()).get(SUBJECT_COOKIE)?.value);
  const subject = await prisma.subject.findUnique({ where: { slug, enabled: true } });
  if (subject) return { ...subject, ...studySubjects[slug] };
  const math = await prisma.subject.findUniqueOrThrow({ where: { slug: 'mathematics', enabled: true } });
  return { ...math, ...studySubjects.mathematics };
});

export async function getCurrentSubjectSlug() {
  return (await getCurrentSubject()).slug;
}

export async function requireSubjectForm(formData: FormData) {
  const subject = await getCurrentSubject();
  const expected = formData.get('subjectSlug');
  if (expected && expected !== subject.slug) throw new Error('学科已经切换，请刷新页面后再提交。');
  return subject;
}
