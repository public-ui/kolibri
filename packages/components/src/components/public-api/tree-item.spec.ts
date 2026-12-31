import type { PublicApiContract } from './contract';
import { describePublicApiContract } from './contract';

/**
 * Pinned public API of `kol-tree-item` (4 props plus `focus()` and `click()`, `expand()`, `collapse()` and
 * `isOpen()`), including the `OpenPropType` alias on `_active`.
 */
const KOL_TREE_ITEM_PUBLIC_API: PublicApiContract = {
	click: {
		kind: 'method',
		type: '',
		required: false,
		doc: 'Clicks the primary interactive element inside this component.',
	},
	focus: {
		kind: 'method',
		type: '',
		required: false,
		doc: 'Focuses the link element.',
	},
	expand: {
		kind: 'method',
		type: '',
		required: false,
		doc: 'Expands the tree item.',
	},
	collapse: {
		kind: 'method',
		type: '',
		required: false,
		doc: 'Collapses the tree item.',
	},
	isOpen: {
		kind: 'method',
		type: '',
		required: false,
		doc: 'Returns whether the tree item is expanded.',
	},
	_active: {
		kind: 'prop',
		type: 'OpenPropType',
		required: false,
		doc: 'If set (to true) the tree item is the active one.',
	},
	_label: {
		kind: 'prop',
		type: 'LabelLangSegmentsPropType',
		required: true,
		doc: 'Defines the visible or semantic label of the component (e.g. aria-label, label, headline, caption, summary, etc.).',
	},
	_open: {
		kind: 'prop',
		type: 'OpenPropType',
		required: false,
		doc: 'Opens/expands the element when truthy, closes/collapses when falsy.',
	},
	_href: {
		kind: 'prop',
		type: 'HrefPropType',
		required: true,
		doc: 'Defines the target URI of the link.',
	},
};

describePublicApiContract({ tag: 'kol-tree-item', component: 'tree-item', pinnedApi: KOL_TREE_ITEM_PUBLIC_API });
