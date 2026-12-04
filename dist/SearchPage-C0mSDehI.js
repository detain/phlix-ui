import { n as e } from "./useApiBase-DXTBY90j.js";
import { n as t } from "./ThumbRating-BKkXTWf5.js";
import { r as n } from "./useProfileStore-CHrYAzCR.js";
import { t as r } from "./MediaGrid-D4JwH9xI.js";
import { t as i } from "./MetadataMatchModal-C1hDweLP.js";
import { n as ee, t as te } from "./useItemInspector-BgncqcNW.js";
import { t as ne } from "./PosterPicker-CPQOkp6G.js";
import { t as re } from "./ConfirmDialog-DAsplYkB.js";
import { t as a } from "./EmptyState-CSOPsLyB.js";
import { t as o } from "./Button-CwZhd4pO.js";
import { t as ie } from "./Spinner-CftQ87Tn.js";
import { t as ae } from "./useToastStore-C4gUSEOn.js";
import { t as oe } from "./useAuthStore-BK7z761w.js";
import { a as se } from "./usePlayerStore-D92xJDuV.js";
import { r as ce } from "./useResolvePlayable-C1Fgbq2a.js";
import { n as le, r as s, t as ue } from "./wireErrors-Bk26I41o.js";
import { t as c } from "./client-Bt3HbM1L.js";
import { n as de } from "./useMessages-Cv_c630o.js";
import { n as fe } from "./debounce-BnRz-bwe.js";
import { f as l } from "./messages-otwvvF1J.js";
import { Fragment as u, computed as d, createBlock as f, createCommentVNode as p, createElementBlock as m, createElementVNode as h, createTextVNode as g, createVNode as _, defineComponent as v, inject as pe, isRef as me, onMounted as he, openBlock as y, ref as b, renderList as ge, toDisplayString as x, unref as S, vModelText as _e, watch as C, withCtx as w, withDirectives as ve, withModifiers as ye } from "vue";
import { useRoute as be, useRouter as xe } from "vue-router";
// src/pages/searchErrors.ts
function Se(e, t, n) {
	return le(e, {
		title: "Search failed",
		description: t
	}, n);
}
// src/pages/SearchPage.vue?vue&type=script&setup=true&lang.ts
var Ce = { class: "search-header" }, we = { class: "search-title" }, Te = [
	"aria-label",
	"placeholder",
	"autofocus"
], Ee = {
	key: 0,
	class: "search-loading"
}, De = {
	key: 0,
	class: "search-cap-notice"
}, Oe = ["aria-labelledby"], ke = ["id"], T = /*#__PURE__*/ l(/* @__PURE__ */ v({
	__name: "SearchPage",
	setup(le) {
		let l = be(), v = xe(), T = e(), E = pe("phlixConfig", null), D = t(), O = ae(), k = oe(), Ae = n(), je = se(), { t: A } = de(), j = typeof window > "u" || typeof window.matchMedia != "function" || window.matchMedia("(pointer: fine)").matches || window.matchMedia("(any-pointer: fine)").matches, M = b(""), N = b([]), P = b(null), F = b(!1), I = b(null), L = b(!1), R = fe(() => {
			M.value.trim() === "" ? v.replace({ query: {} }) : v.replace({ query: { q: M.value.trim() } }), B();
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
					let r = await new c({ baseUrl: T.value }).get("/api/v1/media/search", { q: e }, t?.signal);
					if (n()) return;
					N.value = r.items ?? [], P.value = typeof r.total == "number" && Number.isFinite(r.total) ? r.total : null, N.value.forEach((e) => D.hydrate(e));
				} catch (e) {
					if (n() || X(e)) return;
					I.value = Se(ue(e), s(e, A("search.requestFailed"), E?.locale), E?.locale), N.value = [], P.value = null;
				} finally {
					n() || (F.value = !1);
				}
			}
		}
		let V = b(null), H = b(null);
		he(() => {
			let e = l.query.q, t = Array.isArray(e) ? e[0] : e, n = typeof t == "string" ? t : "";
			M.value = n, j && V.value?.focus(), n.trim() !== "" && B();
		}), C(() => l.query.q, (e) => {
			let t = Array.isArray(e) ? e[0] : e, n = typeof t == "string" ? t : "";
			n !== M.value && (M.value = n, B());
		}), C(() => Ae.epoch, () => {
			M.value.trim() !== "" && B();
		});
		let Me = d(() => L.value && !F.value && N.value.length === 0 && I.value === null), U = d(() => L.value && !F.value && N.value.length > 0), Ne = d(() => !L.value && M.value.trim() === ""), Pe = d(() => L.value && I.value !== null), Fe = d(() => P.value !== null && N.value.length < P.value), Ie = d(() => P.value === null ? "" : A("search.showingOf", {
			shown: N.value.length.toLocaleString(),
			total: P.value.toLocaleString()
		})), Le = [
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
		], Re = d(() => {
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
			for (let r of Le) {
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
		function ze(e) {
			if (j || e.key !== "ArrowDown" || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || !U.value) return;
			let t = H.value?.querySelector(".media-card__link");
			t && (e.preventDefault(), t.focus());
		}
		let W = b(null), G = b(!1), { inspectorItem: Be, inspectorOpen: K, openInspector: Ve } = te();
		function q(e) {
			W.value = e, G.value = !0;
		}
		function He(e) {
			N.value = N.value.map((t) => t.id === e.id ? e : t), O.success(A("library.metadataUpdated", { name: e.name }));
		}
		function J(e, t) {
			v.push({
				name: e,
				params: { id: t }
			}).catch(() => {});
		}
		let Y = null;
		function X(e) {
			return typeof e == "object" && !!e && e.name === "AbortError";
		}
		async function Ue(e) {
			Y?.abort();
			let t = typeof AbortController < "u" ? new AbortController() : null;
			Y = t;
			let n = () => t !== Y;
			try {
				let r = new c({ baseUrl: T.value }), i = await ce(r, T.value, e, je.resumeMap, t?.signal);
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
		function We(e) {
			v.hasRoute("media") ? J("media", e.id) : O.info(A("common.detailsUnavailable", { name: e.name }));
		}
		function Ge(e) {
			D.isFavorite(e.id) ? O.success(A("itemActions.addedToList", { name: e.name })) : O.info(A("itemActions.removedFromList", { name: e.name }));
		}
		function Ke(e) {
			D.isWatched(e.id) ? O.success(A("library.markedWatched", { name: e.name })) : O.info(A("library.markedUnwatched", { name: e.name }));
		}
		let Z = b(!1), Q = b(null);
		function qe(e) {
			Q.value = e, Z.value = !0;
		}
		function Je(e) {
			N.value = N.value.map((t) => t.id === e.id ? e : t), O.success(A("library.posterUpdated", { name: e.name }));
		}
		let $ = b(null);
		function Ye(e) {
			$.value = e;
		}
		async function Xe() {
			let e = $.value;
			if ($.value = null, e) try {
				await new c({ baseUrl: T.value }).deleteMediaItem(e.id), N.value = N.value.filter((t) => t.id !== e.id), O.success(A("library.itemRemoved", { name: e.name }));
			} catch (t) {
				O.error(A("library.itemRemoveFailed", { name: e.name }), { message: s(t, A("library.unknownError"), E?.locale) });
			}
		}
		return (e, t) => (y(), m("div", {
			ref_key: "rootRef",
			ref: H,
			class: "search-page"
		}, [
			h("header", Ce, [h("h1", we, x(S(A)("search.title")), 1), h("form", {
				class: "search-form",
				onSubmit: t[2] ||= ye((...e) => S(R) && S(R)(...e), ["prevent"])
			}, [ve(h("input", {
				ref_key: "inputRef",
				ref: V,
				"onUpdate:modelValue": t[0] ||= (e) => M.value = e,
				type: "search",
				name: "q",
				dir: "auto",
				"aria-label": S(A)("search.inputLabel"),
				placeholder: S(A)("search.inputPlaceholder"),
				class: "search-input",
				autocomplete: "off",
				autofocus: S(j),
				onInput: t[1] ||= (...e) => S(R) && S(R)(...e),
				onKeydown: ze
			}, null, 40, Te), [[_e, M.value]]), _(o, {
				type: "submit",
				variant: "solid"
			}, {
				default: w(() => [g(x(S(A)("search.submit")), 1)]),
				_: 1
			})], 32)]),
			F.value ? (y(), m("div", Ee, [_(ie, { label: S(A)("search.searching") }, null, 8, ["label"])])) : Pe.value ? (y(), f(a, {
				key: 1,
				icon: "alert",
				title: I.value?.title ?? S(A)("search.failedTitle"),
				description: I.value?.description
			}, {
				actions: w(() => [_(o, {
					variant: "solid",
					size: "sm",
					onClick: B
				}, {
					default: w(() => [g(x(S(A)("common.retry")), 1)]),
					_: 1
				})]),
				_: 1
			}, 8, ["title", "description"])) : Ne.value ? (y(), f(a, {
				key: 2,
				icon: "search",
				title: S(A)("search.emptyTitle"),
				description: S(A)("search.emptyDescription")
			}, null, 8, ["title", "description"])) : Me.value ? (y(), f(a, {
				key: 3,
				icon: "film",
				title: S(A)("search.noResultsTitle", { query: M.value }),
				description: S(A)("search.noResultsDescription")
			}, null, 8, ["title", "description"])) : U.value ? (y(), m(u, { key: 4 }, [Fe.value ? (y(), m("p", De, x(Ie.value), 1)) : p("", !0), (y(!0), m(u, null, ge(Re.value, (e) => (y(), m("section", {
				key: e.key,
				class: "search-section",
				"aria-labelledby": `search-section-${e.key}`
			}, [h("h2", {
				id: `search-section-${e.key}`,
				class: "search-section__title"
			}, x(e.title), 9, ke), _(r, {
				items: e.items,
				"can-match": S(k).isAdmin,
				onPlay: Ue,
				onInfo: We,
				onWatchlist: Ge,
				onMarkWatched: Ke,
				onMatch: q,
				onRefresh: q,
				onEditMetadata: q,
				onExploreData: S(Ve),
				onChoosePoster: qe,
				onRemove: Ye
			}, null, 8, [
				"items",
				"can-match",
				"onExploreData"
			])], 8, Oe))), 128))], 64)) : p("", !0),
			S(k).isAdmin ? (y(), f(i, {
				key: 5,
				modelValue: G.value,
				"onUpdate:modelValue": t[3] ||= (e) => G.value = e,
				item: W.value,
				onApplied: He
			}, null, 8, ["modelValue", "item"])) : p("", !0),
			S(k).isAdmin ? (y(), f(ee, {
				key: 6,
				modelValue: S(K),
				"onUpdate:modelValue": t[4] ||= (e) => me(K) ? K.value = e : null,
				item: S(Be)
			}, null, 8, ["modelValue", "item"])) : p("", !0),
			S(k).isAdmin ? (y(), f(ne, {
				key: 7,
				modelValue: Z.value,
				"onUpdate:modelValue": t[5] ||= (e) => Z.value = e,
				item: Q.value,
				onApplied: Je
			}, null, 8, ["modelValue", "item"])) : p("", !0),
			_(re, {
				open: $.value !== null,
				message: $.value ? S(A)("browse.removeConfirm", { name: $.value.name }) : "",
				"confirm-label": S(A)("itemActions.remove"),
				danger: "",
				"onUpdate:open": t[6] ||= (e) => {
					e || ($.value = null);
				},
				onConfirm: Xe
			}, null, 8, [
				"open",
				"message",
				"confirm-label"
			])
		], 512));
	}
}), [["__scopeId", "data-v-7c8363c2"]]);
export { T as default };

//# sourceMappingURL=SearchPage-C0mSDehI.js.map