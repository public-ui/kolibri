import type { Prop } from '../helpers/factory';
import { createDependentPropDefinition } from '../helpers/factory';
import { isValidInputDate, normalizeInputDate } from '../helpers/iso-date';
import type { InputDateDeps } from '../type/date';

// type definition: https://stackoverflow.com/questions/51445767/how-to-define-a-regex-matched-string-type-in-typescript
// can not use more fine declared type because they force this ts error: Expression produces a union type that is too complex to represent. ts(2590)

type Hour = `${number}`;
type Minute = `${number}`;
type Second = `${number}`;

type Year = `${number}`;
type Month = `${number}`;
type Day = `${number}`;
type CalendarWeek = `${number}`;

// spec: https://www.w3.org/TR/2012/WD-html-markup-20121025/datatypes.html#form.data.date-def
type IsoDate = `${Year}-${Month}-${Day}`;

// spec: https://www.w3.org/TR/2012/WD-html-markup-20121025/datatypes.html#form.data.time-def
// input time is hh:mm or hh:mm:ss (https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/time)
type IsoTime = `${Hour}:${Minute}` | `${Hour}:${Minute}:${Second}`;

// spec: https://www.w3.org/TR/2012/WD-html-markup-20121025/datatypes.html#form.data.datetime-local-def
type IsoLocalDateTime = `${IsoDate}T${IsoTime}`;

// spec: https://www.w3.org/TR/2012/WD-html-markup-20121025/datatypes.html#form.data.month-def
type IsoMonth = `${Year}-${Month}`;

// spec: https://www.w3.org/TR/2012/WD-html-markup-20121025/datatypes.html#form.data.week
type IsoWeek = `${Year}-W${CalendarWeek}`;

export type Iso8601 = IsoDate | IsoTime | IsoLocalDateTime | IsoMonth | IsoWeek;

/**
 * Value prop for the date input
 *
 * Description:
 * The current value of `kol-input-date`. A `Date` is formatted in local time as the ISO 8601 string of the type; a string must
 * start with that format. Both depend on the element's `_type` and `_step`.
 *
 * @see https://html.spec.whatwg.org/multipage/input.html#date-state-(type=date)
 */
export type DateValueProp = Prop<'value', Iso8601 | Date | null, string>;
// The default is `undefined`: an empty field has no value.
export const dateValueProp = createDependentPropDefinition<DateValueProp, InputDateDeps>('value', undefined, normalizeInputDate, isValidInputDate);
