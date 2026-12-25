const CHUNK_SIZE = 0x8000;

/**
 * Encode an SVG element as an image data URL that can be loaded into `<canvas>`.
 */
export function encodeSvgDataUrl(svgCanvas: SVGElement): string {
	const serializedSvg = new XMLSerializer().serializeToString(svgCanvas);
	const utf8Bytes = new TextEncoder().encode(serializedSvg);
	let binary = "";
	// Appending one byte at a time is slow for multi-MB SVGs; chunks stay well
	// under the engine's limit on function arguments. `apply` reads the typed
	// array directly; spreading it is slower than the per-byte loop in Firefox.
	for (let i = 0; i < utf8Bytes.length; i += CHUNK_SIZE) {
		binary += String.fromCharCode.apply(
			null,
			utf8Bytes.subarray(i, i + CHUNK_SIZE) as unknown as number[],
		);
	}
	const encodedSvg = btoa(binary);

	return `data:image/svg+xml;base64,${encodedSvg}`;
}
