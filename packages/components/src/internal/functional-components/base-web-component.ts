import type { PropDefinition } from '../props';
import type { ComponentApi, InternalOf, PropsConfigShape, ResolvedInputProps, ResolvedProps, StateAccess, StrictFields } from './generic-types';
import { buildDefaultPropsFromConfig } from './props-from-config';

/**
 * Throws when a stateless behavior accidentally attempts to read or write state.
 * Used as the implementation behind {@link BaseWebComponent.stateLess}.
 */
function throwNoStateAccess(): never {
	throw new Error('This behavior does not use component state.');
}

/**
 * Base class for web components that provides type-safe state access and
 * render-prop management. Subclasses are the orchestrators: they hold the
 * `@Prop`/`@State`/`@Watch` declarations, compose behaviors, and feed fully
 * resolved render props to the functional component.
 *
 * Each WC manages two property layers:
 * - **Raw props**: the unprocessed values received from `@Prop`.
 * - **Render props**: the validated and normalized values used for rendering.
 *
 * State access (setState/getState) is provided via {@link stateAccess},
 * which is also passed to composed behaviors ({@link TooltipBehavior}, etc.).
 * Stateless behaviors receive {@link BaseWebComponent.stateLess}.
 */
export abstract class BaseWebComponent<Api extends ComponentApi> {
	/**
	 * Frozen sentinel for behaviors that do not need component state.
	 * Both `setState` and `getState` throw if called, catching accidental
	 * state access at runtime.
	 *
	 * Pass this to a behavior constructor in web components whose
	 * behavior only uses render props (no `@State` fields).
	 */
	public static readonly stateLess: StateAccess<never> = Object.freeze({
		setState: throwNoStateAccess,
		getState: throwNoStateAccess,
	});

	/** Stores unprocessed property values as received from the @Prop. */
	private readonly rawProps: Partial<Record<string, unknown>> = {};

	/** Stores validated and normalized property values ready for rendering. Starts empty and is
	 * seeded from {@link propsConfig} on the first access; `StrictFields` types the steady state. */
	private renderProps: StrictFields<ResolvedProps<Api>> = {} as StrictFields<ResolvedProps<Api>>;
	private requiredPropNames = new Set<string>();
	private renderPropsSeeded = false;
	/**
	 * The defaults and the required-prop names are deterministic per props config and identical for
	 * every instance of the component. Building them once per config instead of once per instance
	 * keeps the seed flat: a page with hundreds of elements walked the whole config per element.
	 */
	private static readonly defaultsCache = new WeakMap<PropsConfigShape, Record<string, unknown>>();
	private static readonly requiredCache = new WeakMap<PropsConfigShape, Set<string>>();

	/**
	 * The props config of the concrete component. The store of render props is seeded with its
	 * defaults on the first access, so a `@Watch` handler fired by a prop assignment before
	 * `componentWillLoad` finds the defaults as well (#11449).
	 */
	protected abstract readonly propsConfig: PropsConfigShape;

	/** Writes a value into the web component's reactive Stencil state. */
	protected readonly setState = <K extends keyof InternalOf<NonNullable<Api['States']>>>(key: K, value: InternalOf<NonNullable<Api['States']>>[K]): void => {
		(this as Record<string, unknown>)[key as string] = value;
	};

	/** Reads a value from the web component's reactive Stencil state. */
	protected readonly getState = <K extends keyof InternalOf<NonNullable<Api['States']>>>(key: K): InternalOf<NonNullable<Api['States']>>[K] => {
		return (this as Record<string, unknown>)[key as string] as InternalOf<NonNullable<Api['States']>>[K];
	};

	/**
	 * Bundled state access for passing to behaviors.
	 */
	protected readonly stateAccess: StateAccess<Api> = {
		setState: this.setState,
		getState: this.getState,
	};

