# Testkonzept für Anwendungen mit KoliBri

Dieses Konzept beschreibt, wie eine Anwendung, die KoliBri nachnutzt, auf drei Ebenen getestet wird:
**Unit-Tests**, **Komponententests** und **End-to-End-Tests (E2E)**. Für jede Ebene nennt es das Werkzeug,
die Einrichtung, die Regeln und ein lauffähiges Beispiel für denselben fachlichen Interaktionsfall.

Die Beispiele verwenden React mit dem Adapter `@public-ui/react-v19`. Mit Angular, Vue oder einem anderen
Framework bleiben Werkzeuge, Abfragen und Regeln gleich; nur das Rendern im Komponententest nutzt die
jeweilige Testing-Library-Variante (z. B. `@testing-library/angular`, `@testing-library/vue`).

## 1. Grundsatz: Die Anwendung testet ihre Nutzung von KoliBri, nicht KoliBri

KoliBri prüft seine Komponenten selbst mit Unit-, Snapshot-, Visual- und E2E-Tests, einschließlich
Barrierefreiheit und Theming. Eine Anwendung testet deshalb nicht, ob `kol-button` richtig rendert, sondern:

- ihre eigene Fachlogik,
- ob ihre Komponenten KoliBri richtig verwenden (Props, Callbacks, Formularfluss),
- ob die fertige Anwendung im echten Browser für die Nutzenden funktioniert.

