export const SUBJECT_COOKIE = 'atlas-subject';

export const studySubjects = {
  mathematics: {
    slug: 'mathematics', name: '数学', label: '数学', group: null,
    handbook: '公式手册', bookExample: '张宇基础30讲·高等数学分册',
    categoryExample: '高等数学 / 第1章 函数与极限 / 极限公式',
  },
  'cs-408-data-structures': {
    slug: 'cs-408-data-structures', name: '数据结构', label: '408 · 数据结构', group: 'cs-408',
    handbook: '知识手册', bookExample: '数据结构 · 408 基础目录',
    categoryExample: '数据结构 / 第2章 线性表 / 顺序表',
  },
} as const;

export type StudySubjectSlug = keyof typeof studySubjects;

export function isStudySubject(value: string): value is StudySubjectSlug {
  return Object.hasOwn(studySubjects, value);
}

export function resolveStudySubject(value: string | undefined): StudySubjectSlug {
  return value && isStudySubject(value) ? value : 'mathematics';
}

export const importSubjectNames = ['数学', 'mathematics', 'MATH', '数据结构', '408 数据结构', '408·数据结构', '408 · 数据结构', 'cs-408-data-structures', 'DS'] as const;

export function importSubjectSlug(value: typeof importSubjectNames[number]): StudySubjectSlug {
  return ['数学', 'mathematics', 'MATH'].includes(value) ? 'mathematics' : 'cs-408-data-structures';
}

export function importSubjectIssue(source: StudySubjectSlug | undefined, target: StudySubjectSlug) {
  // Previews created before subject switching existed contain only mathematics.
  const actual = source ?? 'mathematics';
  return actual === target ? null : `这条内容属于${studySubjects[actual].label}，请先切换到该学科再导入。`;
}
