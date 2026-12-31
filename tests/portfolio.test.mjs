import assert from 'node:assert/strict';
import { before, after, test } from 'node:test';
import { dev, preview } from 'astro';
import { chromium } from 'playwright';

let server, browser;
before(async () => {
  server = await preview({ server: { host: '127.0.0.1', port: 0 }, logLevel: 'silent' });
  browser = await chromium.launch();
});
after(async () => {
  await browser?.close();
  await server?.stop();
});

async function openPage(t, width, height, { time, ...options } = {}) {
  const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce', ...options });
  t.after(() => page.close());
  if (time) await page.clock.install({ time: new Date(time) });
  await page.goto(`http://127.0.0.1:${server.port}`);
  await page.evaluate(() => document.fonts.ready);
  return page;
}

test('the homepage keeps the dark hero palette through the footer and project dialogs', async t => {
  const page = await openPage(t, 1280, 800, { colorScheme: 'light' });
  await page.locator('[aria-controls="kui"]').click();
  const colors = await page.evaluate(() => {
    const style = selector => getComputedStyle(document.querySelector(selector));
    return {
      page: style('html').backgroundColor,
      hero: style('.hero').backgroundColor,
      dialog: style('dialog[open]').backgroundColor,
      caption: style('.caption p').color,
      footer: style('footer .credit').color,
      detail: style('dialog[open] p').color,
    };
  });
  const luminance = color => {
    const [r, g, b] = color.match(/\d+/g).map(Number).map(channel => {
      const c = channel / 255;
      return c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4;
    });
    return .2126 * r + .7152 * g + .0722 * b;
  };
  assert.equal(colors.page, colors.hero);
  for (const [text, surface] of [['caption', 'page'], ['footer', 'page'], ['detail', 'dialog']]) {
    assert.ok(luminance(colors[surface]) < .1, `${surface} should stay dark`);
    assert.ok((luminance(colors[text]) + .05) / (luminance(colors[surface]) + .05) >= 4.5,
      `${text} should be readable on ${surface}`);
  }
});

test('the hero leads with projects and About discloses AI use without opening anything', async t => {
  const page = await openPage(t, 390, 844, { javaScriptEnabled: false });
  const intro = await page.locator('.hello p').innerText();
  assert.match(intro, /Rust OS/);
  assert.doesNotMatch(intro, /\bAI\b/);
  assert.match(await page.locator('#about').innerText(), /I use AI to reverse-engineer and port software/);
});

test('content fits narrow screens, including at 200% default type size', async t => {
  const page = await openPage(t, 320, 720);
  const cdp = await page.context().newCDPSession(page);
  for (const standard of [16, 20, 32]) {
    await cdp.send('Page.setFontSizes', { fontSizes: { standard } });
    await page.waitForFunction(px => parseFloat(getComputedStyle(document.body).fontSize) === px, standard);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 320);
    for (const rect of await page.locator('.location, #local-time, h1, .hello, .bio a').evaluateAll(elements =>
      elements.map(el => el.getBoundingClientRect().right)
    )) assert.ok(rect <= 320, `Content extends past the right edge at ${standard}px`);
  }
});

async function expectLayers(page, distance, foreground) {
  await page.waitForFunction(expected => {
    const layers = ['.distance', '.foreground'];
    return layers.every((selector, i) => {
      const { a, e, f } = new DOMMatrixReadOnly(getComputedStyle(document.querySelector(selector)).transform);
      const [scale, x, y] = expected[i];
      return a === scale && Math.abs(e - x) < .05 && Math.abs(f - y) < .05;
    });
  }, [distance, foreground], { timeout: 4000 });
}

test('the sunset and the near dune follow separate scroll rates and stop for reduced motion', async t => {
  const page = await openPage(t, 1280, 800);
  const photo = page.locator('.distance');
  const near = page.locator('.foreground');
  const top = (await photo.boundingBox()).y;
  await page.evaluate(() => scrollTo(0, 300));
  assert.equal((await photo.boundingBox()).y, top - 300);
  assert.equal(await near.isVisible(), false);

  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await expectLayers(page, [1.022, 0, 102], [1.082, 0, 42]);
  assert.equal(await near.isVisible(), true);
  assert.match(await near.evaluate(el => getComputedStyle(el).maskImage), /dune-edge\.svg/);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  assert.equal((await photo.boundingBox()).y, top - 300);
  assert.equal(await near.isVisible(), false);
});

