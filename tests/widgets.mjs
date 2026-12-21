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
  // The full capture belongs to the zoomed monitor, even on a high-density phone.
  const capture = '/media/p/kui/desktop.png';
  assert.deepEqual(await tab.evaluate(async capture => {
    const preview = document.querySelector('.monitor img');
    await preview.decode();
    return [new URL(preview.currentSrc).pathname.endsWith('.webp'),
      performance.getEntriesByName(location.origin + capture).length];
  }, capture), [true, 0]);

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
  for (let pet=0; pet<3; pet++) await activate('#cat');
  assert.equal(await tab.evaluate(() => document.querySelector('#cat .hearts').clientWidth > 0), true);
  await activate('#lights');
  await activate('.monitor');
  assert.equal(await tab.evaluate(() => document.activeElement.matches('#project-tv[open] .tv-controls a')), true);
  assert.equal(await tab.evaluate(async () => {
    const full = document.querySelector('.zoom-scene img');
    await full.decode();
    return new URL(full.currentSrc).pathname;
  }), capture);
  await activate('.forward');
  const channel = await tab.evaluate(async () => {
    const screen = document.querySelector('.monitor');
    const link = document.querySelector('.tv-controls a');
    await Promise.all([...document.querySelectorAll('.glass img')].map(img => img.decode()));
    const preview = screen.querySelector('img');
    return [screen.querySelector('b').textContent, link.pathname, preview.naturalWidth > 0,
      preview.currentSrc === document.querySelector('.zoom-scene img').currentSrc, document.getAnimations().length];
  });
  assert.deepEqual(channel, ['picogb', '/p/picogb/', true, true, 0]);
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

  await activate('.categories [value=hardware]');
  assert.equal(await tab.evaluate(() => document.querySelector('#projects li:not([hidden]) a').pathname), '/p/verispeed/');
  await activate('.categories [value=web]');
  assert.equal(await tab.evaluate(() => !document.querySelector('.clear-filters').hidden), true);
  await activate('.clear-filters');
  assert.deepEqual(await tab.evaluate(() => [document.activeElement.id, document.activeElement.value,
    document.querySelector('.categories [aria-pressed=true]').value]), ['filter','','all']);

  await tab.go(site.url + '/p/kui/');
  assert.equal(await tab.evaluate(() => document.documentElement.dataset.sky), 'night');
  assert.equal(await tab.evaluate(() => document.querySelector('.playback video').getAttribute('poster')), '/media/p/kui/horse.png');
  await activate('.capture a');
  await key('ArrowRight');
  assert.equal(await tab.evaluate(() => document.querySelector('#lightbox[open] a')?.pathname), '/media/p/kui/heap.png');
  await key('Escape');
  assert.equal(await tab.evaluate(() => document.activeElement.matches('.capture a')), true);

  await activate('.cues [data-frame="33"]');
  assert.deepEqual(await tab.evaluate(async () => {
    const film = document.querySelector('.playback video');
    const end = performance.now() + 5000;
    while ((film.readyState < 2 || film.seeking || !film.currentTime) && !film.error && performance.now() < end) {
      await new Promise(resolve => setTimeout(resolve, 30));
    }
    return [film.paused, film.readyState >= 2, Math.floor(film.currentTime*18),
      document.querySelector('.cues [aria-pressed=true]')?.dataset.frame];
  }), [true, true, 33, '33']);

  await tab.go(site.url + '/p/cupertab/');
  for (const name of ['before','after']) {
    await activate('.roll button:nth-child(' + (name === 'before' ? 4 : 5) + ')');
    assert.equal(await tab.evaluate(async () => {
      const screen = document.querySelector('.handset img');
      await screen.decode();
      return new URL(screen.currentSrc).pathname;
    }), '/media/p/cupertab/'+name+'.png');
  }

  await tab.go(site.url + '/p/picogb/');
  await activate('.frame-test [data-dropped="1.4"]');
  assert.deepEqual(await tab.evaluate(() => {
    const fill = document.querySelector('.frame-bar i');
    return [document.querySelector('.measure strong').textContent,
      Math.round(1000 * fill.getBoundingClientRect().width / fill.parentElement.getBoundingClientRect().width)];
  }), ['1.4%',14]);

  // Check real matrix addresses in chromatic order at the narrowest supported width.
  await tab.call('Emulation.setDeviceMetricsOverride', {width:320,height:800,deviceScaleFactor:1,mobile:true});
  await tab.go(site.url + '/p/verispeed/');
  assert.equal(await tab.evaluate(() => {
    const boxes = [...document.querySelectorAll('.board button')].map(el=>el.getBoundingClientRect());
    return boxes.length === 12 && boxes.every(a => a.width>=44 && a.height>=44 &&
      boxes.every(b=>a===b || a.right<=b.left || b.right<=a.left || a.bottom<=b.top || b.bottom<=a.top));
  }), true);
  for (const [offset,sw] of [1,9,5,10,2,6,11,3,12,7,8,4].entries()) {
    await activate('.board [data-midi="'+(60+offset)+'"]');
    assert.deepEqual(await tab.evaluate(() => [...document.querySelectorAll('[data-wire].lit')].map(w=>w.dataset.wire)),
      ['r'+Math.ceil(sw/4),'c'+(1+(sw-1)%4),'K'+sw]);
  }
  await key('ArrowRight');
  assert.equal(await tab.evaluate(() => document.activeElement.dataset.midi), '60');
  await activate('.chapters summary');
  await activate('.chapters li:last-child a');
  assert.equal(await tab.evaluate(() => location.hash), '#build-notes');
  await activate('.chapters .icon-link');
  assert.equal(await tab.evaluate(() => location.hash), '#top');
  // Revisit the landing page on a narrow screen with the earlier lighting choice saved.
  await tab.call('Emulation.setEmulatedMedia', {
    features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }],
  });
  await tab.go(site.url + '/');
  assert.deepEqual(await tab.evaluate(() => {
    const preload = document.querySelector('link[as=image]');
    const skies = performance.getEntriesByType('resource')
      .map(entry=>new URL(entry.name).pathname).filter(path=>/^\/(midnight|rooftop)/.test(path));
    return [preload.getAttribute('href'), ...skies];
  }), ['/midnight-mobile.webp', '/midnight-mobile.webp']);
  // Deferred sections must not move the destination during a smooth jump.
  const aboutTop = await tab.evaluate(async () => {
    await document.fonts.ready;
    const end = new Promise(resolve => document.addEventListener('scrollend', resolve, {once:true}));
    document.querySelector('.mast a[href="/#about"]').click();
    await Promise.race([end, new Promise(resolve=>setTimeout(resolve,3500))]);
    return document.querySelector('#about').getBoundingClientRect().top;
  });
  assert.ok(aboutTop >= 0 && aboutTop < 50, 'About heading landed at '+aboutTop+'px');
  await tab.go(site.url + '/missing/nested/path/');
  assert.equal(await tab.evaluate(() => document.querySelector('main .keylink')?.pathname), '/');
  await tab.close();
  console.log('ok — hero links, three recordings, search, monitor, motion, heap inspector, film, pcb, piano, archive filters, phone gallery, frame rates, chapters, lighting, viewer and 404 recovery');
} finally {
  await browser.close();
  site.close();
}
