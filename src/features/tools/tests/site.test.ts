import { describe, expect, it } from 'vitest';
import { absoluteUrl, SITE_URL } from '@/features/tools/lib/site';
import { withBasePath } from '@/features/tools/lib/base-path';
import { isProtectedRoute } from '@/features/tools/lib/auth-routes';

describe('URLs de la suite en su subdominio', () => {
  it('arma URLs absolutas sin barras duplicadas', () => {
    expect(SITE_URL).toBe('https://calculadora.delplataseeds.com');
    expect(absoluteUrl('/')).toBe('https://calculadora.delplataseeds.com');
    expect(absoluteUrl('/og-image.png')).toBe('https://calculadora.delplataseeds.com/og-image.png');
    expect(absoluteUrl('sitemap.xml')).toBe('https://calculadora.delplataseeds.com/sitemap.xml');
  });

  it('no antepone /calculadora a las rutas internas', () => {
    expect(withBasePath('/api/calculate')).toBe('/api/calculate');
    expect(withBasePath('share/abc')).toBe('/share/abc');
  });

  it('protege las calculadoras en la raíz y deja pública la portada', () => {
    expect(isProtectedRoute('/rendimiento')).toBe(true);
    expect(isProtectedRoute('/historial')).toBe(true);
    expect(isProtectedRoute('/')).toBe(false);
    expect(isProtectedRoute('/share/abc')).toBe(false);
  });
});
