import type { ComponentPropsOptional, ComponentPropsRequired } from '../generic-types';
import type { SimpleProp } from './helpers/factory';
import { createPropDefinition } from './helpers/factory';
import type { IconsPropType } from './icons/icons';
import type { PropInline } from './inline';
import type { PropPopoverAlign } from './popover-align';
import type { OptionalButtonProps, RequiredButtonProps } from './smart-button';

export type RequiredPopoverButtonProps = RequiredButtonProps;
export type OptionalPopoverButtonProps = OptionalButtonProps & PropPopoverAlign & PropInline;

export type PopoverButtonProps = ComponentPropsRequired<RequiredPopoverButtonProps> & ComponentPropsOptional<OptionalPopoverButtonProps>;

/* types */
/**
 * Props of the popover button that a form field renders next to its label.
 */
export type FormFieldLabelInfoPopoverProps = Omit<PopoverButtonProps, '_icons' | '_hideLabel' | '_inline'> & {
	_content: string;
	_icons: IconsPropType;
	/**
	 * Renders the content as the Markdown subset documented on `AllowMarkdownPropType` (bold,
	 * italic, strikethrough, inline code, line breaks, links to http(s) URLs). Default is plain
	 * text.
	 * @deprecated Plain text is backward-compatible with markdown and markdown semantics render as HTML directly, so the property is removed in v5 and the content always renders as markdown.
	 */
	_allowMarkdown?: boolean;
};

/**
 * Info popover prop for form fields
 *
 * Description:
 * The props of a popover button that the field renders next to its label, for additional
 * information on the field. The object is passed on to the popover button as it is.
 */
export type InfoPopoverProp = SimpleProp<'infoPopover', FormFieldLabelInfoPopoverProps>;

function normalizeInfoPopover(value: unknown): FormFieldLabelInfoPopoverProps | never {
	if (typeof value === 'object' && value !== null) {
		const { _allowMarkdown } = value as FormFieldLabelInfoPopoverProps;
		if (_allowMarkdown !== undefined && typeof _allowMarkdown !== 'boolean') {
			throw new Error(`Invalid allow markdown: ${typeof _allowMarkdown}`);
		}
		return value as FormFieldLabelInfoPopoverProps;
	}
	throw new Error(`Invalid info popover: ${typeof value}`);
}

// The default is `undefined`: without an info popover the label renders no popover button.
export const infoPopoverProp = createPropDefinition<InfoPopoverProp>('infoPopover', undefined, normalizeInfoPopover);
