import type { ComponentApi, GetStateFn, PropsConfigShape, ResolvedProps, SetStateFn, StateAccess, StrictFields } from '../schema/generic-types';
import type { PropDefinition } from '../schema/props';
import { buildDefaultPropsFromConfig } from './props-from-config';

/**
 * Abstract base class for composable behaviors.
 *
 * A behavior is a reusable unit of logic that lives INSIDE a web component.
 * It manages its own render props but receives state access from its host
 * WC — either a real `StateAccess` or {@link BaseWebComponent.stateLess}
 * for stateless behaviors.
 *
 * Example:
 * ```ts
 * export class TooltipBehavior extends BaseBehavior<TooltipApi> {
 *   // show/hide tooltip, listener syncing, positioning...
 * }
 *
 * // Inside a WC:
 * private readonly tooltip = new TooltipBehavior(this.stateAccess);
 * ```
 *
 * Key rule: a WC has exactly one orchestrator (itself), plus N behaviors.
 * Behaviors must never instantiate other behaviors directly — the WC
 * composes them.
 */
export abstract class BaseBehavior<Api extends ComponentApi> {
	/** Stores validated and normalized property values ready for rendering. */
	private readonly renderProps: StrictFields<ResolvedProps<Api>>;

	/** Writes a value into the web component's reactive Stencil state. */
	protected readonly setState: SetStateFn<Api>;

	/** Reads a value from the web component's reactive Stencil state. */
	protected readonly getState: GetStateFn<Api>;

	/**
	 * @param stateAccess - Bundled setState/getState provided by the web component,
	 *   or {@link BaseWebComponent.stateLess} for stateless behaviors.
	 * @param propsConfig - Property configuration defining required/optional props
	 *   and their default values.
	 */
	protected constructor(stateAccess: StateAccess<Api>, propsConfig: PropsConfigShape) {
		this.setState = stateAccess.setState;
		this.getState = stateAccess.getState;
		this.renderProps = buildDefaultPropsFromConfig(propsConfig) as StrictFields<ResolvedProps<Api>>;
	}

	/**
	 * Applies a prop value through its definition. A behavior has no props config of its own to require
	 * a value. Without a callback the normalized value becomes the render prop named after the
	 * definition.
	 */
	protected applyProp<T>(definition: Pick<PropDefinition<T>, 'apply' | 'propName'>, value: unknown, callback?: (normalized: T) => void): void {
		// The store is typed per render key; the definition carries its key as a plain string.
		const store = this.renderProps as Record<string, unknown>;
		definition.apply(
			value,
			callback ??
				((normalized) => {
					store[definition.propName] = normalized;
				}),
		);
	}

	/**
	 * Stores a validated and normalized property value for rendering.
	 * This is the value the functional component will receive.
	 */
	protected setRenderProp<K extends keyof ResolvedProps<Api>>(key: K, value: StrictFields<ResolvedProps<Api>>[K]): void {
		this.renderProps[key] = value;
	}

	/**
	 * Clears a render prop back to "not set" for a prop without a default. `StrictFields` types the
	 * store as fully populated, so the exception is asserted here once instead of at each call site.
	 */
	protected unsetRenderProp<K extends keyof ResolvedProps<Api>>(key: K): void {
		this.renderProps[key] = undefined as unknown as StrictFields<ResolvedProps<Api>>[K];
	}

	/** Returns the current validated render value for a property. */
	public getRenderProp<K extends keyof ResolvedProps<Api>>(key: K): StrictFields<ResolvedProps<Api>>[K] {
		return this.renderProps[key];
	}
}
