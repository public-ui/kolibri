import { KolInputCheckbox } from '@public-ui/react';
import type { FC } from 'react';
import React, { useState } from 'react';
import { SampleDescription } from '../SampleDescription';

export const InputCheckboxAriaControlsExpanded: FC = () => {
	const [showDetails, setShowDetails] = useState(false);

	return (
		<>
			<SampleDescription>
				<p>
					Shows a checkbox as a disclosure trigger: the checkbox carries both the reference to the controlled region (`_ariaControls`) and its expanded state
					(`_ariaExpanded`), while the region itself communicates its own visibility (`hidden`). The expanded state belongs on the disclosing element — never on
					the target region.
				</p>
			</SampleDescription>
			<div className="grid gap-2">
				<KolInputCheckbox
					_label="Show pricing options"
					_ariaControls="input-checkbox-aria-expanded-content"
					_ariaExpanded={showDetails}
					_on={{ onChange: () => setShowDetails((v) => !v) }}
				/>
				<div id="input-checkbox-aria-expanded-content" hidden={!showDetails} className="p-2 border border-solid border-gray">
					Pricing options revealed by the checkbox. Screen readers announce the checkbox as expanded or collapsed and can navigate to the controlled region.
				</div>
			</div>
		</>
	);
};
