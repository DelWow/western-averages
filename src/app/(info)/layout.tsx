import Header from '../components/Header';

export default function InformationLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header />
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-8 text-gray-700 sm:px-6 sm:py-12
        [&_h1]:mb-4 [&_h1]:text-3xl sm:[&_h1]:text-4xl [&_h1]:text-gray-900
        [&_h2]:mt-8 [&_h2]:mb-2 [&_h2]:text-xl [&_h2]:text-gray-900
        [&_p+p]:mt-3 [&_a]:text-[#4F2683] [&_a]:underline [&_a]:underline-offset-2">
        {children}
      </main>
    </>
  );
}
