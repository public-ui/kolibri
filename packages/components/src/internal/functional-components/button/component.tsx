import type { FunctionalComponent as FC } from '@stencil/core';
import { h } from '@stencil/core';

import { classNameFromVariant, trimLabel } from '../../../schema';
import { bem } from '../../../schema/bem-registry';
import clsx from '../../../utils/clsx';
import { disabledInteractiveAttributes } from '../../../utils/disabled-behavior';
import { blockInactive } from '../../../utils/element-interaction';
import { AriaDescriptionSpanFC } from '../aria-description-span/component';
import { BemRootNodeFC } from '../bem-root-node/component';
import type { FunctionalComponentProps } from '../generic-types';
import { resolveFcProps } from '../props-from-config';
import { SpanFC } from '../span/component';
import { TooltipFC } from '../tooltip/component';
import { buttonPropsConfig, type ButtonApi } from './api';

const buttonBem = bem.forBlock('kol-button');
const BEM_CLASS_BUTTON__INTERACTIVE_ELEMENT = buttonBem('interactive-element');
const BEM_CLASS_BUTTON__TEXT = buttonBem('text');
const BEM_CLASS_BUTTON__TOOLTIP = buttonBem('tooltip');

/**
 * Renders the button, its floating tooltip and its visually-hidden description inside a single
 * BEM root, the same shape `LinkFC` uses.
 *
 * The tooltip and the description span cannot live inside the `<button>` — a nested tooltip would
 * become part of the accessible name, and the description is referenced by `aria-describedby`
 * from outside. They are therefore siblings of the `<button>` within the `BemRootNodeFC` wrapper.
 */
export const ButtonFC: FC<FunctionalComponentProps<ButtonApi>> = (props) => {
	const {
		accessKey,
		ariaControls,
		ariaDescription,
		ariaDescriptionId,
		ariaExpanded,
		ariaHasPopup,
		ariaSelected,
		class: hostClass,
		customClass,
		disabled,
		disabledBehavior,
		handleBlur,
		handleClick,
		handleFocus,
		handleMouseDown,
		hideLabel,
		icons,
		id,
		inline,
		label,
		name,
		refButton,
		refTooltip,
		role,
		shortKey,
		tabIndex,
		type,
		variant,
		/* Not rendered as attributes: `tooltipAlign` is consumed by the tooltip behavior of the
		   web component; why `on` stays out of `rest` is the comment on the `void` calls below. */
		on,
		tooltipAlign,
		...rest
	} = resolveFcProps(buttonPropsConfig, props);

	// Marking both as intentionally read keeps them out of the forwarded rest attributes without
	// tripping `no-unused-vars`.
	void on;
	void tooltipAlign;

	const badgeText = accessKey || shortKey;
	const hasLabelText = trimLabel(label).length > 0;
	const hasAriaDescription = ariaDescription.trim().length > 0;
	/* The native model hands the disabled state to the browser: the attribute removes the element
	   from interaction and the tab order, so the activation guards are not wired at all. */
	const focusableDisabled = disabled === true && disabledBehavior === 'focusable';

	return (
		<BemRootNodeFC
			block="kol-button"
			class={clsx(
				// Forwarded 1:1 from the FC tag, so a component embedding a button inside its own
				// boundary can mark it — e.g. the badge's `kol-badge__smart-button`.
				hostClass,
				{
					[classNameFromVariant(variant, 'button')]: variant.length > 0,
					[customClass]: customClass.length > 0,
				},
			)}
			modifiers={{
				disabled,
				'disabled-native': disabled === true && disabledBehavior !== 'focusable',
				'hide-label': hideLabel,
				inline: inline === true,
				standalone: inline === false,
			}}
			{...rest}
		>
			<button
				ref={refButton}
				accessKey={accessKey || undefined}
				aria-controls={ariaControls || undefined}
				aria-describedby={hasAriaDescription ? ariaDescriptionId : undefined}
				{...disabledInteractiveAttributes(disabledBehavior, disabled === true)}
				aria-expanded={ariaExpanded || undefined}
				aria-haspopup={ariaHasPopup || undefined}
				aria-keyshortcuts={shortKey || undefined}
				aria-label={hideLabel && hasLabelText ? trimLabel(label) : undefined}
				aria-selected={ariaSelected || undefined}
				class={BEM_CLASS_BUTTON__INTERACTIVE_ELEMENT}
				id={id || undefined}
				name={name || undefined}
				onBlur={handleBlur}
				onClick={focusableDisabled ? blockInactive : handleClick}
				onFocus={handleFocus}
				onMouseDown={focusableDisabled ? undefined : handleMouseDown}
				role={role || undefined}
				tabIndex={tabIndex}
				type={type}
			>
				<SpanFC class={BEM_CLASS_BUTTON__TEXT} badgeText={badgeText} icons={icons} hideLabel={hideLabel} label={label}>
					<slot name="expert" slot="expert"></slot>
				</SpanFC>
			</button>
			{hideLabel && hasLabelText && (
				<div class={BEM_CLASS_BUTTON__TOOLTIP}>
					<TooltipFC badgeText={badgeText} label={label} refFloating={refTooltip} />
				</div>
			)}
			{hasAriaDescription && <AriaDescriptionSpanFC description={ariaDescription} descriptionId={ariaDescriptionId} />}
		</BemRootNodeFC>
	);
};
