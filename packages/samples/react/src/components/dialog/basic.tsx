import type { FC } from 'react';
import React, { useEffect, useRef } from 'react';

import { KolButton, KolDialog } from '@public-ui/react-v19';
import { useSearchParams } from 'react-router';
import { SampleBlock } from '../SampleBlock';
import { SampleDescription } from '../SampleDescription';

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
		/*
		 * `show-dialog=blank` or `card` opens one dialog for its snapshot, `true` opens both. `openModal`
		 * is asynchronous, so the calls are awaited: the card dialog then always lies on top.
		 */
		void (async () => {
			if (showDialog === 'true' || showDialog === 'blank') {
				await blankRef.current?.openModal();
			}
			if (showDialog === 'true' || showDialog === 'card') {
				await cardRef.current?.openModal();
			}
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
					<KolButton _label="Open blank dialog" _on={onOpenBlankDialog} />
					<SampleBlock id="blank" overlay skipSnapshot={showDialog !== 'blank'}>
						<KolDialog ref={blankRef} _label="Blank dialog" _variant="blank" _width="40%">
							<div className="bg-white text-black p-4 rounded shadow">
								<p className="mt-0">You must add styling and a close button yourself.</p>
								<KolButton _label="Open card dialog" className="mr" _on={onOpenCardDialog} />
								<KolButton _label="Close" _on={onCloseBlankDialog} />
							</div>
						</KolDialog>
					</SampleBlock>
				</div>

				<div>
					<KolButton _label="Open card dialog" _on={onOpenCardDialog} />
					<SampleBlock id="card" overlay skipSnapshot={showDialog !== 'card'}>
						<KolDialog ref={cardRef} _label="Card dialog" _variant="card" _width="30%">
							<p className="mt-0">This variant wraps content inside a KolCard.</p>
						</KolDialog>
					</SampleBlock>
				</div>
			</div>
		</>
	);
};
