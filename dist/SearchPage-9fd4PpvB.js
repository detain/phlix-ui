import { Fragment as e, computed as t, createBlock as n, createCommentVNode as r, createElementBlock as i, createElementVNode as a, createTextVNode as o, createVNode as s, defineComponent as c, inject as ee, isRef as te, onMounted as l, openBlock as u, ref as d, renderList as ne, toDisplayString as f, unref as p, vModelText as re, watch as m, withCtx as h, withDirectives as g, withModifiers as ie } from "vue";
import { useRoute as ae, useRouter as oe } from "vue-router";
import { n as se } from "./useApiBase-BXD5Hbq6.js";
import { t as ce } from "./useUserItemDataStore-ClS2Xnsg.js";
import { r as le } from "./useProfileStore-shQ9t3HO.js";
import { t as ue } from "./MediaGrid-CpCyMhrR.js";
import { t as de } from "./MetadataMatchModal-Cki4dB6O.js";
import { n as et, t as tt } from "./useItemInspector-D7kQnQFD.js";
import { t as nt } from "./PosterPicker-j-K06pye.js";
import { t as rt } from "./ConfirmDialog-DqzM_oMm.js";
import { t as _ } from "./EmptyState-C0b6xKuh.js";
import { t as v } from "./Button-CvISsL1K.js";
import { t as it } from "./Spinner-CoXmt1Qo.js";
import { t as at } from "./useToastStore-C-q9iRWV.js";
import { r as ot } from "./useAuthStore-DePrAjea.js";
import { o as st } from "./usePlayerStore-C6VYyGem.js";
import { r as ct } from "./useResolvePlayable-ICjLcyyf.js";
import { n as y, r as b, t as lt } from "./wireErrors-5kOR09Rr.js";
import { t as x } from "./client-8Rvw_Gil.js";
import { n as ut } from "./useMessages-DQ3mfOpP.js";
import { n as dt } from "./debounce-Cz3OzTuk.js";
import { t as S } from "./focusable-ZipMrs2x.js";
import { t as C } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
// src/pages/searchErrors.ts
function en(e, t, n) {
	return y(e, {
		title: "Search failed",
		description: t
	}, n);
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
}, w = ["aria-labelledby"], sn = ["id"], T = /*#__PURE__*/ C(/* @__PURE__ */ c({
	__name: "SearchPage",
	setup(c) {
		let y = ae(), C = oe(), T = se(), E = ee("phlixConfig", null), D = ce(), O = at(), k = ot(), cn = le(), ln = st(), { t: A } = ut(), j = typeof window > "u" || typeof window.matchMedia != "function" || window.matchMedia("(pointer: fine)").matches || window.matchMedia("(any-pointer: fine)").matches, M = d(""), N = d([]), P = d(null), F = d(!1), I = d(null), L = d(!1), R = dt(() => {
			M.value.trim() === "" ? C.replace({ query: {} }) : C.replace({ query: { q: M.value.trim() } }), B();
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
					let r = await new x({ baseUrl: T.value }).get("/api/v1/media/search", { q: e }, t?.signal);
					if (n()) return;
					N.value = r.items ?? [], P.value = typeof r.total == "number" && Number.isFinite(r.total) ? r.total : null, N.value.forEach((e) => D.hydrate(e));
				} catch (e) {
					if (n() || X(e)) return;
					I.value = en(lt(e), b(e, A("search.requestFailed"), E?.locale), E?.locale), N.value = [], P.value = null;
				} finally {
					n() || (F.value = !1);
				}
			}
		}
		let V = d(null), H = d(null);
		l(() => {
			let e = y.query.q, t = Array.isArray(e) ? e[0] : e, n = typeof t == "string" ? t : "";
			M.value = n, j && V.value?.focus(), n.trim() !== "" && B();
		}), m(() => y.query.q, (e) => {
			let t = Array.isArray(e) ? e[0] : e, n = typeof t == "string" ? t : "";
			n !== M.value && (M.value = n, B());
		}), m(() => cn.epoch, () => {
			M.value.trim() !== "" && B();
		});
		let un = t(() => L.value && !F.value && N.value.length === 0 && I.value === null), U = t(() => L.value && !F.value && N.value.length > 0), dn = t(() => !L.value && M.value.trim() === ""), er = t(() => L.value && I.value !== null), tr = t(() => P.value !== null && N.value.length < P.value), nr = t(() => P.value === null ? "" : A("search.showingOf", {
			shown: N.value.length.toLocaleString(),
			total: P.value.toLocaleString()
		})), rr = [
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
		], ir = t(() => {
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
			for (let r of rr) {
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
		function ar(e) {
			if (j || e.key !== "ArrowDown" || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || !U.value) return;
			let t = H.value?.querySelector(".media-card__link");
			t && (e.preventDefault(), t.focus());
		}
		let W = d(null), G = d(!1), { inspectorItem: or, inspectorOpen: K, openInspector: sr } = tt();
		function q(e) {
			W.value = e, G.value = !0;
		}
		function cr(e) {
			N.value = N.value.map((t) => t.id === e.id ? e : t), O.success(A("library.metadataUpdated", { name: e.name }));
		}
		function J(e, t) {
			C.push({
				name: e,
				params: { id: t }
			}).catch(() => {});
		}
		let Y = null;
		function X(e) {
			return typeof e == "object" && !!e && e.name === "AbortError";
		}
		async function lr(e) {
			Y?.abort();
			let t = typeof AbortController < "u" ? new AbortController() : null;
			Y = t;
			let n = () => t !== Y;
			try {
				let r = new x({ baseUrl: T.value }), i = await ct(r, T.value, e, ln.resumeMap, t?.signal);
				if (n()) return;
				if (!i) {
					O.info(A("library.nothingToPlay"));
					return;
				}
				J("player", i.id);
			} catch (e) {
				if (n() || X(e)) return;
				O.info(A("library.nothingToPlay"));
			}
		}
		function ur(e) {
			C.hasRoute("media") ? J("media", e.id) : O.info(A("common.detailsUnavailable", { name: e.name }));
		}
		function dr(e) {
			D.isFavorite(e.id) ? O.success(A("itemActions.addedToList", { name: e.name })) : O.info(A("itemActions.removedFromList", { name: e.name }));
		}
		function ei(e) {
			D.isWatched(e.id) ? O.success(A("library.markedWatched", { name: e.name })) : O.info(A("library.markedUnwatched", { name: e.name }));
		}
		let Z = d(!1), Q = d(null);
		function ti(e) {
			Q.value = e, Z.value = !0;
		}
		function ni(e) {
			N.value = N.value.map((t) => t.id === e.id ? e : t), O.success(A("library.posterUpdated", { name: e.name }));
		}
		let $ = d(null);
		function ri(e) {
			$.value = e;
		}
		async function ii() {
			let e = $.value;
			if ($.value = null, e) try {
				await new x({ baseUrl: T.value }).deleteMediaItem(e.id), N.value = N.value.filter((t) => t.id !== e.id), O.success(A("library.itemRemoved", { name: e.name }));
			} catch (t) {
				O.error(A("library.itemRemoveFailed", { name: e.name }), { message: b(t, A("library.unknownError"), E?.locale) });
			}
		}
		return (t, c) => (u(), i("div", {
			ref_key: "rootRef",
			ref: H,
			class: "search-page"
		}, [
			a("header", tn, [a("h1", nn, f(p(A)("search.title")), 1), a("form", {
				class: "search-form",
				onSubmit: c[2] ||= ie((...e) => p(R) && p(R)(...e), ["prevent"])
			}, [g(a("input", {
				ref_key: "inputRef",
				ref: V,
				"onUpdate:modelValue": c[0] ||= (e) => M.value = e,
				type: "search",
				name: "q",
				dir: "auto",
				"aria-label": p(A)("search.inputLabel"),
				placeholder: p(A)("search.inputPlaceholder"),
				class: "search-input",
				autocomplete: "off",
				autofocus: p(j),
				onInput: c[1] ||= (...e) => p(R) && p(R)(...e),
				onKeydown: ar
			}, null, 40, rn), [[re, M.value], [p(S), {
				group: "search",
				order: 0
			}]]), g((u(), n(v, {
				type: "submit",
				variant: "solid"
			}, {
				default: h(() => [o(f(p(A)("search.submit")), 1)]),
				_: 1
			})), [[p(S), {
				group: "search",
				order: 1
			}]])], 32)]),
			F.value ? (u(), i("div", an, [s(it, { label: p(A)("search.searching") }, null, 8, ["label"])])) : er.value ? (u(), n(_, {
				key: 1,
				icon: "alert",
				title: I.value?.title ?? p(A)("search.failedTitle"),
				description: I.value?.description,
				role: "alert"
			}, {
				actions: h(() => [s(v, {
					variant: "solid",
					size: "sm",
					onClick: B
				}, {
					default: h(() => [o(f(p(A)("common.retry")), 1)]),
					_: 1
				})]),
				_: 1
			}, 8, ["title", "description"])) : dn.value ? (u(), n(_, {
				key: 2,
				icon: "search",
				title: p(A)("search.emptyTitle"),
				description: p(A)("search.emptyDescription")
			}, null, 8, ["title", "description"])) : un.value ? (u(), n(_, {
				key: 3,
				icon: "film",
				title: p(A)("search.noResultsTitle", { query: M.value }),
				description: p(A)("search.noResultsDescription")
			}, null, 8, ["title", "description"])) : U.value ? (u(), i(e, { key: 4 }, [tr.value ? (u(), i("p", on, f(nr.value), 1)) : r("", !0), (u(!0), i(e, null, ne(ir.value, (e) => (u(), i("section", {
				key: e.key,
				class: "search-section",
				"aria-labelledby": `search-section-${e.key}`
			}, [a("h2", {
				id: `search-section-${e.key}`,
				class: "search-section__title"
			}, f(e.title), 9, sn), s(ue, {
				items: e.items,
				"can-match": p(k).isAdmin,
				onPlay: lr,
				onInfo: ur,
				onWatchlist: dr,
				onMarkWatched: ei,
				onMatch: q,
				onRefresh: q,
				onEditMetadata: q,
				onExploreData: p(sr),
				onChoosePoster: ti,
				onRemove: ri
			}, null, 8, [
				"items",
				"can-match",
				"onExploreData"
			])], 8, w))), 128))], 64)) : r("", !0),
			p(k).isAdmin ? (u(), n(de, {
				key: 5,
				modelValue: G.value,
				"onUpdate:modelValue": c[3] ||= (e) => G.value = e,
				item: W.value,
				onApplied: cr
			}, null, 8, ["modelValue", "item"])) : r("", !0),
			p(k).isAdmin ? (u(), n(et, {
				key: 6,
				modelValue: p(K),
				"onUpdate:modelValue": c[4] ||= (e) => te(K) ? K.value = e : null,
				item: p(or)
			}, null, 8, ["modelValue", "item"])) : r("", !0),
			p(k).isAdmin ? (u(), n(nt, {
				key: 7,
				modelValue: Z.value,
				"onUpdate:modelValue": c[5] ||= (e) => Z.value = e,
				item: Q.value,
				onApplied: ni
			}, null, 8, ["modelValue", "item"])) : r("", !0),
			s(rt, {
				open: $.value !== null,
				message: $.value ? p(A)("browse.removeConfirm", { name: $.value.name }) : "",
				"confirm-label": p(A)("itemActions.remove"),
				danger: "",
				"onUpdate:open": c[6] ||= (e) => {
					e || ($.value = null);
				},
				onConfirm: ii
			}, null, 8, [
				"open",
				"message",
				"confirm-label"
			])
		], 512));
	}
}), [["__scopeId", "data-v-255e4879"]]);
export { T as default };

//# sourceMappingURL=SearchPage-9fd4PpvB.js.map