import { KolButton, KolForm, KolInputText } from '@public-ui/react-v19';
import type { FC } from 'react';
import React from 'react';
import { SampleBlock } from '../SampleBlock';
import { SampleDescription } from '../SampleDescription';
import { SnapshotHide } from '../SnapshotHide';

export const FormBasic: FC = () => {
	const formEventHAndler = {
		onSubmit: (event: any) => console.log('submitted:', event),
	};

	return (
		<>
			<SampleDescription>
				<p>
					KolForm renders a form around the input components provided in a slot. This sample shows a basic form with three input fields and a submit button.
				</p>
			</SampleDescription>

			<SampleBlock id="form-basic" className="grid gap-2">
				<KolForm className="w-full" _on={formEventHAndler}>
					<p>Please fill in the fields and submit the form.</p>
					<SnapshotHide>
						<KolInputText id="input1" _label="Input 1" />
						<KolInputText id="input2" _label="Input 2" />
						<KolInputText id="input3" _label="Input 3" />
						<KolButton _label="Submit" _variant="primary" _type="submit" />
					</SnapshotHide>
				</KolForm>
			</SampleBlock>
		</>
	);
};
