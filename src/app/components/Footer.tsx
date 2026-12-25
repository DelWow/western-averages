import Link from 'next/link';
import { operatorProfile } from '@/lib/site';

export default function Footer() {
  return (
    <footer className="mt-12 bg-[#4F2683] py-6 text-sm text-white">
      <div className="container mx-auto flex flex-wrap items-center justify-between gap-4 px-4 sm:px-6">
        <p>
          © 2026 Western Averages<br />
          <span className="text-white/80">Independent student project. No affiliation with Western University.</span>
        </p>
        <nav aria-label="Footer" className="flex flex-wrap gap-x-5 gap-y-2 [&_a]:py-2 hover:[&_a]:underline [&_a]:focus-visible:outline-white">
          <Link href="/about">About</Link>
          <Link href="/privacy">Privacy policy</Link>
          <Link href="/contact">Contact &amp; security</Link>
          <a href={operatorProfile}>LinkedIn</a>
        </nav>
      </div>
    </footer>
  );
}
