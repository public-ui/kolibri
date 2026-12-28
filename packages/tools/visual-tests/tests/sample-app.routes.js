export const ROUTES = new Map();

const themeName = (process.env.THEME_EXPORT || 'default').toLocaleLowerCase();

/**
 * Actually we support the following options:
 *
 * Axe options:
 * - axe:
 *   - skip: boolean (Default: false)
 *   - skipFailures: boolean (Default: false) – report the violations of the route without failing the test.
 *     Reserved for routes with a known violation that is tracked as a sub-issue of #7452; remove the flag
 *     together with the fix. `color-contrast` fails the test only for the light scheme of the default theme.
 *
 * Snapshot options:
 * - snapshot:
 *   - options:
 *     - maxDiffPixelRatio: number (Default: 0)
 *   - skip: boolean (Default: false)
 *   - forceFullPage: boolean (Default: false) – capture the route as one full-page screenshot instead
 *     of one element screenshot per `data-visual-block` container. Required for routes without blocks:
 *     overlays that extend beyond any block (dialog, drawer, open popover), focus-dependent
 *     content (skip-nav) and deliberate composition tests (scenarios/*, form/basic).
 *   - viewportSize:
 *     - width (Default: 800)
 *     - height (Default: 400)
 *   - waitForTimeout: number (Default: 15000)
 *   - interact: function(page) – runs an interaction on the loaded page (e.g. selecting a table row)
 *     after viewport and media emulation are applied, before any screenshot is captured. Only runs
 *     for the snapshot spec, not for the axe check.
 *
 * There is no per-route option for the reflow pass: blocks that should additionally be captured at
 * 320 px viewport width opt in where they are defined, via SampleBlock's `narrow` prop.
 */

/**
 * Selects a table row and closes the tooltip of its selection input. The tooltip opens with a delay
 * after the click, so without this a screenshot shows it or not depending on the timing. Escape only
 * closes an open tooltip, and it stays closed while the input keeps the focus.
 */
const selectTableRow = async (page, tableTag, inputId) => {
	const selection = page.locator(`${tableTag} .kol-table__selection:has(input#${inputId})`);
	const tooltip = selection.locator('.kol-tooltip__floating');
	await selection.locator('label').click();
	await tooltip.and(page.locator('.show')).waitFor({ state: 'visible' });
	await page.keyboard.press('Escape');
	await tooltip.waitFor({ state: 'hidden' });
};

ROUTES.set('abbr/basic');
ROUTES.set('accordion/basic');
ROUTES.set('accordion/headlines');
ROUTES.set('alert/basic');
ROUTES.set('alert/card-msg');
ROUTES.set('alert/html', {
	snapshot: {
		skip: true,
	},
});
ROUTES.set('avatar/size');
ROUTES.set('badge/basic');
ROUTES.set('breadcrumb/basic', {
	snapshot: {
		viewportSize: {
			width: 600,
			height: 400,
		},
	},
});
ROUTES.set('button-link/basic');
ROUTES.set('button-link/icons');
ROUTES.set('button/basic');
ROUTES.set('button/icons');
ROUTES.set('button/short-key');
ROUTES.set('card/basic');
ROUTES.set('card/linked');
ROUTES.set('card/headlines');
ROUTES.set('card/image');
ROUTES.set('combobox/basic?noColumns');
ROUTES.set('combobox/open-listbox?open-listbox=true', {
	snapshot: {
		forceFullPage: true,
	},
});
ROUTES.set('details/basic');
ROUTES.set('dialog/basic?show-dialog=blank', {
	snapshot: {
		viewportSize: {
			width: 1920,
			height: 600,
		},
	},
});
ROUTES.set('dialog/basic?show-dialog=card', {
	snapshot: {
		viewportSize: {
			width: 1920,
			height: 600,
		},
	},
});
ROUTES.set('drawer/basic?align=left', {
	snapshot: {
		viewportSize: {
			width: 600,
			height: 400,
		},
	},
});
ROUTES.set('drawer/basic?align=top', {
	snapshot: {
		viewportSize: {
			width: 600,
			height: 400,
		},
	},
});
ROUTES.set('drawer/basic?align=right', {
	snapshot: {
		skip: true,
	},
});
ROUTES.set('drawer/basic?align=bottom', {
	snapshot: {
		skip: true,
	},
});
ROUTES.set('drawer/basic?align=left&closer=true', {
	snapshot: {
		viewportSize: {
			width: 600,
			height: 400,
		},
	},
});
ROUTES.set('form/basic', {
	snapshot: {
		viewportSize: {
			width: 300,
			height: 600,
		},
	},
});
/* The viewport is taller than the block with the rendered error list: Firefox captures blocks taller
   than the viewport by scrolling and stitching, which smears the 1px edges of the error list box. */
