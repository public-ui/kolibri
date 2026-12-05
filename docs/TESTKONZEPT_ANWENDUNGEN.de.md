# Testkonzept für Anwendungen mit KoliBri

Dieses Konzept beschreibt, wie eine Anwendung, die KoliBri nachnutzt, auf drei Ebenen getestet wird:
**Unit-Tests**, **Komponententests** und **End-to-End-Tests (E2E)**. Für jede Ebene nennt es das Werkzeug,
die Einrichtung, die Regeln und ein lauffähiges Beispiel für denselben fachlichen Interaktionsfall.

Die Beispiele gibt es für React (`@public-ui/react-v19`) und Angular (`@public-ui/angular-v21`). Fachlogik,
Unit-Tests und E2E-Tests sind für beide Frameworks identisch; nur Komponente und Komponententest
unterscheiden sich. Mit Vue oder einem anderen Framework gelten dieselben Regeln, das Rendern im
Komponententest übernimmt die jeweilige Testing-Library-Variante (z. B. `@testing-library/vue`).

> **Geprüft mit** KoliBri 5.0.0-beta.4, React 19.2, Angular 21.2, Vitest 4.1, happy-dom 21, MSW 2.15 und
> Playwright 1.63 (Chromium). Alle Codebeispiele dieses Dokuments liefen in dieser Kombination grün.
> Nicht geprüft sind der Abschnitt [Jest statt Vitest](#jest-statt-vitest) und andere Browser als Chromium.

## 1. Grundsatz: Die Anwendung testet ihre Nutzung von KoliBri, nicht KoliBri

KoliBri prüft seine Komponenten selbst mit Unit-, Snapshot-, Visual- und E2E-Tests, einschließlich
Barrierefreiheit und Theming. Eine Anwendung testet deshalb nicht, ob `kol-button` richtig rendert, sondern:

- ihre eigene Fachlogik,
- ob ihre Komponenten KoliBri richtig verwenden (Props, Callbacks, Formularfluss),
- ob die fertige Anwendung im echten Browser für die Nutzenden funktioniert.

| Ebene           | Werkzeug                                                                           | Umgebung        | Prüft                                                                                | Prüft nicht                                 | Anteil           |
| --------------- | ---------------------------------------------------------------------------------- | --------------- | ------------------------------------------------------------------------------------ | ------------------------------------------- | ---------------- |
| Unit-Test       | [Vitest](https://vitest.dev/)                                                      | Node, kein DOM  | Berechnungen, Validierung, Mapper, Zustandslogik                                     | Rendering, Interaktion                      | viele, Millisek. |
| Komponententest | Vitest + happy-dom + Testing Library + `shadow-dom-testing-library` + `user-event` | Simuliertes DOM | Eigene Komponenten mit **echten** KoliBri-Komponenten: Eingabe, Callbacks, Formular  | Layout, Sichtbarkeit, echte Tab-Reihenfolge | mittel, Sekunden |
| E2E-Test        | [Playwright](https://playwright.dev/) + `@axe-core/playwright`                     | Echter Browser  | Kritische Abläufe der gebauten Anwendung, Tastaturbedienung, Fokus, Barrierefreiheit | Jede Variante der Fachlogik                 | wenige, Minuten  |

Faustregel: Jede Regel wird auf der niedrigsten Ebene getestet, auf der sie sich zeigt. Eine
Betragsvalidierung gehört in den Unit-Test, dass die Fehlermeldung am Feld erscheint in den
Komponententest, dass ein Mensch das Formular mit der Tastatur abschicken kann in den E2E-Test.

Gemockt wird an der Grenze der Anwendung, nicht an der Grenze zu KoliBri: Das Backend wird in
Komponententests mit [MSW](#5-backend-an-der-grenze-mocken) und in E2E-Tests mit `page.route` ersetzt,
die KoliBri-Komponenten bleiben echt.

## 2. Der Beispielfall: Zahlungen erfassen

Alle Beispiele testen denselben, repräsentativen Fall: Eine Nutzerin wählt die Art einer Zahlung, gibt
einen Betrag ein und fügt die Zahlung einer Liste hinzu; die Summe wird aktualisiert. Ein fehlender
Betrag zeigt eine Fehlermeldung am Feld. Eine Seite speichert die erfassten Zahlungen im Backend.

### Fachlogik: `zahlungen.ts`

Die Fachlogik steht in einem eigenen Modul ohne Framework und ohne KoliBri. So ist sie im Unit-Test
direkt prüfbar und in React und Angular dieselbe.

```ts
export type ZahlungsArt = 'fracht' | 'versicherung';

export type Zahlung = {
	art: ZahlungsArt;
	betrag: number;
	id: string;
};

export const validateBetrag = (betrag: number | null): string | undefined => {
	if (betrag === null) {
		return 'Bitte einen Betrag eingeben.';
	}
	if (betrag <= 0) {
		return 'Der Betrag muss größer als 0 sein.';
	}
	return undefined;
};

export const summe = (zahlungen: Zahlung[]): number => zahlungen.reduce((total, zahlung) => total + zahlung.betrag, 0);

export const formatEuro = (betrag: number): string => new Intl.NumberFormat('de-DE', { currency: 'EUR', style: 'currency' }).format(betrag);
```

### React-Komponente: `ZahlungenErfassen.tsx`

```tsx
import { KolButton, KolForm, KolInputNumber, KolSelect } from '@public-ui/react-v19';
import React, { useState } from 'react';

import type { Zahlung, ZahlungsArt } from './zahlungen';
import { formatEuro, summe, validateBetrag } from './zahlungen';

const ARTEN = [
	{ label: 'Fracht', value: 'fracht' },
	{ label: 'Versicherung', value: 'versicherung' },
];

type Props = {
	onChange?: (zahlungen: Zahlung[]) => void;
};

export const ZahlungenErfassen = ({ onChange }: Props) => {
	const [art, setArt] = useState<ZahlungsArt>('fracht');
	const [betrag, setBetrag] = useState<number | null>(null);
	const [touched, setTouched] = useState(false);
	const [zahlungen, setZahlungen] = useState<Zahlung[]>([]);
	const fehler = validateBetrag(betrag);

	const hinzufuegen = () => {
		setTouched(true);
		if (fehler !== undefined || betrag === null) {
			return;
		}
		const next = [...zahlungen, { art, betrag, id: crypto.randomUUID() }];
		setZahlungen(next);
		setBetrag(null);
		setTouched(false);
		onChange?.(next);
	};

	return (
		<>
			<KolForm _on={{ onSubmit: hinzufuegen }}>
				<KolSelect _label="Art der Zahlung" _options={ARTEN} _value={art} _on={{ onChange: (_event, value) => setArt(value as ZahlungsArt) }} />
				<KolInputNumber
					_label="Betrag in Euro"
					_msg={fehler}
					_touched={touched}
					_value={betrag}
					_on={{ onInput: (_event, value) => setBetrag(value as number | null) }}
				/>
				<KolButton _label="Zahlung hinzufügen" _type="submit" />
			</KolForm>
			<ul aria-label="Erfasste Zahlungen">
				{zahlungen.map((zahlung) => (
					<li key={zahlung.id}>
						{zahlung.art === 'fracht' ? 'Fracht' : 'Versicherung'}: {formatEuro(zahlung.betrag)}
					</li>
				))}
			</ul>
			<p role="status">Summe: {formatEuro(summe(zahlungen))}</p>
		</>
	);
};
```

Die Angular-Variante derselben Komponente steht in [Abschnitt 4.6](#46-angular).

## 3. Unit-Tests

### Werkzeug

[Vitest](https://vitest.dev/) mit der Umgebung `node`. Angular-Projekte führen dieselben Tests über
`ng test` aus (siehe [Abschnitt 4.6](#46-angular)).

```bash
pnpm add -D vitest
```

### Unit- und Komponententests trennen

Unit-Tests brauchen kein DOM, Komponententests brauchen happy-dom und eine Setup-Datei, die KoliBri
registriert. Beide laufen deshalb als getrennte [Vitest-Projekte](https://vitest.dev/guide/projects) mit
eigener Umgebung. Ein Kommentar `// @vitest-environment node` in der Testdatei genügt nicht: Die
Setup-Datei des Komponententests läuft auch dann und scheitert ohne DOM.

`vitest.config.ts`:

```ts
import react from '@vitejs/plugin-react-swc';
import { defineConfig } from 'vitest/config';

export default defineConfig({
	plugins: [react()],
	test: {
		projects: [
			{
				extends: true,
				test: {
					name: 'unit',
					environment: 'node',
					include: ['src/**/*.spec.ts'],
				},
			},
			{
				extends: true,
				test: {
					name: 'component',
					environment: 'happy-dom',
					include: ['src/**/*.spec.tsx'],
					setupFiles: ['./vitest.setup.ts'],
				},
			},
		],
	},
});
```

Die Endung trennt die Projekte: `*.spec.ts` sind Unit-Tests, `*.spec.tsx` Komponententests.

### Regeln

- Unit-Tests importieren **weder ein Framework noch KoliBri**. Muss ein Test KoliBri mocken, um Fachlogik
  zu prüfen, steckt die Logik in der Komponente und gehört herausgezogen.
- Randfälle tabellarisch mit `test.each` abdecken: leer, null, Grenzwert, gültig.
- Formatierungen (`Intl`) einmal pro Format prüfen. `Intl.NumberFormat` setzt zwischen Betrag und
  Währungszeichen ein geschütztes Leerzeichen (` `).

### Beispiel: `zahlungen.spec.ts`

```ts
import { describe, expect, test } from 'vitest';

import { formatEuro, summe, validateBetrag } from './zahlungen';

describe('validateBetrag', () => {
	test.each([
		[null, 'Bitte einen Betrag eingeben.'],
		[0, 'Der Betrag muss größer als 0 sein.'],
		[-5, 'Der Betrag muss größer als 0 sein.'],
		[12.5, undefined],
	])('%s → %s', (betrag, fehler) => {
		expect(validateBetrag(betrag)).toBe(fehler);
	});
});

describe('summe', () => {
	test('addiert alle Beträge', () => {
		expect(
			summe([
				{ art: 'fracht', betrag: 100, id: '1' },
				{ art: 'versicherung', betrag: 25.5, id: '2' },
			]),
		).toBe(125.5);
	});

	test('ist 0 ohne Zahlungen', () => {
		expect(summe([])).toBe(0);
	});
});

describe('formatEuro', () => {
	test('formatiert deutsch mit Euro-Zeichen', () => {
		expect(formatEuro(125.5)).toBe('125,50 €');
	});
});
```

### Jest statt Vitest

Jest ist für Unit-Tests gleichwertig. Die Funktionen kommen dann aus `@jest/globals` statt aus `vitest`
(oder ohne Import aus den Globals von Jest); `describe`, `test`, `test.each` und `expect` haben dieselbe
Form. Für Komponententests mit Jest ersetzt [`@happy-dom/jest-environment`](https://www.npmjs.com/package/@happy-dom/jest-environment)
die Umgebung jsdom, das Setup entspricht [Abschnitt 4.2](#42-einrichtung) mit `jest.fn()` statt `vi.fn()`.
Diese Kombination ist nicht mit den Beispielen dieses Dokuments geprüft.

## 4. Komponententests

Komponententests rendern die eigene Komponente **mit den echten KoliBri-Komponenten** in einem
simulierten DOM und bedienen sie wie ein Mensch. Die ausführliche Anleitung mit allen Sonderfällen steht
in [How to simulate user input on KoliBri components in Vitest](HOWTO_COMPONENT_TESTS_VITEST.md); dieser
Abschnitt fasst sie zusammen.

### 4.1 Werkzeuge

| Werkzeug                                                                                   | Aufgabe                                                                                  |
| ------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------- |
| Vitest                                                                                     | Testrunner                                                                               |
| [happy-dom](https://github.com/capricorn86/happy-dom)                                      | DOM-Umgebung; unterstützt `adoptedStyleSheets`, `ResizeObserver` und `HTMLDialogElement` |
| `@testing-library/react` bzw. `@testing-library/angular`                                   | Rendern der eigenen Komponente                                                           |
| [`shadow-dom-testing-library`](https://github.com/konnorrogers/shadow-dom-testing-library) | Abfragen in die Shadow Roots der KoliBri-Komponenten (`findByShadowRole` usw.)           |
| `@testing-library/user-event`                                                              | Realistische Eingaben: Tippen, Klicken, Auswählen, Tastatur                              |
| `@testing-library/jest-dom`                                                                | Matcher wie `toHaveTextContent`, `toBeDisabled`                                          |

```bash
pnpm add -D vitest happy-dom @vitejs/plugin-react-swc @testing-library/react @testing-library/user-event @testing-library/jest-dom shadow-dom-testing-library
```

### 4.2 Einrichtung

Die Vitest-Konfiguration steht in [Abschnitt 3](#unit--und-komponententests-trennen). `vitest.setup.ts`:

```ts
import '@testing-library/jest-dom/vitest';
import { register } from '@public-ui/components';
import { defineCustomElements } from '@public-ui/components/loader';
import { DEFAULT } from '@public-ui/theme-default';
import { cleanup, configure } from '@testing-library/react';
import { afterEach } from 'vitest';

import { applyHappyDomWorkarounds } from './happy-dom-workarounds';

applyHappyDomWorkarounds();

await register(DEFAULT, defineCustomElements);

configure({ asyncUtilTimeout: 5000 });

afterEach(cleanup);
```

- `register(theme, defineCustomElements)` ist derselbe Aufruf wie beim Start der Anwendung, mit dem
  Theme der Anwendung.
- `asyncUtilTimeout`: Die erste Abfrage einer Datei lädt die Komponenten nach und braucht länger als die
  Standard-Sekunde.
- `afterEach(cleanup)`: Ohne `globals: true` in der Vitest-Konfiguration räumt Testing Library nicht
  selbst auf.

Die Datei [`happy-dom-workarounds.ts`](../packages/samples/presentation/src/test/happy-dom-workarounds.ts)
in das eigene Projekt kopieren. Sie gleicht zwei Abweichungen von happy-dom aus, durch die alle
KoliBri-Komponenten sonst unsichtbar blieben und keine Abfrage nach Rolle und Namen träfe.

### 4.3 Regeln

1. **Echte Komponenten statt handgeschriebener Mocks.** Ein Nachbau aus `<input>` und `<button>` testet
   eine Annahme über KoliBri, nicht KoliBri. Er weicht leicht ab: Reacts `onChange` feuert bei jedem
   Tastendruck, KoliBris `_on.onChange` erst beim Verlassen des Feldes. Ein Formular, das im Mock-Test
   grün ist, verhält sich dann in der Anwendung anders. Globale Mocks wie ein `getComputedStyle`, das
   immer „sichtbar“ meldet, verdecken zusätzlich echte Fehler.
2. **Im Shadow Root abfragen.** Das bedienbare Element (`<input>`, `<button>`, `<select>`) liegt im
   Shadow Root der Komponente. Abfragen mit `screen` aus `shadow-dom-testing-library` und dem Infix
   `Shadow`: `findByShadowRole`, `findByShadowLabelText`, `findByShadowText`. Dieses `screen` enthält auch
   die normalen Abfragen (`getByRole`) für den Light DOM, sodass ein Import für beides genügt.
3. **Nach Rolle und zugänglichem Namen suchen.** `findByShadowRole('spinbutton', { name: 'Betrag in Euro' })`
   prüft nebenbei, dass das Feld richtig beschriftet ist.
4. **Immer zuerst `findBy*`.** Die Komponenten werden asynchron geladen. `getBy*` erst, wenn die
   Komponente sicher gerendert ist.
5. **Bevorzugt mit `userEvent` bedienen.** `user.type` löst wie ein Mensch pro Zeichen `onInput` aus;
   `onChange` folgt beim Verlassen des Feldes (`user.tab()`). `fireEvent` funktioniert ebenfalls und
   setzt einen Wert mit einem einzigen Event, bildet die Bedienung aber weniger genau ab.
6. **Auf Ergebnisse prüfen.** Die eigene Ausgabe steht im Light DOM und wird mit normalen Abfragen
   geprüft; Callbacks werden über ihren Wert geprüft (`(event, value)`). Den `value` eines nativen
   `<select>` in `kol-select` nicht prüfen, er enthält interne Indizes.
7. **Grenzen kennen.** happy-dom berechnet kein Layout. `user.tab()` betritt keine Shadow Roots,
   `user.clear()` scheitert dort. Tab-Reihenfolge, Sichtbarkeit und Fokusfallen gehören in den E2E-Test.

### 4.4 Beispiel: `ZahlungenErfassen.spec.tsx`

```tsx
import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import React from 'react';
import { screen } from 'shadow-dom-testing-library';
import { describe, expect, test, vi } from 'vitest';

import { ZahlungenErfassen } from './ZahlungenErfassen';

describe('ZahlungenErfassen', () => {
	test('fügt eine Zahlung hinzu und aktualisiert die Summe', async () => {
		const user = userEvent.setup();
		const onChange = vi.fn();
		render(<ZahlungenErfassen onChange={onChange} />);

		await user.selectOptions(await screen.findByShadowRole('combobox', { name: 'Art der Zahlung' }), 'Versicherung');
		await user.type(await screen.findByShadowRole('spinbutton', { name: 'Betrag in Euro' }), '25.5');
		await user.click(await screen.findByShadowRole('button', { name: 'Zahlung hinzufügen' }));

		const liste = screen.getByRole('list', { name: 'Erfasste Zahlungen' });
		expect(liste).toHaveTextContent('Versicherung: 25,50 €');
		expect(screen.getByRole('status')).toHaveTextContent('Summe: 25,50 €');
		expect(onChange).toHaveBeenLastCalledWith([{ art: 'versicherung', betrag: 25.5, id: expect.any(String) }]);
	});

	test('zeigt die Fehlermeldung und fügt nichts hinzu, wenn der Betrag fehlt', async () => {
		const user = userEvent.setup();
		const onChange = vi.fn();
		render(<ZahlungenErfassen onChange={onChange} />);

		await user.click(await screen.findByShadowRole('button', { name: 'Zahlung hinzufügen' }));

		expect(await screen.findByShadowText('Bitte einen Betrag eingeben.')).toBeInTheDocument();
		expect(screen.getByRole('status')).toHaveTextContent('Summe: 0,00 €');
		expect(onChange).not.toHaveBeenCalled();
	});

	test('sendet das Formular mit Enter im Betragsfeld ab', async () => {
		const user = userEvent.setup();
		render(<ZahlungenErfassen />);

		await user.type(await screen.findByShadowRole('spinbutton', { name: 'Betrag in Euro' }), '100{Enter}');

		expect(screen.getByRole('status')).toHaveTextContent('Summe: 100,00 €');
	});
});
```

Komponentenmethoden wie `getValue()`, `focus()`, `showModal()` oder `close()` werden auf dem Custom
Element aufgerufen:

```ts
const dialog = document.querySelector('kol-dialog') as HTMLElement & { showModal: () => Promise<void> };
await dialog.showModal();
```

### 4.5 Stubs: nur für reine Weiterreich-Komponenten

Reicht eine eigene Komponente nur Props an ein KoliBri-Tag durch, darf ein Stub die echte Komponente
ersetzen. Dann gilt:

- Der Stub ist ein Custom Element mit eigenem Tag-Namen, kein nachgebauter Ersatz für den Adapter
  (Beispiel: [`custom-element-stub.spec.tsx`](../packages/samples/presentation/src/test/custom-element-stub.spec.tsx)).
- Stubs stehen an einer Stelle und bilden die Event-Semantik nach (`onInput` pro Eingabe, `onChange`
  beim Übernehmen des Werts, Callback-Signatur `(event, value)`).
- Jeder Ablauf mit Stub ist zusätzlich durch mindestens einen Test mit echten Komponenten oder einen
  E2E-Test abgedeckt, damit ein KoliBri-Update eine Abweichung sichtbar macht.

### 4.6 Angular

Angular 21 führt Unit- und Komponententests mit `ng test` über den Builder `@angular/build:unit-test`
aus, der Vitest verwendet. Abfragen, `userEvent` und Regeln sind dieselben wie bei React; gerendert wird
mit `@testing-library/angular`.

```bash
pnpm add -D vitest happy-dom @testing-library/angular @testing-library/dom @testing-library/user-event @testing-library/jest-dom shadow-dom-testing-library
```

Ausschnitt aus `angular.json`:

```json
"test": {
	"builder": "@angular/build:unit-test",
	"options": {
		"runnerConfig": "vitest.config.ts",
		"setupFiles": ["src/test-setup.ts"],
		"tsConfig": "tsconfig.spec.json"
	}
}
```

`vitest.config.ts`: Ohne Angabe verwendet der Builder jsdom; KoliBri braucht happy-dom.
`shadow-dom-testing-library` wird inline verarbeitet, weil sie Dateien von `@testing-library/dom` ohne
Dateiendung importiert, was Node in einem ES-Modul-Projekt ablehnt.

```ts
import { defineConfig } from 'vitest/config';

export default defineConfig({
	test: {
		environment: 'happy-dom',
		server: {
			deps: {
				inline: ['shadow-dom-testing-library'],
			},
		},
	},
});
```

`src/test-setup.ts` (TestBed initialisiert der Builder selbst; `happy-dom-workarounds.ts` wie in
[Abschnitt 4.2](#42-einrichtung)):

```ts
import '@testing-library/jest-dom/vitest';
import { register } from '@public-ui/components';
import { defineCustomElements } from '@public-ui/components/loader';
import { DEFAULT } from '@public-ui/theme-default';
import { configure } from '@testing-library/angular';

import { applyHappyDomWorkarounds } from './happy-dom-workarounds';

applyHappyDomWorkarounds();

await register(DEFAULT, defineCustomElements);

configure({ dom: { asyncUtilTimeout: 5000 } });
```

Die Komponente `zahlungen-erfassen.component.ts` verwendet dieselbe Fachlogik. Die Callbacks für `_on`
sind Felder der Klasse, weil Angular-Templates keine Pfeilfunktionen erlauben.

```ts
import { Component, computed, output, signal } from '@angular/core';
import { KolButton, KolForm, KolInputNumber, KolSelect } from '@public-ui/angular-v21';

import type { Zahlung, ZahlungsArt } from './zahlungen';
import { formatEuro, summe, validateBetrag } from './zahlungen';

@Component({
	selector: 'app-zahlungen-erfassen',
	imports: [KolButton, KolForm, KolInputNumber, KolSelect],
	template: `
		<kol-form [_on]="formCallbacks">
			<kol-select _label="Art der Zahlung" [_options]="arten" [_value]="art()" [_on]="artCallbacks"></kol-select>
			<kol-input-number _label="Betrag in Euro" [_msg]="fehler()" [_touched]="touched()" [_value]="betrag()" [_on]="betragCallbacks"></kol-input-number>
			<kol-button _label="Zahlung hinzufügen" _type="submit"></kol-button>
		</kol-form>
		<ul aria-label="Erfasste Zahlungen">
			@for (zahlung of zahlungen(); track zahlung.id) {
				<li>{{ zahlung.art === 'fracht' ? 'Fracht' : 'Versicherung' }}: {{ format(zahlung.betrag) }}</li>
			}
		</ul>
		<p role="status">Summe: {{ summeText() }}</p>
	`,
})
export class ZahlungenErfassenComponent {
	public readonly zahlungenChange = output<Zahlung[]>();

	protected readonly arten = [
		{ label: 'Fracht', value: 'fracht' },
		{ label: 'Versicherung', value: 'versicherung' },
	];
	protected readonly art = signal<ZahlungsArt>('fracht');
	protected readonly betrag = signal<number | null>(null);
	protected readonly touched = signal(false);
	protected readonly zahlungen = signal<Zahlung[]>([]);
	protected readonly fehler = computed(() => validateBetrag(this.betrag()));
	protected readonly summeText = computed(() => formatEuro(summe(this.zahlungen())));
	protected readonly format = formatEuro;

	protected readonly artCallbacks = { onChange: (_event: Event, value: unknown) => this.art.set(value as ZahlungsArt) };
	protected readonly betragCallbacks = { onInput: (_event: Event, value: unknown) => this.betrag.set(value as number | null) };
	protected readonly formCallbacks = { onSubmit: () => this.hinzufuegen() };

	private hinzufuegen(): void {
		this.touched.set(true);
		const betrag = this.betrag();
		if (this.fehler() !== undefined || betrag === null) {
			return;
		}
		this.zahlungen.update((zahlungen) => [...zahlungen, { art: this.art(), betrag, id: crypto.randomUUID() }]);
		this.betrag.set(null);
		this.touched.set(false);
		this.zahlungenChange.emit(this.zahlungen());
	}
}
```

`zahlungen-erfassen.component.spec.ts`:

```ts
import { render } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';
import { screen } from 'shadow-dom-testing-library';
import { describe, expect, test, vi } from 'vitest';

import { ZahlungenErfassenComponent } from './zahlungen-erfassen.component';

describe('ZahlungenErfassenComponent', () => {
	test('fügt eine Zahlung hinzu und aktualisiert die Summe', async () => {
		const user = userEvent.setup();
		const zahlungenChange = vi.fn();
		await render(ZahlungenErfassenComponent, { on: { zahlungenChange } });

		await user.selectOptions(await screen.findByShadowRole('combobox', { name: 'Art der Zahlung' }), 'Versicherung');
		await user.type(await screen.findByShadowRole('spinbutton', { name: 'Betrag in Euro' }), '25.5');
		await user.click(await screen.findByShadowRole('button', { name: 'Zahlung hinzufügen' }));

		expect(await screen.findByText('Versicherung: 25,50 €')).toBeInTheDocument();
		expect(screen.getByRole('status')).toHaveTextContent('Summe: 25,50 €');
		expect(zahlungenChange).toHaveBeenLastCalledWith([{ art: 'versicherung', betrag: 25.5, id: expect.any(String) }]);
	});

	test('zeigt die Fehlermeldung und fügt nichts hinzu, wenn der Betrag fehlt', async () => {
		const user = userEvent.setup();
		const zahlungenChange = vi.fn();
		await render(ZahlungenErfassenComponent, { on: { zahlungenChange } });

		await user.click(await screen.findByShadowRole('button', { name: 'Zahlung hinzufügen' }));

		expect(await screen.findByShadowText('Bitte einen Betrag eingeben.')).toBeInTheDocument();
		expect(screen.getByRole('status')).toHaveTextContent('Summe: 0,00 €');
		expect(zahlungenChange).not.toHaveBeenCalled();
	});

	test('sendet das Formular mit Enter im Betragsfeld ab', async () => {
		const user = userEvent.setup();
		await render(ZahlungenErfassenComponent);

		await user.type(await screen.findByShadowRole('spinbutton', { name: 'Betrag in Euro' }), '100{Enter}');

		expect(await screen.findByText('Summe: 100,00 €')).toBeInTheDocument();
	});
});
```

Der Unit-Test `zahlungen.spec.ts` aus [Abschnitt 3](#beispiel-zahlungenspects) läuft unverändert mit
`ng test`, die E2E-Tests aus [Abschnitt 6](#6-end-to-end-tests) unverändert gegen den Angular-Build.

## 5. Backend an der Grenze mocken

Echte Formulare laden und speichern Daten. Ersetzt wird dafür das Netzwerk, nicht der Code der
Anwendung und nicht KoliBri:

- **Komponententests:** [Mock Service Worker (MSW)](https://mswjs.io/) fängt `fetch` in Node ab. Die
  Anwendung ruft ihre echte API-Funktion auf, MSW antwortet.
- **E2E-Tests:** [`page.route`](https://playwright.dev/docs/mock) von Playwright beantwortet Anfragen im
  Browser. Gegen ein echtes Test-Backend laufen nur die wenigen Tests, die genau diese Integration prüfen.

```bash
pnpm add -D msw
```

API-Funktion `zahlungen-api.ts`:

```ts
import type { Zahlung } from './zahlungen';

export const speichereZahlungen = async (zahlungen: Zahlung[]): Promise<void> => {
	const response = await fetch('/api/zahlungen', {
		body: JSON.stringify(zahlungen),
		headers: { 'Content-Type': 'application/json' },
		method: 'POST',
	});
	if (!response.ok) {
		throw new Error(`Speichern fehlgeschlagen: ${response.status}`);
	}
};
```

Seite `ZahlungenSeite.tsx`, die erfasste Zahlungen speichert und das Ergebnis mit `KolAlert` meldet:

```tsx
import { KolAlert, KolButton } from '@public-ui/react-v19';
import React, { useState } from 'react';

import type { Zahlung } from './zahlungen';
import { speichereZahlungen } from './zahlungen-api';
import { ZahlungenErfassen } from './ZahlungenErfassen';

type Ergebnis = 'fehler' | 'gespeichert' | null;

export const ZahlungenSeite = () => {
	const [zahlungen, setZahlungen] = useState<Zahlung[]>([]);
	const [ergebnis, setErgebnis] = useState<Ergebnis>(null);

	const speichern = async () => {
		try {
			await speichereZahlungen(zahlungen);
			setErgebnis('gespeichert');
		} catch {
			setErgebnis('fehler');
		}
	};

	return (
		<>
			<ZahlungenErfassen onChange={setZahlungen} />
			<KolButton _label="Zahlungen speichern" _on={{ onClick: () => void speichern() }} />
			{ergebnis === 'gespeichert' && <KolAlert _alert _label="Zahlungen gespeichert" _type="success" />}
			{ergebnis === 'fehler' && <KolAlert _alert _label="Speichern fehlgeschlagen" _type="error" />}
		</>
	);
};
```

Komponententest `ZahlungenSeite.spec.tsx`. `onUnhandledRequest: 'error'` lässt jeden Test scheitern,
der eine nicht vorgesehene Anfrage stellt.

```tsx
import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import React from 'react';
import { screen } from 'shadow-dom-testing-library';
import { afterAll, afterEach, beforeAll, describe, expect, test } from 'vitest';

import { ZahlungenSeite } from './ZahlungenSeite';

const server = setupServer();

beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

const erfasseZahlung = async (user: ReturnType<typeof userEvent.setup>, betrag: string) => {
	await user.type(await screen.findByShadowRole('spinbutton', { name: 'Betrag in Euro' }), betrag);
	await user.click(await screen.findByShadowRole('button', { name: 'Zahlung hinzufügen' }));
};

describe('ZahlungenSeite', () => {
	test('sendet die erfassten Zahlungen an das Backend und meldet den Erfolg', async () => {
		let gesendet: unknown;
		server.use(
			http.post('*/api/zahlungen', async ({ request }) => {
				gesendet = await request.json();
				return new HttpResponse(null, { status: 204 });
			}),
		);
		const user = userEvent.setup();
		render(<ZahlungenSeite />);

		await erfasseZahlung(user, '100');
		await user.click(await screen.findByShadowRole('button', { name: 'Zahlungen speichern' }));

		expect(await screen.findByShadowRole('alert')).toHaveTextContent('Zahlungen gespeichert');
		expect(gesendet).toEqual([{ art: 'fracht', betrag: 100, id: expect.any(String) }]);
	});

	test('meldet einen Fehler, wenn das Backend ablehnt', async () => {
		server.use(http.post('*/api/zahlungen', () => new HttpResponse(null, { status: 500 })));
		const user = userEvent.setup();
		render(<ZahlungenSeite />);

		await erfasseZahlung(user, '100');
		await user.click(await screen.findByShadowRole('button', { name: 'Zahlungen speichern' }));

		expect(await screen.findByShadowRole('alert')).toHaveTextContent('Speichern fehlgeschlagen');
	});
});
```

## 6. End-to-End-Tests

E2E-Tests prüfen die gebaute Anwendung in einem echten Browser. Nur hier sind Layout, Sichtbarkeit,
echte Fokus-Reihenfolge, Tastaturbedienung über Komponentengrenzen hinweg und Barrierefreiheit der
fertigen Seite prüfbar. Die Tests kennen das Framework nicht: Dieselbe Spezifikation läuft gegen die
React- und die Angular-Anwendung.

### Werkzeuge

| Werkzeug                                                                     | Aufgabe                                             |
| ---------------------------------------------------------------------------- | --------------------------------------------------- |
| [Playwright](https://playwright.dev/) (`@playwright/test`)                   | Browser steuern, Locators, Assertions mit Auto-Wait |
| [`@axe-core/playwright`](https://www.npmjs.com/package/@axe-core/playwright) | Automatisierte Prüfung auf WCAG-Verstöße            |

```bash
pnpm add -D @playwright/test @axe-core/playwright
pnpm exec playwright install chromium
```

### Einrichtung: `playwright.config.ts`

```ts
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
	testDir: './e2e',
	forbidOnly: !!process.env.CI,
	retries: process.env.CI ? 2 : 0,
	use: {
		baseURL: 'http://localhost:4173',
		trace: 'on-first-retry',
	},
	projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
	webServer: {
		// Die gebaute Anwendung testen, nicht den Dev-Server.
		command: 'pnpm build && pnpm preview --port 4173 --strictPort',
		url: 'http://localhost:4173',
		reuseExistingServer: !process.env.CI,
	},
});
```

- `command` startet die gebaute Anwendung. `vite preview` gibt es nur in Vite-Projekten; eine
  Angular-Anwendung baut mit `ng build` und liefert `dist/<projekt>/browser` mit einem statischen Server
  aus.
- Weitere Browser kommen als zusätzliche Einträge in `projects` dazu (`devices['Desktop Firefox']`,
  `devices['Desktop Safari']`). Die Beispiele sind nur in Chromium geprüft. Dezimalzahlen in Zahlenfeldern
  werden mit Punkt eingegeben (`fill('25.5')`); ob ein Browser je nach Sprache auch ein Komma annimmt,
  unterscheidet sich zwischen Browsern und ist kein stabiler Testfall.

### Regeln

1. **Rollen und Beschriftungen statt CSS-Selektoren.** Die Locators `getByRole`, `getByLabel` und
   `getByText` von Playwright sehen in offene Shadow Roots hinein; KoliBri-Komponenten brauchen keine
   Sonderbehandlung. Die innere DOM-Struktur und die BEM-Klassen der Komponenten (`.kol-input-number__…`)
   sind kein Teil der öffentlichen API und können sich in einem Minor-Release ändern. Tests, die darauf
   zielen, brechen bei Updates.
2. **Auf Zustände warten, nicht auf Zeit.** Die Assertions von Playwright (`await expect(…).toHaveText(…)`)
   warten selbst; `page.waitForTimeout` ist nicht nötig.
3. **Mit der Tastatur bedienen.** Mindestens ein Test pro kritischem Ablauf nutzt nur `Tab`, `Enter`,
   `Space` und Pfeiltasten und prüft mit `toBeFocused`, wo der Fokus steht.
4. **Barrierefreiheit automatisch prüfen.** axe-core findet einen Teil der WCAG-Verstöße der eigenen Seite
   (fehlende Beschriftungen, Kontraste, Landmarks). Manuelle Prüfung mit Screenreader ersetzt das nicht.
5. **Backend gezielt ersetzen.** `page.route` beantwortet Anfragen der Seite; der Test prüft, was die
   Anwendung sendet, und wie sie auf Erfolg und Fehler reagiert.
6. **Wenige, kritische Abläufe.** Varianten der Fachlogik stehen in Unit- und Komponententests; E2E-Tests
   decken die Hauptwege ab.
7. **Visuelle Vergleiche nur für eigene Seiten.** `await expect(page).toHaveScreenshot()` erkennt
   ungewollte Layoutänderungen. Bilder hängen von Browser, Betriebssystem und Schriftarten ab und werden
   deshalb in einer festen Umgebung (z. B. dem Playwright-Docker-Image) erzeugt und verglichen.

### Beispiel: `e2e/zahlungen.spec.ts`

```ts
import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.describe('Zahlungen erfassen', () => {
	test.beforeEach(async ({ page }) => {
		await page.goto('/zahlungen');
	});

	test('erfasst zwei Zahlungen und zeigt die Summe', async ({ page }) => {
		const art = page.getByRole('combobox', { name: 'Art der Zahlung' });
		const betrag = page.getByRole('spinbutton', { name: 'Betrag in Euro' });
		const hinzufuegen = page.getByRole('button', { name: 'Zahlung hinzufügen' });

		await art.selectOption({ label: 'Fracht' });
		await betrag.fill('100');
		await hinzufuegen.click();

		await art.selectOption({ label: 'Versicherung' });
		await betrag.fill('25.5');
		await betrag.press('Enter');

		await expect(page.getByRole('list', { name: 'Erfasste Zahlungen' }).getByRole('listitem')).toHaveText(['Fracht: 100,00 €', 'Versicherung: 25,50 €']);
		await expect(page.getByRole('status')).toHaveText('Summe: 125,50 €');
	});

	test('ist vollständig per Tastatur bedienbar', async ({ page }) => {
		await page.getByRole('combobox', { name: 'Art der Zahlung' }).focus();
		await page.keyboard.press('Tab');
		await expect(page.getByRole('spinbutton', { name: 'Betrag in Euro' })).toBeFocused();
		await page.keyboard.type('42');
		await page.keyboard.press('Tab');
		await expect(page.getByRole('button', { name: 'Zahlung hinzufügen' })).toBeFocused();
		await page.keyboard.press('Enter');

		await expect(page.getByRole('status')).toHaveText('Summe: 42,00 €');
	});

	test('zeigt den Validierungsfehler am Feld', async ({ page }) => {
		await page.getByRole('button', { name: 'Zahlung hinzufügen' }).click();

		await expect(page.getByText('Bitte einen Betrag eingeben.')).toBeVisible();
		await expect(page.getByRole('status')).toHaveText('Summe: 0,00 €');
	});

	test('speichert die Zahlungen über das Backend', async ({ page }) => {
		let gesendet: unknown;
		await page.route('**/api/zahlungen', async (route) => {
			gesendet = route.request().postDataJSON();
			await route.fulfill({ status: 204 });
		});

		await page.getByRole('spinbutton', { name: 'Betrag in Euro' }).fill('100');
		await page.getByRole('button', { name: 'Zahlung hinzufügen' }).click();
		await page.getByRole('button', { name: 'Zahlungen speichern' }).click();

		await expect(page.getByRole('alert')).toContainText('Zahlungen gespeichert');
		expect(gesendet).toEqual([{ art: 'fracht', betrag: 100, id: expect.any(String) }]);
	});

	test('hat keine automatisch erkennbaren Barrierefreiheitsfehler', async ({ page }) => {
		await expect(page.getByRole('button', { name: 'Zahlung hinzufügen' })).toBeVisible();

		const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();

		expect(violations).toEqual([]);
	});
});
```

## 7. Ablauf in der CI und bei KoliBri-Updates

| Wann                               | Was läuft                                   |
| ---------------------------------- | ------------------------------------------- |
| Jeder Commit, lokal im Watch-Modus | Unit- und Komponententests                  |
| Jeder Pull Request                 | Unit-, Komponenten- und E2E-Tests           |
| Update von KoliBri oder Theme      | Alle Ebenen, zusätzlich visuelle Vergleiche |

- KoliBri-Pakete (`@public-ui/components`, Adapter, Theme) mit **exakten Versionen** einbinden und
  gemeinsam aktualisieren, damit Komponenten, Adapter und Theme zusammenpassen.
- Ein Update-PR (z. B. von Renovate) läuft durch alle drei Ebenen. Weil die Komponententests die echten
  Komponenten verwenden, zeigen sie Änderungen am Verhalten, die ein Mock verdecken würde.
- Bei einem Minor-Update mit dem Changelog-Abschnitt _Theming_ ändern sich DOM-Struktur oder
  BEM-Klassen. E2E-Tests nach Regel 1 sind davon nicht betroffen; eigene CSS-Anpassungen an
  Komponenten sind es.

## 8. Checkliste

- [ ] Fachlogik liegt in Modulen ohne UI und ist per Unit-Test abgedeckt.
- [ ] Unit- und Komponententests laufen als getrennte Vitest-Projekte (Node bzw. happy-dom).
- [ ] Komponententests rendern echte KoliBri-Komponenten mit happy-dom; kein Mock des Adapters.
- [ ] Abfragen nach Rolle und zugänglichem Namen, im Shadow Root mit `findByShadow*`.
- [ ] Eingaben mit `userEvent`; `onInput`/`onChange` entsprechend ihrer Semantik geprüft.
- [ ] Stubs nur für reine Weiterreich-Komponenten, zentral und mit echter Event-Semantik.
- [ ] Das Backend wird mit MSW bzw. `page.route` ersetzt, nicht der Code der Anwendung.
- [ ] E2E-Tests gegen die gebaute Anwendung, ohne CSS- oder BEM-Selektoren in KoliBri-Komponenten.
- [ ] Pro kritischem Ablauf ein Tastatur-Test und ein axe-Scan.
- [ ] KoliBri-Updates laufen durch alle drei Ebenen.
