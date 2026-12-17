import {
	KolCombobox,
	KolInputColor,
	KolInputDate,
	KolInputEmail,
	KolInputFile,
	KolInputNumber,
	KolInputPassword,
	KolInputRadio,
	KolInputRange,
	KolInputText,
	KolSelect,
	KolSingleSelect,
	KolTextarea,
} from '@public-ui/react-v19';
import type { FC } from 'react';
import React, { useMemo } from 'react';
import { useSearchParams } from 'react-router';
import { fetchVariantData } from '../../shares/fetchVariantData';
import { getTheme } from '../../shares/store';
import { SampleBlock } from '../SampleBlock';
import { SampleDescription } from '../SampleDescription';
import { SampleGroup } from '../SampleGroup';

export const InputVariant: FC = () => {
	const [searchParams] = useSearchParams();
	const theme = searchParams.get('theme') ?? getTheme();
	const inputVariants = useMemo(() => (theme ? fetchVariantData(theme, 'inputVariants') : []), [theme]);

	return (
		<>
			<SampleDescription>
				<p>This story showcases input variants depending on your choosen theme.</p>
			</SampleDescription>

			<div className="grid grid-cols-2 gap-8 p-8">
				{!Array.isArray(inputVariants) || inputVariants.length === 0 ? (
					<SampleBlock id="no-variants">
						<p>This theme has no variants for inputs.</p>
					</SampleBlock>
				) : (
					inputVariants.map((element, index) => {
						const blockIdPrefix = `variant-${index}`;
						return (
							<SampleGroup key={element} heading={`Variante: ${String(element)}`}>
								<div className="grid gap-4 p-8">
									<SampleBlock id={`${blockIdPrefix}-input-text`}>
										<KolInputText
											_label="Input Text"
											_hint="Enter your surname"
											_variant={element}
											_msg={{ _type: 'error', _description: 'Error message' }}
											_touched
											_hasCounter
										/>
									</SampleBlock>
									<SampleBlock id={`${blockIdPrefix}-input-password`}>
										<KolInputPassword _label="Input Passwort" _variant={element} />
									</SampleBlock>
									<SampleBlock id={`${blockIdPrefix}-input-color`}>
										<KolInputColor _label="Input Color" _variant={element} />
									</SampleBlock>
									<SampleBlock id={`${blockIdPrefix}-input-date`}>
										<KolInputDate _label="Input Date" _variant={element} />
									</SampleBlock>
									<SampleBlock id={`${blockIdPrefix}-input-email`}>
										<KolInputEmail _label="Input Email" _variant={element} />
									</SampleBlock>
									<SampleBlock id={`${blockIdPrefix}-input-file`}>
										<KolInputFile _label="Input File" _variant={element} />
									</SampleBlock>
									<SampleBlock id={`${blockIdPrefix}-input-number`}>
										<KolInputNumber _label="Input Number" _variant={element} />
									</SampleBlock>
									<SampleBlock id={`${blockIdPrefix}-input-range`}>
										<KolInputRange _label="Input Range" _variant={element} />
									</SampleBlock>
									<SampleBlock id={`${blockIdPrefix}-select`}>
										<KolSelect
											_label="Select"
											_options={[
												{ label: 'Please select…', value: '' },
												{ label: 'One', value: 'one' },
												{ label: 'Two', value: 'two' },
											]}
											_variant={element}
										/>
									</SampleBlock>
									<SampleBlock id={`${blockIdPrefix}-single-select`}>
										<KolSingleSelect
											_label="Single Select"
											_options={[
												{ label: 'One', value: 'one' },
												{ label: 'Two', value: 'two' },
											]}
											_variant={element}
										/>
									</SampleBlock>
									<SampleBlock id={`${blockIdPrefix}-combobox`}>
										<KolCombobox _label="Combobox" _suggestions="['Herr','Frau','Firma']" _variant={element} />
									</SampleBlock>
									<SampleBlock id={`${blockIdPrefix}-input-radio`}>
										<KolInputRadio
											_label="Radio Group"
											_options={[
												{ label: 'Field 1', value: 1 },
												{ label: 'Field 2', value: 2 },
											]}
											_variant={element}
										/>
									</SampleBlock>
									<SampleBlock id={`${blockIdPrefix}-textarea`}>
										<KolTextarea _label="Textarea" _variant={element} />
									</SampleBlock>
								</div>
							</SampleGroup>
						);
					})
				)}
			</div>
		</>
	);
};
