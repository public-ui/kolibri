const REPOSITORY_DOCS = 'https://github.com/public-ui/kolibri/blob/develop/docs';

export const ICON_FONTS_URL = `${REPOSITORY_DOCS}/HOWTO_ICON_FONTS.md`;

export const getBreakingChangesUrl = (major: number): string => `${REPOSITORY_DOCS}/BREAKING_CHANGES.v${major}.md`;

export const getComponentUrl = (tag: string): string => `https://public-ui.github.io/docs/components/${tag.replace(/^kol-/, '')}`;
