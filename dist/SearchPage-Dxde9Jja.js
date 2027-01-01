import { Fragment as e, computed as t, createBlock as n, createCommentVNode as r, createElementBlock as i, createElementVNode as a, createTextVNode as o, createVNode as s, defineComponent as c, inject as ee, isRef as te, onMounted as ne, openBlock as l, ref as u, renderList as re, toDisplayString as d, unref as f, vModelText as ie, watch as p, withCtx as m, withDirectives as h, withModifiers as ae } from "vue";
import { useRoute as oe, useRouter as se } from "vue-router";
import { n as ce } from "./useApiBase-BXD5Hbq6.js";
import { t as le } from "./useUserItemDataStore-tJrX0WhC.js";
import { r as ue } from "./useProfileStore-0-GSdIJk.js";
import { t as de } from "./MediaGrid-D8mDSnxn.js";
import { t as et } from "./MetadataMatchModal-BDx9zvsc.js";
import { n as tt, t as nt } from "./useItemInspector-DrCdQdr4.js";
import { t as rt } from "./PosterPicker-B0SMoPmn.js";
import { t as it } from "./ConfirmDialog-MHPUnNQy.js";
import { t as g } from "./EmptyState-C0b6xKuh.js";
import { t as _ } from "./Button-CvISsL1K.js";
import { t as at } from "./Spinner-i_v90oav.js";
import { t as ot } from "./useToastStore-C-q9iRWV.js";
import { r as st } from "./useAuthStore-IAHn3JDC.js";
import { o as ct } from "./usePlayerStore-BoRNEsBj.js";
import { r as lt } from "./useResolvePlayable-ICjLcyyf.js";
import { t as ut } from "./usePlaySupersedator-CNi4hqDf.js";
import { n as v, r as y, t as dt } from "./wireErrors-DEq1PSP-.js";
import { t as b } from "./client-Gi6lB8DW.js";
import { n as en } from "./useMessages-BOWqzxJk.js";
import { n as tn } from "./debounce-Cz3OzTuk.js";
import { t as x } from "./focusable-ZipMrs2x.js";
import { t as S } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
// src/pages/searchErrors.ts
function nn(e, t, n) {
	return v(e, {
		title: "Search failed",
		description: t
	}, n);
}
// src/pages/SearchPage.vue?vue&type=script&setup=true&lang.ts
var rn = { class: "search-header" }, an = { class: "search-title" }, on = [
	"aria-label",
	"placeholder",
	"autofocus"
], C = {
	key: 0,
	class: "search-loading"
}, w = {
	key: 0,
	class: "search-cap-notice"
}, sn = ["aria-labelledby"], cn = ["id"], T = /*#__PURE__*/ S(/* @__PURE__ */ c({
	__name: "SearchPage",
	setup(c) {
		let v = oe(), S = se(), T = ce(), E = ee("phlixConfig", null), D = le(), O = ot(), k = st(), ln = ue(), un = ct(), { t: A } = en(), dn = ut(), j = typeof window > "u" || typeof window.matchMedia != "function" || window.matchMedia("(pointer: fine)").matches || window.matchMedia("(any-pointer: fine)").matches, M = u(""), N = u([]), P = u(null), F = u(!1), I = u(null), L = u(!1), R = tn(() => {
			M.value.trim() === "" ? S.replace({ query: {} }) : S.replace({ query: { q: M.value.trim() } }), B();
		}, 300), z = null;
		async function B() {
			let e = M.value.trim();
			z?.abort();
			let t = typeof AbortController < "u" ? new AbortController() : null;
			z = t;
			let n = () => t !== z;
			if (e === "") N.value = [], P.value = null, L.value = !1, I.value = null, F.value = !1;
			else {
				L.value = !0, F.value = !0, I.value = null;
				try {
					let r = await new b({ baseUrl: T.value }).get("/api/v1/media/search", { q: e }, t?.signal);
					if (n()) return;
					N.value = r.items ?? [], P.value = typeof r.total == "number" && Number.isFinite(r.total) ? r.total : null, N.value.forEach((e) => D.hydrate(e));
				} catch (e) {
					if (n() || Y(e)) return;
					I.value = nn(dt(e), y(e, A("search.requestFailed"), E?.locale), E?.locale), N.value = [], P.value = null;
				} finally {
					n() || (F.value = !1);
				}
			}
		}
		let V = u(null), H = u(null);
		ne(() => {
			let e = v.query.q, t = Array.isArray(e) ? e[0] : e, n = typeof t == "string" ? t : "";
			M.value = n, j && V.value?.focus(), n.trim() !== "" && B();
		}), p(() => v.query.q, (e) => {
			let t = Array.isArray(e) ? e[0] : e, n = typeof t == "string" ? t : "";
			n !== M.value && (M.value = n, B());
		}), p(() => ln.epoch, () => {
			M.value.trim() !== "" && B();
		});
		let er = t(() => L.value && !F.value && N.value.length === 0 && I.value === null), U = t(() => L.value && !F.value && N.value.length > 0), tr = t(() => !L.value && M.value.trim() === ""), nr = t(() => L.value && I.value !== null), rr = t(() => P.value !== null && N.value.length < P.value), ir = t(() => P.value === null ? "" : A("search.showingOf", {
			shown: N.value.length.toLocaleString(),
			total: P.value.toLocaleString()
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
				movie: A("search.kindMovie"),
				series: A("search.kindSeries"),
				season: A("search.kindSeason"),
				episode: A("search.kindEpisode"),
				track: A("search.kindTrack"),
				music: A("search.kindMusic"),
				album: A("search.kindAlbum"),
				artist: A("search.kindArtist"),
				video: A("search.kindVideo"),
				audio: A("search.kindAudio"),
				book: A("search.kindBook"),
				photo: A("search.kindPhoto"),
				audiobook: A("search.kindAudiobook")
			}, t = /* @__PURE__ */ new Map();
			for (let e of N.value) {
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
				title: A("search.kindOther"),
				items: r
			}), n;
		});
		function sr(e) {
			if (j || e.key !== "ArrowDown" || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || !U.value) return;
			let t = H.value?.querySelector(".media-card__link");
			t && (e.preventDefault(), t.focus());
		}
		let W = u(null), G = u(!1), { inspectorItem: cr, inspectorOpen: K, openInspector: lr } = nt();
		function q(e) {
			W.value = e, G.value = !0;
		}
		function ur(e) {
			N.value = N.value.map((t) => t.id === e.id ? e : t), O.success(A("library.metadataUpdated", { name: e.name }));
		}
		function J(e, t) {
			S.push({
				name: e,
				params: { id: t }
			}).catch(() => {});
		}
		function Y(e) {
			return typeof e == "object" && !!e && e.name === "AbortError";
		}
		async function dr(e) {
			let t = dn.begin();
			try {
				let n = new b({ baseUrl: T.value }), r = await lt(n, T.value, e, un.resumeMap, t.signal);
				if (t.stale()) return;
				if (!r) {
					O.info(A("library.nothingToPlay"));
					return;
				}
				J("player", r.id);
			} catch (e) {
				if (t.stale() || Y(e)) return;
				O.info(A("library.nothingToPlay"));
			}
		}
		function ei(e) {
			S.hasRoute("media") ? J("media", e.id) : O.info(A("common.detailsUnavailable", { name: e.name }));
		}
		function X(e) {
			D.isFavorite(e.id) ? O.success(A("itemActions.addedToList", { name: e.name })) : O.info(A("itemActions.removedFromList", { name: e.name }));
		}
		function ti(e) {
			D.isWatched(e.id) ? O.success(A("library.markedWatched", { name: e.name })) : O.info(A("library.markedUnwatched", { name: e.name }));
		}
		let Z = u(!1), Q = u(null);
		function ni(e) {
			Q.value = e, Z.value = !0;
		}
		function ri(e) {
			N.value = N.value.map((t) => t.id === e.id ? e : t), O.success(A("library.posterUpdated", { name: e.name }));
		}
		let $ = u(null);
		function ii(e) {
			$.value = e;
		}
		async function ai() {
			let e = $.value;
			if ($.value = null, e) try {
				await new b({ baseUrl: T.value }).deleteMediaItem(e.id), N.value = N.value.filter((t) => t.id !== e.id), O.success(A("library.itemRemoved", { name: e.name }));
			} catch (t) {
				O.error(A("library.itemRemoveFailed", { name: e.name }), { message: y(t, A("library.unknownError"), E?.locale) });
			}
		}
		return (t, c) => (l(), i("div", {
			ref_key: "rootRef",
			ref: H,
			class: "search-page"
		}, [
			a("header", rn, [a("h1", an, d(f(A)("search.title")), 1), a("form", {
				class: "search-form",
				onSubmit: c[2] ||= ae((...e) => f(R) && f(R)(...e), ["prevent"])
			}, [h(a("input", {
				ref_key: "inputRef",
				ref: V,
				"onUpdate:modelValue": c[0] ||= (e) => M.value = e,
				type: "search",
				name: "q",
				dir: "auto",
				"aria-label": f(A)("search.inputLabel"),
				placeholder: f(A)("search.inputPlaceholder"),
				class: "search-input",
				autocomplete: "off",
				autofocus: f(j),
				onInput: c[1] ||= (...e) => f(R) && f(R)(...e),
				onKeydown: sr
			}, null, 40, on), [[ie, M.value], [f(x), {
				group: "search",
				order: 0
			}]]), h((l(), n(_, {
				type: "submit",
				variant: "solid"
			}, {
				default: m(() => [o(d(f(A)("search.submit")), 1)]),
				_: 1
			})), [[f(x), {
				group: "search",
				order: 1
			}]])], 32)]),
			F.value ? (l(), i("div", C, [s(at, { label: f(A)("search.searching") }, null, 8, ["label"])])) : nr.value ? (l(), n(g, {
				key: 1,
				icon: "alert",
				title: I.value?.title ?? f(A)("search.failedTitle"),
				description: I.value?.description,
				role: "alert"
			}, {
				actions: m(() => [s(_, {
					variant: "solid",
					size: "sm",
					onClick: B
				}, {
					default: m(() => [o(d(f(A)("common.retry")), 1)]),
					_: 1
				})]),
				_: 1
			}, 8, ["title", "description"])) : tr.value ? (l(), n(g, {
				key: 2,
				icon: "search",
				title: f(A)("search.emptyTitle"),
				description: f(A)("search.emptyDescription")
			}, null, 8, ["title", "description"])) : er.value ? (l(), n(g, {
				key: 3,
				icon: "film",
				title: f(A)("search.noResultsTitle", { query: M.value }),
				description: f(A)("search.noResultsDescription")
			}, null, 8, ["title", "description"])) : U.value ? (l(), i(e, { key: 4 }, [rr.value ? (l(), i("p", w, d(ir.value), 1)) : r("", !0), (l(!0), i(e, null, re(or.value, (e) => (l(), i("section", {
				key: e.key,
				class: "search-section",
				"aria-labelledby": `search-section-${e.key}`
			}, [a("h2", {
				id: `search-section-${e.key}`,
				class: "search-section__title"
			}, d(e.title), 9, cn), s(de, {
				items: e.items,
				"can-match": f(k).isAdmin,
				onPlay: dr,
				onInfo: ei,
				onWatchlist: X,
				onMarkWatched: ti,
				onMatch: q,
				onRefresh: q,
				onEditMetadata: q,
				onExploreData: f(lr),
				onChoosePoster: ni,
				onRemove: ii
			}, null, 8, [
				"items",
				"can-match",
				"onExploreData"
			])], 8, sn))), 128))], 64)) : r("", !0),
			f(k).isAdmin ? (l(), n(et, {
				key: 5,
				modelValue: G.value,
				"onUpdate:modelValue": c[3] ||= (e) => G.value = e,
				item: W.value,
				onApplied: ur
			}, null, 8, ["modelValue", "item"])) : r("", !0),
			f(k).isAdmin ? (l(), n(tt, {
				key: 6,
				modelValue: f(K),
				"onUpdate:modelValue": c[4] ||= (e) => te(K) ? K.value = e : null,
				item: f(cr)
			}, null, 8, ["modelValue", "item"])) : r("", !0),
			f(k).isAdmin ? (l(), n(rt, {
				key: 7,
				modelValue: Z.value,
				"onUpdate:modelValue": c[5] ||= (e) => Z.value = e,
				item: Q.value,
				onApplied: ri
			}, null, 8, ["modelValue", "item"])) : r("", !0),
			s(it, {
				open: $.value !== null,
				message: $.value ? f(A)("browse.removeConfirm", { name: $.value.name }) : "",
				"confirm-label": f(A)("itemActions.remove"),
				danger: "",
				"onUpdate:open": c[6] ||= (e) => {
					e || ($.value = null);
				},
				onConfirm: ai
			}, null, 8, [
				"open",
				"message",
				"confirm-label"
			])
		], 512));
	}
}), [["__scopeId", "data-v-353520de"]]);
export { T as default };

//# sourceMappingURL=SearchPage-Dxde9Jja.js.map