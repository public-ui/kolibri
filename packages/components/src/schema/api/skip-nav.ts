import type { SkipNavLinkItem } from '../../functional-components/skip-nav/link-item';
import type { ApiFromConfig, PropsConfigShape } from '../generic-types';
import { labelProp, skipNavLinksProp } from '../props';

/**
 * Props configuration for the skip-nav component.
 *
 * Both props are required. Notes on prop choices:
 * - `labelProp`: the label is emitted only as the `aria-label` of the `nav` landmark and is never
 *   rendered, so language segments would have no effect — a plain string suffices.
 * - `skipNavLinksProp`: `Stringified<LinkProps[]>` in, parsed array out, every entry
 *   an object with a string `_href` or `_label`, and the Millersche Zahl hint (>7 entries).
 */
export const skipNavPropsConfig = {
	required: [labelProp, skipNavLinksProp],
} as const satisfies PropsConfigShape;

export type SkipNavApi = ApiFromConfig<
	typeof skipNavPropsConfig,
	{
		States: {
			/**
			 * Orchestration records for the skip links (everything `LinkFC` needs, built by
			 * `createSkipNavLinkItem`), rebuilt whenever `_links` changes.
			 */
			linkItems: SkipNavLinkItem[];
		};
	}
>;
