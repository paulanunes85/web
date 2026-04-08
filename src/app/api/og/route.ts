import { NextRequest, NextResponse } from 'next/server';

export async function GET(req: NextRequest) {
  const url = req.nextUrl.searchParams.get('url');
  if (!url) return NextResponse.json({ error: 'URL required' }, { status: 400 });

  try {
    const targetUrl = new URL(url);
    if (!['http:', 'https:'].includes(targetUrl.protocol)) {
      return NextResponse.json({ error: 'Invalid protocol' }, { status: 400 });
    }

    const response = await fetch(url, {
      headers: { 'User-Agent': 'CineBoard/1.0 (OG Fetcher)' },
      signal: AbortSignal.timeout(5000),
    });

    const html = await response.text();

    const title = extractMeta(html, 'og:title') ?? extractMeta(html, 'title') ?? extractTag(html, 'title');
    const description = extractMeta(html, 'og:description') ?? extractMeta(html, 'description');
    const image = extractMeta(html, 'og:image');
    const siteName = extractMeta(html, 'og:site_name');

    return NextResponse.json({ title, description, image, siteName, url });
  } catch {
    return NextResponse.json({ title: null, description: null, image: null, url }, { status: 200 });
  }
}

function extractMeta(html: string, property: string): string | null {
  const regex = new RegExp(
    `<meta[^>]*(?:property|name)=["']${property}["'][^>]*content=["']([^"']*)["']|<meta[^>]*content=["']([^"']*)["'][^>]*(?:property|name)=["']${property}["']`,
    'i',
  );
  const match = html.match(regex);
  return match?.[1] ?? match?.[2] ?? null;
}

function extractTag(html: string, tag: string): string | null {
  const regex = new RegExp(`<${tag}[^>]*>([^<]*)</${tag}>`, 'i');
  const match = html.match(regex);
  return match?.[1]?.trim() ?? null;
}
