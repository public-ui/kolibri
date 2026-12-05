import type { JSX } from '@stencil/core';
import { Component, Element, h, Host, Method, Prop, Watch } from '@stencil/core';
import { getFeatureFlag } from 'adopted-style-sheets';

import { translate } from '../../i18n';
import { BaseWebComponent } from '../../internal/functional-components/base-web-component';
import type { PropsConfigShape, WebComponentInterface } from '../../internal/functional-components/generic-types';
import type { TabsApi } from '../../internal/functional-components/tabs/api';
import { tabsPropsConfig } from '../../internal/functional-components/tabs/api';
import type { TabsButton, TabsButtonItem } from '../../internal/functional-components/tabs/button-item';
import { createTabsButtonItem } from '../../internal/functional-components/tabs/button-item';
import { TabsFC } from '../../internal/functional-components/tabs/component';
import { alignProp, hasCreateButtonProp, labelProp, selectedProp, tabBehaviorProp, tabsCallbacksProp, tabsProp, variantProp } from '../../internal/props';
import type {
	AlignPropType,
	ButtonCallbacksPropType,
	ClickableElement,
	FocusableElement,
	KolFocusOptions,
	KoliBriTabsCallbacks,
	LabelPropType,
	SelectedPropType,
	StencilUnknown,
	Stringified,
	TabBehaviorPropType,
	TabButtonProps,
	VariantClassNamePropType,
} from '../../schema';
import { devHint, koliBriQuerySelector } from '../../schema';
import { KeyboardKey } from '../../schema/enums';
import type { HasCreateButtonPropType } from '../../schema/props';
import { createUniqueId } from '../../utils/dev.utils';
import { getDisabledBehavior, type DisabledBehavior } from '../../utils/disabled-behavior';
import { createCtaRef, delegateClick, delegateFocus } from '../../utils/element-interaction';
import { dispatchDomEvent, KolEvent } from '../../utils/events';
// https://www.w3.org/TR/wai-aria-practices-1.1/examples/tabs/tabs-2/tabs.html

/**
 * The **Tabs** component is used to organize related content on the same page and navigate between them. Tabs ensure that large amounts of content can be more easily organized for users.
 */
@Component({
	tag: 'kol-tabs',
	styleUrls: {
		default: './style.scss',
	},
	shadow: true,
})
export class KolTabs extends BaseWebComponent<TabsApi> implements ClickableElement, FocusableElement, WebComponentInterface<TabsApi> {
	@Element()
	protected readonly host?: HTMLKolTabsElement;

	private rootElement?: HTMLDivElement;

	private tabPanelHost?: HTMLDivElement;

	private readonly onCreateLabel = `${translate('kol-new')} …`;

	private currentFocusIndex: number | undefined;

	/** Points at the button of the selected tab; `focus()` and `click()` delegate to it. */
	protected readonly ctaRef = createCtaRef<HTMLButtonElement>();

	/**
	 * Instance-unique prefix for all tab button and tabpanel ids (`id`, `aria-controls`,
	 * `aria-labelledby`, `focusTabById` selector). Must not be derived from `_label`:
	 * label characters (e.g. commas, which split CSS selector lists) would break the
	 * `button#...` lookup, and identical labels on multiple `<kol-tabs>` would collide.
	 * In the custom elements build the component is the host element, where a field named `id`
	 * would write the host's `id` attribute.
	 */
	private readonly tabsId = createUniqueId('tabs');

	/** One orchestrated button per tab, rebuilt whenever `_tabs` changes. */
	private tabButtonItems: TabsButtonItem[] = [];

	private readonly createButtonItem = createTabsButtonItem();

	private readonly onClickSelect = (event: MouseEvent, index: number): void => {
		this.selectNextTabEvent(event, index);
	};

	private readonly onMouseDown = (event: Event): void => {
		event.preventDefault();
	};

	private readonly tabButtonCallbacks: ButtonCallbacksPropType<number> = {
		onClick: this.onClickSelect,
		onMouseDown: this.onMouseDown,
	};

	/**
	 * Deliberately not `@State`: `createButton` and `tabButtons` are derived from props in
	 * `componentWillRender` (`resolveButtons`), so a prop change already schedules the render that
	 * refreshes them.
	 */
	public createButton!: TabsButton;

	public tabButtons: TabsButton[] = [];

	protected readonly propsConfig: PropsConfigShape = tabsPropsConfig;

	private disabledBehaviorCache?: DisabledBehavior;

	/**
	 * Defines the visual orientation of the component.
	 */
	@Prop()
	public _align?: AlignPropType = 'top';

	@Watch('_align')
	public watchAlign(value?: AlignPropType): void {
		this.applyProp(alignProp, value);
	}

