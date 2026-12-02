import { shopStockCosts } from './price-id-data.js';

// Ordinary per-item buy quotes in NetHack 5.0 at the browser player's revision.
// https://github.com/NetHack/NetHack/blob/400c458feef0c095451c8e7e7222eb4385bafced/src/shk.c
const charismaBands = [
	[5, 2, 1],
	[7, 3, 2],
	[10, 4, 3],
	[15, 1, 1],
	[17, 3, 4],
	[18, 2, 3],
	[25, 1, 2],
];

function askingPrice(pricingBase, charisma, surchargeCount, angry) {
	const [, numerator, denominator] = charismaBands.find(([limit]) => charisma <= limit);
	const price = Math.max(1, Math.round(
		pricingBase * numerator * 4 ** surchargeCount / (denominator * 3 ** surchargeCount),
	));
	// Anger applies after the other factors have been combined and rounded.
	return angry ? price + Math.ceil(price / 3) : price;
}

function itemLabel(category, name) {
	if (name === 'blank paper') return category === 'scroll' ? 'Blank scroll' : 'Blank spellbook';
	if (name === 'amulet versus poison') return 'Amulet versus poison';
	return `${category[0].toUpperCase()}${category.slice(1)} of ${name}`;
}

export function findPriceMatches({ category, price, charisma, sucker = false, angry = false }) {
	if (!Object.hasOwn(shopStockCosts, category)
		|| !Number.isSafeInteger(price) || price < 1
		|| !Number.isInteger(charisma) || charisma < 3 || charisma > 25) return [];

	const results = [];
	for (const [cost, names] of Object.entries(shopStockCosts[category])) {
		const baseCost = Number(cost);
		for (const name of names) {
			const water = category === 'potion' && name === 'water';
			const priceBases = water ? [baseCost, 5] : [baseCost || 5];
			for (const pricingBase of priceBases) {
				const regular = askingPrice(pricingBase, charisma, Number(sucker), angry) === price;
				const markedUp = askingPrice(pricingBase, charisma, Number(sucker) + 1, angry) === price;
				if (!regular && !markedUp) continue;

				const label = water
					? (pricingBase === 5 ? 'Potion of water' : 'Holy or unholy water')
					: itemLabel(category, name);
				const markup = regular && markedUp
					? 'With or without unidentified markup'
					: markedUp ? 'With unidentified markup' : 'Without unidentified markup';
				results.push({ label, pricingBase, markup });
			}
		}
	}
	return results;
}

function showMatches(event) {
	event.preventDefault();
	const form = event.currentTarget;
	const fields = new FormData(form);
	const price = Number(fields.get('price'));
	const charisma = Number(fields.get('charisma'));
	const matches = findPriceMatches({
		category: fields.get('category'),
		price,
		charisma,
		sucker: fields.has('sucker'),
		angry: fields.has('angry'),
	});
	const results = document.getElementById('price-id-results');
	const status = document.getElementById('price-id-status');
	results.replaceChildren(...matches.map(({ label, pricingBase, markup }) => {
		const item = document.createElement('li');
		const name = document.createElement('strong');
		const basis = document.createElement('span');
		name.textContent = label;
		basis.textContent = `Base ${pricingBase} zm · ${markup}`;
		item.append(name, ' ', basis);
		return item;
	}));
	results.hidden = matches.length === 0;
	status.textContent = matches.length === 0
		? `No ordinary stock matches ${price} zm at charisma ${charisma}.`
		: `${matches.length} possible ${matches.length === 1 ? 'match' : 'matches'} for ${price} zm.`;
}

if (typeof document !== 'undefined') {
	document.getElementById('price-id-form')?.addEventListener('submit', showMatches);
}
