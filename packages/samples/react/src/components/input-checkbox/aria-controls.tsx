import { KolInputCheckbox } from '@public-ui/react';
import type { FC } from 'react';
import React, { useState } from 'react';
import { SampleDescription } from '../SampleDescription';

export const InputCheckboxAriaControls: FC = () => {
	const [showDetails, setShowDetails] = useState(false);

	return (
		<>
			<SampleDescription>
				<p>
					Shows a checkbox that controls a disclosure region: the relationship is pushed to the native input as element references (aria-controls), because
					IDREF attributes cannot cross the shadow boundary. The checkbox role does not support aria-expanded — the target region communicates its own
					visibility.
				</p>
			</SampleDescription>
			<div className="grid gap-2">
				<KolInputCheckbox _label="Show details" _ariaControls="input-checkbox-aria-controls-content" _on={{ onChange: () => setShowDetails((v) => !v) }} />
				<div id="input-checkbox-aria-controls-content" hidden={!showDetails} className="p-2 border border-solid border-gray">
					Details revealed by the checkbox. Screen readers announce the controlled element relationship through the element references pushed to the input.
				</div>
			</div>
		</>
	);
};