	/**
	 * Defines which behavior is active.
	 */
	@Prop()
	public _behavior?: TabBehaviorPropType = undefined;

	@Watch('_behavior')
	public watchBehavior(value?: TabBehaviorPropType): void {
		this.applyProp(tabBehaviorProp, value);
	}

	/**
	 * Defines whether the element has a create button.
	 */
	@Prop()
	public _hasCreateButton?: HasCreateButtonPropType = false;

	@Watch('_hasCreateButton')
	public watchHasCreateButton(value?: HasCreateButtonPropType): void {
		this.applyProp(hasCreateButtonProp, value);
	}

	/**
	 * Defines the visible or semantic label of the component (e.g. aria-label, label, headline, caption, summary, etc.).
	 */
	@Prop()
	public _label!: LabelPropType;

	@Watch('_label')
	public watchLabel(value?: LabelPropType): void {
		this.applyProp(labelProp, value);
	}

	/**
	 * Defines the callback functions for tabs events.
	 */
	@Prop()
	public _on?: KoliBriTabsCallbacks = undefined;

	@Watch('_on')
	public watchOn(value?: KoliBriTabsCallbacks): void {
		this.applyProp(tabsCallbacksProp, value);
	}

	/**
	 * Defines which tab is active.
	 */
	@Prop({ mutable: true, reflect: true })
	public _selected?: SelectedPropType = 0;

	@Watch('_selected')
	public watchSelected(value?: SelectedPropType): void {
		this.applySelected(value);
	}

	/**
	 * Defines the tab captions.
	 */
	@Prop()
	public _tabs!: Stringified<TabButtonProps[]>;

	@Watch('_tabs')
	public watchTabs(value?: Stringified<TabButtonProps[]>): void {
		this.applyTabs(value);
	}

	/**
	 * Defines which variant should be used for presentation.
	 */
	@Prop()
	public _variant?: VariantClassNamePropType = undefined;

	@Watch('_variant')
	public watchVariant(value?: VariantClassNamePropType): void {
		this.applyVariant(value);
	}

	/**
	 * Sets focus on the current tab button.
	 */
	@Method()
	@delegateFocus('ctaRef')
	public focus(options?: KolFocusOptions): Promise<void> {
		// The focus decorator owns the implementation and forwards `options` to `setFocus`; this body only declares the public signature.
		void options;
		return Promise.resolve();
	}

	/**
	 * Triggers a click on the currently selected tab.
	 */
	@Method()
	@delegateClick('ctaRef')
	public click(): Promise<void> {
		return Promise.resolve();
	}

	public componentWillLoad(): void {
		this.watchAlign(this._align);
		this.watchBehavior(this._behavior);
		this.watchHasCreateButton(this._hasCreateButton);
		this.watchLabel(this._label);
		this.watchOn(this._on);
		this.watchSelected(this._selected);
		this.watchTabs(this._tabs);
		this.watchVariant(this._variant);
	}

	public componentWillRender(): void {
		this.resolveButtons();
	}

	public componentDidRender(): void {
		this.ctaRef(this.tabButtonItems[this.getRenderProp('selected')]?.getButtonElement());
		this.tabButtonItems.forEach((item) => item.syncListeners());
		this.createButtonItem.syncListeners();
		this.refreshTabPanels();
	}

	public disconnectedCallback(): void {
		this.tabButtonItems.forEach((item) => item.destroy());
		this.createButtonItem.destroy();
	}

	// --- Selection ---

	/**
	 * Arrow keys of the focusable model move through all tabs, disabled ones included, so a disabled
	 * tab stays reachable and its tooltip readable; both ends wrap around. Selecting a disabled tab
	 * is refused in `selectNextTabEvent`. The native model skips disabled tabs like the browser
	 * skips them in a native tablist.
	 */
	private nextPossibleTabIndex = (tabs: TabButtonProps[], offset: number): number =>
		this.disabledBehavior === 'focusable' ? (offset + 1) % tabs.length : this.selectNextNotDisabledTab(offset + 1, tabs, true);

	private prevPossibleTabIndex = (tabs: TabButtonProps[], offset: number): number =>
		this.disabledBehavior === 'focusable' ? (offset - 1 + tabs.length) % tabs.length : this.selectNextNotDisabledTab(offset - 1, tabs, false);

