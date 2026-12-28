import { a as e, n as t, o as n } from "./episode-order-DnHnQpR4.js";
import { n as r } from "./media-query-BSZV7EI8.js";
// src/composables/useSeriesSeasons.ts
var i = 100;
async function a(e, t, n, a) {
	let o = r(t, {
		parentId: n,
		limit: i,
		sort: "name",
		order: "asc"
	});
	return (await e.get(o, void 0, a)).items ?? [];
}
async function o(t, r, i, o) {
	let s = await a(t, r, i, o), c;
	if (n(s)) {
		c = s.filter((e) => e.type === "season");
		let e = await Promise.all(c.map((e) => a(t, r, e.id, o).catch(() => [])));
		s = [...s.filter((e) => e.type !== "season"), ...e.flat()];
	}
	return e(s, c);
}
// src/composables/useResolvePlayable.ts
function s(e, t) {
	return (e[t] ?? 0) > 0;
}
function c(e, t, n) {
	return e.reduce((e, r) => {
		let i = n?.[e.id] ?? 0, a = n?.[r.id] ?? 0;
		if (a !== i) return a > i ? r : e;
		let o = t[e.id] ?? 0;
		return (t[r.id] ?? 0) > o ? r : e;
	});
}
function l(e, n, r) {
	let i = t(e.flatMap((e) => e.episodes)), a = i.filter((e) => s(n, e.id));
	if (a.length > 0) return c(a, n, r);
	for (let t of e) {
		if (!t.isSpecials) continue;
		let e = t.episodes.filter((e) => s(n, e.id));
		if (e.length > 0) return c(e, n, r);
	}
	return i[0] ?? null;
}
function u(e, t, n) {
	return l([e], t, n) ?? e.episodes[0] ?? null;
}
async function d(e, t, n, r, i, a) {
	return n.type === "series" || n.type === "season" ? l(await o(e, t, n.id, i), r, a) : n;
}
export { o as i, u as n, d as r, l as t };

//# sourceMappingURL=useResolvePlayable-ICjLcyyf.js.map