test('the nearer dune travels farther with the mouse and recenters on exit', async t => {
  const page = await openPage(t, 1280, 800, { reducedMotion: 'no-preference' });
  await page.mouse.move(960, 200);
  await expectLayers(page, [1.022, -3.84, 2.4], [1.082, -11.52, 6.24]);
  await page.evaluate(() => scrollTo({ top: 300, behavior: 'instant' }));
  await page.mouse.move(960, 700);
  await expectLayers(page, [1.022, 0, 102], [1.082, 0, 42]);
  await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
  await expectLayers(page, [1.022, 0, 0], [1.082, 0, 0]);
});

test('on short phones the setting sun clears the name as the page scrolls', async t => {
  const page = await openPage(t, 320, 568, {
    isMobile: true, hasTouch: true, reducedMotion: 'no-preference', time: '2026-12-31T15:08:00Z',
  });
  await page.touchscreen.tap(24, 140);
  await page.evaluate(() => scrollTo({ top: 150, behavior: 'instant' }));
  await expectLayers(page, [1.022, 0, 51], [1.082, 0, 21]);
  const light = await page.locator('.sun').boundingBox();
  const title = await page.locator('h1').boundingBox();
  assert.ok(light.y + light.height < title.y);
});

async function sky(page) {
  return page.locator('.sun').evaluate(el => {
    const rect = el.getBoundingClientRect();
    const style = getComputedStyle(el);
    return {
      x: rect.x + rect.width / 2, y: rect.y + rect.height / 2,
      day: Number(style.getPropertyValue('--day')),
      night: Number(style.getPropertyValue('--night')),
      disc: getComputedStyle(el, '::before').backgroundImage,
    };
  });
}

test('the sky follows Qena through sunset and keeps the same soft disc after dark', async t => {
  const page = await openPage(t, 1280, 800, {
    time: '2026-12-31T04:40:00Z', timezoneId: 'America/Los_Angeles',
  });
  const sunrise = await sky(page);
  await page.clock.fastForward('05:12:00');
  const noon = await sky(page);
  assert.match(await page.locator('#local-time').textContent(), /11:52\s*AM/);
  await page.clock.fastForward('04:53:00');
  const sunset = await sky(page);
  assert.ok(sunrise.x > noon.x && noon.x > sunset.x);
  assert.ok(noon.y < sunrise.y && noon.y < sunset.y);
  assert.deepEqual([sunrise.day, noon.day, sunset.day], [0, 1, 0]);
  await page.clock.fastForward('00:41:00');
  const dusk = await sky(page);
  await page.clock.fastForward('01:00:00');
  const night = await sky(page);
  assert.ok(dusk.night > 0 && dusk.night < 1);
  assert.equal(night.night, 1);
  assert.match(noon.disc, /sun\.webp/);
  assert.equal(dusk.disc, noon.disc);
  assert.equal(night.disc, noon.disc);
});

test('dragging and keyboard controls change the light and return to live time', async t => {
  const page = await openPage(t, 1280, 800, { time: '2026-12-31T09:52:00Z' });
  const light = page.locator('.sun');
  const live = await sky(page);
  await page.mouse.move(live.x, live.y);
  await page.mouse.down();
  await page.mouse.move(850, 395);
  await page.mouse.up();
  const moved = await sky(page);
  assert.ok(Math.abs(moved.x - 850) < 1 && Math.abs(moved.y - 395) < 1);
  assert.ok(moved.day < live.day);
  await light.press('ArrowLeft');
  assert.ok((await sky(page)).x < moved.x);
  for (let i = 0; i < 10; i++) await light.press('ArrowDown');
  assert.equal((await sky(page)).night, 1);
  await light.press('Escape');
  assert.deepEqual(await sky(page), live);
  await light.click();
  const photo = await sky(page);
  assert.ok(photo.x < live.x && photo.day === 0);
  await page.clock.fastForward(5100);
  assert.deepEqual(await sky(page), live);
});

test('touch can move the disc while swiping elsewhere scrolls the page', async t => {
  const page = await openPage(t, 390, 844, {
    isMobile: true, hasTouch: true, time: '2026-12-31T09:52:00Z',
  });
  const cdp = await page.context().newCDPSession(page);
  async function swipe(from, to) {
    for (const [type, touchPoints] of [['touchStart', [from]], ['touchMove', [to]], ['touchEnd', []]]) {
      await cdp.send('Input.dispatchTouchEvent', { type, touchPoints });
    }
  }
  const { x, y } = await sky(page);
  await swipe({ x, y }, { x: 110, y: 345 });
  const moved = await sky(page);
  assert.ok(Math.abs(moved.x - 110) < 2 && Math.abs(moved.y - 345) < 2);
  assert.equal(await page.evaluate(() => scrollY), 0);
  await swipe({ x: 330, y: 470 }, { x: 330, y: 160 });
  await page.waitForFunction(() => scrollY > 0, null, { timeout: 2000 });
});

