import { type FunctionalComponent as FC, h } from '@stencil/core';
import type { JSXBase } from '@stencil/core/internal';

import type { AlertPropType, IdPropType, MsgPropType, Stringified } from '../../../internals/src/schema';
import { normalizeMsg } from '../../../internals/src/schema';
import clsx from '../../../internals/src/utils/clsx';
import { createRelatedUniqueId } from '../../../internals/src/utils/dev.utils';
import { AlertFC } from '../alert/component';

export type FormFieldMsgFCProps = JSXBase.HTMLAttributes<HTMLElement> & {
	alert?: AlertPropType;
	hideMsg?: boolean;
	msg?: Stringified<MsgPropType>;
	id: IdPropType;
};

/** Validation message of a form field, rendered as an inline alert. */
export const FormFieldMsgFC: FC<FormFieldMsgFCProps> = ({ alert, hideMsg, msg, id, class: classNames, ...other }) => {
	const message = normalizeMsg(msg);

	return (
		<AlertFC
			alert={hideMsg ? false : (message?._alert ?? alert === true)}
			class={clsx('kol-form-field__msg', hideMsg && 'visually-hidden', classNames)}
			closerAriaDescriptionId={createRelatedUniqueId(id, 'msg-closer-description')}
			handleCloserClick={() => undefined}
			hasCloser={false}
			headingId={createRelatedUniqueId(id, 'msg-heading')}
			id={createRelatedUniqueId(id, 'msg')}
			label=""
			level={0}
			refCloserButton={() => undefined}
			refCloserTooltip={() => undefined}
			type={message?._type ?? 'error'}
			variant="msg"
			{...other}
		>
			{message?._description || undefined}
		</AlertFC>
	);
};
