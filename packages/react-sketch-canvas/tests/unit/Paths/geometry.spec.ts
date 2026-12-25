import { describe, expect, it } from "vitest";
import {
	bezierCommand,
	doesEraserStrokeHitStroke,
	line,
} from "../../../src/Paths/geometry";
import type { CanvasPath } from "../../../src/types";

function path(paths: CanvasPath["paths"], strokeWidth = 4): CanvasPath {
	return {
		paths,
		strokeWidth,
		strokeColor: "red",
		drawMode: true,
	};
}

describe("Paths geometry", () => {
	it("measures the length and angle between two points", () => {
		const segment = line({ x: 0, y: 0 }, { x: 3, y: 4 });

		expect(segment.length).toBe(5);
		expect(segment.angle).toBeCloseTo(Math.atan2(4, 3));
	});

	it("builds a smooth cubic bezier command from neighboring points", () => {
		const command = bezierCommand({ x: 10, y: 0 }, 1, [
			{ x: 0, y: 0 },
			{ x: 10, y: 0 },
			{ x: 20, y: 10 },
		]);

		expect(command.startsWith("C ")).toBe(true);
		expect(command.endsWith(" 10, 0")).toBe(true);
		expect(command).toMatch(/^C [^ ]+ [^ ]+ 10, 0$/);
	});

	it("detects crossing eraser and drawing segments", () => {
		const eraser = path(
			[
				{ x: 5, y: -10 },
				{ x: 5, y: 10 },
			],
			8,
		);
		const stroke = path([
			{ x: 0, y: 0 },
			{ x: 10, y: 0 },
		]);

		expect(doesEraserStrokeHitStroke({ eraser, stroke })).toBe(true);
	});

	it("does not hit a drawing segment outside the eraser radius", () => {
		const eraser = path(
			[
				{ x: 0, y: 0 },
				{ x: 10, y: 0 },
			],
			8,
		);
		const stroke = path(
			[
				{ x: 0, y: 9 },
				{ x: 10, y: 9 },
			],
			4,
		);

		expect(doesEraserStrokeHitStroke({ eraser, stroke })).toBe(false);
	});

	it("detects single-point drawing strokes inside the swept eraser stroke", () => {
		const eraser = path(
			[
				{ x: 0, y: 0 },
				{ x: 10, y: 0 },
			],
			8,
		);
		const stroke = path([{ x: 5, y: 5 }], 4);

		expect(doesEraserStrokeHitStroke({ eraser, stroke })).toBe(true);
	});

	it("includes half of the target stroke width in the hit threshold", () => {
		const eraser = path(
			[
				{ x: 0, y: 0 },
				{ x: 10, y: 0 },
			],
			8,
		);
		const stroke = path(
			[
				{ x: 0, y: 6 },
				{ x: 10, y: 6 },
			],
			4,
		);

		expect(doesEraserStrokeHitStroke({ eraser, stroke })).toBe(true);
	});

	// 1 - 0.7 rounds above 0.3, so pruning at exactly the threshold would drop it.
	it("hits a stroke exactly at the threshold despite float rounding", () => {
		const eraser = path([{ x: 1, y: 0 }], 1);
		const stroke = path([{ x: 0.3, y: 0 }], 0.4);

		expect(doesEraserStrokeHitStroke({ eraser, stroke })).toBe(true);
	});

	it.each([
		{ y: 6, hit: true },
		{ y: 6.001, hit: false },
	])("treats a dot at distance $y with threshold 6", ({ y, hit }) => {
		const eraser = path([{ x: 0, y: 0 }], 8);
		const stroke = path([{ x: 0, y }], 4);

		expect(doesEraserStrokeHitStroke({ eraser, stroke })).toBe(hit);
	});

	it("handles zero-length segments in both strokes", () => {
		const point = { x: 3, y: 3 };
		const eraser = path([point, point]);
		const stroke = path([point, point]);

		expect(doesEraserStrokeHitStroke({ eraser, stroke })).toBe(true);
	});

	it("misses a stroke enclosed by the eraser bounds but never touched", () => {
		const eraser = path([
			{ x: 0, y: 0 },
			{ x: 0, y: 100 },
			{ x: 100, y: 100 },
		]);
		const stroke = path([
			{ x: 50, y: 10 },
			{ x: 90, y: 50 },
		]);

		expect(doesEraserStrokeHitStroke({ eraser, stroke })).toBe(false);
	});

	it("hits when only the last segments of both strokes meet", () => {
		const eraser = path([
			{ x: 0, y: 0 },
			{ x: 0, y: 100 },
			{ x: 100, y: 100 },
		]);
		const stroke = path([
			{ x: 50, y: 10 },
			{ x: 80, y: 50 },
			{ x: 80, y: 100 },
		]);

		expect(doesEraserStrokeHitStroke({ eraser, stroke })).toBe(true);
	});
});
