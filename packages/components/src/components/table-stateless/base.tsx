import type { JSX } from '@stencil/core';
import { forceUpdate, h } from '@stencil/core';

import { BaseWebComponent } from '../../internal/functional-components/base-web-component';
import type { ButtonItem, ButtonItemFcProps, ButtonItemRootAttributes } from '../../internal/functional-components/button/item';
import { createButtonItem } from '../../internal/functional-components/button/item';
import type { PropsConfigShape } from '../../internal/functional-components/generic-types';
import { createItemPool } from '../../internal/functional-components/item-pool';
import type { LinkFCProps } from '../../internal/functional-components/link/component';
import type { LinkItem } from '../../internal/functional-components/link/item';
import { createLinkItem } from '../../internal/functional-components/link/item';
import type { EmbeddedLinkProps } from '../../internal/functional-components/link/resolve-props';
import type { TableStatelessApi } from '../../internal/functional-components/table-stateless/api';
import { tableStatelessPropsConfig } from '../../internal/functional-components/table-stateless/api';
import { TABLE_CAPTION_ID, TableStatelessFC } from '../../internal/functional-components/table-stateless/component';
import type { SelectionTooltipItem, SelectionTooltipRefs } from '../../internal/functional-components/table-stateless/selection-tooltip-item';
import { createTableStatelessSelectionTooltipItem } from '../../internal/functional-components/table-stateless/selection-tooltip-item';
import { createTableSettings } from '../../internal/functional-components/table-stateless/settings';
import { getNumberOfCols, getPrimaryHeaders } from '../../internal/functional-components/table-stateless/table-model';
import type { TableHeaders } from '../../internal/props';
import {
	fixedColsProp,
	hasSettingsMenuProp,
	labelLangSegmentsProp,
	tableCallbacksProp,
	tableDataFootProp,
	tableDataProp,
	tableHeadersProp,
	tableLoadingProp,
	tableSelectionProp,
	variantProp,
} from '../../internal/props';
import type {
	FixedColsPropType,
	HasSettingsMenuPropType,
	InternalButtonProps,
	KoliBriTableCell,
	KoliBriTableDataType,
	KoliBriTableHeaderCell,
	LabelLangSegmentsPropType,
	SelectionChangeEventPayload,
	SortEventPayload,
	TableCallbacksPropType,
	TableDataFootPropType,
	TableDataPropType,
	TableHeadersPropType,
	TableLoadingPropType,
	TableSelectionPropType,
	VariantClassNamePropType,
} from '../../schema';
import { Log } from '../../schema';
import { Callback } from '../../schema/enums';
import { nonce } from '../../utils/dev.utils';
import { getDisabledBehavior, type DisabledBehavior } from '../../utils/disabled-behavior';
import { dispatchDomEvent, KolEvent } from '../../utils/events';

const RESIZE_DEBOUNCE_DELAY = 150;

/**
 * Header cells shown in the settings menu are visible and hidable unless they say otherwise.
 */
const withHeaderCellSettings = (headers: TableHeaders): TableHeaders => {
	if (headers.horizontal.length === 0) {
		return headers;
	}
	return {
		...headers,
		horizontal: headers.horizontal.map((row) =>
			row.map((header) => ({
				...header,
				visible: typeof header.visible === 'boolean' ? header.visible : true,
				hidable: typeof header.hidable === 'boolean' ? header.hidable : true,
			})),
		),
	};
};

/** Keeps the key of every row that is still present and assigns a new one to each new row. */
const createRowKeys = (rows: KoliBriTableDataType[], previous: Map<KoliBriTableDataType, string>): Map<KoliBriTableDataType, string> =>
	new Map(rows.map((row) => [row, previous.get(row) ?? nonce()]));

/**
 * Orchestrator shared by `kol-table-stateless` and `kol-table-stateful`. Both render the same
 * `TableStatelessFC`; the concrete element only declares the Stencil members and delegates from its
 * watchers, listeners and lifecycle hooks.
 *
 * Besides the render props it owns what has a lifecycle: the scroll container's measurements
 * (scrollbar, sticky columns), the row keys, the deferred custom cell rendering and the events.
 */
export abstract class BaseTableStatelessWebComponent extends BaseWebComponent<TableStatelessApi> {
	protected abstract readonly host?: HTMLElement;

	private scrollContainerElement?: HTMLDivElement;
	private tableElement?: HTMLTableElement;
	/** Whether `syncTableLabel` assigned external label elements — the IDL value alone cannot tell, because a written `aria-labelledby` content attribute reflects back into it. */
	private hasExternalTableLabelRefs = false;
	private resizeObserver?: ResizeObserver;
	private resizeDebounceTimeout?: ReturnType<typeof setTimeout>;
	private readonly cellRenderTimeouts = new Map<HTMLElement, ReturnType<typeof setTimeout>>();

