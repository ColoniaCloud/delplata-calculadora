import { NextRequest, NextResponse } from 'next/server';
import { calculateYield } from '@/features/tools/lib/calculations/yield';
import { calculateEcPh } from '@/features/tools/lib/calculations/ec-ph';
import { calculateIrrigation } from '@/features/tools/lib/calculations/irrigation';
import { scoreGenetics } from '@/features/tools/lib/calculations/genetic-scoring';
import { DEL_PLATA_STRAINS, INDEXED_DEL_PLATA_STRAINS } from '@/features/tools/config/genetics-catalog';
import { YieldInputs } from '@/features/tools/types/yield';
import { EcPhInputs } from '@/features/tools/types/ec-ph';
import { IrrigationInputs } from '@/features/tools/types/irrigation';
import { GeneticsInputs } from '@/features/tools/types/genetics';

export async function POST(request: NextRequest) {
  try {
    // 1. Verificar cabecera de cliente interno y mismo origen (Anti-scraping / Anti-abuso directo)
    const clientHeader = request.headers.get('x-delplata-client');
    if (clientHeader !== 'v4.2') {
      return NextResponse.json(
        { error: 'Acceso no autorizado al motor de cálculo.' },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { action } = body;

    if (action === 'calculateState') {
      const responsePayload: Record<string, unknown> = {};

      if (body.yieldInputs) {
        responsePayload.yieldOutputs = calculateYield(body.yieldInputs as YieldInputs);
      }
      if (body.ecPhInputs) {
        responsePayload.ecPhOutputs = calculateEcPh(body.ecPhInputs as EcPhInputs);
      }
      if (body.irrigationInputs) {
        responsePayload.irrigationOutputs = calculateIrrigation(body.irrigationInputs as IrrigationInputs);
      }

      return NextResponse.json(responsePayload, {
        status: 200,
        headers: {
          'Cache-Control': 'no-store, max-age=0',
        },
      });
    }

    if (action === 'scoreGenetics') {
      const inputs: GeneticsInputs = body.inputs || {};
      const searchQuery = typeof body.searchQuery === 'string' ? body.searchQuery.toLowerCase().trim() : '';
      const selectedBrand = typeof body.selectedBrand === 'string' ? body.selectedBrand : 'todos';
      const bQuery = selectedBrand !== 'todos' ? selectedBrand.toLowerCase().replace(/[-']/g, ' ') : '';

      let catalogToScore = DEL_PLATA_STRAINS;
      if (searchQuery || bQuery) {
        const matched: typeof DEL_PLATA_STRAINS = [];
        for (let i = 0; i < INDEXED_DEL_PLATA_STRAINS.length; i++) {
          const entry = INDEXED_DEL_PLATA_STRAINS[i];
          if (bQuery && !entry!.normalizedBrand.includes(bQuery)) continue;
          if (searchQuery && !entry!.searchBlob.includes(searchQuery)) continue;
          matched.push(entry!.strain);
        }
        catalogToScore = matched;
      }

      const results = scoreGenetics(inputs, catalogToScore);

      return NextResponse.json(
        { results },
        {
          status: 200,
          headers: {
            'Cache-Control': 'private, max-age=15',
          },
        }
      );
    }

    return NextResponse.json({ error: 'Acción inválida.' }, { status: 400 });
  } catch (error) {
    return NextResponse.json(
      { error: 'Error procesando solicitud de cálculo.' },
      { status: 500 }
    );
  }
}
