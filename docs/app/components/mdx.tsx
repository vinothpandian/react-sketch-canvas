import IconBook2 from "@tabler/icons-react/dist/esm/icons/IconBook2.mjs";
import IconCode from "@tabler/icons-react/dist/esm/icons/IconCode.mjs";
import IconDeviceDesktop from "@tabler/icons-react/dist/esm/icons/IconDeviceDesktop.mjs";
import IconDownload from "@tabler/icons-react/dist/esm/icons/IconDownload.mjs";
import IconEraser from "@tabler/icons-react/dist/esm/icons/IconEraser.mjs";
import IconGauge from "@tabler/icons-react/dist/esm/icons/IconGauge.mjs";
import IconHistory from "@tabler/icons-react/dist/esm/icons/IconHistory.mjs";
import IconLayoutGrid from "@tabler/icons-react/dist/esm/icons/IconLayoutGrid.mjs";
import IconLayoutRows from "@tabler/icons-react/dist/esm/icons/IconLayoutRows.mjs";
import IconPencil from "@tabler/icons-react/dist/esm/icons/IconPencil.mjs";
import IconPhoto from "@tabler/icons-react/dist/esm/icons/IconPhoto.mjs";
import IconPlayerPlay from "@tabler/icons-react/dist/esm/icons/IconPlayerPlay.mjs";
import IconPointer from "@tabler/icons-react/dist/esm/icons/IconPointer.mjs";
import IconResize from "@tabler/icons-react/dist/esm/icons/IconResize.mjs";
import IconRotate from "@tabler/icons-react/dist/esm/icons/IconRotate.mjs";
import IconSignature from "@tabler/icons-react/dist/esm/icons/IconSignature.mjs";
import IconSunMoon from "@tabler/icons-react/dist/esm/icons/IconSunMoon.mjs";
import * as Twoslash from "fumadocs-twoslash/ui";
import { Cards, Card as FumadocsCard } from "fumadocs-ui/components/card";
import { Tab, Tabs } from "fumadocs-ui/components/tabs";
import defaultMdxComponents from "fumadocs-ui/mdx";
import type { MDXComponents } from "mdx/types";
import type { ComponentProps, ReactNode } from "react";

const icons = {
	api: IconCode,
	background: IconPhoto,
	book: IconBook2,
	desktop: IconDeviceDesktop,
	download: IconDownload,
	erase: IconEraser,
	gauge: IconGauge,
	history: IconHistory,
	input: IconPointer,
	"layout-grid": IconLayoutGrid,
	pencil: IconPencil,
	resize: IconResize,
	rows: IconLayoutRows,
	play: IconPlayerPlay,
	reset: IconRotate,
	signature: IconSignature,
	"sun-moon": IconSunMoon,
};

type CardProps = ComponentProps<typeof FumadocsCard> & {
	icon?: keyof typeof icons | ReactNode;
};

function Card({ icon, ...props }: CardProps) {
	const Icon =
		typeof icon === "string" ? icons[icon as keyof typeof icons] : undefined;

	return (
		<FumadocsCard
			icon={Icon ? <Icon aria-hidden="true" size={18} /> : icon}
			{...props}
		/>
	);
}

export function getMDXComponents(components?: MDXComponents) {
	return {
		...defaultMdxComponents,
		Card,
		CardGrid: Cards,
		Tab,
		TabItem: Tab,
		Tabs,
		...Twoslash,
		...components,
	} satisfies MDXComponents;
}

export const useMDXComponents = getMDXComponents;

declare global {
	type MDXProvidedComponents = ReturnType<typeof getMDXComponents>;
}
