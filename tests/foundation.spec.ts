import { test, expect } from '@playwright/test';
test('profile isolation and reload persistence',async({page})=>{
 await page.goto('./');await page.getByRole('button',{name:/Penjelajah Cilik/}).click();await expect(page.getByTestId('visit-count')).toHaveText('1');await page.getByRole('button',{name:'Tambah kunjungan uji'}).click();await expect(page.getByTestId('visit-count')).toHaveText('2');await page.reload();await expect(page.getByRole('button',{name:/Penjelajah Cilik/})).toContainText('2 kunjungan');await expect(page.getByRole('button',{name:/Petualang Matematika/})).toContainText('0 kunjungan');
});
test('offline reload after service worker controls page',async({page,context})=>{
 await page.goto('./');await page.evaluate(async()=>{await navigator.serviceWorker.ready;});await page.waitForFunction(()=>!!navigator.serviceWorker.controller);await expect(page.getByRole('heading',{name:'KaliKita'})).toBeVisible();await context.setOffline(true);await page.reload();await page.getByRole('button',{name:/Penjelajah Cilik/}).click();await expect(page.getByTestId('visit-count')).toHaveText('1');await context.setOffline(false);
});

test('native manifest and scoped offline asset cache', async ({page, context}) => {
 await page.goto('./');
 await page.waitForFunction(() => !!navigator.serviceWorker.controller);
 const result = await page.evaluate(async () => {
   const link = document.querySelector<HTMLLinkElement>('link[rel="manifest"]')!;
   const response = await fetch(link.href);
   const manifest = await response.json();
   return {scope: manifest.scope, start: manifest.start_url, keys: await caches.keys()};
 });
 expect(result.scope).toBe('/kalikita/');
 expect(result.start).toBe('/kalikita/');
 expect(result.keys.some(key => key.startsWith('kalikita-native:'))).toBeTruthy();
 await context.setOffline(true);
 await page.reload();
 await expect(page.getByRole('heading', {name:'KaliKita'})).toBeVisible();
 await page.getByRole('button',{name:/Petualang Matematika/}).click();
 await page.getByRole('button',{name:'Tambah kunjungan uji'}).click();
 await expect(page.getByTestId('visit-count')).toHaveText('2');
 await page.reload();
 await expect(page.getByRole('button',{name:/Petualang Matematika/})).toContainText('2 kunjungan');
 await context.setOffline(false);
});
