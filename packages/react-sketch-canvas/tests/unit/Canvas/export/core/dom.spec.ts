import { describe, expect, it } from "vitest";
import { getCanvasWithViewBox } from "../../../../../src/Canvas/export/core/dom";

describe("canvas export DOM helpers", () => {
	it("clones into an inert document so image hrefs are not refetched", () => {
		const wrapper = document.createElement("div");
		wrapper.innerHTML = `<svg id="sketch"><image href="https://example.com/bg.png"></image></svg>`;

		const { svgCanvas } = getCanvasWithViewBox(wrapper);
		const owner = svgCanvas.ownerDocument;

		expect(owner).not.toBe(document);
		expect(owner.defaultView).toBeNull();
		expect(svgCanvas.querySelector("image")?.ownerDocument).toBe(owner);
	});

	it("serializes masks and namespaced attributes like the live markup, without mutating it", () => {
		const wrapper = document.createElement("div");
		Object.defineProperties(wrapper, {
			offsetWidth: { value: 320 },
			offsetHeight: { value: 180 },
		});
		wrapper.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink"><defs><pattern id="a__background"><image xlink:href="data:image/png;base64,AAAA" preserveAspectRatio="none"></image></pattern><mask id="a__eraser-mask-0"><use href="#a__mask-background" xlink:href="#a__mask-background"></use></mask></defs><g mask="url(#a__eraser-mask-0)" style="pointer-events: none;"><path d="M 0 0 L 1 1"></path></g></svg>`;
		const live = wrapper.firstElementChild as SVGElement;
		const before = live.outerHTML;
		const expected = live.cloneNode(true) as SVGElement;
		expected.setAttribute("viewBox", "0 0 320 180");
		expected.setAttribute("width", "320");
		expected.setAttribute("height", "180");

		const { svgCanvas } = getCanvasWithViewBox(wrapper);

		expect(svgCanvas.outerHTML).toBe(expected.outerHTML);
		expect(live.outerHTML).toBe(before);
	});

	it("clones the svg and applies explicit width, height, and viewBox", () => {
		const wrapper = document.createElement("div");
		Object.defineProperties(wrapper, {
			offsetWidth: { value: 320 },
			offsetHeight: { value: 180 },
		});
		wrapper.innerHTML = `<svg id="sketch"></svg>`;

		const result = getCanvasWithViewBox(wrapper);

		expect(result.width).toBe(320);
		expect(result.height).toBe(180);
		expect(result.svgCanvas.getAttribute("viewBox")).toBe("0 0 320 180");
		expect(result.svgCanvas.getAttribute("width")).toBe("320");
		expect(result.svgCanvas.getAttribute("height")).toBe("180");
	});

	it("keeps live viewBox bounds that extend past the wrapper", () => {
		const wrapper = document.createElement("div");
		Object.defineProperties(wrapper, {
			offsetWidth: { value: 500 },
			offsetHeight: { value: 500 },
		});
		wrapper.innerHTML = `<svg id="sketch" viewBox="-12 0 614 500"></svg>`;

		const result = getCanvasWithViewBox(wrapper);

		expect(result.width).toBe(500);
		expect(result.height).toBe(500);
		expect(result.svgCanvas.getAttribute("viewBox")).toBe("-12 0 614 500");
		expect(wrapper.querySelector("svg")?.getAttribute("viewBox")).toBe(
			"-12 0 614 500",
		);
	});

	it("uses wrapper dimensions when the live viewBox fits inside them", () => {
		const wrapper = document.createElement("div");
		Object.defineProperties(wrapper, {
			offsetWidth: { value: 500 },
			offsetHeight: { value: 500 },
		});
		wrapper.innerHTML = `<svg id="sketch" viewBox="0 0 498 498"></svg>`;

		const result = getCanvasWithViewBox(wrapper);

		expect(result.svgCanvas.getAttribute("viewBox")).toBe("0 0 500 500");
	});
});