	/** The sort buttons and the action buttons, one item per key the table FC renders. */
	private readonly buttonItems = createItemPool<ButtonItem>(
		() => createButtonItem(() => this.host),
		(item) => item.syncListeners(),
		(item) => item.destroy(),
	);

	/** The settings menu with its state, its buttons and its dialog. */
	private readonly settings = createTableSettings(
		() => this.host,
		() => forceUpdate(this),
	);

	/** The action links, one item per key the table FC renders. */
	private readonly linkItems = createItemPool<LinkItem>(
		() =>
			createLinkItem(
				() => forceUpdate(this),
				() => this.host,
			),
		(item) => item.syncListeners(),
		(item) => item.destroy(),
	);

	/** The tooltips of the selection inputs, one item per key the table FC renders. */
	private readonly selectionTooltipItems = createItemPool<SelectionTooltipItem>(
		() => createTableStatelessSelectionTooltipItem(),
		(item) => item.syncListeners(),
		(item) => item.destroy(),
	);

	protected readonly propsConfig: PropsConfigShape = tableStatelessPropsConfig;

	private disabledBehaviorCache?: DisabledBehavior;

	// --- Lifecycle ---

	protected observeScrollContainer(): void {
		if (this.scrollContainerElement && ResizeObserver) {
			this.resizeObserver = new ResizeObserver(this.handleResize);
			this.resizeObserver.observe(this.scrollContainerElement);
		}
		this.updateStickyColsDisabled();
	}

	protected teardownTable(): void {
		this.resizeObserver?.disconnect();
		clearTimeout(this.resizeDebounceTimeout);
		this.cellRenderTimeouts.forEach((timeout) => clearTimeout(timeout));
		this.cellRenderTimeouts.clear();
		this.buttonItems.destroy();
		this.linkItems.destroy();
		this.selectionTooltipItems.destroy();
		this.settings.destroy();
	}

	/** Call from `componentDidRender`: syncs the embedded buttons and links of the last render pass. */
	protected syncTableItems(): void {
		this.buttonItems.endRender();
		this.linkItems.endRender();
		this.selectionTooltipItems.endRender();
		this.settings.sync();
	}

	// --- Prop application ---

	protected applyData(value?: TableDataPropType): void {
		this.applyProp(tableDataProp, value, (rows) => {
			this.setRenderProp('data', rows);
			this.setState('rowKeys', createRowKeys(rows, this.getState('rowKeys')));
		});
	}

	protected applyDataFoot(value?: TableDataFootPropType): void {
		this.applyProp(tableDataFootProp, value);
	}

	protected applyFixedCols(value?: FixedColsPropType): void {
		this.applyProp(fixedColsProp, value);
		this.updateStickyColsDisabled();
	}

	protected applyHasSettingsMenu(value?: HasSettingsMenuPropType): void {
		this.applyProp(hasSettingsMenuProp, value);
	}

	protected applyHeaders(value?: TableHeadersPropType): void {
		this.applyProp(tableHeadersProp, value, (headers) => this.setRenderProp('headers', withHeaderCellSettings(headers)));
	}

	protected applyLabel(value?: LabelLangSegmentsPropType): void {
		this.applyProp(labelLangSegmentsProp, value);
	}

	protected applyLoading(value?: TableLoadingPropType): void {
		this.applyProp(tableLoadingProp, value);
	}

	protected applyOn(value?: TableCallbacksPropType): void {
		this.applyProp(tableCallbacksProp, value);
	}

	protected applySelection(value?: TableSelectionPropType): void {
		this.applyProp(tableSelectionProp, value);
		this.updateStickyColsDisabled();
	}

	protected applyVariant(value?: VariantClassNamePropType): void {
		this.applyProp(variantProp, value);
	}

	/**
	 * Labels the `<table>` by elements outside the shadow root. Plain `aria-labelledby` IDREFs cannot
	 * cross that boundary; element references can. Explicitly set references override the content
	 * attribute, so releasing them (`null`) must restore the attribute for the internal caption
	 * fallback: Chromium drops the coupled attribute on `null`, and a re-render would not rewrite an
	 * unchanged attribute value.
	 */
	protected syncTableLabel(elements?: HTMLElement[]): void {
		if (!this.tableElement) return;
		if ('ariaLabelledByElements' in this.tableElement) {
			if (elements?.length) {
				this.tableElement.ariaLabelledByElements = elements;
				this.hasExternalTableLabelRefs = true;
				Log.debug([this.tableElement, elements, this.tableElement.ariaLabelledByElements]);
			} else if (this.hasExternalTableLabelRefs) {
				this.hasExternalTableLabelRefs = false;
				this.tableElement.ariaLabelledByElements = null;
				this.tableElement.setAttribute('aria-labelledby', TABLE_CAPTION_ID);
			}
		}
	}

