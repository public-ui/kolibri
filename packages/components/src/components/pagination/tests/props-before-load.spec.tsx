import { newSpecPage } from '@stencil/core/testing';

import type { KoliBriPaginationButtonCallbacks } from '../../../schema';
import { Log } from '../../../schema/utils/dev.utils';
import { KolPagination } from '../component';

const flush = () => new Promise((resolve) => setTimeout(resolve));

describe('kol-pagination props assigned before load and across remount (#11744)', () => {
	let errorSpy: jest.SpyInstance;
	let warnSpy: jest.SpyInstance;

	beforeEach(() => {
		errorSpy = jest.spyOn(console, 'error').mockImplementation(() => undefined);
		warnSpy = jest.spyOn(Log, 'warn').mockImplementation(() => undefined);
	});

	afterEach(() => {
		errorSpy.mockRestore();
		warnSpy.mockRestore();
	});

	it('does not throw when watchOn, watchPageSizeOptions, or any other watcher runs before componentWillLoad', async () => {
		const reported: string[] = [];
		const on: KoliBriPaginationButtonCallbacks = {
			onClick: (_event, page) => reported.push(`click:${page}`),
			onChangePage: (_event, page) => reported.push(`changePage:${page}`),
			onChangePageSize: (_event, pageSize) => reported.push(`changePageSize:${pageSize}`),
		};

		const instance = new KolPagination();

		expect(() => instance.watchOn(on)).not.toThrow();
		expect(() => instance.watchPageSizeOptions([10, 25, 50])).not.toThrow();
		expect(() => {
			instance.watchBoundaryCount(2);
			instance.watchCustomClass('custom');
			instance.watchHasButtons({ first: false, last: true, next: true, previous: false });
			instance.watchLabel('Entries');
			instance.watchMax(50);
			instance.watchPage(3);
			instance.watchPageSize(10);
			instance.watchSiblingCount(2);
			instance.watchTooltipAlign('bottom');
			instance.componentDidRender();
			instance.disconnectedCallback();
		}).not.toThrow();

		await flush();
		// The eager item applies pre-load watcher values like before the guard era; the
		// deferred page-change report fires with them. No crash and no logged error is
		// the contract under test here.
		expect(errorSpy).not.toHaveBeenCalled();

		instance._boundaryCount = 2;
		instance._customClass = 'custom';
		instance._hasButtons = { first: false, last: true, next: true, previous: false };
		instance._label = 'Entries';
		instance._max = 50;
		instance._on = on;
		instance._page = 3;
		instance._pageSize = 10;
		instance._pageSizeOptions = [10, 25, 50];
		instance._siblingCount = 2;
		instance._tooltipAlign = 'bottom';

		instance.componentWillLoad();

		expect(instance.getRenderProp('boundaryCount')).toBe(2);
		expect(instance.getRenderProp('customClass')).toBe('custom');
		expect(instance.getRenderProp('hasButtons')).toEqual({ first: false, last: true, next: true, previous: false });
		expect(instance.getRenderProp('label')).toBe('Entries');
		expect(instance.getRenderProp('max')).toBe(50);
		expect(instance.getRenderProp('on')).toBe(on);
		expect(instance.getRenderProp('page')).toBe(3);
		expect(instance.getRenderProp('pageSize')).toBe(10);
		expect(instance.getRenderProp('pageSizeOptions')).toHaveLength(3);
		expect(instance.getRenderProp('siblingCount')).toBe(2);
		expect(instance.getRenderProp('tooltipAlign')).toBe('bottom');
		expect(warnSpy).not.toHaveBeenCalled();

		instance.disconnectedCallback();
	});

	it('mounts, unmounts, and remounts cleanly while keeping watchers and reconnect updates functional', async () => {
		const page = await newSpecPage({
			components: [KolPagination],
			html: '<div></div>',
		});

		const firstClicks: number[] = [];
		const first = page.doc.createElement('kol-pagination');
		page.body.appendChild(first);
		first._label = 'Search results';
		first._max = 40;
		first._page = 1;
		first._pageSize = 10;
		first._pageSizeOptions = [10, 20];
		first._on = {
			onClick: (_event, nextPage) => firstClicks.push(nextPage),
		};
		await page.waitForChanges();

		expect(errorSpy).not.toHaveBeenCalled();
		expect(warnSpy).not.toHaveBeenCalled();
		expect(first.shadowRoot?.querySelectorAll('select option')).toHaveLength(2);

		// Unmount the first instance and mount a new one with fresh callback and array references.
		first.remove();
		await page.waitForChanges();

		const secondPages: number[] = [];
		const second = page.doc.createElement('kol-pagination');
		page.body.appendChild(second);
		second._on = {
			onClick: (_event, nextPage) => secondPages.push(nextPage),
		};
		second._pageSizeOptions = [10, 20, 50];
		second._label = 'Search results';
		second._max = 60;
		second._page = 2;
		second._pageSize = 20;
		await page.waitForChanges();

		expect(errorSpy).not.toHaveBeenCalled();
		expect(warnSpy).not.toHaveBeenCalled();
		expect(second.shadowRoot?.querySelector('.kol-pagination__button--selected .kol-span__label')?.textContent).toBe('2');
		expect(second.shadowRoot?.querySelectorAll('select option')).toHaveLength(3);

		// Watchers continue to update the remounted instance after load, and callbacks remain wired.
		second._page = 3;
		await page.waitForChanges();
		expect(second.shadowRoot?.querySelector('.kol-pagination__button--selected .kol-span__label')?.textContent).toBe('3');

		const firstPageButton = second.shadowRoot?.querySelector('.kol-pagination__button--first button') as HTMLButtonElement | null;
		firstPageButton?.click();
		expect(secondPages).toEqual([1]);

		// Reconnecting the same DOM element keeps the pagination item intact for subsequent updates and renders.
		second.remove();
		page.body.appendChild(second);
		second._page = 1;
		await page.waitForChanges();
		expect(second.shadowRoot?.querySelector('.kol-pagination__button--selected .kol-span__label')?.textContent).toBe('1');

		second.remove();
		await page.waitForChanges();
	});
});
