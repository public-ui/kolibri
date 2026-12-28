# Skeleton Blueprint Architecture (arc42)

## 1. Introduction and Goals

The skeleton architecture describes how KoliBri web components are built in a highly maintainable and decoupled fashion. It is the binding reference structure for new components.

The architecture is organized into **two layers** plus an optional reusable unit of logic:

- **Web Component (WC)** — the orchestrator. It owns the Stencil lifecycle (`@Prop`/`@State`/`@Watch`/`@Method`), normalizes incoming props, manages reactive state, composes optional Behaviors, and feeds fully resolved render props to the Functional Component.
- **[Behaviors](../src/internal/functional-components/base-behavior.ts)** — optional, composable logic modules (e.g. `TooltipBehavior`). A WC may compose zero or more Behaviors. They manage their own render props but receive state access from their host WC.
- **Functional Component (FC)** — a pure, stateless renderer. It renders solely from the props handed to it and never mutates state.
- **[Schema helpers](../src/internal/props/)** — house prop types, normalization and validation helpers shared across layers.

Primary goals:

- illustrate a minimal separation of concerns for long-term maintainability
- keep the WC as the single orchestrator — no indirection layer between the custom element and the renderer
- factor out only genuinely reusable cross-component logic into Behaviors
- enforce consistent validation and type-safety boundaries
- keep per-prop special treatment to a minimum — validation, defaults and hints are uniform across every component using a prop; deviations are documented exceptions with a reason, not per-component one-offs
- document an end-to-end implementation pipeline that teams can replicate when bootstrapping new components

### Blueprint Layout

The skeleton mirrors the structure recommended for production-ready components. Every web component definition lives in its own folder under `src/components/`, while reusable internals (functional components, behaviors, prop schemas) reside in the shared `src/internal/` directory. Each folder holds a single responsibility to make the pipeline explicit:

```text
src/
├── components/
│   └── <component>/                   # Web component folder — one folder per component
│       ├── component.tsx              # Orchestrator: props, watchers, lifecycle, render
│       ├── snapshot.spec.tsx          # Snapshot test (Jest) — co-located
│       └── <component>.e2e.ts         # Interaction test (Playwright); further files <component>.<topic>.e2e.ts
└── internal/                          # Shared internals
    ├── functional-components/
    │   ├── <component>/               # Component-specific logic
    │   │   ├── api.tsx                # Type definitions + props config
    │   │   └── component.tsx          # Stateless functional component
    │   ├── tooltip/                   # Tooltip behavior + FC
    │   │   ├── api.tsx
    │   │   ├── behavior.ts            # TooltipBehavior
    │   │   └── component.tsx
    │   ├── bem-root-node/             # Single-root BEM wrapper FC
    │   │   └── component.tsx
    │   ├── base-behavior.ts           # Shared behavior base class
    │   ├── base-web-component.ts      # Shared WC base class (orchestrator helpers)
    │   └── generic-types.ts           # Interface contracts
    └── props/                         # Prop types, normalisation and validation
        ├── helpers/
        │   ├── factory.ts             # Prop, SimpleProp, PropDefinition, apply()
        │   └── normalizers.ts         # normalizeString, normalizeInteger, etc.
        ├── label.ts                   # LabelProp
        ├── name.ts                    # NameProp
        ├── show.ts                    # ShowProp
        └── index.ts                   # Re-exports
```

This modular layout is the backbone for the architectural patterns described in the following chapters.

The dependencies point inwards: `src/components/` imports from `src/internal/`, never the other way round. A helper that more than one component uses (e.g. `internal/functional-components/form/controller.ts`, `internal/functional-components/link/aria-current-service.ts`) lives under `src/internal/`, next to the functional component of the component it belongs to. The `boundaries/dependencies` rule in `eslint.config.mjs` enforces this direction.

## 2. Architecture Constraints

- **Stencil** is used for authoring web components with **shadow: true** only (Shadow DOM enabled for style isolation).
- A component that embeds another component inside its own shadow DOM renders that component's **Functional Component** through an item (see §4 Embedded Components).
- Components must compile to framework-agnostic Custom Elements.
- Public API properties use an underscored naming convention (e.g. `_name`) to separate external inputs from internal state.
- Documentation and code follow the `KoliBri` casing and repository conventions.

## 3. Context and Scope

The skeleton lives inside `packages/components` and does not depend on runtime frameworks. External consumers interact through HTML attributes or DOM APIs.

**Shadow DOM Strategy**: KoliBri uses Web Components with Shadow DOM enabled (`shadow: true`) by default. This ensures:

- **Style Isolation**: Component styles cannot leak into host page styles and vice versa
- **Encapsulation**: Components maintain consistent appearance regardless of host environment
- **Maintainability**: Clear boundaries prevent unintended style interactions

```mermaid
flowchart LR
    Consumer[External Consumer] --> WC[Web Component]
    WC -.-> Schema[Schema Helpers]
    WC --> Behavior[Behavior, optional]
    WC --> FC[Functional Component]
    FC --> WC
    WC --> Consumer
```

The external consumer interacts solely with the custom element. The WC is the orchestrator: it normalizes
incoming values (consulting the schema helpers), composes optional Behaviors, and hands the resulting render
props to the stateless functional component. The resulting DOM is patched back into the WC and finally
exposed to the consumer. Each arrow corresponds to an explicit TypeScript contract, ensuring that
integration points are discoverable and type safe.

## 4. Solution Strategy

The blueprint enforces unidirectional data flow. The WC owns the full lifecycle: it normalizes props, manages reactive state, composes Behaviors, and renders. There is no controller/aspect class between the custom element and the FC.

### Web Component Layer

The WC **is** the orchestrator. It extends `BaseWebComponent<Api>`, which provides:

