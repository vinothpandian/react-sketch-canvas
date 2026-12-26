import { CodeBlock, Pre } from "fumadocs-ui/components/codeblock";
import { DynamicCodeBlock } from "fumadocs-ui/components/dynamic-codeblock";
import { Tab, Tabs, TabsList, TabsTrigger } from "fumadocs-ui/components/tabs";
import {
	Fragment,
	type PropsWithChildren,
	useEffect,
	useRef,
	useState,
} from "react";

interface ExampleBlockProps {
	source: string;
	fileName?: string;
}

interface SourceProps {
	code: string;
	title: string;
	highlight: boolean;
	onShow: () => void;
}

// Highlighting is costly and the Source tab starts hidden, so prerender plain
// code in the same frame and highlight only once someone heads for the tab.
function Source({ code, title, highlight, onShow }: SourceProps) {
	const ref = useRef<HTMLElement>(null);

	// Covers any way of showing the tab that skips the trigger's handlers.
	useEffect(() => {
		if (highlight || !ref.current) return;
		const observer = new IntersectionObserver(([entry]) => {
			if (entry?.isIntersecting) onShow();
		});
		observer.observe(ref.current);
		return () => observer.disconnect();
	}, [highlight, onShow]);

	// The newlines keep the copy button correct before highlighting.
	const plain = (
		<CodeBlock ref={ref} title={title} className="my-0">
			<Pre>
				<code>
					{code.split("\n").map((line, index) => (
						// biome-ignore lint/suspicious/noArrayIndexKey: lines never reorder
						<Fragment key={index}>
							{index > 0 && "\n"}
							<span className="line">{line}</span>
						</Fragment>
					))}
				</code>
			</Pre>
		</CodeBlock>
	);

	if (!highlight) return plain;

	// A variable, not an inline literal: `defaultValue` reaches the underlying
	// hook and is shown while it loads, but the prop type does not declare it.
	const options = {
		themes: {
			light: "github-light",
			dark: "github-dark",
		},
		defaultValue: plain,
	} as const;

	return (
		<DynamicCodeBlock
			code={code}
			codeblock={{ title }}
			lang="tsx"
			options={options}
		/>
	);
}

export default function ExampleBlock({
	children,
	fileName = "App.tsx",
	source,
}: PropsWithChildren<ExampleBlockProps>) {
	const [highlight, setHighlight] = useState(false);
	const [show] = useState(() => () => setHighlight(true));

	return (
		<figure className="not-prose overflow-hidden">
			<Tabs defaultValue="preview">
				<TabsList>
					<TabsTrigger value="preview">Preview</TabsTrigger>
					<TabsTrigger
						value="source"
						onPointerEnter={show}
						onFocus={show}
						onClick={show}
					>
						Source
					</TabsTrigger>
				</TabsList>
				<Tab value="Preview">
					<div className="example-preview p-4">{children}</div>
				</Tab>
				<Tab value="Source">
					<Source
						code={source.trimEnd()}
						title={fileName}
						highlight={highlight}
						onShow={show}
					/>
				</Tab>
			</Tabs>
		</figure>
	);
}
