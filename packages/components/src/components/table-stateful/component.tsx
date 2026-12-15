import type { JSX } from '@stencil/core';
import { Component, Element, h, Host, Listen, Method, Prop, State, Watch } from '@stencil/core';

import { translate } from '../../i18n';
import type { WebComponentInterface } from '../../internal/functional-components/generic-types';
import type { PaginationInput, PaginationItem } from '../../internal/functional-components/pagination/item';
import { createPaginationItem } from '../../internal/functional-components/pagination/item';
import { clampPage, resolvePageSize } from '../../internal/functional-components/pagination/model';
import type { TableStatefulApi } from '../../internal/functional-components/table-stateful/api';
import { TableStatefulFC } from '../../internal/functional-components/table-stateful/component';
import type { SortData } from '../../internal/functional-components/table-stateful/model';
import {
	buildHeaderCells,
	changeCellSort,
	findHeaderCell,
	getSelectedData,
	hasHeadersInBothDirections,
	headerKeysChanged,
	initializeSortFromHeaders,
	redeclaresActiveSort,
	selectDisplayedData,
	sortRows,
} from '../../internal/functional-components/table-stateful/model';
import type { TablePagination } from '../../internal/props';
import {
	allowMultiSortProp,
	isTablePaginationShown,
	pageSizeOptionsProp,
	paginationPositionProp,
	tableDataFootProp,
	tableDataProp,
	tablePaginationProp,
	tableStatefulCallbacksProp,
	tableStatefulHeadersProp,
} from '../../internal/props';
import type {
	AllowMultiSortPropType,
	ChangeHeaderCellsEventPayload,
	FixedColsPropType,
	HasSettingsMenuPropType,
	KoliBriPaginationButtonCallbacks,
	KoliBriTableDataType,
	KoliBriTableHeaderCell,
	KoliBriTableHeaders,
	KoliBriTablePaginationProps,
	KoliBriTableSelectionKeys,
	LabelLangSegmentsPropType,
	Option,
	PaginationPositionPropType,
	SelectionChangeEventPayload,
	SortChangeEventPayload,
	SortEventPayload,
	Stringified,
	TableDataFootPropType,
	TableDataPropType,
	TableHeadersPropType,
	TableLoadingPropType,
	TableSelectionPropType,
	TableStatefulCallbacksPropType,
	VariantClassNamePropType,
} from '../../schema';
import { devHint, trimLabel } from '../../schema';
import { Callback } from '../../schema/enums';
import { validateAriaLabelledby, type AriaLabelledbyPropType } from '../../schema/props/aria-labelledby';
import { dispatchDomEvent, KolEvent } from '../../utils/events';
import { BaseTableStatelessWebComponent } from '../table-stateless/base';

const PAGINATION_OPTIONS = [10, 20, 50, 100];

type PaginationPosition = 'bottom' | 'top';

/**
 * The **Table** component is primarily used for the clear presentation of data sets. It is designed to automatically determine all data-dependent values and render the table accordingly. This includes optional features such as column sorting and pagination.
 */
@Component({
	tag: 'kol-table-stateful',
	styleUrls: {
		default: './style.scss',
	},
	shadow: true,
})
export class KolTableStateful extends BaseTableStatelessWebComponent implements WebComponentInterface<TableStatefulApi> {
	@Element() protected readonly host?: HTMLKolTableStatefulElement;

	/**
	 * The header cells adjusted in the settings menu (visibility, width, order). They are reapplied on
	 * every render, so sorting, paging, selecting or new data keep the adjustments.
	 */
	@State() private adjustedHeaderCells?: KoliBriTableHeaders;

	/** The pagination settings; page and page size follow the pagination. */
	@State() private pagination: TablePagination = { _page: 1, _pageSize: 10, _max: 0 };

	/** Renders the element again after a change that is not held in a prop or a state of its own. */
	@State() private renderCount = 0;

	@State() public externalLabelElements: HTMLElement[] = [];

	@State() public hasScrollbar: boolean = false;

	@State() public settingsChangedCounter: number = 0;

	@State() public sortedData: KoliBriTableDataType[] = [];

	@State() public stickyColsDisabled: boolean = false;

	/** All rows of `_data`; the displayed page is sliced from the sorted rows. */
	private data: KoliBriTableDataType[] = [];