| Ebene           | Werkzeug                                                                           | Umgebung        | Prüft                                                                                | Prüft nicht                                 | Anteil           |
| --------------- | ---------------------------------------------------------------------------------- | --------------- | ------------------------------------------------------------------------------------ | ------------------------------------------- | ---------------- |
| Unit-Test       | [Vitest](https://vitest.dev/) (alternativ Jest)                                    | Node, kein DOM  | Berechnungen, Validierung, Mapper, Zustandslogik                                     | Rendering, Interaktion                      | viele, Millisek. |
| Komponententest | Vitest + happy-dom + Testing Library + `shadow-dom-testing-library` + `user-event` | Simuliertes DOM | Eigene Komponenten mit **echten** KoliBri-Komponenten: Eingabe, Callbacks, Formular  | Layout, Sichtbarkeit, echte Tab-Reihenfolge | mittel, Sekunden |
| E2E-Test        | [Playwright](https://playwright.dev/) + `@axe-core/playwright`                     | Echter Browser  | Kritische Abläufe der gebauten Anwendung, Tastaturbedienung, Fokus, Barrierefreiheit | Jede Variante der Fachlogik                 | wenige, Minuten  |

Faustregel: Jede Regel wird auf der niedrigsten Ebene getestet, auf der sie sich zeigt. Eine
Betragsvalidierung gehört in den Unit-Test, dass die Fehlermeldung am Feld erscheint in den
Komponententest, dass ein Mensch das Formular mit der Tastatur abschicken kann in den E2E-Test.

## 2. Der Beispielfall: Zahlungen erfassen

Alle Beispiele testen denselben, repräsentativen Fall: Eine Nutzerin wählt die Art einer Zahlung, gibt
einen Betrag ein und fügt die Zahlung einer Liste hinzu; die Summe wird aktualisiert. Ein fehlender
Betrag zeigt eine Fehlermeldung am Feld.

### Fachlogik: `zahlungen.ts`

Die Fachlogik steht in einem eigenen Modul ohne React und ohne KoliBri. So ist sie im Unit-Test
direkt prüfbar.

```ts
export type ZahlungsArt = 'fracht' | 'versicherung';

export type Zahlung = {
	art: ZahlungsArt;
	betrag: number;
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

### Komponente: `ZahlungenErfassen.tsx`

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
		const next = [...zahlungen, { art, betrag }];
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
				{zahlungen.map((zahlung, index) => (
					<li key={index}>
						{zahlung.art === 'fracht' ? 'Fracht' : 'Versicherung'}: {formatEuro(zahlung.betrag)}
					</li>
				))}
			</ul>
			<p role="status">Summe: {formatEuro(summe(zahlungen))}</p>
		</>
	);
};
```

## 3. Unit-Tests

### Werkzeug

[Vitest](https://vitest.dev/) mit der Umgebung `node` (Standard). Jest ist gleichwertig, solange kein DOM
gebraucht wird; die Beispiele lassen sich mit `jest` statt `vitest` als Import-Quelle unverändert ausführen.

```bash
pnpm add -D vitest
```

### Regeln

- Unit-Tests importieren **weder React noch KoliBri**. Muss ein Test KoliBri mocken, um Fachlogik zu
  prüfen, steckt die Logik in der Komponente und gehört herausgezogen.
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
				{ art: 'fracht', betrag: 100 },
				{ art: 'versicherung', betrag: 25.5 },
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

## 4. Komponententests

Komponententests rendern die eigene Komponente **mit den echten KoliBri-Komponenten** in einem
simulierten DOM und bedienen sie wie ein Mensch. Die ausführliche Anleitung mit allen Sonderfällen steht
in [How to simulate user input on KoliBri components in Vitest](HOWTO_COMPONENT_TESTS_VITEST.md); dieser
Abschnitt fasst sie zusammen.

### Werkzeuge

| Werkzeug                                                                                   | Aufgabe                                                                                  |
| ------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------- |
| Vitest                                                                                     | Testrunner                                                                               |
| [happy-dom](https://github.com/capricorn86/happy-dom)                                      | DOM-Umgebung; unterstützt `adoptedStyleSheets`, `ResizeObserver` und `HTMLDialogElement` |
| `@testing-library/react`                                                                   | Rendern der eigenen Komponente                                                           |
| [`shadow-dom-testing-library`](https://github.com/konnorrogers/shadow-dom-testing-library) | Abfragen in die Shadow Roots der KoliBri-Komponenten (`findByShadowRole` usw.)           |
| `@testing-library/user-event`                                                              | Realistische Eingaben: Tippen, Klicken, Auswählen, Tastatur                              |
| `@testing-library/jest-dom`                                                                | Matcher wie `toHaveTextContent`, `toBeDisabled`                                          |

```bash
pnpm add -D vitest happy-dom @testing-library/react @testing-library/user-event @testing-library/jest-dom shadow-dom-testing-library
```

### Einrichtung

`vitest.config.ts`:

```ts
import react from '@vitejs/plugin-react-swc';
import { defineConfig } from 'vitest/config';

export default defineConfig({
	plugins: [react()],
	test: {
		environment: 'happy-dom',
		setupFiles: ['./vitest.setup.ts'],
	},
});
```

`vitest.setup.ts`:

```ts
import '@testing-library/jest-dom/vitest';
import { register } from '@public-ui/components';
import { defineCustomElements } from '@public-ui/components/loader';
import { DEFAULT } from '@public-ui/theme-default';
import { cleanup, configure } from '@testing-library/react';
import { afterEach } from 'vitest';

import { applyHappyDomWorkarounds } from './happy-dom-workarounds';

applyHappyDomWorkarounds();

// Derselbe Aufruf wie beim Start der Anwendung, mit dem Theme der Anwendung.
await register(DEFAULT, defineCustomElements);

// Die erste Abfrage einer Datei lädt die Komponenten nach und braucht länger als die Standard-Sekunde.
configure({ asyncUtilTimeout: 5000 });

// Ohne `globals: true` räumt Testing Library nicht selbst auf.
afterEach(cleanup);
```

Die Datei [`happy-dom-workarounds.ts`](../packages/samples/presentation/src/test/happy-dom-workarounds.ts)
in das eigene Projekt kopieren. Sie gleicht zwei Abweichungen von happy-dom aus, durch die alle
KoliBri-Komponenten sonst unsichtbar blieben und keine Abfrage nach Rolle und Namen träfe.

### Regeln

1. **Echte Komponenten statt handgeschriebener Mocks.** Ein Nachbau aus `<input>` und `<button>` testet
   eine Annahme über KoliBri, nicht KoliBri. Er weicht leicht ab: Reacts `onChange` feuert bei jedem
   Tastendruck, KoliBris `_on.onChange` erst beim Verlassen des Feldes. Ein Formular, das im Mock-Test
   grün ist, verhält sich dann in der Anwendung anders. Globale Mocks wie ein `getComputedStyle`, das
   immer „sichtbar“ meldet, verdecken zusätzlich echte Fehler.
2. **Im Shadow Root abfragen.** Das bedienbare Element (`<input>`, `<button>`, `<select>`) liegt im
   Shadow Root der Komponente. Abfragen mit `screen` aus `shadow-dom-testing-library` und dem Infix
   `Shadow`: `findByShadowRole`, `findByShadowLabelText`, `findByShadowText`.
3. **Nach Rolle und zugänglichem Namen suchen.** `findByShadowRole('spinbutton', { name: 'Betrag in Euro' })`
   prüft nebenbei, dass das Feld richtig beschriftet ist.
4. **Immer zuerst `findBy*`.** Die Komponenten werden asynchron geladen. `getBy*` erst, wenn die
   Komponente sicher gerendert ist.
5. **Mit `userEvent` bedienen**, nicht mit `fireEvent`. `user.type` löst pro Zeichen `onInput` aus;
   `onChange` folgt beim Verlassen des Feldes (`user.tab()`).
6. **Auf Ergebnisse prüfen.** Die eigene Ausgabe steht im Light DOM und wird mit normalen Abfragen
   geprüft; Callbacks werden über ihren Wert geprüft (`(event, value)`). Den `value` eines nativen
   `<select>` in `kol-select` nicht prüfen, er enthält interne Indizes.
7. **Grenzen kennen.** happy-dom berechnet kein Layout. `user.tab()` betritt keine Shadow Roots,
   `user.clear()` scheitert dort. Tab-Reihenfolge, Sichtbarkeit und Fokusfallen gehören in den E2E-Test.

### Beispiel: `ZahlungenErfassen.spec.tsx`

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
		expect(onChange).toHaveBeenLastCalledWith([{ art: 'versicherung', betrag: 25.5 }]);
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

`screen` kommt hier aus `shadow-dom-testing-library`. Es enthält auch die normalen Abfragen
(`getByRole`) für den Light DOM, sodass ein Import für beides genügt.

### Komponentenmethoden

Methoden wie `getValue()`, `focus()`, `showModal()` oder `close()` werden auf dem Custom Element
aufgerufen:

```ts
const dialog = document.querySelector('kol-dialog') as HTMLElement & { showModal: () => Promise<void> };
await dialog.showModal();
```

### Stubs: nur für reine Weiterreich-Komponenten

Reicht eine eigene Komponente nur Props an ein KoliBri-Tag durch, darf ein Stub die echte Komponente
ersetzen. Dann gilt:

- Der Stub ist ein Custom Element mit eigenem Tag-Namen, kein nachgebauter React-Ersatz für den Adapter
  (Beispiel: [`custom-element-stub.spec.tsx`](../packages/samples/presentation/src/test/custom-element-stub.spec.tsx)).
- Stubs stehen an einer Stelle und bilden die Event-Semantik nach (`onInput` pro Eingabe, `onChange`
  beim Übernehmen des Werts, Callback-Signatur `(event, value)`).
- Jeder Ablauf mit Stub ist zusätzlich durch mindestens einen Test mit echten Komponenten oder einen
  E2E-Test abgedeckt, damit ein KoliBri-Update eine Abweichung sichtbar macht.

### Jest statt Vitest

Wer Jest beibehalten muss, nutzt als Umgebung happy-dom ([`@happy-dom/jest-environment`](https://www.npmjs.com/package/@happy-dom/jest-environment))
statt jsdom; Abfragen und Regeln bleiben gleich. KoliBri wird als ES-Modul ausgeliefert, Jest braucht
dafür eine passende ESM- oder Transform-Konfiguration. Die Beispiele in diesem Repository laufen mit Vitest.

## 5. End-to-End-Tests

E2E-Tests prüfen die gebaute Anwendung in einem echten Browser. Nur hier sind Layout, Sichtbarkeit,
echte Fokus-Reihenfolge, Tastaturbedienung über Komponentengrenzen hinweg und Barrierefreiheit der
fertigen Seite prüfbar.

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
	projects: [
		{ name: 'chromium', use: { ...devices['Desktop Chrome'] } },
		{ name: 'firefox', use: { ...devices['Desktop Firefox'] } },
	],
	webServer: {
		// Die gebaute Anwendung testen, nicht den Dev-Server.
		command: 'pnpm build && pnpm preview --port 4173',
		url: 'http://localhost:4173',
		reuseExistingServer: !process.env.CI,
	},
});
```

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
5. **Wenige, kritische Abläufe.** Varianten der Fachlogik stehen in Unit- und Komponententests; E2E-Tests
   decken die Hauptwege ab.
6. **Visuelle Vergleiche nur für eigene Seiten.** `await expect(page).toHaveScreenshot()` erkennt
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

	test('hat keine automatisch erkennbaren Barrierefreiheitsfehler', async ({ page }) => {
		await expect(page.getByRole('button', { name: 'Zahlung hinzufügen' })).toBeVisible();

		const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();

		expect(violations).toEqual([]);
	});
});
```

## 6. Ablauf in der CI und bei KoliBri-Updates

| Wann                               | Was läuft                                   |
| ---------------------------------- | ------------------------------------------- |
| Jeder Commit, lokal im Watch-Modus | Unit- und Komponententests (`vitest`)       |
| Jeder Pull Request                 | Unit-, Komponenten- und E2E-Tests           |
| Update von KoliBri oder Theme      | Alle Ebenen, zusätzlich visuelle Vergleiche |

- KoliBri-Pakete (`@public-ui/components`, Adapter, Theme) mit **exakten Versionen** einbinden und
  gemeinsam aktualisieren, damit Komponenten, Adapter und Theme zusammenpassen.
- Ein Update-PR (z. B. von Renovate) läuft durch alle drei Ebenen. Weil die Komponententests die echten
  Komponenten verwenden, zeigen sie Änderungen am Verhalten, die ein Mock verdecken würde.
- Bei einem Minor-Update mit dem Changelog-Abschnitt _Theming_ ändern sich DOM-Struktur oder
  BEM-Klassen. Tests nach Regel 1 der E2E-Tests sind davon nicht betroffen; eigene CSS-Anpassungen an
  Komponenten sind es.

## 7. Checkliste

- [ ] Fachlogik liegt in Modulen ohne UI und ist per Unit-Test abgedeckt.
- [ ] Komponententests rendern echte KoliBri-Komponenten mit happy-dom; kein Mock des Adapters.
- [ ] Abfragen nach Rolle und zugänglichem Namen, im Shadow Root mit `findByShadow*`.
- [ ] Eingaben mit `userEvent`; `onInput`/`onChange` entsprechend ihrer Semantik geprüft.
- [ ] Stubs nur für reine Weiterreich-Komponenten, zentral und mit echter Event-Semantik.
- [ ] E2E-Tests gegen die gebaute Anwendung, ohne CSS- oder BEM-Selektoren in KoliBri-Komponenten.
- [ ] Pro kritischem Ablauf ein Tastatur-Test und ein axe-Scan.
- [ ] KoliBri-Updates laufen durch alle drei Ebenen.
