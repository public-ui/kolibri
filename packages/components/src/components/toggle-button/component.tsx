import type { JSX } from '@stencil/core';
import { Component, Element, h, Host } from '@stencil/core';

import type { InputCheckboxVariantPropType } from '../../schema/props';
import { BaseCheckboxWebComponent } from '../input-checkbox/base';

/**
 * The **ToggleButton** component toggles a single state between pressed and not pressed. It is
 * semantically a checkbox whose native input is visually hidden, and it renders visually as a
 * button showing the icon of the current state.
 *
 * It reuses the rendering and styling of the toggle button family: the DOM and the classes match
 * `kol-input-checkbox` with the variant `button`, so themes style the family once.
 *
 * @slot - The label of the input field.
 * @slot expert - Custom label content, e.g. for rich text or icons. https://public-ui.github.io/docs/concepts/expert-slot
 */
@Component({
	tag: 'kol-toggle-button',
	styleUrls: {
		default: './style.scss',
	},
	shadow: true,
})
export class KolToggleButton extends BaseCheckboxWebComponent {
	@Element()
	protected readonly host?: HTMLKolToggleButtonElement;

	/** Runs here and not in the base, because `host` is only populated in the constructor of the element. */
	public constructor() {
		super();
		this.initFormAssociation('checkbox', this._name);
	}

	protected get idPrefix(): string {
		return 'toggle-button';
	}

	protected getVariant(): InputCheckboxVariantPropType {
		return 'button';
	}

	public render(): JSX.Element {
		return <Host>{this.renderCheckboxField()}</Host>;
	}
}