	private selectNextNotDisabledTab = (selected: number, tabs: TabButtonProps[], upOrDown = true, initialSelected?: number): number => {
		if (selected > tabs.length - 1) {
			selected = 0;
		}
		if (selected < 0) {
			selected = tabs.length - 1;
		}

		if (Array.isArray(tabs) && tabs[selected]) {
			if (tabs[selected]._disabled) {
				if (upOrDown === true) {
					if (selected < tabs.length - 1) {
						return this.selectNextNotDisabledTab(selected + 1, tabs, true, initialSelected || selected);
					} else {
						selected = initialSelected || selected;
						upOrDown = false;
					}
				}
				if (upOrDown === false) {
					if (selected > 0) {
						return this.selectNextNotDisabledTab(selected - 1, tabs, false, initialSelected || selected);
					} else {
						devHint(`[KolTabs] All tabs are disabled, and therefore no tab can be displayed.`);
					}
				}
			}
		}
		return selected;
	};

	/**
	 * Moves the selection off a disabled or out-of-range tab. Runs after `_selected` and after
	 * `_tabs`, because the result depends on both.
	 */
	private syncSelected(): void {
		const tabs = this.getRenderProp('tabs');
		if (tabs.length > 0) {
			this.setRenderProp('selected', this.selectNextNotDisabledTab(this.getRenderProp('selected'), tabs));
		}
	}

	private readonly handleKeyDown = (event: KeyboardEvent): void => {
		switch (event.key as KeyboardKey) {
			case KeyboardKey.ArrowRight:
				this.goToNextTab(event);
				break;
			case KeyboardKey.ArrowLeft:
				this.goToPreviousTab(event);
				break;
		}
	};

	private readonly handleBlur = (): void => {
		this.currentFocusIndex = undefined;
	};

	private getCurrentFocusIndex(): number {
		if (typeof this.currentFocusIndex === 'number') {
			return this.currentFocusIndex;
		}

		return this.getRenderProp('selected');
	}

	private getKeyboardTabChangeMode(): 'selectFocusOnly' | 'activateCompletely' {
		if (this.getRenderProp('behavior') === 'select-manual') {
			return 'selectFocusOnly';
		}

		return 'activateCompletely';
	}

	private goToNextTab(event: KeyboardEvent) {
		const nextFocusIndex = this.nextPossibleTabIndex(this.getRenderProp('tabs'), this.getCurrentFocusIndex());
		this.selectNextTabEvent(event, nextFocusIndex, this.getKeyboardTabChangeMode());
	}

	private goToPreviousTab(event: KeyboardEvent) {
		const nextFocusIndex = this.prevPossibleTabIndex(this.getRenderProp('tabs'), this.getCurrentFocusIndex());
		this.selectNextTabEvent(event, nextFocusIndex, this.getKeyboardTabChangeMode());
	}

	private selectNextTabEvent(
		event: KeyboardEvent | MouseEvent,
		nextTabIndex: number,
		changeMode: 'selectFocusOnly' | 'activateCompletely' = 'activateCompletely',
	): void {
		this.currentFocusIndex = nextTabIndex;

		this.focusTabById(nextTabIndex);

		if (changeMode === 'activateCompletely' && this.getRenderProp('tabs')[nextTabIndex]?._disabled !== true) {
			this._selected = nextTabIndex;

			const tab = this.getRenderProp('tabs')[nextTabIndex];
			tab._on?.onSelect?.(event, nextTabIndex);

			this.onSelect(event, nextTabIndex);
		}
	}

	private focusTabById(index: number): void {
		if (this.rootElement /* SSR instanceof HTMLElement */) {
			const button: HTMLElement | null = koliBriQuerySelector(`button#${this.tabsId}-tab-${index}`, this.rootElement);
			button?.focus();
		}
	}

	private onSelect(event: CustomEvent | KeyboardEvent | MouseEvent | PointerEvent, index: number): void {
		this.getRenderProp('on').onSelect?.(event, index);
		if (this.host) {
			dispatchDomEvent(this.host, KolEvent.select, index);
		}

		this.focusTabById(index);
	}

	private readonly onCreate = (event: Event): void => {
		event.preventDefault();
		this.getRenderProp('on').onCreate?.(event);
		if (this.host) {
			dispatchDomEvent(this.host, KolEvent.create);
		}
	};

	private readonly setRootRef = (element?: HTMLDivElement): void => {
		this.rootElement = element;
	};

	private readonly setContentRef = (element?: HTMLDivElement): void => {
		this.tabPanelHost = element;
	};

