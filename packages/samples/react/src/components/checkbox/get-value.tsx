import { KolCheckbox } from '@public-ui/react';
import type { FC } from 'react';
import React from 'react';
import { InputEventValueDemo } from '../InputEventValueDemo';
import { SampleDescription } from '../SampleDescription';

export const CheckboxOnInputOnChange: FC = () => (
	<>
		<SampleDescription>
			<p>
				Shows the callback value from <code>onInput</code> while typing and from <code>onChange</code> after leaving the field.
			</p>
		</SampleDescription>

		<InputEventValueDemo label="KolCheckbox" renderInput={(handlers) => <KolCheckbox _label="Accept terms" _on={handlers} />} />
	</>
);
