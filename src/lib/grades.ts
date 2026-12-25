export function getLevelClass(level: number) {
  if (level >= 4) return 'level-4';
  if (level >= 3) return 'level-3';
  if (level >= 2) return 'level-2';
  return 'level-1';
}

export function getGradeClass(grade: number | null) {
  if (grade === null) return 'grade-na';
  if (grade >= 80) return 'grade-a';
  if (grade >= 70) return 'grade-b';
  if (grade >= 60) return 'grade-c';
  return 'grade-d';
}

export function getGradeLetter(grade: number | null) {
  if (grade === null) return '—';
  if (grade >= 90) return 'A+';
  if (grade >= 85) return 'A';
  if (grade >= 80) return 'A-';
  if (grade >= 77) return 'B+';
  if (grade >= 73) return 'B';
  if (grade >= 70) return 'B-';
  if (grade >= 67) return 'C+';
  if (grade >= 63) return 'C';
  if (grade >= 60) return 'C-';
  if (grade >= 57) return 'D+';
  if (grade >= 53) return 'D';
  if (grade >= 50) return 'D-';
  return 'F';
}

const letterRanks = {
  A: 1, 'A-': 2,
  'B+': 3, B: 4, 'B-': 5,
  'C+': 6, C: 7, 'C-': 8,
  'D+': 9, D: 10, 'D-': 11,
  F: 12,
};

export function letterSortRank(grade: number | null, page: 'home' | 'subject') {
  const letter = getGradeLetter(grade);
  // The existing sort ties A+ with F on Home and with missing grades on By Subject.
  if (letter === 'A+') return page === 'home' ? letterRanks.F : 13;
  if (letter === '—') return 13;
  return letterRanks[letter];
}
