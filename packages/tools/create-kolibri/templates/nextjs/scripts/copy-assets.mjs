#!/usr/bin/env node
/**
 * Copies the icon fonts and the seed stylesheet into `public/`, so the page references them
 * as static files and the CSS is served without a bundler pass (Turbopack downlevels
 * `light-dark()` for older browser targets, which breaks the dark switch).
 */
import { cpSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dest = path.join(root, 'public');

mkdirSync(dest, { recursive: true });
cpSync(path.join(root, 'node_modules/@public-ui/components/assets'), path.join(dest, 'assets'), { recursive: true });
cpSync(path.join(root, 'app/shared/showcase.css'), path.join(dest, 'showcase.css'));
console.log('Assets and seed stylesheet copied into public/.');
