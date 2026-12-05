import type { JSX } from '@stencil/core';
import { Component, Element, h, Host, Listen, Method, Prop, State, Watch } from '@stencil/core';

import { BaseWebComponent } from '../../internal/functional-components/base-web-component';
import type { PropsConfigShape, WebComponentInterface } from '../../internal/functional-components/generic-types';
import type { UnsubscribeFunction } from '../../internal/functional-components/link/aria-current-service';
import { onLocationChange } from '../../internal/functional-components/link/aria-current-service';
import type { ToolbarApi } from '../../internal/functional-components/toolbar/api';
import { toolbarPropsConfig } from '../../internal/functional-components/toolbar/api';
import { ToolbarFC } from '../../internal/functional-components/toolbar/component';
import type { ToolbarButtonItem, ToolbarHRItem, ToolbarLinkItem } from '../../internal/functional-components/toolbar/entry-item';
import { createToolbarEntryItem } from '../../internal/functional-components/toolbar/entry-item';
import { labelProp, orientationProp, toolbarItemsProp } from '../../internal/props';
import type { ClickableElement, FocusableElement, KolFocusOptions, LabelPropType, ToolbarItemsPropType } from '../../schema';
import { KeyboardKey } from '../../schema/enums';
import type { OrientationPropType } from '../../schema/props';
import { getDisabledBehavior, type DisabledBehavior } from '../../utils/disabled-behavior';
import { delegateClick, setClick } from '../../utils/element-click';
import { delegateFocus, setFocus } from '../../utils/element-focus';

const ARROW_KEYS: KeyboardKey[] = [KeyboardKey.ArrowUp, KeyboardKey.ArrowDown, KeyboardKey.ArrowRight, KeyboardKey.ArrowLeft];

@Component({
	tag: 'kol-toolbar',
	styleUrls: {
		default: './style.scss',
	},
	shadow: true,
})
export class KolToolbar extends BaseWebComponent<ToolbarApi> implements ClickableElement, FocusableElement, WebComponentInterface<ToolbarApi> {
	@Element()
	protected readonly host?: HTMLKolToolbarElement;

	@State()
	public currentIndex: number = 0;

	@State()
	public itemRecords: Array<ToolbarButtonItem | ToolbarLinkItem | ToolbarHRItem> = [];

	@State()
	public location: string = '';

	private unsubscribeOnLocationChange?: UnsubscribeFunction;

	protected readonly propsConfig: PropsConfigShape = toolbarPropsConfig;

	private disabledBehaviorCache?: DisabledBehavior;

	/**
	 * Defines the functional elements of toolbar to render (e.g. kol-link, kol-button).
	 */
	@Prop()
	public _items!: ToolbarItemsPropType;

