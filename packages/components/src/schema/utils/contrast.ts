import type { RGB } from 'color-convert';
import rgbaConvert from 'rgba-convert';

import { parseHexColor } from './hex-color';

type RGBA = [number, number, number, number];

// const calcColor = (color: RGBA, diff: number): RGBA => [
//   Math.max(Math.min(Math.round(color[0] + (color[0] / 100 + 1) * diff), 255), 0),
//   Math.max(Math.min(Math.round(color[1] + (color[1] / 100 + 1) * diff), 255), 0),
//   Math.max(Math.min(Math.round(color[2] + (color[2] / 100 + 1) * diff), 255), 0),
//   color[3],
// ];

// const relativeLuminanceFormel = (c: number): number => {
//   if (c <= 0.03928) {
//     return c / 12.92;
//   } else {
//     return ((c + 0.055) / 1.055) ** 2.4;
//   }
// };
// // https://www.w3.org/TR/WCAG20/#contrast-ratiodef
// const relativeLuminance = (r: number, g: number, b: number): number => {
//   return (
//     0.2126 * relativeLuminanceFormel(r) + 0.7152 * relativeLuminanceFormel(g) + 0.0722 * relativeLuminanceFormel(b)
//   );
// };

// https://css-tricks.com/snippets/javascript/random-hex-color/
// const randomColor = () => Math.floor(Math.random() * 16777215).toString(16);

// https://24ways.org/2010/calculating-color-contrast/
export const getContrastYIQ = (r: number, g: number, b: number): number => {
	const yiq = (r * 299 + g * 587 + b * 114) / 1000;
	return yiq >= 128 ? -1 : 1;
};

type ColorPair<T> = {
	background: T;
	foreground: T;
};

export type ColorContrast<T> = ColorPair<T> & {
	contrast: number;
};

/**
 * WCAG-2.x relative luminance, numerisch — identische Formel wie in `wcag-contrast`/`relative-luminance`
 * (Kanal/255, Gamma-Verzweigung bei 0.03928, Koeffizienten 0.2126/0.7152/0.0722), aber ohne den
 * Hex-String-Umweg: die Rekursion ruft die Kontrastrechnung je Iteration, und der String-Roundtrip
 * (rgba-Formatierung + Hex-Parsing) dominiert die Laufzeit der Schleife.
 */
export const relativeLuminanz = (rgb: RGB): number => {
	const kanalLuminanz = (kanal: number): number => {
		const c = kanal / 255;
		return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
	};
	return kanalLuminanz(rgb[0]) * 0.2126 + kanalLuminanz(rgb[1]) * 0.7152 + kanalLuminanz(rgb[2]) * 0.0722;
};

/** WCAG-Kontrastverhältnis zweier RGB-Tripel, numerisch — identisch zu `wcag-contrast.luminance`. */
export const kontrastVerhaeltnis = (a: RGB, b: RGB): number => {
	const l1 = Math.max(relativeLuminanz(a), relativeLuminanz(b));
	const l2 = Math.min(relativeLuminanz(a), relativeLuminanz(b));
	return (l1 + 0.05) / (l2 + 0.05);
};

export const calcColorContrast = (baseColor: RGB, contrastColor: RGB, ratio: number, dir = 1): ColorContrast<RGB> => {
	const color: RGB = [
		Math.max(Math.min(Math.round(contrastColor[0] + dir * Math.max(1, contrastColor[0] / 100)), 255), 0),
		Math.max(Math.min(Math.round(contrastColor[1] + dir * Math.max(1, contrastColor[1] / 100)), 255), 0),
		Math.max(Math.min(Math.round(contrastColor[2] + dir * Math.max(1, contrastColor[2] / 100)), 255), 0),
	];
	const contrast = kontrastVerhaeltnis(baseColor, color);
	const summe = color[0] + color[1] + color[2];
	if (summe === 0 || summe === 765 || contrast > ratio) {
		return {
			background: baseColor,
			foreground: color,
			contrast,
		};
	} else {
		return calcColorContrast(baseColor, color, ratio, dir);
	}
};

export const getColorContrast = (baseColor: RGB, contrastColor: RGB, ratio: number, dir = 1): ColorContrast<RGB> =>
	calcColorContrast(baseColor, contrastColor, ratio, dir);

/**
 * Adjusts the foreground in the direction the YIQ brightness of the background suggests. YIQ is only
 * an estimate of the WCAG contrast ratio: for medium bright backgrounds such as `#00aa00` it suggests
 * a light foreground, although even white stays below the ratio there. If the suggested direction does
 * not reach the ratio, the opposite direction is tried and the foreground with the higher WCAG contrast
 * ratio wins, which is black or white at the latest.
 */
const chooseColorContrast = (baseColor: RGB, contrastColor: RGB, ratio: number): ColorContrast<RGB> => {
	const dir = getContrastYIQ(baseColor[0], baseColor[1], baseColor[2]);
	const suggested = calcColorContrast(baseColor, contrastColor, ratio, dir);
	if (suggested.contrast >= ratio) {
		return suggested;
	}
	const opposite = calcColorContrast(baseColor, contrastColor, ratio, -dir);
	return opposite.contrast > suggested.contrast ? opposite : suggested;
};

/**
 * The contrast resolution is deterministic per input color pair and ratio, but the loop can iterate
 * many times per call (WCAG `hex()` per step until the ratio holds or black/white is reached).
 * Colors come from finite design tokens, so caching per input key removes the repeated walk without
 * changing any output; the returned record is consumed read-only (hex strings).
 */
const contrastColorPairCache = new Map<string, ColorContrast<string>>();

export const createContrastColorPair = (color: string | ColorPair<string>, contrastRatio = 7): ColorContrast<string> => {
	const hintergrund = typeof color === 'string' ? color : typeof color === 'object' && color !== null ? color.background : '';
	const vorgrund = typeof color === 'object' && color !== null && typeof color.foreground === 'string' ? color.foreground : '';
	const schluessel = `${hintergrund}|${vorgrund}|${contrastRatio}`;
	const treffer = contrastColorPairCache.get(schluessel);
	if (treffer !== undefined) {
		return treffer;
	}
	let baseColor: RGBA = [0, 0, 0, 1];
	let contrastColor: RGBA = [255, 255, 255, 1];
	if (typeof color === 'string') {
		baseColor = parseHexColor(color) as RGBA;
		contrastColor = baseColor;
	} else if (typeof color === 'object' && color !== null && typeof color.background === 'string' && typeof color.foreground === 'string') {
		baseColor = parseHexColor(color.background) as RGBA;
		if (typeof color.foreground === 'string') {
			contrastColor = parseHexColor(color.foreground) as RGBA;
		} else {
			contrastColor = baseColor;
		}
	}
	const colorContrast = chooseColorContrast([baseColor[0], baseColor[1], baseColor[2]], [contrastColor[0], contrastColor[1], contrastColor[2]], contrastRatio);
	contrastColor = [...colorContrast.foreground, 1];

	const ergebnis = {
		background: rgbaConvert.hex(`rgba(${baseColor.join(',')})`),
		foreground: rgbaConvert.hex(`rgba(${contrastColor.join(',')})`),
		contrast: colorContrast.contrast,
	};
	contrastColorPairCache.set(schluessel, ergebnis);
	return ergebnis;
};
