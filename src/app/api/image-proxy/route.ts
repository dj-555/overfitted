import { NextResponse } from 'next/server';
import { createMuseumArtworkSvg } from '@/lib/media-url';

const ALLOWED_HOSTS = new Set([
  'upload.wikimedia.org',
  'commons.wikimedia.org',
  'images-assets.nasa.gov',
  'images.nasa.gov',
  'apod.nasa.gov',
  'image.pollinations.ai',
  'images.unsplash.com',
]);

function fallbackSvgResponse(label: string) {
  const svg = createMuseumArtworkSvg(label, 'ARCHIVE', 'CHRONOMUSÉE 2046');
  return new NextResponse(svg, {
    status: 200,
    headers: {
      'Content-Type': 'image/svg+xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
      'Access-Control-Allow-Origin': '*',
    },
  });
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const rawUrl = searchParams.get('url');

  if (!rawUrl) {
    return fallbackSvgResponse('Archive Visuelle ChronoMusée');
  }

  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    return fallbackSvgResponse('Archive Visuelle ChronoMusée');
  }

  if (parsed.protocol !== 'https:' || !ALLOWED_HOSTS.has(parsed.hostname)) {
    return fallbackSvgResponse('Archive Certifiée ChronoMusée');
  }

  const labelFromPath = decodeURIComponent(parsed.pathname.split('/').pop() || 'Archive')
    .replace(/\.[^.]+$/, '')
    .replace(/[_-]+/g, ' ')
    .slice(0, 44);

  try {
    const upstream = await fetch(parsed.toString(), {
      headers: {
        'User-Agent':
          'ChronoMusee2046/6.0 (https://overfitted-sandy.vercel.app; contact@chronomusee.org) Mozilla/5.0',
        Accept: 'image/avif,image/webp,image/apng,image/svg+xml,image/*,*/*;q=0.8',
      },
      signal: AbortSignal.timeout(8000),
    });

    if (!upstream.ok) {
      return fallbackSvgResponse(labelFromPath);
    }

    const contentType = upstream.headers.get('content-type') || 'image/jpeg';
    if (!contentType.startsWith('image/')) {
      return fallbackSvgResponse(labelFromPath);
    }

    const buffer = await upstream.arrayBuffer();
    return new NextResponse(buffer, {
      status: 200,
      headers: {
        'Content-Type': contentType,
        'Cache-Control': 'public, max-age=86400, s-maxage=86400',
        'Access-Control-Allow-Origin': '*',
      },
    });
  } catch {
    return fallbackSvgResponse(labelFromPath);
  }
}
