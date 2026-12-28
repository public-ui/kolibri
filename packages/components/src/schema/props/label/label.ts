import type { SimpleProp } from '../helpers/factory';
import { createPropDefinition } from '../helpers/factory';
import { labelHints } from '../helpers/label-hints';
import { normalizeString } from '../helpers/normalizers';
import { isValidLabel } from '../helpers/validators';

/**
 * Defines segments of a label with language attributes
 */
export type LabelSegment = {
	text: string;
	lang?: string;
};

/**
 * Defines the visible or semantic label of the component (e.g. aria-label, label, headline, caption, summary, etc.).
 */
export type LabelPropType = string;

/**
 * Defines the visible or semantic label with segments in different languages (so screenreader know how to pronounce every segment) of the component (e.g. aria-label, label, headline, caption, summary, etc.).
 */
export type LabelLangSegmentsPropType = LabelPropType | LabelSegment[];

/**
 * Defines the visible or semantic label of the component (e.g. aria-label, label, headline, caption, summary, etc.).
 * Segments in different languages let screen readers pronounce every language run. Set to `''` to enable the expert slot.
 */
export type LabelWithExpertSlotPropType = LabelLangSegmentsPropType | '';

/**
 * Defines the semantic label of an icon. Set to `''` to mark the icon as decorative: it is then hidden from assistive technology.
 */
export type LabelDecorativePropType = LabelPropType | '';

/**
 * The label property is used to label different elements:
 * - abbr -> title text
 * - button -> label text
 * - heading -> headline text
 * - input, select and textarea -> label text
 * - summary -> summary text
 * - quote, table -> caption text
 * - version -> version text
 * - etc.
 *
 * The label is often a mandatory attribute. If the value of the label is the empty
 * string, the expert-slot will be used. Otherwise, the value of the label must be a
 * valid label string or a list of label segments and the expert-slot will be ignored.
 */
export type PropLabel = {
	label: LabelPropType;
};
export type PropLabelLangSegments = {
	label: LabelLangSegmentsPropType;
};
export type PropLabelWithExpertSlot = {
	label: LabelWithExpertSlotPropType;
};

/**
 * Label prop for accessible names of components that do not render their label and therefore do
 * not support language segments
 *
 * Description:
 * The label provides the accessible name for a component. It is announced by screen readers
 * and is essential for users who rely on assistive technology to understand the purpose of
 * interactive elements.
 *
 * Usage (according to WCAG 2.1 and WAI-ARIA):
 * - Every interactive element must have a perceivable label (WCAG 4.1.2 Name, Role, Value)
 * - Labels must be descriptive and concise (WCAG 2.4.6 Headings and Labels)
 * - Labels must be programmatically associated with their controls (WCAG 1.3.1 Info and Relationships)
 * - Minimum 2 characters for meaningful labels; an explicitly passed empty string is invalid
 *   (the empty string is reserved for the label with expert slot)
 * - Labels longer than 80 characters are accepted, but give a UI/UX hint to keep them concise
 * - `undefined` is the "not set" state, when the accessible name is provided differently
 *
 * @see https://www.w3.org/WAI/WCAG21/Understanding/name-role-value.html
 * @see https://www.w3.org/WAI/WCAG21/Understanding/headings-and-labels.html
 * @see https://www.w3.org/WAI/WCAG21/Understanding/info-and-relationships.html
 * @see https://www.w3.org/TR/accname-1.2/
 */
export type LabelProp = SimpleProp<'label', LabelPropType>;
export const labelProp = createPropDefinition<LabelProp>('label', undefined, normalizeString, isValidLabel, {
	hints: labelHints,
});
