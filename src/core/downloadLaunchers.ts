/**
 * Pure builders for one-click PixelPUG desktop launcher files.
 * Strictly sanitizes the target origin URL and uses allowlisted browser targets
 * so generated scripts/markup cannot be injected.
 */

export type LauncherBrowser = 'chrome' | 'brave' | 'edge' | 'default';

export interface LauncherOptions {
  browser?: LauncherBrowser;
  isolatedProfile?: boolean;
}

export function sanitizeAppUrl(rawUrl: string): string {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return 'http://localhost:3000/';
    }
    return parsed.origin + '/';
  } catch {
    return 'http://localhost:3000/';
  }
}

export function detectPreferredBrowser(userAgent: string): LauncherBrowser {
  const ua = userAgent.toLowerCase();
  if (ua.includes('edg/')) return 'edge';
  if (ua.includes('brave')) return 'brave';
  if (ua.includes('chrome/') || ua.includes('crios/')) return 'chrome';
  return 'chrome';
}

function escapeHtmlAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function windowsBrowserCandidates(browser: LauncherBrowser): string[] {
  const chrome = [
    '%ProgramFiles%\\Google\\Chrome\\Application\\chrome.exe',
    '%ProgramFiles(x86)%\\Google\\Chrome\\Application\\chrome.exe',
    '%LocalAppData%\\Google\\Chrome\\Application\\chrome.exe',
  ];
  const brave = [
    '%ProgramFiles%\\BraveSoftware\\Brave-Browser\\Application\\brave.exe',
    '%ProgramFiles(x86)%\\BraveSoftware\\Brave-Browser\\Application\\brave.exe',
    '%LocalAppData%\\BraveSoftware\\Brave-Browser\\Application\\brave.exe',
  ];
  const edge = [
    '%ProgramFiles(x86)%\\Microsoft\\Edge\\Application\\msedge.exe',
    '%ProgramFiles%\\Microsoft\\Edge\\Application\\msedge.exe',
  ];

  switch (browser) {
    case 'edge':
      return [...edge, ...chrome, ...brave];
    case 'brave':
      return [...brave, ...chrome, ...edge];
    case 'default':
      return [];
    case 'chrome':
    default:
      return [...chrome, ...brave, ...edge];
  }
}

function linuxBrowserCommands(browser: LauncherBrowser): string[] {
  switch (browser) {
    case 'edge':
      return ['microsoft-edge', 'google-chrome', 'chromium', 'brave-browser'];
    case 'brave':
      return ['brave-browser', 'google-chrome', 'chromium', 'microsoft-edge'];
    case 'default':
      return [];
    case 'chrome':
    default:
      return ['google-chrome', 'chromium', 'brave-browser', 'microsoft-edge'];
  }
}

export function buildWindowsBatLauncher(rawUrl: string, options: LauncherOptions = {}): string {
  const url = sanitizeAppUrl(rawUrl).replace(/[%&|^"<>]/g, '');
  const browser: LauncherBrowser = options.browser ?? 'chrome';
  const isolatedFlag = options.isolatedProfile
    ? ' --user-data-dir="%LocalAppData%\\PixelPUG\\Profile" --no-first-run'
    : '';

  const lines: string[] = [
    '@echo off',
    'title PixelPUG',
    `set "URL=${url}"`,
  ];

  if (browser !== 'default') {
    if (options.isolatedProfile) {
      lines.push('if not exist "%LocalAppData%\\PixelPUG\\Profile" mkdir "%LocalAppData%\\PixelPUG\\Profile" >nul 2>&1');
    }

    const candidates = windowsBrowserCandidates(browser);
    for (const exe of candidates) {
      lines.push(`if exist "${exe}" (start "" "${exe}" --app="%URL%"${isolatedFlag} & exit /b 0)`);
    }

    const whereNames =
      browser === 'edge'
        ? ['msedge', 'chrome', 'brave']
        : browser === 'brave'
          ? ['brave', 'chrome', 'msedge']
          : ['chrome', 'brave', 'msedge'];

    for (const bin of whereNames) {
      lines.push(`where ${bin} >nul 2>&1 && (start "" ${bin} --app="%URL%"${isolatedFlag} & exit /b 0)`);
    }
  }

  lines.push('start "" "%URL%"');
  lines.push('');
  return lines.join('\r\n');
}

export function buildWindowsUrlShortcut(rawUrl: string): string {
  const url = sanitizeAppUrl(rawUrl).replace(/[\r\n]/g, '');
  return ['[InternetShortcut]', `URL=${url}`, ''].join('\r\n');
}

export function buildLinuxDesktopLauncher(rawUrl: string, options: LauncherOptions = {}): string {
  const url = sanitizeAppUrl(rawUrl).replace(/[\r\n"'`$\\;]/g, '');
  const browser: LauncherBrowser = options.browser ?? 'chrome';
  const isolatedFlag = options.isolatedProfile
    ? ' --user-data-dir="$HOME/.config/pixelpug-profile" --no-first-run'
    : '';

  let execLine = `Exec=sh -c 'exec xdg-open "${url}"'`;
  if (browser !== 'default') {
    const cmds = linuxBrowserCommands(browser);
    const branches = cmds
      .map((cmd) => `if command -v ${cmd} >/dev/null 2>&1; then exec ${cmd} --app="${url}"${isolatedFlag};`)
      .join(' el');
    execLine = `Exec=sh -c '${branches} else exec xdg-open "${url}"; fi'`;
  }

  return [
    '[Desktop Entry]',
    'Version=1.0',
    'Type=Application',
    'Name=PixelPUG',
    'Comment=Material You System Dashboard',
    execLine,
    'Terminal=false',
    'Categories=Utility;System;',
    '',
  ].join('\n');
}

export function buildStandaloneHtmlLauncher(rawUrl: string): string {
  const url = sanitizeAppUrl(rawUrl);
  const safeAttr = escapeHtmlAttr(url);
  return `<!doctype html>
<html lang="ru">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>PixelPUG</title>
    <meta http-equiv="refresh" content="0;url=${safeAttr}" />
    <style>
      body {
        margin: 0;
        min-height: 100vh;
        display: grid;
        place-items: center;
        background: #141416;
        color: #f4ece4;
        font-family: system-ui, -apple-system, sans-serif;
      }
      a {
        display: inline-block;
        margin-top: 12px;
        padding: 10px 18px;
        border-radius: 12px;
        background: #b8d8ba;
        color: #18331d;
        font-weight: 700;
        text-decoration: none;
      }
    </style>
  </head>
  <body>
    <div style="text-align:center;padding:24px;">
      <h1 style="margin:0;font-size:24px;">PixelPUG</h1>
      <p style="opacity:0.75;font-size:14px;">Запуск приложения…</p>
      <a href="${safeAttr}">Открыть PixelPUG</a>
    </div>
    <script>location.replace(${JSON.stringify(url)});</script>
  </body>
</html>
`;
}
