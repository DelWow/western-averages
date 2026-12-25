import { connection } from 'next/server';
import { getCourseCatalog } from '@/lib/course-catalog';
import CourseBrowser from './CourseBrowser';
import Header from './components/Header';
import SubmissionNotice from './components/SubmissionNotice';
import { siteDescription, siteUrl } from '@/lib/site';

export const metadata = { alternates: { canonical: '/' } };

const website = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: 'Western Averages',
  url: siteUrl,
  description: siteDescription,
  inLanguage: 'en',
  isAccessibleForFree: true,
  mainEntity: {
    '@type': 'LearningResource',
    name: 'Western University course averages',
    learningResourceType: 'Course comparison guide',
    educationalLevel: 'University',
    educationalUse: 'Course selection',
  },
};

export default async function Home() {
  await connection();
  const catalog = await getCourseCatalog().catch((error: unknown) => {
    console.error('Unable to load courses', error instanceof Error ? error.name : 'unknown error');
    return null;
  });

  return (
    <>
      <script type="application/ld+json">{JSON.stringify(website)}</script>
      <Header />
      <main className="container mx-auto flex-1 px-4 py-6 sm:px-6 sm:py-8">
        <SubmissionNotice />
        <div className="mb-6 sm:mb-8">
          <h1 className="text-3xl sm:text-4xl font-display font-semibold text-gray-900 mb-2">Course Averages</h1>
          <p className="text-gray-600">Browse class averages and student feedback for Western University courses.</p>
        </div>
        {catalog ? (
          <CourseBrowser courses={catalog.courses} />
        ) : (
          <p role="alert" className="border border-gray-200 p-6 text-gray-700">
            The course catalog is temporarily unavailable. Refresh the page to try again.
          </p>
        )}
      </main>
    </>
  );
}
