import { afterEach, describe, expect, it, vi } from "vitest";
import { encodeSvgDataUrl } from "../../src/Canvas/export/core/encoding";

const CHUNK = 0x8000;
const PREFIX = "data:image/svg+xml;base64,";

// Stubbing the serializer gives exact control over the UTF-8 byte offsets.
function encode(serialized: string): string {
	vi.stubGlobal(
		"XMLSerializer",
		class {
			serializeToString() {
				return serialized;
			}
		},
	);
	return encodeSvgDataUrl({} as SVGElement);
}

const expected = (value: string) =>
	PREFIX + Buffer.from(value, "utf8").toString("base64");

describe("encodeSvgDataUrl", () => {
	afterEach(() => {
		vi.unstubAllGlobals();
	});

	it.each([
		["empty", ""],
		["ASCII", '<svg><path d="M 0 0 L 1 1"/></svg>'],
		["unicode", "<svg><text>é ß € 漢字 😀 👩‍👩‍👧</text></svg>"],
		["one byte under a chunk", "a".repeat(CHUNK - 1)],
		["exactly one chunk", "a".repeat(CHUNK)],
		["one byte over a chunk", "a".repeat(CHUNK + 1)],
		["multi-MB", "<path/>é漢😀".repeat(200_000)],
	])("matches a reference base64 encoding: %s", (_name, value) => {
		expect(encode(value)).toBe(expected(value));
	});

	it.each([
		1, 2, 3,
	])("keeps a 4-byte character intact when %i of its bytes end a chunk", (bytesBefore) => {
		const value = `${"a".repeat(CHUNK - bytesBefore)}😀tail`;

		expect(encode(value)).toBe(expected(value));
	});
});
