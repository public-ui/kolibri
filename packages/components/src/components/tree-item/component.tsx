import type { JSX } from '@stencil/core';
import { Component, Element, h, Host, Method, Prop, State, transformTag, Watch } from '@stencil/core';

import { KolTreeTag } from '../../core/component-names';
import { BaseWebComponent } from '../../internal/functional-components/base-web-component';
import type { PropsConfigShape, WebComponentInterface } from '../../internal/functional-components/generic-types';
import type { UnsubscribeFunction } from '../../internal/functional-components/link/aria-current-service';
import { onLocationChange } from '../../internal/functional-components/link/aria-current-service';
import type { TreeItemApi } from '../../internal/functional-components/tree-item/api';
import { treeItemPropsConfig } from '../../internal/functional-components/tree-item/api';
import { TreeItemFC } from '../../internal/functional-components/tree-item/component';
import { invalidateOpenItemsCache } from '../../internal/functional-components/tree/open-items-cache';
import { activeProp, ariaCurrentValueProp, hrefProp, labelLangSegmentsProp, openProp } from '../../internal/props';
import type { HrefPropType, KolFocusOptions, LabelLangSegmentsPropType, OpenPropType } from '../../schema';
import { createUniqueId } from '../../utils/dev.utils';
import { createCtaRef, delegateClick, directFocus } from '../../utils/element-interaction';
import { dispatchHostEvent, KolEvent } from '../../utils/events';
import { connectHostEvents, FIELD_EVENTS } from '../../utils/host-events';

/**
 * @slot - Further Children as TreeItem Components
 */
@Component({
	tag: 'kol-tree-item', // keep in sync with `const TREE_ITEM_TAG_NAME`
	styleUrls: {
		default: './style.scss',
	},
	shadow: true,
})
export class KolTreeItem extends BaseWebComponent<TreeItemApi> implements WebComponentInterface<TreeItemApi> {
	@Element()
	protected readonly host?: HTMLKolTreeItemElement;

	@State()
	public ariaCurrent: string = '';

	@State()
	public groupId: string = createUniqueId('tree-group');

	@State()
	public hasChildren: boolean = false;

	@State()
	public level: number = 0;

	@State()
	public open: boolean = false;

	protected readonly anchorRef = createCtaRef<HTMLAnchorElement>();

	private unsubscribeOnLocationChange?: UnsubscribeFunction;

	protected readonly propsConfig: PropsConfigShape = treeItemPropsConfig;

	/**
	 * If set (to true) the tree item is the active one.
	 */
	@Prop()
	public _active?: OpenPropType = undefined;

	@Watch('_active')
	public watchActive(value?: OpenPropType): void {
		this.applyProp(activeProp, value);
	}

	/**
	 * Defines the target URI of the link.
	 */
	@Prop()
	public _href!: HrefPropType;

	@Watch('_href')
	public watchHref(value?: HrefPropType): void {
		this.applyProp(hrefProp, value);
	}

	/**
	 * Defines the visible or semantic label of the component (e.g. aria-label, label, headline, caption, summary, etc.).
	 */
	@Prop()
	public _label!: LabelLangSegmentsPropType;

	@Watch('_label')
	public watchLabel(value?: LabelLangSegmentsPropType): void {
		this.applyProp(labelLangSegmentsProp, value);
	}

	/**
	 * Opens/expands the element when truthy, closes/collapses when falsy.
	 */
	@Prop()
	public _open?: OpenPropType = undefined;

	@Watch('_open')
	public watchOpen(value?: OpenPropType): void {
		this.applyProp(openProp, value, (v) => {
			this.open = v;
			invalidateOpenItemsCache(this.getTree());
		});
	}

	/**
	 * Focuses the link element.
	 */
	@Method()
	@directFocus('anchorRef')
	public focus(options?: KolFocusOptions): Promise<void> {
		// The focus decorator owns the implementation and forwards `options` to `setFocus`; this body only declares the public signature.
		void options;
		return Promise.resolve();
	}

