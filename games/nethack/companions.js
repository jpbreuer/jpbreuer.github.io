const tablist = document.getElementById('companion-tabs');

if (tablist) {
	const card = document.getElementById('companions');
	const tabs = Array.from(tablist.querySelectorAll('button[role="tab"][aria-controls]'), (button) => ({
		button,
		panel: document.getElementById(button.getAttribute('aria-controls')),
	}));

	if (tabs.length && tabs.every(({ panel }) => panel)) {
		function keepTabVisible(button) {
			const left = tablist.getBoundingClientRect().left + tablist.clientLeft;
			const right = left + tablist.clientWidth;
			const tab = button.getBoundingClientRect();
			if (tab.left < left) tablist.scrollLeft += tab.left - left;
			else if (tab.right > right) tablist.scrollLeft += tab.right - right;
		}

		function select(tab) {
			for (const entry of tabs) {
				const selected = entry === tab;
				entry.button.setAttribute('aria-selected', String(selected));
				entry.button.tabIndex = selected ? 0 : -1;
				entry.panel.hidden = !selected;
			}
			const frame = tab.panel.querySelector('iframe[data-tool-src]');
			if (frame && !frame.hasAttribute('src')) frame.src = frame.dataset.toolSrc;
			keepTabVisible(tab.button);
		}

		function activate(tab) {
			select(tab);
			tab.button.focus({ preventScroll: true });
			const hash = `#${tab.panel.id}`;
			if (location.hash !== hash) history.replaceState(history.state, '', hash);
		}

		function tabForHash() {
			const hash = location.hash === '#run-tools' ? '#intrinsics' : location.hash;
			return tabs.find(({ panel }) => hash === `#${panel.id}`);
		}

		function revealLink(tab) {
			const previousFocus = document.activeElement;
			requestAnimationFrame(() => {
				if (tabForHash() !== tab || tab.panel.hidden) return;
				if (document.activeElement === previousFocus || document.activeElement === document.body) {
					tab.panel.focus({ preventScroll: true });
				}
				(card ?? tab.panel).scrollIntoView({ block: 'start', inline: 'nearest' });
			});
		}

		for (const tab of tabs) tab.button.addEventListener('click', () => activate(tab));

		tablist.addEventListener('keydown', (event) => {
			if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
			const current = tabs.findIndex(({ button }) => button === event.target);
			if (current === -1) return;
			let next;
			switch (event.key) {
				case 'ArrowLeft': next = (current + tabs.length - 1) % tabs.length; break;
				case 'ArrowRight': next = (current + 1) % tabs.length; break;
				case 'Home': next = 0; break;
				case 'End': next = tabs.length - 1; break;
				default: return;
			}
			event.preventDefault();
			activate(tabs[next]);
		});

		window.addEventListener('hashchange', () => {
			const tab = tabForHash();
			if (!tab) return;
			select(tab);
			revealLink(tab);
		});

		const linkedTab = tabForHash();
		tablist.hidden = false;
		select(linkedTab ?? tabs.find(({ button }) => button.getAttribute('aria-selected') === 'true') ?? tabs[0]);
		if (linkedTab) revealLink(linkedTab);
		if (typeof ResizeObserver === 'function') {
			new ResizeObserver(() => {
				const selected = tablist.querySelector('[aria-selected="true"]');
				if (selected) keepTabVisible(selected);
			}).observe(tablist);
		}
	}
}
