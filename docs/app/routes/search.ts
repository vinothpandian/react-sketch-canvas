import { createFromSource } from "fumadocs-core/search/server";
import { source } from "~/lib/source";

const server = createFromSource(source, {
	language: "english",
	// The static search client never sorts by field, so skip Orama's sort tables.
	sort: { enabled: false },
});

export async function loader() {
	return server.staticGET();
}
