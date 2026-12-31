# 9. Architecture Decisions

This section documents the significant architectural decisions made during the development of Public UI - KoliBri. Each Architecture Decision Record (ADR) captures the context, decision, and consequences of important choices, providing transparency and rationale for future maintainers and contributors.

## 9.1 Decision Records

### ADR-001: Use Web Components as Foundation

**Status:** Accepted

**Context:**
KoliBri needs to be framework-agnostic and work with any JavaScript framework (React, Angular, Vue) or vanilla JavaScript. We need a technology that is standardized and will be supported long-term.

**Decision:**
Use Web Components (Custom Elements, Shadow DOM) as the foundation for all components.

**Consequences:**

- ✅ Framework-agnostic by design
- ✅ Based on W3C standards (long-term stability)
- ✅ Native browser support (no framework overhead)
- ✅ True encapsulation via Shadow DOM
- ❌ Requires polyfills for older browsers
- ❌ Shadow DOM can complicate certain styling scenarios
- ❌ Limited to Custom Elements API capabilities

**Alternatives Considered:**

- React components: Too coupled to React ecosystem
- Framework-specific libraries: Violates framework-agnostic goal
- Pure HTML/CSS: No component logic or reusability

### ADR-002: Use Stencil.js as Compiler

**Status:** Accepted

**Context:**
Writing Web Components directly is verbose and error-prone. We need a tool that improves developer experience while still generating standard Web Components.

**Decision:**
Use Stencil.js as the Web Component compiler.

**Consequences:**

- ✅ Excellent developer experience (TypeScript, JSX, decorators)
- ✅ Generates framework adapters automatically
- ✅ Optimized output (lazy loading, code splitting)
- ✅ Strong TypeScript support
- ❌ Dependency on Stencil project
- ❌ Learning curve for contributors
- ❌ Build step required

**Alternatives Considered:**

- Lit: Good DX, but no automatic framework adapter generation
- Native Web Components: Too verbose, poor DX
- Polymer: Deprecated and not actively maintained
- Custom solution: Too much maintenance overhead

### ADR-003: Separate Themes from Components

**Status:** Accepted

**Context:**
Different organizations need different visual designs (corporate design, design systems). Coupling styling with components makes customization difficult.

**Decision:**
Separate themes into independent packages that can be registered at runtime.

**Consequences:**

- ✅ Organizations can create custom themes without forking
- ✅ Runtime theme switching possible
- ✅ Multiple themes can be maintained independently
- ✅ Theme updates don't require component rebuilds
- ❌ More complex architecture
- ❌ Theme and component versions must be synchronized
- ❌ Additional packages to maintain

**Alternatives Considered:**

- CSS variables only: Insufficient for complex theming
- Inline styles: Couples styling with logic
- Multiple component versions: Maintenance nightmare
- Fork per organization: Fragmentation, no collaboration

### ADR-004: Use Shadow DOM for Encapsulation

**Status:** Accepted

**Context:**
Components need style isolation to prevent CSS conflicts. Global CSS in large applications often leads to unintended side effects.

**Decision:**
Use Shadow DOM for all components to achieve true style encapsulation.

**Consequences:**

- ✅ Perfect style isolation
- ✅ No CSS naming conflicts
- ✅ Components can't be accidentally broken by global styles
- ✅ Predictable rendering behavior
- ❌ Can't style component internals from outside (by design)
- ❌ Some CSS selectors don't work across shadow boundary
- ❌ Slightly more complex debugging

**Alternatives Considered:**

- No Shadow DOM: Style conflicts and unpredictable behavior
- Scoped styles (like Vue): Not true encapsulation
- CSS Modules: Requires build tooling, not standards-based
- BEM naming: Conventions can be broken, not enforced

### ADR-005: Use Adopted Style Sheets

**Status:** Accepted

**Context:**
Themes need to be applied efficiently to many component instances. Traditional style injection would be inefficient and create many duplicate style elements.

**Decision:**
Use Adopted Style Sheets API for theme application.

**Consequences:**

- ✅ Efficient style sharing across components
- ✅ Runtime theme switching without re-rendering
- ✅ Memory efficient (styles shared, not duplicated)
- ✅ Fast theme changes
- ❌ Requires modern browser (or polyfill)
- ❌ More complex theming implementation

**Alternatives Considered:**

- Style tags in each component: Inefficient, memory intensive
- Global styles with CSS custom properties: Breaks encapsulation
- Inline styles: Not maintainable, no CSS features
- Single style tag: Difficult to manage, no encapsulation

### ADR-006: Use TypeScript

**Status:** Accepted

**Context:**
JavaScript's dynamic nature leads to runtime errors that could be caught at compile time. Component APIs need strong typing for good developer experience.

**Decision:**
Write all code in TypeScript with strict mode enabled.

**Consequences:**

- ✅ Type safety catches errors early
- ✅ Excellent IDE support (autocomplete, refactoring)
- ✅ Self-documenting code via types
- ✅ Better maintainability
- ❌ Compilation step required
- ❌ Learning curve for contributors
- ❌ More verbose code

**Alternatives Considered:**

- JavaScript with JSDoc: Limited type checking
- Flow: Less ecosystem support than TypeScript
- Plain JavaScript: Too error-prone for large codebase
- Reason/ReScript: Too niche, limited adoption

### ADR-007: Use pnpm Workspace Monorepo

**Status:** Accepted

**Context:**
KoliBri consists of many packages (components, themes, adapters, tools) that need to be developed together but released independently.

**Decision:**
Use pnpm workspace as the monorepo solution with Nx for build orchestration.

**Consequences:**

- ✅ Efficient dependency management
- ✅ Shared dependencies (disk space savings)
- ✅ Strict dependency resolution (no phantom dependencies)
- ✅ Fast installs
- ✅ Nx provides intelligent caching and task orchestration
- ❌ More complex setup than single package
- ❌ pnpm less common than npm/yarn
- ❌ Steeper learning curve for new contributors

**Alternatives Considered:**

