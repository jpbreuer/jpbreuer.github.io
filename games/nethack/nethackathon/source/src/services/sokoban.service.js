// The standalone wrapper uses NetHackathon's public scores without signing in.
const scoresUrl = 'https://api.nethackathon.org/sokoban';

async function readPublicScores(kind, level, sublevel) {
	try {
		const response = await fetch(`${scoresUrl}/${kind}/${level}/${sublevel}`, {
			credentials: 'omit',
		});
		if (response.ok) {
			const data = await response.json();
			if (Array.isArray(data)) return { data };
		}
	} catch {
		// Local play and local records remain available when the public API fails.
	}
	return { data: [] };
}

export const getBestTime = (level, sublevel) => readPublicScores('time', level, sublevel);
export const getBestTurns = (level, sublevel) => readPublicScores('turns', level, sublevel);

export async function updateSokoban() {
	throw new Error('Online score submissions are available on NetHackathon.');
}
