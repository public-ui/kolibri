import type { FunctionalComponent as FC } from '@stencil/core';
import { h } from '@stencil/core';

import { bem } from '../../../schema/bem-registry';
import type { DisabledBehavior } from '../../../utils/disabled-behavior';
import { BemRootNodeFC } from '../bem-root-node/component';
import { ButtonFC } from '../button/component';
import type { ResolvedButtonProps } from '../button/resolve-props';
import type { FunctionalComponentProps, ResolvedProps, StrictFields } from '../generic-types';
import { SpanFC } from '../span/component';
import type { BadgeApi } from './api';

const badgeBem = bem.forBlock('kol-badge');
const BEM_CLASS_BADGE__LABEL = badgeBem('label');
const BEM_CLASS_BADGE__SMART_BUTTON = badgeBem('smart-button');

/**
 * Everything `BadgeFC` needs for the smart button, as one optional unit: its ids, refs and handlers
 * exist only when a button is configured. A consumer that renders a plain badge — `kol-version` —
 * passes nothing and has no orchestration to invent.
 */
export type BadgeSmartButtonFCProps = Pick<
	FunctionalComponentProps<BadgeApi>,
	'ariaDescriptionId' | 'handleBlur' | 'handleClick' | 'handleFocus' | 'handleMouseDown' | 'labelId' | 'refSmartButton' | 'refTooltip'
> & {
	/** The disabled model the web component resolved from the `disabledBehavior` theme feature flag. */
	disabledBehavior: DisabledBehavior;
	/** The button props resolved by the web component, spread onto `ButtonFC`. */
	resolvedButton: ResolvedButtonProps;
};

/**
 * `Pick`, not `Omit`: `Omit` over `FunctionalComponentProps` widens every remaining prop, because
 * subtracting from the intersection collapses the precise types into the optional HTML attributes
 * it is intersected with.
 */
type BadgeFCProps = Pick<FunctionalComponentProps<BadgeApi>, 'icons' | 'label'> & {
	/** The web component always resolves the color pair; the badge paints it as inline styles. */
	color: StrictFields<ResolvedProps<BadgeApi>>['color'];
	smartButton?: BadgeSmartButtonFCProps;
};

/**
 * The trailing `<br />` makes NVDA's read mode treat each badge as one element. The smart button
 * stays before it in the DOM for tab order and is moved to the end visually by `order: 3`.
 * `kol-badge-styles()` excludes it from text selection so it does not add a blank line to copied
 * text - in every shadow root that renders this component, not just the badge's own.
 */
export const BadgeFC: FC<BadgeFCProps> = ({ color, icons, label, smartButton }) => {
	return (
		<BemRootNodeFC
			block="kol-badge"
			modifiers={{ 'has-smart-button': smartButton !== undefined }}
			style={{
				backgroundColor: color.backgroundColor,
				color: color.foregroundColor,
			}}
		>
			<SpanFC class={BEM_CLASS_BADGE__LABEL} id={smartButton?.labelId} allowMarkdown icons={icons} label={label} />
			{smartButton && (
				<ButtonFC
					{...smartButton.resolvedButton}
					class={BEM_CLASS_BADGE__SMART_BUTTON}
					disabledBehavior={smartButton.disabledBehavior}
					ariaDescriptionId={smartButton.ariaDescriptionId}
					handleBlur={smartButton.handleBlur}
					handleClick={smartButton.handleClick}
					handleFocus={smartButton.handleFocus}
					handleMouseDown={smartButton.handleMouseDown}
					refButton={smartButton.refSmartButton}
					refTooltip={smartButton.refTooltip}
				/>
			)}

			<br />
		</BemRootNodeFC>
	);
};