- npm workspaces: Less efficient than pnpm
- Yarn workspaces: Phantom dependencies issue
- Lerna: Overhead without pnpm's benefits
- Separate repositories: Coordination nightmare

### ADR-008: Five-Layer Styling Architecture

**Status:** Accepted

**Context:**
Styling needs to be separated between accessibility requirements, layout structure, and visual design. Teams need to customize appearance without breaking accessibility or layout.

**Decision:**
Implement a five-layer styling architecture:

1. A11y Preset Layer (accessibility baseline)
2. Basis Global Layer (global layout)
3. Basis Component Layer (component layout)
4. Theme Global Layer (global theme)
5. Theme Component Layer (component theme)

**Consequences:**

- ✅ Clear separation of concerns
- ✅ Accessibility can't be accidentally broken
- ✅ Themes can customize appearance without breaking layout
- ✅ Predictable style precedence
- ✅ Color schemes (dark/light) are exclusively a theme concern; the base layers stay color-scheme neutral (see ADR-018)
- ❌ More complex to understand initially
- ❌ More files to maintain
- ❌ Strict conventions required

**Alternatives Considered:**

- Flat CSS structure: Too easy to break things
- Two-layer (component + theme): Insufficient separation
- Theme-only styling: Accessibility not guaranteed
- Inline styles with theme tokens: Not maintainable

### ADR-009: Minimize CSS Custom Properties

**Status:** Accepted

**Context:**
CSS custom properties (variables) cross the shadow DOM boundary and remain in the global cascade. Overuse can lead to naming conflicts and unpredictable behavior.

**Decision:**
Use CSS custom properties sparingly, only for values that must be customizable from outside. Use SASS variables for internal calculations.

**Consequences:**

- ✅ Prevents variable name conflicts
- ✅ More robust components
- ✅ Clearer API surface
- ✅ Less confusion about what can be customized
- ❌ Less flexibility for advanced users
- ❌ More SASS compilation required

**Alternatives Considered:**

- Heavy use of CSS custom properties: Too many conflicts
- No CSS custom properties: Not customizable enough
- Everything as custom properties: Global namespace pollution
- Component-specific prefixes only: Still risks conflicts

### ADR-010: LTS/STS Release Model

**Status:** Accepted

**Context:**
Enterprises need stable, long-supported versions. Innovation requires rapid iteration. These needs conflict.

**Decision:**
Implement a dual release model:

- **LTS (Long-Term Support)**: 3 years support, conservative changes
- **STS (Short-Term Support)**: 15 months support, rapid innovation

**Consequences:**

- ✅ Enterprises get stability (LTS)
- ✅ Innovation continues (STS)
- ✅ Clear expectations for support duration
- ✅ Predictable upgrade cycles
- ❌ More versions to maintain
- ❌ More complex release management
- ❌ Documentation for multiple versions

**Alternatives Considered:**

- Single release line: Can't balance stability and innovation
- Only LTS: Slows innovation
- Only STS: No enterprise adoption
- Multiple concurrent majors: Too much maintenance

### ADR-011: Semantic Versioning Strict Compliance

**Status:** Accepted

**Context:**
Users need to trust that updates won't break their applications unexpectedly. Clear versioning helps with dependency management.

**Decision:**
Strictly follow Semantic Versioning 2.0:

- Major: Breaking changes
- Minor: New features, backwards compatible
- Patch: Bug fixes, backwards compatible

**Consequences:**

- ✅ Predictable upgrade safety
- ✅ Clear communication of changes
- ✅ Better dependency management
- ✅ Trust from community
- ❌ Major versions can come frequently
- ❌ Deprecation process takes time
- ❌ Cannot fix design mistakes easily

**Alternatives Considered:**

- Rolling releases: Unpredictable, risky
- Calendar versioning: Doesn't communicate breaking changes
- Loose SemVer: Erodes trust
- Pre-1.0 forever: Signals instability

### ADR-012: Auto-generate Framework Adapters

**Status:** Accepted

**Context:**
Supporting multiple frameworks (React, Angular, Vue, etc.) requires framework-specific wrappers. Manually maintaining these would be time-consuming and error-prone.

**Decision:**
Use Stencil output targets to automatically generate framework adapters from component definitions.

**Consequences:**

- ✅ No manual adapter maintenance
- ✅ Consistent APIs across frameworks
- ✅ Automatic updates when components change
- ✅ Less code to maintain
- ❌ Dependent on Stencil output target quality
- ❌ Limited control over generated code
- ❌ Framework-specific quirks harder to address

**Alternatives Considered:**

- Manual adapters: Too much maintenance
- Single framework: Violates framework-agnostic goal
- No adapters (use web components directly): Poor DX in some frameworks
- Separate adapter projects: Coordination overhead

### ADR-013: SLSA Build Level 3 for Supply Chain Security

**Status:** Accepted

**Context:**
Supply chain attacks are increasing. Users need assurance that published packages haven't been tampered with and were built from verified source code.

**Decision:**
Implement SLSA Build Level 3 with npm provenance for all published packages.

**Consequences:**

- ✅ Verifiable build provenance
- ✅ Supply chain security
- ✅ Increased trust from users
- ✅ Meets government/enterprise security requirements
- ❌ More complex CI/CD setup
- ❌ Requires GitHub OIDC configuration
- ❌ npm provenance support required

**Alternatives Considered:**

- No provenance: Less secure, doesn't meet some requirements
- SLSA Level 1/2: Insufficient security guarantees
- Self-signed signatures: Not verifiable by ecosystem
- Package signing only: Doesn't prove source

### ADR-014: Use Playwright for E2E Testing

**Status:** Accepted

**Context:**
Components need end-to-end testing across multiple browsers. Testing framework should support modern web technologies including Web Components and Shadow DOM.

**Decision:**
Use Playwright as the E2E testing framework.

**Consequences:**

- ✅ Excellent Shadow DOM support
- ✅ Multi-browser testing (Chromium, Firefox, WebKit)
- ✅ Fast and reliable
- ✅ Good developer experience
- ✅ Built-in accessibility testing (axe-core integration)
- ❌ Learning curve for contributors
- ❌ Test maintenance overhead

