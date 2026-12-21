import { h, type FunctionalComponent as FC } from '@stencil/core';
import type { JSXBase } from '@stencil/core/internal';

import { translate } from '../../../i18n';
import type { LabelLangSegmentsPropType } from '../../../schema';
import { buildBadgeTextString } from '../../../schema';
import clsx from '../../../utils/clsx';
import { createRelatedUniqueId } from '../../../utils/dev.utils';
import { md } from '../../../utils/markdown';
import type { PopoverButtonFCProps } from '../popover-button/component';
import { PopoverButtonFC } from '../popover-button/component';
import { SpanFC } from '../span/component';

/** The info popover of a form field label: the resolved popover button and the popover text. */
export type FormFieldInfoPopover = {
	popoverButton: PopoverButtonFCProps;
	content: string;
	/** Renders `content` as the Markdown subset documented on `AllowMarkdownPropType`. */
	allowMarkdown?: boolean;
};

export type FormFieldLabelFCProps = JSXBase.HTMLAttributes<Omit<HTMLLabelElement | HTMLLegendElement, 'id' | 'hidden' | 'htmlFor'>> & {
	/** `legend` labels the fieldset of a radio group. */
	component?: 'label' | 'legend';
	id: string;
	/** Renders `label` as the Markdown subset documented on `AllowMarkdownPropType`. */
	allowMarkdown?: boolean;
	label?: LabelLangSegmentsPropType;
	accessKey?: string;
	shortKey?: string;
	hasExpertSlot?: boolean;
	hideLabel?: boolean;
	/** Block of the surrounding field, `kol-form-field` or `kol-field-control`. */
	baseClassName?: string;
	/** Leaves the ID off the label, because the label tooltip of the control carries it. */
	omitId?: boolean;
	showBadge?: boolean;
	readOnly?: boolean;
	infoPopover?: FormFieldInfoPopover;
};

/**
 * Label of a form field with the access key badge, the read-only marker and the info popover. With
 * `hideLabel` the label stays in the DOM, hidden, and the field shows it as a tooltip instead.
 */
export const FormFieldLabelFC: FC<FormFieldLabelFCProps> = ({
	component: Component = 'label',
	id,
	allowMarkdown,
	baseClassName = 'kol-form-field',
	class: classNames,
	accessKey,
	shortKey,
	label,
	hideLabel,
	hasExpertSlot,
	omitId,
	showBadge = true,
	readOnly,
	infoPopover,
	...other
}) => {
	const useTooltipInsteadOfLabel = !hasExpertSlot && hideLabel;
	const badgeText = showBadge === false ? undefined : buildBadgeTextString(accessKey, shortKey);

	return (
		<Component
			{...other}
			class={clsx(`${baseClassName}__label`, classNames)}
			id={!useTooltipInsteadOfLabel && !omitId ? createRelatedUniqueId(id, 'label') : undefined}
			hidden={useTooltipInsteadOfLabel}
			htmlFor={Component === 'legend' ? undefined : id}
		>
			<SpanFC class={`${baseClassName}__label-text`} allowMarkdown={allowMarkdown} label={hasExpertSlot ? '' : (label ?? '')} badgeText={badgeText}>
				<slot name="expert"></slot>
			</SpanFC>
			{!hasExpertSlot && readOnly && (
				<span class={`${baseClassName}__label__read-only`} aria-hidden="true">
					({translate('kol-readonly')})
				</span>
			)}
			{!hasExpertSlot && infoPopover && (
				/* The span is the flex item of the label: it holds the inline-block popover button in a
				   line box, which sets the height of the label row. */
				<span>
					<PopoverButtonFC {...infoPopover.popoverButton}>
						<div class="kol-popover-button__popover--styled">
							{infoPopover.allowMarkdown ? <span class="kol-popover-button__content--markdown" innerHTML={md(infoPopover.content)} /> : infoPopover.content}
						</div>
					</PopoverButtonFC>
				</span>
			)}
		</Component>
	);
};
