import Vue from 'vue';
import Vuetify from 'vuetify/lib/framework';
import { VApp } from 'vuetify/lib/components/VApp/index.js';
import { VTextarea } from 'vuetify/lib/components/VTextarea/index.js';
import PriceId from './components/NHPriceId.vue';
import Sokoban from './components/sokoban/Sokoban.vue';
import './standalone.css';

Vue.use(Vuetify, { components: { VApp, VTextarea } });

const priceSettingsKey = 'jpbreuer-nethackathon-price-id';
const moveKeys = new Set([
	'h', 'j', 'k', 'l', 'y', 'u', 'b', 'n',
	'1', '2', '3', '4', '6', '7', '8', '9',
	'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight',
]);
const tool = new URLSearchParams(location.search).get('tool');
const sokoban = tool === 'sokoban';

document.title = sokoban ? 'NetHackathon Sokoban' : 'NetHackathon Price ID';

const StandaloneSokoban = {
	...Sokoban,
	methods: {
		...Sokoban.methods,
		keyboardEvent(event) {
			if (event.defaultPrevented || event.key === 'Tab' || event.metaKey || event.altKey
				|| (event.ctrlKey && !moveKeys.has(event.key.length === 1 ? event.key.toLowerCase() : event.key))
				|| event.target instanceof Element && event.target.closest('a, button, input, select, textarea, [contenteditable]')) {
				return;
			}
			Sokoban.methods.keyboardEvent.call(this, event);
		},
	},
};

function readPriceSettings() {
	try {
		const saved = JSON.parse(localStorage.getItem(priceSettingsKey));
		if (saved && Number.isInteger(saved.cha) && saved.cha >= 1 && saved.cha <= 25) {
			return { cha: saved.cha, touristCapShirt: saved.touristCapShirt === true };
		}
	} catch {
		// The calculator is available with its default settings if storage is blocked.
	}
	return { cha: 10, touristCapShirt: false };
}

function openUpstream() {
	window.open('https://nethackathon.org/annotate/', '_blank', 'noopener');
}

new Vue({
	vuetify: new Vuetify({ theme: { dark: true } }),
	data: () => readPriceSettings(),
	watch: {
		cha: 'savePriceSettings',
		touristCapShirt: 'savePriceSettings',
	},
	methods: {
		savePriceSettings() {
			try {
				localStorage.setItem(priceSettingsKey, JSON.stringify({
					cha: this.cha,
					touristCapShirt: this.touristCapShirt,
				}));
			} catch {
				// Keep the current selection available until the page closes.
			}
		},
	},
	render(h) {
		const view = sokoban
			? h(StandaloneSokoban, {
				props: { loggedIn: false, loggingIn: false },
				on: { logIn: openUpstream },
			})
			: h(PriceId, {
				props: { cha: this.cha, isTourist: this.touristCapShirt, darkMode: true },
				on: {
					updateCha: (value) => { this.cha = Number(value); },
					updateTourist: () => { this.touristCapShirt = !this.touristCapShirt; },
				},
			});
		return h(VApp, [
			h('main', {
				attrs: { id: 'annotate', tabindex: sokoban ? 0 : undefined, 'aria-label': document.title },
				class: sokoban ? 'sokoban-tool' : 'price-tool',
			}, [view]),
		]);
	},
}).$mount('#tool');
