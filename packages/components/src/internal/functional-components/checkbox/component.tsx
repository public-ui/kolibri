import type { FunctionalComponent as FC } from '@stencil/core';
import { h } from '@stencil/core';

import type { LabelAlignPropType } from '../../../schema';
import { bem } from '../../../schema/bem-registry';
import type { InputCheckboxVariantPropType } from '../../../schema/props';
import type { CheckboxFCProps } from '../form-field/checkbox';
import { CheckboxFC } from '../form-field/checkbox';
import type { FormFieldFCProps } from '../form-field/component';
import { FormFieldFC } from '../form-field/component';
import type { FieldControlFCProps } from '../form-field/field-control';
import { FieldControlFC } from '../form-field/field-control';

const checkboxBem = bem.forBlock('kol-checkbox');

type CheckboxFieldFCProps = {
	checkboxProps: Omit<CheckboxFCProps, 'variant'>;
	checked: boolean;
	fieldControlProps: Omit<FieldControlFCProps, 'class' | 'labelAlign' | 'renderNoHint'>;
	formFieldProps: Omit<FormFieldFCProps, 'class'>;
	indeterminate?: boolean;
	labelAlign: LabelAlignPropType;
	variant: InputCheckboxVariantPropType;
};

/** The complete field of `kol-checkbox`, `kol-switch` and `kol-toggle-button`: shell, label row and native checkbox. */
export const CheckboxFieldFC: FC<CheckboxFieldFCProps> = ({
	checkboxProps,
	checked,
	fieldControlProps,
	formFieldProps,
	indeterminate,
	labelAlign,
	variant,
}) => (
	<FormFieldFC
		{...formFieldProps}
		class={checkboxBem({
			checked,
			indeterminate,
			[`variant-${variant}`]: true,
			[`label-align-${labelAlign}`]: true,
		})}
	>
		<FieldControlFC
			{...fieldControlProps}
			class={checkboxBem('field-control', {
				checked,
				indeterminate,
				[`variant-${variant}`]: true,
			})}
			labelAlign={labelAlign}
			renderNoHint
		>
			<CheckboxFC {...checkboxProps} variant={variant} />
		</FieldControlFC>
	</FormFieldFC>
);
