import { createLinksPropDefinition } from '../helpers/links';
import type { LinkProps } from './link';

/**
 * TODO: All LinkProps as Link-List (_links) does not have a _label
 *       with expert-slot!
 */
export type BreadcrumbLinkProps = LinkProps;

export const breadcrumbLinksProp = createLinksPropDefinition<BreadcrumbLinkProps>('KolBreadcrumb');