**Alternatives Considered:**

- Cypress: Weaker Shadow DOM support at the time
- Puppeteer: Chrome-only, less features
- Selenium: Older, slower, more complex
- TestCafe: Less ecosystem support

### ADR-015: Automatic Component-Level Lazy Loading via Stencil

**Status:** Accepted

**Context:**
Applications using KoliBri might not need all 50+ components loaded immediately. Bundle size and performance are critical concerns for web applications.

**Decision:**
Rely on Stencil's built-in lazy loading and code splitting capabilities, which automatically load only the components actually used in the application on a per-component basis.

**Consequences:**

- ✅ Components automatically loaded on-demand when first used
- ✅ No manual configuration required for lazy loading
- ✅ Minimal initial bundle size
- ✅ Optimal performance without developer intervention
- ✅ Each component compiled to separate bundle for efficient loading
- ❌ Requires modern bundler support for ES modules
- ❌ Additional HTTP requests for each component (mitigated by HTTP/2)

**Alternatives Considered:**

- Split into category packages: More complex maintenance, less flexible
- Single monolithic bundle: Larger initial load, slower performance
- Manual lazy loading: More developer burden, error-prone

### ADR-016: SASS Variables for Base Theme (No Design Tokens)

**Status:** Accepted

**Context:**
Design tokens (CSS custom properties) are becoming popular for theming, but they cross the Shadow DOM boundary and can be manipulated from outside the component, potentially breaking the component's appearance and reducing robustness.

**Decision:**
Use SASS variables exclusively for internal calculations and styling in the base theme. Organizations can optionally use design tokens in their custom themes, but the base theme avoids them to maintain component robustness and prevent external manipulation.

**Consequences:**

- ✅ Components remain robust and predictable in all environments
- ✅ No external manipulation of component internals via CSS variables
- ✅ Similar maintainability benefits as design tokens (variables, calculations)
- ✅ Organizations free to use design tokens in custom themes if desired
- ✅ Clear separation between component-internal styling and external customization
- ❌ Less runtime flexibility compared to CSS custom properties
- ❌ Theme changes require recompilation rather than runtime updates
- ❌ Cannot leverage some modern CSS features that rely on custom properties

**Alternatives Considered:**

- Heavy use of CSS custom properties: External manipulation risk, less robust
- Design Tokens W3C format: Same issues as CSS custom properties for base theme
- No variables at all: Poor maintainability, code duplication
- Component-specific CSS variables only: Still crosses Shadow DOM boundary

### ADR-017: Skeleton Component Architecture Pattern

**Status:** Superseded

The controller layer this decision described no longer exists. The skeleton architecture of the components is documented in [ARC42-SKELETON](../../packages/components/docs/ARC42-SKELETON.md).

### ADR-018: Color Schemes (Dark/Light) Live in Themes, Not in Base Styling

**Status:** Accepted

**Context:**
The five-layer styling architecture (ADR-008) separates layout (base layers in `@public-ui/components`) from visual design (theme layers in `@public-ui/theme-*`). Dark/light color schemes were never explicitly assigned to a layer. Without a rule, a color scheme could be introduced in the base styling, which would couple every theme to a base color decision, move contrast responsibility away from the theme, and make the `unstyled` baseline scheme-dependent.

**Decision:**
Color schemes are exclusively a theme concern:

- The base layers `kol-a11y`, `kol-global` and `kol-component` focus on layout and structure. They never use `@media (prefers-color-scheme: …)`, the `color-scheme` property, `light-dark()`, scheme-dependent tokens or scheme modifiers. Black and white in the base layers remain a contrast fallback, not a color design.
- Themes implement dark/light in `kol-theme-global` via tokens on `:host` (scheme switch at one place: `color-scheme` + `light-dark()`, `prefers-color-scheme`, or an opt-in attribute) or ship a separate dark export registered as an additional theme. `kol-theme-component` only references tokens.
- `forced-colors` (high contrast) is an accessibility mechanism using system color keywords and stays in the base `kol-forced-colors` layer. It is not a dark mode.

Details: [Base Styling vs. Theming Concept](../BASE_STYLING_VS_THEMING_CONCEPT.md).

**Consequences:**

- ✅ Base styling stays color-scheme neutral; `unstyled` renders identically under `light` and `dark`
- ✅ Every theme decides independently whether and how it offers dark mode
- ✅ Contrast verification (WCAG) per scheme stays with the theme that owns the colors
- ✅ Clear decision rule for moving styles between theme and base: a value that changes between light and dark stays in the theme
- ❌ Dark mode is not available "for free"; each theme has to implement it
- ❌ Themes that offer both schemes need snapshots per scheme

**Alternatives Considered:**

- Color scheme in the base styling: Couples all themes to one base palette, breaks the layout-only rule
- Color scheme as a component prop: Moves a design decision into the component API
- Global CSS custom properties switched by the host page: Not encapsulated, conflicts with ADR-009

### ADR-019: Reserved Z-Index Layers

**Status:** Accepted

**Context:**
`z-index` decides which elements lie above or below others. Used without a plan, overlays such as tooltips, sticky table parts or buttons above click areas end up in the wrong order, and applications cannot tell which values the components already occupy.

**Decision:**
KoliBri reserves two z-index layers and keeps all of its own values inside them:

- **Low layer, 1 to 10:** stacking inside regular components, for example:
  - the input container lies above its adornments and below its smart button,
  - an open collapsible or an input container with open suggestions lies above its neighbours,
  - sticky table columns and rows lie above the content of the table,
  - the dots of `kol-spin` stack among each other.
- **High layer, 1001 to 1010:** elements that lie above the application:
  - the skip navigation lies highest (1010),
  - tooltips follow (1007 and 1008),
  - toasts lie above the application content (1001).
- `0` keeps an element on the base layer; `auto` and the CSS-wide keywords set no layer.
- A comment directly above every `z-index` names what the element lies above or below.
- Themes use `z-index` as little as possible.

