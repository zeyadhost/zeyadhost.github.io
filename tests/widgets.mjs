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
      const text = key === 'Enter' && type === 'keyDown' ? '\r' : undefined;
      await tab.call('Input.dispatchKeyEvent', { type, key, code, text, windowsVirtualKeyCode: { Enter:13, Escape:27, ArrowDown:40, ArrowLeft:37, ArrowRight:39, w:87 }[key] });
    }
  };

  // Keyboard navigation starts at the skip link.
  await tab.call('Input.dispatchKeyEvent',{type:'keyDown',key:'Tab',code:'Tab',windowsVirtualKeyCode:9});
  assert.equal(await tab.evaluate(() => document.activeElement.className), 'skip');
  await tab.call('Input.dispatchKeyEvent',{type:'keyUp',key:'Tab',code:'Tab',windowsVirtualKeyCode:9});
  assert.deepEqual(await tab.evaluate(() => [
    document.querySelectorAll('.tools a').length,
    !!document.querySelector('footer, #cairo'),
    document.querySelector('[data-weather]:not(:disabled)')?.textContent.trim(),
  ]), [3, false, 'qena, egypt']);
  assert.equal(await tab.evaluate(() => document.title), 'zeyad');
  // Only advertise the adaptive SVG. Chromium prefers a listed ICO over it.
  const icons = await tab.evaluate(async () => {
    const links = document.querySelectorAll('link[rel="icon"], link[rel="apple-touch-icon"]');
    const urls = [...links].map(link => link.href);
    for (const url of [...urls, '/favicon.ico']) {
      const image = new Image();
      image.src = url;
      await image.decode();
    }
    return urls.map(url => new URL(url).pathname);
  });
  assert.deepEqual(icons, ['/favicon.svg', '/apple-touch-icon.png']);
  // The music controls should be operable without a mouse.
  await activate('#audio-toggle');
  assert.equal(await tab.evaluate(() => document.querySelector('#sound-panel').matches(':popover-open')), true);
  const press = async selector => {
    await tab.evaluate(sel => document.querySelector(sel).focus(), selector);
    await key('Enter');
  };
  const waitFor = selector => tab.evaluate(async sel => {
    for (let i = 0; i < 100; i++) {
      if (document.querySelector(sel)) return true;
      await new Promise(resolve => setTimeout(resolve, 40));
    }
    return false;
  }, selector);
  // A failed request must leave Play ready to retry in one press.
  const setOffline = offline => tab.call('Network.emulateNetworkConditions', {
    offline, latency: 0, downloadThroughput: -1, uploadThroughput: -1,
  });
  await tab.call('Network.enable');
  await setOffline(true);
  await press('#skip-track');
  assert.equal(await tab.evaluate(() => document.querySelector('[data-track]:not([hidden])').textContent), 'busted jazz');
  assert.ok(await waitFor('#sound-panel [role=status]:not([hidden])'), 'missing audio error');
  assert.equal(await tab.evaluate(() => document.querySelector('#listen').getAttribute('aria-label')), 'play music');
  await setOffline(false);
  await press('#listen');
  assert.ok(await waitFor('#listen[data-playing]'), 'could not retry playback');
  await press('#listen');
  assert.equal(await tab.evaluate(() => localStorage['sound.paused']), 'true');
  await activate('.effects');
  assert.equal(await tab.evaluate(() => document.querySelector('.effects').getAttribute('aria-checked')), 'false');
  await key('Escape');
  assert.equal(await tab.evaluate(() => document.querySelector('#sound-panel').matches(':popover-open')), false);
  // Check painted content against its clipping ancestors, including the body.
  async function checkEdges(selector, padding = 0) {
    const clipped = await tab.evaluate((selector, padding) => {
      const targets = [...document.querySelectorAll(selector)];
      if (!targets.length) throw Error('no elements for ' + selector);
      for (const target of targets) {
        const child = target.getBoundingClientRect();
        for (let el = target.parentElement; el; el = el.parentElement) {
          if (getComputedStyle(el).overflowX === 'visible') continue;
          const clip = el.getBoundingClientRect();
          if (child.left - padding < clip.left || child.right + padding > clip.right) return el.tagName;
        }
      }
      return null;
    }, selector, padding);
    assert.equal(clipped, null, selector + ' clipped by ' + clipped);
  }
  await checkEdges('[data-theme-toggle]', 6);
  await checkEdges('.picks a', 6);
  assert.equal(await tab.evaluate(() => document.querySelector('.intro a[href="https://kernelui.pages.dev/"]')?.textContent), 'kui');
  await tab.evaluate(() => document.querySelector('.intro a[href="https://kernelui.pages.dev/"]').focus());
  assert.equal(await tab.evaluate(() => document.querySelector('.destination:not([hidden])')?.textContent), 'kernelui.pages.dev');
  await key('Escape');
  assert.equal(await tab.evaluate(() => document.querySelector('.destination').hidden), true);

  for (const image of ['memnon', 'sphinx', 'pyramids']) {
    await activate('.stamp button');
    await checkEdges('.stamp img', 2);
    assert.deepEqual(await tab.evaluate(() => {
      const top = document.querySelector('.stamp img[aria-hidden=false]');
      return [new URL(top.src).pathname, getComputedStyle(top).zIndex,
        document.querySelector('.stamp [role=status]').textContent === top.alt,
        document.getAnimations().length];
    }), ['/postage/' + image + '.webp', '3', true, 0]);
  }

  const navPositions = () => tab.evaluate(async () => {
    await document.fonts.ready;
    return [...document.querySelectorAll('.mast nav a span')].map(label => label.getBoundingClientRect().x);
  });
  const homePositions = await navPositions();
  await tab.go(site.url + '/blog/');
  assert.deepEqual(await navPositions(), homePositions, 'writing should not shift the navigation');
  await tab.go(site.url + '/projects/');
  assert.deepEqual(await navPositions(), homePositions, 'projects should not shift the navigation');
  assert.equal(await tab.evaluate(() => document.querySelector('.find input').disabled), false);
  await activate('.find input');
  await checkEdges('.find', 4);
  const search = query => tab.evaluate(value => {
    const field = document.querySelector('input[type=search]');
    field.value = value;
    field.dispatchEvent(new Event('input'));
    return [...document.querySelectorAll('.archive li')].filter(li => li.offsetHeight)
      .map(li => li.querySelector('a').pathname);
  }, query);
  const all = await search('');
  assert.ok(all.length >= 21);
  assert.deepEqual(await search('VERISPEED'), ['/p/verispeed/']);
  assert.deepEqual(await search('rust kui'), ['/p/kui/']);
  assert.deepEqual(await search('terminaldeck'), ['/zeyadhost/terminaldeck']);
  assert.deepEqual(await search('does-not-exist'), []);
  await activate('.empty button');
  assert.deepEqual(await tab.evaluate(() => [document.activeElement.type,
    document.querySelectorAll('.archive li:not([hidden])').length]), ['search', all.length]);

  await tab.go(site.url + '/');
  await activate('.certs summary');
  assert.equal(await tab.evaluate(async () => {
    const basic = document.querySelector('img[src$="problem-solving-basic.png"]');
    await basic.decode();
    const context = document.createElement('canvas').getContext('2d');
    context.drawImage(basic, 0, 0, 100, 100);
    return context.getImageData(85, 12, 1, 1).data[3];
  }), 0, 'the folded corner should show the background');
  assert.equal(await tab.evaluate(() => document.querySelectorAll('details[open] a img').length), 7);
  assert.equal(await tab.evaluate(() => {
    const link = document.querySelector('a[href="/p/picogb/"]');
    const name = document.createRange();
    name.selectNodeContents(link);
    const next = document.createRange();
    next.setStart(link.nextSibling, 0);
    next.setEnd(link.nextSibling, 6);
    return Math.abs(name.getBoundingClientRect().bottom - next.getBoundingClientRect().bottom) <= 1;
  }), true, 'inline links should share the text baseline');

  await tab.go(site.url + '/p/kui/');
  assert.equal(await tab.evaluate(() => document.querySelector('.playback video').getAttribute('poster')), '/media/p/kui/horse.png');
  // Project actions should paint and decode the same local marks as the intro.
  for (const [href, expected] of [
    ['https://kernelui.pages.dev/', /\/marks\/kui\.svg/],
    ['https://github.com/zeyadhost/kui/releases/', /github/i],
  ]) {
    const icon = await tab.evaluate(async href => {
      document.querySelector(`.actions a[href^="${href}"]`).focus();
      const style = getComputedStyle(document.querySelector('.destination:not([hidden]) i'));
      const image = new Image();
      image.src = (style.backgroundImage === 'none' ? style.maskImage : style.backgroundImage).slice(5, -2);
      await image.decode();
      return image.src;
    }, href);
    assert.match(icon, expected, 'unexpected preview icon for ' + href);
  }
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

  await tab.go(site.url + '/email/');
  await activate('.copy');
  assert.equal(await tab.evaluate(async () => {
    for (let i = 0; i < 40; i++) {
      const message = document.querySelector('.notice').textContent;
      if (message) return message === 'address copied.' || window.getSelection().toString() === 'zeyadhost@duck.com';
      await new Promise(resolve => setTimeout(resolve, 25));
    }
  }), true);
  await tab.go(site.url + '/missing/nested/path/');
  assert.equal(await tab.evaluate(() => document.querySelector('main a')?.pathname), '/');

  // Static pages and real media links must still work without scripts.
  await tab.call('Emulation.setScriptExecutionDisabled', { value:true });
  for (const [route,selector] of [
    ['/','.picks a[href="/p/kui/"]'], ['/projects/','.archive a[href="/p/picogb/"]'],
    ['/p/cupertab/', '.roll a[href="/media/p/cupertab/after.png"]'],
    ['/p/kui/', 'video[controls]'], ['/email/', 'a[href^="mailto:"]'],
  ]) {
    await tab.go(site.url + route);
    assert.ok(await tab.evaluate(sel => document.querySelector(sel)?.getBoundingClientRect().height, selector), route);
    assert.equal(await tab.evaluate(() => [...document.querySelectorAll('.find, [data-theme-toggle], #audio-toggle')]
      .some(control => control.getClientRects().length > 0)), false, 'script-only controls should be hidden');
  }
  await tab.close();
  console.log('ok — skip link, contact controls, music retry, effects, stamps, navigation spacing, search, certificates, baseline, lightbox, kui recording, cupertab, email, 404, no-JS navigation');
} finally {
  await browser.close();
  site.close();
}
