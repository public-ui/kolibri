import { useCallback, useEffect, useEffectEvent, useMemo, useState } from 'react';

import { setCurrentLocation } from '@public-ui/components';
import { KolAlert, KolButton, KolDetails, KolForm, KolHeading, KolInputCheckbox, KolInputPassword, KolInputText, KolLink, KolSpin } from '@public-ui/react';

import { isChecked } from './checkbox';
import { decide, draftState, needsDecision } from './decision';
import { EMBEDDED, REQUEST_NAME } from './embedded';
import { findOwnReview, getLogin, listComments, listReviews, saveReview } from './github';
import { ItemList } from './ItemList';
import { emptyDraft, formatReviewComment, summarize } from './review-comment';
import { ReviewBar } from './ReviewBar';
import { ReviewNotes } from './ReviewNotes';
import { ReviewSubmit } from './ReviewSubmit';
import { entryKey, type Entry, type ItemStatus, type Report, type ReviewDraft, type ReviewState, type StatusFile } from './types';
import { Viewer, type Mode } from './Viewer';

const TOKEN_KEY = 'visual-review.token';
const DEFAULT_FILTER: Record<ItemStatus, boolean> = { changed: true, added: true, removed: true, error: true, unchanged: false };
const STATUS_ALERT_TYPE = { failure: 'error', pending: 'info', success: 'success' } as const;

function readToken(): string {
	try {
		return sessionStorage.getItem(TOKEN_KEY) ?? localStorage.getItem(TOKEN_KEY) ?? '';
	} catch {
		return '';
	}
}

function storeToken(token: string, remember: boolean) {
	try {
		sessionStorage.setItem(TOKEN_KEY, token);
		if (remember) localStorage.setItem(TOKEN_KEY, token);
		else localStorage.removeItem(TOKEN_KEY);
	} catch {
		/* storage unavailable – token lives in memory only */
	}
}

/**
 * A verdict on a snapshot that matches the baseline again binds nothing anymore: the commit status only checks
 * differing snapshots. The page leaves such verdicts out of the draft it shows, saves and copies.
 */
function withoutStaleVerdicts(draft: ReviewDraft, unchanged: Set<string>): ReviewDraft {
	if (unchanged.size === 0) return draft;
	return {
		...draft,
		approvals: draft.approvals.filter((entry) => !unchanged.has(entry.item)),
		rejects: draft.rejects.filter((entry) => !unchanged.has(entry.item)),
	};
}

/* Pages opened from the file system can share one storage, so their key names the repository as well. */
function draftKey(pr: number) {
	return EMBEDDED ? `visual-review.draft.${EMBEDDED.report.repository}.${pr}` : `visual-review.draft.${pr}`;
}

function readStoredDraft(pr: number): ReviewDraft {
	try {
		const stored = localStorage.getItem(draftKey(pr));
		if (stored) return JSON.parse(stored) as ReviewDraft;
	} catch {
		/* storage unavailable or corrupt – start with an empty draft */
	}
	return emptyDraft();
}

/* A folder path relative to the page: plain segments, no scheme, host, `..` or query. */
const FOLDER = /^[A-Za-z0-9_-]+(\/[A-Za-z0-9_-]+)*$/;

/**
 * The folder that holds report.json, always resolved relative to the page. The deployed page reads
 * `pr-<n>/`; `src` lets a local run point at any folder – but never at another origin or a
 * `javascript:` URL, because the value ends up in `<img src>` and `fetch()`.
 */
function reportFolder(params: URLSearchParams, pr: number): string | null {
	const src = params.get('src');
	if (src !== null) return FOLDER.test(src) ? `./${src}` : null;
	return Number.isInteger(pr) && pr > 0 ? `./pr-${pr}` : null;
}

