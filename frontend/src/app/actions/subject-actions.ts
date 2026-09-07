'use server';

import { cookies } from 'next/headers';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { requireUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { isStudySubject, SUBJECT_COOKIE } from '@/lib/study-subjects';

export async function switchSubjectAction(formData: FormData) {
  await requireUser();
  const slug = String(formData.get('subject') || '');
  if (!isStudySubject(slug)) throw new Error('这个学科尚未启用。');
  const subject = await prisma.subject.findUnique({ where: { slug, enabled: true } });
  if (!subject) throw new Error('这个学科尚未初始化，请先运行数据库初始化。');
  (await cookies()).set(SUBJECT_COOKIE, slug, {
    httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production',
    path: '/', maxAge: 365 * 24 * 60 * 60,
  });
  revalidatePath('/', 'layout');
  redirect(slug === 'cs-408-data-structures' ? '/textbooks' : '/');
}
