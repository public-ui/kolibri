import type { JSX } from '@stencil/core';
import { Component, Element, h, Host } from '@stencil/core';

import type { CollapsibleBlock } from '../../internal/functional-components/collapsible/api';
import { BaseCollapsibleWebComponent } from '../accordion/base';

/**
 * The **Details** component allows additional information to be initially shown with a short introductory text,
 * which is only fully expanded after the user clicks on an arrow icon.
 *
 * By default, the **Details** component is displayed as a single-line layout element consisting of an arrow icon
 * followed by a short introductory text. The actual content is revealed below after clicking the header area. The arrow icon
 * changes its orientation from **_right_** to **_down_**.
 * The component can also be closed again to hide the content.
 *
 * @slot - The content displayed in the detail description.
 */
@Component({
	tag: 'kol-details',
	styleUrls: {
		default: './style.scss',
	},
	shadow: true,
})
export class KolDetails extends BaseCollapsibleWebComponent {
	@Element()
	protected readonly host?: HTMLKolDetailsElement;

	protected get block(): CollapsibleBlock {
		return 'kol-details';
	}

	public render(): JSX.Element {
		return <Host>{this.renderCollapsibleFC({ contentClass: 'indented-text', icons: 'kolicon-chevron-right' })}</Host>;
	}
}
