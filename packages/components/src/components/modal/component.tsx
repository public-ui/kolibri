import type { JSX } from '@stencil/core';
import { Component, Element, h, Host, Method, Prop, State, Watch } from '@stencil/core';

import type { DialogApi } from '../../internal/functional-components/dialog/api';
import type { WebComponentInterface } from '../../internal/functional-components/generic-types';
import type { KoliBriDialogEventCallbacks, LabelLangSegmentsPropType, WidthPropType } from '../../schema';
import type { ModalVariantPropType } from '../../schema/props';
import { createUniqueId } from '../../utils/dev.utils';
import { connectHostEvents, FIELD_EVENTS } from '../../utils/host-events';
import { BaseDialogWebComponent } from '../dialog/base';

/**
 * The **Modal** component has been superseded by `kol-dialog`, which provides improved accessibility and conforms to the HTML dialog specification. It is still available in version 2 for backwards compatibility.
 *
 * @deprecated Use `kol-dialog` instead.
 * @slot - The modal's contents.
 */
@Component({
	tag: 'kol-modal',
	styleUrls: {
		default: './style.scss',
	},
	shadow: true,
})
/*
 * `_level` and its watcher are deliberately absent: adding them would widen the public API of a
 * deprecated component. The card variant therefore always renders its heading at the default level.
 */
export class KolModal extends BaseDialogWebComponent implements Omit<WebComponentInterface<DialogApi>, '_level' | 'watchLevel'> {
	@Element()
	protected readonly host?: HTMLKolModalElement;

	@State()
	public ariaDescriptionId: string = createUniqueId('aria-description');

	@State()
	public headingId: string = createUniqueId('dialog-heading');

	@State()
	public modal: boolean = true;

	/**
	 * Defines the visible or semantic label of the component (e.g. aria-label, label, headline, caption, summary, etc.).
	 */
	@Prop()
	public _label!: LabelLangSegmentsPropType;

	@Watch('_label')
	public watchLabel(value?: LabelLangSegmentsPropType): void {
		this.applyLabel(value);
	}

	/**
	 * Defines the modal callback functions.
	 */
	@Prop()
	public _on?: KoliBriDialogEventCallbacks = undefined;

	@Watch('_on')
	public watchOn(value?: KoliBriDialogEventCallbacks): void {
		this.applyOn(value);
	}

	/**
	 * Defines the variant of the modal.
	 */
	@Prop()
	public _variant?: ModalVariantPropType = 'blank';

	@Watch('_variant')
	public watchVariant(value?: ModalVariantPropType): void {
		this.applyVariant(value);
	}

	/**
	 * Defines the width of the modal. (max-width: 100%)
	 */
	@Prop()
	public _width?: WidthPropType = '100%';

	@Watch('_width')
	public watchWidth(value?: WidthPropType): void {
		this.applyWidth(value);
	}

	/**
	 * Opens the modal dialog.
	 * @deprecated Use showModal() instead.
	 */
	@Method()
	public async openModal(): Promise<void> {
		await this.showModal();
	}

	/**
	 * Opens the dialog as a modal.
	 */
	@Method()
	public async showModal(): Promise<void> {
		await this.show(true);
	}

	/**
	 * Opens the dialog. Pass true to open as a modal dialog.
	 */
	@Method()
	public show(modal: boolean = false): Promise<void> {
		this.showDialog(modal);
		return Promise.resolve();
	}

	/**
	 * Closes the modal dialog.
	 */
	@Method()
	public close(): Promise<void> {
		this.closeDialog();
		return Promise.resolve();
	}

	/**
	 * Closes the modal dialog.
	 * @deprecated Use close() instead.
	 */
	@Method()
	public async closeModal(): Promise<void> {
		await this.close();
	}

	public connectedCallback(): void {
		connectHostEvents(this.host, { silenced: FIELD_EVENTS });
	}

	public componentWillLoad(): void {
		this.initCardCloseButton();

		this.watchLabel(this._label);
		this.watchOn(this._on);
		this.watchVariant(this._variant);
		this.watchWidth(this._width);
	}

	public componentDidRender(): void {
		this.syncCardCloseTooltipListeners();
	}

	public disconnectedCallback(): void {
		this.teardownDialog();
	}

	protected renderSlot(): JSX.Element {
		return <slot />;
	}

	public render(): JSX.Element {
		return <Host>{this.renderDialogFC()}</Host>;
	}
}