	/**
	 * Seeds the render-prop store from the props config: every prop with its configured default and
	 * the set of required prop names. The first access to a render prop seeds it, so a watcher run
	 * before `componentWillLoad` works against the defaults and its writes are kept.
	 */
	private seedRenderProps(): void {
		if (this.renderPropsSeeded) {
			return;
		}
		this.renderPropsSeeded = true;
		let defaults = BaseWebComponent.defaultsCache.get(this.propsConfig);
		if (defaults === undefined) {
			defaults = buildDefaultPropsFromConfig(this.propsConfig) as Record<string, unknown>;
			BaseWebComponent.defaultsCache.set(this.propsConfig, defaults);
		}
		// Shallow copy: instances replace normalized values wholesale; the defaults themselves are
		// treated as immutable and shared.
		// Deep copy: every instance receives its own defaults, exactly like the per-instance walk
		// built them — a shallow spread shares object-valued defaults between instances, which let
		// one element's writes leak into another (16 snapshot breaks in the unit suite).
		this.renderProps = structuredClone(defaults) as StrictFields<ResolvedProps<Api>>;
		let required = BaseWebComponent.requiredCache.get(this.propsConfig);
		if (required === undefined) {
			required = new Set((this.propsConfig.required ?? []).map((definition) => definition.propName));
			BaseWebComponent.requiredCache.set(this.propsConfig, required);
		}
		this.requiredPropNames = required;
	}

	/**
	 * Whether the props config lists a prop under `required`. Requiredness is a property of the
	 * component, so it comes from the config slot — the prop definition itself stays neutral.
	 * {@link applyProp} reads it for the watchers; a composed item takes it for its own apply point.
	 */
	protected isRequired(key: string): boolean {
		this.seedRenderProps();
		return this.requiredPropNames.has(key);
	}

	/**
	 * Applies a prop value through its definition with the requiredness from the props config. Without
	 * a callback the normalized value becomes the render prop named after the definition.
	 */
	protected applyProp<T>(definition: Pick<PropDefinition<T>, 'apply' | 'propName'>, value: unknown, callback?: (normalized: T) => void): void {
		this.seedRenderProps();
		// The store is typed per render key; the definition carries its key as a plain string.
		const store = this.renderProps as Record<string, unknown>;
		definition.apply(
			value,
			callback ??
				((normalized) => {
					store[definition.propName] = normalized;
				}),
			this.isRequired(definition.propName),
		);
	}

	/**
	 * Stores an unprocessed property value before validation.
	 * Useful for comparisons in watch handlers to detect actual changes.
	 */
	protected setRawProp<K extends keyof ResolvedInputProps<Api>>(key: K, value: ResolvedInputProps<Api>[K] | undefined): void {
		this.rawProps[key as string] = value;
	}

	/** Returns the last stored raw (unprocessed) value for a property. */
	protected getRawProp<K extends keyof ResolvedInputProps<Api>>(key: K): ResolvedInputProps<Api>[K] | undefined {
		return this.rawProps[key as string] as ResolvedInputProps<Api>[K] | undefined;
	}

	/**
	 * Stores a validated and normalized property value for rendering.
	 * This is the value the functional component will receive.
	 */
	protected setRenderProp<K extends keyof ResolvedProps<Api>>(key: K, value: StrictFields<ResolvedProps<Api>>[K]): void {
		this.seedRenderProps();
		this.renderProps[key] = value;
	}

	/**
	 * Clears a render prop back to "not set" so the functional component renders no attribute for
	 * it.
	 *
	 * The seeding gives every prop its configured default, but a few props must be absent rather
	 * than carry that default — `tabIndex` on a natively focusable element would otherwise emit
	 * `tabindex="0"` and pin it into the document tab order. `StrictFields` types the store as
	 * fully populated, which holds for every other prop, so the exception is asserted here once
	 * instead of at each call site.
	 */
	protected unsetRenderProp<K extends keyof ResolvedProps<Api>>(key: K): void {
		this.seedRenderProps();
		this.renderProps[key] = undefined as unknown as StrictFields<ResolvedProps<Api>>[K];
	}

	/** Returns the current validated render value for a property. */
	public getRenderProp<K extends keyof ResolvedProps<Api>>(key: K): StrictFields<ResolvedProps<Api>>[K] {
		this.seedRenderProps();
		return this.renderProps[key];
	}
}
