import type { FunctionalComponent as FC } from '@stencil/core';
import { h } from '@stencil/core';

import type { TooltipAlignPropType } from '../../schema';
import type { TooltipApi } from '../../schema/api/tooltip';
import { bem } from '../../schema/bem-registry';
import type { FunctionalComponentProps } from '../../schema/generic-types';
import { SpanFC } from '../span/component';

type TooltipFCProps = Pick<FunctionalComponentProps<TooltipApi>, 'label'> & {
	badgeText?: string;
	id?: string;
	align?: TooltipAlignPropType;
	refFloating: (el?: HTMLDivElement) => void;
};

const tooltipBem = bem.forBlock('kol-tooltip');

export const TooltipFC: FC<TooltipFCProps> = ({ label, badgeText, id, refFloating }) => {
	return (
		<div class={tooltipBem('floating')} hidden={!label} ref={refFloating}>
			<div class={tooltipBem('arrow')} />
			<SpanFC class={tooltipBem('content')} badgeText={badgeText} id={id} label={label} />
		</div>
	);
};
