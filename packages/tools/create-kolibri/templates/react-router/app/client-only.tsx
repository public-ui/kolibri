import type { ReactNode } from 'react';
import { useEffect, useState } from 'react';

/**
 * Renders the children only in the browser. The contact form binds KoliBri callbacks and
 * React Hook Form state, which cannot be serialized into the server output.
 */
export function ClientOnly({ children }: { children: ReactNode }) {
	const [mounted, setMounted] = useState(false);

	useEffect(() => {
		setMounted(true);
	}, []);

	return mounted ? <>{children}</> : null;
}
