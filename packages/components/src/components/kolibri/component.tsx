import type { JSX } from '@stencil/core';
import { Component, h, Host, Prop, Watch } from '@stencil/core';

import { BaseWebComponent } from '../../functional-components/base-web-component';
import { KolibriFC } from '../../functional-components/kolibri/component';
import { translate } from '../../i18n';
import type { LabeledPropType, PropColor, Stringified } from '../../schema';
import type { KolibriApi } from '../../schema/api/kolibri';
import { kolibriPropsConfig } from '../../schema/api/kolibri';
import type { PropsConfigShape, WebComponentInterface } from '../../schema/generic-types';
import { kolibriColorProp, labeledProp } from '../../schema/props';

@Component({
	tag: 'kol-kolibri',
	styleUrls: {
		default: './style.scss',
	},
	shadow: true,
})
export class KolKolibri extends BaseWebComponent<KolibriApi> implements WebComponentInterface<KolibriApi> {
	private readonly translateKolibriLogo = translate('kol-kolibri-logo');

	protected readonly propsConfig: PropsConfigShape = kolibriPropsConfig;

	/**
	 * Defines the color of the logo and label.
	 */
	@Prop()
	public _color?: Stringified<PropColor> = '#003c78';

	@Watch('_color')
	public watchColor(value?: Stringified<PropColor>): void {
		this.applyProp(kolibriColorProp, value);
	}

	/**
	 * Defines whether the component has a label.
	 */
	@Prop()
	public _labeled?: LabeledPropType = true;

	@Watch('_labeled')
	public watchLabeled(value?: LabeledPropType): void {
		this.applyProp(labeledProp, value);
	}

	public componentWillLoad(): void {
		this.watchColor(this._color);
		this.watchLabeled(this._labeled);
	}

	public render(): JSX.Element {
		return (
			<Host>
				<KolibriFC ariaLabel={this.translateKolibriLogo} color={this.getRenderProp('color')} labeled={this.getRenderProp('labeled')} />
			</Host>
		);
	}
}
