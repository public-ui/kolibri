const fs = require('fs');
const path = require('path');

// The built dist files are published unminified — the bundlers of the consumers handle
// minification themselves. This script only applies the KoliBri branding replacement.
function replaceInFiles(dir) {
	const dirItems = fs.readdirSync(dir);
	for (const dirItem of dirItems) {
		const dirItemPath = path.resolve(dir, dirItem);
		const stats = fs.lstatSync(dirItemPath);
		if (stats.isFile()) {
			let code = fs.readFileSync(dirItemPath, { encoding: 'utf-8' });
			code = code.replace(/Stencil/g, 'KoliBri');
			fs.writeFileSync(dirItemPath, code, { encoding: 'utf-8' });
		} else if (stats.isDirectory()) {
			replaceInFiles(dirItemPath);
		}
	}
}

replaceInFiles(path.resolve(__dirname, '../dist'));
