import { siteUrl } from '@/lib/site';

export function GET() {
  const expires = new Date(Date.now() + 180 * 86_400_000);
  return new Response([
    `Contact: ${siteUrl}/contact#security`,
    `Expires: ${expires.toISOString()}`,
    `Canonical: ${siteUrl}/.well-known/security.txt`,
    'Preferred-Languages: en',
    '',
  ].join('\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