test('project dialogs open with Enter and return focus on Escape', async t => {
  const page = await openPage(t, 1440, 900);
  await page.getByRole('link', { name: 'View my work' }).click();
  const cards = await page.locator('.project-link').all();
  assert.ok(cards.length > 0);
  for (const card of cards) {
    await card.press('Enter');
    const dialog = page.getByRole('dialog');
    assert.equal(await dialog.count(), 1);
    assert.equal(await dialog.getAttribute('id'), await card.getAttribute('aria-controls'));
    assert.equal(await dialog.getByText('Source code').getAttribute('href'), await card.getAttribute('href'));
    await page.keyboard.press('Escape');
    assert.equal(await dialog.count(), 0);
    assert.ok(await card.evaluate(el => el === document.activeElement));
  }
});

test('kui links to its winning entry separately from the project and its source code', async t => {
  const entry = 'https://www.burnthechat.com/leaderboard/?project=f0910e2a-63fe-4180-8d26-2dbf78d54237';
  const name = 'Best Wildcard at Burn The Chat';
  for (const [width, height, javaScriptEnabled] of [[1440, 900, true], [420, 844, true], [320, 568, false]]) {
    const page = await openPage(t, width, height, { javaScriptEnabled, isMobile: width < 600, hasTouch: width < 600 });
    const project = page.locator('.project:has(.kui)');
    const link = project.locator('.project-link');
    const badge = page.getByRole('link', { name, exact: true });
    assert.equal(await link.getAttribute('href'), 'https://github.com/zeyadhost/kui');
    assert.equal(await badge.getAttribute('href'), entry);
    await badge.click({ trial: true });
    assert.ok(await badge.evaluate(el => el.getBoundingClientRect().right <= innerWidth));
    await link.focus();
    await page.keyboard.press('Tab');
    assert.ok(await badge.evaluate(el => document.activeElement === el));
    if (!javaScriptEnabled) continue;

    const cover = await project.locator('.cover').boundingBox();
    await page.mouse.click(cover.x + cover.width / 2, cover.y + cover.height / 2);
    const dialog = page.getByRole('dialog', { name: 'kui' });
    assert.ok(await dialog.isVisible());
    assert.equal(await dialog.getByRole('link', { name }).getAttribute('href'), entry);
    const close = dialog.getByRole('button', { name: 'Close project' });
    assert.ok(await close.evaluate(el =>
      Math.abs(el.getBoundingClientRect().right - el.parentElement.getBoundingClientRect().right) < 1
    ));
    await close.click();
    assert.ok(await link.evaluate(el => document.activeElement === el));
  }
});

test('Writing opens both complete articles on this site without JavaScript', async t => {
  const page = await openPage(t, 1440, 900, { javaScriptEnabled: false });
  const home = page.url();
  for (const [slug, author, date, images] of [
    ['rebuilding-portal-2', 'Devin', '2026-12-02', 8],
    ['vibecoding-a-gameboy-emulator', 'Zeyad Bekhet', '2026-10-31', 4],
  ]) {
    const path = `/blog/${slug}/`;
    const link = page.locator(`#writing a[href="${path}"]`);
    assert.equal(await link.count(), 1);
    const title = await link.locator('h3').textContent();
    const byline = await link.locator('.byline span').innerText();
    await link.click();
    assert.equal(page.url(), new URL(path, home).href);
    assert.equal(await page.locator('h1').textContent(), title);
    assert.equal(await page.locator('meta[name="author"]').getAttribute('content'), author);
    assert.equal(byline, await page.locator('.byline > span').first().innerText(), 'Writing should match the full article credit');
    assert.equal(await page.locator('time').getAttribute('datetime'), date);
    const photos = page.locator('article img');
    assert.equal(await photos.count(), images);
    await photos.evaluateAll(elements => Promise.all(elements.map(img => {
      img.loading = 'eager';
      return img.decode();
    })));
    assert.ok(await photos.evaluateAll(elements => elements.every(img =>
      img.alt && img.naturalWidth > 0 && img.srcset && new URL(img.currentSrc).origin === location.origin
    )));
    const headings = await page.locator('.prose h2').evaluateAll(nodes => nodes.map(h => '#' + h.id));
    assert.equal(headings.length, 6);
    assert.deepEqual(await page.locator('aside nav a').evaluateAll(links => links.map(a => a.hash)), headings);
    await page.locator('footer a[href="/#writing"]').click();
    assert.equal(page.url(), home + '#writing');
  }
});

