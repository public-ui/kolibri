import type { JSX } from '@stencil/core';
import { Component, Element, h, Host, Prop, State, Watch } from '@stencil/core';

import { BaseWebComponent } from '../../internal/functional-components/base-web-component';
import type { PropsConfigShape, WebComponentInterface } from '../../internal/functional-components/generic-types';
import type { PaginationApi } from '../../internal/functional-components/pagination/api';
import { paginationPropsConfig } from '../../internal/functional-components/pagination/api';
import { PaginationFC } from '../../internal/functional-components/pagination/component';
import type { PaginationItem, PaginationPropsStore, PaginationRenderProps } from '../../internal/functional-components/pagination/item';
import { createPaginationItem } from '../../internal/functional-components/pagination/item';
import type {
	BoundaryCountPropType,
	CustomClassPropType,
	KoliBriPaginationButtonCallbacks,
	LabelPropType,
	MaxPropType,
	PagePropType,
	PageSizePropType,
	PaginationHasButton,
	SiblingCountPropType,
	Stringified,
	TooltipAlignPropType,
} from '../../schema';

@Component({
	tag: 'kol-pagination',
	styleUrls: {
		default: './style.scss',
	},
	shadow: true,
})
export class KolPagination extends BaseWebComponent<PaginationApi> implements WebComponentInterface<PaginationApi> {
	@Element()
	private readonly host?: HTMLKolPaginationElement;

	/** Renders the element again after a page size was chosen in the select; it does not write `_pageSize`. */
	@State()
	private renderCount = 0;

	private item!: PaginationItem;

	protected readonly propsConfig: PropsConfigShape = paginationPropsConfig;

	/**
	 * Defines the amount of pages to show next to the outer arrow buttons.
	 */
	@Prop()
	public _boundaryCount?: BoundaryCountPropType = 1;

	@Watch('_boundaryCount')
	public watchBoundaryCount(value?: BoundaryCountPropType): void {
		this.item.applyBoundaryCount(value);
	}

	/**
	 * Defines the custom class attribute if _variant="custom" is set.
	 * @deprecated Use _variant="VARIANT_NAME" instead. We will remove this prop in v5.
	 */
	@Prop()
	public _customClass?: CustomClassPropType = undefined;

	@Watch('_customClass')
	public watchCustomClass(value?: CustomClassPropType): void {
		this.item.applyCustomClass(value);
	}

	/**
	 * Defines which navigation buttons to render (first, last, next, previous buttons).
	 */
	@Prop()
	public _hasButtons?: boolean | Stringified<PaginationHasButton> = true;

	@Watch('_hasButtons')
	public watchHasButtons(value?: boolean | Stringified<PaginationHasButton>): void {
		this.item.applyHasButtons(value);
	}

	/**
	 * Defines the visible or semantic label of the component (e.g. aria-label, label, headline, caption, summary, etc.).
	 */
	@Prop()
	public _label!: LabelPropType;

	@Watch('_label')
	public watchLabel(value?: LabelPropType): void {
		this.item.applyLabel(value, this.isRequired('label'));
	}

	/**
	 * Defines the maximum value of the element. An unset value warns without a rescuing fallback: nothing paginates without the
	 * number of entries, and 0 stays the honest empty state (ARC42, "Requiredness semantics per prop").
	 */
	@Prop()
	public _max!: MaxPropType;

	@Watch('_max')
	public watchMax(value?: MaxPropType): void {
		this.item.applyMax(value, this.isRequired('max'));
	}

	/**
	 * Gibt an, auf welche Callback-Events reagiert werden.
	 */
	@Prop()
	public _on!: KoliBriPaginationButtonCallbacks;

	@Watch('_on')
	public watchOn(value?: KoliBriPaginationButtonCallbacks): void {
		this.item.applyOn(value);
	}

	/**
	 * Defines the current page.
	 */
	@Prop()
	public _page!: PagePropType;

	@Watch('_page')
	public watchPage(value?: PagePropType): void {
		this.item.applyPage(value);
	}

	/**
	 * Defines the amount of entries to show per page.
	 */
	@Prop({ mutable: true, reflect: false })
	public _pageSize = 1;

	@Watch('_pageSize')
	public watchPageSize(value?: PageSizePropType): void {
		this.item.applyPageSize(value);
	}

	/**
	 * Defines the options for the page-size-select.
	 */
	@Prop()
	public _pageSizeOptions: Stringified<number[]> = [];

	@Watch('_pageSizeOptions')
	public watchPageSizeOptions(value?: Stringified<number[]>): void {
		this.item.applyPageSizeOptions(value);
	}

	/**
	 * Defines the amount of pages to show next to the current page.
	 */
	@Prop()
	public _siblingCount?: SiblingCountPropType = 1;

	@Watch('_siblingCount')
	public watchSiblingCount(value?: SiblingCountPropType): void {
		this.item.applySiblingCount(value);
	}

	/**
	 * Defines where to show the Tooltip preferably: top, right, bottom or left.
	 */
	@Prop()
	public _tooltipAlign?: TooltipAlignPropType = 'top';

	@Watch('_tooltipAlign')
	public watchTooltipAlign(value?: TooltipAlignPropType): void {
		this.item.applyTooltipAlign(value);
	}

	public componentWillLoad(): void {
		const store = {
			get: (key: keyof PaginationRenderProps) => this.getRenderProp(key as never),
			set: (key: keyof PaginationRenderProps, value: unknown) => this.setRenderProp(key as never, value as never),
		} as PaginationPropsStore;
		this.item = createPaginationItem({
			getEventTarget: () => this.host,
			requestRender: () => {
				this.renderCount++;
			},
			store,
		});
		this.item.load(
			{
				boundaryCount: this._boundaryCount,
				customClass: this._customClass,
				hasButtons: this._hasButtons,
				label: this._label,
				max: this._max,
				on: this._on,
				page: this._page,
				pageSize: this._pageSize,
				pageSizeOptions: this._pageSizeOptions,
				siblingCount: this._siblingCount,
				tooltipAlign: this._tooltipAlign,
			},
			// Of the required slot `_label` and `_max` warn about an unset value; `_page` and `_on` are
			// a type contract (see ARC42, "Requiredness semantics per prop").
			{ label: this.isRequired('label'), max: this.isRequired('max') },
		);
	}

	public componentDidRender(): void {
		this.item.sync();
	}

	public disconnectedCallback(): void {
		this.item.destroy();
	}

	public render(): JSX.Element {
		return (
			<Host>
				<PaginationFC {...this.item.getFcProps()} />
			</Host>
		);
	}
}
