import type { FC } from 'react';
import React, { useEffect, useRef } from 'react';

import { KolButton, KolDialog } from '@public-ui/react-v19';
import { useSearchParams } from 'react-router';
import { SampleDescription } from '../SampleDescription';
import { SnapshotHide } from '../SnapshotHide';

export const DialogBasic: FC = () => {
	const [searchParams] = useSearchParams();

	const showDialog = searchParams.get('show-dialog') as string;

	const blankRef = useRef<HTMLKolDialogElement>(null);
	const cardRef = useRef<HTMLKolDialogElement>(null);

	const onOpenBlankDialog = {
		onClick: () => blankRef.current?.openModal(),
	};
	const onOpenCardDialog = {
		onClick: () => cardRef.current?.openModal(),
	};
	const onCloseBlankDialog = {
		onClick: () => blankRef.current?.closeModal(),
	};

	useEffect(() => {
		if (showDialog !== 'true') {
			return;
		}
		/*
		 * `openModal` is asynchronous, so firing both calls without awaiting leaves the order in
		 * which the two dialogs enter the top layer to whichever component finishes loading first.
		 * The visual tests photograph that race. Awaiting keeps the card dialog on top.
		 */
		void (async () => {
			await blankRef.current?.openModal();
			await cardRef.current?.openModal();
		})();
	}, [showDialog]);

	return (
		<>
			<SampleDescription>
				<p>
					KolDialog supports the variants <code>blank</code> and <code>card</code>. The card variant includes a <code>KolCard</code> container and a closer
					button.
				</p>
			</SampleDescription>

			<div className="grid gap-8">
				<div>
					<SnapshotHide>
						<KolButton _label="Open blank dialog" _on={onOpenBlankDialog} />
					</SnapshotHide>
					<KolDialog ref={blankRef} _label="Blank dialog" _variant="blank" _width="40%">
						<div className="bg-white text-black p-4 rounded shadow">
							<p className="mt-0">You must add styling and a close button yourself.</p>
							<SnapshotHide>
								<KolButton _label="Open card dialog" className="mr" _on={onOpenCardDialog} />
								<KolButton _label="Close" _on={onCloseBlankDialog} />
							</SnapshotHide>
						</div>
					</KolDialog>
				</div>

				<div>
					<SnapshotHide>
						<KolButton _label="Open card dialog" _on={onOpenCardDialog} />
					</SnapshotHide>
					<KolDialog ref={cardRef} _label="Card dialog" _variant="card" _width="30%">
						<p className="mt-0">This variant wraps content inside a KolCard.</p>
					</KolDialog>
				</div>
			</div>
		</>
	);
};
