/**
 * @fileoverview Resolve the Codex CLI binary across common install paths.
 *
 * Mirrors the Claude/OpenCode resolver pattern so tmux sessions can launch
 * Codex even when systemd starts Codeman with a minimal PATH.
 *
 * @module utils/codex-cli-resolver
 */

import { execSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { homedir } from 'node:os';
import { EXEC_TIMEOUT_MS } from '../config/exec-timeout.js';

const CODEX_SEARCH_DIRS = [
  join(homedir(), '.local', 'share', 'pnpm'),
  join(homedir(), '.local', 'bin'),
  join(homedir(), '.nvm', 'versions', 'node', process.version, 'bin'),
  '/usr/local/bin',
  join(homedir(), '.npm-global', 'bin'),
  join(homedir(), 'bin'),
];

let _codexDir: string | null = null;

export function resolveCodexDir(): string | null {
  if (_codexDir !== null) return _codexDir || null;

  try {
    const result = execSync('which codex', { encoding: 'utf-8', timeout: EXEC_TIMEOUT_MS }).trim();
    if (result && existsSync(result)) {
      _codexDir = dirname(result);
      return _codexDir;
    }
  } catch {
    // Codex not in PATH, will check common locations.
  }

  for (const dir of CODEX_SEARCH_DIRS) {
    if (existsSync(join(dir, 'codex'))) {
      _codexDir = dir;
      return _codexDir;
    }
  }

  _codexDir = '';
  return null;
}

export function isCodexAvailable(): boolean {
  return resolveCodexDir() !== null;
}
