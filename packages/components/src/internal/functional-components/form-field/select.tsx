import { Fragment, h, type FunctionalComponent as FC } from '@stencil/core';
import type { JSXBase } from '@stencil/core/internal';

import type { MsgPropType, SelectOption, StencilUnknown, Stringified, W3CInputValue } from '../../../schema';
import { getMsgType, isMsgDefinedAndInputTouched } from '../../../schema';
import clsx from '../../../utils/clsx';
import { disabledInteractiveAttributes } from '../../../utils/disabled-behavior';
import { blockInactive } from '../../../utils/element-interaction';
import { getBlockBem } from '../bem-root-node/block-bem';
import type { DefaultInputProps } from './default-input-props';
import { getDefaultInputProps } from './default-input-props';

const selectBem = getBlockBem('kol-select');

const PASS_THROUGH_KEYS = new Set(['Alt', 'Control', 'Escape', 'Meta', 'Shift', 'Tab']);

/**
 * Keeps a disabled select from opening its picker by keyboard. Its options are natively disabled,
 * so no key can change the value; Tab and modifiers still move the focus.
 */
const blockPickerKeys = (event: KeyboardEvent): void => {
	if (!PASS_THROUGH_KEYS.has(event.key)) {
		event.preventDefault();
	}
};

type SelectAttributes = JSXBase.SelectHTMLAttributes<HTMLSelectElement>;

export type SelectOptionFCProps = Omit<JSXBase.OptionHTMLAttributes<HTMLOptionElement>, 'value' | 'label'> & {
	/** The value, or the list of values, of the selected options. */
	selectedValue?: StencilUnknown | StencilUnknown[];
	value: StencilUnknown;
	label: W3CInputValue;
	/** The key of the option, rendered as its native value; the field maps it back to `value`. */
	index?: string | number;
};

export type SelectOptionListFCProps = {
	/** Key prefix of the options in an optgroup. */
	preKey?: string;
	disabled?: boolean;
	value?: StencilUnknown | StencilUnknown[];
	options?: SelectOption<StencilUnknown>[];
	OptionProps?: Omit<JSXBase.OptionHTMLAttributes<HTMLOptionElement>, 'value' | 'label'>;
	OptionGroupProps?: Omit<JSXBase.OptgroupHTMLAttributes<HTMLOptGroupElement>, 'label'>;
};

export type SelectFCProps = DefaultInputProps<SelectAttributes> &
	SelectOptionListFCProps & {
		touched?: boolean;
		msg?: Stringified<MsgPropType>;
	} & {
		[key: `aria-${string}`]: unknown;
		[key: `data-${string}`]: unknown;
	};

/**
 * Native `<option>`. Its native value is the key (`-<index>`, in an optgroup `-<group>-<index>`), not
 * the option value, because a native value can only be a string.
 */
export const SelectOptionFC: FC<SelectOptionFCProps> = ({ class: classNames, index, selectedValue, selected, value, label, disabled, ...other }) => {
	const selectedValues = selectedValue === undefined ? [] : Array.isArray(selectedValue) ? selectedValue : [selectedValue];
	const isSelected = selected || selectedValues.includes(value);

	return (
		<option
			class={clsx(selectBem('option', { selected: Boolean(isSelected), disabled: Boolean(disabled) }), classNames)}
			selected={isSelected}
			disabled={disabled}
			value={index}
			{...other}
		>
			{label}
		</option>
	);
};

/** Options and optgroups of a native select, recursively; an optgroup prefixes the keys of its options. */
export const SelectOptionListFC: FC<SelectOptionListFCProps> = ({
	preKey,
	options,
	disabled,
	value: selectedValue,
	OptionProps = {},
	OptionGroupProps = {},
}) => {
	if (!options?.length) {
		return null;
	}

	return (
		<>
			{options.map((option, index) => {
				const key = [preKey, `-${index}`].join('');

				if ('options' in option) {
					const isOptgroupDisabled = Boolean(disabled || option.disabled);
					const { label, ...other } = option;

					return (
						<optgroup
							class={selectBem('optgroup', { disabled: isOptgroupDisabled })}
							key={key}
							{...OptionGroupProps}
							label={label?.toString()}
							disabled={isOptgroupDisabled}
						>
							<SelectOptionListFC
								OptionGroupProps={OptionGroupProps}
								OptionProps={OptionProps}
								value={selectedValue}
								preKey={key}
								{...other}
								disabled={isOptgroupDisabled}
							/>
						</optgroup>
					);
				}

				if ('value' in option) {
					return (
						<SelectOptionFC key={key} {...OptionProps} index={key} selectedValue={selectedValue} {...option} disabled={Boolean(disabled || option.disabled)} />
					);
				}

				return null;
			})}
		</>
	);
};

/**
 * Native `<select>` of a form field with its options. The select itself is the root of the
 * `kol-select` block, so the block classes are set on it directly instead of through `BemRootNodeFC`.
 */
export const SelectFC: FC<SelectFCProps> = (props) => {
	const {
		class: classNames,
		msg,
		touched,
		disabled,
		disabledBehavior,
		required,
		options,
		value,
		OptionProps,
		OptionGroupProps,
		ariaDescribedBy,
		hideLabel,
		label,
		...other
	} = props;
	/* The native model hands the disabled state to the browser, which blocks the picker itself; the
	   `aria-disabled` marking and the picker-key guard belong to the focusable model alone. */
	const focusableDisabled = Boolean(disabled) && disabledBehavior === 'focusable';

	const selectProps: SelectAttributes & { 'aria-disabled'?: 'true' } = {
		class: clsx(
			selectBem({
				disabled: Boolean(disabled),
				'disabled-native': Boolean(disabled) && disabledBehavior !== 'focusable',
				required: Boolean(required),
				touched: Boolean(touched),
				...(isMsgDefinedAndInputTouched(msg, touched) ? { [getMsgType(msg) as string]: true } : {}),
			}),
			classNames,
		),
		required: required,
		...getDefaultInputProps({ ariaDescribedBy, hideLabel, label }),
		...other,
		...disabledInteractiveAttributes(disabledBehavior ?? 'native', Boolean(disabled)),
		onClick: focusableDisabled ? blockInactive : other.onClick,
		onKeyDown: focusableDisabled ? blockPickerKeys : other.onKeyDown,
		onMouseDown: focusableDisabled ? blockInactive : other.onMouseDown,
	};

	return (
		<select {...selectProps}>
			<SelectOptionListFC OptionGroupProps={OptionGroupProps} OptionProps={OptionProps} disabled={disabled} options={options} value={value} />
		</select>
	);
};
