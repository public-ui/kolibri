#!/usr/bin/env node
/**
 * Copies the icon fonts and the favicon out of the installed packages into `assets/`. The
 * page references them relatively, so `dev` and `build` always run this first.
 */
import { cpSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

mkdirSync(path.join(root, 'assets'), { recursive: true });
cpSync(path.join(root, 'node_modules/@public-ui/components/assets'), path.join(root, 'assets'), { recursive: true });
console.log('Assets copied into assets/.');
