const tablist = document.getElementById('companion-tabs');

if (tablist) {
	const card = document.getElementById('companions');
	const tabs = Array.from(tablist.querySelectorAll('button[role="tab"][aria-controls]'), (button) => ({
		button,
		panel: document.getElementById(button.getAttribute('aria-controls')),
	}));

	if (tabs.length && tabs.every(({ panel }) => panel)) {
		function select(tab) {
			for (const entry of tabs) {
				const selected = entry === tab;
				entry.button.setAttribute('aria-selected', String(selected));
				entry.button.tabIndex = selected ? 0 : -1;
				entry.panel.hidden = !selected;
			}
			const frame = tab.panel.querySelector('iframe[data-tool-src]');
			if (frame && !frame.hasAttribute('src')) frame.src = frame.dataset.toolSrc;
		}

		function activate(tab) {
			select(tab);
			tab.button.focus({ preventScroll: true });
			// A shorter tool can replace the cheat sheet while its tabs are pinned.
			if (card && card.getBoundingClientRect().top < 0) {
				card.scrollIntoView({ block: 'start', inline: 'nearest' });
			}
			const hash = `#${tab.panel.id}`;
			if (location.hash !== hash) history.replaceState(history.state, '', hash);
		}

		function tabForHash() {
			if (!location.hash) return;
			const hash = location.hash === '#run-tools' ? '#intrinsics' : location.hash;
			const target = document.getElementById(hash.slice(1));
			return tabs.find(({ panel }) => panel === target ||
				(panel.id === 'cheat-sheet' && panel.contains(target)));
		}

		function revealLink(tab) {
			const previousFocus = document.activeElement;
			requestAnimationFrame(() => {
				if (tabForHash() !== tab || tab.panel.hidden) return;
				const section = document.getElementById(location.hash.slice(1));
				const heading = section && section !== tab.panel && tab.panel.contains(section) ? section : null;
				if (document.activeElement === previousFocus || document.activeElement === document.body) {
					(heading ?? tab.panel).focus({ preventScroll: true });
				}
				(heading ?? card ?? tab.panel).scrollIntoView({ block: 'start', inline: 'nearest' });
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
	}
}
