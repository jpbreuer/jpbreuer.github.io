const levels = [
	{
		name: 'Corner posts',
		rows: [
			'########',
			'#    . #',
			'# #  $ #',
			'# # $  #',
			'#   .@ #',
			'########',
		],
	},
	{
		name: 'Two lanes',
		rows: [
			'#########',
			'#  # .  #',
			'#  # $  #',
			'#  $    #',
			'# .  #@ #',
			'#       #',
			'#########',
		],
	},
	{
		name: 'Loading bay',
		rows: [
			'#########',
			'#   #   #',
			'# .   . #',
			'# $$# $ #',
			'#   @   #',
			'# . #   #',
			'#########',
		],
	},
	{
		name: 'Around the island',
		rows: [
			'#########',
			'#  .    #',
			'# #.$ # #',
			'#   #   #',
			'# $ @ $ #',
			'# #.  # #',
			'#       #',
			'#########',
		],
	},
];

const board = document.getElementById('sokoban-board');
const picker = document.getElementById('sokoban-level');
const restart = document.getElementById('sokoban-restart');
const undo = document.getElementById('sokoban-undo');
const status = document.getElementById('sokoban-status');

const keyDirections = new Map([
	['ArrowUp', 'up'], ['k', 'up'],
	['ArrowDown', 'down'], ['j', 'down'],
	['ArrowLeft', 'left'], ['h', 'left'],
	['ArrowRight', 'right'], ['l', 'right'],
]);

let width;
let layout;
let goals;
let cells;
let state;
const moveHistory = [];

function loadLevel() {
	const { rows } = levels[Number(picker.value)];
	width = rows[0].length;
	layout = rows.join('');
	goals = new Set();
	const boxes = new Set();
	cells = Array.from(layout, (tile, index) => {
		const cell = document.createElement('span');
		cell.setAttribute('aria-hidden', 'true');
		if (tile === '.') goals.add(index);
		if (tile === '$') boxes.add(index);
		return cell;
	});
	state = { player: layout.indexOf('@'), boxes };
	moveHistory.length = 0;
	board.style.setProperty('--sokoban-columns', width);
	board.replaceChildren(...cells);
	render();
}

function boxesOnGoals() {
	let count = 0;
	for (const goal of goals) {
		if (state.boxes.has(goal)) count++;
	}
	return count;
}

function render() {
	for (const [index, cell] of cells.entries()) {
		const wall = layout[index] === '#';
		const goal = goals.has(index);
		const box = state.boxes.has(index);
		const player = state.player === index;
		cell.className = 'sokoban-tile';
		cell.classList.toggle('is-wall', wall);
		cell.classList.toggle('is-goal', goal);
		cell.classList.toggle('is-box', box);
		cell.classList.toggle('is-player', player);
		cell.textContent = player ? '@' : box ? (goal ? '◆' : '■') : goal ? '·' : '';
	}
	const placed = boxesOnGoals();
	const progress = `Moves: ${moveHistory.length}. Boxes on targets: ${placed} of ${goals.size}.`;
	const position = `Player row ${Math.floor(state.player / width) + 1}, column ${state.player % width + 1}.`;
	status.textContent = placed === goals.size ? `Puzzle solved. ${progress}` : `${progress} ${position}`;
	undo.disabled = moveHistory.length === 0;
}

function isFloor(index) {
	return index >= 0 && index < layout.length && layout[index] !== '#';
}

function move(direction) {
	const offset = { up: -width, down: width, left: -1, right: 1 }[direction];
	if (offset === undefined || boxesOnGoals() === goals.size) return;
	const player = state.player + offset;
	if (!isFloor(player)) return;

	let boxes = state.boxes;
	if (boxes.has(player)) {
		const destination = player + offset;
		if (!isFloor(destination) || boxes.has(destination)) return;
		boxes = new Set(boxes);
		boxes.delete(player);
		boxes.add(destination);
	}

	moveHistory.push(state);
	state = { player, boxes };
	render();
}

function undoMove() {
	if (!moveHistory.length) return;
	state = moveHistory.pop();
	render();
}

picker.replaceChildren(...levels.map(({ name }, index) => new Option(name, index)));
picker.addEventListener('change', loadLevel);
restart.addEventListener('click', loadLevel);
undo.addEventListener('click', undoMove);
for (const button of document.querySelectorAll('[data-sokoban-move]')) {
	button.addEventListener('click', () => move(button.dataset.sokobanMove));
}

board.addEventListener('keydown', (event) => {
	if (event.target !== board || event.altKey || event.ctrlKey || event.metaKey || event.isComposing) return;
	const key = event.key.toLowerCase();
	const direction = keyDirections.get(event.key) ?? keyDirections.get(key);
	if (direction) {
		event.preventDefault();
		move(direction);
	} else if (key === 'z') {
		event.preventDefault();
		undoMove();
	} else if (key === 'r') {
		event.preventDefault();
		loadLevel();
	}
});

loadLevel();
