// The package only ships types for its barrel, which pulls ~6,000 icon modules
// into the build. Type the per-icon entry points we import instead.
declare module "@tabler/icons-react/dist/esm/icons/*.mjs" {
	import type { Icon } from "@tabler/icons-react";

	const icon: Icon;
	export default icon;
}
