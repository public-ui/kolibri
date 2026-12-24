export default defineNuxtConfig({
	app: {
		head: {
			htmlAttrs: { lang: 'en' },
			title: 'KoliBri Showcase | Nuxt',
		},
		link: [{ href: '/assets/kolicons/style.css', rel: 'stylesheet' }],
	},
	compatibilityDate: '2026-12-01',
	devtools: { enabled: false },
});
