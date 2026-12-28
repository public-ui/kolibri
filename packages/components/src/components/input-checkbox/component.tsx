import type { JSX } from '@stencil/core';
import { Component, Element, h, Host, Prop, Watch } from '@stencil/core';

import type { WebComponentInterface } from '../../internal/functional-components/generic-types';
import type { InputCheckboxApi } from '../../internal/functional-components/input-checkbox/api';
import { indeterminateProp, variantInputCheckboxProp } from '../../internal/props';
import type { IndeterminatePropType } from '../../schema';
import { deprecatedHint } from '../../schema';
import type { InputCheckboxVariantPropType } from '../../schema/props';
import { BaseCheckboxWebComponent } from './base';

/**
 * The **Checkbox** input type generates a rectangular box that can be activated and deactivated by clicking. When activated, a colored checkmark is shown inside the box.
 *
 * @slot - The label of the input field.
 * @slot expert - Custom label content, e.g. for rich text or icons. https://public-ui.github.io/docs/concepts/expert-slot
 */
@Component({
	tag: 'kol-input-checkbox',
	styleUrls: {
		default: './style.scss',
	},
	shadow: true,
})
export class KolInputCheckbox extends BaseCheckboxWebComponent implements WebComponentInterface<InputCheckboxApi> {
	@Element()
	protected readonly host?: HTMLKolInputCheckboxElement;

	/** Runs here and not in the base, because `host` is only populated in the constructor of the element. */
	public constructor() {
		super();
		this.initFormAssociation('checkbox', this._name);
	}

	/**
	 * Puts the checkbox in the indeterminate state, does not change the value of _checked.
	 */
	@Prop({ mutable: true, reflect: true })
	public _indeterminate?: IndeterminatePropType = undefined;

	@Watch('_indeterminate')
	public watchIndeterminate(value?: IndeterminatePropType): void {
		this.applyProp(indeterminateProp, value);
	}

	/**
	 * Defines which variant should be used for presentation.
	 * @deprecated The variants are dedicated components now: use kol-switch for `switch` and kol-toggle-button for `button`.
	 */
	@Prop()
	public _variant?: InputCheckboxVariantPropType = 'default';

	@Watch('_variant')
	public watchVariant(value?: InputCheckboxVariantPropType): void {
		this.applyProp(variantInputCheckboxProp, value);
		if (value === 'switch') {
			deprecatedHint('The _variant="switch" is deprecated. Use the kol-switch component instead.');
		} else if (value === 'button') {
			deprecatedHint('The _variant="button" is deprecated. Use the kol-toggle-button component instead.');
		}
	}

	public componentWillLoad(): void {
		super.componentWillLoad();
		this.watchIndeterminate(this._indeterminate);
		this.watchVariant(this._variant);
	}

	protected get idPrefix(): string {
		return 'input-checkbox';
	}

	protected getVariant(): InputCheckboxVariantPropType {
		return this.getRenderProp('variant');
	}

	protected isIndeterminate(): boolean | undefined {
		return this.getRenderProp('indeterminate');
	}

	protected resetIndeterminate(): void {
		this._indeterminate = false;
	}

	public render(): JSX.Element {
		return <Host>{this.renderCheckboxField()}</Host>;
	}
}
