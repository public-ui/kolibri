import type { FC } from 'react';
import React from 'react';

import { KolInputText } from '@public-ui/react-v19';
import { SampleBlock } from '../SampleBlock';
import { SampleDescription } from '../SampleDescription';

const PATTERN = '^[A-Za-z]{3}-\\d{3}$';

export const InputTextPattern: FC = () => (
	<>
		<SampleDescription>
			<p>
				This sample shows HTML5 pattern validation on a native input and the pass-through of the <code>_pattern</code> prop on KolInputText. The native input is
				validated by the browser on form submit. KolInputText renders the pattern on its native input inside the Shadow DOM, but HTML5 form validation does not
				cross the shadow boundary — the pattern is not enforced on form submit. Applications enforce the pattern themselves and display errors via the{' '}
				<code>_error</code> prop.
			</p>
		</SampleDescription>
		<SampleBlock id="pattern">
			<form className="grid gap-4">
				<div className="grid gap-2">
					<label htmlFor="native-input">Native input — blocked by the browser when invalid (Pattern: AAA-123)</label>
					<input id="native-input" name="native-input" pattern={PATTERN} type="text" />
				</div>
				<KolInputText _label="KoliBri input — pattern not enforced on submit (Pattern: AAA-123)" _name="kolibri-input" _pattern={PATTERN} />
				<div>
					<button type="submit">Submit</button>
				</div>
			</form>
		</SampleBlock>
	</>
);
