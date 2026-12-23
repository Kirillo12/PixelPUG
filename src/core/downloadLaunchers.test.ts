import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildLinuxDesktopLauncher,
  buildStandaloneHtmlLauncher,
  buildWindowsBatLauncher,
  buildWindowsUrlShortcut,
  detectPreferredBrowser,
  sanitizeAppUrl,
} from './downloadLaunchers.ts';

test('sanitizes unsafe protocols out of launcher URLs', () => {
  assert.equal(sanitizeAppUrl('https://example.com/some/path?x=1'), 'https://example.com/');
  assert.equal(sanitizeAppUrl('javascript:alert(1)'), 'http://localhost:3000/');
  assert.equal(sanitizeAppUrl('not a url'), 'http://localhost:3000/');
});

test('detects preferred browser without forcing Edge over Chrome', () => {
  assert.equal(
    detectPreferredBrowser('Mozilla/5.0 (Windows NT 10.0) AppleWebKit/537.36 Chrome/130.0.0.0 Safari/537.36'),
    'chrome',
  );
  assert.equal(
    detectPreferredBrowser('Mozilla/5.0 (Windows NT 10.0) Chrome/130.0.0.0 Safari/537.36 Edg/130.0.0.0'),
    'edge',
  );
  assert.equal(detectPreferredBrowser('Mozilla/5.0 (Windows NT 10.0) Firefox/132.0'), 'chrome');
});

test('generates valid Windows .bat, .url, Linux .desktop, and HTML launchers with Chrome-first and isolated profile support', () => {
  const url = 'https://pixelpug.example.com/';

  const batDefault = buildWindowsBatLauncher(url);
  assert.ok(batDefault.includes('--app="%URL%"'));
  assert.ok(batDefault.includes(url));
  assert.ok(
    batDefault.indexOf('chrome.exe') < batDefault.indexOf('msedge.exe'),
    'Chrome must be preferred before Edge by default',
  );

  const batIsolated = buildWindowsBatLauncher(url, { browser: 'chrome', isolatedProfile: true });
  assert.ok(batIsolated.includes('--user-data-dir="%LocalAppData%\\PixelPUG\\Profile"'));
  assert.ok(batIsolated.includes('PixelPUG\\Profile'));

  const batEdge = buildWindowsBatLauncher(url, { browser: 'edge' });
  assert.ok(batEdge.indexOf('msedge.exe') < batEdge.indexOf('chrome.exe'));

  const batSystem = buildWindowsBatLauncher(url, { browser: 'default' });
  assert.ok(!batSystem.includes('msedge.exe'));
  assert.ok(batSystem.includes('start "" "%URL%"'));

  const shortcut = buildWindowsUrlShortcut(url);
  assert.ok(shortcut.startsWith('[InternetShortcut]'));
  assert.ok(shortcut.includes(`URL=${url}`));

  const desktop = buildLinuxDesktopLauncher(url, { browser: 'chrome', isolatedProfile: true });
  assert.ok(desktop.startsWith('[Desktop Entry]'));
  assert.ok(desktop.includes('Name=PixelPUG'));
  assert.ok(desktop.includes('--user-data-dir="$HOME/.config/pixelpug-profile"'));
  assert.ok(desktop.includes(url));

  const html = buildStandaloneHtmlLauncher(url);
  assert.ok(html.includes('<title>PixelPUG</title>'));
  assert.ok(html.includes(url));
});