	/** The header cells of `_headers`, as given. */
	private headers: KoliBriTableHeaders = { horizontal: [], vertical: [] };

	private allowMultiSort = false;

	private paginationPosition: PaginationPositionPropType = 'bottom';

	private statefulOn: TableStatefulCallbacksPropType = {};

	private sortData: SortData[] = [];

	/** Sorting is switched off for good once horizontal and vertical headers are defined together. */
	private disableSort = false;

	private showPagination = false;

	/** The end of the displayed slice; the pagination is rendered only while it is above 0. */
	private pageEndSlice = 10;

	/** Top and bottom pagination are independent; each exists while it is rendered. */
	private readonly paginationItems: Partial<Record<PaginationPosition, PaginationItem>> = {};

	/**
	 * Not a `@State`: the displayed rows are applied before every render, and a state change there would
	 * start a nested render. The render that follows uses the keys anyway.
	 */
	public rowKeys: Map<KoliBriTableDataType, string> = new Map();

	/**
	 * Callbacks of the stateless table. The selection is reported through `emitSelectionChange`, the
	 * adjusted header cells are kept by the `changeheadercells` listener.
	 */
	private readonly statelessOn = {
		onSort: (_event: MouseEvent, { key }: SortEventPayload) => {
			const headerCell = findHeaderCell(this.headers, key);
			if (headerCell) {
				const sortData = changeCellSort(this.sortData, headerCell, this.allowMultiSort);
				if (sortData) {
					this.sortData = sortData;
					this.updateSortedData();
				}
			}
		},
	};

	private readonly handlePagination: KoliBriPaginationButtonCallbacks = {
		onClick: (event: Event, page: number) => {
			if (typeof this.pagination._on?.onClick === 'function') {
				this.pagination._on.onClick(event, page);
			}
			this.pagination = { ...this.pagination, _page: page };
		},
		onChangePage: (event: Event, page: number) => {
			if (typeof this.pagination._on?.onChangePage === 'function') {
				this.pagination._on.onChangePage(event, page);
			}
			this.pagination = { ...this.pagination, _page: page };
		},
		onChangePageSize: (event: Event, pageSize: number) => {
			if (typeof this.pagination._on?.onChangePageSize === 'function') {
				this.pagination._on.onChangePageSize(event, pageSize);
			}
			this.pagination = { ...this.pagination, _pageSize: pageSize };
		},
	};

	/**
	 * Defines whether to allow multi sort.
	 */
	@Prop() public _allowMultiSort?: AllowMultiSortPropType = undefined;

	@Watch('_allowMultiSort')
	public watchAllowMultiSort(value?: AllowMultiSortPropType): void {
		this.applyProp(allowMultiSortProp, value, (v) => {
			this.allowMultiSort = v;
		});
	}

	/**
	 * References an external element by ID that serves as the accessible label for this table.
	 * The component resolves the IDs and sets them as element references (`ariaLabelledByElements`)
	 * on the native `<table>` inside the shadow root, because IDREF attributes cannot cross that
	 * boundary. Desktop screen readers (NVDA, JAWS with Chrome/Firefox) follow the references;
	 * VoiceOver and TalkBack do not — use `_label` instead.
	 */
	@Prop() public _ariaLabelledby?: AriaLabelledbyPropType = undefined;

	@Watch('_ariaLabelledby')
	public watchAriaLabelledby(value?: AriaLabelledbyPropType): void {
		this.resolveExternalLabel(value);
	}

	/**
	 * Defines the primary table data.
	 */
	@Prop() public _data!: TableDataPropType;

	@Watch('_data')
	public watchData(value?: TableDataPropType): void {
		this.applyProp(tableDataProp, value, (rows) => {
			this.data = rows;
			setTimeout(this.updateSortedData);
		});
	}

	/**
	 * Defines the data for the table footer.
	 */
	@Prop() public _dataFoot?: TableDataFootPropType = undefined;

	@Watch('_dataFoot')
	public watchDataFoot(value?: TableDataFootPropType): void {
		this.applyProp(tableDataFootProp, value, (rows) => {
			this.setRenderProp('dataFoot', rows);
			setTimeout(this.updateSortedData);
		});
	}

	/**
	 * Defines the fixed number of columns from start and end of the table
	 */
	@Prop() public _fixedCols?: FixedColsPropType = undefined;

