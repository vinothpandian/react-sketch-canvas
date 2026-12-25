import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { loadImage } from "../../../../../src/Canvas/export/core/imageLoader";
import { exportImageFromSvg } from "../../../../../src/Canvas/export/raster/image";

vi.mock("../../../../../src/Canvas/export/core/imageLoader", () => ({
	loadImage: vi.fn(),
}));

const backgroundUrl = "https://example.com/background.png";

type PendingImage = {
	url: string;
	image: HTMLImageElement;
	resolve: () => void;
	reject: (error: Error) => void;
};

let pending: PendingImage[] = [];
const drawImage = vi.fn();

function findLoad(isBackground: boolean): PendingImage {
	const found = pending.find(
		(load) => (load.url === backgroundUrl) === isBackground,
	);

	if (!found) {
		throw new Error("Image load has not started");
	}

	return found;
}

const background = () => findLoad(true);
const stroke = () => findLoad(false);

const exportImage = (backgroundImage = backgroundUrl) =>
	exportImageFromSvg({
		id: "canvas",
		svgCanvas: document.createElementNS("http://www.w3.org/2000/svg", "svg"),
		svgWidth: 100,
		svgHeight: 100,
		imageType: "png",
		canvasColor: "white",
		backgroundImage,
		exportWithBackgroundImage: true,
	});

describe("exportImageFromSvg image loading", () => {
	beforeEach(() => {
		pending = [];
		vi.mocked(loadImage).mockImplementation(
			(url) =>
				new Promise((resolve, reject) => {
					const image = new Image();
					pending.push({ url, image, resolve: () => resolve(image), reject });
				}),
		);
		vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue({
			drawImage,
			fillRect: vi.fn(),
			scale: vi.fn(),
		} as unknown as CanvasRenderingContext2D);
		vi.spyOn(HTMLCanvasElement.prototype, "toDataURL").mockReturnValue(
			"data:image/png;base64,result",
		);
	});

	afterEach(() => {
		vi.restoreAllMocks();
		vi.clearAllMocks();
	});

	it("loads both images concurrently and draws the background first", async () => {
		const result = exportImage();

		expect(pending).toHaveLength(2);

		stroke().resolve();
		background().resolve();

		await expect(result).resolves.toBe("data:image/png;base64,result");
		expect(drawImage.mock.calls.map(([image]) => image)).toEqual([
			background().image,
			stroke().image,
		]);
	});

	it("reports the stroke error even when the background fails first", async () => {
		const result = exportImage();
		const strokeError = new Error("stroke failed");

		background().reject(new Error("background failed"));
		await new Promise((resolve) => setTimeout(resolve, 0));
		stroke().reject(strokeError);

		await expect(result).rejects.toBe(strokeError);
	});

	it("reports the background error when only the background fails", async () => {
		const result = exportImage();
		const cause = new Error("background failed");

		background().reject(cause);
		await new Promise((resolve) => setTimeout(resolve, 0));
		stroke().resolve();

		await expect(result).rejects.toMatchObject({
			message: expect.stringContaining("background image failed to load"),
			cause,
		});
	});

	it("loads only the stroke image without a background", async () => {
		const result = exportImage("");

		expect(pending).toHaveLength(1);
		stroke().resolve();

		await expect(result).resolves.toBe("data:image/png;base64,result");
	});
});
