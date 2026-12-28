import type { FunctionalComponent as FC } from '@stencil/core';
import { h } from '@stencil/core';

import { KolLinkTag } from '../../core/component-names';
import { quotePropsConfig, type QuoteApi } from '../../schema/api/quote';
import { bem } from '../../schema/bem-registry';
import type { FunctionalComponentProps } from '../../schema/generic-types';
import { BemRootNodeFC } from '../bem-root-node/component';
import { resolveFcProps } from '../props-from-config';

const quoteBem = bem.forBlock('kol-quote');
const BEM_CLASS_QUOTE__BLOCKQUOTE = quoteBem('blockquote');
const BEM_CLASS_QUOTE__CITE = quoteBem('cite');
const BEM_CLASS_QUOTE__FIGCAPTION = quoteBem('figcaption');
const BEM_CLASS_QUOTE__QUOTE = quoteBem('quote');

export const QuoteFC: FC<FunctionalComponentProps<QuoteApi>> = (props) => {
	const { href, label, quote, variant } = resolveFcProps(quotePropsConfig, props);
	const hasExpertSlot = quote === '';
	return (
		<BemRootNodeFC component="figure" block="kol-quote" modifiers={{ [variant]: true }}>
			{variant === 'block' ? (
				<blockquote class={BEM_CLASS_QUOTE__BLOCKQUOTE} cite={href}>
					{quote}
					<span aria-hidden={!hasExpertSlot ? 'true' : undefined} hidden={!hasExpertSlot}>
						<slot name="expert" />
					</span>
				</blockquote>
			) : (
				<q class={BEM_CLASS_QUOTE__QUOTE} cite={href}>
					{quote}
					<span aria-hidden={!hasExpertSlot ? 'true' : undefined} hidden={!hasExpertSlot}>
						<slot name="expert" />
					</span>
				</q>
			)}
			{!!label && (
				<figcaption class={BEM_CLASS_QUOTE__FIGCAPTION}>
					<cite class={BEM_CLASS_QUOTE__CITE}>
						<KolLinkTag _href={href} _label={label} _target="_blank" />
					</cite>
				</figcaption>
			)}
		</BemRootNodeFC>
	);
};
