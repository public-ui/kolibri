export default defineNuxtConfig({
	app: {
		head: {
			link: [{ href: '/assets/fontawesome-free/css/all.min.css', rel: 'stylesheet' }],
		},
	},
	compatibilityDate: '2026-12-01',
	devtools: { enabled: false },
});
