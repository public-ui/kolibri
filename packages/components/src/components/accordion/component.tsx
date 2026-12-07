import type { JSX } from '@stencil/core';
import { Component, Element, h, Host } from '@stencil/core';

import type { CollapsibleBlock } from '../../internal/functional-components/collapsible/api';
import { BaseCollapsibleWebComponent } from './base';

/**
 * The **Accordion** component is a collapsible menu. Clicking the header area — consisting of an icon and a heading — expands the content to reveal additional information. It is an interactive navigation element designed to present extensive content in a space-saving manner.
 *
 * Accordions are used whenever content associated with a thematic heading needs to be shown or hidden. They allow more detailed information for a heading than would normally be practical, leaving it to the users to decide whether to view that information.
 *
 * @slot - Allows arbitrary HTML to be inserted into the content area of the accordion.
 */
@Component({
	tag: 'kol-accordion',
	styleUrls: {
		default: './style.scss',
	},
	shadow: true,
})
export class KolAccordion extends BaseCollapsibleWebComponent {
	@Element()
	protected readonly host?: HTMLKolAccordionElement;

	protected get block(): CollapsibleBlock {
		return 'kol-accordion';
	}

	public render(): JSX.Element {
		return <Host>{this.renderCollapsibleFC({ icons: this.getRenderProp('open') ? 'kolicon-chevron-down' : 'kolicon-chevron-right' })}</Host>;
	}
}