ROUTES.set('form/error-list?submitted=true', {
	snapshot: {
		viewportSize: {
			width: 500,
			height: 800,
		},
	},
});
ROUTES.set('form/result?submitted=true', {
	snapshot: {
		viewportSize: {
			width: 500,
			height: 500,
		},
	},
});
// theme-default captures the handout as one page: it is the reference for the tag name transformer
// package (packages/test-tag-name-transformer), which renders the same page with transformed tag names
// and compares. The other themes leave the showcase page out.
if (themeName === 'default') {
	ROUTES.set('handout/basic', {
		snapshot: {
			forceFullPage: true,
		},
	});
}
ROUTES.set('heading/basic', {
	snapshot: {
		viewportSize: {
			width: 250,
			height: 300,
		},
	},
});
ROUTES.set('heading/secondary');
ROUTES.set('icon/font', {
	snapshot: {
		// Breaks when a theme has no custom icon font
		skip: true,
		viewportSize: {
			width: 250,
			height: 345,
		},
	},
});
ROUTES.set('image/basic', {
	snapshot: {
		skip: true,
	},
});
ROUTES.set('input-checkbox/basic?noColumns', {
	snapshot: {
		viewportSize: {
			width: 500,
			height: 0,
		},
	},
});
ROUTES.set('input-checkbox/button?noColumns', {
	snapshot: {
		viewportSize: {
			width: 500,
			height: 0,
		},
	},
});
ROUTES.set('input-checkbox/switch?noColumns', {
	snapshot: {
		viewportSize: {
			width: 500,
			height: 0,
		},
	},
});
ROUTES.set('input-color/basic?noColumns', {
	snapshot: {
		viewportSize: {
			width: 500,
			height: 0,
		},
	},
});
ROUTES.set('input-date/basic?noColumns', {
	snapshot: {
		viewportSize: {
			width: 500,
			height: 0,
		},
	},
});
ROUTES.set('input-email/basic?noColumns', {
	snapshot: {
		viewportSize: {
			width: 500,
			height: 0,
		},
	},
});
ROUTES.set('input-email/counter?noColumns', {
	snapshot: {
		viewportSize: {
			width: 500,
			height: 0,
		},
	},
});
ROUTES.set('input-file/basic?noColumns', {
	snapshot: {
		viewportSize: {
			width: 500,
			height: 0,
		},
	},
});
ROUTES.set('input-file/with-file?noColumns', {
	snapshot: {
		viewportSize: {
			width: 500,
			height: 0,
		},
	},
});
ROUTES.set('input-number/basic?noColumns', {
	snapshot: {
		viewportSize: {
			width: 500,
			height: 0,
		},
	},
});
ROUTES.set('input-number/number-formatter', {
	snapshot: {
		// The sample shows input filtering, which a still image cannot capture; input-number/basic covers the appearance.
		skip: true,
	},
});
ROUTES.set('input-password/basic?noColumns', {
	snapshot: {
		viewportSize: {
			width: 500,
			height: 0,
		},
	},
});
ROUTES.set('input-password/counter?noColumns', {
	snapshot: {
		viewportSize: {
			width: 500,
			height: 0,
		},
	},
});
ROUTES.set('input-password/show-password?noColumns', {
	snapshot: {
		viewportSize: {
			width: 500,
			height: 0,
		},
	},
});
ROUTES.set('input-radio/basic?noColumns', {
	snapshot: {
		viewportSize: {
			width: 500,
			height: 0,
		},
	},
});
ROUTES.set('input-radio/horizontal?noColumns', {
	snapshot: {
		viewportSize: {
			width: 500,
			height: 0,
		},
	},
});
ROUTES.set('input-radio/object?noColumns', {
	snapshot: {
		viewportSize: {
			width: 500,
			height: 0,
		},
	},
});
ROUTES.set('input-range/basic?noColumns', {
	snapshot: {
		viewportSize: {
			width: 500,
			height: 0,
		},
	},
});
ROUTES.set('input-switch/basic?noColumns', {
	snapshot: {
		viewportSize: {
			width: 500,
			height: 0,
		},
	},
});
ROUTES.set('input-text/basic?noColumns');
ROUTES.set('input-text/message-types?noColumns', {
	snapshot: {
		viewportSize: {
			width: 500,
			height: 0,
		},
	},
});
ROUTES.set('input-text/placeholder?noColumns', {
	snapshot: {
		viewportSize: {
			width: 500,
			height: 0,
		},
	},
});
ROUTES.set('input-text/disabled?noColumns', {
	snapshot: {
		viewportSize: {
			width: 500,
			height: 0,
		},
	},
});
ROUTES.set('input-text/readonly?noColumns', {
	snapshot: {
		viewportSize: {
			width: 500,
			height: 0,
		},
	},
});
ROUTES.set('input-text/counter?noColumns', {
	snapshot: {
		viewportSize: {
			width: 500,
			height: 0,
		},
	},
});
ROUTES.set('input-text/access-short-key?noColumns', {
	snapshot: {
		viewportSize: {
			width: 500,
			height: 0,
		},
	},
});
ROUTES.set('input-text/hide-label?noColumns');
ROUTES.set('input-text/hide-msg?noColumns');
ROUTES.set('input-text/text-formatter?noColumns', {
	snapshot: {
		skip: true,
	},
});
ROUTES.set('input-text/smart-button?noColumns', {
	snapshot: {
		viewportSize: {
			width: 500,
			height: 0,
		},
	},
});
ROUTES.set('input-text/expert-slot?noColumns', {
	snapshot: {
		skip: true,
	},
});
ROUTES.set('input-text/select-range?noColumns', {
	snapshot: {
		skip: true,
	},
});
ROUTES.set('input-text/background?noColumns', {
	snapshot: {
		viewportSize: {
			width: 250,
			height: 0,
		},
	},
});
ROUTES.set('input-text/variant?noColumns', {
	snapshot: {
		viewportSize: {
			width: 1000,
			height: 0,
		},
	},
});
ROUTES.set('input-text/clear-button?noColumns', {
	snapshot: {},
});
ROUTES.set('input-toggle-button/basic?noColumns', {
	snapshot: {
		viewportSize: {
			width: 500,
			height: 0,
		},
	},
});
ROUTES.set('kolibri/basic', {
	snapshot: {
		skip: true,
	},
});
ROUTES.set('link-button/basic');
ROUTES.set('link-button/target');
ROUTES.set('link/basic');
ROUTES.set('link/icons');
ROUTES.set('link/image', {
	snapshot: {
		skip: true,
	},
});
ROUTES.set('link/target');
ROUTES.set('link/link-variant');
ROUTES.set('modal/basic?show-dialog=true', {
	snapshot: {
		// The deprecated route wraps the dialog sample, so its snapshot would be identical to `dialog/basic`.
		skip: true,
		viewportSize: {
			width: 1920,
			height: 600,
		},
	},
});
ROUTES.set('nav/aria-current', {
	snapshot: {
		skip: true,
	},
});
ROUTES.set('nav/basic');
ROUTES.set('pagination/basic');
ROUTES.set('pagination/button-visibility');
ROUTES.set('pagination/sibling-boundary');
ROUTES.set('popover-button/basic', {
	snapshot: {
		viewportSize: {
			width: 200,
			height: 220,
		},
	},
});
ROUTES.set('popover-button/inline', {
	snapshot: {
		viewportSize: {
			width: 300,
			height: 420,
		},
	},
});
ROUTES.set('meter/basic');
ROUTES.set('meter/optimum');
ROUTES.set('meter/orientation');
ROUTES.set('progress/basic');
ROUTES.set('quote/basic');
ROUTES.set('quote/block');
ROUTES.set('select/basic?noColumns', {
	snapshot: {
		viewportSize: {
			width: 500,
			height: 0,
		},
	},
});
ROUTES.set('skip-nav/basic', {
	snapshot: {
		forceFullPage: true,
	},
});
ROUTES.set('spin/basic');
ROUTES.set('single-select/basic?noColumns', {
	snapshot: {
		viewportSize: {
			width: 500,
			height: 0,
		},
	},
});
ROUTES.set('single-select/open-listbox?open-listbox=true', {
	snapshot: {
		forceFullPage: true,
	},
});
ROUTES.set('split-button/basic', {
	snapshot: {
		viewportSize: {
			width: 300,
			height: 0,
		},
	},
});
ROUTES.set('table/horizontal-scrollbar', {
	snapshot: {
		viewportSize: {
			width: 800,
			height: 800,
		},
	},
});
ROUTES.set('table/column-alignment', {
	snapshot: {
		viewportSize: {
			width: 800,
			height: 400,
		},
	},
});
ROUTES.set('table/sort-data', {
	snapshot: {
		viewportSize: {
			width: 800,
			height: 400,
		},
		skip: true,
	},
});
ROUTES.set('table/action-columns', {
	snapshot: {
		viewportSize: {
			width: 1000,
			height: 300,
		},
	},
});
ROUTES.set('table/state-columns', {
	snapshot: {
		viewportSize: {
			width: 1000,
			height: 300,
		},
	},
});
ROUTES.set('table/with-footer', {
	snapshot: {
		viewportSize: {
			width: 800,
			height: 360,
		},
	},
});
ROUTES.set('table/with-pagination', {
	snapshot: {
		viewportSize: {
			width: 800,
			height: 740,
		},
	},
});
ROUTES.set('table/pagination-position', {
	snapshot: {
		viewportSize: {
			width: 800,
			height: 400,
		},
		skip: true,
	},
});
ROUTES.set('table/complex-headers', {
	snapshot: {
		viewportSize: {
			width: 800,
			height: 400,
		},
	},
});
ROUTES.set('table/non-hidable-columns', {
	snapshot: {
		viewportSize: {
			width: 800,
			height: 235,
		},
	},
});
ROUTES.set('table/stateful-with-selection', {
	snapshot: {
		viewportSize: {
			width: 800,
			height: 509,
		},
	},
});
ROUTES.set('table/stateful-with-selection?selected=T-02', {
	snapshot: {
		viewportSize: {
			width: 800,
			height: 509,
		},
		/* Selects a second row beside the sample's initial selection, so the snapshot covers the
		   interactive selection state instead of only the state the sample renders by itself. */
		interact: async (page) => {
			await selectTableRow(page, 'kol-table-stateful', 'T-02');
		},
	},
});
ROUTES.set('table/stateful-with-single-selection', {
	snapshot: {
		viewportSize: {
			width: 800,
			height: 370,
		},
	},
});
ROUTES.set('table/stateful-with-single-selection?selected=T-02', {
	snapshot: {
		viewportSize: {
			width: 800,
			height: 370,
		},
		/* Moves the sample's initial selection to another row, so the snapshot covers the interactive
		   selection state instead of only the state the sample renders by itself. */
		interact: async (page) => {
			await selectTableRow(page, 'kol-table-stateful', 'T-02');
		},
	},
});
ROUTES.set('table/stateless-with-selection', {
	snapshot: {
		viewportSize: {
			width: 800,
			height: 495,
		},
	},
});
ROUTES.set('table/stateless-with-selection?selected=AAA1001', {
	snapshot: {
		viewportSize: {
			width: 800,
			height: 495,
		},
		/* Selects a row beside the sample's initial selection, so the snapshot covers the interactive
		   selection state instead of only the state the sample renders by itself. */
		interact: async (page) => {
			await selectTableRow(page, 'kol-table-stateless', 'AAA1001');
		},
	},
});
ROUTES.set('table/stateless-with-single-selection', {
	snapshot: {
		viewportSize: {
			width: 800,
			height: 370,
		},
	},
});
ROUTES.set('table/stateless-with-single-selection?selected=AAA1002', {
	snapshot: {
		viewportSize: {
			width: 800,
			height: 370,
		},
		/* Selects a row, so the snapshot covers the interactive selection state instead of only the
		   state the sample renders by itself. */
		interact: async (page) => {
			await selectTableRow(page, 'kol-table-stateless', 'AAA1002');
		},
	},
});
ROUTES.set('table/stateless', {
	snapshot: {
		viewportSize: {
			width: 800,
			height: 400,
		},
		skip: true,
	},
});
ROUTES.set('table/sticky-cols', {
	snapshot: {
		viewportSize: {
			width: 1000,
			height: 1000,
		},
	},
});
ROUTES.set('table/variant', {
	snapshot: {
		viewportSize: {
			width: 1000,
			height: 500,
		},
	},
});
ROUTES.set('table/empty', {
	snapshot: {
		// the empty table renders no visible box – element screenshots would fail with zero size
		forceFullPage: true,
		viewportSize: {
			width: 1000,
			height: 0,
		},
	},
});
ROUTES.set('table/stateful-async', {
	snapshot: {
		// loading state only (50s async delay) – the block container collapses to zero height
		forceFullPage: true,
		viewportSize: {
			width: 1000,
			height: 0,
		},
	},
});
ROUTES.set('table/stateless-async', {
	snapshot: {
		// The sample resolves its data after 5s, so the block would only ever show the pagination bar –
		// and would flip to the fully rendered table whenever the runner needs longer than that.
		skip: true,
	},
});
ROUTES.set('tabs/basic');
ROUTES.set('tabs/create-button');
ROUTES.set('tabs/icons-only', {
	snapshot: {
		viewportSize: {
			width: 200,
			height: 0,
		},
	},
});
ROUTES.set('textarea/adjust-height');
ROUTES.set('textarea/basic?noColumns', {
	snapshot: {
		viewportSize: {
			width: 500,
			height: 0,
		},
	},
});
ROUTES.set('textarea/resize', {
	snapshot: {
		skip: true,
	},
});
ROUTES.set('textarea/rows', {
	snapshot: {
		skip: true,
	},
});
ROUTES.set('textarea/with-counter', {
	snapshot: {
		viewportSize: {
			width: 200,
			height: 0,
		},
	},
});
ROUTES.set('toolbar/basic', {
	snapshot: {
		viewportSize: {
			width: 600,
			height: 0,
		},
	},
});
ROUTES.set('toolbar/disabled', {
	snapshot: {
		viewportSize: {
			width: 300,
			height: 0,
		},
	},
});
ROUTES.set('tree/basic/home', {
	snapshot: {
		viewportSize: {
			width: 300,
			height: 0,
		},
	},
});
ROUTES.set('version/basic', {
	snapshot: {
		viewportSize: {
			width: 150,
			height: 0,
		},
	},
});
ROUTES.set('version/context', {
	snapshot: {
		skip: true,
	},
});
ROUTES.set('scenarios/accordion-components', {
	snapshot: {
		forceFullPage: true,
		viewportSize: {
			width: 200,
			height: 0,
		},
	},
});
ROUTES.set('scenarios/static-form', {
	snapshot: {
		forceFullPage: true,
		skip: true,
	},
});
ROUTES.set('scenarios/disabled-interactive-scenario', {
	snapshot: {
		forceFullPage: true,
		skip: true,
	},
});
ROUTES.set('scenarios/same-height-of-all-interactive-elements', {
	snapshot: {
		forceFullPage: true,
	},
});