	/**
	 * Recreates one panel per tab. Each panel projects the light-DOM child with the same index
	 * through a named slot, which is why the panels are built imperatively rather than rendered.
	 */
	private refreshTabPanels(): void {
		if (!this.tabPanelHost) return;
		while (this.tabPanelHost.firstChild) {
			this.tabPanelHost.removeChild(this.tabPanelHost.firstChild);
		}
		const tabs = this.getRenderProp('tabs');
		for (let i = 0; i < tabs.length; i++) {
			const div = document.createElement('div');
			div.setAttribute('aria-labelledby', `${this.tabsId}-tab-${i}`);
			div.setAttribute('id', `${this.tabsId}-panel-${i}`);
			div.setAttribute('role', 'tabpanel');
			div.setAttribute('hidden', '');
			// Panels are not tabbable, see https://github.com/public-ui/kolibri/issues/10082
			const slot = document.createElement('slot');
			slot.setAttribute('name', `tabpanel-slot-${i}`);
			div.appendChild(slot);
			this.tabPanelHost.appendChild(div);

			if (typeof HTMLCollection !== 'undefined' && this.host?.children instanceof HTMLCollection && this.host?.children[i] /* SSR instanceof HTMLElement */) {
				this.host.children[i].setAttribute('slot', `tabpanel-slot-${i}`);
			}
		}
		this.updateVisiblePanel();
	}

	private updateVisiblePanel(): void {
		if (!this.tabPanelHost) return;
		const selected = this.getRenderProp('selected');
		Array.from(this.tabPanelHost.children).forEach((child, i) => {
			if (i === selected) {
				child.removeAttribute('hidden');
			} else {
				child.setAttribute('hidden', '');
			}
		});
	}

	/**
	 * Resolves the embedded buttons against the current selection. The props below define the rendered
	 * tab buttons; the tabs snapshots pin them.
	 */
	private resolveButtons(): void {
		const selected = this.getRenderProp('selected');
		const tabs = this.getRenderProp('tabs');

		this.tabButtons = this.tabButtonItems.map((item, index) => {
			const tab = tabs[index];
			const isSelected = selected === index;
			return item.getButton(
				{
					_ariaControls: `${this.tabsId}-panel-${index}`,
					_ariaSelected: isSelected,
					_customClass: isSelected ? 'selected' : '',
					_disabled: tab._disabled,
					_hideLabel: tab._hideLabel,
					_icons: tab._icons,
					_id: `${this.tabsId}-tab-${index}`,
					_label: tab._label, // TODO: ariaLabel-Konzept prüfen
					_on: this.tabButtonCallbacks as ButtonCallbacksPropType<StencilUnknown>,
					_role: 'tab',
					_tabIndex: isSelected ? 0 : -1,
					_tooltipAlign: tab._tooltipAlign,
					_value: index,
					_variant: isSelected ? 'custom' : undefined,
				},
				this.host,
			);
		});

		this.createButton = this.createButtonItem.getButton(
			{
				_icons: 'kolicon-plus',
				_label: this.onCreateLabel,
				_on: { onClick: this.onCreate },
			},
			this.host,
		);
	}

	private applySelected(value?: SelectedPropType): void {
		this.applyProp(selectedProp, value, (v) => {
			this.setRenderProp('selected', v);
			this.syncSelected();
		});
	}

	private applyTabs(value?: Stringified<TabButtonProps[]>): void {
		this.applyProp(tabsProp, value, (tabs) => {
			this.setRenderProp('tabs', tabs);
			this.tabButtonItems.forEach((item) => item.destroy());
			this.tabButtonItems = tabs.map(() => createTabsButtonItem());
			this.syncSelected();
		});
	}

	protected applyVariant(value?: VariantClassNamePropType): void {
		// Resolved here rather than as a `@Prop` default: a field initializer runs in the
		// constructor, where `@Element()` is not yet populated for a `shadow: false` element under
		// SSR, so the theme-scoped feature flag would silently be ignored there. Keeping it a
		// fallback also leaves the public API unchanged.
		variantProp.apply(value ?? getFeatureFlag('tabsVariantDefault', this.host) ?? '', (v) => this.setRenderProp('variant', v));
	}

	/**
	 * The disabled model resolved from the theme feature flag, cached per instance: the flag is a
	 * theme constant, so the lookup against the host's ancestors runs once.
	 */
	/** The disabled model the active theme declares; every render and handler reads it. */
	private get disabledBehavior(): DisabledBehavior {
		this.disabledBehaviorCache ??= getDisabledBehavior(this.host);
		return this.disabledBehaviorCache;
	}

	public render(): JSX.Element {
		return (
			<Host>
				<TabsFC
					align={this.getRenderProp('align')}
					behavior={this.getRenderProp('behavior')}
					createButton={this.createButton}
					handleBlur={this.handleBlur}
					handleKeyDown={this.handleKeyDown}
					hasCreateButton={this.getRenderProp('hasCreateButton')}
					label={this.getRenderProp('label')}
					on={this.getRenderProp('on')}
					refContent={this.setContentRef}
					refRoot={this.setRootRef}
					selected={this.getRenderProp('selected')}
					tabButtons={this.tabButtons}
					tabs={this.getRenderProp('tabs')}
					variant={this.getRenderProp('variant')}
				/>
			</Host>
		);
	}
}
