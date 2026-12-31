# Click Event Bubble/Emission Concept

Beschreibt, wie ein Click von einem HTML5-Element im Shadow DOM zum Host-Element einer KoliBri-Komponente gelangt. Die Regeln dahinter stehen in [ADR-021](arc42_de/09-architecture-decisions.md).

## Überblick

Der Host einer Komponente verhält sich wie das native Element, für das er steht: Ein Click auf ein bedienbares Element der Komponente ist genau ein `click` am Host, egal wie viele native Elemente der Shadow Root enthält. Konsumenten erhalten ihn auf zwei Wegen:

1. **Callback-Kanal** (`_on.onClick`): direkter JavaScript-Callback, `event.target` ist das innere Element
2. **DOM-Event-Kanal**: ein `click` am Host-Element, ein echtes `PointerEvent` mit dem Komponentenwert in `event.detail`

## Architektur

```
┌──────────────────────────────────────────────────────────────────┐
│ Konsument                                                        │
│   element.addEventListener('click', handler)               (2)   │
│   _on={{ onClick: handler }}                               (1)   │
└──────────────────────────────┬───────────────────────────────────┘
                 PointerEvent  │ target = Host, detail = Wert (2)
┌──────────────────────────────┴───────────────────────────────────┐
│ Shadow Root: connectHostEvents(host)                             │
│   hält Clicks auf aria-hidden, deaktivierte und nicht            │
│   bedienbare Elemente zurück                                     │
├──────────────────────────────────────────────────────────────────┤
│ Handler der Komponente, z. B. in BaseButtonWebComponent          │
│   setEventTarget(event, ctaRef.el)                               │
│   _on.onClick(event, value)                                (1)   │
│   dispatchHostEvent(host, KolEvent.click, value, event)    (2)   │
│     └─ beendet das native Event, übernimmt seine Daten           │
└──────────────────────────────┬───────────────────────────────────┘
                 PointerEvent  │ nativ
┌──────────────────────────────┴───────────────────────────────────┐
│ HTML5 Element: <button> / <a> (Functional Component)             │
└──────────────────────────────────────────────────────────────────┘
```

Hat eine Komponente keinen Wert zu einem Click, z. B. beim Schließen einer Meldung, bleibt es beim nativen Event. Es verlässt den Shadow Root, der Browser setzt den Host als `event.target`.

### Eingebettete Komponenten

