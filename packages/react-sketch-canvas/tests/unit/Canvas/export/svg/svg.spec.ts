import { describe, expect, it } from "vitest";
import { prepareSvgForExport } from "../../../../../src/Canvas/export/svg/svg";

describe("canvas SVG export helpers", () => {
	it("keeps the background image pattern when exporting with background image", () => {
		const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
		svg.innerHTML = `
			<defs><pattern id="canvas__background"></pattern></defs>
			<rect id="canvas__canvas-background" fill="url(#canvas__background)"></rect>
		`;

		const exported = prepareSvgForExport(svg, {
			id: "canvas",
			canvasColor: "white",
			exportWithBackgroundImage: true,
		});

		expect(exported.outerHTML).toContain("__background");
	});

	it("removes the background image pattern and restores canvas color when exporting without background image", () => {
		const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
		svg.innerHTML = `
			<defs><pattern id="canvas__background"></pattern></defs>
			<rect id="canvas__canvas-background" fill="url(#canvas__background)"></rect>
		`;

		const exported = prepareSvgForExport(svg, {
			id: "canvas",
			canvasColor: "pink",
			exportWithBackgroundImage: false,
		});

		expect(exported.outerHTML).not.toContain('id="canvas__background"');
		expect(exported.outerHTML).toContain('fill="pink"');
	});

	it("removes internally isolated background ids when exporting without background image", () => {
		const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
		svg.innerHTML = `
			<defs><pattern id="canvas__r0__background"></pattern></defs>
			<rect id="canvas__r0__canvas-background" fill="url(#canvas__r0__background)"></rect>
		`;

		const exported = prepareSvgForExport(svg, {
			id: "canvas",
			canvasColor: "pink",
			exportWithBackgroundImage: false,
		});

		expect(exported.outerHTML).not.toContain('id="canvas__r0__background"');
		expect(exported.outerHTML).not.toContain("url(#canvas__r0__background)");
		expect(exported.outerHTML).toContain('fill="pink"');
	});

	it("rewrites internal ids and references so exported SVG markup does not collide with the live canvas", () => {
		const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
		svg.innerHTML = `
			<defs>
				<pattern id="canvas__background"></pattern>
				<mask id="canvas__eraser-mask-0">
					<use href="#canvas__mask-background" xlink:href="#canvas__mask-background"></use>
				</mask>
			</defs>
			<rect id="canvas__mask-background" fill="white"></rect>
			<g id="canvas__stroke-group-0" mask="url(#canvas__eraser-mask-0)"></g>
		`;

		const exported = prepareSvgForExport(svg, {
			id: "canvas",
			canvasColor: "white",
			exportWithBackgroundImage: true,
		});
		const output = exported.outerHTML;

		expect(output).not.toContain('id="canvas__eraser-mask-0"');
		expect(output).not.toContain('href="#canvas__mask-background"');
		expect(output).not.toContain('mask="url(#canvas__eraser-mask-0)"');
		expect(output).toMatch(/mask="url\(#canvas__export-[^"]+\)"/);
		expect(output).toMatch(/href="#canvas__export-[^"]+"/);
	});

	const exportMarkup = (markup: string, id = "canvas") => {
		const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
		svg.innerHTML = markup;

		return prepareSvgForExport(svg, {
			id,
			canvasColor: "white",
			exportWithBackgroundImage: true,
		});
	};

	const exportPrefixOf = (svg: SVGElement) =>
		svg.querySelector("[id]")?.id.split("__mask-1")[0];

	it("rewrites each reference to its own id when one id is a prefix of another", () => {
		const exported = exportMarkup(`
			<mask id="canvas__mask-1"></mask>
			<mask id="canvas__mask-10"></mask>
			<g mask="url(#canvas__mask-10)"></g>
			<g mask="url(#canvas__mask-1)"></g>
			<use href="#canvas__mask-10" xlink:href="#canvas__mask-1"></use>
		`);
		const prefix = exportPrefixOf(exported);
		const [first, second] = exported.querySelectorAll("g");
		const use = exported.querySelector("use");

		expect(first.getAttribute("mask")).toBe(`url(#${prefix}__mask-10)`);
		expect(second.getAttribute("mask")).toBe(`url(#${prefix}__mask-1)`);
		expect(use?.getAttribute("href")).toBe(`#${prefix}__mask-10`);
		expect(use?.getAttribute("xlink:href")).toBe(`#${prefix}__mask-1`);
	});

	it("rewrites references to ids containing parentheses", () => {
		const exported = exportMarkup(
			`<mask id="a(1) b__mask-1"></mask><g mask="url(#a(1) b__mask-1)"></g>`,
			"a(1) b",
		);

		expect(exported.querySelector("g")?.getAttribute("mask")).toBe(
			`url(#${exportPrefixOf(exported)}__mask-1)`,
		);
	});

	it("rewrites references embedded in a longer value", () => {
		const exported = exportMarkup(`
			<mask id="canvas__mask-1"></mask>
			<g fill="url(#canvas__mask-1) red"></g>
		`);

		expect(exported.querySelector("g")?.getAttribute("fill")).toBe(
			`url(#${exportPrefixOf(exported)}__mask-1) red`,
		);
	});

	it("leaves references that do not point at this canvas untouched", () => {
		const exported = exportMarkup(`
			<mask id="canvas__mask-1"></mask>
			<g mask="url(#other__mask-1)" fill="#ff0000"></g>
			<g mask="url(#canvas__mask-2)" fill="url(#gradient)"></g>
			<image href="https://example.com/a.png#canvas__mask-1"></image>
			<use href="#other__mask-1"></use>
		`);
		const [first, second] = exported.querySelectorAll("g");

		expect(first.getAttribute("mask")).toBe("url(#other__mask-1)");
		expect(first.getAttribute("fill")).toBe("#ff0000");
		expect(second.getAttribute("mask")).toBe("url(#canvas__mask-2)");
		expect(second.getAttribute("fill")).toBe("url(#gradient)");
		expect(exported.querySelector("image")?.getAttribute("href")).toBe(
			"https://example.com/a.png#canvas__mask-1",
		);
		expect(exported.querySelector("use")?.getAttribute("href")).toBe(
			"#other__mask-1",
		);
	});
});
