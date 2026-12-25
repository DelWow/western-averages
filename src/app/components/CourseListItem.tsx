import Link from 'next/link';
import type { CatalogCourse } from '@/lib/course-catalog-cache';
import { getGradeClass, getGradeLetter, getLevelClass } from '@/lib/grades';

export default function CourseListItem({
  course,
  unverifiedAverage = null,
}: {
  course: CatalogCourse;
  unverifiedAverage?: number | null;
}) {
  const { id, code, name, department, level, avg_grade: avgGrade } = course;
  const displayGrade = avgGrade ?? unverifiedAverage;
  const isUnverified = avgGrade === null && unverifiedAverage !== null;

  return (
    <Link 
      href={`/course/${id}`} 
      className="block bg-white border-b border-gray-100 hover:bg-gray-50 transition-colors px-4 sm:px-5 py-3"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-3 mb-1">
            <span className="min-w-0 overflow-wrap-anywhere text-xs font-mono text-gray-400">{code}</span>
            <span className={`text-xs font-medium px-1.5 py-0.5 ${getLevelClass(level)}`}>
              {level}000
            </span>
          </div>
          <h3 className="overflow-wrap-anywhere font-medium text-gray-900 text-sm sm:text-base sm:truncate">{name}</h3>
          <p className="overflow-wrap-anywhere text-xs text-gray-500 mt-0.5">{department}</p>
        </div>

        <div className="flex items-center gap-4 flex-shrink-0">
          <div className="text-right">
            <p className="text-[10px] uppercase tracking-wider text-gray-400 mb-0.5">
              {isUnverified ? 'Unverified' : 'Average'}
            </p>
            <div className="flex items-baseline gap-0.5 justify-end">
              <span className="text-lg font-semibold text-gray-900">
                {displayGrade !== null ? displayGrade.toFixed(1) : '—'}
              </span>
              {displayGrade !== null && <span className="text-xs text-gray-400">%</span>}
            </div>
            {avgGrade !== null && unverifiedAverage !== null && (
              <p className="text-[10px] text-gray-400">
                Unverified: {unverifiedAverage.toFixed(1)}%
              </p>
            )}
          </div>
          
          <div className={`w-10 h-10 flex items-center justify-center font-semibold text-sm ${getGradeClass(displayGrade)}`}>
            {getGradeLetter(displayGrade)}
          </div>
        </div>
      </div>
    </Link>
  );
}
