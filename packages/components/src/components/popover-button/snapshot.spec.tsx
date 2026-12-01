import { KolPopoverButtonTag } from '../../../internals/src/core/component-names';
import { executeSnapshotTests } from '../../utils/testing';
import { KolPopoverButton } from './component';

executeSnapshotTests(
	KolPopoverButtonTag,
	[KolPopoverButton],
	[
		{ _label: 'Click to toggle' },

		{ _label: 'Click to toggle', _disabled: true },

		{ _label: 'Click to toggle', _icons: 'kolicon-alert-info', _hideLabel: true },

		{ _label: 'Click to toggle', _inline: true },

		{ _label: 'Click to toggle', _popoverAlign: 'top' },

		{ _label: [{ text: 'partly english', lang: 'en' }, { text: ' Label' }] },
	],
);
