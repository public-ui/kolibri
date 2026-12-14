import type { FC } from 'react';
import React, { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router';

import type { AlignPropType } from '@public-ui/components';
import { KolButton, KolDrawer, KolInputCheckbox } from '@public-ui/react-v19';
import { SampleDescription } from '../SampleDescription';
import { SnapshotHide } from '../SnapshotHide';

import { DrawerRadioAlign } from './partials/align';
export const DrawerBasic: FC = () => {
	const [searchParams] = useSearchParams();
	const defaultAlign = searchParams.get('align') as AlignPropType;
	const defaultCloser = searchParams.get('closer') === 'true';
	const drawerElement = useRef<HTMLKolDrawerElement>(null);

	const [align, setAlign] = useState<AlignPropType>(defaultAlign || 'left');
	const [hasCloser, setHasCloser] = useState<boolean>(defaultCloser);

	useEffect(() => {
		if (defaultAlign) {
			drawerElement.current?.showModal();
		}
	}, [defaultAlign]);
	return (
		<>
			<SampleDescription>
				<p>KolDrawer shows a dialog attached to one of the sides of the viewport, when opened. This sample illustrates the four alignments.</p>
			</SampleDescription>

			<SnapshotHide>
				<DrawerRadioAlign value={align} onChange={(_, value) => setAlign(value as AlignPropType)} />

				<KolInputCheckbox
					_label="Drawer has closer"
					className="mb-4"
					_checked={hasCloser}
					_on={{
						onInput: (_, value) => {
							setHasCloser((value as null | boolean) === true);
						},
					}}
				/>
			</SnapshotHide>

			<div className="flex flex-wrap gap-4">
				<KolDrawer
					ref={drawerElement}
					_label="I am a drawer"
					_level={2}
					_align={align}
					_hasCloser={hasCloser}
					_on={{ onClose: () => console.log('Drawer onClose triggered!'), onToggle: (open) => console.log('Drawer onToggle triggered!', open) }}
				>
					<div className={align === 'left' || align === 'right' ? 'drawer-content-vertical' : ''}>
						<p className="mt-0">
							Lorem ipsum dolor sit amet, consetetur sadipscing elitr, sed diam nonumy eirmod tempor invidunt ut labore et dolore magna aliquyam erat, sed diam
							voluptua.
						</p>
						<SnapshotHide>
							<KolButton _label="Close drawer" _on={{ onClick: () => drawerElement.current?.close() }} />
						</SnapshotHide>
					</div>
				</KolDrawer>
				<SnapshotHide>
					<KolButton _label="Open drawer" _on={{ onClick: () => drawerElement.current?.showModal() }} />
				</SnapshotHide>
			</div>
		</>
	);
};
