import { createElementBlock as e, createElementVNode as t, createSlots as n, createVNode as r, defineComponent as i, onBeforeUnmount as a, onMounted as o, openBlock as s, ref as c, toDisplayString as l, unref as u, watch as d, withCtx as f } from "vue";
import { t as p } from "./MediaRow-BNN9SLLN.js";
import { t as m } from "./client-BX-_lJa2.js";
import { n as h } from "./media-query-BSZV7EI8.js";
import { t as g } from "./useToastStore-C-q9iRWV.js";
import { n as _ } from "./useMessages-jvpG1uPT.js";
import { t as v } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
// src/components/HomeRow.vue
var y = /*#__PURE__*/ v(/* @__PURE__ */ i({
	__name: "HomeRow",
	props: {
		row: {},
		apiBase: {},
		limit: { default: 18 },
		showSeeAll: {
			type: Boolean,
			default: !0
		},
		canMatch: {
			type: Boolean,
			default: !1
		},
		appliedItem: { default: null }
	},
	emits: [
		"items-loaded",
		"play",
		"watchlist",
		"info",
		"match",
		"mark-watched",
		"refresh",
		"choose-poster",
		"remove",
		"edit-metadata",
		"explore-data",
		"see-all"
	],
	setup(i, { emit: v }) {
		let y = i, b = v, x = g(), { t: S } = _(), C = c([]), w = c(null), T = c(!1), E = c(null), D = c(!1), O = c(null), k = null, A = null, j = !1;
		function M(e) {
			return typeof e == "object" && !!e && e.name === "AbortError";
		}
		async function N() {
			if (!T.value) {
				T.value = !0, E.value = null, A = typeof AbortController < "u" ? new AbortController() : null;
				try {
					let e = new m({ baseUrl: y.apiBase }), t = h(y.apiBase, {
						...y.row.query,
						limit: y.limit,
						offset: 0
					}), n = await e.get(t, void 0, A?.signal);
					if (j) return;
					C.value = n.items ?? [], w.value = typeof n.total == "number" ? n.total : C.value.length, D.value = !0, b("items-loaded", C.value);
				} catch (e) {
					if (j || M(e)) return;
					console.error(`phlix: HomeRow “${y.row.title}” fetch failed`, e), E.value = S("errors.network"), x.error(S("browse.rowLoadError", { name: y.row.title }));
				} finally {
					j || (T.value = !1);
				}
			}
		}
		return d(() => y.appliedItem, (e) => {
			e && function(e) {
				let t = C.value.findIndex((t) => t.id === e.id);
				t !== -1 && (C.value = C.value.map((n, r) => r === t ? e : n));
			}(e);
		}), o(function() {
			typeof IntersectionObserver > "u" || !O.value ? N() : (k = new IntersectionObserver((e) => {
				e.some((e) => e.isIntersecting) && (k?.disconnect(), k = null, N());
			}, { rootMargin: "300px" }), k.observe(O.value));
		}), a(() => {
			j = !0, A?.abort(), A = null, k?.disconnect(), k = null;
		}), (a, o) => (s(), e("div", {
			ref_key: "rootEl",
			ref: O
		}, [r(p, {
			title: i.row.title,
			items: C.value,
			loading: T.value || !D.value && !E.value,
			error: E.value,
			count: w.value,
			"can-match": i.canMatch,
			"hide-when-empty": "",
			onRetry: N,
			onPlay: o[1] ||= (e) => b("play", e),
			onWatchlist: o[2] ||= (e) => b("watchlist", e),
			onInfo: o[3] ||= (e) => b("info", e),
			onMatch: o[4] ||= (e) => b("match", e),
			onMarkWatched: o[5] ||= (e) => b("mark-watched", e),
			onRefresh: o[6] ||= (e) => b("refresh", e),
			onChoosePoster: o[7] ||= (e) => b("choose-poster", e),
			onRemove: o[8] ||= (e) => b("remove", e),
			onEditMetadata: o[9] ||= (e) => b("edit-metadata", e),
			onExploreData: o[10] ||= (e) => b("explore-data", e)
		}, n({ _: 2 }, [i.showSeeAll ? {
			name: "action",
			fn: f(() => [t("button", {
				type: "button",
				class: "home-row__seeall",
				onClick: o[0] ||= (e) => b("see-all", i.row)
			}, l(u(S)("common.seeAll")), 1)]),
			key: "0"
		} : void 0]), 1032, [
			"title",
			"items",
			"loading",
			"error",
			"count",
			"can-match"
		])], 512));
	}
}), [["__scopeId", "data-v-2e96b3b9"]]);
export { y as t };

//# sourceMappingURL=HomeRow-BJlu28PX.js.map