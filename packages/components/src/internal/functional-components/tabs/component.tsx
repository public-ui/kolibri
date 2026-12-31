import type { FunctionalComponent as FC } from '@stencil/core';
import { h } from '@stencil/core';

import { classNameFromVariant } from '../../../schema';
import { bem } from '../../../schema/bem-registry';
import clsx from '../../../utils/clsx';
import { BemRootNodeFC } from '../bem-root-node/component';
import { ButtonFC } from '../button/component';
import type { FunctionalComponentProps } from '../generic-types';
import type { TabsApi } from './api';

const tabsBem = bem.forBlock('kol-tabs');
const BEM_CLASS_TABS__BUTTON_CREATE = tabsBem('button-create');
const BEM_CLASS_TABS__BUTTON_GROUP = tabsBem('button-group');
const BEM_CLASS_TABS__CONTENT = tabsBem('content');
const BEM_CLASS_TABS__TAB = tabsBem('tab');
const BEM_CLASS_TABS__TABLIST = tabsBem('tablist');

/**
 * Renders the tab list, the optional create button and the empty panel container. The panels
 * themselves are managed by the web component (see `TabsApi` → `refContent`).
 *
 * The create button is a sibling of the `tablist` inside `__button-group`: a `tablist` may only
 * contain `tab` elements (ARIA `aria-required-children`), and arrow-key handling belongs to the
 * tabs alone.
 *
 * Every button sits in a box of its own rather than being a direct child of its container: the box
 * is the flex item that sizes the tab, and it keeps the embedded `.kol-button` block a descendant
 * of `__button-create`, which the base and theme styles rely on.
 */
export const TabsFC: FC<FunctionalComponentProps<TabsApi>> = (props) => {
	const { align, class: hostClass, createButton, handleBlur, handleKeyDown, hasCreateButton, label, refContent, refRoot, tabButtons, variant } = props;

	/* `blur` does not bubble, so the tab list listens to `focusout` and reports a blur only when the focus leaves it. */
	const handleFocusOut = (event: FocusEvent): void => {
		const tablist = event.currentTarget as HTMLElement;
		if (!(event.relatedTarget instanceof Node && tablist.contains(event.relatedTarget))) {
			handleBlur();
		}
	};

	return (
		<BemRootNodeFC
			block="kol-tabs"
			modifiers={{ [`align-${align}`]: true }}
			class={clsx(hostClass, {
				[classNameFromVariant(variant, 'tabs')]: !!variant && variant.length > 0,
			})}
			ref={refRoot}
		>
			<div class={BEM_CLASS_TABS__BUTTON_GROUP}>
				{/* The tab buttons inside are focusable; the tab list itself is not focusable, so no focus ring encloses all tabs. */}
				<div aria-label={label} class={BEM_CLASS_TABS__TABLIST} role="tablist" onKeyDown={handleKeyDown} onFocusout={handleFocusOut}>
					{tabButtons.map(({ buttonProps, refBox }) => (
						<div class={BEM_CLASS_TABS__TAB} ref={refBox}>
							<ButtonFC {...buttonProps} />
						</div>
					))}
				</div>
				{hasCreateButton && (
					<div class={BEM_CLASS_TABS__BUTTON_CREATE} ref={createButton.refBox}>
						<ButtonFC {...createButton.buttonProps} />
					</div>
				)}
			</div>
			<div class={BEM_CLASS_TABS__CONTENT} ref={refContent}></div>
		</BemRootNodeFC>
	);
};
