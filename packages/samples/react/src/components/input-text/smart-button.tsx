import { KolInputText } from '@public-ui/react-v19';
import * as React from 'react';
import { useAlert } from '../../hooks/useAlert';
import { SampleBlock } from '../SampleBlock';
import { SampleDescription } from '../SampleDescription';

const smartButtonProps = {
	_icons: 'kolicon-alert-info',
	_hideLabel: true,
};

const icons = {
	left: {
		icon: 'kolicon-eye',
	},
	right: {
		icon: 'kolicon-check',
	},
};

export const InputTextSmartButton = () => {
	const { dummyClickEventHandler } = useAlert();

	return (
		<div className="grid gap-4">
			<SampleDescription>
				<p>This sample shows the smart button feature for KolInputText. It allows the usage of a button inside the bnput.</p>
			</SampleDescription>

			<SampleBlock id="enabled">
				<KolInputText
					_label="Input with button and icons"
					_type="text"
					_smartButton={{
						...smartButtonProps,
						_label: 'Open Alert',
						_on: { onClick: dummyClickEventHandler },
					}}
					_icons={icons}
				></KolInputText>
			</SampleBlock>
			<SampleBlock id="disabled">
				<KolInputText
					_label="Disabled input with button and icons"
					_disabled
					_type="text"
					_smartButton={{
						...smartButtonProps,
						_label: 'Disabled Button',
					}}
					_icons={icons}
				></KolInputText>
			</SampleBlock>
		</div>
	);
};
