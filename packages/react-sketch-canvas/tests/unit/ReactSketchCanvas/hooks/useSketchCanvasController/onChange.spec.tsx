import { act, render } from "@testing-library/react";
import * as React from "react";
import { describe, expect, it, vi } from "vitest";
import type { CanvasPath } from "../../../../../src/types";
import { type ControllerSnapshot, Harness } from "./shared";

const stroke: CanvasPath = {
	drawMode: true,
	strokeColor: "red",
	strokeWidth: 4,
	paths: [{ x: 1, y: 1 }],
};

function setup({
	eraserMode,
	strict = false,
}: {
	eraserMode?: "mask" | "stroke";
	strict?: boolean;
} = {}) {
	const onChange = vi.fn();
	let controller: ControllerSnapshot | undefined;
	const onReady = (next: ControllerSnapshot) => {
		controller = next;
	};
	const element = (handler: (paths: CanvasPath[]) => void) => (
		<Harness onReady={onReady} onChange={handler} eraserMode={eraserMode} />
	);
	const view = render(element(onChange), { reactStrictMode: strict });
	const run = (action: (current: ControllerSnapshot) => void) =>
		act(() => {
			if (controller) action(controller);
		});
	const draw = (isEraser = false) => {
		run((c) => c.handlePointerDown({ x: 1, y: 1 }, isEraser));
		run((c) => c.handlePointerUp());
	};

	return {
		onChange,
		run,
		draw,
		rerender: (handler: (paths: CanvasPath[]) => void) =>
			view.rerender(element(handler)),
	};
}

describe.each([
	["default rendering", false],
	["StrictMode", true],
])("useSketchCanvasController onChange (%s)", (_, strict) => {
	it("does not fire on mount", () => {
		const { onChange } = setup({ strict });

		expect(onChange).not.toHaveBeenCalled();
	});

	it("fires for draw, erase, undo, redo, clear, and reset", () => {
		const { onChange, run, draw } = setup({ strict });
		const expectChange = (action: () => void, length: number) => {
			onChange.mockClear();
			action();
			expect(onChange).toHaveBeenCalledOnce();
			expect(onChange.mock.lastCall?.[0]).toHaveLength(length);
		};

		expectChange(() => draw(), 1);
		expectChange(() => draw(true), 2);
		expectChange(() => run((c) => c.undo()), 1);
		expectChange(() => run((c) => c.redo()), 2);
		expectChange(() => run((c) => c.clearCanvas()), 0);
		expectChange(() => run((c) => c.resetCanvas()), 0);
	});

	it("fires when a stroke eraser removes a stroke", () => {
		const { onChange, draw } = setup({ eraserMode: "stroke", strict });

		draw();
		onChange.mockClear();
		draw(true);

		expect(onChange).toHaveBeenCalledOnce();
		expect(onChange).toHaveBeenCalledWith([]);
	});

	it.each([
		["restored paths", [stroke]],
		["an empty list", []],
	])("fires once when loadPaths receives %s", (_, paths) => {
		const { onChange, run } = setup({ strict });

		run((c) => c.loadPaths(paths));

		expect(onChange).toHaveBeenCalledOnce();
		expect(onChange).toHaveBeenCalledWith(paths);
	});
});

describe("useSketchCanvasController onChange callback", () => {
	it("reports only restored paths when loading from a mount effect", () => {
		const onChange = vi.fn();

		function Restore() {
			const controllerRef = React.useRef<ControllerSnapshot>(null);
			const onReady = React.useCallback((next: ControllerSnapshot) => {
				controllerRef.current = next;
			}, []);

			// Parent effects run after child effects, so the controller is ready.
			React.useEffect(() => {
				controllerRef.current?.loadPaths([stroke]);
			}, []);

			return <Harness onReady={onReady} onChange={onChange} />;
		}

		render(<Restore />);

		expect(onChange.mock.calls).toEqual([[[stroke]]]);
	});

	it("does not fire when the callback changes, and uses the new one next", () => {
		const { onChange, draw, rerender } = setup();
		const nextOnChange = vi.fn();

		draw();
		onChange.mockClear();
		rerender(nextOnChange);

		expect(onChange).not.toHaveBeenCalled();
		expect(nextOnChange).not.toHaveBeenCalled();

		draw();

		expect(onChange).not.toHaveBeenCalled();
		expect(nextOnChange).toHaveBeenCalledOnce();
	});
});
