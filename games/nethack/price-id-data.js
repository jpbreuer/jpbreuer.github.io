// Item names and base costs from NetHack 5.0 include/objects.h.
// Copyright (c) Mike Threepoint, 1989. NetHack General Public License:
// https://www.nethack.org/common/license.html
// The original data and its full license are linked from ./licenses/.
// Source: https://github.com/NetHack/NetHack/blob/400c458feef0c095451c8e7e7222eb4385bafced/include/objects.h
// Converted on 2026-12-03 to group ordinary stock by category and base cost.

export const shopStockCosts = {
	scroll: {
		20: [
			'identify',
		],
		50: [
			'light',
		],
		60: [
			'blank paper',
			'enchant weapon',
		],
		80: [
			'enchant armor',
			'remove curse',
		],
		100: [
			'confuse monster',
			'destroy armor',
			'fire',
			'food detection',
			'gold detection',
			'magic mapping',
			'scare monster',
			'teleportation',
		],
		200: [
			'amnesia',
			'create monster',
			'earth',
			'taming',
		],
		300: [
			'charging',
			'genocide',
			'punishment',
			'stinking cloud',
		],
	},
	potion: {
		20: [
			'healing',
		],
		50: [
			'booze',
			'fruit juice',
			'see invisible',
			'sickness',
		],
		100: [
			'confusion',
			'extra healing',
			'hallucination',
			'restore ability',
			'sleeping',
			'water',
		],
		150: [
			'blindness',
			'gain energy',
			'invisibility',
			'monster detection',
			'object detection',
		],
		200: [
			'enlightenment',
			'full healing',
			'levitation',
			'polymorph',
			'speed',
		],
		250: [
			'acid',
			'oil',
		],
		300: [
			'gain ability',
			'gain level',
			'paralysis',
		],
	},
	ring: {
		100: [
			'adornment',
			'hunger',
			'protection',
			'protection from shape changers',
			'stealth',
			'sustain ability',
			'warning',
		],
		150: [
			'aggravate monster',
			'cold resistance',
			'gain constitution',
			'gain strength',
			'increase accuracy',
			'increase damage',
			'invisibility',
			'poison resistance',
			'see invisible',
			'shock resistance',
		],
		200: [
			'fire resistance',
			'free action',
			'levitation',
			'regeneration',
			'searching',
			'slow digestion',
			'teleportation',
		],
		300: [
			'conflict',
			'polymorph',
			'polymorph control',
			'teleport control',
		],
	},
	wand: {
		100: [
			'light',
			'nothing',
		],
		150: [
			'digging',
			'enlightenment',
			'locking',
			'magic missile',
			'make invisible',
			'opening',
			'probing',
			'secret door detection',
			'slow monster',
			'speed monster',
			'stasis',
			'striking',
			'undead turning',
		],
		175: [
			'cold',
			'fire',
			'lightning',
			'sleep',
		],
		200: [
			'cancellation',
			'create monster',
			'polymorph',
			'teleportation',
		],
		500: [
			'death',
			'wishing',
		],
	},
	spellbook: {
		0: [
			'blank paper',
		],
		100: [
			'confuse monster',
			'detect monsters',
			'force bolt',
			'healing',
			'jumping',
			'knock',
			'light',
			'protection',
		],
		200: [
			'chain lightning',
			'create monster',
			'cure blindness',
			'detect food',
			'drain life',
			'magic missile',
			'slow monster',
			'wizard lock',
		],
		300: [
			'cause fear',
			'clairvoyance',
			'cure sickness',
			'detect unseen',
			'extra healing',
			'haste self',
			'identify',
			'remove curse',
			'sleep',
			'stone to flesh',
		],
		400: [
			'cone of cold',
			'detect treasure',
			'fireball',
			'invisibility',
			'levitation',
			'restore ability',
		],
		500: [
			'charm monster',
			'dig',
			'magic mapping',
		],
		600: [
			'create familiar',
			'polymorph',
			'teleport away',
			'turn undead',
		],
		700: [
			'cancellation',
			'finger of death',
		],
	},
	amulet: {
		150: [
			'amulet versus poison',
			'change',
			'ESP',
			'flying',
			'guarding',
			'life saving',
			'magical breathing',
			'reflection',
			'restful sleep',
			'strangulation',
			'unchanging',
		],
	},
};
