import type { SharedProps } from "fumadocs-ui/contexts/search";
import { lazy, Suspense, useRef } from "react";

// Search code (about 120KB gzip) is only downloaded once search is first opened.
const StaticSearchDialog = lazy(() => import("./StaticSearchDialog"));

export default function LazySearchDialog(props: SharedProps) {
	const typed = useRef("");

	// Stands in while the dialog loads, so that early keystrokes are not lost.
	const placeholder = props.open && (
		// biome-ignore lint/a11y/useKeyWithClickEvents: Escape is handled on the input
		// biome-ignore lint/a11y/noStaticElementInteractions: backdrop, as in the dialog
		<div
			className="fixed inset-0 z-50 bg-fd-overlay backdrop-blur-xs"
			onClick={(e) => {
				if (e.target === e.currentTarget) props.onOpenChange(false);
			}}
		>
			<div className="mx-auto mt-4 w-[calc(100%-1rem)] max-w-screen-sm rounded-xl border bg-fd-popover p-3 shadow-2xl md:mt-[calc(50vh-250px)]">
				<input
					// biome-ignore lint/a11y/noAutofocus: the user just asked to search
					autoFocus
					aria-label="Search"
					placeholder="Search"
					className="w-full bg-transparent text-lg text-fd-popover-foreground focus-visible:outline-none"
					defaultValue={typed.current}
					onChange={(e) => {
						typed.current = e.target.value;
					}}
					onKeyDown={(e) => {
						if (e.key === "Escape") props.onOpenChange(false);
					}}
				/>
			</div>
		</div>
	);

	return (
		<Suspense fallback={placeholder}>
			<StaticSearchDialog {...props} initialSearch={typed} />
		</Suspense>
	);
}
