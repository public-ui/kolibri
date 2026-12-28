import type { JSX } from '@stencil/core';
import { Component, Element, h, Host } from '@stencil/core';

import type { InputCheckboxVariantPropType } from '../../schema/props';
import { BaseCheckboxWebComponent } from '../input-checkbox/base';

/**
 * The **Switch** component toggles a single state between on and off. It is semantically a checkbox
 * whose native input carries the ARIA role `switch`, and it renders visually as a switch.
 *
 * It reuses the rendering and styling of the switch family: the DOM and the classes match
 * `kol-input-checkbox` with the variant `switch`, so themes style the family once.
 *
 * @slot - The label of the input field.
 * @slot expert - Custom label content, e.g. for rich text or icons. https://public-ui.github.io/docs/concepts/expert-slot
 */
@Component({
	tag: 'kol-switch',
	styleUrls: {
		default: './style.scss',
	},
	shadow: true,
})
export class KolSwitch extends BaseCheckboxWebComponent {
	@Element()
	protected readonly host?: HTMLKolSwitchElement;

	/** Runs here and not in the base, because `host` is only populated in the constructor of the element. */
	public constructor() {
		super();
		this.initFormAssociation('checkbox', this._name);
	}

	protected get idPrefix(): string {
		return 'switch';
	}

	protected get inputRole(): 'switch' {
		return 'switch';
	}

	protected getVariant(): InputCheckboxVariantPropType {
		return 'switch';
	}

	public render(): JSX.Element {
		return <Host>{this.renderCheckboxField()}</Host>;
	}
}
