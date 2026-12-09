import { useCallback, useEffect, useEffectEvent, useMemo, useState } from 'react';

import { setCurrentLocation } from '@public-ui/components';
import {
	KolAlert,
	KolButton,
	KolForm,
	KolHeading,
	KolInputCheckbox,
	KolInputPassword,
	KolInputRadio,
	KolInputRange,
	KolInputText,
	KolLink,
	KolSpin,
} from '@public-ui/react-v19';

import { findOwnReview, getLogin, listComments, listReviews, saveReview } from './github';
import { ItemList } from './ItemList';
import { rangeInputCallbacks } from './range-input';
import { emptyDraft, formatReviewComment, summarize } from './review-comment';
import { draftState, ReviewPanel } from './ReviewPanel';
import { entryKey, type Entry, type ItemStatus, type Report, type ReviewDraft, type ReviewState, type StatusFile } from './types';
import { MODES, Viewer, type Mode } from './Viewer';

const TOKEN_KEY = 'visual-review.token';
const DEFAULT_FILTER: Record<ItemStatus, boolean> = { changed: true, added: true, removed: true, error: true, unchanged: false };
const STATUS_ALERT_TYPE = { failure: 'error', pending: 'info', success: 'success' } as const;
const MODE_OPTIONS = MODES.map((candidate) => ({ label: candidate.label, value: candidate.id }));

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

function draftKey(pr: number) {
	return `visual-review.draft.${pr}`;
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

/** `KolInputCheckbox` reports its `_value` (`true` by default) when checked and `null` when unchecked. */
function isChecked(value: unknown): boolean {
	return value !== null && value !== undefined && value !== false;
}

export function App() {
	const params = new URLSearchParams(window.location.search);
	const pr = Number(params.get('pr'));
	const base = reportFolder(params, pr);
	const pageUrl = `${window.location.origin}${window.location.pathname}?pr=${pr}`;

	const [report, setReport] = useState<Report | null>(null);
	const [status, setStatus] = useState<StatusFile | null>(null);
	const [loadError, setLoadError] = useState<string | null>(null);
	const [filter, setFilter] = useState(DEFAULT_FILTER);
	const [onlyOpen, setOnlyOpen] = useState(false);
	const [search, setSearch] = useState('');
	const [selected, setSelected] = useState<string | null>(readHash);
	const [mode, setMode] = useState<Mode>('side-by-side');
	const [zoom, setZoom] = useState(1);
	const [draft, setDraft] = useState<ReviewDraft>(() => readStoredDraft(pr));
	const [savedDraft, setSavedDraft] = useState<string>(JSON.stringify(emptyDraft()));
	const [token, setToken] = useState(readToken);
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
		if (base === null) return;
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

	useEffect(() => {
		/* The input components also dispatch a `keydown` CustomEvent on their host; only the native KeyboardEvent counts. */
		const handler = (event: Event) => {
			if (!(event instanceof KeyboardEvent) || event.altKey || event.ctrlKey || event.metaKey || belongsToControl(event)) return;
			const index = visible.findIndex((entry) => entry.key === selected);
			const selectNext = () => select(visible[Math.min(index + 1, visible.length - 1)]?.key ?? null);
			const needsDecision = current !== null && current.item.status !== 'unchanged' && current.item.status !== 'error';
			if (event.key === 'j' || event.key === 'ArrowDown') {
				event.preventDefault();
				selectNext();
			} else if (event.key === 'k' || event.key === 'ArrowUp') {
				event.preventDefault();
				select(visible[Math.max(index - 1, 0)]?.key ?? null);
			} else if (event.key === 'a' && needsDecision) {
				setDraft((value) => ({
					...value,
					approvals: [...value.approvals.filter((entry) => entry.item !== current.key), { item: current.key, hash: current.item.hash }],
					rejects: value.rejects.filter((entry) => entry.item !== current.key),
				}));
				selectNext();
			} else if (event.key === 'r' && needsDecision) {
				setDraft((value) => ({
					...value,
					approvals: value.approvals.filter((entry) => entry.item !== current.key),
					rejects: [...value.rejects.filter((entry) => entry.item !== current.key), { item: current.key, hash: current.item.hash }],
				}));
				selectNext();
			}
		};
		window.addEventListener('keydown', handler);
		return () => window.removeEventListener('keydown', handler);
	}, [visible, selected, current, select]);

	const dirty = JSON.stringify(effectiveDraft) !== effectiveSavedDraft;
	const openCount = entries.filter(
		(entry) => reviewStates[entry.key]?.state === 'open' && entry.item.status !== 'unchanged' && entry.item.status !== 'error',
	).length;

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

	const prUrl = repository ? `https://github.com/${repository}/pull/${report.pr}` : null;
	const warnings = [
		report.baseline?.sha && report.baseline.fallback ? `Baseline fallback: ${report.baseline.fallback}` : null,
		report.baseline?.sha && report.baseline.imageMismatch ? 'The Playwright image differs from the one of the baseline.' : null,
		status && status.head !== report.head ? 'The status belongs to an older commit.' : null,
	].filter((warning): warning is string => warning !== null);

	return (
		<div className="layout">
			<header className="header">
				<div className="header-title">
					<KolHeading _level={1} _label={`Visual Review #${report.pr}`} />
					{prUrl && <KolLink _href={prUrl} _target="_blank" _label="Open the pull request" />}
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
				<KolAlert _type={status ? STATUS_ALERT_TYPE[status.state] : 'default'} _variant="msg">
					{status ? `${status.state}: ${status.description}` : 'Status not computed yet'}
				</KolAlert>
				{warnings.length > 0 && (
					<KolAlert _type="warning" _variant="msg">
						<ul className="header-warnings">
							{warnings.map((warning) => (
								<li key={warning}>{warning}</li>
							))}
						</ul>
					</KolAlert>
				)}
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
						<div className="toolbar">
							<KolInputRadio
								_label="View"
								_orientation="horizontal"
								_options={MODE_OPTIONS}
								_value={mode}
								_on={{ onInput: (_event, value) => setMode(value as Mode) }}
							/>
							<KolInputRange _label="Zoom (factor)" _min={0.25} _max={4} _step={0.25} _value={zoom} _on={rangeInputCallbacks(0.25, 4, setZoom)} />
						</div>
						<div className="viewer">
							<Viewer entry={current} base={base ?? '.'} mode={mode} zoom={zoom} />
						</div>
						<ReviewPanel
							entry={current}
							draft={effectiveDraft}
							digest={report.digest}
							status={status}
							onChange={setDraft}
							pageUrl={pageUrl}
							prUrl={prUrl}
							auth={{ login, saving, error: saveError, dirty, onSave: () => void save() }}
						/>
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

			<footer className="auth">
				{login ? (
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
				)}
			</footer>
		</div>
	);
}
