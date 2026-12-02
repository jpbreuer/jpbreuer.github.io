const panel = document.getElementById('wiki-reference');
const wikiOrigin = 'https://nethackwiki.com';
const htmlNamespace = 'http://www.w3.org/1999/xhtml';
const allowedTags = new Set('a abbr b blockquote br caption cite code dd div dl dt em h2 h3 h4 h5 h6 hr i kbd li ol p pre samp small span strong sub sup table tbody td th thead tfoot tr ul var'.split(' '));
const blockedTags = new Set('applet audio button canvas embed form iframe img input link math meta noscript object script select source style svg template textarea video'.split(' '));
const articleHeading = 'wiki-section-';

function wikiArticleUrl(title, fragment = '') {
	const path = title.replaceAll(' ', '_').split('/').map(encodeURIComponent).join('/');
	const url = new URL(`/wiki/${path}`, wikiOrigin);
	if (fragment) url.hash = fragment;
	return url;
}

function searchUrl(term) {
	const url = new URL('/wiki/Special:Search', wikiOrigin);
	url.searchParams.set('search', term);
	return url;
}

function isArticleTitle(title) {
	return typeof title === 'string' && title.length > 0 && !title.includes(':');
}

function decoded(value) {
	try {
		return decodeURIComponent(value);
	} catch {
		return value;
	}
}

function articleAddress(url) {
	if (url.origin !== wikiOrigin || url.search || !url.pathname.startsWith('/wiki/')) return null;
	const title = decoded(url.pathname.slice('/wiki/'.length)).replaceAll('_', ' ');
	if (!isArticleTitle(title)) return null;
	return { title, fragment: decoded(url.hash.slice(1)) };
}

function linkTarget(value, base) {
	if (!value?.trim()) return null;
	try {
		const url = new URL(value, base);
		if (url.protocol === 'http:' && url.host === 'nethackwiki.com') url.protocol = 'https:';
		if (url.protocol === 'https:' && !url.username && !url.password) return url;
	} catch {
		return null;
	}
	return null;
}

function externalLink(anchor, url) {
	anchor.href = url.href;
	anchor.target = '_blank';
	anchor.rel = 'noopener noreferrer';
}

function wikiLink(anchor, url) {
	externalLink(anchor, url);
	const destination = articleAddress(url);
	if (destination) {
		anchor.dataset.wikiTitle = destination.title;
		anchor.dataset.wikiFragment = destination.fragment;
	}
}

function templateContents(markup) {
	const template = document.createElement('template');
	// Parse into inert template content. Only freshly created, allowlisted nodes enter the page.
	template.innerHTML = markup;
	return template.content;
}

function cleanMarkup(markup, base) {
	const fragment = document.createDocumentFragment();

	function copyChildren(from, to) {
		for (const node of from.childNodes) {
			if (node.nodeType === Node.TEXT_NODE) {
				to.append(document.createTextNode(node.data));
				continue;
			}
			if (node.nodeType !== Node.ELEMENT_NODE || node.namespaceURI !== htmlNamespace || blockedTags.has(node.localName)) continue;
			const tag = node.localName;
			const href = tag === 'a' && linkTarget(node.getAttribute('href'), base);
			if (!allowedTags.has(tag) || (tag === 'a' && !href)) {
				copyChildren(node, to);
				continue;
			}
			const clean = document.createElement(tag);
			if (node.id) clean.id = articleHeading + node.id;
			if (href) wikiLink(clean, href);
			if (tag === 'td' || tag === 'th') {
				for (const attribute of ['colspan', 'rowspan']) {
					const value = Number(node.getAttribute(attribute));
					if (Number.isInteger(value) && value > 1 && value <= 100) clean.setAttribute(attribute, value);
				}
			}
			copyChildren(node, clean);
			to.append(clean);
		}
	}

	copyChildren(templateContents(markup), fragment);
	return fragment;
}

function snippetText(markup) {
	const text = templateContents(markup).textContent;
	return text.replace(/\[\[(?:[^|\]]+\|)?([^\]]+)\]\]/g, '$1').replace(/\s+/g, ' ').trim();
}

async function wikiRequest(parameters, signal) {
	const url = new URL('/api.php', wikiOrigin);
	url.search = new URLSearchParams({ format: 'json', formatversion: '2', origin: '*', ...parameters });
	const response = await fetch(url, { signal, credentials: 'omit', referrerPolicy: 'no-referrer' });
	if (!response.ok) throw new Error('NetHackWiki returned a network error.');
	const data = await response.json();
	if (data.error) throw new Error('NetHackWiki could not complete the request.');
	return data;
}

async function loadSearch(term, signal) {
	const data = await wikiRequest({
		action: 'query', list: 'search', srsearch: term, srnamespace: '0', srlimit: '8', srprop: 'snippet',
		...(term.includes('|') ? {} : { titles: term, redirects: '1' }),
	}, signal);
	const hits = new Map();
	for (const hit of [...(data.query?.pages ?? []), ...(data.query?.search ?? [])]) {
		if (hit.ns === 0 && !hit.missing && isArticleTitle(hit.title)) hits.set(hit.title, hit);
	}
	const content = document.createDocumentFragment();
	for (const hit of hits.values()) {
		const item = document.createElement('li');
		const link = document.createElement('a');
		wikiLink(link, wikiArticleUrl(hit.title));
		link.textContent = hit.title;
		item.append(link);
		if (typeof hit.snippet === 'string') {
			const snippet = document.createElement('p');
			snippet.textContent = snippetText(hit.snippet);
			if (snippet.textContent) item.append(snippet);
		}
		content.append(item);
	}
	const message = hits.size ? `Search results for “${term}”.` : `No articles found for “${term}”.`;
	return { kind: 'search', term, url: searchUrl(term), content, message };
}

