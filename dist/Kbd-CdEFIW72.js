import { f as e } from "./messages-Ca6dwCDv.js";
import { F as t } from "./client-BWfrGOLT.js";
import { Fragment as n, computed as r, createElementBlock as i, defineComponent as a, openBlock as o, ref as s, renderList as c, renderSlot as l, toDisplayString as u, watch as d } from "vue";
import { defineStore as f } from "pinia";
// src/stores/useCommandStore.ts
var p = Symbol("phlixCommands"), m = "phlix.cmd.recents", h = 8;
function g(e, t) {
	let n = e.toLowerCase(), r = t.toLowerCase();
	if (n.length === 0) return 0;
	if (n.length > r.length) return -1;
	let i = 0, a = 0, o = -2, s = 0;
	for (let e = 0; e < n.length; e++) {
		let t = n[e], c = -1;
		for (let e = a; e < r.length; e++) if (r[e] === t) {
			c = e;
			break;
		}
		if (c === -1) return -1;
		i += 1, c === o + 1 ? (s++, i += 5 + s * 2) : s = 0;
		let l = c === 0 ? "" : r[c - 1];
		if ((c === 0 || l === " " || l === "-" || l === "/" || l === ":") && (i += 8), o >= 0) {
			let e = c - o - 1;
			e > 0 && (i -= Math.min(e, 4));
		}
		o = c, a = c + 1;
	}
	return r.startsWith(n) && (i += 15), i;
}
function _(e, t) {
	if (!e.trim()) return 0;
	let n = g(e, t.title), r = n >= 0 ? n + 3 : -1;
	for (let n of t.keywords ?? []) r = Math.max(r, g(e, n));
	return t.group && (r = Math.max(r, g(e, t.group))), r;
}
function v() {
	if (typeof localStorage > "u") return [];
	try {
		let e = localStorage.getItem(m);
		if (!e) return [];
		let t = JSON.parse(e);
		return Array.isArray(t) ? t.filter((e) => typeof e == "string").slice(0, h) : [];
	} catch {
		return [];
	}
}
var y = f("phlix-commands", () => {
	let e = s(/* @__PURE__ */ new Map()), n = s(!1), i = s(""), a = s(v()), o = s(null), c = r(() => Array.from(e.value.values())), l = r(() => {
		let t = i.value.trim(), n = c.value;
		if (t) return n.map((e) => ({
			c: e,
			s: _(t, e)
		})).filter((e) => e.s >= 0).sort((e, t) => t.s - e.s || (e.c.priority ?? 0) - (t.c.priority ?? 0) || e.c.title.localeCompare(t.c.title)).map((e) => e.c);
		let r = a.value.map((t) => e.value.get(t)).filter((e) => !!e), o = new Set(r.map((e) => e.id)), s = n.filter((e) => !o.has(e.id)).sort((e, t) => (e.priority ?? 0) - (t.priority ?? 0) || e.title.localeCompare(t.title));
		return [...r, ...s];
	});
	function u(t) {
		let n = Array.isArray(t) ? t : [t], r = new Map(e.value);
		for (let e of n) r.set(e.id, e);
		return e.value = r, () => f(n.map((e) => e.id));
	}
	function f(t) {
		let n = Array.isArray(t) ? t : [t], r = new Map(e.value);
		for (let e of n) r.delete(e);
		e.value = r;
	}
	function p(e) {
		return a.value.includes(e);
	}
	function g(e) {
		a.value = [e, ...a.value.filter((t) => t !== e)].slice(0, h);
	}
	function y() {
		a.value = [];
	}
	function b(e) {
		i.value = e;
	}
	function x() {
		i.value = "", n.value = !0;
	}
	function S() {
		n.value = !1;
	}
	function C() {
		n.value ? S() : x();
	}
	async function w(n) {
		let r = e.value.get(n);
		if (r) {
			g(n), S(), o.value = null;
			try {
				await r.run();
			} catch (e) {
				o.value = {
					id: n,
					title: r.title,
					message: t(e)
				}, console.error(`[phlix-ui] command "${n}" failed:`, e);
			}
		}
	}
	return d(a, (e) => {
		if (typeof localStorage < "u") try {
			localStorage.setItem(m, JSON.stringify(e));
		} catch {}
	}, { deep: !0 }), {
		registry: e,
		open: n,
		query: i,
		recentIds: a,
		lastError: o,
		all: c,
		results: l,
		register: u,
		unregister: f,
		isRecent: p,
		pushRecent: g,
		clearRecents: y,
		setQuery: b,
		openPalette: x,
		closePalette: S,
		togglePalette: C,
		runId: w
	};
}), b = { class: "phlix-kbd" }, x = {
	key: 1,
	class: "phlix-kbd__key"
}, S = /*#__PURE__*/ e(/* @__PURE__ */ a({
	__name: "Kbd",
	props: { keys: {} },
	setup(e) {
		let t = e, a = r(() => t.keys === void 0 ? [] : Array.isArray(t.keys) ? t.keys : [t.keys]);
		return (e, t) => (o(), i("span", b, [a.value.length ? (o(!0), i(n, { key: 0 }, c(a.value, (e, t) => (o(), i("kbd", {
			key: t,
			class: "phlix-kbd__key"
		}, u(e), 1))), 128)) : (o(), i("kbd", x, [l(e.$slots, "default", {}, void 0, !0)]))]));
	}
}), [["__scopeId", "data-v-12a0d24c"]]);
export { y as a, _ as i, p as n, g as r, S as t };

//# sourceMappingURL=Kbd-CdEFIW72.js.map