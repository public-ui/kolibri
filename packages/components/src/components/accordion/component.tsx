import type { JSX } from '@stencil/core';
import { Component, Element, h, Host, Method, Prop, State, Watch } from '@stencil/core';
import { getFeatureFlag } from 'adopted-style-sheets';

import { BaseWebComponent } from '../../internal/functional-components/base-web-component';
import type { CollapsibleApi } from '../../internal/functional-components/collapsible/api';
import { collapsiblePropsConfig } from '../../internal/functional-components/collapsible/api';
import { CollapsibleFC } from '../../internal/functional-components/collapsible/component';
import { createCollapsibleOpenAnimation, DEFAULT_COLLAPSIBLE_TRANSITION_MS } from '../../internal/functional-components/collapsible/open-animation';
import { createCollapsibleToggleHandler } from '../../internal/functional-components/collapsible/toggle-handler';
import type { PropsConfigShape, WebComponentInterface } from '../../internal/functional-components/generic-types';
import { collapsibleCallbacksProp, disabledProp, labelLangSegmentsProp, levelProp, openProp } from '../../internal/props';
import type {
	ClickableElement,
	CollapsibleCallbacksPropType,
	DisabledPropType,
	FocusableElement,
	HeadingLevel,
	KolFocusOptions,
	LabelLangSegmentsPropType,
	OpenPropType,
} from '../../schema';
import { createRelatedUniqueId, createUniqueId } from '../../utils/dev.utils';
import { getDisabledBehavior, type DisabledBehavior } from '../../utils/disabled-behavior';
import { createCtaRef, delegateClick, delegateFocus } from '../../utils/element-interaction';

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
export class KolAccordion extends BaseWebComponent<CollapsibleApi> implements ClickableElement, FocusableElement, WebComponentInterface<CollapsibleApi> {
	@Element()
	protected readonly host?: HTMLKolAccordionElement;

	private readonly accordionId = createUniqueId('accordion');

	@State()
	public controlId: string = createRelatedUniqueId(this.accordionId, 'control');

	@State()
	public detailsOpen: boolean = false;

	@State()
	public expanded: boolean = false;

	@State()
	public headingId: string = createRelatedUniqueId(this.accordionId, 'heading');

	@State()
	public transitionMs: number = DEFAULT_COLLAPSIBLE_TRANSITION_MS;

	/* A disabled `<summary>` stays technically focusable, unlike the `<button disabled>` it replaced.
	   Emptying the ref keeps the public `focus()` and `click()` methods from reaching it. */
	protected readonly ctaRef = createCtaRef<HTMLElement>(() => this.getRenderProp('disabled') === true);

	private hasLoaded = false;

	private readonly openAnimation = createCollapsibleOpenAnimation({
		getTransitionMs: () => this.transitionMs,
		setDetailsOpen: (value) => (this.detailsOpen = value),
		setExpanded: (value) => (this.expanded = value),
	});

	private readonly handleToggle = createCollapsibleToggleHandler({
		getHost: () => this.host,
		getOn: () => this.getRenderProp('on'),
		isDisabled: () => this.getRenderProp('disabled') === true,
		isOpen: () => this.getRenderProp('open') === true,
		setOpen: (open) => (this._open = open),
	});

	protected readonly propsConfig: PropsConfigShape = collapsiblePropsConfig;

	private disabledBehaviorCache?: DisabledBehavior;

	/**
	 * Makes the element non-interactive: it stays focusable and is announced as disabled (aria-disabled), but ignores activation and input.
	 */
	@Prop()
	public _disabled?: DisabledPropType = false;

	@Watch('_disabled')
	public watchDisabled(value?: DisabledPropType): void {
		this.applyProp(disabledProp, value);
	}

	/**
	 * Defines the visible or semantic label of the component (e.g. aria-label, label, headline, caption, summary, etc.).
	 */
	@Prop()
	public _label!: LabelLangSegmentsPropType;

	@Watch('_label')
	public watchLabel(value?: LabelLangSegmentsPropType): void {
		this.applyProp(labelLangSegmentsProp, value);
	}

	/**
	 * Defines which H-level from 1-6 the heading has. 0 specifies no heading and is shown as bold text.
	 */
	@Prop()
	public _level?: HeadingLevel = 0;

	@Watch('_level')
	public watchLevel(value?: HeadingLevel): void {
		this.applyProp(levelProp, value);
	}

	/**
	 * Defines the callback functions for the collapsible.
	 */
	@Prop()
	public _on?: CollapsibleCallbacksPropType<boolean> = undefined;

	@Watch('_on')
	public watchOn(value?: CollapsibleCallbacksPropType<boolean>): void {
		this.applyProp(collapsibleCallbacksProp, value);
	}

	/**
	 * Opens/expands the element when truthy, closes/collapses when falsy.
	 */
	@Prop({ mutable: true, reflect: true })
	public _open?: OpenPropType = false;

	@Watch('_open')
	public watchOpen(value?: OpenPropType): void {
		this.applyProp(openProp, value, (v) => {
			this.setRenderProp('open', v);
			/* The very first pass runs during componentWillLoad: render the final state straight
			   away instead of animating into it. */
			this.openAnimation.syncOpen(v, this.hasLoaded);
		});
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
	 * Triggers a click on the heading toggle button.
	 */
	@Method()
	@delegateClick('ctaRef')
	public click(): Promise<void> {
		return Promise.resolve();
	}

	public componentWillLoad(): void {
		this.transitionMs = getFeatureFlag('collapsibleTransitionMs', this.host) ?? DEFAULT_COLLAPSIBLE_TRANSITION_MS;

		this.watchDisabled(this._disabled);
		this.watchLabel(this._label);
		this.watchLevel(this._level);
		this.watchOn(this._on);
		this.watchOpen(this._open);
	}

	public componentDidLoad(): void {
		this.hasLoaded = true;
	}

	public disconnectedCallback(): void {
		this.openAnimation.dispose();
	}

	/**
	 * The disabled model resolved from the theme feature flag, cached per instance: the flag is a
	 * theme constant, so the lookup against the host's ancestors runs once.
	 */
	/** The disabled model the active theme declares; every render and handler reads it. */
	public get disabledBehavior(): DisabledBehavior {
		this.disabledBehaviorCache ??= getDisabledBehavior(this.host);
		return this.disabledBehaviorCache;
	}

	public render(): JSX.Element {
		return (
			<Host>
				<CollapsibleFC
					block="kol-accordion"
					controlId={this.controlId}
					detailsOpen={this.detailsOpen}
					disabled={this.getRenderProp('disabled')}
					disabledBehavior={this.disabledBehavior}
					expanded={this.expanded}
					handleToggle={this.handleToggle}
					headingId={this.headingId}
					icons={this.getRenderProp('open') ? 'kolicon-chevron-down' : 'kolicon-chevron-right'}
					label={this.getRenderProp('label')}
					level={this.getRenderProp('level')}
					on={this.getRenderProp('on')}
					open={this.getRenderProp('open')}
					refHeadingButton={this.ctaRef}
					transitionMs={this.transitionMs}
				>
					<slot />
				</CollapsibleFC>
			</Host>
		);
	}
}
