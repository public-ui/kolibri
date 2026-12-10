import { KolInputDate } from '@public-ui/react-v19';
import React, { useRef, useState } from 'react';
import { SampleDescription } from '../SampleDescription';

export const InputDateGetValidity = () => {
	const dateRef = useRef<HTMLKolInputDateElement>(null);
	const [msg, setMsg] = useState<{ _description: string; _type: 'error' } | undefined>(undefined);

	const validate = () => {
		void dateRef.current?.getValidity().then((validity) => {
			setMsg(validity?.badInput ? { _description: 'The date is incomplete. Please enter day, month and year.', _type: 'error' } : undefined);
		});
	};

	return (
		<>
			<SampleDescription>
				<p>
					This sample demonstrates the KolInputDate <code>getValidity</code>-Method. The application checks the validity state when the focus leaves the field
					and sets its own message: an incomplete date reports <code>badInput</code> while the value stays empty.
				</p>
			</SampleDescription>

			<KolInputDate className="w-full" ref={dateRef} _label="Date with application-side validation" _msg={msg} _on={{ onBlur: validate }} />
		</>
	);
};
