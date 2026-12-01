import type { JSX } from '@stencil/core';
import { Component, h, Host, Prop, Watch } from '@stencil/core';

import { IconFC } from '../../../fc/src/icon/component';
import { BaseWebComponent } from '../../../internals/src/controller/base-web-component';
import type { PropsConfigShape, WebComponentInterface } from '../../../internals/src/controller/generic-types';
import type { IconApi } from '../../../internals/src/controller/icon/api';
import { iconPropsConfig } from '../../../internals/src/controller/icon/api';
import { iconsProp, labelDecorativeProp } from '../../../internals/src/props';
import type { LabelPropType } from '../../../internals/src/schema';

/**
 * The **Icon** component allows icons from included icon fonts to be displayed at any position.
 */
@Component({
	tag: 'kol-icon',
	styleUrls: {
		default: './style.scss',
	},
	shadow: true,
})
export class KolIcon extends BaseWebComponent<IconApi> implements WebComponentInterface<IconApi> {
	protected readonly propsConfig: PropsConfigShape = iconPropsConfig;

	/**
	 * Defines the icon classnames (e.g. `_icons="fa-solid fa-user"`).
	 */
	@Prop()
	public _icons!: string;

	@Watch('_icons')
	public watchIcons(value?: string): void {
		this.applyProp(iconsProp, value);
	}

	/**
	 * Defines the visible or semantic label of the component (e.g. aria-label, label, headline, caption, summary, etc.).
	 */
	@Prop()
	public _label!: LabelPropType;

	@Watch('_label')
	public watchLabel(value?: LabelPropType): void {
		this.applyProp(labelDecorativeProp, value);
	}

	public componentWillLoad(): void {
		this.watchIcons(this._icons);
		this.watchLabel(this._label);
	}

	public render(): JSX.Element {
		return (
			<Host>
				<IconFC icons={this.getRenderProp('icons')} label={this.getRenderProp('label')} />
			</Host>
		);
	}
}
