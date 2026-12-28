import type { SimpleProp } from './helpers/factory';
import { createPropDefinition } from './helpers/factory';
import { normalizeBoolean } from './helpers/normalizers';

/**
 * Defines whether the content is rendered as markdown.
 *
 * The supported syntax covers the inline elements bold (`**bold**` or `__bold__`), italic
 * (`*italic*` or `_italic_`), strikethrough (`~~strikethrough~~`), inline code (`` `code` ``),
 * line breaks and links (`[text](https://example.com)`, rendered as a `kol-link` with the text
 * as plain-text label, only the `http` and `https` schemes).
 * A backslash before a syntax marker renders the marker as text. Character references resolve
 * numerically and for the common named ones (`amp`, `apos`, `gt`, `lt`, `nbsp`, `quot`); every
 * other reference stays visible text. Everything else — raw HTML, images, links with another
 * scheme and block syntax like headings or lists — stays visible text.
 */
export type AllowMarkdownPropType = boolean;

/**
 * Allow Markdown prop for rendering markdown content
 *
 * Description:
 * Specifies whether the label content should be interpreted and rendered as Markdown.
 * When enabled, the label will be parsed as Markdown and rendered as HTML.
 *
 * Usage:
 * - Default: false (label is rendered as plain text)
 * - When true: label content is parsed as Markdown
 * - Only affects text rendering, not interactive elements
 *
 * @see https://www.markdownguide.org/
 */
export type AllowMarkdownProp = SimpleProp<'allowMarkdown', AllowMarkdownPropType>;
export const allowMarkdownProp = createPropDefinition<AllowMarkdownProp>('allowMarkdown', false, normalizeBoolean);
