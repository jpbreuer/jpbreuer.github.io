const tools = document.getElementById('run-tools');

if (tools) {
	const status = tools.querySelector('#run-tools-status');
	const prefix = 'jpbreuer.nethack.run-tools.v1.';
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
		let message = 'Saved in this browser.';
		if (readDenied || unsaved.size) {
			message = 'Browser storage is unavailable. Keep this page open to keep your unsaved edits.';
		} else if (invalidNumbers.size) {
			message = 'Enter a valid number to save it.';
		}
		if (status && status.textContent !== message) {
			status.textContent = message;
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
