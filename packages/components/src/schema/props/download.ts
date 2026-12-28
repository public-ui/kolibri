import type { SimpleProp } from './helpers/factory';
import { createPropDefinition } from './helpers/factory';
import { normalizeString } from './helpers/normalizers';

/* types */

export type DownloadPropType = string;

/**
 * Tells the browser that the link contains a file. Optionally sets the filename.
 */
export type PropDownload = {
	download?: DownloadPropType;
};

export type DownloadProp = SimpleProp<'download', DownloadPropType>;
// The default is `undefined` (not `''` like other string props) to keep "not set" distinguishable
// from "explicitly empty": `download` is a presence attribute, so `_download=""` must render as
// `download=""` (download without a suggested filename) while an unset `_download` must not
// render the attribute at all.
export const downloadProp = createPropDefinition<DownloadProp>('download', undefined, normalizeString);
