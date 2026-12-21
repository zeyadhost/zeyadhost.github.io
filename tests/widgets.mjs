// Exercise the built site with the same Chromium harness as the route smoke test.
import assert from 'node:assert/strict';
import { resolve } from 'node:path';
import { launch, serve } from '../tools/chrome.mjs';

const site = await serve(resolve('dist'));
const browser = await launch();
try {
  const tab = await browser.tab();
  await Promise.all(['Page.enable','Runtime.enable'].map(method => tab.call(method)));
  await tab.call('Emulation.setEmulatedMedia', {
    features: [{ name: 'prefers-reduced-motion', value: 'reduce' }],
  });
  await tab.go(site.url + '/');
  const activate = selector => tab.evaluate(selector => {
    const button = document.querySelector(selector);
    button.focus();
    button.click();
  }, selector);
  const key = async (key, code=key) => {
    for (const type of ['keyDown','keyUp']) {
      await tab.call('Input.dispatchKeyEvent', { type, key, code, windowsVirtualKeyCode: { Escape:27, ArrowDown:40, ArrowRight:39, w:87 }[key] });
    }
  };

  await activate('#find-page');
  assert.equal(await tab.evaluate(() => document.activeElement.matches('#lookup input')), true);
  await tab.call('Input.insertText', {text:'kui'});
  await key('ArrowDown');
  assert.equal(await tab.evaluate(() => document.activeElement.pathname), '/p/kui/');
  await key('Escape');
  assert.equal(await tab.evaluate(() => document.activeElement.id), 'find-page');

  const channel = await tab.evaluate(async () => {
    document.querySelector('#lights').click();
    document.querySelector('.forward').click();
    const screen = document.querySelector('.glass');
    const end = performance.now() + 3000;
    while (screen.pathname === '/p/kui/' && performance.now() < end) {
      await new Promise(resolve => setTimeout(resolve, 25));
    }
    await screen.querySelector('img').decode();
    return [screen.pathname, screen.querySelector('img').naturalWidth > 0, document.getAnimations().length];
  });
  assert.deepEqual(channel, ['/p/picogb/', true, 0]);

  await tab.evaluate(() => document.querySelector('.key[data-key="A"]').focus());
  await key('ArrowRight');
  assert.equal(await tab.evaluate(() => document.activeElement.dataset.key), 'W');
  await key('w', 'KeyW');
  assert.equal(await tab.evaluate(() => document.querySelector('.reading b').textContent), 'C♯4');
  await tab.evaluate(() => document.querySelector('#filter').focus());
  await tab.call('Input.insertText',{text:'verispeed'});
  assert.deepEqual(await tab.evaluate(() => [...document.querySelectorAll('#projects li:not([hidden]) .row-name')].map(a => a.pathname)), ['/p/verispeed/']);

  await tab.go(site.url + '/p/kui/');
  assert.equal(await tab.evaluate(() => document.documentElement.dataset.sky), 'night');
  await activate('.capture a');
  await key('ArrowRight');
  assert.equal(await tab.evaluate(() => document.querySelector('#lightbox[open] a')?.pathname), '/media/p/kui/heap.png');
  await key('Escape');
  assert.equal(await tab.evaluate(() => document.activeElement.matches('.capture a')), true);

  await tab.go(site.url + '/missing/nested/path/');
  assert.equal(await tab.evaluate(() => document.querySelector('main .keylink')?.pathname), '/');
  await tab.close();
  console.log('ok — search, monitor, motion, piano, archive, lighting, viewer and 404 recovery');
} finally {
  await browser.close();
  site.close();
}
