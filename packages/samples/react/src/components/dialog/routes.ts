import type { Routes } from '../../shares/types';
import { DialogBasic } from './basic';
import { DialogNonModal } from './non-modal';
import { DialogScrollLock } from './scroll-lock';
import { DialogWithAlert } from './with-alert';

export const DIALOG_ROUTES: Routes = {
	dialog: {
		basic: DialogBasic,
		'non-modal': DialogNonModal,
		'scroll-lock': DialogScrollLock,
		'with-alert': DialogWithAlert,
	},
};
