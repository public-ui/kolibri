import rgbaConvert from 'rgba-convert';
import { hex as hexLib } from 'wcag-contrast';
import { createContrastColorPair, kontrastVerhaeltnis, relativeLuminanz } from './contrast';
import { parseHexColor } from './hex-color';

/**
 * Abweichungs-Gate: die numerische WCAG-Implementierung (relativeLuminanz/kontrastVerhaeltnis und
 * der Kontrast-Ergebnis-Cache in createContrastColorPair) wird gegen die `wcag-contrast`-Bibliothek
 * getestet — je Farbpaar aus der Palette (Design-Tokens und Grenzfälle), je Ratio (AAA/AA/A) und
 * je Aufruf (kalter Cache und Cache-Treffer). Die Referenz ist die 1:1-Kopie der bisherigen
 * Implementierung (Hex-String-Pfad); driftet die eigene Implementierung ab, fängt dieses Gate das
 * ab, bevor ein Optimierungs-Patch die Kontrast-Werte verschiebt.
 */

const FARBE = [
	'#000000',
	'#ffffff',
	'#bec5c9',
	'#003366',
	'#00aa00',
	'#808080',
	'#ff0000',
	'#00ff00',
	'#0000ff',
	'#123456',
	'#abcdef',
	'#f4a460',
	'#7fff00',
	'#dda0dd',
	'#0066cc',
	'#c9302c',
	'#0f0',
	'#fff', // 3-stellige Hex-Formen
];
const RATIOS = [7, 4.5, 3];

type RGBA = [number, number, number, number];
type RGB = [number, number, number];

const hexVon = (rgbArr: number[]): string =>
	'#' +
	rgbArr
		.slice(0, 3)
		.map((v) => Math.round(v).toString(16).padStart(2, '0'))
		.join('');

const rgbVon = (hexStr: string): RGB => {
	const rgb = parseHexColor(hexStr) as unknown as RGB;
	return [rgb[0], rgb[1], rgb[2]];
};

describe('numeric contrast implementation matches wcag-contrast library', () => {
	it.each(FARBE)('relativeLuminanz matches relative-luminance formula for %s', (hexStr) => {
		const rgbArr = rgbVon(hexStr);
		// Die Referenz-Formel (wcag-contrast/relative-luminance): Kanal/255, Gamma-Verzweigung
		// bei 0.03928, Koeffizienten 0.2126/0.7152/0.0722 — inline nachgebildet, um das Gate
		// ohne einen zusätzlichen Import zu betreiben.
		const referenz = (rgb: RGB): number => {
			const kanalLuminanz = (kanal: number): number => {
				const c = kanal / 255;
				return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
			};
			return kanalLuminanz(rgb[0]) * 0.2126 + kanalLuminanz(rgb[1]) * 0.7152 + kanalLuminanz(rgb[2]) * 0.0722;
		};
		expect(relativeLuminanz(rgbArr)).toBe(referenz(rgbArr));
	});
});

describe('kontrastVerhaeltnis matches wcag-contrast.hex', () => {
	it.each(FARBE.flatMap((bg) => FARBE.map((fg) => [bg, fg] as const)))('contrast matches for %s vs %s', (bg, fg) => {
		const baseRgb = rgbVon(bg);
		const fgRgb = rgbVon(fg);
		const numeric = kontrastVerhaeltnis(baseRgb, fgRgb);
		const lib = hexLib(hexVon(baseRgb), hexVon(fgRgb));
		expect(numeric).toBe(lib);
	});
});

