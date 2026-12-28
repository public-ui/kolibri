import type { ComponentPropsOptional } from '../generic-types';
import type { Stringified } from '../types/common';
import { parseJson } from '../utils/prop.validators';
import { isObject, isString } from '../validators/common';
import type { PropAlert } from './alert';
import type { KoliBriAlertEventCallbacks } from './callbacks/alert';
import type { PropHasCloser } from './has-closer';
import type { SimpleProp } from './helpers/factory';
import { createPropDefinition } from './helpers/factory';
import type { PropLabelLangSegments } from './label/label';
import type { HeadingLevel } from './level';
import type { PropAlertType } from './type/alert';
import type { PropAlertVariant } from './variant/alert';

type OptionalAlertProps = {
	level: HeadingLevel;
	on: KoliBriAlertEventCallbacks;
} & PropLabelLangSegments &
	PropAlert &
	PropHasCloser &
	PropAlertType &
	PropAlertVariant;

export type AlertProps = ComponentPropsOptional<OptionalAlertProps>;

export type MsgPropType = Omit<AlertProps, '_level' | '_on' | '_label' | '_hasCloser' | '_variant'> & { _description: string };

export function isMsgDefinedAndInputTouched(msg?: Stringified<MsgPropType>, touched?: boolean): boolean {
	/**
	 * We support 5 types of messages:
	 * - default
	 * - info
	 * - success
	 * - warning
	 * - error
	 *
	 * Messages on inputs are only rendered after the field has been touched,
	 * regardless of the message type.
	 */
	return Boolean(msg) && touched === true;
}

export function normalizeMsg(msg?: Stringified<MsgPropType>): MsgPropType | undefined {
	if (typeof msg === 'string') {
		try {
			return parseJson<MsgPropType>(msg);
		} catch {
			return { _description: msg, _type: 'error' };
		}
	}
	if (msg && typeof msg === 'object' && !('_type' in msg)) {
		return { ...msg, _type: 'error' };
	}
	return msg;
}

export function getMsgType(msg?: Stringified<MsgPropType>): MsgPropType['_type'] | 'error' {
	if (typeof msg === 'string') {
		return 'error';
	}

	return msg?._type ?? 'error';
}

/**
 * Message prop for form fields
 *
 * Description:
 * The validation message of a form field, as an object or as a JSON string when it is passed
 * through an HTML attribute. A plain string that is no JSON is kept as it is and rendered as an
 * error message. The message is only rendered once the field is touched.
 *
 * @see https://www.w3.org/WAI/WCAG21/Understanding/error-identification.html
 */
export type MsgProp = SimpleProp<'msg', Stringified<MsgPropType>>;

function parseMsg(value: unknown): Stringified<MsgPropType> {
	if (typeof value === 'string') {
		try {
			return parseJson<MsgPropType>(value);
		} catch {
			return value;
		}
	}
	return value as Stringified<MsgPropType>;
}

function validateMsg(value: Stringified<MsgPropType>): boolean {
	if (value === undefined) {
		return true;
	}
	if (typeof value === 'string') {
		return value.length > 0;
	}
	return isObject(value) && isString((value as { _description?: unknown })._description, 1);
}

// The default is `undefined`: a field without a message renders neither the message nor its
// `aria-describedby` reference, and every reader checks the message for truthiness.
export const msgProp = createPropDefinition<MsgProp>('msg', undefined, parseMsg, validateMsg);
