import { NextRequest, NextResponse } from 'next/server';
import { DEL_PLATA_STRAINS, INDEXED_DEL_PLATA_STRAINS } from '@/features/tools/config/genetics-catalog';

export async function GET(request: NextRequest) {
  const clientHeader = request.headers.get('x-delplata-client');
  if (clientHeader !== 'v4.2') {
    return NextResponse.json(
      { error: 'Acceso directo al catálogo bloqueado. Utilice la aplicación oficial.' },
      { status: 403 }
    );
  }

  const { searchParams } = new URL(request.url);
  const brand = searchParams.get('brand');
  const search = searchParams.get('q');
  const type = searchParams.get('type');
  const limitParam = parseInt(searchParams.get('limit') || '50', 10);
  const safeLimit = Math.min(Math.max(1, isNaN(limitParam) ? 50 : limitParam), 100);

  const bQuery = brand && brand !== 'todos' ? brand.toLowerCase().replace(/[-']/g, ' ') : '';
  const q = search ? search.toLowerCase().trim() : '';

  let results = DEL_PLATA_STRAINS;

  if (bQuery || q || type) {
    results = [];
    for (let i = 0; i < INDEXED_DEL_PLATA_STRAINS.length; i++) {
      const entry = INDEXED_DEL_PLATA_STRAINS[i];
      if (bQuery && !entry!.normalizedBrand.includes(bQuery)) continue;
      if (type && entry!.strain.seedType !== type) continue;
      if (q && !entry!.searchBlob.includes(q)) continue;
      results.push(entry!.strain);
    }
  }

  return NextResponse.json(
    {
      total: results.length,
      strains: results.slice(0, safeLimit),
    },
    {
      headers: {
        'Cache-Control': 'private, max-age=60',
      },
    }
  );
}