describe('createContrastColorPair (cached, numeric) matches the rc.2 hex loop', () => {
	// Die 1:1-Kopie der bisherigen Implementierung (rc.2, Hex-String-Pfad, ohne Ergebnis-Cache) —
	// nur der Kontrast-Aufruf läuft über die wcag-contrast-Bibliothek statt über die numerische
	// Funktion. Jede Abweichung der numeric-Fassung (inklusive des Cache) bricht diesen Vergleich.
	const getContrastYIQref = (r: number, g: number, b: number): number => {
		const yiq = (r * 299 + g * 587 + b * 114) / 1000;
		return yiq >= 128 ? -1 : 1;
	};
	const calcRef = (baseColor: RGB, contrastColor: RGB, ratio: number, dir = 1): { background: RGB; foreground: RGB; contrast: number } => {
		const color: RGB = [
			Math.max(Math.min(Math.round(contrastColor[0] + dir * Math.max(1, contrastColor[0] / 100)), 255), 0),
			Math.max(Math.min(Math.round(contrastColor[1] + dir * Math.max(1, contrastColor[1] / 100)), 255), 0),
			Math.max(Math.min(Math.round(contrastColor[2] + dir * Math.max(1, contrastColor[2] / 100)), 255), 0),
		];
		const contrast = hexLib(rgbaConvert.hex(`rgba(${baseColor.join(',')},1)`), rgbaConvert.hex(`rgba(${color.join(',')},1)`)) as number;
		const summe = color[0] + color[1] + color[2];
		if (summe === 0 || summe === 765 || contrast > ratio) {
			return { background: baseColor, foreground: color, contrast };
		}
		return calcRef(baseColor, color, ratio, dir);
	};
	const chooseRef = (baseColor: RGB, contrastColor: RGB, ratio: number): { foreground: RGB; contrast: number } => {
		const dir = getContrastYIQref(baseColor[0], baseColor[1], baseColor[2]);
		const suggested = calcRef(baseColor, contrastColor, ratio, dir);
		if (suggested.contrast >= ratio) {
			return suggested;
		}
		const opposite = calcRef(baseColor, contrastColor, ratio, -dir);
		return opposite.contrast > suggested.contrast ? opposite : suggested;
	};
	const referenz = (bgHex: string, fgHex: string, ratio: number): { background: string; foreground: string; contrast: number } => {
		const baseColor = parseHexColor(bgHex) as RGBA;
		const contrastColor = parseHexColor(fgHex) as RGBA;
		const colorContrast = chooseRef([baseColor[0], baseColor[1], baseColor[2]], [contrastColor[0], contrastColor[1], contrastColor[2]], ratio);
		return {
			background: rgbaConvert.hex(`rgba(${baseColor.join(',')})`),
			foreground: rgbaConvert.hex(`rgba(${[...colorContrast.foreground, 1].join(',')})`),
			contrast: colorContrast.contrast,
		};
	};

	it.each(FARBE.flatMap((bg) => FARBE.map((fg) => [bg, fg] as const)).flatMap(([bg, fg]) => RATIOS.map((ratio) => [bg, fg, ratio] as const)))(
		'color pair matches for %s vs %s (ratio %s)',
		(bg, fg, ratio) => {
			const ref = referenz(bg, fg, ratio);
			// Der erste Aufruf füllt den Cache, der zweite trifft ihn — beide müssen die Referenz treffen.
			const kalt = createContrastColorPair({ background: bg, foreground: fg }, ratio);
			const warm = createContrastColorPair({ background: bg, foreground: fg }, ratio);
			for (const ergebnis of [kalt, warm]) {
				// Der Vergleich über die RGB-Werte: die Hex-Notation variiert (rgbaConvert: 3-stellig kompakt,
				// hexVon: 6-stellig) — derselbe Wert, andere Notation.
				expect(hexVon(parseHexColor(ergebnis.background))).toBe(hexVon(parseHexColor(ref.background)));
				expect(hexVon(parseHexColor(ergebnis.foreground))).toBe(hexVon(parseHexColor(ref.foreground)));
				expect(ergebnis.contrast).toBeCloseTo(ref.contrast, 6);
			}
		},
	);

	// Der String-Fall: die Foreground wird ignoriert und auf den Hintergrund gesetzt —
	// das Original-Verhalten bleibt im numeric-Pfad erhalten.
	it.each(FARBE.flatMap((bg) => RATIOS.map((ratio) => [bg, ratio] as const)))('single color matches for %s (ratio %s)', (bg, ratio) => {
		const ref = referenz(bg, bg, ratio);
		const kalt = createContrastColorPair(bg, ratio);
		const warm = createContrastColorPair(bg, ratio);
		for (const ergebnis of [kalt, warm]) {
			expect(hexVon(parseHexColor(ergebnis.background))).toBe(hexVon(parseHexColor(ref.background)));
			expect(hexVon(parseHexColor(ergebnis.foreground))).toBe(hexVon(parseHexColor(ref.foreground)));
			expect(ergebnis.contrast).toBeCloseTo(ref.contrast, 6);
		}
	});
});