The Stylelint rule `kolibri/common-z-index-layers` enforces the layers and the comment in the components and in every theme.

**Consequences:**

- ✅ Applications know which layers the components occupy: 11 to 1000 stay free for them.
- ✅ Every `z-index` explains its purpose, which keeps the stacking order reviewable.
- ❌ Applications place their own overlays between 11 and 1000.
- ❌ A component that needs a new layer has to fit into the reserved ranges.

### ADR-020: Forced-Colors Styling Layers

**Status:** Accepted

**Context:**
Web Components must stay readable when the operating system runs in forced-colors mode (Windows High Contrast). Styling that hard-codes author colors breaks in this mode: borders disappear, state indicators vanish, and form controls lose their appearance. The five-layer styling architecture (ADR-008) has no dedicated home for forced-colors rules — putting them into the base or theme layers would mix system-driven color requirements with brand styling, and neither layer owns the system color keywords.

**Decision:**
Two styling layers extend the layer order and are reserved for forced-colors styling:

- `kol-forced-colors` (in `@public-ui/components`): accessibility baseline under `forced-colors: active` with system color keywords — borders, highlights and state indicators the browser must not recolor.
- `kol-theme-forced-colors` (in `@public-ui/theme-*`): theme-specific additions for forced colors, so a theme can fine-tune how its components respond without touching the base layer.

Rules:

- Both layers only apply under `forced-colors: active`.
- Dark mode stays out of these layers — forced colors is not dark mode (see the separation in the theming concept).
- Themes without forced-colors additions simply leave the theme layer empty.

The layer order is defined in `packages/components/src/components/_layer-order.scss`: `kol-a11y, kol-global, kol-component, kol-theme-global, kol-theme-component, kol-forced-colors, kol-theme-forced-colors`.

**Consequences:**

- ✅ Components stay readable in forced-colors mode without applications adding their own overrides.
- ✅ Forced-colors styling is standardized per layer; themes and components follow the same structure.
- ✅ The full layer order (7 layers) is documented and reproducible in `_layer-order.scss`.
- ❌ Two more layers are two more places to check when styling changes.
- ❌ Themes without forced-colors additions ship the baseline behavior only.

### ADR-021: A Component Host Emits Events Like the Native Element It Stands For

**Status:** Accepted

**Context:**
A KoliBri component renders its native controls inside a shadow root. Some render several of them: a search field with a clear button, a number field with steppers, a split button. For the consumer the component is one control. Today the host also receives events that only describe the inside of the shadow root, and it receives some events twice: once as the native event that leaves the shadow root and once as a KoliBri `CustomEvent` of the same name.

**Decision:**
For every event at the host, a component behaves as if the host were the native element it stands for (`kol-button` a `<button>`, `kol-input-text` an `<input>`). How many native elements the shadow root holds is invisible from outside. Where an `_on` callback exists for an event, it is called exactly when the event arrives at the host.

1. **One action, one event.** A listener on the host receives each event once. The exception is a listener registered with `capture: true`: it also sees the native event, because it runs before the component can stop it. Where KoliBri emits an event of its own, this event remains and carries the component value in `detail`; the native event of the same name is stopped inside the shadow root. `keydown` is the exception: the native event itself reaches the host, because WebKit runs the default action of untrusted key events too and a copy would move the focus twice on Tab. Events without a KoliBri counterpart, such as `focusin` and `focusout`, stay native. The KoliBri event is a real event of the native type (`FocusEvent`, `PointerEvent`, `MouseEvent`, `KeyboardEvent`, `InputEvent`, `Event`), not a `CustomEvent`. It takes over the data of the native event, such as `key`, `relatedTarget` and pointer coordinates, and keeps its behaviour: `focus` and `blur` do not bubble, and `preventDefault()` prevents the native default action, for example the navigation of a link.
2. **Focus belongs to the host.** `focus` and `focusin` are emitted when the focus enters the host from outside, `blur` and `focusout` when it leaves the host. A focus move between elements inside the shadow root emits none of them. This holds for keyboard, pointer and programmatic focus moves, and regardless of the inner element the focus enters or leaves through. It also holds for containers such as tabs and pagination. `blur` and `focusout` are held back by such a move, not lost: when the focus later leaves the host, each is emitted exactly once, no matter whether it leaves with Tab from an inner button, with a click on an empty area or by switching the window. They describe the move out of the host, not the earlier one inside.
3. **`relatedTarget`** names the element outside the host that the focus comes from or goes to, as far as the platform exposes it.
4. **A click counts once.** A click on an interactive element of the component or on its label is one `click` at the host. A click on a part that cannot be operated, such as the hint, is none.
5. **Hidden controls are silent.** An interactive element that is `aria-hidden` emits no events at the host: no `click`, no pointer, mouse, keyboard or focus events. This deliberately differs from native elements, whose steppers do emit `click`: such an element is a second way to operate the visible control and has no semantics of its own, so its events are an implementation detail. It also applies to the slider of `kol-input-range`, although it is visible and can be dragged: its value runs through the number field. If such an element changes the value, the component itself reports it with `input` and `change`. A hidden element does not keep the focus; operating it puts the focus on the visible control, as the steppers of a native number field do.
6. **Value events follow the native timing.** `input` and `change` are emitted when the native element would emit them, no matter which inner element changed the value. Clearing a search field emits `input` at once and `change` only when the focus leaves the field. An inner input that sends its native `change` because the focus moves to a button of the same component has not been left yet: the component holds the `change` back until the focus leaves the host. At most one is pending, with the latest value, and it is emitted before `blur`; if the value is again the one of the last `change`, none is emitted. Confirming with Enter emits it at once, as in a native field. All other events are never held back. The table "When `input` and `change` are emitted" lists the moment for each field.
7. **Disabled** means no `click`, no focus and no value events, like the native `disabled` attribute. It also holds for links, although a native `<a>` cannot be disabled.
8. **Slotted content** is not part of the component's inside. Its events bubble through the host as they do through a native container; `focusin` and `focusout` arrive this way too. As an exception to rule 2, the host emits no `focus` or `blur` when the focus moves between slotted content and an element outside the host, although slotted content is a child of the host, and the component does not add them. A move between the inside of the component and its slotted content crosses the boundary and is treated like leaving or entering the host: as in rule 1, the component stops the native event and emits its own `blur` or `focus` exactly once.
9. **At most one primary element.** By definition every component has at most one primary interactive element. `host.focus()` and `host.click()` act on exactly this element and trigger the same events as operating it by hand: one `focus` and `focusin`, or one `click`. Unlike the native methods they are asynchronous: they return a promise, wait until the component is rendered and themed, and resolve after the element has been operated. Code that depends on the result, for example on `document.activeElement`, has to `await` them. If the element is disabled, they do nothing.

