const canvas = document.querySelector('#map-canvas');
const context = canvas.getContext('2d');
const undo = document.querySelector('#map-undo');
const clear = document.querySelector('#map-clear');
const status = document.querySelector('#map-status');
const storageKey = 'jpbreuer.games.zork1.map';
const savedMessage = 'Your map is saved in this browser.';

if (context) {
	initMap();
} else {
	status.textContent = 'Drawing is unavailable in this browser.';
}

function initMap() {
	let strokes = [];
	let activeStroke = null;
	const clearedMaps = [];
	const ink = getComputedStyle(canvas).color;
	context.lineWidth = 4;
	context.lineCap = 'round';
	context.lineJoin = 'round';
	context.fillStyle = ink;
	context.strokeStyle = ink;

	function announce(message) {
		if (status.textContent !== message) {
			status.textContent = message;
		}
	}

	function refreshTools() {
		undo.disabled = !!activeStroke || (!strokes.length && !clearedMaps.length);
		clear.disabled = !!activeStroke || !strokes.length;
	}

	function persist(message = savedMessage) {
		refreshTools();
		try {
			localStorage.setItem(storageKey, JSON.stringify(strokes));
			announce(message);
		} catch {
			announce('This browser could not save your map.');
		}
	}

	function drawPath(points) {
		const [[x, y], ...rest] = points;
		context.beginPath();
		if (rest.length) {
			context.moveTo(x, y);
			for (const [nextX, nextY] of rest) {
				context.lineTo(nextX, nextY);
			}
			context.stroke();
		} else {
			context.arc(x, y, context.lineWidth / 2, 0, 2 * Math.PI);
			context.fill();
		}
	}

	function redraw() {
		context.clearRect(0, 0, canvas.width, canvas.height);
		for (const stroke of strokes) {
			drawPath(stroke);
		}
	}

	function getPoint(event) {
		const bounds = canvas.getBoundingClientRect();
		return [
			Math.round(Math.max(0, Math.min(canvas.width, (event.clientX - bounds.left) * canvas.width / bounds.width))),
			Math.round(Math.max(0, Math.min(canvas.height, (event.clientY - bounds.top) * canvas.height / bounds.height))),
		];
	}

	function extendStroke(event) {
		if (activeStroke?.pointerId !== event.pointerId) {
			return;
		}
		const point = getPoint(event);
		const previous = activeStroke.points[activeStroke.points.length - 1];
		if (previous[0] !== point[0] || previous[1] !== point[1]) {
			activeStroke.points.push(point);
			drawPath([previous, point]);
		}
	}

	function finishStroke(event) {
		if (activeStroke?.pointerId !== event.pointerId) {
			return;
		}
		strokes.push(activeStroke.points);
		activeStroke = null;
		redraw();
		persist();
	}

	try {
		const stored = JSON.parse(localStorage.getItem(storageKey) ?? '[]');
		if (!Array.isArray(stored) || !stored.every((path) => Array.isArray(path) && path.length && path.every(validPoint))) {
			throw new Error('Invalid map data');
		}
		strokes = stored;
		announce(savedMessage);
	} catch {
		announce('This browser could not load your saved map.');
	}
	redraw();
	refreshTools();

	canvas.addEventListener('keydown', (event) => event.stopPropagation());
	canvas.addEventListener('pointerdown', (event) => {
		if (activeStroke || event.button !== 0) {
			return;
		}
		canvas.focus({ preventScroll: true });
		canvas.setPointerCapture(event.pointerId);
		activeStroke = { pointerId: event.pointerId, points: [getPoint(event)] };
		refreshTools();
		drawPath(activeStroke.points);
	});
	canvas.addEventListener('pointermove', extendStroke);
	canvas.addEventListener('pointerup', (event) => {
		extendStroke(event);
		finishStroke(event);
	});
	canvas.addEventListener('pointercancel', finishStroke);
	canvas.addEventListener('lostpointercapture', finishStroke);
	undo.addEventListener('click', () => {
		if (strokes.length) {
			strokes.pop();
		} else if (clearedMaps.length) {
			strokes = clearedMaps.pop();
		}
		redraw();
		persist('Last map change undone.');
	});
	clear.addEventListener('click', () => {
		const clearHasFocus = document.activeElement === clear;
		clearedMaps.push(strokes);
		strokes = [];
		redraw();
		persist('Map cleared. Select Undo to bring it back.');
		if (clearHasFocus) {
			undo.focus();
		}
	});
}

function validPoint(point) {
	return Array.isArray(point) && point.length === 2 && point.every(Number.isFinite);
}
