const tools = document.getElementById('companions');

if (tools?.dataset.runPrefix) {
	const statuses = Array.from(tools.querySelectorAll('[data-run-status]'), (element) => ({
		element,
		panel: element.closest('[role="tabpanel"]'),
	})).filter(({ panel }) => panel);
	const prefix = tools.dataset.runPrefix;
	const fields = new Map();
	const unsaved = new Set();
	const invalidNumbers = new Set();
	let storage;
	let readDenied = false;

	try {
		storage = window.localStorage;
	} catch {
		readDenied = true;
	}

	function updateStatus() {
		for (const { element, panel } of statuses) {
			let message = 'Saved in this browser.';
			if (readDenied || [...unsaved].some((field) => panel.contains(field))) {
				message = 'Browser storage is unavailable. Keep this page open to keep your unsaved edits.';
			} else if ([...invalidNumbers].some((field) => panel.contains(field))) {
				message = 'Enter a valid number to save it.';
			}
			if (element.textContent !== message) element.textContent = message;
		}
	}

	function restoreField(key, field) {
		if (!storage || unsaved.has(field) || invalidNumbers.has(field)) return;

		let saved;
		try {
			saved = storage.getItem(key);
		} catch {
			readDenied = true;
			return;
		}

		if (field.type === 'checkbox') {
			field.checked = saved === null ? field.defaultChecked : saved === '1';
			return;
		}

		const previous = field.value;
		const value = saved ?? field.defaultValue;
		field.value = value;
		if (field.type === 'number' && (!field.validity.valid || (value && !field.value))) {
			field.value = previous;
		}
	}

	function saveField(key, field) {
		if (field.type === 'number' && !field.validity.valid) {
			invalidNumbers.add(field);
			updateStatus();
			return;
		}
		invalidNumbers.delete(field);
		if (storage) {
			const value = field.type === 'checkbox' ? (field.checked ? '1' : '0') : field.value;
			try {
				storage.setItem(key, value);
				unsaved.delete(field);
			} catch {
				unsaved.add(field);
			}
		}
		updateStatus();
	}

	for (const field of tools.querySelectorAll('textarea[data-run-field], input[data-run-field]')) {
		const key = prefix + field.dataset.runField;
		fields.set(key, field);
		restoreField(key, field);
		field.addEventListener(field.type === 'checkbox' ? 'change' : 'input', () => saveField(key, field));
		field.addEventListener('blur', () => {
			restoreField(key, field);
			updateStatus();
		});
	}
	updateStatus();

	const legacy = tools.querySelector('#legacy-annotate');
	const legacyFrame = legacy?.querySelector('iframe[data-src]');
	if (legacyFrame) {
		const loadLegacyNotes = () => {
			if (legacy.open && !legacyFrame.hasAttribute('src')) legacyFrame.src = legacyFrame.dataset.src;
		};
		legacy.addEventListener('toggle', loadLegacyNotes);
		loadLegacyNotes();
	}

	window.addEventListener('storage', (event) => {
		if (!storage || event.storageArea !== storage) return;

		for (const [key, field] of fields) {
			if ((event.key === null || event.key === key) && document.activeElement !== field) {
				restoreField(key, field);
			}
		}
		updateStatus();
	});
}