/** The snapshot key in the address hash; the links of the snapshot list point there. */
function readHash(): string | null {
	const hash = window.location.hash.replace(/^#/, '');
	try {
		return decodeURIComponent(hash) || null;
	} catch {
		return hash || null;
	}
}

const TEXT_ENTRY = 'input:not([type=checkbox], [type=radio], [type=range]), textarea, select, [contenteditable]';
const ARROW_CONTROL = 'input[type=checkbox], input[type=radio], input[type=range]';

/**
 * Whether a key press belongs to a form control: every key in a text entry, the arrow keys in a
 * checkbox, radio or range control. The controls render inside the shadow roots of the components,
 * so the event target seen by the window is the host element, not the native control.
 */
function belongsToControl(event: KeyboardEvent): boolean {
	const elements = event.composedPath().filter((target): target is HTMLElement => target instanceof HTMLElement);
	if (elements.some((element) => element.matches(TEXT_ENTRY))) return true;
	return event.key.startsWith('Arrow') && elements.some((element) => element.matches(ARROW_CONTROL));
}

/**
 * Scrolls the snapshot list – and the sidebar around it, which scrolls on a low viewport – so that
 * the selected snapshot and its scroll margins are in view. The page itself never scrolls for it.
 */
function revealSelected() {
	const item = document.querySelector<HTMLElement>('.list-item.is-selected');
	if (!item) return;
	const style = getComputedStyle(item);
	const marginTop = parseFloat(style.scrollMarginTop);
	const marginBottom = parseFloat(style.scrollMarginBottom);
	for (const container of [item.closest<HTMLElement>('.list'), item.closest<HTMLElement>('.sidebar')]) {
		if (!container || !['auto', 'scroll'].includes(getComputedStyle(container).overflowY)) continue;
		const offset = item.getBoundingClientRect().top - container.getBoundingClientRect().top + container.scrollTop;
		const top = offset - marginTop;
		const bottom = offset + item.offsetHeight + marginBottom;
		if (top < container.scrollTop) container.scrollTop = top;
		else if (bottom > container.scrollTop + container.clientHeight) container.scrollTop = bottom - container.clientHeight;
	}
}

export function App() {
	const params = new URLSearchParams(window.location.search);
	const pr = EMBEDDED ? EMBEDDED.report.pr : Number(params.get('pr'));
	const base = EMBEDDED ? '.' : reportFolder(params, pr);
	const pageUrl = EMBEDDED ? EMBEDDED.pageUrl : `${window.location.origin}${window.location.pathname}?pr=${pr}`;

	const [report, setReport] = useState<Report | null>(EMBEDDED?.report ?? null);
	const [status, setStatus] = useState<StatusFile | null>(null);
	const [loadError, setLoadError] = useState<string | null>(null);
	const [filter, setFilter] = useState(DEFAULT_FILTER);
	const [onlyOpen, setOnlyOpen] = useState(false);
	const [search, setSearch] = useState('');
	const [selected, setSelected] = useState<string | null>(readHash);
	const [mode, setMode] = useState<Mode>('side-by-side');
	const [zoom, setZoom] = useState(1);
	const [fit, setFit] = useState(true);
	const [draft, setDraft] = useState<ReviewDraft>(() => readStoredDraft(pr));
	const [savedDraft, setSavedDraft] = useState<string>(JSON.stringify(emptyDraft()));
	const [token, setToken] = useState(() => (EMBEDDED ? '' : readToken()));
	const [remember, setRemember] = useState(false);
	const [login, setLogin] = useState<string | null>(null);
	const [ownCommentId, setOwnCommentId] = useState<number | null>(null);
	const [saving, setSaving] = useState(false);
	const [connectError, setConnectError] = useState<string | null>(null);
	const [saveError, setSaveError] = useState<string | null>(null);

	const repository = report?.repository ?? null;

	const connect = useCallback(
		async (target: string | null) => {
			if (!token || !target || !pr) return;
			try {
				const user = await getLogin(token);
				setConnectError(null);
				setLogin(user);
				storeToken(token, remember);
				const [comments, reviews] = await Promise.all([listComments(token, target, pr), listReviews(token, target, pr)]);
				const own = findOwnReview(comments, reviews, user);
				if (own) {
					setOwnCommentId(own.commentId);
					setDraft(own.draft);
					setSavedDraft(JSON.stringify(own.draft));
				} else {
					setOwnCommentId(null);
				}
			} catch (error) {
				setLogin(null);
				setConnectError(`Token rejected: ${(error as Error).message}`);
			}
		},
		[token, pr, remember],
	);

	/* A stored token connects once the report (and with it the repository) is known – not on every keystroke. */
	const onReportLoaded = useEffectEvent((data: Report) => {
		setReport(data);
		if (token) void connect(data.repository);
	});

	useEffect(() => {
		if (base === null || EMBEDDED) return;
		fetch(`${base}/report.json?ts=${Date.now()}`)
			.then((response) => (response.ok ? response.json() : Promise.reject(new Error(`${response.status} ${response.statusText}`))))
			.then((data: Report) => onReportLoaded(data))
			.catch((error: Error) => setLoadError(`No report found under ${base}/ (${error.message}). Has the CI run of the pull request finished?`));
		fetch(`${base}/status.json?ts=${Date.now()}`)
			.then((response) => (response.ok ? response.json() : null))
			.then((data: StatusFile | null) => setStatus(data))
			.catch(() => setStatus(null));
	}, [base]);

	useEffect(() => {
		try {
			localStorage.setItem(draftKey(pr), JSON.stringify(draft));
		} catch {
			/* ignore */
		}
	}, [draft, pr]);

	const entries = useMemo<Entry[]>(() => {
		if (!report) return [];
		return report.packages.flatMap((pkg) => pkg.items.map((item) => ({ key: entryKey(pkg, item), pkg, item })));
	}, [report]);

	const unchanged = useMemo(() => new Set(entries.filter((entry) => entry.item.status === 'unchanged').map((entry) => entry.key)), [entries]);
	const effectiveDraft = useMemo(() => withoutStaleVerdicts(draft, unchanged), [draft, unchanged]);
	const effectiveSavedDraft = useMemo(() => JSON.stringify(withoutStaleVerdicts(JSON.parse(savedDraft) as ReviewDraft, unchanged)), [savedDraft, unchanged]);

	const save = useCallback(async () => {
		if (!login || !repository) return;
		setSaving(true);
		setSaveError(null);
		try {
			const body = formatReviewComment(effectiveDraft, pageUrl, summarize(effectiveDraft));
			await saveReview(token, repository, pr, body, ownCommentId);
			setDraft(effectiveDraft);
			setSavedDraft(JSON.stringify(effectiveDraft));
			const [comments, reviews] = await Promise.all([listComments(token, repository, pr), listReviews(token, repository, pr)]);
			setOwnCommentId(findOwnReview(comments, reviews, login)?.commentId ?? null);
		} catch (error) {
			setSaveError(`Saving failed: ${(error as Error).message}`);
		} finally {
			setSaving(false);
		}
	}, [effectiveDraft, login, repository, pr, token, ownCommentId, pageUrl]);

	const reviewStates = useMemo(() => {
		const states: Record<string, { state: ReviewState; unsaved: boolean }> = {};
		const saved = JSON.parse(savedDraft) as ReviewDraft;
		for (const entry of entries) {
			const local = draftState(draft, entry.key, entry.item.hash, report?.digest ?? '');
			const persisted = draftState(saved, entry.key, entry.item.hash, report?.digest ?? '');
			const server = status?.items[entry.key]?.state ?? 'open';
			states[entry.key] = local !== 'open' ? { state: local, unsaved: local !== persisted } : { state: server, unsaved: false };
		}
		return states;
	}, [entries, draft, savedDraft, status, report]);

	const visible = useMemo(() => {
		const needle = search.trim().toLowerCase();
		return entries.filter((entry) => {
			if (!filter[entry.item.status]) return false;
			if (onlyOpen && reviewStates[entry.key]?.state !== 'open') return false;
			if (needle && !entry.key.toLowerCase().includes(needle)) return false;
			return true;
		});
	}, [entries, filter, onlyOpen, search, reviewStates]);

	const current = entries.find((entry) => entry.key === selected) ?? null;
	const position = visible.findIndex((entry) => entry.key === selected);

	const select = useCallback((key: string | null) => {
		setSelected(key);
		window.history.replaceState(null, '', key ? `#${key}` : window.location.pathname + window.location.search);
	}, []);

	/* A click on a snapshot link (and back/forward in the browser history) changes the hash. */
	useEffect(() => {
		const handler = () => setSelected(readHash());
		window.addEventListener('hashchange', handler);
		return () => window.removeEventListener('hashchange', handler);
	}, []);

	/* Marks the link of the selected snapshot with aria-current. */
	useEffect(() => {
		setCurrentLocation(selected ? `#${selected}` : '');
	}, [selected]);

	/*
	 * The list scrolls on its own; the selected snapshot stays in its view, also when the keys or the
	 * buttons step through it. The links render after the list is mounted and change the height of the
	 * rows, so the selected row is scrolled to again once all of them have rendered.
	 */
	const listed = report !== null;
	useEffect(() => {
		if (!listed) return undefined;
		let active = true;
		const reveal = () => {
			if (active) revealSelected();
		};
		reveal();
		const links = [...document.querySelectorAll<HTMLElement & { componentOnReady?: () => Promise<unknown> }>('.list kol-link')];
		void Promise.all(links.map((link) => link.componentOnReady?.())).then(reveal);
		return () => {
			active = false;
		};
	}, [selected, listed]);

	/* Stepping through an empty list keeps the open snapshot; from a snapshot the filter hides, both steps go to the first one listed. */
	const selectPrevious = useCallback(() => {
		if (visible.length > 0) select(visible[Math.max(position - 1, 0)].key);
	}, [visible, position, select]);
	const selectNext = useCallback(() => {
		if (visible.length > 0) select(visible[Math.min(position + 1, visible.length - 1)].key);
	}, [visible, position, select]);

	useEffect(() => {
		/*
		 * The input components also dispatch a `keydown` CustomEvent on their host; only the native KeyboardEvent counts.
		 * A key a component has handled already – the arrow keys in the toolbar of the review bar – is not handled again.
		 */
		const handler = (event: Event) => {
			if (!(event instanceof KeyboardEvent) || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || belongsToControl(event)) return;
			const decidable = current !== null && needsDecision(current);
			if (event.key === 'j' || event.key === 'ArrowDown') {
				event.preventDefault();
				selectNext();
			} else if (event.key === 'k' || event.key === 'ArrowUp') {
				event.preventDefault();
				selectPrevious();
			} else if ((event.key === 'a' || event.key === 'r') && decidable) {
				setDraft((value) => decide(value, current, event.key === 'a' ? 'approved' : 'rejected'));
				selectNext();
			}
		};
		window.addEventListener('keydown', handler);
		return () => window.removeEventListener('keydown', handler);
	}, [current, selectNext, selectPrevious]);

	const dirty = JSON.stringify(effectiveDraft) !== effectiveSavedDraft;
	const openCount = entries.filter((entry) => reviewStates[entry.key]?.state === 'open' && needsDecision(entry)).length;

	const pageError = base === null ? 'Add ?pr=<number> to the address to open the review of a pull request (or ?src=<folder> for a local report).' : loadError;
	if (pageError) {
		return (
			<main className="page">
				<KolHeading _level={1} _label="Visual Review" />
				<KolAlert _type="error" _variant="card" _alert _label="The report could not be loaded" _level={2}>
					{pageError}
				</KolAlert>
			</main>
		);
	}
	if (!report) {
		return (
			<main className="page">
				<KolHeading _level={1} _label="Visual Review" />
				<KolSpin _show _label="Loading report…" />
			</main>
		);
	}

	const prUrl = EMBEDDED ? EMBEDDED.requestUrl : repository ? `https://github.com/${repository}/pull/${report.pr}` : null;
	const warnings = [
		report.baseline?.sha && report.baseline.fallback ? `Baseline fallback: ${report.baseline.fallback}` : null,
		report.baseline?.sha && report.baseline.imageMismatch ? 'The Playwright image differs from the one of the baseline.' : null,
		status && status.head !== report.head ? 'The status belongs to an older commit.' : null,
	].filter((warning): warning is string => warning !== null);

	return (
		<div className="layout">
			<header className="header">
				<div className="header-text">
					<div className="header-title">
						<KolHeading _level={1} _label={`Visual Review #${report.pr}`} />
						{prUrl && <KolLink _href={prUrl} _target="_blank" _label={`Open the ${REQUEST_NAME}`} />}
					</div>
					<p className="header-meta">
						Commit <code>{report.head.slice(0, 10)}</code>
						{report.baseline?.sha && (
							<>
								{' '}
								· baseline <code>{report.baseline.sha.slice(0, 10)}</code> ({report.baseline.ref})
							</>
						)}
						{' · '}
						{report.summary.changed} changed, {report.summary.added} added, {report.summary.removed} removed, {report.summary.error} error,{' '}
						{report.summary.unchanged} unchanged
					</p>
				</div>
				<div className="header-status">
					{!EMBEDDED && (
						<KolAlert _type={status ? STATUS_ALERT_TYPE[status.state] : 'default'} _variant="msg">
							{status ? `${status.state}: ${status.description}` : 'Status not computed yet'}
						</KolAlert>
					)}
					{warnings.length > 0 && (
						<KolAlert _type="warning" _variant="msg">
							<ul className="header-warnings">
								{warnings.map((warning) => (
									<li key={warning}>{warning}</li>
								))}
							</ul>
						</KolAlert>
					)}
				</div>
			</header>

			<aside className="sidebar">
				<div className="filters">
					<KolInputText _type="search" _label="Filter by name" _value={search} _on={{ onInput: (_event, value) => setSearch(String(value ?? '')) }} />
					<fieldset className="filter-group">
						<legend>Show snapshots</legend>
						{(Object.keys(DEFAULT_FILTER) as ItemStatus[]).map((statusName) => (
							<KolInputCheckbox
								key={statusName}
								_label={`${statusName} (${report.summary[statusName]})`}
								_checked={filter[statusName]}
								_on={{ onInput: (_event, value) => setFilter((previous) => ({ ...previous, [statusName]: isChecked(value) })) }}
							/>
						))}
						<KolInputCheckbox _label={`only open (${openCount})`} _checked={onlyOpen} _on={{ onInput: (_event, value) => setOnlyOpen(isChecked(value)) }} />
					</fieldset>
					<KolButton
						_label="Approve all open changes"
						_icons="kolicon-check"
						_variant="secondary"
						_disabled={openCount === 0 || draft.approveAll?.digest === report.digest}
						_on={{ onClick: () => setDraft((value) => ({ ...value, approveAll: { digest: report.digest } })) }}
					/>
				</div>
				<ItemList entries={visible} selected={selected} reviewStates={reviewStates} />
				<p className="hint">
					Keys: <kbd>j</kbd> / <kbd>↓</kbd> next, <kbd>k</kbd> / <kbd>↑</kbd> previous, <kbd>a</kbd> approve, <kbd>r</kbd> reject – approve and reject move on
					to the next snapshot.
				</p>
			</aside>

			<main className="main">
				{current ? (
					<>
						<ReviewBar
							entry={current}
							draft={effectiveDraft}
							digest={report.digest}
							status={status}
							onChange={setDraft}
							position={position === -1 ? null : position + 1}
							total={visible.length}
							onPrevious={selectPrevious}
							onNext={selectNext}
						/>
						<Viewer entry={current} base={base ?? '.'} mode={mode} zoom={zoom} fit={fit} onModeChange={setMode} onZoomChange={setZoom} onFitChange={setFit} />
						<ReviewNotes entry={current} draft={effectiveDraft} status={status} onChange={setDraft} />
					</>
				) : (
					<p className="viewer-note">Select a snapshot from the list.</p>
				)}
				{report.packages.some((pkg) => pkg.errors.length > 0) && (
					<KolAlert _type="error" _variant="card" _label="Routes that could not be compared" _level={2}>
						<ul>
							{report.packages.flatMap((pkg) =>
								pkg.errors.map((error, index) => (
									<li key={`${pkg.package}-${index}`}>
										<code>{pkg.package}</code> {error.route}: {error.message}
									</li>
								)),
							)}
						</ul>
					</KolAlert>
				)}
			</main>

			<footer className="footer">
				<ReviewSubmit
					draft={effectiveDraft}
					pageUrl={pageUrl}
					prUrl={prUrl}
					auth={{ login, saving, error: saveError, dirty: dirty && !EMBEDDED, onSave: () => void save() }}
				/>
				{EMBEDDED ? (
					<p className="hint">Post the copied comment on the merge request, then retry the job visual-gate. Only your newest comment counts.</p>
				) : login ? (
					<div className="auth-connected">
						<span>
							Connected as <strong>{login}</strong>.
						</span>
						<KolButton
							_label="Disconnect"
							_variant="tertiary"
							_on={{
								onClick: () => {
									setLogin(null);
									setToken('');
									storeToken('', false);
								},
							}}
						/>
					</div>
				) : (
					<KolDetails className="auth" _label="Save directly with a GitHub token" _open={connectError !== null}>
						<KolForm _requiredText={false} _on={{ onSubmit: () => void connect(repository) }}>
							<div className="auth-form">
								<KolInputPassword
									className="auth-token"
									_label="GitHub token"
									_hint="Fine-grained, with Pull requests: read and write on this repository – saves your review directly."
									_autoComplete="off"
									_msg={connectError ? { _type: 'error', _description: connectError } : undefined}
									_touched={connectError !== null}
									_value={token}
									_on={{ onInput: (_event, value) => setToken(String(value ?? '')) }}
								/>
								<KolInputCheckbox _label="remember in this browser" _checked={remember} _on={{ onInput: (_event, value) => setRemember(isChecked(value)) }} />
								<KolButton _type="submit" _label="Connect" _variant="primary" _disabled={!token || !repository} />
							</div>
							<p className="hint">
								Without a token, copy the generated comment and post it on the pull request yourself – as a comment or as the text of a review. Only your newest
								one counts.
							</p>
						</KolForm>
					</KolDetails>
				)}
			</footer>
		</div>
	);
}
