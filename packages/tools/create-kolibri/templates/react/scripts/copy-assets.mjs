#!/usr/bin/env node
/**
 * Copies the icon fonts and the favicon out of the installed packages into the given target
 * directory (default: `assets`). The page references them relatively, so dev and build stay
 * independent of any bundler asset resolution.
 */
import { cpSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dest = path.join(root, process.argv[2] ?? 'assets');

mkdirSync(dest, { recursive: true });
cpSync(path.join(root, 'node_modules/@public-ui/components/assets'), dest, { recursive: true });
console.log(`Assets copied into ${path.relative(root, dest)}/.`);
