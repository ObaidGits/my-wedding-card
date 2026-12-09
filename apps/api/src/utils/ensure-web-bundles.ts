import fs from 'fs';
import path from 'path';
import { execFileSync } from 'child_process';

const WEB_BUILD_REVISION = '2026-12-10-calendar-bulk-backup-v120';

function getLatestMtimeMs(targetPath: string): number {
  if (!fs.existsSync(targetPath)) return 0;
  const stat = fs.statSync(targetPath);
  if (!stat.isDirectory()) {
    return Math.floor(stat.mtimeMs);
  }
  let latest = 0;
  for (const entry of fs.readdirSync(targetPath, { withFileTypes: true })) {
    const full = path.join(targetPath, entry.name);
    const childMtime = getLatestMtimeMs(full);
    if (childMtime > latest) latest = childMtime;
  }
  return latest;
}

function computeAppStamp(repoRoot: string, appName: 'admin-web' | 'guest-web'): string {
  const appDir = path.join(repoRoot, 'apps', appName);
  const paths = [
    path.join(appDir, 'src'),
    path.join(appDir, 'index.html'),
    path.join(appDir, 'vite.config.ts'),
    path.join(repoRoot, 'packages/contracts/src'),
    path.join(repoRoot, 'packages/shared/src'),
  ];
  const maxMtime = Math.max(...paths.map(getLatestMtimeMs));
  return `${WEB_BUILD_REVISION}:${maxMtime}`;
}

/**
 * Ensures built Vite bundles (guest-web & admin-web) match current source code
 * on unified Node hosts (like Botkeep) that sync source files without running a separate build step.
 */
export function ensureWebBundlesUpToDate(): void {
  if (process.env.NODE_ENV === 'test' || process.env.npm_lifecycle_event === 'dev') {
    return;
  }

  const repoRoot = path.resolve(__dirname, '../../../..');
  const apps: Array<'admin-web' | 'guest-web'> = ['admin-web', 'guest-web'];

  for (const appName of apps) {
    const appDir = path.join(repoRoot, 'apps', appName);
    const viteBin = [
      path.join(appDir, 'node_modules/vite/bin/vite.js'),
      path.join(repoRoot, 'node_modules/vite/bin/vite.js'),
    ].find((candidate) => fs.existsSync(candidate));
    if (!viteBin || !fs.existsSync(path.join(appDir, 'vite.config.ts'))) {
      continue;
    }

    const distDir = path.join(appDir, 'dist');
    const distHtml = path.join(distDir, 'index.html');
    const stampFile = path.join(distDir, '.build-stamp');

    const expectedStamp = computeAppStamp(repoRoot, appName);
    const currentStamp = fs.existsSync(stampFile) ? fs.readFileSync(stampFile, 'utf-8').trim() : '';
    const htmlContent = fs.existsSync(distHtml) ? fs.readFileSync(distHtml, 'utf-8') : '';
    const adminBaseInvalid = appName === 'admin-web' && !htmlContent.includes('/admin/assets/');

    if (currentStamp === expectedStamp && fs.existsSync(distHtml) && !adminBaseInvalid) {
      continue;
    }

    try {
      // eslint-disable-next-line no-console
      console.info(`[startup] Building ${appName} bundle to match latest source...`);
      execFileSync(process.execPath, [viteBin, 'build'], {
        cwd: appDir,
        stdio: 'inherit',
        env: { ...process.env, NODE_ENV: 'production' },
      });
      fs.mkdirSync(distDir, { recursive: true });
      fs.writeFileSync(stampFile, expectedStamp, 'utf-8');
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error(`[startup] Failed to build ${appName} bundle:`, err);
    }
  }
}