ROUTES.set('scenarios/same-height-of-all-form-elements-with-label', {
	snapshot: {
		forceFullPage: true,
	},
});

/* Focus tests */
ROUTES.set('scenarios/focus-elements?component=accordion', {
	snapshot: {
		forceFullPage: true,
		viewportSize: {
			width: 300,
			height: 0,
		},
	},
});
ROUTES.set('scenarios/focus-elements?component=badge', {
	snapshot: {
		forceFullPage: true,
		viewportSize: {
			width: 300,
			height: 0,
		},
	},
});
ROUTES.set('scenarios/focus-elements?component=button', {
	snapshot: {
		forceFullPage: true,
		viewportSize: {
			width: 300,
			height: 0,
		},
	},
});
ROUTES.set('scenarios/focus-elements?component=buttonLink', {
	snapshot: {
		forceFullPage: true,
		viewportSize: {
			width: 300,
			height: 0,
		},
	},
});
ROUTES.set('scenarios/focus-elements?component=card', {
	snapshot: {
		forceFullPage: true,
		viewportSize: {
			width: 300,
			height: 0,
		},
	},
});
ROUTES.set('scenarios/focus-elements?component=combobox', {
	snapshot: {
		forceFullPage: true,
		viewportSize: {
			width: 300,
			height: 0,
		},
	},
});
ROUTES.set('scenarios/focus-elements?component=details', {
	snapshot: {
		forceFullPage: true,
		viewportSize: {
			width: 300,
			height: 0,
		},
	},
});
ROUTES.set('scenarios/focus-elements?component=inputCheckbox', {
	snapshot: {
		forceFullPage: true,
		viewportSize: {
			width: 300,
			height: 0,
		},
	},
});
ROUTES.set('scenarios/focus-elements?component=inputColor', {
	snapshot: {
		forceFullPage: true,
		viewportSize: {
			width: 300,
			height: 0,
		},
	},
});
ROUTES.set('scenarios/focus-elements?component=inputDate', {
	snapshot: {
		forceFullPage: true,
		viewportSize: {
			width: 300,
			height: 0,
		},
	},
});
ROUTES.set('scenarios/focus-elements?component=inputEmail', {
	snapshot: {
		forceFullPage: true,
		viewportSize: {
			width: 300,
			height: 0,
		},
	},
});
ROUTES.set('scenarios/focus-elements?component=inputFile', {
	snapshot: {
		forceFullPage: true,
		viewportSize: {
			width: 300,
			height: 0,
		},
	},
});
ROUTES.set('scenarios/focus-elements?component=inputFileMultiple', {
	snapshot: {
		forceFullPage: true,
		viewportSize: {
			width: 300,
			height: 0,
		},
	},
});
ROUTES.set('scenarios/focus-elements?component=inputNumber', {
	snapshot: {
		forceFullPage: true,
		viewportSize: {
			width: 300,
			height: 0,
		},
	},
});
ROUTES.set('scenarios/focus-elements?component=inputPassword', {
	snapshot: {
		forceFullPage: true,
		viewportSize: {
			width: 300,
			height: 0,
		},
	},
});
ROUTES.set('scenarios/focus-elements?component=inputRadio', {
	snapshot: {
		forceFullPage: true,
		viewportSize: {
			width: 300,
			height: 0,
		},
	},
});
ROUTES.set('scenarios/focus-elements?component=inputRange', {
	snapshot: {
		forceFullPage: true,
		viewportSize: {
			width: 300,
			height: 0,
		},
	},
});
ROUTES.set('scenarios/focus-elements?component=inputText', {
	snapshot: {
		forceFullPage: true,
		viewportSize: {
			width: 300,
			height: 0,
		},
	},
});
ROUTES.set('scenarios/focus-elements?component=link', {
	snapshot: {
		forceFullPage: true,
		viewportSize: {
			width: 300,
			height: 0,
		},
	},
});
ROUTES.set('scenarios/focus-elements?component=linkButton', {
	snapshot: {
		forceFullPage: true,
		viewportSize: {
			width: 300,
			height: 0,
		},
	},
});
ROUTES.set('scenarios/focus-elements?component=select', {
	snapshot: {
		forceFullPage: true,
		viewportSize: {
			width: 300,
			height: 0,
		},
	},
});
ROUTES.set('scenarios/focus-elements?component=selectMultiple', {
	snapshot: {
		forceFullPage: true,
		viewportSize: {
			width: 300,
			height: 0,
		},
	},
});
ROUTES.set('scenarios/focus-elements?component=singleSelect', {
	snapshot: {
		forceFullPage: true,
		viewportSize: {
			width: 300,
			height: 0,
		},
	},
});
ROUTES.set('scenarios/focus-elements?component=popoverButton', {
	snapshot: {
		forceFullPage: true,
		viewportSize: {
			width: 300,
			height: 0,
		},
	},
});
ROUTES.set('scenarios/focus-elements?component=skipNav', {
	snapshot: {
		forceFullPage: true,
		viewportSize: {
			width: 300,
			height: 0,
		},
	},
});
ROUTES.set('scenarios/focus-elements?component=splitButton', {
	snapshot: {
		forceFullPage: true,
		viewportSize: {
			width: 300,
			height: 0,
		},
	},
});
ROUTES.set('scenarios/focus-elements?component=tabs', {
	snapshot: {
		forceFullPage: true,
		viewportSize: {
			width: 300,
			height: 0,
		},
	},
});
ROUTES.set('scenarios/focus-elements?component=textarea', {
	snapshot: {
		forceFullPage: true,
		viewportSize: {
			width: 300,
			height: 0,
		},
	},
});
ROUTES.set('scenarios/focus-elements?component=toolbar', {
	snapshot: {
		forceFullPage: true,
		viewportSize: {
			width: 300,
			height: 0,
		},
	},
});
ROUTES.set('scenarios/focus-elements?component=tree', {
	snapshot: {
		forceFullPage: true,
		viewportSize: {
			width: 300,
			height: 0,
		},
	},
});
ROUTES.set('scenarios/label-lang', {
	snapshot: {},
});
