// Check continuity on the actual music element, even when it's detached from the DOM.
import assert from 'node:assert/strict';
import { resolve } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { launch, serve } from '../tools/chrome.mjs';

const site = await serve(resolve('dist'));
const browser = await launch();
try {
  const tab = await browser.tab();
  const fetched = [];
  tab.on((method, params) => {
    if (method === 'Network.requestWillBeSent' && params.type === 'Fetch') {
      fetched.push(new URL(params.request.url).pathname);
    }
  });
  await Promise.all(['Page.enable', 'Runtime.enable', 'Network.enable'].map(method => tab.call(method)));
  await tab.go(site.url + '/email/');
  assert.deepEqual([...fetched].sort(), ['/blog/', '/projects/'], 'only preload the other main pages');

  async function press(selector) {
    await tab.evaluate(sel => document.querySelector(sel).focus(), selector);
    for (const type of ['keyDown', 'keyUp']) {
      await tab.call('Input.dispatchKeyEvent', {
        type, key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13,
        text: type === 'keyDown' ? '\r' : undefined,
      });
    }
  }

  // A real gesture allows playback in a fresh Chromium profile.
  await press('.stamp button');
  const { result } = await tab.call('Runtime.evaluate', { expression: 'HTMLAudioElement.prototype' });
  const { objects } = await tab.call('Runtime.queryObjects', { prototypeObjectId: result.objectId });
  const { result: probe } = await tab.call('Runtime.callFunctionOn', {
    objectId: objects.objectId,
    functionDeclaration: function () {
      const music = this.find(audio => audio.src.endsWith('.mp3'));
      const interruptions = [];
      for (const name of ['pause', 'seeking', 'emptied', 'ended']) {
        music.addEventListener(name, () => interruptions.push(name));
      }
      return { music, interruptions };
    }.toString(),
  });
  assert.ok(probe.objectId && probe.subtype !== 'error', 'music player missing');

  let time = 0;
  async function check(path, selector) {
    for (let i = 0; i < 100; i++) {
      await delay(50);
      const { result: state } = await tab.call('Runtime.callFunctionOn', {
        objectId: probe.objectId, returnByValue: true,
        arguments: [{ value: selector }],
        functionDeclaration: function (sel) {
          return {
            path: location.pathname,
            ready: !!document.querySelector(sel) && !!document.querySelector('#listen[data-playing]'),
            time: this.music.currentTime, paused: this.music.paused,
            interruptions: this.interruptions,
          };
        }.toString(),
      }).catch(error => {
        if (/Cannot find context|Could not find object/.test(error.message)) {
          assert.fail(path + ' reloaded the document and discarded the player');
        }
        throw error;
      });
      const playback = state.value;
      assert.deepEqual(playback.interruptions, [], path + ' interrupted playback');
      if (playback.path === path && playback.ready && !playback.paused && playback.time > time + .15) {
        time = playback.time;
        return;
      }
    }
    assert.fail(path + ' did not become interactive with music playing');
  }

  await check('/email/', '.stamp button:enabled');
  await press('.mast nav a[href="/projects/"]');
  await check('/projects/', '.find input:enabled');
  await tab.evaluate(() => {
    const search = document.querySelector('.find input');
    search.value = 'best wildcard';
    search.dispatchEvent(new Event('input'));
  });
  assert.equal(await tab.evaluate(() => document.querySelector('.archive li:not([hidden]) a')?.pathname), '/p/kui/');
  await press('.mast nav a[href="/blog/"]');
  await check('/blog/', '.posts .summary');
  await tab.evaluate(() => history.back());
  await check('/projects/', '.find input:enabled');
  assert.equal(await tab.evaluate(() => document.querySelector('.find input').value), 'best wildcard');
  await tab.evaluate(() => history.forward());
  await check('/blog/', '.posts .summary');
  await press('.mast nav a[href="/projects/"]');
  await check('/projects/', '.find input:enabled');
  assert.deepEqual(fetched.sort(), ['/blog/', '/projects/'], 'navigation should reuse both archive preloads');
  await press('.archive a[href="/p/kui/"]');
  await check('/p/kui/', '.playback .stops:not([hidden])');
  assert.equal(await tab.evaluate(() => document.querySelector('.meta .award')?.href), 'https://www.burnthechat.com/#winners');
  await tab.evaluate(() => history.back());
  await check('/projects/', '.find input:enabled');
  // Leaving the archive must initialize the standalone portfolio and its controls.
  await press('.mast nav a[href="/"]');
  for (let i = 0; i < 100; i++) {
    if (await tab.evaluate(() => !!document.querySelector('.sun:enabled')).catch(() => false)) break;
    await delay(50);
  }
  assert.equal(await tab.evaluate(() => document.querySelector('.sun:enabled')?.closest('header')?.id), 'top');
  await press('.project-link[aria-controls="kui"]');
  assert.equal(await tab.evaluate(() => document.querySelector('dialog[open]')?.id), 'kui');
  await tab.close();
  console.log('ok — one uninterrupted track across main links, project details and Back');
} finally {
  await browser.close();
  site.close();
}