async function loadArticle(title, fragment, signal) {
	const data = await wikiRequest({
		action: 'parse', page: title, prop: 'text|revid', disableeditsection: '1', redirects: '1',
	}, signal);
	const page = data.parse;
	if (!isArticleTitle(page?.title) || typeof page.text !== 'string') throw new Error('Article format is unavailable.');
	const url = wikiArticleUrl(page.title, fragment);
	const content = document.createDocumentFragment();
	const heading = document.createElement('h3');
	heading.textContent = page.title;
	content.append(heading, cleanMarkup(page.text, url));
	const credit = document.createElement('p');
	credit.className = 'wiki-attribution';
	const history = document.createElement('a');
	const historyUrl = wikiArticleUrl(page.title);
	historyUrl.searchParams.set('action', 'history');
	externalLink(history, historyUrl);
	history.textContent = 'NetHackWiki revision history';
	credit.append(history);
	if (Number.isSafeInteger(page.revid) && page.revid > 0) {
		const revision = document.createElement('a');
		const revisionUrl = wikiArticleUrl(page.title);
		revisionUrl.searchParams.set('oldid', page.revid);
		externalLink(revision, revisionUrl);
		revision.textContent = 'Source revision';
		credit.append(' · ', revision);
	}
	content.append(credit);
	return { kind: 'article', title: page.title, fragment, url, content, message: `Opened “${page.title}”.` };
}

if (panel) {
	const form = panel.querySelector('#wiki-search');
	const query = panel.querySelector('#wiki-query');
	const status = panel.querySelector('#wiki-status');
	const results = panel.querySelector('#wiki-results');
	const article = panel.querySelector('#wiki-article');
	const back = panel.querySelector('#wiki-back');
	const source = panel.querySelector('#wiki-source');
	const views = [];
	let request;

	function rememberScroll() {
		const view = views.at(-1);
		if (view?.kind === 'article') view.scroll = article.scrollTop;
	}

	function scrollArticle(view) {
		article.scrollTop = view.scroll ?? 0;
		if (view.fragment && view.scroll === undefined) {
			const heading = article.querySelector(`#${CSS.escape(articleHeading + view.fragment)}`);
			if (heading) article.scrollTop += heading.getBoundingClientRect().top - article.getBoundingClientRect().top;
		}
	}

	function showSource(url, isSearch) {
		source.href = url.href;
		source.textContent = isSearch ? 'Open search on NetHackWiki' : 'Open article on NetHackWiki';
		source.hidden = false;
	}

	function showView(view, moveFocus = false) {
		const isSearch = view.kind === 'search';
		results.hidden = !isSearch || !view.content.childNodes.length;
		article.hidden = isSearch;
		results.replaceChildren(...(isSearch ? [view.content.cloneNode(true)] : []));
		article.replaceChildren(...(isSearch ? [] : [view.content.cloneNode(true)]));
		showSource(view.url, isSearch);
		back.hidden = views.length < 2;
		back.disabled = views.length < 2;
		status.textContent = view.message;
		if (isSearch) query.value = view.term;
		else scrollArticle(view);
		if (moveFocus) (isSearch ? query : article).focus({ preventScroll: true });
	}

	function addView(view, moveFocus) {
		views.push(view);
		if (views.length > 24) views.shift();
		showView(view, moveFocus);
	}

	async function showRequest(target, activator) {
		request?.abort();
		rememberScroll();
		const controller = new AbortController();
		request = controller;
		const { signal } = controller;
		const isSearch = target.kind === 'search';
		status.textContent = isSearch ? 'Searching NetHackWiki…' : 'Loading Wiki article…';
		try {
			const view = isSearch ? await loadSearch(target.term, signal) : await loadArticle(target.title, target.fragment, signal);
			if (signal.aborted) return;
			const moveFocus = !isSearch && document.activeElement === activator;
			rememberScroll();
			addView(view, moveFocus);
		} catch {
			if (signal.aborted) return;
			const url = isSearch ? searchUrl(target.term) : wikiArticleUrl(target.title, target.fragment);
			showSource(url, isSearch);
			status.textContent = 'NetHackWiki could not load here. Open it on NetHackWiki or try again.';
		} finally {
			if (request === controller) request = undefined;
		}
	}

	form.addEventListener('submit', (event) => {
		event.preventDefault();
		const term = query.value.trim();
		if (term) showRequest({ kind: 'search', term });
	});

	function followArticleLink(event) {
		if (event.defaultPrevented || event.button !== 0 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
		const link = event.target.closest('a[data-wiki-title]');
		if (!link) return;
		event.preventDefault();
		const { wikiTitle: title, wikiFragment: fragment } = link.dataset;
		const current = views.at(-1);
		if (current?.kind === 'article' && current.title === title && fragment) {
			request?.abort();
			rememberScroll();
			const view = { ...current, fragment, url: wikiArticleUrl(title, fragment), scroll: undefined };
			addView(view, document.activeElement === link);
		} else {
			showRequest({ kind: 'article', title, fragment }, link);
		}
	}

	results.addEventListener('click', followArticleLink);
	article.addEventListener('click', followArticleLink);
	back.addEventListener('click', () => {
		if (views.length < 2) return;
		request?.abort();
		views.pop();
		showView(views.at(-1), document.activeElement === back);
	});
}
