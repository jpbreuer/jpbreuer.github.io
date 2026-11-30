const partCount = 14;
const wasmLength = 6433954;
let wasmDownload;

export function loadWasmBinary() {
	wasmDownload ??= loadParts();
	return wasmDownload;
}

async function loadParts() {
	if (typeof DecompressionStream !== "function") {
		throw new Error("This browser cannot unpack NetHack. Update your browser and try again.");
	}
	const chunks = await Promise.all(Array.from({ length: partCount }, async (_, index) => {
		const part = String(index).padStart(2, "0");
		const response = await fetch(new URL(`nethack-1e3741f7-${part}.bin`, import.meta.url));
		if (!response.ok) {
			throw new Error("Could not download NetHack. Reload the page to try again.");
		}
		return response.arrayBuffer();
	}));
	const gzip = new Blob(chunks).stream().pipeThrough(new DecompressionStream("gzip"));
	const binary = await new Response(gzip).arrayBuffer();
	if (binary.byteLength !== wasmLength) {
		throw new Error("The NetHack download is incomplete. Reload the page to try again.");
	}
	return binary;
}
