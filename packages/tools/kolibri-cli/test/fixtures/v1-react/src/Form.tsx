import React, { FC, useState } from 'react';

import { KolButton, KolForm, KolInputCheckbox, KolInputEmail, KolInputRadio, KolInputText, KolSelect, KolTextarea } from '@public-ui/react';

const SALUTATIONS = [
	{ label: 'Company', value: 'company' },
	{ label: 'Person', value: 'person' },
];

export const Form: FC = () => {
	const [error, setError] = useState('');
	const [salutation, setSalutation] = useState('person');

	return (
		<KolForm _on={{ onSubmit: () => setError('Enter a name.') }}>
			<KolInputText _error={error} _icon="codicon codicon-account" _label="Name" _required _touched />
			<KolInputEmail _hint="We answer by e-mail." _label="E-mail" _list={['mail@example.org']} />
			<KolSelect _label="Salutation" _list={SALUTATIONS} _value={[salutation]} />
			<KolInputRadio
				_label="Delivery"
				_list={SALUTATIONS}
				_on={{
					onChange: (_event, value) => setSalutation(value as string),
				}}
				_value={salutation}
			/>
			<KolInputCheckbox _checked _label="Newsletter" _type="switch" />
			<KolTextarea _label="Message" _resize="both" _rows={4} />
			<KolButton _label="Send" _type="submit" _variant="primary" />
		</KolForm>
	);
};
