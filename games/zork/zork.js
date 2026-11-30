window.parchment_options = {
	story: {
		url: new URL('./vendor/zork1.z3', document.baseURI).href,
		format: 'zcode',
	},
	dialog_localStorage_id: 'jpbreuer-zork1',
	set_body_to_page_bg: false,
	use_proxy: false,
};

const game = document.querySelector('#gameport');
const focusCommand = document.querySelector('#focus-command');
const activePrompt = 'textarea.Input[aria-hidden="false"]:enabled';
const labelGamePrompt = new MutationObserver(() => {
	for (const prompt of game.querySelectorAll('textarea.Input:not([aria-label])')) {
		prompt.setAttribute('aria-label', 'Game command');
		prompt.setAttribute('aria-describedby', 'terminal-instructions');
		prompt.setAttribute('spellcheck', 'false');
		prompt.setAttribute('enterkeyhint', 'send');
	}
	focusCommand.disabled = !game.querySelector(activePrompt);
});
labelGamePrompt.observe(game, {
	childList: true,
	subtree: true,
	attributeFilter: ['aria-hidden', 'disabled'],
});
focusCommand.addEventListener('click', () => {
	const prompt = game.querySelector(activePrompt);
	if (prompt) {
		prompt.scrollIntoView({ block: 'nearest', inline: 'nearest' });
		prompt.focus({ preventScroll: true });
	}
});

// Parchment listens for keystrokes on the document. Keep page navigation native.
document.body.addEventListener('keydown', (event) => {
	const control = event.target.closest('a, button');
	if (event.key === 'Tab' || (control && !game.contains(control))) {
		event.stopPropagation();
	}
});

const notes = document.querySelector('#zork-notes');
const notesStatus = document.querySelector('#notes-status');
const notesKey = 'jpbreuer.games.zork1.notes';
const savedMessage = 'Notes are saved in this browser.';
const unavailableMessage = 'This browser could not save your notes. Copy them before closing the page.';

function displayNotesStatus(message) {
	if (notesStatus.textContent !== message) {
		notesStatus.textContent = message;
	}
}

try {
	notes.value = localStorage.getItem(notesKey) ?? '';
} catch {
	displayNotesStatus(unavailableMessage);
}

notes.addEventListener('input', () => {
	try {
		localStorage.setItem(notesKey, notes.value);
		displayNotesStatus(savedMessage);
	} catch {
		displayNotesStatus(unavailableMessage);
	}
});

async function launchZork() {
	const engineParts = [1, 2, 3, 4, 5];
	const compressedParts = await Promise.all(engineParts.map(async (part) => {
		const response = await fetch(`./vendor/bocfel-wasm-${part}.txt`);
		if (!response.ok) {
			throw new Error(`Bocfel part ${part} returned HTTP ${response.status}`);
		}
		return response.text();
	}));

	// Parchment supports an embedded, gzip-compressed WebAssembly resource.
	const engine = document.createElement('script');
	engine.id = 'bocfel.wasm';
	engine.type = 'text/plain;gzip';
	engine.textContent = compressedParts.join('');
	document.head.append(engine);
	await import('./vendor/parchment.js');
}

launchZork().catch((error) => {
	console.error(error);
	const loadingPane = document.querySelector('#loadingpane');
	if (loadingPane) {
		loadingPane.style.display = 'none';
	}
	document.querySelector('#errorcontent').textContent = 'The game could not load. Reload the page to try again.';
	document.querySelector('#errorpane').style.display = 'block';
});
