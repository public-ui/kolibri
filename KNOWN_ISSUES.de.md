# Bekannte Probleme

Bekannte Probleme, die von der Plattform herrühren — Browser-, Screenreader- und Betriebssystem-Verhalten — und nicht von KoliBri selbst. Die englische Fassung dieses Dokuments liegt in [KNOWN_ISSUES.md](./KNOWN_ISSUES.md); beide Dateien tragen denselben Inhalt.

## Allgemein

### Eingeschränkte Unterstützung für `aria-description` (WAI-ARIA 1.2)

- `aria-description` wurde mit [WAI-ARIA 1.2](https://www.w3.org/TR/wai-aria-1.2/#aria-description) eingeführt, aber viele assistive Technologien haben es noch nicht übernommen und verlassen sich bei ergänzendem Text weiterhin ausschließlich auf `aria-describedby`. Komponenten, die `_ariaDescription` annehmen, rendern daher weiterhin verborgenes Fallback-Markup und setzen beide Attribute, damit ältere Screenreader die Beschreibung trotzdem ausgeben.

### VoiceOver kündigt ARIA-Elementreferenzen nicht an (`_ariaLabelledby`, `_ariaDetails`)

`kol-table-stateful`/`kol-table-stateless` (`_ariaLabelledby`) und die Formularfelder (`_ariaDetails`) verbinden externe Elemente über die Shadow-DOM-Grenze hinweg per ARIA-Elementreflektion (`ariaLabelledByElements`/`ariaDetailsElements`), weil einfache IDREFs diese Grenze nicht überqueren können. VoiceOver unter macOS kündigt diese Referenzen nicht an — und ein Experiment mit nativen Controls zeigt, dass die Lücke plattformseitig ist und nicht an KoliBri liegt: Eine Vanilla-Web-Component, deren inneres natives `<input>` die externen Referenzen via `ariaDetailsElements` trägt, bleibt genauso stumm wie die KoliBri-Felder. Die DOM-API selbst existiert in WebKit seit Safari 16.4, aber die Ansage erreicht die Nutzer nicht.

- **Fallback:** `_label` und `_hint` funktionieren mit jedem Screenreader.
- **Verifizieren mit:** NVDA oder JAWS unter Chromium, wo Elementreferenzen gefolgt werden.
- **Gleiches Muster:** Die Checkbox `_ariaControls` (#11840) setzt `ariaControlsElements` genauso auf die native Eingabe — die VoiceOver-Lücke trifft dort ebenfalls zu.
- **Reproduzieren:** Die Sample-Route `input-text/aria-details` stapelt die Control-Gruppe aus reinem nativem Markup über `demo-input-light`/`demo-input-shadow` (native Web-Components, siehe [demo-input-wc.ts](./packages/samples/react/src/@shared/demo-input-wc.ts)) zu den KoliBri-Feldern; `table/aria-labelledby` ist das Äquivalent für die Tabelle.

[Chromium-Issue 41469336](https://issues.chromium.org/issues/41469336),
[WebKit-Bug #179723](https://bugs.webkit.org/show_bug.cgi?id=179723),
[WebKit-Bug #233594](https://bugs.webkit.org/show_bug.cgi?format=multiple&id=233594),
[Mozilla-Bug #1769586](https://bugzilla.mozilla.org/show_bug.cgi?id=1769586),
[MDN: `ariaLabelledByElements`](https://developer.mozilla.org/en-US/docs/Web/API/Element/ariaLabelledByElements),
[Reference-Target-Proposal (WICG)](https://github.com/WICG/webcomponents/issues/1111)

### Screenreader-Unterstützung für `aria-details` ist stark fragmentiert (`_ariaDetails`)

Unabhängig von der obigen Elementreflektions-Lücke ist das Attribut `aria-details` selbst mit den heutigen Screenreadern kaum brauchbar. Eine vollständige Umsetzung muss drei Schritte beherrschen: das Vorhandensein der Details ankündigen, deren Inhalt vorlesen und das Ende des Detailbereichs signalisieren. Keine gängige Browser-/Screenreader-Kombination beherrscht das fehlerfrei (Daten von [a11ysupport.io](https://a11ysupport.io/tech/aria/aria-details_attribute), Stand Oktober 2026):

| Screenreader + Browser           | Präsenz | Inhalt | Ende | Urteil                                                                                |
| -------------------------------- | ------- | ------ | ---- | ------------------------------------------------------------------------------------- |
| NVDA + Chrome / Edge / Firefox   | ✅      | ✅     | ❌   | Teilweise brauchbar — liest den Inhalt, signalisiert aber nie, wo die Details enden   |
| JAWS + Chrome / Edge / Firefox   | ✅      | ❌     | ✅   | Schlecht — kündigt „Details verfügbar" an, liest den Inhalt aber oft nicht direkt vor |
| Orca + Firefox                   | ✅      | ✅     | ✅   | Vollständig — die einzige Kombination, die alle drei Schritte stabil erfüllt          |
| VoiceOver + Safari (macOS / iOS) | ❌      | ❌     | ❌   | Wird komplett ignoriert                                                               |
| TalkBack + Chrome (Android)      | ❌      | ❌     | ❌   | Wird komplett ignoriert                                                               |
| Narrator + Edge (Windows)        | ❌      | ❌     | ❌   | Wird komplett ignoriert                                                               |

Die Browser speisen das Attribut meist korrekt in den Accessibility Tree; die Lücke liegt auf der Screenreader-Seite. Anders als `aria-describedby` referenziert `aria-details` reiche, navigierbare Strukturen statt eines flachen Texts, und viele Screenreader können diese akustisch nicht navigieren.

**Empfehlung:** Verlasse dich nie allein auf `aria-details`. Lassen sich die Details ohne Informationsverlust zu einem Text abflachen, ziehe `_hint` oder `aria-describedby` vor. Andernfalls halte die Details sichtbar auf der Seite — zum Beispiel als `<details>`-Aufklapper oder als tastaturerreichbaren Link zu den Zusatzinformationen.

[a11ysupport.io: aria-details](https://a11ysupport.io/tech/aria/aria-details_attribute),
[Scott O'Hara: aria-details](https://www.scottohara.me/blog/2018/11/08/aria-details.html),
[MDN: aria-details](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-details)

### Chrome unter Windows: Leere Texteingabefelder erhalten keinen Fokus

In Chrome unter Windows erhält ein leeres HTML-Eingabefeld beim Klicken außerhalb des Eingabefelds, aber innerhalb einer Web Component, keinen Fokus. Dieses Problem tritt manchmal nicht auf, wenn das Eingabefeld bereits einen Wert enthält. Wir vermuten ein Problem mit der Fokus-Weitergabe im Zusammenhang mit Web-Component-Verhalten.

[🐞 GitHub Issue #7713](https://github.com/public-ui/kolibri/issues/7713)

### Auto Complete / Auto Fill: NVDA liest die Auswahlmöglichkeiten nicht immer vor

Bietet ein Eingabefeld AutoComplete- oder AutoFill-Vorschläge an (zum Beispiel vom Browser oder einem Passwort-Manager), liest NVDA die verfügbaren Optionen nicht immer vor.

[NVDA Issue #17360](https://github.com/nvaccess/nvda/issues/17360)

### NVDA buchstabiert bestimmte Wörter, statt sie zu lesen

Es wurde beobachtet, dass NVDA auf einem System mit deutscher Spracheinstellung bestimmte englische Wörter wie „selection" buchstabiert, anstatt sie korrekt vorzulesen.

[🐞 GitHub Issue #6898](https://github.com/public-ui/kolibri/issues/6898),
[Stack Overflow](https://stackoverflow.com/questions/69091167/nvda-spells-words-where-it-shouldnt)

### NVDA sagt bei nativen Klick-Listenern am Host „anklickbar“ an

Wird ein nativer Klick-Listener am Host-Element einer KoliBri-Komponente registriert (zum Beispiel `onClick` an `<KolButton>` in React), kann NVDA die Komponente zusätzlich als „anklickbar“ ansagen. Beobachtet wurde das bei `kol-button` in Chrome. Der innere native `<button>` bleibt uneingeschränkt bedienbar, und der Listener funktioniert wie erwartet.

Beide Wege der Event-Behandlung werden unterstützt. Um die zusätzliche Ansage zu vermeiden, verwende stattdessen die Property `_on`, zum Beispiel `_on={{ onClick: handleClick }}`: Sie benötigt keinen Listener am Host-Element.

[🐞 GitHub Issue #10243](https://github.com/public-ui/kolibri/issues/10243)

### Textauswahl in Firefox

In Firefox funktioniert die Textauswahl bei der Verwendung von Web Components nicht wie erwartet. Das Markieren und Hervorheben von Text verhält sich inkonsistent oder schlägt fehl.

[🐞 GitHub Issue #7761](https://github.com/public-ui/kolibri/issues/7761),
[Mozilla Bug #1587724](https://bugzilla.mozilla.org/show_bug.cgi?id=1587724),
[Mozilla Bug #1233594](https://bugzilla.mozilla.org/show_bug.cgi?id=1233594),
[Mozilla Bug #1590379](https://bugzilla.mozilla.org/show_bug.cgi?id=1590379)

## Komponenten

### kol-dialog

KoliBri verwendet das native `<dialog>`-Element. Folgendes Verhalten ist zu beachten:

- Das `cancel`-Event wird gefeuert, wenn der Nutzer den Dialog abbricht (zum Beispiel über die ESC-Taste).
- Das `close`-Event feuert immer beim endgültigen Schließen, egal ob durch die API, ein Formular oder nach einem Abbruch.
- Ruft man im `cancel`-Event `event.preventDefault()` auf, bleibt der Dialog beim ersten Druck auf die ESC-Taste offen. Drückt der Nutzer jedoch ein zweites Mal ESC, ohne in der Zwischenzeit mit dem Dokument zu interagieren (zum Beispiel durch einen Klick), wird der Dialog trotzdem zwangsgeschlossen — der Nutzer soll nicht eingesperrt werden können. (Dieses Verhalten ist noch ziemlich neu und nicht in allen Browsern konsistent umgesetzt.)

### kol-icon

#### Firefox wendet `aria-label` und `aria-labelledby` nicht an

Die Verwendung von `aria-label` oder `aria-labelledby` auf `<kol-icon>` oder dessen verschachtelten Elementen funktioniert in Firefox nicht zuverlässig. Selbst das direkte Anwenden dieser Attribute auf `<kol-icon>` hat keine Wirkung, was auf ein browserspezifisches Problem mit ARIA-Unterstützung bei Custom Elements oder im Shadow DOM hinweist.

- Das Problem liegt in der Handhabung von ARIA-Attributen bei benutzerdefinierten Web Components oder tief verschachtelten Elementen in Firefox.
- Es handelt sich nicht um dynamische Ankündigungen (`aria-live`), sondern speziell um die Unfähigkeit von Firefox, `aria-label` oder `aria-labelledby` in diesen Fällen korrekt zu verarbeiten.
- Das Problem ist browserspezifisch und tritt nicht konsistent in Chrome, Edge oder Safari auf.

Dies ist eine Einschränkung in der ARIA-Implementierung von Firefox. Bis das Problem behoben ist, sollten alternative Strategien wie visuell versteckter Text in der Nähe des Elements oder redundante Fehlermeldungen verwendet werden, um Barrierefreiheit sicherzustellen.

[🐞 GitHub Issue #7076](https://github.com/public-ui/kolibri/issues/7076),
[🐞 GitHub Issue #7119](https://github.com/public-ui/kolibri/issues/7119)

### kol-input-color

Die Komponente InputColor ist ein Wrapper für das native HTML-Element `<input type="color">`, das Barrierefreiheitsprobleme aufweist:

- Mit NVDA wird das Element als „klickbar" und nicht als Eingabefeld angekündigt.
- Es ist nicht möglich, mit einem Screenreader eine Farbe auszuwählen.
- **9.1.3.1h Programmgesteuerte Erkennbarkeit der Beschriftung von Formularelementen:**
  Das Label wird vom Screenreader nicht angekündigt. Da linear gelesen wird, ist bei Verwendung von `hideLabel` kein Label wahrnehmbar.
- **9.1.3.2 Sinnvolle Reihenfolge:**
  Beim Öffnen der Farbauswahl für „Farbe mit Fehler" erfolgt keine Ausgabe. Sie ist nicht über die Tab-Taste, sondern nur mit den Pfeiltasten erreichbar, was für Screenreader-Nutzer sehr verwirrend ist.
- **9.2.4.3 Logische Tastaturnavigationsreihenfolge:**
  Die Fokusreihenfolge für „Farbe mit Fehler" ist sehr ungewöhnlich. Nutzer erkennen nicht, dass sie die Pfeiltasten verwenden müssen. Dies ist besonders problematisch, da es auf Schwarz nicht sichtbar ist.
- **9.2.4.7 Deutlich sichtbare Fokusposition:**
  Der Fokus ist auf dem schwarzen Farbsymbol bei „Farbe mit Fehler" nicht sichtbar.

Für vollständige Barrierefreiheit sollten vordefinierte Farblisten verwendet werden, zum Beispiel mit KolSelect oder KolCheckbox.

[🐞 GitHub Issue #5549](https://github.com/public-ui/kolibri/issues/5549),
[🐞 GitHub Issue #7455](https://github.com/public-ui/kolibri/pull/7455)

### kol-input-date

#### VoiceOver liest Datumsfelder mit Prozentangabe in Google Chrome vor

In Google Chrome liest VoiceOver bei leeren `date`-Eingabefeldern (ohne Anfangswert) einen unerwarteten Prozentwert zusammen mit der üblichen Eingabeaufforderung vor.

Bemerkenswert: Dieses Problem tritt bei Windows Narrator nicht auf, der leere Datumsfelder korrekt behandelt.

Es gibt einen Bug-Report zu diesem Problem:

[VoiceOver reads negative percent values for month, day, and year steppers in `<input type="date">`](https://issuetracker.google.com/issues/361250561?pli=1)

#### Firefox: Monats-/Jahreswahl im Date-Picker lässt ein unvollständiges Datum zurück

Der Date-Picker ist der native des Browsers. In Firefox füllt die Wahl eines Monats oder Jahres im Picker eines leeren Felds nur dieses Segment, ohne dass ein Tag geklickt wurde. Das Feld zeigt dann ein unvollständiges Datum, bei deutscher Spracheinstellung zum Beispiel `TT.MM.2024` oder `TT.09.JJJJ`, und der Nutzer kann das Feld ohne Meldung verlassen. Der Date-Picker von Chrome füllt keine einzelnen Segmente und setzt immer ein vollständiges Datum.

Solange das Datum unvollständig ist, meldet das native Element einen leeren Wert und markiert die Eingabe als ungültig (`validity.badInput`). KolInputDate gibt den leeren Wert weiter: `_on.onInput`/`onChange`, `getValue()` und der Formularwert liefern `null` bzw. einen leeren Wert. Kein falsches Datum wird übernommen. Um ein unvollständiges Datum von einem leeren Feld zu unterscheiden, kann die Anwendung den nativen Gültigkeitszustand über die Methode `getValidity` lesen.

- **Validierung:** KoliBri gibt keine nativen Gültigkeitsmeldungen aus; Meldungen setzt die Anwendung über `_msg` (siehe [🐞 GitHub Issue #10271](https://github.com/public-ui/kolibri/issues/10271)).
- **Pflichtfelder:** Mit `_required` erkennt die Anwendungsvalidierung den fehlenden Wert.
- **Optionale Felder:** Ein unvollständiges Datum wird als leer behandelt. Sage Nutzern das erwartete Format und die Anforderung in `_label` oder `_hint`. Die Anwendung kann den Zustand über `getValidity()` erkennen: Der Wert bleibt leer, während `badInput` `true` ist.

[🐞 GitHub Issue #11664](https://github.com/public-ui/kolibri/issues/11664),
[🐞 GitHub Issue #10271](https://github.com/public-ui/kolibri/issues/10271),
[🐞 GitHub Issue #10542](https://github.com/public-ui/kolibri/issues/10542),
[MDN: `ValidityState.badInput`](https://developer.mozilla.org/en-US/docs/Web/API/ValidityState/badInput)

#### Screenreader lesen leere Datumsfelder mit unerwarteten Rollenbezeichnungen vor

Das native HTML-Element `<input type="date">` besteht intern aus drei Spin-Button-Segmenten für Tag, Monat und Jahr (ARIA-Rolle `spinbutton`). Wenn das Feld leer ist, erhalten diese Segmente vom Browser den Wert `0`. Screenreader geben diesen Wert zusammen mit ihrer jeweiligen Übersetzung der Rolle aus, was zu unerwarteten Ansagen führt:

- **NVDA in Chrome**: Jedes Teilfeld wird als „Drehschalter 0" angesagt.
- **NVDA in Firefox**: Jedes Teilfeld wird als „Drehschalter" (ohne Wert) angesagt.
- **VoiceOver in Safari**: Jedes Teilfeld wird als „Stepper" angesagt.

Da die internen Segmente des nativen Date-Inputs vom Browser gerendert werden und über das DOM nicht zugänglich sind, kann KoliBri die Ansageausgabe nicht anpassen.

[🐞 GitHub Issue (Dokumentation) #427](https://github.com/public-ui/public-ui.github.io/issues/427)

#### Screenreader liest in Google Chrome das Jahr-Element als „Baujahr" vor

In Google Chrome liest der Screenreader das Auswahlfeld für den Jahreswert als „Baujahr" statt als „Jahr" vor. Dieses Verhalten entspricht dem nativen `<input type="date">`.

#### Das Date-Icon ist nicht 44px × 44px groß

Es wird der native Date-Picker und somit auch das native Icon verwendet, dessen Größe vom Browser bestimmt wird.

### kol-input-number und kol-input-date

#### `readonly` wird in NVDA nicht angekündigt

Die Komponenten InputNumber und InputDate rendern die jeweiligen nativen HTML-Elemente `<input type="number">` und `<input type="date">`, die beide das Attribut `readonly` unterstützen. Beim Fokussieren des Elements wird erwartet, dass das Attribut `readonly` als Teil der Elementbeschreibung angekündigt wird. Dies ist bei NVDA nicht der Fall.

[🐞 GitHub Issue #5554](https://github.com/public-ui/kolibri/issues/5554) (für number),
[🐞 GitHub Issue #5749](https://github.com/public-ui/kolibri/issues/5749) (für date),
[🐞 NVDA Issue #13672](https://github.com/nvaccess/nvda/issues/13672)

### kol-input-text

Das Suchfeld dieser Komponente ist stark vom Browser abhängig. Beispielsweise wird das Schließen-Symbol je nach Browser angezeigt oder nicht. Barrierefreiheit ist daher nicht gewährleistet.

[🐞 GitHub Issue #6307](https://github.com/public-ui/kolibri/issues/6307)

### kol-link-button

Mit `_inline` erzwingt der Link nicht die minimale interaktive Größe von 44 × 44 px (`min-width` und `min-height` sind aufgehoben, auch am inneren interaktiven Element): ein Inline-Link nimmt die Größe des umgebenden Fließtextes an. Das ist eine bewusste Entscheidung für die Barrierefreiheit — die Mindestgröße zielt auf isolierte interaktive Elemente, während ein Link im Fließtext dem Fließtext folgt. Gemeldet als Bug in #11717 und stattdessen als beabsichtigtes Verhalten dokumentiert.

[🐞 GitHub Issue #11717](https://github.com/public-ui/kolibri/issues/11717)

Die WCAG stützt diese Bewertung: Das Erfolgskriterium zur Größe von Zeigerzielen (SC 2.5.8, Stufe AA) nimmt Ziele ausdrücklich aus, die in einem Satz stehen oder deren Größe durch die Zeilenhöhe von Text, der selbst kein Ziel ist, begrenzt wird. Auch das strengere Kriterium mit 44 × 44 px (SC 2.5.5, Stufe AAA) enthält diese Ausnahme für Ziele im Fließtext.

[WCAG 2.2 Understanding: Target Size (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html),
[WCAG 2.2: Erfolgskriterium 2.5.8](https://www.w3.org/TR/WCAG22/#target-size-minimum),
[WCAG 2.2 Understanding: Target Size (Enhanced)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced.html)

### kol-select

Deaktivierte Optionen in KolSelect beeinflussen die Gesamtanzahl in einigen Screenreadern. Wenn eine Option mit `disabled: true` gesetzt ist, wird sie möglicherweise trotzdem in der Gesamtanzahl der Optionen von unterstützenden Technologien mitgezählt. Die Verwendung von `aria-hidden="true"` auf `<option>` entspricht nicht den WAI-ARIA-Richtlinien und verursacht Browser-Warnungen, daher wurde dies entfernt. Infolgedessen könnten Screenreader eine höhere Anzahl verfügbarer Optionen ansagen, als tatsächlich auswählbar sind.

[🐞 GitHub Issue #7453](https://github.com/public-ui/kolibri/pull/7453),
[🐞 GitHub Issue #7920](https://github.com/public-ui/kolibri/pull/7920)

#### Screenreader liest nur die zuletzt ausgewählte Option vor

KolSelect verwendet das native HTML-Element `<select>`.

Bei Verwendung von KolSelect mit der Eigenschaft `multiple` kann das native HTML-Element `<select>` Probleme mit Screenreadern verursachen. Oft wird nicht die gesamte Auswahl vorgelesen, sondern nur die letzte. Nutzende können weder wahrnehmen, wie viele Optionen ausgewählt sind, noch welche es sind — das herauszufinden erfordert die Navigation durch alle Optionen mit der Tastatur. Die Auswahl mehrerer Optionen erfordert zudem eine komplexe Tastenkombination (Strg plus Pfeiltasten). Die Reduzierung der Komponente auf eine einzige sichtbare Zeile (CSS `size`) verbessert das Verhalten in Chrome, verschlechtert es aber in Firefox und Safari. Daher ist KolSelect nicht vollständig barrierefrei.

**Empfehlung:** Für die Mehrfachauswahl ist eine Gruppe von Checkboxen dem nativen Multiselect vorzuziehen.

[🐞 GitHub Issue #10789](https://github.com/public-ui/kolibri/issues/10789)

#### Eingeschränkte Styling-Möglichkeiten für `<select>`- und `<option>`-Elemente

[Stackblitz-Beispiel](https://stackblitz.com/edit/vitejs-vite-nthnce?file=src%2Fstyle.css)

Das `<select>`-Element und seine `<option>`-Tags bieten nur eingeschränkte Styling-Möglichkeiten. Insbesondere Zustände wie „selected", „focus" oder „active" können nicht zuverlässig per CSS angepasst werden. Dies erschwert es, Barrierefreiheitsstandards einzuhalten, insbesondere ausreichende Kontrastverhältnisse sicherzustellen.

**Auswirkungen**:

- **Eingeschränkte Anpassbarkeit**: Der visuelle Zustand von Dropdown-Optionen (z. B. bei Fokus oder Auswahl) kann nicht in allen Browsern konsistent angepasst werden. Dadurch ist es schwierig, ein barrierefreies visuelles Erlebnis für alle Nutzer zu schaffen.
- **Browserabhängige Darstellung**: Das Erscheinungsbild des `<select>`-Elements variiert je nach Browser und Betriebssystem, was zu uneinheitlichen Nutzererfahrungen führt.
  - [Chromium-basierte Browser](https://developer.chrome.com/blog/a-customizable-select) bieten mittlerweile die Möglichkeit, das Styling von `<select>`-Elementen über die CSS-Property `appearance: base-select` anzupassen. Dies ändert teilweise auch das [Tastaturverhalten](https://open-ui.org/components/customizable-select.explainer/#keyboard-behavior). Es kann sein, dass die Browser in den nächsten Monaten noch einige Anpassungen folgen lassen, bis sich der neue Standard und die damit einhergehende UX gefestigt und durchgesetzt haben.
- **Multiple mit `rows=1`**: Auch hier unterscheiden sich die Browser sehr. Chromium-Browser zeigen dies als Multiselect mit Dropdown an. Firefox rendert einen einzeiligen Multiselect-Container — siehe [🐞 GitHub Issue #10453](https://github.com/public-ui/kolibri/issues/10453).
- **Kontrastprobleme**: Da der Kontrast der Standard-Dropdown-Darstellung vom Browser gesteuert wird, ist es nicht immer möglich, WCAG-konforme Kontrastverhältnisse sicherzustellen, was die Lesbarkeit für sehbehinderte Nutzer beeinträchtigen kann.

### kol-single-select

Ein langer ausgewählter Wert bricht im Trigger um, statt am Feldrand abgeschnitten zu werden — das Feld wächst dadurch in der Höhe, wie `kol-file-upload` mit langen Dateinamen wächst; der Umbruch nutzt `overflow-wrap: anywhere`, sodass auch Werte ohne Umbruchmöglichkeiten im Feld bleiben. Dadurch bleibt der Wert für Nutzer mit den Textabständen aus WCAG 1.4.12 vollständig lesbar. Dies ist bewusst eine Abweichung von den textbasierten Eingabefeldern: `kol-input-text`, `kol-input-number`, `kol-input-email`, `kol-input-password`, `kol-textarea` und weitere schneiden ihren Wert weiterhin ab, wenn er breiter als das Feld ist — native `<input>`- und `<textarea>`-Elemente können ihren Text nicht umbrechen. Eine anstehende Konsolidierung entscheidet, ob und wie diese Lücke geschlossen wird (hohe Priorität).

[🐞 GitHub Issue #12047](https://github.com/public-ui/kolibri/issues/12047)

### kol-table-stateful und kol-table-stateless

#### Änderungen an `aria-sort` werden manchmal in NVDA nicht angekündigt

Wenn sich die Sortierreihenfolge einer Tabellenspalte ändert (d. h. wenn sich das `aria-sort`-Attribut ändert), kündigen Screenreader diese Änderung normalerweise automatisch an. Aus unbekannten Gründen geschieht dies manchmal in NVDA nicht.

[🐞 GitHub Issue (PR) #5780](https://github.com/public-ui/kolibri/pull/5780),
[🐞 NVDA Issue #10890](https://github.com/nvaccess/nvda/issues/10890),
[🐞 NVDA Issue #8132](https://github.com/nvaccess/nvda/issues/8132)

#### Feste Tabellenköpfe (Sticky Headers)

Feste Tabellenköpfe werden derzeit nicht unterstützt, da `position: sticky` nicht mit `overflow: auto` im Tabellen-Container funktioniert, ohne andere Nachteile einzuführen.

[🐞 GitHub Issue #7490](https://github.com/public-ui/kolibri/issues/7490),
[CSSWG-Drafts-Issue](https://github.com/w3c/csswg-drafts/issues/865),
[Code-Beispiel (StackBlitz)](https://stackblitz.com/edit/stackblitz-starters-umfg2y7m)

### kol-tabs

#### NVDA liest neu fokussierte Tabs doppelt vor

Beim Fokussieren der Reiter-Elemente über <kbd>Tab</kbd> gibt NVDA das neu fokussierte Element doppelt aus.

[NVDA Issue #21166](https://github.com/nvaccess/nvda/issues/21166)

### Toaster

> **Veraltet** — Die Komponente `kol-toast-container` und der `ToasterService` sind veraltet und werden in der nächsten Major-Version entfernt. Siehe [#8372](https://github.com/public-ui/kolibri/issues/8372) und [#9110](https://github.com/public-ui/kolibri/issues/9110). Verwende [`kol-alert`](./packages/components/src/components/alert) für inline-Benachrichtigungen und [`kol-dialog`](./packages/components/src/components/dialog) für interaktive Meldungen.

Toasts werden in einem Container gerendert, der als erstes Element in `<body>` eingefügt und mit einem hohen `z-index` versehen wird. Bei der Verwendung von [modalen Dialogen](https://developer.mozilla.org/de/docs/Web/HTML/Element/dialog) werden diese über Toasts auf dem [Top Layer](https://developer.mozilla.org/en-US/docs/Glossary/Top_layer) gerendert. Daher werden Toast-Nachrichten immer von modalen Dialogen blockiert. Wir empfehlen, Toasts in modalen Dialogen komplett zu vermeiden und Rückmeldungen direkt im Dialog zu geben.

#### Warum Toast-Benachrichtigungen grundsätzlich unzugänglich sind

Die internationale Barrierefreiheits-Community ist sich breit einig: Das klassische Toast-Muster — automatisch ausblendende, in der Ecke positionierte Benachrichtigungen — lässt sich nicht vollständig WCAG-konform machen, ohne die Merkmale zu entfernen, die es definieren. Die folgenden Probleme sind strukturell und lassen sich weder über ARIA-Attribute, Fokus-Management noch über die Popover API allein lösen.

#### SC 2.2.1 – Timing Adjustable (Level A) — kritisch

Sich automatisch ausblendende Toasts setzen eine Zeitgrenze für die Wahrnehmung von Inhalten. WCAG verlangt, dass Nutzer Zeitgrenzen abschalten, anpassen oder verlängern können. Ein Toast vermeidet nur dann einen Verstoß gegen SC 2.2.1, wenn dieselbe Information gleichzeitig anderswo verfügbar ist (z. B. eine neue E-Mail sichtbar im Posteingang). Ist der Toast die einzige Informationsquelle und verschwindet automatisch, verletzt er SC 2.2.1 auf **Level A** — der niedrigsten Konformitätsschwelle.

Die W3C-WCAG-Working-Group hat das in [Issue #1814](https://github.com/w3c/wcag/issues/1814) klargestellt.

#### SC 4.1.3 – Status Messages (Level AA)

Toasts müssen über ARIA-Live-Regions angekündigt werden, ohne den Fokus zu bewegen. In der Praxis:

- Der Live-Region-Container muss im DOM existieren, **bevor** Inhalt eingefügt wird. Werden Container und Inhalt gleichzeitig injiziert, ignorieren die meisten Screenreader die Ankündigung.
- **JAWS** kündigt identische Meldungen nicht erneut an — derselbe Text zweimal eingefügt führt beim zweiten Vorkommen zu Stille.
- **NVDA** verwirft `polite`-Ankündigungen möglicherweise unter Last.
- **VoiceOver (iOS)** hat historisch nur `assertive`-Live-Regions zuverlässig behandelt.

#### SC 2.1.1 – Keyboard (Level A)

Interaktive Elemente in Toasts (Schließen-Button, „Rückgängig"-Links) müssen über die Tastatur erreichbar sein — im Wettrennen gegen den Auto-Dismiss-Timer. Für Nutzer, die langsam tippen oder auf Switch-Zugang oder Sprachsteuerung angewiesen sind, ist dieses Rennen nicht zu gewinnen.

#### SC 2.4.3 – Focus Order (Level A)

Am Ende des DOMs angehängte Toast-Elemente sind für Tastaturnutzer kaum erreichbar, bevor sie automatisch verschwinden.

#### SC 1.3.2 – Meaningful Sequence (Level A)

Toast-Markup am Anfang oder Ende des DOMs hat keine logische Beziehung zum auslösenden Element. Die Dokumentreihenfolge entspricht nicht der visuellen oder semantischen Ordnung.

#### SC 1.4.4 / 1.4.10 – Resize Text / Reflow (Level AA)

Vergrößerter Text kann dazu führen, dass Toasts überlaufen oder Inhalte verdecken. Toasts, die außerhalb des sichtbaren Viewports bei 400 % Zoom erscheinen, sind für Nutzer mit Bildschirmvergrößerung faktisch unsichtbar.

#### SC 2.2.4 – Interruptions (Level AAA)

Toasts sind ungebetene Unterbrechungen. `role="alert"` unterbricht wörtlich die laufende Screenreader-Ausgabe, unabhängig davon, was der Nutzer gerade liest.

#### Das Toast-Paradox

> „Du kannst die Barrierefreiheit von Toasts verbessern, indem du die Merkmale entfernst, die sie zu Toasts machen."
> — Adam Silver, [Can you make toast messages accessible?](https://adamsilver.io/blog/can-you-make-toast-messages-accessible/)

Jede Maßnahme, die einen Toast wirklich barrierefrei macht, verwandelt ihn in eine andere Komponente:

| Maßnahme                              | Ergebnis                                       |
| ------------------------------------- | ---------------------------------------------- |
| Kein Auto-Dismiss                     | → Persistenter inline-Alert                    |
| Fokus in den Toast bewegt             | → Nicht-modaler Dialog                         |
| Benachrichtigungshistorie             | → Benachrichtigungspanel / Landmark-Region     |
| Nur Text, keine interaktiven Elemente | → ARIA-Live-Region (kein visueller Toast mehr) |

> „Wenn eine Benachrichtigung ein interaktives Element enthält, sollte sie keine Live-Region sein. Und sie sollte auch kein Toast sein."
> — Sara Soueidan, [Accessible Notifications with ARIA Live Regions](https://www.sarasoueidan.com/blog/accessible-notifications-with-aria-live-regions-part-2/)

#### Warum die Popover API die strukturellen Probleme nicht löst

Eine explorative Umsetzung mit der nativen Popover API (`popover="manual"`) wurde auf dem Branch `claude/toast-popover-dialog-6ahi8` entwickelt. Sie verbessert die technische Infrastruktur:

- ✅ Keine z-index-Konflikte mehr — jeder Toast wird unabhängig in den Top Layer des Browsers gehoben
- ✅ Der Fokus kehrt zum auslösenden Element zurück, wenn ein Toast vom Nutzer geschlossen wird
- ✅ Automatisch gefeuerte Toasts (bei denen der Nutzer nie in den Toast fokussiert hat) stören den bestehenden Fokus nicht

Die strukturellen Barrierefreiheitsprobleme bleiben ungelöst:

- ❌ SC 2.2.1 — Auto-Dismiss-Timing
- ❌ SC 4.1.3 — Inkonsistenzen von ARIA-Live-Regions über Browser-/Screenreader-Kombinationen
- ❌ SC 2.1.1 — Tastatur-Wettrennen gegen den Timer
- ❌ Sichtbarkeit unter Bildschirmvergrößerung

#### Wie führende Design Systems entscheiden

| Design System              | Entscheidung                                                                                                                                                              |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **GOV.UK Design System**   | Kein Toast — stattdessen Notification Banner (persistent)                                                                                                                 |
| **U.S. Web Design System** | Kein Toast — stattdessen Alert + Site Alert                                                                                                                               |
| **GitHub Primer**          | Toast offiziell verboten nach moderierten Usability-Tests mit behinderten Nutzern: „Die Tests zeigten erhebliche Probleme, die nicht mit einer Prise ARIA zu lösen sind." |
| **Adobe Spectrum**         | Toast mit strengen Einschränkungen: min. 5 s Timeout, Pause bei Hover/Fokus, F6-Landmark-Navigation                                                                       |
| **Carbon (IBM) v11**       | Aufgeteilt in nicht-interaktiv (`role="status"`) und interaktiv (`role="alertdialog"` mit vollem Fokus-Management)                                                        |

#### Referenzen

- [Adrian Roselli — Defining Toast Messages](https://adrianroselli.com/2020/01/defining-toast-messages.html) — Analyse von ~50 Implementierungen, keine bestand ein vollständiges WCAG-Audit
- [Scott O'Hara — A Toast to Accessibility](https://www.scottohara.me/blog/2019/07/08/a-toast-to-a11y-toasts.html)
- [Sara Soueidan — Accessible Notifications with ARIA Live Regions (Part 2)](https://www.sarasoueidan.com/blog/accessible-notifications-with-aria-live-regions-part-2/)
- [Adam Silver — Can you make toast messages accessible?](https://adamsilver.io/blog/can-you-make-toast-messages-accessible/)
- [GitHub Primer — Accessible Notifications and Messages](https://primer.style/accessibility/patterns/accessible-notifications-and-messages/)
- [TetraLogical — Why are my live regions not working?](https://tetralogical.com/blog/2024/05/01/why-are-my-live-regions-not-working/)
- [W3C WCAG Understanding 2.2.1 — Timing Adjustable](https://www.w3.org/WAI/WCAG21/Understanding/timing-adjustable.html)
- [W3C WCAG Working Group Issue #1814](https://github.com/w3c/wcag/issues/1814)
- [Carbon Design System — Notification Pattern](https://carbondesignsystem.com/patterns/notification-pattern/)
