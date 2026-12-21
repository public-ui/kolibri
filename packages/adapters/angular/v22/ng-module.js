const fs = require('fs');

const componentFileContents = fs.readFileSync('./src/components.ts', 'utf-8');

/*
 * Angular 22 type-checks the generated proxy templates, but the output target (frozen at 0.9.0)
 * declares neither the schema for its internal `stencil-ng-proxy` element nor the imports for the
 * directives its template uses (`ngIf`, `ngTemplateOutlet`, `replaceTag`). All three are injected
 * into every generated component before the compiler runs; the needed symbols are already imported
 * at the top of the generated file.
 */
const schemaMarker = '  schemas: [CUSTOM_ELEMENTS_SCHEMA],';
const patchedContents = componentFileContents.includes(schemaMarker)
	? componentFileContents
	: componentFileContents.replaceAll('  providers: [', `${schemaMarker}\n  imports: [CommonModule, ReplaceTagDirective],\n  providers: [`);
fs.writeFileSync('./src/components.ts', patchedContents, 'utf-8');

const componentList = [...patchedContents.matchAll(/export class ([^ ]+)/g)].map((group) => group[1]);
const componentListStr = componentList.join(', ');

fs.writeFileSync(
	'./src/index.ts',
	`
/* AutoGen NgModule */

export { ${componentListStr} } from './components';
export { ReplaceTagDirective } from './angular-component-lib/ReplaceTagDirective';
export { setTagNameTransformer } from './angular-component-lib/tagNameTransformer';
`,
	'utf-8',
);
