import { t as e } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
import { n as t } from "./useMessages-jvpG1uPT.js";
import { t as n } from "./Button-CvISsL1K.js";
import { t as r } from "./Spinner-D13j5S0J.js";
import { t as i } from "./Select-Bg6Drmt2.js";
import { Fragment as a, computed as o, createBlock as s, createCommentVNode as c, createElementBlock as l, createElementVNode as u, createTextVNode as d, createVNode as f, defineComponent as p, openBlock as m, ref as h, toDisplayString as g, unref as _, watch as v, withCtx as y } from "vue";
// src/composables/useGridSelection.ts
function b() {
	let e = h(!1), t = h(/* @__PURE__ */ new Set()), n = h(null), r = o(() => t.value.size);
	function i() {
		t.value = /* @__PURE__ */ new Set(), n.value = null;
	}
	return {
		mode: e,
		active: o(() => e.value || r.value > 0),
		count: r,
		has: function(e) {
			return t.value.has(e);
		},
		toggleMode: function() {
			e.value ? (e.value = !1, i()) : e.value = !0;
		},
		toggle: function(e, r, i, a) {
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
		},
		selectAll: function(e) {
			t.value = new Set(e), n.value = null;
		},
		clear: i,
		prune: function(e) {
			let n = new Set(e), r = /* @__PURE__ */ new Set();
			for (let e of t.value) n.has(e) && r.add(e);
			r.size !== t.value.size && (t.value = r);
		},
		order: function(e) {
			return e.filter((e) => t.value.has(e));
		}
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
	key: 2,
	class: "bulk-action-bar__empty"
}, T = /*#__PURE__*/ e(/* @__PURE__ */ p({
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
		let b = e, x = p, { t: T } = t(), E = h(!1), D = h(null), O = h(null), k = h(null);
		function A() {
			let e = document.activeElement;
			e instanceof HTMLElement && k.value?.contains(e) && (O.value?.$el)?.focus?.();
		}
		let j = o(() => T("bulk.selected", {
			total: String(b.count),
			count: b.count
		})), M = o(() => b.count > 0), N = o(() => b.total > 0 && b.count >= b.total), P = o(() => (b.playlists ?? []).map((e) => ({
			value: e.id,
			label: e.name
		}))), F = o(() => b.playlists !== null);
		function I() {
			E.value = !0, !b.playlistsLoading && !F.value && x("request-playlists");
		}
		function L() {
			A(), E.value = !1;
		}
		function R() {
			D.value !== null && (x("add-to-playlist", D.value), A(), E.value = !1, D.value = null);
		}
		return v(() => b.playlists, (e) => {
			D.value !== null && !e?.some((e) => e.id === D.value) && (D.value = null);
		}), v(M, (e) => {
			e || (A(), E.value = !1, D.value = null);
		}), (t, o) => (m(), l("div", {
			class: "bulk-action-bar",
			role: "group",
			"aria-label": _(T)("bulk.selectMode")
		}, [
			u("span", C, g(j.value), 1),
			f(n, {
				size: "sm",
				variant: "ghost",
				disabled: e.busy || e.total === 0 || N.value,
				onClick: o[0] ||= (e) => x("select-all")
			}, {
				default: y(() => [d(g(_(T)("bulk.selectAll")), 1)]),
				_: 1
			}, 8, ["disabled"]),
			o[5] ||= u("span", {
				class: "bulk-action-bar__spacer",
				"aria-hidden": "true"
			}, null, -1),
			e.actions.includes("add-to-playlist") ? (m(), l(a, { key: 0 }, [f(n, {
				ref_key: "triggerRef",
				ref: O,
				size: "sm",
				disabled: !M.value || e.busy,
				"aria-expanded": E.value,
				onClick: I
			}, {
				default: y(() => [d(g(_(T)("itemActions.addToPlaylist")), 1)]),
				_: 1
			}, 8, ["disabled", "aria-expanded"]), E.value ? (m(), l("span", {
				key: 0,
				ref_key: "pickRowEl",
				ref: k,
				class: "bulk-action-bar__pick"
			}, [e.playlistsLoading ? (m(), s(r, {
				key: 0,
				label: _(T)("playlist.loading"),
				size: "sm"
			}, null, 8, ["label"])) : P.value.length > 0 ? (m(), l(a, { key: 1 }, [
				f(i, {
					modelValue: D.value,
					"onUpdate:modelValue": o[1] ||= (e) => D.value = e,
					label: _(T)("bulk.pickPlaylist"),
					options: P.value,
					placeholder: _(T)("common.selectPlaceholder")
				}, null, 8, [
					"modelValue",
					"label",
					"options",
					"placeholder"
				]),
				f(n, {
					size: "sm",
					disabled: D.value === null,
					onClick: R
				}, {
					default: y(() => [d(g(_(T)("itemActions.addToPlaylist")), 1)]),
					_: 1
				}, 8, ["disabled"]),
				f(n, {
					size: "sm",
					variant: "ghost",
					onClick: L
				}, {
					default: y(() => [d(g(_(T)("common.close")), 1)]),
					_: 1
				})
			], 64)) : (m(), l("span", w, g(_(T)("playlist.noPlaylistsHint")), 1))], 512)) : c("", !0)], 64)) : c("", !0),
			e.actions.includes("mark-watched") ? (m(), s(n, {
				key: 1,
				size: "sm",
				disabled: !M.value || e.busy,
				onClick: o[2] ||= (e) => x("mark-watched")
			}, {
				default: y(() => [d(g(_(T)("itemActions.markWatched")), 1)]),
				_: 1
			}, 8, ["disabled"])) : c("", !0),
			e.actions.includes("remove-from-playlist") ? (m(), s(n, {
				key: 2,
				size: "sm",
				variant: "danger",
				disabled: !M.value || e.busy,
				onClick: o[3] ||= (e) => x("remove-from-playlist")
			}, {
				default: y(() => [d(g(_(T)("bulk.removeFromPlaylist")), 1)]),
				_: 1
			}, 8, ["disabled"])) : c("", !0),
			f(n, {
				size: "sm",
				variant: "ghost",
				disabled: e.busy,
				onClick: o[4] ||= (e) => x("clear")
			}, {
				default: y(() => [d(g(_(T)("bulk.clear")), 1)]),
				_: 1
			}, 8, ["disabled"])
		], 8, S));
	}
}), [["__scopeId", "data-v-c3abaa54"]]);
export { x as n, b as r, T as t };

//# sourceMappingURL=BulkActionBar-D83toDwI.js.map