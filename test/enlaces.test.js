import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

// Every link to the site must carry clean utm_* values: a stray character
// (like the backtick seen on 27-nov) splits the visits in the site's metrics.
const VALOR_UTM = /^[a-z0-9_-]{1,40}$/;

function enlacesDelCodigo() {
  const enlaces = [];
  for (const archivo of readdirSync('src')) {
    if (!archivo.endsWith('.js')) continue;
    const texto = readFileSync(join('src', archivo), 'utf8');
    for (const [url] of texto.matchAll(/https:\/\/reporteagil\.com[^'"\s]*/g)) enlaces.push({ archivo, url });
  }
  return enlaces;
}

test('los enlaces al sitio llevan utm_* limpios', () => {
  const enlaces = enlacesDelCodigo();
  assert.ok(enlaces.length >= 4);
  for (const { archivo, url } of enlaces) {
    const u = new URL(url);
    assert.equal(u.hostname, 'reporteagil.com', `${archivo}: ${url}`);
    for (const [clave, valor] of u.searchParams) {
      if (!clave.startsWith('utm_')) continue;
      assert.match(valor, VALOR_UTM, `${archivo}: ${clave}=${valor}`);
    }
  }
});
