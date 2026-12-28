import type { JSX } from '@stencil/core';
import { Component, h, Host, Prop, Watch } from '@stencil/core';

import { BaseWebComponent } from '../../functional-components/base-web-component';
import { SpinFC } from '../../functional-components/spin/component';
import type { LabelPropType, ShowPropType } from '../../schema';
import type { SpinApi } from '../../schema/api/spin';
import { spinPropsConfig } from '../../schema/api/spin';
import type { PropsConfigShape, WebComponentInterface } from '../../schema/generic-types';
import { labelProp, showProp, spinVariantProp, type SpinVariantType } from '../../schema/props';

@Component({
	tag: 'kol-spin',
	styleUrls: {
		default: './style.scss',
	},
	shadow: true,
})
export class KolSpin extends BaseWebComponent<SpinApi> implements WebComponentInterface<SpinApi> {
	protected readonly propsConfig: PropsConfigShape = spinPropsConfig;

	/**
	 * Defines the visible or semantic label of the component (e.g. aria-label, label, headline, caption, summary, etc.).
	 */
	@Prop()
	public _label?: LabelPropType = undefined;

	@Watch('_label')
	public watchLabel(value?: LabelPropType): void {
		this.applyProp(labelProp, value);
	}

	/**
	 * Makes the element show up.
	 */
	@Prop()
	public _show?: ShowPropType = undefined;

	@Watch('_show')
	public watchShow(value?: ShowPropType): void {
		this.applyProp(showProp, value);
	}

	/**
	 * Defines which variant should be used for presentation.
	 */
	@Prop()
	public _variant?: SpinVariantType = undefined;

	@Watch('_variant')
	public watchVariant(value?: SpinVariantType): void {
		this.applyProp(spinVariantProp, value);
	}

	public componentWillLoad(): void {
		this.watchLabel(this._label);
		this.watchShow(this._show);
		this.watchVariant(this._variant);
	}

	public render(): JSX.Element {
		return (
			<Host>
				<SpinFC show={this.getRenderProp('show')} label={this.getRenderProp('label')} variant={this.getRenderProp('variant')} />
			</Host>
		);
	}
}
