import Link from 'next/link';
import { operatorProfile, siteDescription } from '@/lib/site';

export const metadata = {
  title: 'About Western Averages',
  description: siteDescription,
  alternates: { canonical: '/about' },
};

export default function About() {
  return (
    <>
      <h1>About Western Averages</h1>
      <p className="text-lg">
        <a href={operatorProfile}>Annas Amar</a> runs Western Averages as an independent student project.
        Western University has no official affiliation with the project.
      </p>
      <h2>What the numbers mean</h2>
      <p>
        Use the <Link href="/">course catalog</Link> to compare class averages or
        {' '}<Link href="/subject">browse by subject</Link>. Course pages show student submissions
        separately from averages labelled “verified”. The labels describe this project’s data.
        Western University does not certify them.
      </p>
      <p>
        Averages can vary by term and section. A small number of reports can give a misleading
        picture of a class. Check the course syllabus before making enrolment decisions.
      </p>
      <p>
        The <Link href="/sqct">SQCT grade</Link> summarizes student feedback about a course.
        It reflects how students rated their experience.
      </p>
      <h2>Help improve the catalog</h2>
      <p>
        You can report a class average from your transcript on the <Link href="/">homepage</Link>.
        To flag a mistake or ask about a source, <Link href="/contact">contact Annas</Link>.
      </p>
    </>
  );
}
