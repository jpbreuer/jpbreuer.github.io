const DarkRoomSite = (() => {
	const saveKey = 'a-dark-room:save';
	const languageKey = 'a-dark-room:language';

	function read(key) {
		try {
			return localStorage.getItem(key);
		} catch {
			return null;
		}
	}

	function write(key, value) {
		try {
			localStorage.setItem(key, value);
			return true;
		} catch {
			return false;
		}
	}

	function parseSave(text) {
		const state = JSON.parse(text, (key, value) => {
			if (['__proto__', 'constructor', 'prototype'].includes(key)) {
				throw new TypeError('Invalid save property');
			}
			return value;
		});
		return state && !Array.isArray(state) && typeof state === 'object' ? state : null;
	}

	let swipe;
	document.addEventListener('pointerdown', (event) => {
		const map = event.target.closest('#map');
		if (!map || !event.isPrimary || event.pointerType !== 'touch') {
			return;
		}
		map.setPointerCapture(event.pointerId);
		swipe = { id: event.pointerId, x: event.clientX, y: event.clientY };
	});
	document.addEventListener('pointercancel', (event) => {
		if (swipe?.id === event.pointerId) {
			swipe = undefined;
		}
	});
	document.addEventListener('pointerup', (event) => {
		if (swipe?.id !== event.pointerId) {
			return;
		}
		const dx = event.clientX - swipe.x;
		const dy = event.clientY - swipe.y;
		swipe = undefined;
		if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) {
			return;
		}
		if (Math.abs(dx) >= Math.abs(dy)) {
			(dx < 0 ? Engine.swipeLeft : Engine.swipeRight)(event);
		} else {
			(dy < 0 ? Engine.swipeUp : Engine.swipeDown)(event);
		}
	});

	const requestedLanguage = new URLSearchParams(location.search).get('lang');
	const storedLanguage = read(languageKey);
	const language = [requestedLanguage, storedLanguage].find((code) => Object.hasOwn(langs, code)) ?? 'en';
	return {
		language,
		writeLanguage(code) {
			if (Object.hasOwn(langs, code)) {
				write(languageKey, code);
			}
		},
		readSave() {
			try {
				return parseSave(read(saveKey));
			} catch {
				return null;
			}
		},
		writeSave(state) {
			return write(saveKey, JSON.stringify(state));
		},
		clearSave() {
			try {
				localStorage.removeItem(saveKey);
			} catch {
				// The current game can still restart without browser storage.
			}
		},
		encodeSave(state) {
			const bytes = new TextEncoder().encode(JSON.stringify(state));
			return btoa(Array.from(bytes, (byte) => String.fromCharCode(byte)).join(''));
		},
		importSave(code) {
			try {
				const bytes = Uint8Array.from(atob(code.replace(/[\s.]/g, '')), (byte) => byte.charCodeAt(0));
				const state = parseSave(new TextDecoder().decode(bytes));
				return state !== null && write(saveKey, JSON.stringify(state));
			} catch {
				return false;
			}
		}
	};
})();

var lang = DarkRoomSite.language;
document.documentElement.lang = lang.replace('_', '-');
if (lang !== 'en') {
	document.write('<script src="lang/' + lang + '/strings.js"><\/script>');
	if (lang !== 'lv') {
		document.write('<link rel="stylesheet" href="lang/' + lang + '/main.css">');
	}
}
