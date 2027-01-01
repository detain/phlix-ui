import { t as e } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
import { I as t } from "./client-8Rvw_Gil.js";
import { r as n } from "./useAuthStore-DePrAjea.js";
import { Fragment as r, computed as i, createElementBlock as a, defineComponent as o, openBlock as s, ref as c, renderList as l, renderSlot as u, toDisplayString as d, watch as f } from "vue";
import { defineStore as p } from "pinia";
// src/stores/useCommandStore.ts
var m = Symbol("phlixCommands"), h = "phlix.cmd.recents", g = 8;
function _(e, t) {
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
function v(e, t) {
	if (!e.trim()) return 0;
	let n = _(e, t.title), r = n >= 0 ? n + 3 : -1;
	for (let n of t.keywords ?? []) r = Math.max(r, _(e, n));
	return t.group && (r = Math.max(r, _(e, t.group))), r;
}
function y() {
	if (typeof localStorage > "u") return [];
	try {
		let e = localStorage.getItem(h);
		if (!e) return [];
		let t = JSON.parse(e);
		return Array.isArray(t) ? t.filter((e) => typeof e == "string").slice(0, g) : [];
	} catch {
		return [];
	}
}
var b = p("phlix-commands", () => {
	let e = c(/* @__PURE__ */ new Map()), r = c(!1), a = c(""), o = c(y()), s = c(null), l = i(() => Array.from(e.value.values())), u = i(() => {
		let t = a.value.trim(), n = l.value;
		if (t) return n.map((e) => ({
			c: e,
			s: v(t, e)
		})).filter((e) => e.s >= 0).sort((e, t) => t.s - e.s || (e.c.priority ?? 0) - (t.c.priority ?? 0) || e.c.title.localeCompare(t.c.title)).map((e) => e.c);
		let r = o.value.map((t) => e.value.get(t)).filter((e) => !!e), i = new Set(r.map((e) => e.id)), s = n.filter((e) => !i.has(e.id)).sort((e, t) => (e.priority ?? 0) - (t.priority ?? 0) || e.title.localeCompare(t.title));
		return [...r, ...s];
	});
	function d(t) {
		let n = Array.isArray(t) ? t : [t], r = new Map(e.value);
		for (let e of n) r.delete(e);
		e.value = r;
	}
	function p(e) {
		o.value = [e, ...o.value.filter((t) => t !== e)].slice(0, g);
	}
	function m() {
		a.value = "", r.value = !0;
	}
	function _() {
		r.value = !1;
	}
	f(o, (e) => {
		if (typeof localStorage < "u") try {
			localStorage.setItem(h, JSON.stringify(e));
		} catch {}
	}, { deep: !0 });
	let b = n();
	return f(() => b.accountEpoch, () => {
		o.value.length > 0 && (o.value = []);
	}, { flush: "sync" }), {
		registry: e,
		open: r,
		query: a,
		recentIds: o,
		lastError: s,
		all: l,
		results: u,
		register: function(t) {
			let n = Array.isArray(t) ? t : [t], r = new Map(e.value);
			for (let e of n) r.set(e.id, e);
			return e.value = r, () => d(n.map((e) => e.id));
		},
		unregister: d,
		isRecent: function(e) {
			return o.value.includes(e);
		},
		pushRecent: p,
		clearRecents: function() {
			o.value = [];
		},
		setQuery: function(e) {
			a.value = e;
		},
		openPalette: m,
		closePalette: _,
		togglePalette: function() {
			r.value ? _() : m();
		},
		runId: async function(n) {
			let r = e.value.get(n);
			if (r) {
				p(n), _(), s.value = null;
				try {
					await r.run();
				} catch (e) {
					s.value = {
						id: n,
						title: r.title,
						message: t(e)
					}, console.error(`[phlix-ui] command "${n}" failed:`, e);
				}
			}
		}
	};
}), x = { class: "phlix-kbd" }, S = {
	key: 1,
	class: "phlix-kbd__key"
}, C = /*#__PURE__*/ e(/* @__PURE__ */ o({
	__name: "Kbd",
	props: { keys: {} },
	setup(e) {
		let t = e, n = i(() => t.keys === void 0 ? [] : Array.isArray(t.keys) ? t.keys : [t.keys]);
		return (e, t) => (s(), a("span", x, [n.value.length ? (s(!0), a(r, { key: 0 }, l(n.value, (e, t) => (s(), a("kbd", {
			key: t,
			class: "phlix-kbd__key"
		}, d(e), 1))), 128)) : (s(), a("kbd", S, [u(e.$slots, "default", {}, void 0, !0)]))]));
	}
}), [["__scopeId", "data-v-12a0d24c"]]);
export { b as a, v as i, m as n, _ as r, C as t };

//# sourceMappingURL=Kbd-BjDSkVk_.js.map