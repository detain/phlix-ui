import { Fragment as e, computed as t, createBlock as n, createCommentVNode as r, createElementBlock as i, createElementVNode as a, createTextVNode as o, createVNode as s, defineAsyncComponent as c, defineComponent as ee, inject as te, isRef as ne, onMounted as re, openBlock as l, ref as u, renderList as ie, toDisplayString as d, unref as f, vModelText as ae, watch as p, withCtx as m, withDirectives as h, withModifiers as oe } from "vue";
import { useRoute as se, useRouter as ce } from "vue-router";
import { n as le } from "./useApiBase-BXD5Hbq6.js";
import { t as ue } from "./useUserItemDataStore-wFzumJjy.js";
import { r as de } from "./useProfileStore-BZqXNL1J.js";
import { t as et } from "./MediaGrid-Cgh80LEY.js";
import { t as tt } from "./ConfirmDialog-BERLS5Lb.js";
import { t as g } from "./EmptyState-C6OX1yXY.js";
import { t as _ } from "./Button-CvISsL1K.js";
import { t as nt } from "./Spinner-BX5AdmOo.js";
import { t as rt } from "./useItemInspector-Ve0zNJHf.js";
import { t as it } from "./useToastStore-C-q9iRWV.js";
import { r as at } from "./useAuthStore-Be9TVDhE.js";
import { o as ot } from "./usePlayerStore-CM0tpEVF.js";
import { r as st } from "./useResolvePlayable-ICjLcyyf.js";
import { t as ct } from "./usePlaySupersedator-CNi4hqDf.js";
import { n as v, r as y, t as lt } from "./wireErrors-spflSUqr.js";
import { t as b } from "./client-56H697Xo.js";
import { n as ut } from "./useMessages-DsjD9pAf.js";
import { n as dt } from "./debounce-Cz3OzTuk.js";
import { n as x } from "./focusable-l1Lj_jgT.js";
import { t as S } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
// src/pages/searchErrors.ts
function en(e, t, n, r) {
	return v(e, {
		title: n,
		description: t
	}, r);
}
// src/pages/SearchPage.vue?vue&type=script&setup=true&lang.ts
var tn = { class: "search-header" }, nn = { class: "search-title" }, rn = [
	"aria-label",
	"placeholder",
	"autofocus"
], an = {
	key: 0,
	class: "search-loading"
}, on = {
	key: 0,
	class: "search-cap-notice"
}, sn = ["aria-labelledby"], cn = ["id"], C = /*#__PURE__*/ S(/* @__PURE__ */ ee({
	__name: "SearchPage",
	setup(ee) {
		let v = c(() => import("./MetadataMatchModal-WE90bHI9.js")), S = c(() => import("./ItemDataInspector-FwCV27ov.js")), C = c(() => import("./PosterPicker-oFKivMA4.js")), w = se(), T = ce(), E = le(), D = te("phlixConfig", null), O = ue(), k = it(), A = at(), ln = de(), un = ot(), { t: j } = ut(), dn = ct(), M = typeof window > "u" || typeof window.matchMedia != "function" || window.matchMedia("(pointer: fine)").matches || window.matchMedia("(any-pointer: fine)").matches, N = u(""), P = u([]), F = u(null), I = u(!1), L = u(null), R = u(!1), z = dt(() => {
			N.value.trim() === "" ? T.replace({ query: {} }) : T.replace({ query: { q: N.value.trim() } }), V();
		}, 300), B = null;
		async function V() {
			let e = N.value.trim();
			B?.abort();
			let t = typeof AbortController < "u" ? new AbortController() : null;
			B = t;
			let n = () => t !== B;
			if (e === "") P.value = [], F.value = null, R.value = !1, L.value = null, I.value = !1;
			else {
				R.value = !0, I.value = !0, L.value = null;
				try {
					let r = await new b({ baseUrl: E.value }).get("/api/v1/media/search", { q: e }, t?.signal);
					if (n()) return;
					P.value = r.items ?? [], F.value = typeof r.total == "number" && Number.isFinite(r.total) ? r.total : null, P.value.forEach((e) => O.hydrate(e));
				} catch (e) {
					if (n() || X(e)) return;
					L.value = en(lt(e), y(e, j("search.requestFailed"), D?.locale), j("search.failedTitle"), D?.locale), P.value = [], F.value = null;
				} finally {
					n() || (I.value = !1);
				}
			}
		}
		let H = u(null), U = u(null);
		re(() => {
			let e = w.query.q, t = Array.isArray(e) ? e[0] : e, n = typeof t == "string" ? t : "";
			N.value = n, M && H.value?.focus(), n.trim() !== "" && V();
		}), p(() => w.query.q, (e) => {
			let t = Array.isArray(e) ? e[0] : e, n = typeof t == "string" ? t : "";
			n !== N.value && (N.value = n, V());
		}), p(() => ln.epoch, () => {
			N.value.trim() !== "" && V();
		});
		let er = t(() => R.value && !I.value && P.value.length === 0 && L.value === null), W = t(() => R.value && !I.value && P.value.length > 0), tr = t(() => !R.value && N.value.trim() === ""), nr = t(() => R.value && L.value !== null), rr = t(() => F.value !== null && P.value.length < F.value), ir = t(() => F.value === null ? "" : j("search.showingOf", {
			shown: P.value.length.toLocaleString(),
			total: F.value.toLocaleString()
		})), ar = [
			"movie",
			"series",
			"season",
			"episode",
			"track",
			"music",
			"album",
			"artist",
			"video",
			"audio",
			"book",
			"photo",
			"audiobook"
		], or = t(() => {
			let e = {
				movie: j("search.kindMovie"),
				series: j("search.kindSeries"),
				season: j("search.kindSeason"),
				episode: j("search.kindEpisode"),
				track: j("search.kindTrack"),
				music: j("search.kindMusic"),
				album: j("search.kindAlbum"),
				artist: j("search.kindArtist"),
				video: j("search.kindVideo"),
				audio: j("search.kindAudio"),
				book: j("search.kindBook"),
				photo: j("search.kindPhoto"),
				audiobook: j("search.kindAudiobook")
			}, t = /* @__PURE__ */ new Map();
			for (let e of P.value) {
				let n = t.get(e.type);
				n ? n.push(e) : t.set(e.type, [e]);
			}
			let n = [];
			for (let r of ar) {
				let i = t.get(r);
				i && (n.push({
					key: r,
					title: e[r],
					items: i
				}), t.delete(r));
			}
			let r = [...t.values()].flat();
			return r.length > 0 && n.push({
				key: "other",
				title: j("search.kindOther"),
				items: r
			}), n;
		});
		function sr(e) {
			if (M || e.key !== "ArrowDown" || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || !W.value) return;
			let t = U.value?.querySelector(".media-card__link");
			t && (e.preventDefault(), t.focus());
		}
		let G = u(null), K = u(!1), { inspectorItem: cr, inspectorOpen: q, openInspector: lr } = rt();
		function J(e) {
			G.value = e, K.value = !0;
		}
		function ur(e) {
			P.value = P.value.map((t) => t.id === e.id ? e : t), k.success(j("library.metadataUpdated", { name: e.name }));
		}
		function Y(e, t) {
			T.push({
				name: e,
				params: { id: t }
			}).catch(() => {});
		}
		function X(e) {
			return typeof e == "object" && !!e && e.name === "AbortError";
		}
		async function dr(e) {
			let t = dn.begin();
			try {
				let n = new b({ baseUrl: E.value }), r = await st(n, E.value, e, un.resumeMap, t.signal);
				if (t.stale()) return;
				if (!r) {
					k.info(j("library.nothingToPlay"));
					return;
				}
				Y("player", r.id);
			} catch (e) {
				if (t.stale() || X(e)) return;
				k.info(j("library.nothingToPlay"));
			}
		}
		function ei(e) {
			T.hasRoute("media") ? Y("media", e.id) : k.info(j("common.detailsUnavailable", { name: e.name }));
		}
		function ti(e) {
			O.isFavorite(e.id) ? k.success(j("itemActions.addedToList", { name: e.name })) : k.info(j("itemActions.removedFromList", { name: e.name }));
		}
		function ni(e) {
			O.isWatched(e.id) ? k.success(j("library.markedWatched", { name: e.name })) : k.info(j("library.markedUnwatched", { name: e.name }));
		}
		let Z = u(!1), Q = u(null);
		function ri(e) {
			Q.value = e, Z.value = !0;
		}
		function ii(e) {
			P.value = P.value.map((t) => t.id === e.id ? e : t), k.success(j("library.posterUpdated", { name: e.name }));
		}
		let $ = u(null);
		function ai(e) {
			$.value = e;
		}
		async function oi() {
			let e = $.value;
			if ($.value = null, e) try {
				await new b({ baseUrl: E.value }).deleteMediaItem(e.id), P.value = P.value.filter((t) => t.id !== e.id), k.success(j("library.itemRemoved", { name: e.name }));
			} catch (t) {
				k.error(j("library.itemRemoveFailed", { name: e.name }), { message: y(t, j("library.unknownError"), D?.locale) });
			}
		}
		return (t, c) => (l(), i("div", {
			ref_key: "rootRef",
			ref: U,
			class: "search-page"
		}, [
			a("header", tn, [a("h1", nn, d(f(j)("search.title")), 1), a("form", {
				class: "search-form",
				onSubmit: c[2] ||= oe((...e) => f(z) && f(z)(...e), ["prevent"])
			}, [h(a("input", {
				ref_key: "inputRef",
				ref: H,
				"onUpdate:modelValue": c[0] ||= (e) => N.value = e,
				type: "search",
				name: "q",
				dir: "auto",
				"aria-label": f(j)("search.inputLabel"),
				placeholder: f(j)("search.inputPlaceholder"),
				class: "search-input",
				autocomplete: "off",
				autofocus: f(M),
				onInput: c[1] ||= (...e) => f(z) && f(z)(...e),
				onKeydown: sr
			}, null, 40, rn), [[ae, N.value], [f(x), {
				group: "search",
				order: 0
			}]]), h((l(), n(_, {
				type: "submit",
				variant: "solid"
			}, {
				default: m(() => [o(d(f(j)("search.submit")), 1)]),
				_: 1
			})), [[f(x), {
				group: "search",
				order: 1
			}]])], 32)]),
			I.value ? (l(), i("div", an, [s(nt, { label: f(j)("search.searching") }, null, 8, ["label"])])) : nr.value ? (l(), n(g, {
				key: 1,
				icon: "alert",
				title: L.value?.title ?? f(j)("search.failedTitle"),
				description: L.value?.description,
				role: "alert"
			}, {
				actions: m(() => [s(_, {
					variant: "solid",
					size: "sm",
					onClick: V
				}, {
					default: m(() => [o(d(f(j)("common.retry")), 1)]),
					_: 1
				})]),
				_: 1
			}, 8, ["title", "description"])) : tr.value ? (l(), n(g, {
				key: 2,
				icon: "search",
				title: f(j)("search.emptyTitle"),
				description: f(j)("search.emptyDescription")
			}, null, 8, ["title", "description"])) : er.value ? (l(), n(g, {
				key: 3,
				icon: "film",
				title: f(j)("search.noResultsTitle", { query: N.value }),
				description: f(j)("search.noResultsDescription")
			}, null, 8, ["title", "description"])) : W.value ? (l(), i(e, { key: 4 }, [rr.value ? (l(), i("p", on, d(ir.value), 1)) : r("", !0), (l(!0), i(e, null, ie(or.value, (e) => (l(), i("section", {
				key: e.key,
				class: "search-section",
				"aria-labelledby": `search-section-${e.key}`
			}, [a("h2", {
				id: `search-section-${e.key}`,
				class: "search-section__title"
			}, d(e.title), 9, cn), s(et, {
				items: e.items,
				"can-match": f(A).isAdmin,
				onPlay: dr,
				onInfo: ei,
				onWatchlist: ti,
				onMarkWatched: ni,
				onMatch: J,
				onRefresh: J,
				onEditMetadata: J,
				onExploreData: f(lr),
				onChoosePoster: ri,
				onRemove: ai
			}, null, 8, [
				"items",
				"can-match",
				"onExploreData"
			])], 8, sn))), 128))], 64)) : r("", !0),
			f(A).isAdmin ? (l(), n(f(v), {
				key: 5,
				modelValue: K.value,
				"onUpdate:modelValue": c[3] ||= (e) => K.value = e,
				item: G.value,
				onApplied: ur
			}, null, 8, ["modelValue", "item"])) : r("", !0),
			f(A).isAdmin ? (l(), n(f(S), {
				key: 6,
				modelValue: f(q),
				"onUpdate:modelValue": c[4] ||= (e) => ne(q) ? q.value = e : null,
				item: f(cr)
			}, null, 8, ["modelValue", "item"])) : r("", !0),
			f(A).isAdmin ? (l(), n(f(C), {
				key: 7,
				modelValue: Z.value,
				"onUpdate:modelValue": c[5] ||= (e) => Z.value = e,
				item: Q.value,
				onApplied: ii
			}, null, 8, ["modelValue", "item"])) : r("", !0),
			s(tt, {
				open: $.value !== null,
				message: $.value ? f(j)("browse.removeConfirm", { name: $.value.name }) : "",
				"confirm-label": f(j)("itemActions.remove"),
				danger: "",
				"onUpdate:open": c[6] ||= (e) => {
					e || ($.value = null);
				},
				onConfirm: oi
			}, null, 8, [
				"open",
				"message",
				"confirm-label"
			])
		], 512));
	}
}), [["__scopeId", "data-v-8a5cab3f"]]);
export { C as default };

//# sourceMappingURL=SearchPage-C8F5ocNi.js.map