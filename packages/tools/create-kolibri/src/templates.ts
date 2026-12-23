export type TemplateMeta = {
	description: string;
	name: string;
	title: string;
};

/**
 * Every template is a complete, self-contained showcase app. The registry is the single
 * source for the interactive prompt and the `--template` flag; names are case-sensitive.
 */
export const templates: TemplateMeta[] = [
	{
		description: 'Angular 22 with standalone components and reactive forms',
		name: 'angular',
		title: 'Angular',
	},
	{
		description: 'Astro 7 with client scripts, properties and DOM events',
		name: 'astro',
		title: 'Astro',
	},
	{
		description: 'Plain HTML and JavaScript, no framework and no bundler',
		name: 'html',
		title: 'HTML',
	},
	{
		description: 'Next.js App Router with client rendering and React Hook Form',
		name: 'nextjs',
		title: 'Next.js',
	},
	{
		description: 'Nuxt 4 with client plugin and v-model binding',
		name: 'nuxt',
		title: 'Nuxt',
	},
	{
		description: 'React 19 with Vite and React Hook Form',
		name: 'react',
		title: 'React',
	},
	{
		description: 'React Router 8 framework mode with server rendering',
		name: 'react-router',
		title: 'React Router',
	},
	{
		description: 'Vue 3 with Vite and v-model binding',
		name: 'vue',
		title: 'Vue',
	},
];

export const getTemplate = (name: string): TemplateMeta | undefined => templates.find((template) => template.name === name);

export const templateNames = (): string[] => templates.map((template) => template.name);