	@Watch('_fixedCols')
	public watchFixedCols(value?: FixedColsPropType): void {
		this.applyFixedCols(value);
	}

	/**
	 * Enables the settings menu if true (default: false).
	 */
	@Prop() public _hasSettingsMenu?: HasSettingsMenuPropType = undefined;

	@Watch('_hasSettingsMenu')
	public watchHasSettingsMenu(value?: HasSettingsMenuPropType): void {
		this.applyHasSettingsMenu(value);
	}

	/**
	 * Defines the horizontal and vertical table headers.
	 */
	@Prop() public _headers!: TableHeadersPropType;

	@Watch('_headers')
	public watchHeaders(value?: TableHeadersPropType): void {
		this.applyProp(tableStatefulHeadersProp, value, (headers) => {
			// Adjusted header cells and the current sort fit only the same columns. A new object with the same
			// keys (common with inline headers in React) keeps both; resetSort() re-reads the declared sort.
			// The first headers always apply: keyless header cells would be read as unchanged by their keys.
			const firstHeaders = !this.headers.horizontal?.length && !this.headers.vertical?.length;
			if (firstHeaders || headerKeysChanged(this.headers, headers)) {
				this.adjustedHeaderCells = undefined;
				this.initializeSort(headers);
				setTimeout(() => this.updateSortedData());
			} else if (redeclaresActiveSort(headers, this.sortData)) {
				/* A non-structural re-set that re-declares the direction of the active sort replaces it. */
				this.initializeSort(headers);
				setTimeout(() => this.updateSortedData());
			}
			if (hasHeadersInBothDirections(headers)) {
				this.disableSort = true;
				devHint(
					`Table: You can not sort the table data, if horizontal and vertical headers are defined at the same time. (https://github.com/public-ui/kolibri/issues/2372)`,
				);
			}
			this.headers = headers;
		});
	}

	/**
	 * Defines the visible or semantic label of the component (e.g. aria-label, label, headline, caption, summary, etc.).
	 */
	@Prop() public _label!: LabelLangSegmentsPropType;

	@Watch('_label')
	public watchLabel(value?: LabelLangSegmentsPropType): void {
		this.applyLabel(value);
	}

	/**
	 * Wether the table shows a loading spinner (default: false).
	 */
	@Prop() public _loading?: TableLoadingPropType = undefined;

	@Watch('_loading')
	public watchLoading(value?: TableLoadingPropType): void {
		this.applyLoading(value);
	}

	/**
	 * Defines the callback functions for table events.
	 */
	@Prop() public _on?: TableStatefulCallbacksPropType = undefined;

	@Watch('_on')
	public watchOn(value?: TableStatefulCallbacksPropType): void {
		this.applyProp(tableStatefulCallbacksProp, value, (v) => {
			this.statefulOn = v;
		});
	}

	/**
	 * Defines whether to show the data distributed over multiple pages.
	 */
	@Prop() public _pagination?: boolean | Stringified<KoliBriTablePaginationProps> = undefined;

	@Watch('_pagination')
	public watchPagination(value?: boolean | Stringified<KoliBriTablePaginationProps>): void {
		this.showPagination = isTablePaginationShown(value);
		this.applyProp(tablePaginationProp, value, (v) => {
			this.pagination = v;
		});
	}

	/**
	 * Controls the position of the pagination.
	 */
	@Prop() public _paginationPosition?: PaginationPositionPropType = 'bottom';

	@Watch('_paginationPosition')
	public watchPaginationPosition(value?: PaginationPositionPropType): void {
		this.applyProp(paginationPositionProp, value, (v) => {
			this.paginationPosition = v;
		});
	}

	/**
	 * Defines how rows can be selected and the current selection.
	 */
	@Prop() public _selection?: TableSelectionPropType = undefined;

	@Watch('_selection')
	public watchSelection(value?: TableSelectionPropType): void {
		this.applySelection(value);
	}

	/**
	 * Defines which variant should be used for presentation.
	 */
	@Prop() public _variant?: VariantClassNamePropType = undefined;

	@Watch('_variant')
	public watchVariant(value?: VariantClassNamePropType): void {
		this.applyVariant(value);
	}

	/**
	 * Returns the selected rows.
	 */
	@Method()
	public getSelection(): Promise<KoliBriTableDataType[] | null> {
		return Promise.resolve(this.getSelectedData((this.getRenderProp('selection') || undefined)?.selectedKeys || []));
	}

