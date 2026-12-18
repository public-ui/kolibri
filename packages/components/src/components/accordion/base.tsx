import type { JSX } from '@stencil/core';
import { h, Method, Prop, State, Watch } from '@stencil/core';
import { getFeatureFlag } from 'adopted-style-sheets';

import { BaseWebComponent } from '../../internal/functional-components/base-web-component';
import type { CollapsibleApi, CollapsibleBlock, CollapsibleVariant } from '../../internal/functional-components/collapsible/api';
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
import { createCtaRef, delegateClick, delegateFocus } from '../../utils/element-interaction';

/**
 * Decorated base of `kol-accordion` and `kol-details`. Both render `CollapsibleFC`, so this class
 * declares their whole Stencil surface (`@State`, `@Prop`, `@Watch`, `@Method`) and their lifecycle
 * once; Stencil merges the decorated members of a base class into each extending component. The
 * elements declare `@Component`, `@Element`, their `block` and the render call with their variant.
 */
export abstract class BaseCollapsibleWebComponent
	extends BaseWebComponent<CollapsibleApi>
	implements ClickableElement, FocusableElement, WebComponentInterface<CollapsibleApi>
{
	@State()
	public controlId: string = '';

	@State()
	public detailsOpen: boolean = false;

	@State()
	public expanded: boolean = false;

	@State()
	public headingId: string = '';

	@State()
	public transitionMs: number = DEFAULT_COLLAPSIBLE_TRANSITION_MS;

	protected abstract readonly host?: HTMLElement;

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

	/**
	 * Makes the element not focusable and ignore all events.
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
		const collapsibleId = createUniqueId(this.block.replace(/^kol-/, ''));
		this.controlId = createRelatedUniqueId(collapsibleId, 'control');
		this.headingId = createRelatedUniqueId(collapsibleId, 'heading');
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

	/** The BEM block of the element; it also prefixes the ids of the heading and the control. */
	protected abstract get block(): CollapsibleBlock;

	protected renderCollapsibleFC({ contentClass, icons }: Omit<CollapsibleVariant, 'block'>): JSX.Element {
		return (
			<CollapsibleFC
				block={this.block}
				contentClass={contentClass}
				controlId={this.controlId}
				detailsOpen={this.detailsOpen}
				disabled={this.getRenderProp('disabled')}
				expanded={this.expanded}
				handleToggle={this.handleToggle}
				headingId={this.headingId}
				icons={icons}
				label={this.getRenderProp('label')}
				level={this.getRenderProp('level')}
				on={this.getRenderProp('on')}
				open={this.getRenderProp('open')}
				refHeadingButton={this.ctaRef}
				transitionMs={this.transitionMs}
			>
				<slot />
			</CollapsibleFC>
		);
	}
}
