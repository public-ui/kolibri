import type { SimpleProp } from './helpers/factory';
import { createPropDefinition } from './helpers/factory';
import { normalizeString } from './helpers/normalizers';

/**
 * An IDREF list (space-separated) identifying external element(s) that provide accessible details for this component.
 * Resolves the IDREFs to element references and pushes them to the native control's ariaDetailsElements
 * to cross the Shadow DOM boundary.
 * Screen reader support is heavily fragmented (see KNOWN_ISSUES.md): only Orca announces presence,
 * content and end of the details region completely; VoiceOver, TalkBack and Narrator ignore the
 * relation entirely.
 */
export type AriaDetailsPropType = string;

/**
 * Aria details prop for form fields
 *
 * Description:
 * An IDREF list (space-separated) of elements outside the component that provide accessible
 * details for the field. The component resolves the IDs and pushes them as element references
 * to the native control's `ariaDetailsElements`, because a plain `aria-details` attribute cannot
 * reference across the shadow boundary. Screen reader support is heavily fragmented —
 * see KNOWN_ISSUES.md.
 *
 * The empty string means "no details"; it resolves to no elements, like an unset value.
 *
 * @see https://www.w3.org/TR/wai-aria-1.2/#aria-details
 */
export type AriaDetailsProp = SimpleProp<'ariaDetails', AriaDetailsPropType>;
export const ariaDetailsProp = createPropDefinition<AriaDetailsProp>('ariaDetails', '', normalizeString);
