import fs from 'fs';
import path from 'path';

import { MODIFIED_FILES } from './reuse';

export const DEPENDENCY_SECTIONS = ['dependencies', 'devDependencies', 'optionalDependencies', 'peerDependencies'] as const;

export type PackageJsonContent = Record<string, unknown> &
	Partial<Record<(typeof DEPENDENCY_SECTIONS)[number], Record<string, string>>> & { scripts?: Record<string, string> };

const UTF8_BOM = /^\uFEFF/;

const getPackageJsonPath = (): string => path.resolve(process.cwd(), 'package.json');

/**
 * @returns `undefined` without a `package.json`, `null` for a `package.json` that cannot be parsed.
 */
export function readProjectPackageJson(): PackageJsonContent | null | undefined {
	const packageJsonPath = getPackageJsonPath();
	if (!fs.existsSync(packageJsonPath)) {
		return undefined;
	}
	try {
		return JSON.parse(fs.readFileSync(packageJsonPath, 'utf8').replace(UTF8_BOM, '')) as PackageJsonContent;
	} catch {
		return null;
	}
}

/**
 * Keeps the indentation and the line endings of the existing file, so the diff only shows the changed keys.
 */
export function writeProjectPackageJson(packageJson: PackageJsonContent): void {
	const packageJsonPath = getPackageJsonPath();
	const content = fs.readFileSync(packageJsonPath, 'utf8');
	const bom = UTF8_BOM.test(content) ? '\uFEFF' : '';
	const indent = /^[ \t]+/m.exec(content)?.[0] ?? '\t';
	const newline = content.includes('\r\n') ? '\r\n' : '\n';
	const trailingNewline = /\r?\n$/.test(content) ? newline : '';
	fs.writeFileSync(packageJsonPath, bom + JSON.stringify(packageJson, null, indent).replace(/\n/g, newline) + trailingNewline);
	MODIFIED_FILES.add(packageJsonPath);
}

export function hasDependency(packageJson: PackageJsonContent | null | undefined, name: string): boolean {
	return DEPENDENCY_SECTIONS.some((section) => name in (packageJson?.[section] ?? {}));
}