- `propsConfig` — the concrete component declares its props config as this field. The base seeds the render-prop store with its defaults on the first access, so even a `@Watch` fired by a prop assignment before `componentWillLoad` finds the defaults (#11449).
- **Lifecycle safety contract**: every `@Watch` and every lifecycle hook (`componentDidRender`, `disconnectedCallback` included) must run safely before and without `componentWillLoad` — frameworks assign props synchronously, and elements are removed before the load lifecycle completes. Structures created in `componentWillLoad` (orchestration items, factories that mutate the render store at creation) are therefore never accessed from watchers or lifecycle hooks; watchers apply values through prop definitions and the render store instead (#11744, #11746).
- `setRenderProp(key, value)` / `getRenderProp(key)` — store and read normalized render props.
- `setRawProp(key, value)` / `getRawProp(key)` — store/read the last raw (unprocessed) `@Prop` value, useful for change detection in watchers.
- `stateAccess` — a `{ setState, getState }` bundle passed to composed Behaviors.
- `stateLess` — a frozen sentinel for Behaviors that use no `@State`.

Responsibilities of the WC:

- Declares the public API using underscored props (e.g. `_name`).
- Owns the Stencil-specific decorators (`@Prop`, `@Event`, `@Watch`, `@State`, `@Listen`). Watchers normalize incoming values via schema helpers and store them with `setRenderProp`.
- Manages derived/UI state on `@State` fields, updated through `setState`/`getState` for reactivity.
- Composes optional Behaviors (e.g. `private readonly tooltipBehavior = new TooltipBehavior(this.stateAccess)`).
- Renders the FC inside a bare `<Host>` (shadow DOM). No `<Host class="kol-…">` — the tag name plus Shadow DOM are sufficient. `render()` returns `<Host>` with exactly one child: the FC or a call of an own render helper that returns it (`{this.renderButtonFC()}`). Documented exceptions set one attribute on the host: `class` on `kol-select` and `kol-table-stateful`, which consumers select, and `tabindex` on `kol-tree`, whose host is the tab stop that hands the focus on to the active item. `render-host.spec.ts` pins this contract.

A WC has **exactly one orchestrator (itself)** plus zero or more Behaviors. A WC may compose Behaviors, never other WCs.

When several custom elements are tag variants of **one** FC (`kol-button`, `kol-button-link` and `kol-split-button` all render `ButtonFC`; `kol-link` and `kol-link-button` all render `LinkFC`), the orchestrator implementation is shared through an abstract base class next to the element: `components/button/base.tsx` → `BaseButtonWebComponent` (also extended by `kol-popover-button`), `components/dialog/base.tsx` → `BaseDialogWebComponent` (`kol-dialog`, `kol-modal`), `components/link/base.tsx` → `BaseLinkWebComponent`, `components/table-stateless/base.tsx` → `BaseTableStatelessWebComponent` (`kol-table-stateless`, `kol-table-stateful`) and `components/accordion/base.tsx` → `BaseCollapsibleWebComponent` (`kol-accordion`, `kol-details`). The base extends `BaseWebComponent<Api>` and holds the composed Behaviors, the event handlers and the FC render call. It comes in two forms:

- **Decorated base** (`BaseCollapsibleWebComponent`): the base declares the shared `@State`, `@Prop`, `@Watch` and `@Method` members and the lifecycle methods itself, because Stencil merges the decorated members of a base class into every extending component. The concrete element keeps `@Component`, `@Element`, what differs between the variants and a `render()` that calls the render helper of the base. This needs the TypeScript target ES2022 (`tsconfig.json`); an initializer of the base cannot read an abstract member of the element, so values that depend on the element are set in `componentWillLoad`.
- **Decorator-free base** (`BaseButtonWebComponent`, `BaseDialogWebComponent`, `BaseLinkWebComponent`, `BaseTableStatelessWebComponent`): the base holds one `apply<Prop>()` method per prop. The concrete element keeps everything Stencil has to see: `@Component`, `@Element`, `@State`, `@Method`, every `@Prop` with a one-line `@Watch` that calls the matching `apply<Prop>()`, and the lifecycle methods, which delegate to the base.

See design decision 16. A base exists only for at least two elements; a single element keeps its orchestrator in `component.tsx` (`component-structure.spec.ts` checks this).

```tsx
// WC — the orchestrator (KolLink, reference implementation)
export class KolLink extends BaseWebComponent<LinkApi> implements WebComponentInterface<LinkApi> {
	private readonly tooltipBehavior = new TooltipBehavior(this.stateAccess);

	protected readonly propsConfig: PropsConfigShape = linkPropsConfig;

	@Prop()
	public _href!: string;

	@Watch('_href')
	public watchHref(value?: string): void {
		this.applyProp(hrefProp, value);
	}

	public componentWillLoad(): void {
		this.watchHref(this._href);
		this.watchLabel(this._label);
		// …all other props…
		this.tooltipBehavior.componentWillLoad({ label: this.getTooltipLabel(), align: this.getRenderProp('tooltipAlign') });
	}

	public render(): JSX.Element {
		return (
			<Host>
				<LinkFC
					href={this.getRenderProp('href')}
					label={this.getRenderProp('label')}
					refTooltip={this.tooltipBehavior.setTooltipElementRef}
					// …all other render props…
				/>
			</Host>
		);
	}
}
```

#### Member order

Every Stencil component class lists its members in the same order:

1. `static` members
2. `@Element`
3. each `@State`, directly followed by its `@Watch` method(s) if it has any
4. other fields (refs, behaviors, translations, items)
5. `constructor`
6. each `@Prop`, directly followed by its `@Watch` method(s); a watcher of several props follows the first of them
7. `@Event`
8. `@Method`
9. lifecycle methods, grouped by phase (load, update, render, disconnect): `connectedCallback`, `componentWillLoad`, `componentDidLoad`, `componentShouldUpdate`, `componentWillUpdate`, `componentDidUpdate`, `componentWillRender`, `componentDidRender`, `disconnectedCallback`. This is a declaration convention, not the order in which Stencil runs the hooks (`componentWillRender` and `componentDidRender` run before `componentDidLoad`)
10. `@Listen`
11. helpers and handlers: the other methods, accessors and arrow-function fields, whatever their visibility
12. `render`

The props stand in alphabetical order of their name: the `@Prop` members of the class (each with its watcher) and the watcher calls in `componentWillLoad`. Where calls in `componentWillLoad` depend on each other, a comment or a blank line separates them, and each run between such separators is sorted on its own. The `required` and `optional` lists of a props config are sorted by the identifier of the prop definition. `component-structure.spec.ts` checks all three.

Every decorator stands on a line of its own, above the class or member it decorates. The ESLint rule `kolibri/decorator-on-own-line` enforces this, and `eslint --fix` applies it.

Property initializers run in declaration order. A property whose value another initializer reads therefore stays before that property, even when its group comes later (e.g. `translateFilenameText` before the `@State` `filename` of `kol-input-file`). `component-structure.spec.ts` pins the member order of all components and of the classes that implement them without being one: `BaseWebComponent` and every class without `@Component` that extends it (the bases of design decision 16, the form field bases, the page size select item). For every class under `src` it also checks that no initializer reads an own property declared after it, directly (`this.x`), through own getters it reads (`this.derived`) or through own methods and arrow-function properties it calls (`this.compute()`), also nested through the called bodies. Every other path is not traced, e.g. a callee that receives `this` (`new Behavior(this)`), a synchronously run callback (an IIFE, `[1].map(() => this.later)`), `call`/`apply`/`bind` and element access (`this['x']`); keep such reads behind the property they read.

### Public API Contract (Migration Parity)

The public API of a web component is exactly its set of `@Prop`/`@Method` members — for KoliBri
the underscored props (`_href`, `_label`, …) plus the public methods (`focus()`, `click()`, …) —
**including** their JSDoc comments, their types, their defaults and any `@deprecated` markers.
The API definition reaches beyond these members: the props config and the `*Api` type also define
the emitters, listeners, callbacks, refs and states behind them, so changing any of them is an API
change as well (see below).

**Migration rule: the public API of a migrated component must be identical to its predecessor.**
When refactoring a legacy component to the skeleton architecture, the migrated WC must expose the
same public members, with the same types (schema aliases, not downgraded primitives), the same
defaults and the same documentation. It must not add, remove, rename, retype or undocumented any
public member. A behavioural difference behind an unchanged member is a separate, consciously
reviewed decision — never a side effect of the migration.

**The WC decides which render props are public.** The functional component may offer more (or
differently typed) render props than the WC exposes as `@Prop`. The WC decides which render props
are fed from public props and which stay at their internal defaults. Never add a public `@Prop`
"because the FC has one". Conversely, capabilities without a public prop (e.g. `ariaOwns`,
`customClass`, `tabIndex` on `LinkFC`) may stay unreachable from the outside when the predecessor
component did not expose them either.

**The `*Api` type defines the API.** The props config and the `*Api` type in
`internal/functional-components/<name>/api.tsx` define the API of the component in full:
`WebComponentInterface<Api>` derives the `@Prop`s, `@Method`s, emitters and listeners of the WC
from them, and the FC and the behaviors receive their render props, callbacks, refs and states from
them. Every member is part of the API contract. Renaming, removing or retyping a member, a callback
or ref included, is an API change. A fix changes the implementation behind an unchanged member.

**Why the JSDoc is part of the contract:** `stencil build --docs` generates `docs-vscode`,
`docs-readme` and — via `generateCustomElementsJson` — the `custom-elements.json` descriptors
directly from `prop.docs` / `method.docs`. A `@Prop` without a JSDoc comment silently loses
IntelliSense and generated documentation for every adapter package. The same applies to
`@deprecated` markers, which announce planned removals to consumers.

**Compile-time enforcement:** the WC implements only `WebComponentInterface<Api>`. The
schema-alias types of the props (`HrefPropType`, `LabelWithExpertSlotPropType`,
`AlternativeButtonLinkRolePropType`, …) are held by the prop definitions — their external types
travel in the phantom keys of the prop definitions into the `Props` of the `*Api` type and from
there into the `@Prop` declarations (see _Explicit Schema Types per Prop_ and _API Definition with
`PropsConfigShape` and `ApiFromConfig`_). `src/schema/components` holds no type that describes a
component (no `<Name>Props`, `<Name>States`, `<Name>API` or `<Name>Watches`), only the types of prop
values such as `ButtonProps` for the entries of `_items`; they map their keys with the same
`ComponentPropsRequired`/`ComponentPropsOptional` as `WebComponentInterface<Api>`. Snapshot specs type
their prop variants through the tag name (`ElementProps<typeof Kol<Name>Tag>`). The public-api contract tests pin every
`@Prop`/`@Method` member with its type as written, so a type drift shows up in the pin. Legacy
state-shape requirements of `*API` types (e.g. `InternalLinkAPI`'s `state` member) are replaced by
the render-prop store.

**Verification (mandatory before merging a migration):** extract every `@Prop`/`@Method`
declaration with its preceding JSDoc block from the predecessor file (`git show <base>:<path>`)
and from the migrated file, and diff the two member lists. Any difference is a finding that needs
an explicit justification in the PR description.

This is enforced continuously by the contract tests in
[`src/components/public-api/`](../src/components/public-api/contract.ts): one `<component>.spec.ts` per component folder
extracts the `@Prop`/`@Method` members (including JSDoc, types, defaults and requiredness) from the
component sources and compares them against a pinned contract, using the helpers in `contract.ts`.
**Pin every component before its migration** (against the legacy `shadow.tsx`) and point the pin to
`component.tsx` in the migration PR — the pin makes any public API change fail the build, which is
exactly the point: such a change is a breaking change and must be an explicit, reviewable edit. One
file per component keeps parallel migrations free of merge conflicts.

### Theming Contract (Shadow DOM Structure and BEM Classes)

Besides the public API, a component exposes its rendered structure to themes: the nodes of its
shadow DOM and the BEM classes on them, including a class on the host element. Themes, our own and
those of consumers, select these classes. This theming contract is versioned differently from the
public API:

| Change                                                                                                                                    | Classification              | Release        |
| ----------------------------------------------------------------------------------------------------------------------------------------- | --------------------------- | -------------- |
| `@Prop`/`@Method`/`@Event`/slot, their types, defaults, documentation and behaviour, exported types                                       | breaking change             | major          |
| internal DOM structure (added, removed or moved nodes) and the BEM classes the structure needs (renamed, added, removed or moved classes) | **theming breaking change** | at least minor |

A theming breaking change is not treated as a hard breaking change, because a theme can be adapted
to it largely automatically: the theme's own visual snapshots show every affected selector, and
`pnpm check:skeleton-selectors` drives the theme back to zero pixel differences.

Rules for such a change:

- The pull request adapts every theme of this repository in the same change, with zero pixel
  differences in the visual review.
- It carries the release label `release:theming`, so the change appears in the changelog under
  _Theming_, and its title or description marks it as a **theming breaking change**.
- The description lists each affected class or node with its old and new form, so theme authors
  can adapt their selectors.

### Behavior Layer

A Behavior is a reusable unit of logic that lives **inside** a WC. It extends `BaseBehavior<Api>` and:

- Manages its own render props (`setRenderProp`/`getRenderProp`), seeded from its own props config in the `BaseBehavior` constructor.
- Receives `StateAccess<Api>` from its host WC — either a real bundle or `BaseWebComponent.stateLess` when it manages no `@State`.
- Exposes watcher entry points and lifecycle hooks (`componentWillLoad`) that the WC delegates to.
- Must never instantiate other Behaviors directly — only the WC composes them.

Rule of thumb: a Behavior exists only when the same logic is genuinely shared across multiple components. Four Behaviors exist: `TooltipBehavior` (the tooltip of buttons, links, form fields and items), `CounterBehavior` (the character counter of the text fields and `kol-textarea`), `FormAssociationBehavior` (the form association of buttons and form fields) and `PopoverBehavior` (`kol-popover-button` and the popover button item, which `kol-split-button` and the info popover of the form fields use).

```tsx
// Inside a WC
private readonly tooltipBehavior = new TooltipBehavior(this.stateAccess);

// delegating to the behavior from a watcher
private applyTooltipAlign(value?: string): void {
	this.applyProp(tooltipAlignProp, value, (v) => {
		this.setRenderProp('tooltipAlign', v);
		this.tooltipBehavior.watchAlign(v);
	});
}
```

For a Behavior that has no `@State` fields, pass `BaseWebComponent.stateLess`:

```tsx
private readonly someStatelessBehavior = new SomeBehavior(BaseWebComponent.stateLess);
```

### Functional Component Layer

The FC is a pure renderer. It:

- Receives normalized render props, callbacks, emitters and refs from the WC.
- Avoids any side effects or state mutation. User interactions are signalled via DOM events/callbacks back to the WC.
- Maps props to accessible markup and wires refs for imperative access when required.
- May call stateless utility functions (e.g. `translate()`, formatters) directly — the `Callbacks` bucket in `ComponentApi` is reserved for event-driven callbacks only, not data accessors.

#### BemRootNodeFC Pattern

FCs use `BemRootNodeFC` to produce a single-root BEM structure. It renders exactly one root node (enforcing a single-root FC) — a `<div>` unless `component` names another element — accepts a typed `block` name and `modifiers`, and merges an optional forwarded `class`:

```tsx
export const LinkFC: FC<FunctionalComponentProps<LinkApi>> = (props) => {
	const { disabled, inline, hideLabel, customClass, variant } = props;
	// …
	return (
		<BemRootNodeFC
			block="kol-link"
			class={clsx({ [customClass]: variant.includes('custom'), [classNameFromVariant(variant, 'link')]: variant.length > 0 })}
			modifiers={{
				disabled: disabled === true,
				'hide-label': hideLabel === true,
				inline: inline === true,
				standalone: inline === false,
			}}
		>
			<a class="kol-link__interactive-element" /* … */>…</a>
		</BemRootNodeFC>
	);
};
```

The `block` and `modifiers` keys are validated against `KoliBriComponentsBemSchema`, so `block="kol-link"` is type-checked and `modifiers={{ disabled: true }}` only accepts registered modifier keys. The output is `<div class="kol-link kol-link--disabled …">`; inner elements use plain BEM element classes (`kol-link__interactive-element`, `kol-link__text`).

**Registration requirement:** before using `BemRootNodeFC block="kol-xxx"`, the block must be registered in `src/schema/bem-registry.ts` in **both** places — the exported `KoliBriComponentsBemSchema` type (required for compilation) and the runtime `BEM` const (consumed by the `kolibri-cli` SCSS generator). Type-only registration compiles and renders, but silently breaks theme SCSS generation.

**Root element:** every component FC builds its root with `BemRootNodeFC`, also when the semantic root is not a `<div>`. `component` selects the element (`article`, `button`, `details`, `dialog`, `fieldset`, `h1`–`h6`, `hgroup`, `i`, `img`, `label`, `li`, `nav`, `span`, `strong`, `svg`, …), and the attributes cover the global HTML attributes plus the element attributes these roots use (`open` on `details`, `onCancel`/`onClose` on `dialog`, `alt`/`src`/`loading` on `img`, `disabled` on `button` and `fieldset`). The class takes the position of `block` among the attributes, so the root keeps the attribute order of the call site. Sub-building blocks that are not the root of a component FC (the native `<select>`, `InputFC`, `TextAreaFC`, the options of the custom suggestions) keep their own element and a block or element class of their own. `kol-table-stateful` has no block root of its own: its block class `kol-table-stateful` stands on the host for consumers (documented exception to the bare `<Host>`), and `TableStatefulFC` renders the paginations and the stateless table directly into the shadow root. A theme therefore styles it through its elements (`kol-table-stateful__pagination`, `__pagination-wrapper`), never through `.kol-table-stateful` as an ancestor inside the shadow DOM, which matches nothing.

#### Shared Shell Root of the Form Fields

The 14 form fields (`kol-combobox`, the `kol-input-*` fields, `kol-select`, `kol-single-select`, `kol-textarea`) share one shell. `FormFieldFC` renders the root `BemRootNodeFC block="kol-form-field"`, and its sub-FCs carry registered blocks of their own (`kol-input-container`, `kol-field-control`, `kol-input`, `kol-textarea`, …). The block of the field is an additional class on that shared root:

```html
<div class="kol-form-field kol-input-email email …">
	<div class="kol-input-container …">
		<input class="kol-input …" type="email" />
	</div>
</div>
```

- A component may use the root of a shared shell as its own root when several components render that shell. The shell blocks and their elements are the theming contract every theme styles across all fields; the component block on the root scopes rules to one field.
- `render()` renders exactly one root FC: for a form field that is `FormFieldFC`, composed with the shell FCs as its children. A per-field FC around this composition is not required.
- The component block is registered in `bem-registry.ts` like any other block (see _Registration requirement_). The classes without BEM form on the root (`email`, `password`, `has-value`, …) are part of the theming contract; replacing them is a theming breaking change (design decision 17).

#### Embedded Roots Keep Their Element Wrapper

Where a component places an embedded FC with a block of its own, the position is an element of the embedding block that wraps the embedded root, even without siblings: `div.kol-button__tooltip > div.kol-tooltip`, `div.kol-breadcrumb__link > div.kol-link`, `span.kol-tree-item__toggle-button > i.kol-icon`. A BEM mix on one node (`div.kol-tooltip.kol-button__tooltip`) is not used, because the rules of two blocks would compete on that node. Such an element wrapper is no flat-DOM finding; a wrapper around an element of the component's own block is.

### Embedded Components (Items)

When a component renders another component inside its own shadow DOM — the close button of an alert, the sort buttons of a table, the page size select of a pagination — it renders that component's FC directly, so its own stylesheet and the theme reach the inner `.kol-…` classes. The orchestration the embedded element would own (resolved props with the element's `@Prop` defaults, Behaviors such as the tooltip, refs, event handlers) lives in an **item**: a plain object with closures, created once per embedded instance and owned by the embedding WC.

| Item                                                 | Renders                          |
| ---------------------------------------------------- | -------------------------------- |
| `createButtonItem` (`button/item.ts`)                | `ButtonFC`                       |
| `createLinkItem` (`link/item.ts`)                    | `LinkFC`                         |
| `createPopoverButtonItem` (`popover-button/item.ts`) | `PopoverButtonFC`                |
| `createDialogItem` (`dialog/item.tsx`)               | `DialogFC` with a card           |
| `PageSizeSelect` (`pagination/select-item.tsx`)      | the select field of `kol-select` |

- An item that several components share lives as `item.ts(x)` in the folder of the FC it renders (`create<FC>Item`, the table above). An item that only one embedding component needs lives in that component's folder as `<what it renders>-item.ts(x)` (`create<Component><What>Item`: `breadcrumb/link-item.ts`, `tabs/button-item.ts`, `toolbar/entry-item.ts`, `pagination/select-item.tsx`). `component-structure.spec.ts` checks the file names.
- `getFcProps(…)` returns the fully resolved FC props; call it once per render.
- `syncListeners()` runs from `componentDidRender`, `destroy()` from `disconnectedCallback`.
- A variable number of embedded instances (one action button per table row) goes through `createItemPool` (`item-pool.ts`): each render pass takes its items by key, and `endRender()` syncs them and destroys the ones the pass no longer used.
- The KoliBri DOM events of the embedded component are dispatched on its FC root, where the embedded element used to be, so they bubble the same way.

**The reactivity boundary is the item.** An item keeps its own state in closures — the `aria-current` of a link item, the edited header cells of the table settings menu. Stencil cannot observe that state, so when it changes, the item calls the `requestRender` callback its factory takes (`() => forceUpdate(this)` in the embedding WC). That callback is the only sanctioned use of `forceUpdate`: data the web component owns itself is a `@State`, and the rendering follows the change without an explicit call.

### Schema Helper Layer

Web components receive dynamic values from HTML attributes, but internal rendering requires statically typed data. The schema helper layer bridges that gap through **graceful degradation**: attempt minimal type conversion, then validate, but never force invalid data into types.

Design principles:

- **Fail gracefully**: Invalid data is ignored rather than causing errors
- **Minimal conversion**: Only obvious transformations (string numbers → numbers)
- **Type guarantees**: Once validated, types are guaranteed throughout the component lifecycle
- **Single source of truth for defaults**: Default values are defined explicitly in shared prop/schema helpers and consumed by components, avoiding duplicated or drifting defaults
- **One definition per prop**: A public prop name has one definition in `internal/props` (e.g. `disabledProp` for every `_disabled`), reused by all components. A second definition for the same render key exists only where the props of different components differ functionally (other value type, value set or documented default), where a shared factory types the value per component (callbacks, links, options), or where the meaning of the prop differs (`labelWithExpertSlotProp` beside `labelProp`: its empty string enables the expert slot); `prop-keys.spec.ts` lists these variants with their reason. Definitions that share behavior share the implementation: under different keys `createAlignPropDefinition` (`_align`, `_popoverAlign`, `_tooltipAlign`), under one key the typed factories `createCallbacksPropDefinition`, `createLinksPropDefinition` and `createOptionsPropDefinition`
- **One explicit schema type per prop**: every prop value type is the named schema type from `src/schema/props`; as a rule, one readable PropType per functionality is shared by all of its property definitions, and prop bags, prop definitions, `@Prop` declarations, watchers and apply methods reference that name instead of inlining a native type (see _Explicit Schema Types per Prop_)
- **As few special treatments per prop as possible**: a prop's validation, default and hints are the same for every component using it; a component-specific deviation is a documented exception with a reason (e.g. the `LabelWithExpertSlotPropType` empty-string sentinel), never a silent one-off (see §1 Primary Goals)

#### Dual-Type Props

Each prop can define an **external** (Web Component API) and an **internal** (FC) type. The external type may be more permissive to support shorthand values from HTML attributes, while the internal type is always the normalized form.

`Prop<K, TExternal, TInternal>` encodes both via phantom keys (`__input_${K}` carries the external type, `__propInternal__` carries the internal type). `SimpleProp<K, T>` is a shorthand when both types are identical:

```typescript
// Different external and internal types:
type ColorProp = Prop<'color', ColorPair | string, ColorPair>;
//                     └─ Key  └─ Web Component     └─ FC

// Same external and internal type (shorthand):
type NameProp = SimpleProp<'name', NamePropType>;
//                         └─ Key  └─ Both types
```

#### Explicit Schema Types per Prop

Every prop has exactly one named **schema type** in `src/schema/props` (e.g. `DisabledPropType` in
`schema/props/disabled.ts`). A schema type may be structurally as simple as a native type — naming it
is the point, not making it complex. The name is the single spelling of the type: the prop bag, the
prop definition in `internal/props`, the `@Prop` declaration, the watcher and the apply method all
reference it, and no layer inlines a native type instead:

```typescript
// schema/props/disabled.ts — the named schema type (its structure does not change)
export type DisabledPropType = boolean;

// internal/props/disabled.ts — the definition references the schema type
export type DisabledProp = SimpleProp<'disabled', DisabledPropType>;
export const disabledProp = createPropDefinition<DisabledProp>('disabled', false, normalizeBoolean);

// components/button/component.tsx — @Prop, watcher and apply carry the schema type
@Prop()
public _disabled?: DisabledPropType = false;

@Watch('_disabled')
public watchDisabled(value?: DisabledPropType): void {
	this.applyProp(disabledProp, value);
}
```

One caveat lives in the test toolchain, not in the compiled output: the pinned Stencil transpile does
not coerce attribute strings for imported type aliases
([stenciljs/core#4663](https://github.com/stenciljs/core/issues/4663), fixed upstream), so jest sees
the raw attribute string on an aliased boolean/number prop while the compiled dist metadata resolves
the alias and the real runtime is unaffected. Tests therefore assert the normalized render props
instead of raw `@Prop` values; the next Stencil upgrade removes the caveat entirely.

Without the shared name, every layer spells the type its own way (`SimpleProp<'disabled', boolean>`,
`watchDisabled(value?: boolean)`) and nothing ties the spellings together. With it, `apply`, watcher
and FC signatures carry the domain term, drift between the layers fails the compiler instead of
surfacing in review, and an evolution of the schema type moves every layer at once.

As a rule, one readable PropType is defined per functionality and shared by all of its property
definitions — whether there is one (`disabledProp` for `_disabled`) or several (`inputDateMaxProp`,
`inputMaxProp`, `maxProp` and `paginationMaxProp` for `_max`, each with its own normalizer,
validator or default). The shared type — not only the prop key string — is what connects the
definitions of a functionality. Only in individual cases, where the meaning of the value itself
differs, is a special readable PropType variant introduced — e.g. `LabelWithExpertSlotPropType`
beside `LabelPropType`, or the distinct `_value` types of the checkbox, radio, select, date and
number inputs. `prop-keys.spec.ts` documents the variants per render key.

Naming roles stay distinct: `XxxPropType` is the schema value type, `PropXxx` the schema prop bag
and `XxxProp` the prop definition in `internal/props`.

Which variant a component uses follows its rendered markup: a `_label` that flows into the `span`
expert slot (`<slot name="expert">`) is `LabelWithExpertSlotPropType` — the interactive elements,
the form-field labels and the heading (its label sits in the heading tag next to the expert slot).
A `_label` that is a landmark name, a caption or a pure `aria-label` without an expert slot stays
`LabelPropType` — even when the component renders unrelated expert slots elsewhere (e.g. for the
quote content or the tree item button). The decisive test is who switches the slot: a label is a
sentinel carrier (`''` enables the slot) only where the label value itself toggles it. A label
rendered through a slot the component keeps open on its own — the tree item puts its label into
the always-open expert slot of its embedded link — carries segments but no sentinel, so it binds
`labelLangSegmentsProp`.

This rule binds new and changed props immediately. Existing props adopt it family by family — prop
definitions first, then component signatures. Where no named schema type exists yet, it is added: an
additive, non-breaking change, because naming a type never changes its structure.

#### Label Handling Forms

Six forms govern how a label value flows through the layers. They exist because the validation
boundary and the render boundary are different places: the web component validates untyped input
(attributes arrive as strings, adapters pass any runtime value), while a functional component
receives already-normalized props and never validates.

1. **A functional component trusts its props.** Its prop type comes from the props config slot
   (`required` → mandatory, `optional` → partial). A guard inside a functional component is never a
   distrust of validation — it handles the documented "not set" state of an optional prop (the alert
   without a label renders no heading).
2. **The "not set" guard is `label?.length > 0`** for optional `string | LabelSegment[] | undefined`
   labels, in JSX conditions and ternaries alike. The expression must be strictly boolean: a bare
   `label?.length &&` renders the digit `0` into the DOM when the label is the empty string.
3. **`trimLabel(label)` is the only way to obtain a plain string** (accessible names, aria-label,
   aria-description). `trimLabel` is undefined-safe by signature (`undefined` → `''`) and the only
   place joining segment arrays — call it without `?? ''` or `|| ''`, and never apply string
   operations to a segment array directly.
4. **`''` is the expert-slot sentinel, everywhere.** Only components with `labelWithExpertSlotProp`
   accept it; their span switches to the expert slot. Everywhere else it is an invalid value. The
   one mapping to "not set" lives where an empty label is legitimate input (the tooltip behavior:
   `apply(value || undefined, …)`, mapping `''` to the unset state instead of an invalid-value
   warning).
5. **Rendered labels go through `renderLabelWithLang`** so each segment keeps its `lang` attribute
   for screen readers. A pure `aria-label` uses `trimLabel` — language segments would have no
   effect there, which is why landmark components bind `labelProp`.
6. **Which prop definition a component binds follows its markup** (see the variant rule above);
   the forms here stay identical for all three label definitions.

#### `PropDefinition<TInternal>`

`PropDefinition<TInternal>` defines `normalize` (unknown → TInternal), `validate` (TInternal → boolean), `getDefaultValue()` (→ TInternal) and `apply(value, callback)`. The normalize function accepts `unknown` because HTML attributes can arrive as any type.

Each `PropDefinition` provides an `apply(value, callback)` method that combines normalization, validation and fallback handling into a single call. If the value is `undefined` or `null`, the built-in default is used. Otherwise, the value is normalized and validated before being passed to the callback — ensuring callbacks only receive type-safe internal values. Web components and behaviors call it through `applyProp` (see below); items and `resolve-props` call it directly:

```typescript
maxProp.apply(value, (normalized) => {
	// normalized is number, type-safe and validated (> 0)
	this.setRenderProp('max', normalized);
});
```

##### Undefined handling, requiredness and the default contract

Three rules separate the layers, so a fachliche validator never has to deal with "not set":

1. **Requiredness is a property of the component, decided by the props config slot.** The `required`/`optional` arrays feed `ApiFromConfig` (`Props.Required`/`Props.Optional`) _and_ drive the runtime warning: `BaseWebComponent.isRequired(key)` answers from the `required` array, and `BaseWebComponent.applyProp(definition, value, callback?)` passes it to `apply`, so a watcher only names the definition (`this.applyProp(labelProp, value)`). A prop definition itself carries no requiredness — one definition serves a required prop in one component (the link's `href`) and an optional one in another (the card's) without duplication. Appliers outside a component config (items, behaviors, `resolve-props`) apply without the argument: an unset value there is a legitimate "not set", not a missing required value.
2. **`apply()` intercepts `undefined` and `null` before any fachliche validation**: after the warning when `required` was passed, the built-in default is substituted and handed to the callback. `normalize` and `validate` never see a raw `undefined` from the `apply` path.
3. **A definition with a default must accept it as a value; a definition without a default has no fallback at all.** `createPropDefinition` takes `undefined` as a deliberate "no default": an unset value then flows through as "not set" — nothing is validated, the validator only ever sees real values (e.g. `isValidLabel` checks length only). A definition that does carry a default has its fallback validated and throws on an invalid one. Either way the fachliche validation of real values stays untouched by the "not set" state. The factory types this guarantee: a definition created with a default exposes a non-optional `getDefaultValue(): TInternal` (`PropDefinitionWithDefault`), so callers read the fallback without assertions.

##### Requiredness semantics per prop: warning with fallback, warning without one, type contract only

The required slot of the props config states that a prop belongs to the working contract of the
component. What an unset value then does at runtime is a per-prop decision the component makes when
it applies the value. Three variants exist; the decision and its reason live in the props config
documentation of the component (`api.tsx`) and in the apply wiring of its web component, this
section pins the variants themselves:

1. **Warning with a working fallback.** The unset value warns and a substitute keeps the component
   fully working — the pattern behind the pagination's `_label`, whose `kol-pagination` translation
   keeps naming the navigation landmark. Its requiredness travels in the same `load` required map as
   the fallback-less `_max` of variant 2.
2. **Warning without a rescuing fallback.** The unset value warns and the neutral default keeps the
   store honest, but it does not restore the function. The pagination's `_max` is the pattern:
   without the number of entries nothing paginates, and no sensible substitute exists — 0 stays the
   honest empty state (no pages, the visible range reads "0 - 0"). The required labels of the
   landmark components (avatar, breadcrumb, click-button, icon, nav, popover-button, skip-nav, tabs,
   toolbar, tree, version) follow the same variant with "not set" as their neutral value: the
   warning fires and the landmark stays unnamed until a label arrives.
3. **Type contract only.** The slot carries the TypeScript contract, and an unset value is a
   legitimate, silently supplied state that needs no warning — the requiredness warning is
   deliberately absent. The pagination's `_page` starts on the first page (the clamping promotes the
   unset value and reports it as `changepage`), and its `_on` degrades to the DOM events (`click`,
   `changepage`, `changepagesize`), which keep firing; an empty callbacks object is type-valid and
   behaves identically to an unset one, so a warning could not tell the two apart.

A component threads requiredness through a single apply point: an item's `load` takes the
requiredness per key (`load(input, required)` with `required.label` and `required.max` for the
pagination), and the
watchers of the web component apply through `applyProp`, which reads `isRequired(key)` itself. Appliers outside a component
config — a composed item like the one of `kol-table-stateful`, behaviors, `resolve-props` — apply
without requiredness: an unset value there is a legitimate "not set", and the composer supplies the
values it needs itself (the stateful table derives the number of entries from its data and names the
pagination itself).

#### `DependentPropDefinition<TInternal, TDeps>`

Some props require context from other props to normalize or validate correctly. `createDependentPropDefinition` extends the pattern with a `TDeps` parameter passed through to both `normalize` and `validate`. Its `apply` method takes the deps object as a third argument:

```typescript
clampedNumberValueProp.apply(
	value,
	(normalized) => {
		this.setRenderProp('value', normalized);
	},
	{ min: 0, max: this.getRenderProp('max') },
);
```

#### Type Extraction

`InternalOf<P>` and `ExternalOf<P>` utility types extract the correct type for each architectural layer automatically:

| Layer                | Type Extractor | Example (`ColorProp`) |
| -------------------- | -------------- | --------------------- |
| WC `@Prop`           | `ExternalOf`   | `ColorPair \| string` |
| `@Watch` handler     | `ExternalOf`   | `ColorPair \| string` |
| WC `setRenderProp`   | `InternalOf`   | `ColorPair`           |
| WC `getRenderProp`   | `InternalOf`   | `ColorPair`           |
| Functional Component | `InternalOf`   | `ColorPair`           |

### API Definition with `PropsConfigShape` and `ApiFromConfig`

Component APIs are defined using a runtime props config object (`PropsConfigShape`) that groups prop definitions into `required` and `optional` arrays. The `ApiFromConfig<Config, Extra>` utility type derives the full `ComponentApi` type from this config, making the props config the single source of truth for both runtime behaviour (normalization, validation, defaults) and the compile-time types of the props. The `Extra` fields — `Callbacks`, `Methods`, `Refs`, `Emitters` and `Listeners` — define the part of the API the props config cannot express. Together, the props config and the `*Api` type are the complete API definition of the component (see _Public API Contract_): renaming, removing or retyping any member — callback or ref included — is an API change, pinned by the public-api contract tests:

```ts
export const skeletonPropsConfig = {
	required: [nameProp],
} as const satisfies PropsConfigShape;

export type SkeletonApi = ApiFromConfig<
	typeof skeletonPropsConfig,
	{
		Callbacks: { click: () => void };
		Emitters: { loaded: number; rendered: void };
		Methods: { focus: () => void; toggle: () => void };
		States: { count: number; label: string; show: boolean };
	}
>;
```

`ApiFromConfig` automatically merges the phantom prop types from the config arrays into the `Props.Required` and `Props.Optional` fields. The WC declares the same config object as its `propsConfig` field, from which the base derives the initial render-prop defaults.

The contracts between layers are formalized through TypeScript interfaces in [`generic-types.ts`](../../internal/functional-components/generic-types.ts). These generics (`WebComponentInterface`, `BehaviorInterface` and `FunctionalComponentProps`) guarantee that components share a consistent shape for props, callbacks, emitters and refs.

### Methods and Automatic Promise Wrapping

Stencil requires that all public `@Method()` decorated methods return a `Promise`. To keep API definitions concise, `ComponentApi` allows method signatures to be defined with plain return types. The `PromiseMethod<Methods>` utility type automatically wraps each method's return type in `Promise<T>` via `WebComponentInterface`:

```ts
// API definition — simple, no Promise required
Methods: {
  focus: () => void;
  getValue: () => number;
};
```

```ts
// Resolved in WebComponentInterface — automatically Promise-wrapped
focus: () => Promise<void>;
getValue: () => Promise<number>;
```

`BehaviorInterface` intentionally does **not** apply `PromiseMethod` wrapping — Behaviors stay synchronous and testable, and the `async`/`Promise.resolve()` wrapping happens at the WC layer.

### Event Handler Policy

WC and Behavior methods follow a clear convention based on their usage pattern:

- **Callbacks, event handlers, and ref setters** are declared as **arrow class properties** (`handleClick = () => { … }`). This auto-binds them to the instance, so they can be safely passed as references without `.bind(this)` or wrapper arrows.
- **Lifecycle methods, watchers, and public API methods** (`componentWillLoad`, `watchName`, `focus`, `toggle`) remain **prototype methods** shared across all instances for memory efficiency.

Because callbacks are already arrow properties, both render patterns are valid:

```tsx
// Pattern A: Pass arrow property directly (concise)
<ClickButtonFC handleClick={this.handleClick} refButton={this.setButtonRef} />

// Pattern B: Wrap in arrow for explicit forwarding (allows intermediate logic)
<SkeletonFC handleClick={() => this.handleClick()} refButton={(el) => this.setButtonRef(el)} />
```

#### ⚠️ Never use `.bind(this)` with `addEventListener`/`removeEventListener`

Arrow function properties automatically bind `this` at definition time. **Never** create new bound instances with `.bind(this)` in DOM event registration, as this causes listener accumulation and memory leaks — `addEventListener` and `removeEventListener` must receive the **exact same function reference** to match. Use an arrow property, or a ref callback that removes the old listener before adding the new one (see `src/components/popover-button/component.tsx`, `handleToggle` + `componentDidRender`/`disconnectedCallback`).

### Implementation Flow

1. **Initialisation** – the base seeds the render-prop store with the defaults of `propsConfig` on the first access — earliest possible point is a `@Watch` fired by a prop assignment before `componentWillLoad`. `componentWillLoad` applies the current prop snapshot, ensuring render props reflect external values before the first render. Composed Behaviors are initialized here too.
2. **Prop updates** – `@Watch` handlers receive raw values, normalize/validate them via schema helpers, and store the result with `setRenderProp`.
3. **Rendering** – the WC reads render props via `getRenderProp` and feeds them into the FC.
4. **User interaction** – the FC emits DOM events / calls callbacks. The WC wires these back into its own handlers (or Behavior methods) so state transitions remain encapsulated.

### Props Pattern

A critical design principle is that **functional components always render using Props**, which are either:

1. **Normalized and validated external props** — incoming props processed through schema helpers
2. **Internal component state** — derived or computed values managed by the WC via `@State`

This ensures the renderer never works with raw, unvalidated data. Props must always be initialized before being passed to the FC (the seeding from `propsConfig` on the first access guarantees this).

### Watcher Example

Incoming props are normalized in dedicated watchers directly inside the WC:

```ts
// Prop definition (internal/props/name.ts); NamePropType is imported from schema/props/name.ts
type NameProp = SimpleProp<'name', NamePropType>;
const nameProp = createPropDefinition<NameProp>('name', '', normalizeString);
```

```tsx
// Web Component (src/components/<component>/component.tsx)
@Prop()
public _name!: NamePropType;

@Watch('_name')
public watchName(value?: NamePropType): void {
	this.applyProp(nameProp, value);
}
```

`applyProp` stores the normalized value as the render prop named after the definition. `apply()` uses the default value built into `nameProp` when the incoming value is `undefined` or `null`.

### WC State Management

The WC manages two kinds of state directly:

**Normalized Props** (via `setRenderProp()`):

- Stored in the render-prop map after validation
- Updated by watchers (e.g. `watchName`)
- Never trigger Stencil re-renders on their own
- Retrieved via `getRenderProp(key)` for rendering

**Derived/Managed State** (via `@State` + `setState()`/`getState()`):

- Stored in `@State` fields on the WC
- Used for computed or UI state (e.g. `count`, `show`, `ariaCurrent`)
- Each `setState()` assignment triggers a Stencil re-render
- Read back with `getState(key)`

**Rule**: a prop watcher should call `setRenderProp()` to store the normalized value. Add a `setState()` call only for `@State` fields that require reactive updates. This minimizes re-renders while keeping code clear:

```tsx
@Watch('_name')
public watchName(value?: string): void {
	this.applyProp(nameProp, value, (v) => {
		this.setRenderProp('name', v);     // Store normalized prop (no re-render)
		// this.setState('name', v);       // Add only if 'name' is also an @State field
	});
}
```

### WC Initialization

The WC declares its props config as the `propsConfig` field; the base seeds the render-prop store from it on the first access. `componentWillLoad` applies the current prop values through their watchers, so the first value and every later change run the same code, and initializes composed Behaviors. It never applies a prop definition itself; where a watcher reacts to a change beyond applying the value, `componentWillLoad` calls the `apply…` method the watcher delegates to. `component-structure.spec.ts` pins this:

```tsx
// Web Component
protected readonly propsConfig: PropsConfigShape = skeletonPropsConfig;

public componentWillLoad(): void {
	this.watchName(this._name);
	this.tooltipBehavior.componentWillLoad({ label: this.getTooltipLabel(), align: this.getRenderProp('tooltipAlign') });
}
```

## 5. Building Block View

```mermaid
classDiagram
    direction LR
    class WebComponent {
        +componentWillLoad()
        +watchName()
        +render()
        #setState(key, value)
        #getState(key)
        #setRenderProp(key, value)
        +getRenderProp(key)
    }
    class TooltipBehavior {
        +componentWillLoad(props)
        +watchLabel(value)
        +watchAlign(value)
        +getRenderProp(key)
    }
    class LinkFC {
        +render(props)
    }
    class SchemaHelpers {
        +nameProp.apply()
        +labelProp.apply()
    }
    WebComponent ..> SchemaHelpers : normalizes via
    WebComponent --> LinkFC : renders with render props
    WebComponent o--> TooltipBehavior : composes, optional
```

**Web Component** — implements `WebComponentInterface`, owns the lifecycle, normalizes props, manages reactive state, composes optional Behaviors, and renders the FC.

**TooltipBehavior** — implements `BehaviorInterface`, encapsulates a single reusable concern (tooltip show/hide, listener syncing, positioning). Composed by any WC that needs it.

**LinkFC** — implements `FunctionalComponentProps`, receives the render props and produces JSX without touching state.

**Schema helpers** — provide deterministic data normalization and validation functions reused across all WCs.

## 6. Runtime View

The following sequence demonstrates how an external update is normalized and validated before it propagates to the renderer. The WC handles normalization directly — there is no intermediate layer.

```mermaid
sequenceDiagram
    participant U as User
    participant WC as WebComponent
    participant FC as FunctionalComponent
    participant S as Schema
    U->>WC: set attribute _name="Alice"
    WC->>S: nameProp.apply("Alice", callback)
    S->>S: normalize("Alice") → "Alice"
    S->>S: validate("Alice") → true
    S-->>WC: callback("Alice")
    WC->>WC: setRenderProp('name', "Alice")
    WC->>FC: render(renderProps)
    FC-->>WC: markup
    WC-->>U: updated DOM
    Note over S,WC: apply() combines normalize + validate + callback
    Note over WC,FC: renderProps contain normalized/validated data or @State
```

This runtime view highlights how the WC normalizes and validates external values before any rendering occurs. Only after the WC updates its render props does it invoke the functional component, patch the returned markup and expose the updated DOM to the user.

## 7. Deployment View

The skeleton ships as part of the `@public-ui/components` package. During build the Stencil compiler produces framework-agnostic bundles ready for distribution via npm or CDN.

## 8. Cross-cutting Concepts

| Concept                                       | Description                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| --------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Composition over inheritance**              | WCs compose Behaviors (e.g. `TooltipBehavior`) for reusable logic rather than relying on inheritance.                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| **Orchestrator WC**                           | The WC is the single orchestrator: it normalizes props, manages state, and renders. No controller/aspect class sits between the element and the FC.                                                                                                                                                                                                                                                                                                                                                                                                                                |
| **BemRootNodeFC pattern**                     | FCs render a single root node via `BemRootNodeFC`, with a type-checked `block` and `modifiers`. Produces `<div class="kol-block kol-block--…">` or the element named by `component`; inner elements use BEM element classes.                                                                                                                                                                                                                                                                                                                                                       |
| **Embedded components through items**         | A component that embeds another component in its own shadow DOM renders that component's FC directly; an item (`createButtonItem`, …) owns the orchestration of each embedded instance.                                                                                                                                                                                                                                                                                                                                                                                            |
| **Declarative rendering**                     | Functional components are pure and stateless.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| **Event-driven communication**                | User interaction is emitted as DOM events/callbacks rather than calling functions across layers.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| **Props Pattern**                             | Functional components exclusively receive Props that contain either normalized/validated external data or internal component state. Props must always be initialized.                                                                                                                                                                                                                                                                                                                                                                                                              |
| **Shadow DOM First**                          | WCs use `shadow: true`; `shadow: false` is reserved for the transitional pattern. Components that never need an element wrapper are plain FCs.                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| **ARIA ID Uniqueness via readable nonce IDs** | Any DOM `id` referenced by ARIA attributes (e.g. `aria-controls`, `aria-labelledby`) must be unique per component instance and follow the pattern `readable-identifier-<nonce>`. Use `private readonly someId = createUniqueId('readable-identifier')` from `utils/dev.utils`. This prevents ID collisions when components are composed inside a shared DOM scope (e.g. multiple WC instances within one shadow root, or direct light-DOM usage). Shadow DOM alone is not sufficient when a shadow component renders multiple instances of an internal WC in the same shadow root. |
| **ARIA relations across the shadow boundary** | Relations inside the shadow root use string IDREF attributes; relations to light-DOM elements are pushed as element references (`aria*Elements`, e.g. `ariaControlsElements` for `_ariaControls`) — IDREFs cannot cross the shadow boundary, and when an internal string relation and an external element reference collide on the same native control, the external reference wins. Details: ADR-020 and [`KNOWN_ISSUES.md`](../../../KNOWN_ISSUES.md).                                                                                                                           |
| **State ownership**                           | The WC owns reactive state (`@State`) and render props; the FC consumes them.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| **Type safety**                               | `WebComponentInterface`, `BehaviorInterface` and `FunctionalComponentProps` encode compile-time contracts between layers.                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| **Explicit schema types**                     | Every prop has exactly one named schema type in `src/schema/props`; prop definitions, `@Prop` declarations, watchers and apply methods reference that name instead of inlining native types (the stenciljs/core#4663 alias caveat is confined to the jest toolchain).                                                                                                                                                                                                                                                                                                              |
| **Styling boundary**                          | A component's `style.scss` is base styling: layout and structure only, no colors (except the black/white contrast fallback), no spacing and no dark/light color scheme (`prefers-color-scheme`, `color-scheme`, `light-dark()`). Colors, spacing and color schemes are implemented in the theme packages. See [`docs/BASE_STYLING_VS_THEMING_CONCEPT.md`](../../../../../docs/BASE_STYLING_VS_THEMING_CONCEPT.md).                                                                                                                                                                 |
| **Watcher placement**                         | Attach `@Watch` only to underscored public props (e.g. `_name`); internal state fields use `@State`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |

## 9. Design Decisions

1. **Eliminate the Aspect layer**
   - _Previous architecture_: a separate `BaseAspect` class sat between the WC and the FC (`WC → Aspect → FC`).
   - _Reason_: the relationship was strictly 1 WC : 1 Aspect, so the Aspect was pure indirection — every watcher and render-prop access was a pass-through. The WC can manage render props directly (the base seeds them from the declared `propsConfig` field on first access; reads and writes go through `getRenderProp`/`setRenderProp` on `BaseWebComponent`). Removing the layer halves the number of classes per component, removes a constructor/`StateAccess` handoff, and keeps the data flow in one place. Only genuinely composable, cross-component logic survives as a `Behavior`.
2. **Behaviors for genuinely shared logic only**
   - _Alternative_: also extract per-component logic into a dedicated behavior/controller.
   - _Reason_: a Behavior earns its existence only when the same logic is reused across multiple components (e.g. `TooltipBehavior`). Single-use logic stays as private methods on the WC.
3. **Underscored public props**
   - _Alternative_: mirror external props directly without underscores.
   - _Reason_: underscores make the separation between public API and internal state explicit.
4. **Shadow DOM enabled for web components (shadow: true)**
   - _Alternative_: allow some components to have `shadow: false`.
   - _Reason_: Shadow DOM ensures consistent style isolation and prevents CSS conflicts from host page styles, eliminating a category of hard-to-debug styling issues.
5. **Embedded components render their FC through items**
   - _Alternative_: render a `shadow:false` element (`kol-button-wc`, …) inside the embedding component's shadow DOM, so its stylesheet reaches the inner `.kol-…` classes.
   - _Reason_: such an element duplicates the orchestrator of the public element and puts an extra node between the embedding component and the embedded block. An item keeps one orchestration per embedded instance in the embedding WC and renders the FC root in place of the element.
6. **Centralised validation in the WC**
   - _Alternative_: perform validation scattered inside prop watchers without schema helpers.
   - _Reason_: routing all external values through `PropDefinition.apply()` keeps validation, defaults and normalization in one reusable, testable place.
7. **Functional component rendering**
   - _Alternative_: render JSX directly inside the web component class.
   - _Reason_: a pure renderer improves testability and eliminates side effects.
8. **Generic interface contracts**
   - _Alternative_: rely on ad-hoc typing per component.
   - _Reason_: shared interfaces keep props, callbacks, emitters and refs uniform across components, making WCs, Behaviors and renderers interchangeable.
9. **@State for managed UI state, render props for normalized props**
   - _Pattern_: public props (e.g. `_name`) are normalized and stored as render props. UI state that is managed but not exposed as props (like `count`, `show`, `ariaCurrent`) uses `@State` to trigger reactive re-renders.
   - _Reason_: normalized props do not need `@State` — they are held as render props and accessed via `getRenderProp(key)`. This avoids unnecessary re-rendering while keeping reactive state explicit.
10. **Host element without redundant class attribute**
    - _Alternative_: add the component name as a class attribute to `<Host>` (e.g. `<Host class="kol-abbr">`).
    - _Reason_: the tag name alone (e.g. `<kol-abbr>`) plus Shadow DOM are sufficient for styling and identification. The BEM root class is emitted by `BemRootNodeFC` inside the FC, not on `<Host>`.
11. **Omit unused API fields in ComponentApi definitions**
    - _Pattern_: all fields in `ComponentApi` are optional except `States` (`Props`, `Emitters`, `Methods`, `Callbacks`, `Refs`, `Listeners` — `States` is required and defaults to `Record<never, never>` via `ApiFromConfig`). Only define the fields the component actually uses. The generic type extraction in `generic-types.ts` safely defaults missing fields to empty records.
    - _Alternative_: define all fields explicitly, using empty records for unused ones.
    - _Reason_: a minimal API definition is easier to read and accurately conveys what the component does.
12. **ARIA ID uniqueness via `createUniqueId()`**
    - _Pattern_: any `id` referenced by an ARIA relation attribute must be unique per instance. Declare stable base ids as `private readonly xId = createUniqueId('x')` and derive related ids with `createRelatedUniqueId(baseId, 'control')`.
    - _Alternative_: hardcode a static string.
    - _Reason_: Shadow DOM scopes IDs per shadow root, but a parent may render multiple instances of an internal WC in the same shadow root, colliding IDs. `createUniqueId()` is cheap and eliminates this category of bug, and also covers direct light-DOM usage.
13. **No `data-testid` — use BEM class selectors in tests**
    - _Pattern_: do not add `data-testid` attributes. Tests select elements via their BEM class names (`page.locator('.kol-component__element')`).
    - _Alternative_: add `data-testid` and use `getByTestId()`.
    - _Reason_: BEM class names are already present, stable, and semantically tied to the component. Using them keeps production markup clean of test-only concerns.
14. **Test co-location — all tests live next to the component**
    - _Pattern_: all test files sit directly alongside `component.tsx` — snapshot tests (`snapshot.spec.tsx`, Jest) and interaction tests (`<component>.e2e.ts`, further files `<component>.<topic>.e2e.ts`, Playwright). File names are uniform across components; `component-structure.spec.ts` pins the names of the interaction tests.
    - _Alternative_: group tests into a dedicated `test/` subdirectory.
    - _Reason_: co-located tests are easier to discover and keep related files visible side-by-side.
15. **Public API parity during migration — the FC face is not the public face**
    - _Pattern_: a skeleton migration keeps the WC's public `@Prop`/`@Method` set byte-identical to the predecessor: same members, same schema-alias types, same defaults, same JSDoc (including `@deprecated`). The WC implements only `WebComponentInterface<Api>`: the schema-alias types travel through the prop definitions, and the public-api contract tests pin the members, so drift fails the build. Internal FC props without a public predecessor prop stay internal (fed from defaults, no public `@Prop` added).
    - _Alternative_: expose every FC prop 1:1 as a public `@Prop` and declare props with the internal primitive types.
    - _Reason_: the public API is a compatibility contract (adapters, IntelliSense, `custom-elements.json` are generated from `prop.docs`/`method.docs`). Growing it silently (e.g. link gained `_ariaOwns`, `_customClass`, `_tabIndex`, `click()`) or dropping its documentation is a breaking change disguised as a refactor. See [§4 Public API Contract](#public-api-contract-migration-parity).
16. **Shared orchestrator base for tag variants of one FC**
    - _Pattern_: elements that render the same FC (`kol-button`/`kol-button-link`/`kol-split-button`, `kol-dialog`/`kol-modal`, `kol-link`/`kol-link-button`, `kol-table-stateless`/`kol-table-stateful`) (`kol-accordion`/`kol-details`, …) share an abstract base class next to the element (`accordion/base.tsx`, `button/base.tsx`, `dialog/base.tsx`, `link/base.tsx`, `table-stateless/base.tsx`) that extends `BaseWebComponent<Api>` and holds Behaviors, handlers and the FC render call. A decorated base (`accordion/base.tsx`) also declares the shared Stencil members and lifecycle methods; the element keeps `@Component`, `@Element`, its differences and `render()`. A decorator-free base holds `apply<Prop>()` methods; the element declares the Stencil members and delegates from its watchers and lifecycle methods. `component-structure.spec.ts` checks that the elements rendering one FC share a base.
    - _Alternative_: copy the orchestrator into every element (the state before this decision: ~350 identical lines in `component.tsx` and `wc.tsx`), or let the variants instantiate a `shadow:false` twin of the public element.
    - _Reason_: the base is not a layer between WC and FC (decision 1 stays intact) — it _is_ the WC's implementation, written once. With the TypeScript target ES2022, Stencil merges the decorated members and lifecycle hooks of a base class into the component, so a decorated base declares the shared surface once; plain methods and fields are inherited at runtime like the ones of `BaseWebComponent`. Anything that needs the host element (e.g. the form-association controller) is created from the concrete constructor after `super()`, because Stencil registers the host at the start of the component class's constructor.
17. **DOM structure and BEM classes are a theming contract, not public API**
    - _Pattern_: a change of the internal DOM structure or of the BEM classes it needs ships in at least a minor release as a **theming breaking change**: release label `release:theming`, old and new classes listed in the pull request, all themes of this repository adapted in the same change. See [Theming Contract](#theming-contract-shadow-dom-structure-and-bem-classes).
    - _Alternative_: treat every class or node change as a breaking change that waits for the next major release.
    - _Reason_: themes can be adapted to such a change largely automatically through their own visual snapshots and the zero-visual-delta workflow. Holding back structural cleanups (single BEM root, registered classes) until a major release would keep known non-conformities alive for a long time without protecting anyone more than the changelog entry does.
18. **Explicit schema types per prop**
    - _Pattern_: every prop's value type is the named schema type from `src/schema/props`; the prop bag, the prop definition in `internal/props`, the `@Prop` declaration, the watcher and the apply method all reference that name, and no layer inlines a native type. See [Explicit Schema Types per Prop](#explicit-schema-types-per-prop).
    - _Alternative_: type prop definitions and component signatures with bare natives (`SimpleProp<'disabled', boolean>`) and keep the schema name only on the prop bag.
    - _Reason_: the type is defined once and every layer points at the same name, so drift between the layers fails the compiler instead of surfacing in review; apply and watcher signatures carry the domain term; and the prop definitions binding one render key are connected by their shared schema type, not only by the key string. Naming a type never changes its structure, so adopting it is invisible to consumers. The pinned Stencil's un-coerced attribute parsing for imported aliases (stenciljs/core#4663) is a known test-toolchain caveat, not a reason to inline natives.
19. **Form fields share the `kol-form-field` root**
    - _Pattern_: the form fields render the shared shell root `kol-form-field` and carry their own block as an additional class; see [Shared Shell Root of the Form Fields](#shared-shell-root-of-the-form-fields).
    - _Alternative_: give every field a root with its own block and elements (`kol-input-email__label`, `__input`, `__msg`).
    - _Reason_: the shell is one structure for 14 fields, and every theme styles it once through the shell blocks. Own roots per field would break the theming of all 14 fields in all themes for uniform BEM naming alone, without any change for users.
20. **Element wrappers around embedded roots instead of BEM mixes**
    - _Pattern_: an embedded FC root sits inside an element of the embedding block; see [Embedded Roots Keep Their Element Wrapper](#embedded-roots-keep-their-element-wrapper).
    - _Alternative_: a BEM mix that puts the embedding element class on the embedded root and saves one node.
    - _Reason_: the wrapper keeps the rules of both blocks on separate nodes; a mix would make them compete and change the theming contract of every affected component.

## 10. Quality Requirements

- Maintainability: the WC is the single orchestrator, reducing the number of classes and the cost of change.
- Reliability: schema helpers validate every external value before it mutates state.
- Testability: the FC is a pure renderer and can be unit tested in isolation; Behaviors can be tested standalone. Snapshot tests (Jest) verify DOM output; interaction tests (Playwright) verify user-facing behaviour.
- Performance: **optimized re-rendering** — public props are normalized and stored as render props (no re-render); only `@State` changes trigger re-renders. Stencil batches simultaneous prop/state changes into a single re-render.
- Accessibility: follow repository-wide a11y presets and prefer `KolTooltip` over `title` attributes.
- Security: avoid direct DOM injection; rely on typed props and validation to prevent XSS.

## 11. Risks and Technical Debt

- The transitional `shadow:false` WCs are temporary scaffolding; they should be removed as consumers migrate to render FCs directly.
- WCs with many props can accumulate verbose watcher boilerplate; the `PropDefinition.apply()` pattern keeps each watcher to one line, but a component with dozens of props still produces dozens of watchers.
- Behaviors that hold listener references must clean up in `disconnectedCallback` to avoid leaks (see the Event Handler Policy warning).

## 12. Glossary

| Term                     | Definition                                                                                                                                                                                                 |
| ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **BEM**                  | Block Element Modifier naming convention for CSS class names.                                                                                                                                              |
| **BemRootNodeFC**        | Single-root BEM wrapper FC. Renders one root node (`<div>` or the element named by `component`) with `class="kol-block kol-block--…"` from a type-checked `block` and `modifiers`.                         |
| **Behavior**             | Optional, composable unit of reusable logic living inside a WC; extends `BaseBehavior`. Example: `TooltipBehavior`.                                                                                        |
| **Orchestrator (WC)**    | The web component, which directly owns lifecycle, prop normalization, state management, Behavior composition and rendering.                                                                                |
| **Functional Component** | Pure renderer without side effects that exclusively works with Props.                                                                                                                                      |
| **Props**                | Normalized and validated props or internal state passed to functional components. Must always be initialized.                                                                                              |
| **Render props**         | Validated, normalized prop values stored on the WC via `setRenderProp` and read via `getRenderProp` for rendering.                                                                                         |
| **Schema Helper**        | Utility providing `normalize` (unknown → TInternal), `validate` (TInternal → boolean) and `apply` (normalize + validate + callback) for props.                                                             |
| **Schema Type**          | Named value type of one prop in `src/schema/props` (e.g. `DisabledPropType`); the single spelling every layer references.                                                                                  |
| **StateAccess**          | `{ setState, getState }` bundle a WC passes to a Behavior; `BaseWebComponent.stateLess` is the no-op sentinel for stateless Behaviors.                                                                     |
| **Stencil**              | Compiler for building framework-agnostic web components.                                                                                                                                                   |
| **Transitional WC**      | A `shadow:false` WC that renders an FC into the light DOM so legacy consumers can reach inner BEM classes; deleted once consumers migrate.                                                                 |
| **Watch Decorator**      | Stencil decorator (`@Watch`) that observes prop changes.                                                                                                                                                   |
| **`*Api` type**          | The complete API definition of a component: the props config plus the `ApiFromConfig` extras (`Callbacks`, `Methods`, `Refs`, `Emitters`, `Listeners`) in `internal/functional-components/<name>/api.tsx`. |