Primary element where it is not obvious:

| Component                      | Primary element                                                  |
| ------------------------------ | ---------------------------------------------------------------- |
| `kol-tabs`                     | the selected tab                                                 |
| `kol-input-radio`              | the selected option, otherwise the first one that can be focused |
| `kol-toolbar`                  | the currently active entry                                       |
| `kol-input-range`              | the number field                                                 |
| Fields with extra buttons      | the input                                                        |
| `kol-split-button`             | the main button, not the toggle                                  |
| `kol-accordion`, `kol-details` | the heading button                                               |
| `kol-badge`                    | the smart button                                                 |
| `kol-card`                     | the link of the card, not the closer                             |
| `kol-tree`, `kol-skip-nav`     | the first entry                                                  |

Components without a primary element, for example `kol-pagination`, `kol-nav` and the tables, have neither method.

**Validity:**
The rules apply from version 5.1. Most of the change is a bug fix, since the host events of 5.0 contradict the native behaviour the components stand for: duplicate events, `focus` and `blur` for moves inside the component, and the moment of `change`.

Two parts are a deliberate breaking change in a minor version, because 5.0 documented them differently: the KoliBri events have the native type instead of `CustomEvent`, and `focus`, `blur`, `toggle` and the `close` of dialogs no longer bubble. By [semantic versioning](../../AGENTS.md#semantic-versioning) they belong in a major version. They ship with 5.1 nevertheless, because 5.0.0 was released only on 2026-12-24 and consumers coming from version 4 migrate anyway. The pull request carries the label `release:breaking-change`, and the migration notes list all changes that consumers notice.

Example, search field with a clear button:

| Action                                                   | Events at the host                                                    |
| -------------------------------------------------------- | --------------------------------------------------------------------- |
| Focus enters the field (Tab or click)                    | one `focus` and `focusin`, for a click also one `click`               |
| Typing                                                   | one `keydown` and `input` per key                                     |
| Focus moves between input and clear button               | no `focus`, `focusin`, `blur` or `focusout`                           |
| Click on the clear button                                | one `click` and one `input`, since the button is not `aria-hidden`    |
| Focus leaves the component, from the input or the button | one `change` if the value has changed, then one `blur` and `focusout` |

#### When `input` and `change` are emitted

`input` is emitted at once with every change of the value, in all form fields, and always before `change`. The moment of `change` is the native one: a text is finished only when the user leaves it, a choice is finished at once.

| Value is changed by                                                                                              | `change`                                                                                                |
| ---------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| Typing in `input-text`, `input-email`, `input-password`, `input-number`, `input-range`, `textarea`, `combobox`   | when the focus leaves the host, before `blur`, or on Enter in a one-line field                          |
| The clear button of `input-text` and `combobox`                                                                  | when the focus leaves the host, before `blur`                                                           |
| A choice in `input-checkbox`, `input-radio`, `select`, `single-select`, `input-file`, a suggestion of `combobox` | at once, after `input`                                                                                  |
| Arrow keys, step buttons and slider of `input-number` and `input-range`                                          | at once, after `input`; for the slider when it is released                                              |
| `input-date`, `input-color`                                                                                      | when the browser reports it, after `input`: with each complete date, or when the color picker is closed |

A focus move inside the host, for example to a smart button, never causes a `change`. The `_on` callbacks `onInput` and `onChange` are called at the same moments.

#### Event matrix

`+` the native counterpart has this event, `-` it does not. A KoliBri component has to emit the `+` events at its host and none of the `-` events. KoliBri events without a native counterpart come on top.

**Focus and pointer**

| Component (`kol-`)                                                                                                                      | Native counterpart                      | `focus` | `blur` | `focusin` | `focusout` | `click` | `mousedown` | `mouseup` | `pointerdown` | `pointerup` |
| --------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------- | :-----: | :----: | :-------: | :--------: | :-----: | :---------: | :-------: | :-----------: | :---------: |
| `button`, `button-link`, `popover-button`, `split-button`                                                                               | `<button>`                              |    +    |   +    |     +     |     +      |    +    |      +      |     +     |       +       |      +      |
| `link`, `link-button`, `tree-item`                                                                                                      | `<a href>`                              |    +    |   +    |     +     |     +      |    +    |      +      |     +     |       +       |      +      |
| `input-text`                                                                                                                            | `<input type="text/search/tel/url">`    |    +    |   +    |     +     |     +      |    +    |      +      |     +     |       +       |      +      |
| `input-email`                                                                                                                           | `<input type="email">`                  |    +    |   +    |     +     |     +      |    +    |      +      |     +     |       +       |      +      |
| `input-password`                                                                                                                        | `<input type="password">`               |    +    |   +    |     +     |     +      |    +    |      +      |     +     |       +       |      +      |
| `input-number`                                                                                                                          | `<input type="number">`                 |    +    |   +    |     +     |     +      |    +    |      +      |     +     |       +       |      +      |
| `textarea`                                                                                                                              | `<textarea>`                            |    +    |   +    |     +     |     +      |    +    |      +      |     +     |       +       |      +      |
| `combobox`                                                                                                                              | `<input list>`                          |    +    |   +    |     +     |     +      |    +    |      +      |     +     |       +       |      +      |
| `input-date`                                                                                                                            | `<input type="date/time/…">`            |    +    |   +    |     +     |     +      |    +    |      +      |     +     |       +       |      +      |
| `input-color`                                                                                                                           | `<input type="color">`                  |    +    |   +    |     +     |     +      |    +    |      +      |     +     |       +       |      +      |
| `input-file`                                                                                                                            | `<input type="file">`                   |    +    |   +    |     +     |     +      |    +    |      +      |     +     |       +       |      +      |
| `input-range`                                                                                                                           | `<input type="range">`                  |    +    |   +    |     +     |     +      |    +    |      +      |     +     |       +       |      +      |
| `input-checkbox`                                                                                                                        | `<input type="checkbox">`               |    +    |   +    |     +     |     +      |    +    |      +      |     +     |       +       |      +      |
| `input-radio`                                                                                                                           | `<input type="radio">`                  |    +    |   +    |     +     |     +      |    +    |      +      |     +     |       +       |      +      |
| `select`, `single-select`                                                                                                               | `<select>`                              |    +    |   +    |     +     |     +      |    +    |      +      |     +     |       +       |      +      |
| `accordion`, `details`                                                                                                                  | `<details>` + `<summary>`               |    +    |   +    |     +     |     +      |    +    |      +      |     +     |       +       |      +      |
| `dialog`, `drawer`, `modal`                                                                                                             | `<dialog>`                              |    +    |   +    |     +     |     +      |    +    |      +      |     +     |       +       |      +      |
| `form`                                                                                                                                  | `<form>`                                |    +    |   +    |     +     |     +      |    +    |      +      |     +     |       +       |      +      |
| `alert`, `badge`, `breadcrumb`, `card`, `nav`, `pagination`, `skip-nav`, `table-stateful`, `table-stateless`, `tabs`, `toolbar`, `tree` | container (`<div>`, `<nav>`, `<table>`) |    +    |   +    |     +     |     +      |    +    |      +      |     +     |       +       |      +      |

**Keyboard and text**

| Component (`kol-`)                                                                                                                      | Native counterpart                      | `keydown` | `keyup` | `beforeinput` | `input` | `change` | `select` | `paste` | `compositionstart` |
| --------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------- | :-------: | :-----: | :-----------: | :-----: | :------: | :------: | :-----: | :----------------: |
| `button`, `button-link`, `popover-button`, `split-button`                                                                               | `<button>`                              |     +     |    +    |       -       |    -    |    -     |    -     |    -    |         -          |
| `link`, `link-button`, `tree-item`                                                                                                      | `<a href>`                              |     +     |    +    |       -       |    -    |    -     |    -     |    -    |         -          |
| `input-text`                                                                                                                            | `<input type="text/search/tel/url">`    |     +     |    +    |       +       |    +    |    +     |    +     |    +    |         +          |
| `input-email`                                                                                                                           | `<input type="email">`                  |     +     |    +    |       +       |    +    |    +     |    +     |    +    |         +          |
| `input-password`                                                                                                                        | `<input type="password">`               |     +     |    +    |       +       |    +    |    +     |    +     |    +    |         +          |
| `input-number`                                                                                                                          | `<input type="number">`                 |     +     |    +    |       +       |    +    |    +     |    +     |    +    |         +          |
| `textarea`                                                                                                                              | `<textarea>`                            |     +     |    +    |       +       |    +    |    +     |    +     |    +    |         +          |
| `combobox`                                                                                                                              | `<input list>`                          |     +     |    +    |       +       |    +    |    +     |    +     |    +    |         +          |
| `input-date`                                                                                                                            | `<input type="date/time/…">`            |     +     |    +    |       -       |    +    |    +     |    -     |    +    |         -          |
| `input-color`                                                                                                                           | `<input type="color">`                  |     +     |    +    |       -       |    +    |    +     |    -     |    -    |         -          |
| `input-file`                                                                                                                            | `<input type="file">`                   |     +     |    +    |       -       |    +    |    +     |    -     |    -    |         -          |
| `input-range`                                                                                                                           | `<input type="range">`                  |     +     |    +    |       -       |    +    |    +     |    -     |    -    |         -          |
| `input-checkbox`                                                                                                                        | `<input type="checkbox">`               |     +     |    +    |       -       |    +    |    +     |    -     |    -    |         -          |
| `input-radio`                                                                                                                           | `<input type="radio">`                  |     +     |    +    |       -       |    +    |    +     |    -     |    -    |         -          |
| `select`, `single-select`                                                                                                               | `<select>`                              |     +     |    +    |       -       |    +    |    +     |    -     |    -    |         -          |
| `accordion`, `details`                                                                                                                  | `<details>` + `<summary>`               |     +     |    +    |       -       |    -    |    -     |    -     |    -    |         -          |
| `dialog`, `drawer`, `modal`                                                                                                             | `<dialog>`                              |     +     |    +    |       -       |    -    |    -     |    -     |    -    |         -          |
| `form`                                                                                                                                  | `<form>`                                |     +     |    +    |       -       |    -    |    -     |    -     |    -    |         -          |
| `alert`, `badge`, `breadcrumb`, `card`, `nav`, `pagination`, `skip-nav`, `table-stateful`, `table-stateless`, `tabs`, `toolbar`, `tree` | container (`<div>`, `<nav>`, `<table>`) |     +     |    +    |       -       |    -    |    -     |    -     |    -    |         -          |

**Form and state**

| Component (`kol-`)                                                                                                                      | Native counterpart                      | `invalid` | `submit` | `reset` | `toggle` | `close` | `cancel` |
| --------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------- | :-------: | :------: | :-----: | :------: | :-----: | :------: |
| `button`, `button-link`, `popover-button`, `split-button`                                                                               | `<button>`                              |     -     |    -     |    -    |    -     |    -    |    -     |
| `link`, `link-button`, `tree-item`                                                                                                      | `<a href>`                              |     -     |    -     |    -    |    -     |    -    |    -     |
| `input-text`                                                                                                                            | `<input type="text/search/tel/url">`    |     +     |    -     |    -    |    -     |    -    |    -     |
| `input-email`                                                                                                                           | `<input type="email">`                  |     +     |    -     |    -    |    -     |    -    |    -     |
| `input-password`                                                                                                                        | `<input type="password">`               |     +     |    -     |    -    |    -     |    -    |    -     |
| `input-number`                                                                                                                          | `<input type="number">`                 |     +     |    -     |    -    |    -     |    -    |    -     |
| `textarea`                                                                                                                              | `<textarea>`                            |     +     |    -     |    -    |    -     |    -    |    -     |
| `combobox`                                                                                                                              | `<input list>`                          |     +     |    -     |    -    |    -     |    -    |    -     |
| `input-date`                                                                                                                            | `<input type="date/time/…">`            |     +     |    -     |    -    |    -     |    -    |    -     |
| `input-color`                                                                                                                           | `<input type="color">`                  |     -     |    -     |    -    |    -     |    -    |    -     |
| `input-file`                                                                                                                            | `<input type="file">`                   |     +     |    -     |    -    |    -     |    -    |    +     |
| `input-range`                                                                                                                           | `<input type="range">`                  |     -     |    -     |    -    |    -     |    -    |    -     |
| `input-checkbox`                                                                                                                        | `<input type="checkbox">`               |     +     |    -     |    -    |    -     |    -    |    -     |
| `input-radio`                                                                                                                           | `<input type="radio">`                  |     +     |    -     |    -    |    -     |    -    |    -     |
| `select`, `single-select`                                                                                                               | `<select>`                              |     +     |    -     |    -    |    -     |    -    |    -     |
| `accordion`, `details`                                                                                                                  | `<details>` + `<summary>`               |     -     |    -     |    -    |    +     |    -    |    -     |
| `dialog`, `drawer`, `modal`                                                                                                             | `<dialog>`                              |     -     |    -     |    -    |    +     |    +    |    +     |
| `form`                                                                                                                                  | `<form>`                                |     -     |    +     |    +    |    -     |    -    |    -     |
| `alert`, `badge`, `breadcrumb`, `card`, `nav`, `pagination`, `skip-nav`, `table-stateful`, `table-stateless`, `tabs`, `toolbar`, `tree` | container (`<div>`, `<nav>`, `<table>`) |     -     |    -     |    -    |    -     |    -    |    -     |

- `paste` also stands for `copy` and `cut`, `compositionstart` also for `compositionupdate` and `compositionend`. In a password field, Chromium and WebKit send no `copy` and `cut`, Firefox does.
- A `-` for `paste` means that the component has no text to copy or to paste into. The browser sends the clipboard events to the element where the selection starts, whatever has the focus. WebKit limits Ctrl+A to the content of the component that has the focus, so a copy after it arrives at the host.
- `kol-single-select` has no native control that validates itself, so it emits no `invalid`.
- Every row also gets the generic events of any element: `contextmenu`, `dblclick`, `wheel`, `mouseover`, `mouseout`, `mouseenter`, `mouseleave`, the other `pointer*`, `touch*` and drag events.
- `input`, `change` and the other bubbling events of slotted fields pass through every container, including `<form>`. They are not listed as events of the container.
- The events of `kol-input-range` come from its number field, but only those a native range has as well; its slider is `aria-hidden` (rule 5).
- Containers emit `focus` and `blur` at the host boundary, although a native `<nav>` or `<table>` has none: the host of a shadow root is itself a target of these events. Their KoliBri events (`select`, `changepage`, `close` …) have no native counterpart and are not listed.
- `kol-split-button` is an exception to rule 1: its `_on.onClick` belongs to the main button. A click on the toggle arrives at the host as `click`, but does not call the callback, because that would run the main action when the menu opens.
- Not interactive and therefore not listed: `abbr`, `avatar`, `heading`, `icon`, `image`, `kolibri`, `meter`, `progress`, `quote`, `spin`, `version`.

**Consequences:**

- ✅ Consumers, form libraries and framework adapters can treat a component like the native element.
- ✅ Changing the inner structure of a component does not change its events.
- ✅ `event.detail` keeps carrying the component value.
- ✅ Listeners outside the component, for example global shortcuts on `document`, still get the pressed key.
- ❌ `detail` carries the component value, not the click count of a native `click`.
- ❌ Capture listeners additionally see the native event, see rule 1.
- ❌ Events of single inner controls are not observable through the host events.
- ❌ Listeners that rely on today's duplicate or inner events change their behaviour.
- ✅ One shared e2e test that runs through the event matrix covers all components. It compares each component with its native counterpart in the same browser, because browsers differ, for example in whether a click focuses a button.

**Alternatives Considered:**

- Keep the native event and drop the KoliBri event: closest to the platform, but breaks the documented `event.detail`
- Keep both events: every listener on the host runs twice
- Let the native event pass and rename the KoliBri event: capture listeners would see one event as well, but it breaks the existing event names and the value in `event.detail`. Native events also do not follow the rules: a click on a label arrives several times, `aria-hidden` controls emit, and `change` does not leave the shadow root
- Report inner focus changes at the host: exposes the inner structure and triggers validation too early

**Sources:**

The standards describe the native elements, not web components. That a host has to behave like its native element is the decision of this ADR. Sources read on 2026-12-31.

| Statement                                                                                                                                    |  Rule  | Source                                                                                                                                                                                                                                            |
| -------------------------------------------------------------------------------------------------------------------------------------------- | :----: | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `focus` and `blur` do not bubble, `focusin` and `focusout` do; all four are composed                                                         |  1, 2  | [UI Events, Focus Events](https://www.w3.org/TR/uievents/#events-focusevent)                                                                                                                                                                      |
| Dispatch ends below a parent that is itself the `relatedTarget`, so a focus event passes the shadow root only when the focus crosses it      |   2    | [DOM, Dispatching events](https://dom.spec.whatwg.org/#dispatching-events)                                                                                                                                                                        |
| `relatedTarget` is the element that loses or gains the focus                                                                                 |   3    | [UI Events, FocusEvent](https://www.w3.org/TR/uievents/#idl-focusevent)                                                                                                                                                                           |
| `click` is a `PointerEvent`                                                                                                                  |  1, 4  | [Pointer Events, click](https://www.w3.org/TR/pointerevents/#click-auxclick-and-contextmenu)                                                                                                                                                      |
| A click on a label may fire a `click` at the labelled control as well                                                                        |   4    | [HTML, The label element](https://html.spec.whatwg.org/multipage/forms.html#the-label-element)                                                                                                                                                    |
| `aria-hidden="true"` must not be used on a focusable element                                                                                 |   5    | [Using ARIA, Fourth Rule](https://www.w3.org/TR/using-aria/#fourth)                                                                                                                                                                               |
| `input` fires with each change of the value, `change` when the value is committed: at once for a choice, on leaving the field for typed text |   6    | [MDN, input event](https://developer.mozilla.org/en-US/docs/Web/API/Element/input_event), [MDN, change event](https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/change_event)                                                          |
| A pending `change` is fired before `blur`; it bubbles but is not composed                                                                    |   6    | [HTML, Focus update steps](https://html.spec.whatwg.org/multipage/interaction.html#focus-update-steps)                                                                                                                                            |
| Browser events of the user interface are composed, most others are not                                                                       |  1, 6  | [MDN, Event.composed](https://developer.mozilla.org/en-US/docs/Web/API/Event/composed)                                                                                                                                                            |
| A disabled form control prevents `click` events of the user                                                                                  |   7    | [HTML, The disabled attribute](https://html.spec.whatwg.org/multipage/form-control-infrastructure.html#enabling-and-disabling-form-controls:-the-disabled-attribute)                                                                              |
| Clipboard events go to the element where the selection starts                                                                                | matrix | [Clipboard API, Fire a clipboard event (2017 draft)](https://www.w3.org/TR/2017/WD-clipboard-apis-20170929/), [WebKit, Editor.cpp](https://github.com/WebKit/WebKit/blob/main/Source/WebCore/editing/Editor.cpp) (`findEventTargetFromSelection`) |
| Ctrl+A stays inside the shadow root that has the focus if nothing is selected                                                                | matrix | [WebKit, FrameSelection.cpp](https://github.com/WebKit/WebKit/blob/main/Source/WebCore/editing/FrameSelection.cpp) (`selectAll`)                                                                                                                  |

Without a source in a standard, because KoliBri decided it: no events from `aria-hidden` controls (rule 5), silent disabled links (rule 7), the asynchronous `focus()` and `click()` (rule 9), the component value in `detail` (rule 1) and the exceptions listed below the matrix.

Measured instead of quoted: `change` on Enter and the moments of `input-date`, `input-color` and the sliders (in Chromium, 2026-12-31), and the differences between the browsers. The e2e test `packages/components/src/e2e/host-events.e2e.ts` compares the events of the matrix with the native elements in Chromium, Firefox and WebKit.

Related: [Click Event Bubble/Emission Concept](../CLICK_EVENT_BUBBLE_CONCEPT.md), [Focus Propagation Concept](../FOCUS_PROPAGATION_CONCEPT.md)

---

## 9.2 Open Decisions

These decisions are under consideration and will be addressed in future planning cycles as the project evolves and new requirements emerge.

### OD-001: Server-Side Rendering Strategy

**Status:** Open

**Context:**
SSR support for Web Components is complex. Current hydrate adapter is limited. Full SSR solution needed for some use cases.

**Options:**

1. Improve existing hydrate adapter
2. Declarative Shadow DOM approach
3. Partner with SSR framework projects
4. Document limitations and workarounds

**Decision Timeline:** To be reviewed in upcoming quarterly planning sessions

### ADR-020: ARIA relations across the shadow boundary use element references

**Status:** Accepted

**Context:**
ARIA relations (`labelledby`, `describedby`, `details`, `controls`, `owns`, error message) connect an element inside a component's shadow root to a target element. String IDREF attributes are tree-scoped: an element inside the shadow root cannot resolve an ID that lives in the light DOM of the host page — the `_ariaControls` rollout on `kol-input-checkbox` rendered the attribute, and it stayed ineffective over the boundary (#11840, #11337). ARIA element references (`ariaControlsElements`, `ariaDetailsElements`, …) are JS object references, not tree-scoped, and cross shadow boundaries. Relations can exist on two sides at once: the component connects shadow-internal elements by string ID, and a consumer connects external elements to the same native control.

**Decision:**

- **Inside the shadow root:** relations to elements of the same tree use string IDREF attributes (`aria-labelledby="heading-id"`); the ids follow the readable nonce pattern (see the ARIA ID uniqueness concept in the architecture overview).
- **Across the shadow boundary:** relations to light-DOM elements are pushed as element references (`aria*Elements`) onto the native control — never as string IDREF attributes. The pattern follows `_ariaDetails` (#11414): the watcher caches the raw value, every render re-resolves the ids against the host's tree (`resolveTargets`) and writes only changes, feature-detected.
- **Collision rule: the external reference wins.** When an internal string relation and an external element reference target the same native control, the external reference takes precedence. Components therefore do not set an internal IDREF attribute for a relation a consumer can also target from outside (e.g. the checkbox `_ariaControls` renders no attribute — the element reference alone carries the relation).

**Consequences:**

- ✅ External relationships reach assistive technology across the shadow boundary.
- ❌ The mechanism depends on element reference support (`ARIAMixin`); VoiceOver does not announce the references yet — the platform gaps and fallbacks are tracked in [`KNOWN_ISSUES.md`](../../KNOWN_ISSUES.md).
- ❌ Consumers retarget these relations through the props (`_ariaControls`, `_ariaDetails`, …), not through attributes on the host element — the component resolves and pushes the references.
- The dedicated pattern research for checkbox/radio state communication is tracked in #11841.

---
