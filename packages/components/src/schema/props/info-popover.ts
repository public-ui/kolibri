import type { PopoverButtonProps } from '../components';
import type { IconsPropType } from './icons';
import type { LabelLangSegmentsPropType } from './label';

/* types */
/**
 * Props of the popover button that a form field renders next to its label.
 */
export type FormFieldLabelInfoPopoverProps = Omit<PopoverButtonProps, '_hideLabel' | '_icons' | '_inline' | '_label'> & {
	_content: string;
	_icons: IconsPropType;
	/**
	 * Renders the content as the Markdown subset documented on `AllowMarkdownPropType` (bold,
	 * italic, strikethrough, inline code, line breaks, links to http(s) URLs). Default is plain
	 * text.
	 */
	_allowMarkdown?: boolean;
	/** The embedded popover button renders no expert slot, so an empty label is not accepted. */
	_label: LabelLangSegmentsPropType;
};
