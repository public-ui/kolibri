import { useEffect, useRef, useState, type ReactNode, type RefObject } from 'react';

import { KolInputCheckbox, KolInputRadio, KolInputRange } from '@public-ui/react';

import { isChecked } from './checkbox';
import { needsDecision } from './decision';
import { REQUEST_NAME } from './embedded';
import { rangeInputCallbacks } from './range-input';
import type { Entry } from './types';

export type Mode = 'side-by-side' | 'slider' | 'onion' | 'diff' | 'blink';
export const MODES: { id: Mode; label: string }[] = [
	{ id: 'side-by-side', label: 'Side by side' },
	{ id: 'slider', label: 'Slider' },
	{ id: 'onion', label: 'Onion skin' },
	{ id: 'diff', label: 'Diff' },
	{ id: 'blink', label: 'Blink' },
];
const MODE_OPTIONS = MODES.map((candidate) => ({ label: candidate.label, value: candidate.id }));

/** Gap between baseline and actual side by side, in CSS pixels. */
const COLUMN_GAP = 16;

interface Size {
	width: number;
	height: number;
}

interface Props {
	entry: Entry;
	base: string;
	mode: Mode;
	/** Factor on the size the snapshot is shown at without zoom: its natural size, or the fitted one when `fit` is set. */
	zoom: number;
	/** Shrinks a snapshot wider than the view to its width; a narrower one keeps its natural size. */
	fit: boolean;
	onModeChange: (mode: Mode) => void;
	onZoomChange: (zoom: number) => void;
	onFitChange: (fit: boolean) => void;
}

/** The natural pixel sizes of the images. The screenshots are taken with `scale: 'css'`, so one image pixel is one CSS pixel. */
function useNaturalSizes(sources: string[]): Record<string, Size> {
	const [sizes, setSizes] = useState<Record<string, Size>>({});
	const key = sources.join('\n');
	useEffect(() => {
		const images = key
			.split('\n')
			.filter(Boolean)
			.map((src) => {
				const image = new Image();
				image.onload = () =>
					setSizes((previous) => (previous[src] ? previous : { ...previous, [src]: { width: image.naturalWidth, height: image.naturalHeight } }));
				image.src = src;
				return image;
			});
		return () => {
			for (const image of images) image.onload = null;
		};
	}, [key]);
	return sizes;
}

function useContentWidth(ref: RefObject<HTMLElement | null>): number {
	const [width, setWidth] = useState(0);
	useEffect(() => {
		const element = ref.current;
		if (!element) return undefined;
		const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
		observer.observe(element);
		return () => observer.disconnect();
	}, [ref]);
	return width;
}

function Snapshot({ src, alt, size, scale }: { src: string; alt: string; size: Size | undefined; scale: number }) {
	return (
		<img
			src={src}
			alt={alt}
			style={size ? { width: size.width * scale } : { maxWidth: '100%' }}
			className={scale > 1 ? 'pixelated' : undefined}
			draggable={false}
		/>
	);
}

function caption(label: string, size: Size | undefined): string {
	return size ? `${label} (${size.width} × ${size.height} px)` : label;
}

