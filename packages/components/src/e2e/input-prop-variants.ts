/** The prop variants every input field is pinned with. */
export const inputPropVariants = (extendedProps: object = {}): object[] => {
	const baseObj = {
		_label: 'Label',
		_name: 'field',
		_placeholder: 'Hier steht ein Platzhaltertext',

		...extendedProps,
	};

	const propVariants: object[] = [
		{ ...baseObj },
		{ ...baseObj, _accessKey: 'V' },
		{ ...baseObj, _shortKey: 'S' },
		{ ...baseObj, _alert: true },
		{ ...baseObj, _readOnly: true },
		{ ...baseObj, _disabled: true },
		{ ...baseObj, _msg: { _type: 'error', _description: 'Es ist ein Fehler aufgetreten' } },
		{
			...baseObj,
			_msg: { _type: 'error', _description: 'Es ist ein Fehler aufgetreten' },
			_hideMsg: true,
			_touched: true,
		},
		{ ...baseObj, _hint: 'Hint' },
		{ ...baseObj, _touched: true },
		{
			...baseObj,
			_icons: {
				left: {
					icon: 'codicon codicon-arrow-left',
				},
			},
		},
		{
			...baseObj,
			_icons: {
				right: {
					icon: 'codicon codicon-arrow-right',
				},
			},
		},
		{
			...baseObj,
			_icons: {
				left: {
					icon: 'codicon codicon-arrow-left',
				},
				right: {
					icon: 'codicon codicon-arrow-right',
				},
			},
		},
		{ ...baseObj, _label: [{ text: 'partly english', lang: 'en' }, { text: ' Label' }] },
	];

	propVariants.push(
		{ ...baseObj, _hideLabel: true },
		{ ...baseObj, _infoPopover: { _label: 'Info', _content: 'Ich bin ein Hinweis.', _icons: 'kolicon-alert-info' } },
		{ ...baseObj, _msg: { _type: 'error', _description: 'Es ist ein Fehler aufgetreten' }, _touched: true },
		{ ...baseObj, _variant: 'custom' },
	);

	return propVariants;
};