	/**
	 * Resets the sort state to the default values defined in the `_headers` prop.
	 */
	@Method()
	public resetSort(): Promise<void> {
		this.initializeSort(this.headers);
		this.updateSortedData();
		return Promise.resolve();
	}

	public componentWillLoad(): void {
		this.applyOn(this.statelessOn);
		// The watchers apply the props. If the external label element is already in the DOM, the first
		// render already resolves it and the assistive technology reads the correct name from the start.
		this.watchAllowMultiSort(this._allowMultiSort);
		this.watchAriaLabelledby(this._ariaLabelledby);
		this.watchData(this._data);
		this.watchDataFoot(this._dataFoot);
		this.watchFixedCols(this._fixedCols);
		this.watchHasSettingsMenu(this._hasSettingsMenu);
		this.watchHeaders(this._headers);
		this.watchLabel(this._label);
		this.watchLoading(this._loading);
		this.watchOn(this._on);
		this.watchPagination(this._pagination);
		this.watchPaginationPosition(this._paginationPosition);
		this.watchSelection(this._selection);
		this.watchVariant(this._variant);
	}

	public componentDidLoad(): void {
		// Re-resolve after mount to avoid depending on timer-based retries.
		if (!this.externalLabelElements.length) {
			this.resolveExternalLabel(this._ariaLabelledby);
		}
		this.observeScrollContainer();
	}

	/** Derives the displayed rows, the header cells and the paginations before every render. */
	public componentWillRender(): void {
		const pageSize = this.showPagination ? this.getDisplayedPageSize() : this.sortedData.length;
		const { rows, end } = selectDisplayedData(this.sortedData, pageSize, this.getDisplayedPage(pageSize));
		this.pageEndSlice = end;
		this.applyData(rows);
		this.applyHeaders(this.buildHeaderCells());
		this.syncPagination('top', this._paginationPosition === 'top' || this._paginationPosition === 'both');
		this.syncPagination('bottom', this._paginationPosition === 'bottom' || this._paginationPosition === 'both');
	}

	public componentDidRender(): void {
		this.updateScrollbarState();
		this.syncTableItems();
		this.paginationItems.top?.sync();
		this.paginationItems.bottom?.sync();
	}

	public disconnectedCallback(): void {
		this.teardownTable();
		this.paginationItems.top?.destroy();
		this.paginationItems.bottom?.destroy();
	}

	/**
	 * Keeps the adjusted header cells before the stateless table applies them: applying them renders,
	 * and every render derives the header cells from the adjusted ones.
	 */
	@Listen('changeheadercells')
	public onChangeHeaderCells(event: CustomEvent<KoliBriTableHeaderCell[][]>): void {
		this.handleChangeHeaderCells({ ...this.getRenderProp('headers'), horizontal: event.detail });
		this.applyChangedHeaderCells(event);
	}

	@Listen('keydown')
	public onKeydown(event: KeyboardEvent): void {
		this.moveCheckboxFocus(event);
	}

	private initializeSort(headers: KoliBriTableHeaders): void {
		const { sortData, missingKey } = initializeSortFromHeaders(headers, this.allowMultiSort);
		if (missingKey) {
			devHint(`[KolTableStateful] A sortable column requires the 'key' property.`);
		}
		this.sortData = sortData;
	}

	private readonly updateSortedData = (): void => {
		this.sortedData = sortRows(this.data, this.sortData, this.disableSort);
		const sortChangePayload: SortChangeEventPayload = {
			headers: this.getRenderProp('headers'),
			sortedData: this.sortedData,
		};
		this.emitSortChange(sortChangePayload);
	};

	private buildHeaderCells(): KoliBriTableHeaders {
		return buildHeaderCells(this.headers, this.adjustedHeaderCells, this.sortData, this.disableSort, this.allowMultiSort);
	}

	private readonly handleChangeHeaderCells = (headerCells: ChangeHeaderCellsEventPayload): void => {
		this.adjustedHeaderCells = headerCells;
	};

	private getSelectedData(selectedKeys: KoliBriTableSelectionKeys): KoliBriTableDataType[] | null {
		return getSelectedData(this.getRenderProp('selection') || undefined, this.sortedData, selectedKeys);
	}

