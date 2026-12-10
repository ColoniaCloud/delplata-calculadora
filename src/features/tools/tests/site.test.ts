import { describe, expect, it } from 'vitest';
import { absoluteUrl, SITE_URL } from '@/features/tools/lib/site';
import { BASE_PATH, withBasePath } from '@/features/tools/lib/base-path';
import { isProtectedRoute } from '@/features/tools/lib/auth-routes';

describe('URLs de la suite en delplataseeds.com/calculadora', () => {
  it('arma URLs absolutas bajo /calculadora sin barras duplicadas', () => {
    expect(SITE_URL).toBe('https://delplataseeds.com/calculadora');
    expect(absoluteUrl('/')).toBe('https://delplataseeds.com/calculadora');
    expect(absoluteUrl('/og-image.png')).toBe('https://delplataseeds.com/calculadora/og-image.png');
    expect(absoluteUrl('sitemap.xml')).toBe('https://delplataseeds.com/calculadora/sitemap.xml');
  });

  it('antepone /calculadora a las rutas que no pasan por Link/router', () => {
    expect(BASE_PATH).toBe('/calculadora');
    expect(withBasePath('/api/calculate')).toBe('/calculadora/api/calculate');
    expect(withBasePath('share/abc')).toBe('/calculadora/share/abc');
    expect(withBasePath('/')).toBe('/calculadora');
  });

  it('protege las calculadoras (rutas sin basePath) y deja pública la portada', () => {
    expect(isProtectedRoute('/rendimiento')).toBe(true);
    expect(isProtectedRoute('/historial')).toBe(true);
    expect(isProtectedRoute('/')).toBe(false);
    expect(isProtectedRoute('/share/abc')).toBe(false);
  });
});
