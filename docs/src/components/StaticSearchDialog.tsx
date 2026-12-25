import { useDocsSearch } from "fumadocs-core/search/client";
import {
	SearchDialog,
	SearchDialogClose,
	SearchDialogContent,
	SearchDialogFooter,
	SearchDialogHeader,
	SearchDialogIcon,
	SearchDialogInput,
	SearchDialogList,
	SearchDialogOverlay,
} from "fumadocs-ui/components/dialog/search";
import type { SharedProps } from "fumadocs-ui/contexts/search";
import { type RefObject, useLayoutEffect } from "react";
import { withDocsBasePath } from "~/lib/site-paths";

// fumadocs' default dialog, plus a way to carry over text typed while it loaded.
export default function StaticSearchDialog({
	initialSearch,
	...props
}: SharedProps & {
	initialSearch: RefObject<string>;
}) {
	const { search, setSearch, query } = useDocsSearch({
		type: "static",
		from: withDocsBasePath("/api/search"),
	});

	useLayoutEffect(() => {
		setSearch(initialSearch.current);
	}, [initialSearch, setSearch]);

	return (
		<SearchDialog
			search={search}
			onSearchChange={setSearch}
			isLoading={query.isLoading}
			{...props}
		>
			<SearchDialogOverlay />
			<SearchDialogContent>
				<SearchDialogHeader>
					<SearchDialogIcon />
					{/* Focus on mount, so Radix does not select the carried-over text. */}
					<SearchDialogInput autoFocus />
					<SearchDialogClose />
				</SearchDialogHeader>
				<SearchDialogList items={query.data !== "empty" ? query.data : null} />
				<SearchDialogFooter />
			</SearchDialogContent>
		</SearchDialog>
	);
}
