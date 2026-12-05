import type { JSX } from '@stencil/core';
import { Component, Element, h, Host, Prop, State, Watch } from '@stencil/core';

import { translate } from '../../i18n';
import type { AlertApi } from '../../internal/functional-components/alert/api';
import { alertPropsConfig } from '../../internal/functional-components/alert/api';
import { AlertFC } from '../../internal/functional-components/alert/component';
import { BaseWebComponent } from '../../internal/functional-components/base-web-component';
import type { PropsConfigShape, WebComponentInterface } from '../../internal/functional-components/generic-types';
import { TooltipBehavior } from '../../internal/functional-components/tooltip/behavior';
import { alertCallbacksProp, alertProp, alertTypeProp, alertVariantProp, hasCloserProp, labelLangSegmentsProp, levelProp } from '../../internal/props';
import type {
	AlertPropType,
	AlertTypePropType,
	AlertVariantPropType,
	HasCloserPropType,
	HeadingLevel,
	KoliBriAlertEventCallbacks,
	LabelLangSegmentsPropType,
} from '../../schema';
import { createUniqueId } from '../../utils/dev.utils';
import { getDisabledBehavior, type DisabledBehavior } from '../../utils/disabled-behavior';
import { createCtaRef } from '../../utils/element-interaction';
import { dispatchDomEvent, KolEvent } from '../../utils/events';

/**
 * The **Alert** component provides visual feedback to users. It consists of a color-coded container, a heading, content text, and an icon. The icon used and the color scheme depend on the `_type` of the alert.
 *
 * @slot - The content of the notification.
 */
@Component({
	tag: 'kol-alert',
	styleUrls: {
		default: './style.scss',
	},
	shadow: true,
})
export class KolAlert extends BaseWebComponent<AlertApi> implements WebComponentInterface<AlertApi> {
	@Element()
	protected readonly host?: HTMLKolAlertElement;

	@State()
	public headingId: string = createUniqueId('alert-heading');

	@State()
	public closerAriaDescriptionId: string = createUniqueId('closer-description');

	/**
	 * Whether the alert behavior (the `role="alert"` live region) is active. It mirrors the applied
	 * `_alert` value, so the removal after the timeout renders through the state change without an
	 * explicit render call.
	 */
	@State()
	public showAlert = false;

	private alertTimeout?: ReturnType<typeof setTimeout>;

	private readonly translateCloseAlert = translate('kol-close-alert');

	protected readonly closerRef = createCtaRef<HTMLButtonElement>();

	/** The closer is rendered with `ButtonFC` directly, so its tooltip behavior lives in the component. */
	private readonly closerTooltipBehavior = new TooltipBehavior(this.stateAccess);

	protected readonly propsConfig: PropsConfigShape = alertPropsConfig;

	private disabledBehaviorCache?: DisabledBehavior;

	/**
	 * Defines whether the screen-readers should read out the notification.
	 */
	@Prop()
	public _alert?: AlertPropType = false;

	@Watch('_alert')
	public watchAlert(value?: AlertPropType): void {
		this.applyProp(alertProp, value, (v) => {
			this.showAlert = v;
			this.syncAlertEffects(v);
		});
	}

	/**
	 * Defines whether the element can be closed.
	 */
	@Prop()
	public _hasCloser?: HasCloserPropType = false;

	@Watch('_hasCloser')
	public watchHasCloser(value?: HasCloserPropType): void {
		this.applyProp(hasCloserProp, value);
	}

	/**
	 * Defines the visible or semantic label of the component (e.g. aria-label, label, headline, caption, summary, etc.).
	 */
	@Prop()
	public _label?: LabelLangSegmentsPropType = undefined;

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
	 * Defines the event callback functions for closing the alert.
	 */
	@Prop()
	public _on?: KoliBriAlertEventCallbacks = undefined;

	@Watch('_on')
	public watchOn(value?: KoliBriAlertEventCallbacks): void {
		this.applyProp(alertCallbacksProp, value);
	}

	/**
	 * Defines either the type of the component or of the components interactive element.
	 */
	@Prop()
	public _type?: AlertTypePropType = 'default';

	@Watch('_type')
	public watchType(value?: AlertTypePropType): void {
		this.applyProp(alertTypeProp, value);
	}

	/**
	 * Defines which variant should be used for presentation.
	 */
	@Prop()
	public _variant?: AlertVariantPropType = 'msg';

	@Watch('_variant')
	public watchVariant(value?: AlertVariantPropType): void {
		this.applyProp(alertVariantProp, value);
	}

	public componentWillLoad(): void {
		this.watchAlert(this._alert);
		this.watchHasCloser(this._hasCloser);
		this.watchLabel(this._label);
		this.watchLevel(this._level);
		this.watchOn(this._on);
		this.watchType(this._type);
		this.watchVariant(this._variant);

		this.closerTooltipBehavior.componentWillLoad({ label: this.translateCloseAlert });
	}

	public componentDidRender(): void {
		if (this.closerRef.el) {
			this.closerTooltipBehavior.syncListeners(undefined, this.closerRef.el, true);
		}
	}

	public disconnectedCallback(): void {
		this.closerTooltipBehavior.destroy();
		this.syncAlertEffects(false);
	}

	private readonly handleAlertTimeout = (): void => {
		this.watchAlert(false);
	};

	private readonly handleCloserClick = (event: MouseEvent): void => {
		// Closer clicks must not reach listeners on the alert host.
		event.stopPropagation();
		this.closerTooltipBehavior.hideTooltip();
		this.getRenderProp('on').onClose?.(new Event('Close'));
		if (this.host) {
			dispatchDomEvent(this.host, KolEvent.close);
		}
	};

	/**
	 * Keeps the live-region side effects in sync with the active alert state: while `role="alert"`
	 * is active, the device vibrates once (coarse pointers with a prior user gesture only) and a
	 * timeout removes the role after 10 seconds so a recurring value change is announced again.
	 * It runs when the alert state is applied (load, `_alert` watcher, timeout) and on
	 * disconnect, not on every render.
	 *
	 * - https://developer.mozilla.org/de/docs/Web/API/Navigator/vibrate
	 * - https://googlechrome.github.io/samples/vibration/
	 * - Ongoing discussion: https://github.com/public-ui/kolibri/issues/7191
	 */
	private syncAlertEffects(active: boolean): void {
		clearTimeout(this.alertTimeout);
		if (!active) {
			return;
		}

		if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
			const ua = navigator.userActivation;
			const hasGesture = ua?.isActive || ua?.hasBeenActive;
			if (hasGesture && matchMedia('(any-pointer: coarse)').matches) {
				try {
					navigator.vibrate([100, 75, 100, 75, 100]);
				} catch {
					/* no-op */
				}
			}
		}

		this.alertTimeout = setTimeout(() => this.handleAlertTimeout(), 10000);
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
				<AlertFC
					alert={this.showAlert}
					disabledBehavior={this.disabledBehavior}
					handleCloserClick={this.handleCloserClick}
					closerAriaDescriptionId={this.closerAriaDescriptionId}
					hasCloser={this.getRenderProp('hasCloser')}
					headingId={this.headingId}
					label={this.getRenderProp('label')}
					level={this.getRenderProp('level')}
					refCloserButton={this.closerRef}
					refCloserTooltip={this.closerTooltipBehavior.setTooltipElementRef}
					type={this.getRenderProp('type')}
					variant={this.getRenderProp('variant')}
				>
					<slot />
				</AlertFC>
			</Host>
		);
	}
}
