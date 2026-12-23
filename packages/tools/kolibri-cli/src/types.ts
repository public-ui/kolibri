export const FILE_EXTENSIONS = ['cjs', 'css', 'cts', 'html', 'js', 'json', 'jsx', 'mjs', 'mts', 'sass', 'scss', 'ts', 'tsx', 'vue', 'xhtml'] as const;
export type FileExtension = (typeof FILE_EXTENSIONS)[number];

export const COMPONENT_FILE_EXTENSIONS: FileExtension[] = ['js', 'jsx', 'tsx', 'vue'];
export const CUSTOM_ELEMENT_FILE_EXTENSIONS: FileExtension[] = ['html', 'js', 'jsx', 'tsx', 'vue', 'xhtml'];
export const MARKUP_EXTENSIONS: FileExtension[] = COMPONENT_FILE_EXTENSIONS.concat(CUSTOM_ELEMENT_FILE_EXTENSIONS);
export const SCSS_FILE_EXTENSIONS: FileExtension[] = ['css', 'sass', 'scss'];

export const WEB_TAG_REGEX = /<kol-[a-z-]+/i;
export const REACT_TAG_REGEX = /<Kol[A-Z][A-Za-z]*/;

export type PackageJson = {
	name: string;
	version: string;
	scripts?: { [key: string]: string };
	dependencies?: { [key: string]: string };
	devDependencies?: { [key: string]: string };
	peerDependencies?: { [key: string]: string };
};

type Tasks = {
	[identifier: string]: boolean;
};

export type Migrate = {
	tasks: Tasks;
};

export type Configuration = {
	migrate?: Migrate;
};