	/**
	 * Clicks the primary interactive element inside this component.
	 */
	@Method()
	@delegateClick('anchorRef')
	public click(): Promise<void> {
		return Promise.resolve();
	}

	/**
	 * Expands the tree item.
	 */
	@Method()
	public expand(): Promise<void> {
		this.setOpen(true);
		return Promise.resolve();
	}

	/**
	 * Collapses the tree item.
	 */
	@Method()
	public collapse(): Promise<void> {
		this.setOpen(false);
		return Promise.resolve();
	}

	/**
	 * Returns whether the tree item is expanded.
	 */
	@Method()
	public isOpen(): Promise<boolean> {
		return Promise.resolve(this.open);
	}

	public connectedCallback(): void {
		connectHostEvents(this.host, { silenced: FIELD_EVENTS });
	}

	public componentWillLoad(): void {
		this.watchActive(this._active);
		this.watchHref(this._href);
		this.watchLabel(this._label);
		this.watchOpen(this._open);

		this.checkForChildren();
		this.determineTreeItemDepth();

		// The link marks itself as the current page, as `kol-link` does.
		this.unsubscribeOnLocationChange = onLocationChange((location) => {
			const ariaCurrent = location === this.getRenderProp('href') ? ariaCurrentValueProp.getDefaultValue() : '';
			if (this.ariaCurrent !== ariaCurrent) {
				this.ariaCurrent = ariaCurrent;
			}
		});
	}

	public disconnectedCallback(): void {
		if (this.unsubscribeOnLocationChange) {
			this.unsubscribeOnLocationChange();
			this.unsubscribeOnLocationChange = undefined;
		}
	}

	private determineTreeItemDepth(): void {
		let level = 0;
		let traverseItem: HTMLElement | null = this.host?.parentElement ?? null;
		while (traverseItem !== null && traverseItem.tagName.toLowerCase() !== transformTag(KolTreeTag) && traverseItem !== document.body) {
			traverseItem = traverseItem.parentElement;
			level += 1;
		}
		this.level = level;
	}

	/**
	 * Nested tree items are the elements assigned to the default slot. Read from the host's
	 * children rather than from the slot, because the slot is not rendered yet on the first check.
	 */
	private checkForChildren(): void {
		this.hasChildren = Array.from(this.host?.children ?? []).some((element) => !element.slot);
	}

	/** The `kol-tree` this item belongs to, looked up across shadow boundaries. */
	private getTree(): Element | undefined {
		let element: Element | null | undefined = this.host;
		while (element) {
			const tree = element.closest(transformTag(KolTreeTag));
			if (tree) {
				return tree;
			}
			const shadowHost: Element | undefined = (element.getRootNode() as ShadowRoot)?.host;
			if (!shadowHost || shadowHost === document.body) {
				break;
			}
			element = shadowHost;
		}
		return undefined;
	}

	private setOpen(open: boolean): void {
		if (this.hasChildren) {
			this.open = open;
			invalidateOpenItemsCache(this.getTree());
		}
	}

	private readonly handleAnchorClick = (event: Event): void => {
		if (this.host) {
			dispatchHostEvent(this.host, KolEvent.click, this.getRenderProp('href'), event);
		}
	};

	private readonly handleSlotchange = (): void => {
		this.checkForChildren();
	};

	/* The chevron sits inside the anchor: prevent the navigation, keep the focus on the item. */
	private readonly handleToggleClick = (event: MouseEvent): void => {
		event.preventDefault();
		const open = this.open;
		void this.focus().then(() => this.setOpen(!open));
	};

	public render(): JSX.Element {
		return (
			<Host>
				<TreeItemFC
					active={this.getRenderProp('active')}
					ariaCurrent={this.ariaCurrent}
					groupId={this.groupId}
					handleAnchorClick={this.handleAnchorClick}
					handleSlotchange={this.handleSlotchange}
					handleToggleClick={this.handleToggleClick}
					hasChildren={this.hasChildren}
					href={this.getRenderProp('href')}
					label={this.getRenderProp('label')}
					level={this.level}
					open={this.open}
					refAnchor={this.anchorRef}
				/>
			</Host>
		);
	}
}