test('on small screens readers can jump to the results and continue to the other article', async t => {
  const page = await openPage(t, 320, 568, { isMobile: true, hasTouch: true });
  const home = page.url();
  await page.getByRole('link', { name: /Vibecoding/ }).tap();
  await page.waitForURL(new URL('/blog/vibecoding-a-gameboy-emulator/', home).href);
  const photo = page.locator('.prose img').first();
  assert.ok(await photo.evaluate(async img => {
    await img.decode();
    return img.currentSrc === new URL(img.srcset.split(' ')[0], location.href).href;
  }));
  assert.equal(await page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior), 'auto');
  await page.locator('summary').tap();
  await page.getByRole('link', { name: /making it right/i }).tap();
  await page.waitForURL(new URL('/blog/vibecoding-a-gameboy-emulator/#making-it-right-then-fast', home).href);
  const table = page.getByRole('table');
  assert.equal(await table.locator('tbody tr').count(), 3);
  assert.ok(await table.evaluate(el => el.getBoundingClientRect().right <= innerWidth));
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 320);
  await page.getByRole('link', { name: /Read next/ }).tap();
  await page.waitForURL(new URL('/blog/rebuilding-portal-2/', home).href);
  assert.equal(await page.locator('h1').textContent(), 'Rebuilding Portal 2 until it played back');
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 320);
});

test('article sections scroll smoothly and land on the heading as images load', async t => {
  const page = await openPage(t, 1440, 900, { reducedMotion: 'no-preference' });
  await page.goto(new URL('/blog/vibecoding-a-gameboy-emulator/', page.url()).href);
  await page.evaluate(() => document.fonts.ready);
  assert.equal(await page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior), 'smooth');
  await page.getByRole('link', { name: /making it right/i }).click();
  await page.waitForFunction(() => {
    const heading = document.querySelector('h2:target');
    return heading && Math.abs(heading.getBoundingClientRect().top - parseFloat(getComputedStyle(heading).scrollMarginTop)) < 1;
  }, null, { timeout: 5000 });
  assert.equal(new URL(page.url()).hash, '#making-it-right-then-fast');
});

test('missing URLs return the book with a working way home, including without JavaScript', async t => {
  const page = await openPage(t, 320, 568, { javaScriptEnabled: false, isMobile: true, hasTouch: true });
  const home = page.url();
  for (const path of ['/goat', '/goat/', '/g3t', '/blog/missing-post/']) {
    const response = await page.goto(new URL(path, home).href);
    assert.equal(response.status(), 404);
    assert.ok(await page.getByRole('heading', { name: '404 Page not found.' }).isVisible());
    assert.equal(await page.evaluate(() => document.getAnimations().length), 0);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 320);
    await page.getByRole('link', { name: /Back to page one/ }).tap();
    await page.waitForURL(home);
  }
});

test('Astro dev serves the book directly with and without a trailing slash', async t => {
  const local = await dev({ server: { host: '127.0.0.1', port: 0 }, logLevel: 'silent' });
  t.after(() => local.stop());
  for (const path of ['/goat', '/goat/']) {
    const response = await fetch(`http://127.0.0.1:${local.address.port}${path}`, { redirect: 'manual' });
    assert.equal(response.status, 404);
    assert.match(await response.text(), /Back to page one/);
  }
});

test('the sheet turns once from page 402 to 403, revealing 404', async t => {
  const page = await openPage(t, 1280, 800, { reducedMotion: 'no-preference' });
  await page.goto(new URL('/g3t', page.url()).href);
  const sheet = page.locator('.sheet');
  assert.equal(await sheet.evaluate(async el => {
    const [turn] = el.getAnimations();
    if (!turn) return false;
    await turn.finished;
    return el.getBoundingClientRect().right < document.querySelector('h1').getBoundingClientRect().left;
  }), true);
  assert.match(await sheet.locator('.left').textContent(), /Lorem ipsum.*403/s);
  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');
  await page.waitForURL(`http://127.0.0.1:${server.port}/`);
});

test('PicoGB opens the same local build log as Writing', async t => {
  const page = await openPage(t, 1280, 800);
  const href = await page.locator('#writing').getByRole('link', { name: /Vibecoding/ }).getAttribute('href');
  assert.equal(href, '/blog/vibecoding-a-gameboy-emulator/');
  const article = new URL(href, page.url());
  await page.locator('[aria-controls="picogb"]').click();
  await page.getByRole('link', { name: 'Read the build log' }).click();
  await page.waitForURL(article.href);
  assert.equal(await page.locator('article table').count(), 1);
});
