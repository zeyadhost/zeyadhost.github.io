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
      await tab.call('Input.dispatchKeyEvent', { type, key, code, windowsVirtualKeyCode: { Escape:27, ArrowDown:40, ArrowLeft:37, ArrowRight:39, w:87 }[key] });
    }
  };

  const hero = await tab.evaluate(async () => {
    await document.fonts.ready;
    const work = document.querySelector('.work-button');
    const github = document.querySelector('.github-button');
    return [work.hash, github.href, work.offsetTop === github.offsetTop];
  });
  assert.deepEqual(hero, ['#work', 'https://github.com/zeyadhost', true]);

  // Changing the station without pressing play should never download a recording.
  await activate('.radio .prev');
  await activate('.radio .next');
  assert.deepEqual(await tab.evaluate(() => performance.getEntriesByType('resource')
    .filter(entry => entry.name.endsWith('.mp3')).map(entry => entry.name)), []);
  // Start with a genuine keyboard gesture for browsers that block autoplay.
  await tab.evaluate(() => document.querySelector('.radio .play').focus());
  for (const type of ['keyDown', 'keyUp']) {
    await tab.call('Input.dispatchKeyEvent', {
      type, key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13, text: type === 'keyDown' ? '\r' : '',
    });
  }
  for (const file of ['ease-into-night', 'busted-jazz', 'level-1']) {
    const playing = await tab.evaluate(async () => {
      const player = document.querySelector('.radio audio');
      const end = performance.now() + 5000;
      while ((!player.currentTime || player.paused) && !player.error && performance.now() < end) {
        await new Promise(resolve => setTimeout(resolve, 40));
      }
      const link = document.querySelector('.tuner a:not([hidden])');
      return [player.currentSrc, player.currentTime > 0 && !player.paused, link.hostname];
    });
    assert.deepEqual(playing, [site.url + '/radio/' + file + '.mp3', true, 'freemusicarchive.org']);
    if (file !== 'level-1') await activate('.radio .next');
  }
  await activate('.radio .play');
  assert.equal(await tab.evaluate(() => document.querySelector('.radio audio').paused), true);

  await activate('#find-page');
  assert.equal(await tab.evaluate(() => document.activeElement.matches('#lookup input')), true);
  await tab.call('Input.insertText', {text:'kui'});
  await key('ArrowDown');
  assert.equal(await tab.evaluate(() => document.activeElement.pathname), '/p/kui/');
  await key('Escape');
  assert.equal(await tab.evaluate(() => document.activeElement.id), 'find-page');

  assert.deepEqual(await tab.evaluate(async () => {
    const badges = [...document.querySelectorAll('.credentials a img')];
    await Promise.all(badges.map(image=>{ image.loading = 'eager'; return image.decode(); }));
    return [document.title, new Set(badges.map(image=>image.src)).size, !!document.querySelector('.patches,.signature')];
  }), ['zeyad', 7, false]);
  // The folded corner must expose the page while the full badge remains clickable.
  const corner = await tab.evaluate(() => {
    const badge = document.querySelector('.credentials img[src$="/problem-solving-basic.png"]');
    badge.scrollIntoView({block:'center'});
    const box = badge.getBoundingClientRect();
    const hit = (x,y) => document.elementFromPoint(box.left+x*box.width,box.top+y*box.height);
    const outside = hit(.95,.05);
    return [outside !== badge, hit(.77,.19) === badge, outside.closest('a') === badge.closest('a')];
  });
  assert.deepEqual(corner, [true, true, true]);
  await activate('#lights');
  await activate('.monitor');
  assert.equal(await tab.evaluate(() => document.activeElement.matches('#project-tv[open] .tv-controls a')), true);
  await activate('.forward');
  const channel = await tab.evaluate(async () => {
    const screen = document.querySelector('.monitor');
    const link = document.querySelector('.tv-controls a');
    await Promise.all([...document.querySelectorAll('.glass img')].map(img => img.decode()));
    return [screen.querySelector('b').textContent, link.pathname, screen.querySelector('img').naturalWidth > 0, document.getAnimations().length];
  });
  assert.deepEqual(channel, ['picogb', '/p/picogb/', true, 0]);
  await key('ArrowLeft');
  assert.equal(await tab.evaluate(() => document.querySelector('.tv-controls a').pathname), '/p/kui/');
  await key('Escape');
  assert.equal(await tab.evaluate(() => !document.querySelector('#project-tv').open && document.activeElement.matches('.monitor')), true);

  // The nine real OpenUI lines map to the window, even with motion paused.
  const heap = () => tab.evaluate(() => {
    const selected = document.querySelector('.explorer input:checked');
    const region = document.querySelector('.explorer .target').getBoundingClientRect();
    const frame = document.querySelector('.explorer .window').getBoundingClientRect();
    return [selected.closest('label').querySelector('code').textContent,
      document.querySelector('.explorer output').textContent === selected.dataset.note,
      Math.round(267 * (region.y-frame.y) / frame.height)];
  });
  assert.deepEqual(await heap(), ['plot = Sparkline(mem.history)', true, 99]);
  await tab.evaluate(() => document.querySelector('.explorer input:checked').focus());
  await key('ArrowRight');
  assert.deepEqual(await heap(), ['bar = Progress("Heap usage", mem.used_kb, mem.total_kb)', true, 163]);
  assert.equal(await tab.evaluate(() => performance.getEntriesByType('resource')
    .some(entry => entry.name.endsWith('.webm'))), false);
  await activate('.watch');
  assert.deepEqual(await tab.evaluate(async () => {
    const video = document.querySelector('#kui-film video');
    const end = performance.now() + 5000;
    while (!video.currentTime && !video.error && performance.now() < end) {
      await new Promise(resolve => setTimeout(resolve, 40));
    }
    return [video.closest('dialog').open, video.videoWidth, video.videoHeight, video.currentTime>0];
  }), [true, 1280, 720, true]);
  await key('Escape');
  assert.equal(await tab.evaluate(async () => {
    const video = document.querySelector('#kui-film video');
    const end = performance.now() + 1500;
    while (!video.paused && performance.now() < end) await new Promise(resolve => setTimeout(resolve, 20));
    return video.paused && !video.closest('dialog').open && document.activeElement.matches('.watch');
  }), true);

  assert.equal(await tab.evaluate(() => document.querySelectorAll('.workbench figure img').length), 0);
  for (const [view,file] of [[2,'board-3d.webp'],[3,'pcb-wires.webp']]) {
    await activate(`.workbench .switches button:nth-child(${view})`);
    assert.deepEqual(await tab.evaluate(async () => {
      const link = document.querySelector('.workbench figure:not([hidden]) a');
      const image = link.querySelector('img');
      image.loading = 'eager';
      await image.decode();
      return [link.pathname, link.href === image.src, image.clientHeight > 0,
        document.querySelectorAll('.workbench [aria-pressed=true]').length];
    }), ['/media/p/verispeed/'+file, true, true, 1]);
  }
  await activate('.workbench .switches button:first-child');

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
  console.log('ok — hero links, three recordings, search, monitor, motion, heap inspector, film, pcb, piano, archive, lighting, viewer and 404 recovery');
} finally {
  await browser.close();
  site.close();
}