	@Watch('_items')
	public watchItems(value?: ToolbarItemsPropType): void {
		this.applyProp(toolbarItemsProp, value, (items) => {
			this.setRenderProp('items', items);
			this.itemRecords.forEach((record) => record.destroy());
			this.itemRecords = items.map((item) => createToolbarEntryItem(item, () => this.host));
			this.setRovingTabIndex();
		});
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
	 * Defines whether the orientation of the component is horizontal or vertical.
	 */
	@Prop()
	public _orientation?: OrientationPropType = undefined;

	@Watch('_orientation')
	public watchOrientation(value?: OrientationPropType): void {
		this.applyProp(orientationProp, value);
	}

	/**
	 * Sets focus on the currently active toolbar item.
	 */
	@Method()
	public async focus(options?: KolFocusOptions): Promise<void> {
		const element = this.itemRecords[this.currentIndex]?.getElement();
		if (element) {
			return delegateFocus(this.host!, () => setFocus(element, options));
		}
	}

	/**
	 * Triggers a click on the currently active toolbar item.
	 */
	@Method()
	public async click(): Promise<void> {
		return delegateClick(this.host!, async () => {
			const element = this.getCurrentItemElement();
			if (element) {
				await setClick(element);
			}
		});
	}

	public componentWillLoad(): void {
		this.watchItems(this._items);
		this.watchLabel(this._label);
		this.watchOrientation(this._orientation);

		this.unsubscribeOnLocationChange = onLocationChange((location) => {
			this.location = location;
		});
	}

	public componentDidRender(): void {
		this.itemRecords.forEach((record) => record.syncListeners());
	}

	public disconnectedCallback(): void {
		if (this.unsubscribeOnLocationChange) {
			this.unsubscribeOnLocationChange();
			this.unsubscribeOnLocationChange = undefined;
		}
		this.itemRecords.forEach((record) => record.destroy());
	}

	@Listen('keydown')
	public handleKeyDown(event: KeyboardEvent): void {
		const pressedKey = event.code as KeyboardKey;
		if (!ARROW_KEYS.includes(pressedKey)) return;
		event.preventDefault();

		if (this.itemRecords.length === 0) return;
		const step = pressedKey === KeyboardKey.ArrowUp || pressedKey === KeyboardKey.ArrowLeft ? -1 : 1;
		const nextIndex = this.findNextItemIndex(this.currentIndex, step);

		if (nextIndex === undefined || nextIndex === this.currentIndex) {
			return;
		}

		this.currentIndex = nextIndex;
		void this.itemRecords[nextIndex].getElement()?.focus();
	}

	/**
	 * Resets the roving tabindex to the first focusable item once focus leaves the toolbar.
	 */
	@Listen('focusout', { capture: true })
	public handleFocusout(event: FocusEvent): void {
		if (event.target === this.host) this.setRovingTabIndex();
	}

	/**
	 * Returns the element of the item the roving tabindex points at, `undefined` while that item is
	 * disabled: focus reaches a disabled item, its activation is refused.
	 */
	private getCurrentItemElement(): HTMLAnchorElement | HTMLButtonElement | HTMLHRElement | undefined {
		const record = this.itemRecords[this.currentIndex];
		return record && !record.disabled ? record.getElement() : undefined;
	}

	/**
	 * Seeds the roving tabindex with the first focusable item. In the focusable model a disabled
	 * item stays focusable, so it is a valid seed; only the `<hr>` separator cannot take focus. A
	 * toolbar without any focusable item starts at the first item, so it keeps a tab stop. The
	 * native model seeds with the first enabled item.
	 */
	private setRovingTabIndex(): void {
		const isCandidate =
			this.disabledBehavior === 'focusable'
				? (record: ToolbarButtonItem | ToolbarLinkItem | ToolbarHRItem): boolean => record.type !== 'hr'
				: (record: ToolbarButtonItem | ToolbarLinkItem | ToolbarHRItem): boolean => record.type !== 'hr' && !record.disabled;
		this.currentIndex = Math.max(0, this.itemRecords.findIndex(isCandidate));
	}

	/**
	 * Walks the items from `fromIndex` in `step` direction, wrapping around, and returns the first
	 * focusable one. In the focusable model a disabled item is reached like an enabled one; only the
	 * `<hr>` separator is skipped rather than blocking the walk: stopping at it would make every
	 * item behind it unreachable by keyboard. The native model skips disabled items as well.
	 *
	 * @returns the index to move to, or `undefined` when no other item is focusable.
	 */
	private findNextItemIndex(fromIndex: number, step: -1 | 1): number | undefined {
		const skipDisabled = this.disabledBehavior !== 'focusable';
		const itemCount = this.itemRecords.length;
		for (let offset = 1; offset <= itemCount; offset++) {
			const candidate = (((fromIndex + step * offset) % itemCount) + itemCount) % itemCount;
			const record = this.itemRecords[candidate];
			if (record.type !== 'hr' && !(skipDisabled && record.disabled)) {
				return candidate;
			}
		}
		return undefined;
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
				<ToolbarFC
					currentIndex={this.currentIndex}
					itemRecords={this.itemRecords}
					label={this.getRenderProp('label')}
					location={this.location}
					orientation={this.getRenderProp('orientation')}
				/>
			</Host>
		);
	}
}