export function Viewer({ entry, base, mode, zoom, fit, onModeChange, onZoomChange, onFitChange }: Props) {
	const { item } = entry;
	const expected = item.expected ? `${base}/${item.expected}` : null;
	const actual = item.actual ? `${base}/${item.actual}` : null;
	const diff = item.diff ? `${base}/${item.diff}` : null;
	const [position, setPosition] = useState(50);
	const [opacity, setOpacity] = useState(50);
	const [blink, setBlink] = useState(false);
	const frame = useRef<HTMLDivElement>(null);
	const width = useContentWidth(frame);
	const comparable = needsDecision(entry);
	const sizes = useNaturalSizes(comparable ? [expected, actual, diff].filter((src): src is string => src !== null) : []);

	useEffect(() => {
		if (mode !== 'blink') return undefined;
		const timer = window.setInterval(() => setBlink((value) => !value), 600);
		return () => window.clearInterval(timer);
	}, [mode]);

	/* Every snapshot starts at its top left corner, also when the previous one was scrolled while zoomed in. */
	useEffect(() => {
		frame.current?.scrollTo(0, 0);
	}, [entry.key]);

	const both = expected !== null && actual !== null;
	const shown = !both ? [expected ?? actual] : mode === 'diff' ? [diff] : [expected, actual];
	const widest = Math.max(0, ...shown.map((src) => (src ? (sizes[src]?.width ?? 0) : 0)));
	/*
	 * Side by side, one image gets half the view, rounded down to whole pixels so that two fitted
	 * images never exceed the row; zoomed in further, the actual one wraps below the baseline.
	 */
	const room = both && mode === 'side-by-side' ? Math.floor((width - COLUMN_GAP) / 2) : width;
	const scale = (fit && widest > 0 && room > 0 ? Math.min(1, room / widest) : 1) * zoom;
	const image = (src: string, label: string) => <Snapshot src={src} alt={`${item.name} – ${label}`} size={sizes[src]} scale={scale} />;

	let content: ReactNode;
	if (item.status === 'unchanged') {
		content = <p className="viewer-note">This snapshot is identical to the baseline – nothing to review.</p>;
	} else if (item.status === 'error') {
		content = (
			<p className="viewer-note">
				The route of this snapshot failed before it could be captured: <code>{item.message}</code>
			</p>
		);
	} else if (!both) {
		const only = expected ?? actual;
		content =
			only === null ? (
				<p className="viewer-note">The report holds no image of this snapshot.</p>
			) : (
				<figure>
					<figcaption>{caption(expected ? `Baseline (removed in this ${REQUEST_NAME})` : 'New snapshot (no baseline yet)', sizes[only])}</figcaption>
					{image(only, expected ? 'baseline' : 'actual')}
				</figure>
			);
	} else if (mode === 'side-by-side') {
		content = (
			<div className="viewer-columns" style={{ gap: COLUMN_GAP }}>
				<figure>
					<figcaption>{caption('Baseline', sizes[expected])}</figcaption>
					{image(expected, 'baseline')}
				</figure>
				<figure>
					<figcaption>{caption('Actual', sizes[actual])}</figcaption>
					{image(actual, 'actual')}
				</figure>
			</div>
		);
	} else if (mode === 'diff') {
		content = (
			<figure>
				<figcaption>{caption('Diff (differing pixels highlighted)', diff ? sizes[diff] : undefined)}</figcaption>
				{diff ? image(diff, 'diff') : <p className="viewer-note">Playwright attached no diff image for this item.</p>}
			</figure>
		);
	} else if (mode === 'blink') {
		content = (
			<figure>
				<figcaption>{caption(blink ? 'Actual' : 'Baseline', sizes[blink ? actual : expected])}</figcaption>
				{image(blink ? actual : expected, blink ? 'actual' : 'baseline')}
			</figure>
		);
	} else if (mode === 'onion') {
		content = (
			<figure>
				<figcaption>
					<KolInputRange _label="Actual opacity (%)" _min={0} _max={100} _value={opacity} _on={rangeInputCallbacks(0, 100, setOpacity)} />
				</figcaption>
				<div className="viewer-stack">
					{image(expected, 'baseline')}
					<div className="viewer-overlay" style={{ opacity: opacity / 100 }}>
						{image(actual, 'actual')}
					</div>
				</div>
			</figure>
		);
	} else {
		content = (
			<figure>
				<figcaption>
					<KolInputRange _label="Reveal actual (%)" _min={0} _max={100} _value={position} _on={rangeInputCallbacks(0, 100, setPosition)} />
				</figcaption>
				<div className="viewer-stack">
					{image(expected, 'baseline')}
					<div className="viewer-overlay" style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}>
						{image(actual, 'actual')}
					</div>
					<div className="viewer-slider-line" style={{ left: `${position}%` }} aria-hidden="true" />
				</div>
			</figure>
		);
	}

	return (
		<>
			{comparable && (
				<div className="toolbar">
					{both && (
						<KolInputRadio
							_label="View"
							_orientation="horizontal"
							_options={MODE_OPTIONS}
							_value={mode}
							_on={{ onInput: (_event, value) => onModeChange(value as Mode) }}
						/>
					)}
					<div className="toolbar-zoom">
						<KolInputRange _label="Zoom (factor)" _min={0.25} _max={8} _step={0.25} _value={zoom} _on={rangeInputCallbacks(0.25, 8, onZoomChange)} />
						<KolInputCheckbox _label="Shrink to fit" _checked={fit} _on={{ onInput: (_event, value) => onFitChange(isChecked(value)) }} />
						{widest > 0 && <span className="toolbar-scale">Shown at {Math.round(scale * 100)} %</span>}
					</div>
				</div>
			)}
			<div className="viewer" ref={frame}>
				{content}
			</div>
		</>
	);
}