	// --- Listeners ---

	/** Arrow up/down cycles the focus through the selection checkboxes in document order. */
	protected moveCheckboxFocus(event: KeyboardEvent): void {
		if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') {
			return;
		}
		const checkboxes = Array.from(this.scrollContainerElement?.querySelectorAll<HTMLInputElement>('.kol-table__selection-input--checkbox') ?? []);
		const focusedElement = this.scrollContainerElement?.querySelector(':focus') as HTMLInputElement;
		let index = checkboxes.indexOf(focusedElement);

		if (index > -1) {
			event.preventDefault();
			const offset = event.key === 'ArrowDown' ? 1 : checkboxes.length - 1;
			index = (index + offset) % checkboxes.length;
			checkboxes[index].focus();
		}
	}

	protected applyChangedHeaderCells(event: CustomEvent<KoliBriTableHeaderCell[][]>): void {
		const updatedHeaders = { ...this.getRenderProp('headers'), horizontal: event.detail };
		this.setRenderProp('headers', updatedHeaders);
		this.setState('settingsChangedCounter', this.getState('settingsChangedCounter') + 1);

		const onChangeHeaderCells = this.getRenderProp('on')[Callback.onChangeHeaderCells];
		if (typeof onChangeHeaderCells === 'function') {
			onChangeHeaderCells(event, updatedHeaders);
		}
	}

	// --- Measurements ---

	/**
	 * Covers both axes: a theme may limit the height of the scroll container, so a table can overflow
	 * vertically without overflowing horizontally. The base styling clips the vertical overflow, so
	 * that axis only counts once a theme makes it scrollable.
	 */
	protected updateScrollbarState(): void {
		if (this.scrollContainerElement) {
			const { clientHeight, clientWidth, scrollHeight, scrollWidth } = this.scrollContainerElement;
			this.setState(
				'hasScrollbar',
				scrollWidth > clientWidth || (scrollHeight > clientHeight && ['auto', 'scroll'].includes(getComputedStyle(this.scrollContainerElement).overflowY)),
			);
		}
	}

	private readonly handleResize = (): void => {
		this.updateScrollbarState();
		clearTimeout(this.resizeDebounceTimeout);
		this.resizeDebounceTimeout = setTimeout(() => {
			this.updateStickyColsDisabled();
		}, RESIZE_DEBOUNCE_DELAY);
	};

	/**
	 * Declared widths of the fixed columns plus the measured width of the selection column, which
	 * is always sticky and sized by CSS.
	 */
	private calculateFixedColsWidth(): number {
		const [fixedLeft, fixedRight] = this.getRenderProp('fixedCols');
		const headers = this.getRenderProp('headers');
		const primaryCells = getPrimaryHeaders(headers).cells;
		const maxCols = getNumberOfCols(headers.horizontal, this.getRenderProp('data'));
		let totalWidth = 0;

		for (let i = 0; i < fixedLeft && i < primaryCells.length; i++) {
			totalWidth += primaryCells[i]?.width ?? 0;
		}
		for (let i = maxCols - fixedRight; i < maxCols && i < primaryCells.length; i++) {
			totalWidth += primaryCells[i]?.width ?? 0;
		}

		if (this.getRenderProp('selection')) {
			const selectionCell = this.scrollContainerElement?.querySelector<HTMLElement>('.kol-table__cell--selection');
			totalWidth += selectionCell?.offsetWidth ?? 0;
		}

		return totalWidth;
	}

	/** Fixed columns that would fill the whole container render unfixed, so the rest stays reachable. */
	private updateStickyColsDisabled(): void {
		if (!this.scrollContainerElement) {
			this.setState('stickyColsDisabled', false);
			return;
		}
		const fixedColsWidth = this.calculateFixedColsWidth();
		this.setState('stickyColsDisabled', fixedColsWidth > 0 && fixedColsWidth >= this.scrollContainerElement.clientWidth);
	}

	// --- Callbacks ---

	/** Reports a changed selection through `onSelectionChange` and the `selectionchange` event. */
	protected emitSelectionChange(event: Event, payload: SelectionChangeEventPayload): void {
		const onSelectionChange = this.getRenderProp('on')[Callback.onSelectionChange];
		if (typeof onSelectionChange === 'function') {
			onSelectionChange(event, payload);
		}
		if (this.host) {
			dispatchDomEvent(this.host, KolEvent.selectionChange, payload);
		}
	}

	/** Reports a clicked sort button through `onSort` and the `sort` event. */
	protected emitSort(event: MouseEvent, payload: SortEventPayload): void {
		const onSort = this.getRenderProp('on')[Callback.onSort];
		if (typeof onSort === 'function' && payload.key) {
			onSort(event, payload);
		}
		if (this.host) {
			dispatchDomEvent(this.host, KolEvent.sort, payload);
		}
	}

	private readonly handleSelectionChange = (event: Event, payload: SelectionChangeEventPayload): void => {
		this.emitSelectionChange(event, payload);
	};

	private readonly handleSort = (event: MouseEvent, payload: SortEventPayload): void => {
		this.emitSort(event, payload);
	};

	/**
	 * Runs a cell's custom `render` function once the cell is in the DOM. Deferred and debounced per
	 * cell, so repeated renders of the table call it only once.
	 */
	private readonly handleRenderCell = (cell: KoliBriTableCell, element?: HTMLElement): void => {
		if (!element) {
			return;
		}
		clearTimeout(this.cellRenderTimeouts.get(element));
		this.cellRenderTimeouts.set(
			element,
			setTimeout(() => {
				this.cellRenderTimeouts.delete(element);
				if (typeof cell.render === 'function') {
					const renderContent = cell.render(element, cell, cell.data, this.getRenderProp('data'));
					if (typeof renderContent === 'string') {
						element.textContent = renderContent;
					}
				}
			}),
		);
	};

	// --- Refs ---

	private readonly refScrollContainer = (element?: HTMLDivElement): void => {
		this.scrollContainerElement = element;
	};

	private readonly refTable = (element?: HTMLTableElement): void => {
		this.tableElement = element;
		this.syncTableLabel(this.getState('externalLabelElements'));
	};

	// --- Render ---

	private readonly getButtonFcProps = (key: string, props: InternalButtonProps, rootAttributes?: ButtonItemRootAttributes): ButtonItemFcProps =>
		this.buttonItems.get(key).getFcProps(props, rootAttributes);

	private readonly renderSettings = (horizontalHeaderCells: KoliBriTableHeaderCell[][]): JSX.Element => this.settings.render(horizontalHeaderCells);

	private readonly getLinkFcProps = (key: string, props: EmbeddedLinkProps): LinkFCProps => this.linkItems.get(key).getFcProps(props);

	private readonly getSelectionTooltipRefs = (key: string, label: string): SelectionTooltipRefs => this.selectionTooltipItems.get(key).getRefs(label);

	/**
	 * The disabled model resolved from the theme feature flag, cached per instance: the flag is a
	 * theme constant, so the lookup against the host's ancestors runs once.
	 */
	/** The disabled model the active theme declares; every render and handler reads it. */
	public get disabledBehavior(): DisabledBehavior {
		this.disabledBehaviorCache ??= getDisabledBehavior(this.host);
		return this.disabledBehaviorCache;
	}

	protected renderTableStatelessFC(): JSX.Element {
		this.buttonItems.beginRender();
		this.linkItems.beginRender();
		this.selectionTooltipItems.beginRender();
		this.settings.beginRender();
		return (
			<TableStatelessFC
				data={this.getRenderProp('data')}
				disabledBehavior={this.disabledBehavior}
				dataFoot={this.getRenderProp('dataFoot')}
				externalLabelElements={this.getState('externalLabelElements')}
				fixedCols={this.getRenderProp('fixedCols')}
				getButtonFcProps={this.getButtonFcProps}
				getLinkFcProps={this.getLinkFcProps}
				getSelectionTooltipRefs={this.getSelectionTooltipRefs}
				renderSettings={this.renderSettings}
				handleRenderCell={this.handleRenderCell}
				handleSelectionChange={this.handleSelectionChange}
				handleSort={this.handleSort}
				hasScrollbar={this.getState('hasScrollbar')}
				hasSettingsMenu={this.getRenderProp('hasSettingsMenu')}
				headers={this.getRenderProp('headers')}
				label={this.getRenderProp('label')}
				loading={this.getRenderProp('loading')}
				on={this.getRenderProp('on')}
				refScrollContainer={this.refScrollContainer}
				refTable={this.refTable}
				rowKeys={this.getState('rowKeys')}
				selection={this.getRenderProp('selection')}
				settingsChangedCounter={this.getState('settingsChangedCounter')}
				stickyColsDisabled={this.getState('stickyColsDisabled')}
				variant={this.getRenderProp('variant')}
			/>
		);
	}
}
