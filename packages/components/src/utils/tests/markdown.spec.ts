import { describe, expect, it } from '@jest/globals';

import { md } from '../markdown';

describe('the inline markdown rendering of a label', () => {
	it('renders plain text unchanged', () => {
		expect(md('A plain label')).toBe('A plain label');
	});

	it('renders an empty label as an empty string', () => {
		expect(md('')).toBe('');
	});

	it('renders bold with asterisks and with underscores', () => {
		expect(md('**Bold**')).toBe('<strong>Bold</strong>');
		expect(md('__Bold__')).toBe('<strong>Bold</strong>');
		expect(md('**Te**xt')).toBe('<strong>Te</strong>xt');
	});

	it('renders italic with asterisks and with underscores', () => {
		expect(md('*Italic*')).toBe('<em>Italic</em>');
		expect(md('_Italic_')).toBe('<em>Italic</em>');
	});

	it('renders strikethrough', () => {
		expect(md('~~Struck~~')).toBe('<s>Struck</s>');
	});

	it('renders inline code', () => {
		expect(md('`y = mx + n`')).toBe('<code>y = mx + n</code>');
	});

	it('renders a line break for a single newline and for consecutive newlines', () => {
		expect(md('line one\nline two')).toBe('line one<br>\nline two');
		expect(md('line one\n\nline two')).toBe('line one<br>\n<br>\nline two');
	});

	it('normalizes carriage returns before rendering the line breaks', () => {
		expect(md('line one\r\nline two')).toBe('line one<br>\nline two');
	});

	it('renders every documented syntax in one label', () => {
		expect(md('**Bold** and _italic_ Markdown label')).toBe('<strong>Bold</strong> and <em>italic</em> Markdown label');
		expect(md('This is ~~strikethrough~~ text')).toBe('This is <s>strikethrough</s> text');
		expect(md('Source code like `y = mx + n` is possible')).toBe('Source code like <code>y = mx + n</code> is possible');
		expect(md('First line\nsecond line')).toBe('First line<br>\nsecond line');
		expect(md('Details on [our website](https://public-ui.github.io)')).toBe(
			'Details on <kol-link _href="https://public-ui.github.io" _label="our website"></kol-link>',
		);
	});

	it('combines the inline elements with each other', () => {
		expect(md('~~**struck bold**~~')).toBe('<s><strong>struck bold</strong></s>');
		expect(md('***Bold italic***')).toBe('<em><strong>Bold italic</strong></em>');
		expect(md('___Bold italic___')).toBe('<em><strong>Bold italic</strong></em>');
		expect(md('**bold and *italic* text**')).toBe('<strong>bold and <em>italic</em> text</strong>');
	});

	it('renders bold and italic next to punctuation', () => {
		expect(md('(_Italic_)')).toBe('(<em>Italic</em>)');
		expect(md('"**Bold**"')).toBe('&quot;<strong>Bold</strong>&quot;');
	});

	it('keeps emphasis inside a word literal for underscores and renders it for asterisks', () => {
		expect(md('some_file_name')).toBe('some_file_name');
		expect(md('foo__bar__baz')).toBe('foo__bar__baz');
		expect(md('Müller_Weg')).toBe('Müller_Weg');
		expect(md('foo*bar*baz')).toBe('foo<em>bar</em>baz');
	});

	it('keeps labels without a paired marker literal', () => {
		expect(md('*Italic')).toBe('*Italic');
		expect(md('**Bold')).toBe('**Bold');
		expect(md('~~Struck')).toBe('~~Struck');
		expect(md('`Code')).toBe('`Code');
		expect(md('``')).toBe('``');
	});

	it('keeps bold and italic with inner spaces literal', () => {
		expect(md('** Bold **')).toBe('** Bold **');
		expect(md('* Italic *')).toBe('* Italic *');
	});

	it('closes a run of underscores like CommonMark at the last possible delimiter', () => {
		expect(md('__a__b__')).toBe('<strong>a__b</strong>');
	});

	it('keeps inline code unformatted and protects its content from the other syntax', () => {
		expect(md('`**not bold**`')).toBe('<code>**not bold**</code>');
		expect(md('`a * b`')).toBe('<code>a * b</code>');
	});

	it('keeps block syntax literal', () => {
		expect(md('# Heading')).toBe('# Heading');
		expect(md('- item')).toBe('- item');
		expect(md('> quote')).toBe('&gt; quote');
	});

	it('renders a link to an http and to an https URL', () => {
		expect(md('[Link](https://example.com)')).toBe('<kol-link _href="https://example.com" _label="Link"></kol-link>');
		expect(md('[Link](http://example.com)')).toBe('<kol-link _href="http://example.com" _label="Link"></kol-link>');
	});

	it('renders a link and keeps the label plain text without the inline tags', () => {
		expect(md('[**Bold** link](https://example.com)')).toBe('<kol-link _href="https://example.com" _label="Bold link"></kol-link>');
		expect(md('[Line one\nLine two](https://example.com)')).toBe('<kol-link _href="https://example.com" _label="Line one Line two"></kol-link>');
	});

	it('keeps a link with an empty text literal', () => {
		expect(md('[](https://example.com)')).toBe('[](https://example.com)');
	});

	it('keeps links with another scheme and images literal', () => {
		expect(md('[Link](javascript:alert(1))')).toBe('[Link](javascript:alert(1))');
		expect(md('[Link](data:text/html,hello)')).toBe('[Link](data:text/html,hello)');
		expect(md('[Link](/relative/path)')).toBe('[Link](/relative/path)');
		expect(md('![Alt](image.png)')).toBe('![Alt](image.png)');
		expect(md('<https://example.com>')).toBe('&lt;https://example.com&gt;');
	});

	it('keeps link syntax literal inside inline code', () => {
		expect(md('`[Link](https://example.com)`')).toBe('<code>[Link](https://example.com)</code>');
	});

	it('renders a backslash before a syntax marker as text', () => {
		expect(md('\\*not italic\\*')).toBe('*not italic*');
		expect(md('\\`not code\\`')).toBe('`not code`');
		expect(md('C:\\\\path')).toBe('C:\\path');
	});

	it('replaces the null character with the replacement character', () => {
		expect(md(`a${String.fromCharCode(0)}b`)).toBe(`a${String.fromCharCode(65533)}b`);
	});

	it('resolves numeric and the most common named character references and keeps every other reference as text', () => {
		expect(md('&#65;&#x42;')).toBe('AB');
		expect(md('A &amp; B')).toBe('A &amp; B');
		expect(md('A &lt; B')).toBe('A &lt; B');
		expect(md('&nbsp;')).toBe(String.fromCharCode(160));
		expect(md('&uuml;')).toBe('&amp;uuml;');
		expect(md('AT & T')).toBe('AT &amp; T');
	});

	it('escapes raw HTML so it stays visible text', () => {
		expect(md('<script>alert(1)</script>')).toBe('&lt;script&gt;alert(1)&lt;/script&gt;');
		expect(md('<img src=x onerror=alert(1)>')).toBe('&lt;img src=x onerror=alert(1)&gt;');
		expect(md('3 < 5 & 12 > 2')).toBe('3 &lt; 5 &amp; 12 &gt; 2');
		expect(md('"quoted"')).toBe('&quot;quoted&quot;');
	});

	it('escapes raw HTML inside the formatted text', () => {
		expect(md('**<b>bold</b>**')).toBe('<strong>&lt;b&gt;bold&lt;/b&gt;</strong>');
	});

	it('keeps a link with a script URL literal text without rendering an anchor', () => {
		const html = md('[Link](javascript:alert(1))');

		expect(html).toBe('[Link](javascript:alert(1))');
		expect(html.includes('<a')).toBe(false);
	});
});
