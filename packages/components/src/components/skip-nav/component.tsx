import type { JSX } from '@stencil/core';
import { Component, Element, h, Host, Method, Prop, State, Watch } from '@stencil/core';

import { BaseWebComponent } from '../../internal/functional-components/base-web-component';
import type { PropsConfigShape, WebComponentInterface } from '../../internal/functional-components/generic-types';
import type { SkipNavApi } from '../../internal/functional-components/skip-nav/api';
import { skipNavPropsConfig } from '../../internal/functional-components/skip-nav/api';
import { SkipNavFC } from '../../internal/functional-components/skip-nav/component';
import type { SkipNavLinkItem } from '../../internal/functional-components/skip-nav/link-item';
import { createSkipNavLinkItem } from '../../internal/functional-components/skip-nav/link-item';
import { labelProp, skipNavLinksProp } from '../../internal/props';
import type { ClickableElement, FocusableElement, KolFocusOptions, LabelPropType, LinkProps, Stringified } from '../../schema';
import { a11yHintLabelingLandmarks } from '../../schema';
import { createCtaRef, delegateClick, delegateFocus } from '../../utils/element-interaction';
import { connectHostEvents, FIELD_EVENTS } from '../../utils/host-events';
import { addNavLabel, removeNavLabel } from '../../utils/unique-nav-labels';

/**
 * The **SkipNav** component renders a hidden navigation that allows keyboard and assistive
 * technology users to skip repetitive navigation sections and jump directly to the main
 * content. It only becomes visible when reached via the Tab key.
 */
@Component({
	tag: 'kol-skip-nav',
	styleUrls: {
		default: './style.scss',
	},
	shadow: true,
})
export class KolSkipNav extends BaseWebComponent<SkipNavApi> implements ClickableElement, FocusableElement, WebComponentInterface<SkipNavApi> {
	@Element()
	protected readonly host?: HTMLKolSkipNavElement;

	@State()
	public linkItems: SkipNavLinkItem[] = [];

	/** Anchor of the first skip link, used as the delegation target for `focus()`. */
	protected readonly ctaRef = createCtaRef<HTMLAnchorElement>();

	protected readonly propsConfig: PropsConfigShape = skipNavPropsConfig;

	/**
	 * Defines the visible or semantic label of the component (e.g. aria-label, label, headline, caption, summary, etc.).
	 */
	@Prop()
	public _label!: LabelPropType;

	@Watch('_label')
	public watchLabel(value?: LabelPropType): void {
		this.applyLabel(value);
	}

	/**
	 * Defines the list of links combined with their labels to render.
	 */
	@Prop()
	public _links!: Stringified<LinkProps[]>;

	@Watch('_links')
	public watchLinks(value?: Stringified<LinkProps[]>): void {
		this.applyLinks(value);
	}

	/**
	 * Sets focus on the internal element.
	 */
	@Method()
	@delegateFocus('ctaRef')
	public focus(options?: KolFocusOptions): Promise<void> {
		// The focus decorator owns the implementation and forwards `options` to `setFocus`; this body only declares the public signature.
		void options;
		return Promise.resolve();
	}

	/**
	 * Clicks the primary interactive element inside this component.
	 */
	@Method()
	@delegateClick('ctaRef')
	public click(): Promise<void> {
		return Promise.resolve();
	}

	public connectedCallback(): void {
		connectHostEvents(this.host, { silenced: FIELD_EVENTS });
	}

	public componentWillLoad(): void {
		this.applyLabel(this._label, true);
		this.watchLinks(this._links);
	}

	public componentDidRender(): void {
		// Keep the host focus-delegation ref in sync with the first link's anchor.
		this.ctaRef(this.linkItems[0]?.getAnchor());
		this.linkItems.forEach((item) => item.syncTooltipListeners());
	}

	public disconnectedCallback(): void {
		this.linkItems.forEach((item) => item.destroy());
		removeNavLabel(this.getRenderProp('label'));
	}

	/**
	 * Keeps the cross-instance nav-label uniqueness registry in sync: the previously rendered
	 * label is unregistered (skipped on the initial pass, so a second instance with the same
	 * label still triggers the duplicate warning), then the validated label is registered.
	 */
	private applyLabel(value: LabelPropType | undefined, initial = false): void {
		if (!initial) {
			removeNavLabel(this.getRenderProp('label'));
		}
		this.applyProp(labelProp, value);
		a11yHintLabelingLandmarks(value);
		addNavLabel(this.getRenderProp('label'));
	}

	private applyLinks(value: Stringified<LinkProps[]> | undefined): void {
		this.applyProp(skipNavLinksProp, value, (links) => {
			this.setRenderProp('links', links);
			this.linkItems.forEach((item) => item.destroy());
			this.linkItems = links.map((link) => createSkipNavLinkItem(link, () => this.host));
		});
	}

	public render(): JSX.Element {
		return (
			<Host>
				<SkipNavFC label={this.getRenderProp('label')} links={this.getRenderProp('links')} linkItems={this.linkItems} />
			</Host>
		);
	}
}