Rendert eine Komponente eine andere Komponente in ihrem Shadow DOM (z. B. die Sortier-Buttons von `kol-table-stateless` oder die Buttons von `kol-pagination`), rendert sie deren Functional Component über ein Item (`createButtonItem`, `createLinkItem`, …, siehe [ARC42 – Embedded Components (Items)](../packages/components/docs/ARC42-SKELETON.md#embedded-components-items)). Das Item ruft die Callbacks auf und löst selbst keine DOM-Events aus. Über den Host entscheidet allein die einbettende Komponente.

## Utility-Funktionen und Typen

### `connectHostEvents(host, options)` — `packages/components/src/utils/host-events.ts`

Hört auf dem Shadow Root der Komponente zu und lässt nur die Events durch, die das native Gegenstück hätte. Wird in `connectedCallback` aufgerufen. Für den Click heißt das:

- `aria-hidden`-Elemente, deaktivierte Elemente und nicht bedienbare Teile wie der Hinweistext lösen am Host keinen `click` aus.
- Geslotteter Inhalt gehört nicht zum Shadow Root, seine Events laufen unverändert durch.

Focus und Blur beschreibt das [Focus Propagation Concept](FOCUS_PROPAGATION_CONCEPT.md#focus--und-blur-events-am-host).

### `dispatchHostEvent(host, type, detail, nativeEvent)` — `packages/components/src/utils/events.ts`

Löst am Host ein Event des nativen Typs aus:

- Klasse, `bubbles`, `cancelable` und `composed` entsprechen dem nativen Event. Aus `nativeEvent` werden die Daten übernommen, z. B. Koordinaten und `key`.
- `detail` trägt den Komponentenwert (z. B. `_value` bei Buttons, `_href` bei Links).
- Das native Event gleichen Namens verlässt den Shadow Root nicht. Ausgenommen ist `keydown`, das selbst den Host erreicht (ADR-021, Regel 1).
- `preventDefault()` am Host-Event verhindert die Standardaktion des nativen Events. Der Rückgabewert ist dann `false`.

### `dispatchDomEvent(target, event, detail)` — `packages/components/src/utils/events.ts`

Für KoliBri-Events ohne natives Gegenstück, z. B. `changepage` oder das `select` von `kol-tabs`. Sie sind `CustomEvent`s mit `bubbles`, `cancelable` und `composed`.

### `setEventTarget(event, element)` — `packages/components/src/schema`

Setzt das `target` eines Events für den Callback-Aufruf auf das innere HTML5-Element (z. B. `<button>`, `<a>`). Außerhalb des Hosts gilt es nicht, dort ist der Host das Target.

### Callback-Typen — `packages/components/src/schema/types/callbacks.ts`

```typescript
export type EventCallback<E extends Event> = (event: E) => void;
export type EventValueOrEventCallback<E extends Event, V> = ((event: E, value: V) => void) | EventCallback<E>;
```

- `EventCallback<E>` — einfacher Event-Handler ohne Wert
- `EventValueOrEventCallback<E, V>` — Handler mit optionalem Komponentenwert als zweitem Argument

## Umsetzung in Komponenten

### Button und Link

Die Handler liegen in den gemeinsamen Basisklassen (`components/button/base.tsx`, `components/link/base.tsx`) und werden der Functional Component als `handleClick` bzw. `handleAnchorClick` übergeben. Gekürzt:

```typescript
protected readonly handleAnchorClick = (event: Event): void => {
	const href = this.getRenderProp('href');
	const on = this.getRenderProp('on');
	if (typeof on?.onClick === 'function') {
		setEventTarget(event, this.ctaRef.el);
		on.onClick(event, href); // (1) Callback
	}
	if (this.host) {
		dispatchHostEvent(this.host, KolEvent.click, href, event); // (2) DOM-Event
	}
};
```

Die Tastaturbedienung braucht keinen eigenen Handler: Enter auf einem `<a href>` und Enter/Space auf einem `<button>` lösen nativ ein `click` aus.

### Formularfelder

`BaseFormFieldWebComponent` behandelt `click` und `keydown` für alle bedienbaren Elemente des Feldes an einer Stelle, der Option `onControlEvent` von `connectHostEvents`. Ein Click auf das Label zählt einmal.

## Konsumenten-Perspektive

```typescript
// (1) Callback-Kanal — typsicher, erhält den Komponentenwert:
<KolButton _label="Senden" _on={{ onClick: (event, value) => console.log(value) }} />

// (2) DOM-Event-Kanal — Standard-Web-API, z. B. für Framework-Integration:
document.querySelector('kol-button').addEventListener('click', (event) => {
	const value = event.detail; // Komponentenwert aus event.detail
});
```

### Vergleich der beiden Kanäle

| Eigenschaft     | Callback (`_on.onClick`)                      | DOM-Event (`addEventListener`)                  |
| --------------- | --------------------------------------------- | ----------------------------------------------- |
| API             | KoliBri-spezifisch                            | Standard Web API                                |
| Event-Target    | Inneres HTML5-Element                         | Host-Element (`kol-button`, `kol-link`, etc.)   |
| Komponentenwert | Als zweites Argument `value`                  | In `event.detail`                               |
| Typ             | `EventValueOrEventCallback<MouseEvent, V>`    | `PointerEvent`                                  |
| Bubbles         | Nein (direkter Funktionsaufruf)               | Ja (`bubbles: true, composed: true`)            |
| Geeignet für    | Direkte Framework-Integration (React, Vue...) | Vanilla JS, Event-Delegation, Framework-Adapter |
