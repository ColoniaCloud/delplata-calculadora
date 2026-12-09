/**
 * Adjunta parámetros UTM de medición a los enlaces hacia delplataseeds.com
 * para rastrear conversiones en Google Analytics / WooCommerce.
 */
export function appendStoreUtm(
  rawUrl: string | undefined,
  campaign: 'selector_card' | 'top10_txt' | 'top10_share' | 'pro_modal' | 'store_bar' = 'selector_card'
): string {
  const fallback = 'https://delplataseeds.com/';
  const target = rawUrl && rawUrl.trim() ? rawUrl.trim() : fallback;

  try {
    const parsed = new URL(target);
    if (!parsed.searchParams.has('utm_source')) {
      parsed.searchParams.set('utm_source', 'calculadora');
    }
    if (!parsed.searchParams.has('utm_medium')) {
      parsed.searchParams.set('utm_medium', 'tools');
    }
    if (!parsed.searchParams.has('utm_campaign')) {
      parsed.searchParams.set('utm_campaign', campaign);
    }
    return parsed.toString();
  } catch {
    return target;
  }
}
