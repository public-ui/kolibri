type RGBA = [number, number, number, number];

const HEX_COLOR = /^#((\d|[a-f]){8}|(\d|[a-f]){6}|(\d|[a-f]){3,4})$/i;

/**
 * Reads a hex color with 3, 4, 6 or 8 digits as `[red, green, blue, alpha]`, with alpha from 0 to 1.
 * Returns an empty array for any other value. KoliBri accepts colors only as hex, so this replaces a
 * general CSS color parser, which brought a table of all named colors into the bundle.
 */
export const parseHexColor = (color: string): RGBA | [] => {
	if (!HEX_COLOR.test(color)) {
		return [];
	}
	let digits = color.slice(1);
	if (digits.length <= 4) {
		digits = [...digits].map((digit) => digit + digit).join('');
	}
	const channel = (index: number): number => parseInt(digits.slice(index, index + 2), 16);
	return [channel(0), channel(2), channel(4), digits.length === 8 ? channel(6) / 255 : 1];
};
