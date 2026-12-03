import { f as e } from "./messages-Ca6dwCDv.js";
import { n as t } from "./useMessages-ToYaSjFX.js";
import { t as n } from "./Button-Cw7aBDq5.js";
import { t as r } from "./Spinner-Ddx9twB8.js";
import { t as i } from "./Select-DOecifi6.js";
import { Fragment as a, computed as o, createBlock as s, createCommentVNode as c, createElementBlock as l, createElementVNode as u, createTextVNode as d, createVNode as f, defineComponent as p, openBlock as m, ref as h, toDisplayString as g, unref as _, watch as v, withCtx as y } from "vue";
// src/composables/useGridSelection.ts
function b() {
	let e = h(!1), t = h(/* @__PURE__ */ new Set()), n = h(null), r = o(() => t.value.size), i = o(() => e.value || r.value > 0);
	function a(e) {
		return t.value.has(e);
	}
	function s() {
		t.value = /* @__PURE__ */ new Set(), n.value = null;
	}
	function c() {
		e.value ? (e.value = !1, s()) : e.value = !0;
	}
	function l(e, r, i, a) {
		if (i && n.value !== null) {
			let e = Math.min(n.value, r), i = Math.min(Math.max(n.value, r), a.length - 1), o = new Set(t.value);
			for (let t = e; t <= i; t++) {
				let e = a[t];
				e !== void 0 && o.add(e);
			}
			t.value = o;
			return;
		}
		let o = new Set(t.value);
		o.has(e) ? o.delete(e) : o.add(e), t.value = o, n.value = r;
	}
	function u(e) {
		t.value = new Set(e), n.value = null;
	}
	function d(e) {
		let n = new Set(e), r = /* @__PURE__ */ new Set();
		for (let e of t.value) n.has(e) && r.add(e);
		r.size !== t.value.size && (t.value = r);
	}
	function f(e) {
		return e.filter((e) => t.value.has(e));
	}
	return {
		mode: e,
		active: i,
		count: r,
		has: a,
		toggleMode: c,
		toggle: l,
		selectAll: u,
		clear: s,
		prune: d,
		order: f
	};
}
async function x(e, t, n) {
	let r = 0, i = Array.from({ length: Math.min(t, e.length) }, async () => {
		for (; r < e.length;) await n(e[r++]);
	});
	await Promise.all(i);
}
// src/components/ui/BulkActionBar.vue?vue&type=script&setup=true&lang.ts
var S = ["aria-label"], C = {
	class: "bulk-action-bar__count numeric",
	"aria-live": "polite"
}, w = {
	key: 0,
	class: "bulk-action-bar__pick"
}, T = {
	key: 2,
	class: "bulk-action-bar__empty"
}, E = /*#__PURE__*/ e(/* @__PURE__ */ p({
	__name: "BulkActionBar",
	props: {
		count: {},
		total: {},
		busy: {
			type: Boolean,
			default: !1
		},
		actions: {},
		playlists: { default: null },
		playlistsLoading: {
			type: Boolean,
			default: !1
		}
	},
	emits: [
		"select-all",
		"clear",
		"mark-watched",
		"remove-from-playlist",
		"request-playlists",
		"add-to-playlist"
	],
	setup(e, { emit: p }) {
		let b = e, x = p, { t: E } = t(), D = h(!1), O = h(null), k = o(() => E("bulk.selected", {
			total: String(b.count),
			count: b.count
		})), A = o(() => b.count > 0), j = o(() => b.total > 0 && b.count >= b.total), M = o(() => (b.playlists ?? []).map((e) => ({
			value: e.id,
			label: e.name
		}))), N = o(() => b.playlists !== null);
		function P() {
			D.value = !0, !b.playlistsLoading && !N.value && x("request-playlists");
		}
		function F() {
			D.value = !1;
		}
		function I() {
			O.value !== null && (x("add-to-playlist", O.value), D.value = !1, O.value = null);
		}
		return v(() => b.playlists, (e) => {
			O.value !== null && !e?.some((e) => e.id === O.value) && (O.value = null);
		}), v(A, (e) => {
			e || (D.value = !1, O.value = null);
		}), (t, o) => (m(), l("div", {
			class: "bulk-action-bar",
			role: "group",
			"aria-label": _(E)("bulk.selectMode")
		}, [
			u("span", C, g(k.value), 1),
			f(n, {
				size: "sm",
				variant: "ghost",
				disabled: e.busy || e.total === 0 || j.value,
				onClick: o[0] ||= (e) => x("select-all")
			}, {
				default: y(() => [d(g(_(E)("bulk.selectAll")), 1)]),
				_: 1
			}, 8, ["disabled"]),
			o[5] ||= u("span", {
				class: "bulk-action-bar__spacer",
				"aria-hidden": "true"
			}, null, -1),
			e.actions.includes("add-to-playlist") ? (m(), l(a, { key: 0 }, [f(n, {
				size: "sm",
				disabled: !A.value || e.busy,
				"aria-expanded": D.value,
				onClick: P
			}, {
				default: y(() => [d(g(_(E)("itemActions.addToPlaylist")), 1)]),
				_: 1
			}, 8, ["disabled", "aria-expanded"]), D.value ? (m(), l("span", w, [e.playlistsLoading ? (m(), s(r, {
				key: 0,
				label: _(E)("playlist.loading"),
				size: "sm"
			}, null, 8, ["label"])) : M.value.length > 0 ? (m(), l(a, { key: 1 }, [
				f(i, {
					modelValue: O.value,
					"onUpdate:modelValue": o[1] ||= (e) => O.value = e,
					label: _(E)("bulk.pickPlaylist"),
					options: M.value,
					placeholder: _(E)("common.selectPlaceholder")
				}, null, 8, [
					"modelValue",
					"label",
					"options",
					"placeholder"
				]),
				f(n, {
					size: "sm",
					disabled: O.value === null,
					onClick: I
				}, {
					default: y(() => [d(g(_(E)("itemActions.addToPlaylist")), 1)]),
					_: 1
				}, 8, ["disabled"]),
				f(n, {
					size: "sm",
					variant: "ghost",
					onClick: F
				}, {
					default: y(() => [d(g(_(E)("common.close")), 1)]),
					_: 1
				})
			], 64)) : (m(), l("span", T, g(_(E)("playlist.noPlaylistsHint")), 1))])) : c("", !0)], 64)) : c("", !0),
			e.actions.includes("mark-watched") ? (m(), s(n, {
				key: 1,
				size: "sm",
				disabled: !A.value || e.busy,
				onClick: o[2] ||= (e) => x("mark-watched")
			}, {
				default: y(() => [d(g(_(E)("itemActions.markWatched")), 1)]),
				_: 1
			}, 8, ["disabled"])) : c("", !0),
			e.actions.includes("remove-from-playlist") ? (m(), s(n, {
				key: 2,
				size: "sm",
				variant: "danger",
				disabled: !A.value || e.busy,
				onClick: o[3] ||= (e) => x("remove-from-playlist")
			}, {
				default: y(() => [d(g(_(E)("bulk.removeFromPlaylist")), 1)]),
				_: 1
			}, 8, ["disabled"])) : c("", !0),
			f(n, {
				size: "sm",
				variant: "ghost",
				disabled: e.busy,
				onClick: o[4] ||= (e) => x("clear")
			}, {
				default: y(() => [d(g(_(E)("bulk.clear")), 1)]),
				_: 1
			}, 8, ["disabled"])
		], 8, S));
	}
}), [["__scopeId", "data-v-70fa04c2"]]);
export { x as n, b as r, E as t };

//# sourceMappingURL=BulkActionBar-lht1P5WO.js.map