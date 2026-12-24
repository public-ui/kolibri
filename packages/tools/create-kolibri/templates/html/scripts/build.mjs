#!/usr/bin/env node
/**
 * Static build without a bundler: copies the app, the index and the assets into `dist/`, so
 * the page deploys to any static web server as-is.
 */
import { cpSync, mkdirSync, rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');

rmSync(dist, { recursive: true, force: true });
mkdirSync(dist, { recursive: true });

cpSync(path.join(root, 'index.html'), path.join(dist, 'index.html'));
cpSync(path.join(root, 'app'), path.join(dist, 'app'), { recursive: true });
cpSync(path.join(root, 'assets'), path.join(dist, 'assets'), { recursive: true });
console.log(`Static build created in ${dist}.`);
