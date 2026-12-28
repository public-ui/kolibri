declare module 'rgba-convert' {
	const rgba: {
		arr: (value: string) => number[];
		css: (value: string) => string;
		hex: (value: string) => string;
	};
	export = rgba;
}

interface ContrastColor {
	bgColor?: string;
	fgDarkColor?: string;
	fgLightColor?: string;
	customNamedColors?: {
		water: string;
	};
}

declare const contrastColor: {
	contrastColor: (contrastColor: ContrastColor) => string;
};