	/** Keeps the selection and reports the selected rows instead of their keys. */
	protected emitSelectionChange(event: Event, payload: SelectionChangeEventPayload): void {
		const selectedKeys = payload;
		const selection = this.getRenderProp('selection');
		if (selection) {
			this.applySelection({ ...selection, selectedKeys });
			this.renderCount++;
		}
		const selectedData = this.getSelectedData(selectedKeys);
		const onSelectionChange = this.statefulOn[Callback.onSelectionChange];
		if (typeof onSelectionChange === 'function') {
			onSelectionChange(event, selectedData);
		}
		if (this.host) {
			dispatchDomEvent(this.host, KolEvent.selectionChange, selectedData);
		}
	}

	/** Reports changed sorting through `onSortChange` and the `sortchange` event. */
	protected emitSortChange(payload: SortChangeEventPayload): void {
		const onSortChange = this.statefulOn[Callback.onSortChange];

		if (typeof onSortChange === 'function') {
			const customEvent = new CustomEvent(KolEvent.sortChange);
			onSortChange(customEvent, payload);
		}
		if (this.host) {
			dispatchDomEvent(this.host, KolEvent.sortChange, payload);
		}
	}

	/** The page size of the pagination, so that the table shows the rows of the page the pagination shows. */
	private getDisplayedPageSize(): number {
		let options: Option<number>[] = [];
		pageSizeOptionsProp.apply(this.pagination._pageSizeOptions || PAGINATION_OPTIONS, (normalized) => {
			options = normalized;
		});
		return resolvePageSize(this.pagination._pageSize ?? 10, options);
	}

	/** The page the pagination shows: a page beyond its last page shows the last page. */
	private getDisplayedPage(pageSize: number): number {
		const page = this.pagination._page || 1;
		return clampPage(page, pageSize, this.pagination._max || this.data.length) ?? page;
	}

	private getPaginationInput(position: PaginationPosition): PaginationInput {
		const positionLabel = position === 'top' ? translate('kol-pagination-position-top') : translate('kol-pagination-position-bottom');
		return {
			boundaryCount: this.pagination._boundaryCount,
			customClass: this.pagination._customClass,
			hasButtons: this.pagination._hasButtons,
			on: this.handlePagination,
			page: this.pagination._page,
			pageSize: this.pagination._pageSize,
			pageSizeOptions: this.pagination._pageSizeOptions || PAGINATION_OPTIONS,
			siblingCount: this.pagination._siblingCount,
			tooltipAlign: 'bottom',
			max: this.pagination._max || this.data.length,
			label: translate('kol-table-pagination-label', {
				placeholders: {
					label: `${trimLabel(this.getRenderProp('label'))} (${positionLabel})`,
				},
			}),
		};
	}

	/** Creates the pagination of a position when it is rendered, updates it while it stays and drops it with its render. */
	private syncPagination(position: PaginationPosition, atPosition: boolean): void {
		const item = this.paginationItems[position];
		if (this.pageEndSlice > 0 && this.showPagination && atPosition) {
			const input = this.getPaginationInput(position);
			if (item) {
				item.update(input);
			} else {
				const created = createPaginationItem({
					getEventTarget: () => this.host,
					requestRender: () => {
						this.renderCount++;
					},
				});
				created.load(input);
				this.paginationItems[position] = created;
			}
		} else if (item) {
			item.destroy();
			delete this.paginationItems[position];
		}
	}

	private resolveExternalLabel(value?: AriaLabelledbyPropType): void {
		this.externalLabelElements = validateAriaLabelledby(this, this.host, value);
		this.syncTableLabel(this.externalLabelElements);
	}

	private renderTableStatefulFC(): JSX.Element {
		return (
			<TableStatefulFC
				paginationTop={this.paginationItems.top?.getFcProps()}
				paginationBottom={this.paginationItems.bottom?.getFcProps()}
				paginationPosition={this.paginationPosition}
			>
				{this.renderTableStatelessFC()}
			</TableStatefulFC>
		);
	}

	public render(): JSX.Element {
		return (
			// The host keeps the class `kol-table-stateful`, which consumers of the element can select —
			// documented exception to the no-Host-class convention, same as kol-select.
			<Host class="kol-table-stateful">{this.renderTableStatefulFC()}</Host>
		);
	}
}
