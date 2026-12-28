import type { Prop } from './helpers/factory';
import { createPropDefinition } from './helpers/factory';
import { isEnumOption } from './helpers/normalizers';

/* types */

export type AlternativeButtonLinkRolePropType = 'tab' | 'treeitem';

/**
 * Defines the role of the components primary element.
 */
export type PropAlternativeButtonLinkRole = {
	role: AlternativeButtonLinkRolePropType;
};

const ROLE_OPTIONS: readonly AlternativeButtonLinkRolePropType[] = ['tab', 'treeitem'];

/**
 * Role prop for kol-link.
 *
 * The external type is the optional union `'tab' | 'treeitem' | undefined`. Internally we use the
 * sentinel empty string `''` to represent "no role" because the prop-definition factory types the
 * default through `NonNullable<...>`, which does not admit `undefined`. Consumers that read the
 * normalized value should treat `''` as "no explicit role".
 */
export type RoleProp = Prop<'role', AlternativeButtonLinkRolePropType | undefined, '' | AlternativeButtonLinkRolePropType>;

/**
 * Normalizes the role value.
 *
 * One of the allowed roles is returned as is; the empty string means "no explicit role" and
 * yields the sentinel. Any other value throws, so the factory logs a `devWarning` and keeps the
 * previous value instead of degrading silently. The factory's `apply` handles undefined/null
 * before this is reached.
 */
function normalizeRole(value: unknown): '' | AlternativeButtonLinkRolePropType {
	if (value === '') {
		return '';
	}
	if (isEnumOption(value, ROLE_OPTIONS)) {
		return value;
	}
	throw new Error(`Invalid role: expected one of ${ROLE_OPTIONS.join(', ')}, got ${JSON.stringify(value)}`);
}

export const roleProp = createPropDefinition<RoleProp>('role', '', normalizeRole);
