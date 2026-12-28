import { Log } from '../../../schema/utils/dev.utils';
import { KolSplitButton } from '../component';

describe('kol-split-button lifecycle before componentWillLoad (#11744)', () => {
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

	it('does not throw when watchers or disconnectedCallback run before componentWillLoad', () => {
		const instance = new KolSplitButton();

		expect(() => {
			instance.watchAccessKey(undefined);
			instance.watchAriaControls(undefined);
			instance.watchAriaDescription(undefined);
			instance.watchAriaExpanded(undefined);
			instance.watchAriaSelected(undefined);
			instance.watchCustomClass(undefined);
			instance.watchDisabled(undefined);
			instance.watchHideLabel(undefined);
			instance.watchIcons(undefined);
			instance.watchLabel(undefined);
			instance.watchName(undefined);
			instance.watchOn(undefined);
			instance.watchShortKey(undefined);
			instance.watchSyncValueBySelector(undefined);
			instance.watchTooltipAlign(undefined);
			instance.watchType(undefined);
			instance.watchValue(undefined);
			instance.watchVariant(undefined);
			instance.disconnectedCallback();
		}).not.toThrow();
	});
});
