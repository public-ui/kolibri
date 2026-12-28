import { describe, expect, it } from '@jest/globals';

import { parseHexColor } from './hex-color';

describe('parseHexColor', () => {
	it.each<[string, number[]]>([
		['#fff', [255, 255, 255, 1]],
		['#F00', [255, 0, 0, 1]],
		['#0f08', [0, 255, 0, 0x88 / 255]],
		['#003c78', [0, 60, 120, 1]],
		['#11223344', [17, 34, 51, 0x44 / 255]],
	])('reads %s', (value, expected) => {
		expect(parseHexColor(value)).toEqual(expected);
	});

	it.each(['red', 'rgb(1, 2, 3)', '#12', '#gggggg', '', '003c78'])('returns no channels for %j', (value) => {
		expect(parseHexColor(value)).toEqual([]);
	});
});
