import { n as e } from "./useApiBase-DXTBY90j.js";
import { n as t } from "./ThumbRating-CxyikE7U.js";
import { r as n } from "./useProfileStore-8GyawqXu.js";
import { t as r } from "./MediaGrid-CAqjJB5x.js";
import { t as i } from "./MetadataMatchModal-BpaLmuj4.js";
import { n as a, t as ee } from "./useItemInspector-BENISMEc.js";
import { t as te } from "./PosterPicker-DDjGyoDu.js";
import { t as ne } from "./ConfirmDialog-iuaHVvi_.js";
import { t as o } from "./EmptyState-Bb6NljWZ.js";
import { t as s } from "./Button-BL2R8l_1.js";
import { t as re } from "./Spinner-Z5mLjZNW.js";
import { t as ie } from "./useToastStore-C4gUSEOn.js";
import { t as ae } from "./useAuthStore-CjJyGxR_.js";
import { a as oe } from "./usePlayerStore-D92xJDuV.js";
import { r as se } from "./useResolvePlayable-C1Fgbq2a.js";
import { n as ce, r as c, t as le } from "./wireErrors-IWJvig7q.js";
import { t as l } from "./client-WlRfSKmL.js";
import { n as ue } from "./useMessages-BB_tWzWy.js";
import { n as de } from "./debounce-BnRz-bwe.js";
import { f as u } from "./messages-DJWXoUr6.js";
import { Fragment as fe, computed as d, createBlock as f, createCommentVNode as p, createElementBlock as m, createElementVNode as h, createTextVNode as g, createVNode as _, defineComponent as v, inject as pe, isRef as me, onMounted as he, openBlock as y, ref as b, toDisplayString as x, unref as S, vModelText as ge, watch as C, withCtx as w, withDirectives as _e, withModifiers as ve } from "vue";
import { useRoute as ye, useRouter as be } from "vue-router";
// src/pages/searchErrors.ts
function xe(e, t, n) {
	return ce(e, {
		title: "Search failed",
		description: t
	}, n);
}
// src/pages/SearchPage.vue?vue&type=script&setup=true&lang.ts
var Se = { class: "search-header" }, Ce = { class: "search-title" }, we = [
	"aria-label",
	"placeholder",
	"autofocus"
], Te = {
	key: 0,
	class: "search-loading"
}, Ee = {
	key: 0,
	class: "search-cap-notice"
}, T = /*#__PURE__*/ u(/* @__PURE__ */ v({
	__name: "SearchPage",
	setup(ce) {
		let u = ye(), v = be(), T = e(), E = pe("phlixConfig", null), D = t(), O = ie(), k = ae(), De = n(), Oe = oe(), { t: A } = ue(), j = typeof window > "u" || typeof window.matchMedia != "function" || window.matchMedia("(pointer: fine)").matches || window.matchMedia("(any-pointer: fine)").matches, M = b(""), N = b([]), P = b(null), F = b(!1), I = b(null), L = b(!1), R = de(() => {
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
					let r = await new l({ baseUrl: T.value }).get("/api/v1/media/search", { q: e }, t?.signal);
					if (n()) return;
					N.value = r.items ?? [], P.value = typeof r.total == "number" && Number.isFinite(r.total) ? r.total : null, N.value.forEach((e) => D.hydrate(e));
				} catch (e) {
					if (n() || X(e)) return;
					I.value = xe(le(e), c(e, A("search.requestFailed"), E?.locale), E?.locale), N.value = [], P.value = null;
				} finally {
					n() || (F.value = !1);
				}
			}
		}
		let V = b(null), H = b(null);
		he(() => {
			let e = u.query.q, t = Array.isArray(e) ? e[0] : e, n = typeof t == "string" ? t : "";
			M.value = n, j && V.value?.focus(), n.trim() !== "" && B();
		}), C(() => u.query.q, (e) => {
			let t = Array.isArray(e) ? e[0] : e, n = typeof t == "string" ? t : "";
			n !== M.value && (M.value = n, B());
		}), C(() => De.epoch, () => {
			M.value.trim() !== "" && B();
		});
		let ke = d(() => L.value && !F.value && N.value.length === 0 && I.value === null), U = d(() => L.value && !F.value && N.value.length > 0), Ae = d(() => !L.value && M.value.trim() === ""), je = d(() => L.value && I.value !== null), Me = d(() => P.value !== null && N.value.length < P.value), Ne = d(() => P.value === null ? "" : A("search.showingOf", {
			shown: N.value.length.toLocaleString(),
			total: P.value.toLocaleString()
		}));
		function Pe(e) {
			if (j || e.key !== "ArrowDown" || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || !U.value) return;
			let t = H.value?.querySelector(".media-card__link");
			t && (e.preventDefault(), t.focus());
		}
		let W = b(null), G = b(!1), { inspectorItem: Fe, inspectorOpen: K, openInspector: Ie } = ee();
		function q(e) {
			W.value = e, G.value = !0;
		}
		function Le(e) {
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
		async function Re(e) {
			Y?.abort();
			let t = typeof AbortController < "u" ? new AbortController() : null;
			Y = t;
			let n = () => t !== Y;
			try {
				let r = new l({ baseUrl: T.value }), i = await se(r, T.value, e, Oe.resumeMap, t?.signal);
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
		function ze(e) {
			v.hasRoute("media") ? J("media", e.id) : O.info(A("common.detailsUnavailable", { name: e.name }));
		}
		function Be(e) {
			D.isFavorite(e.id) ? O.success(A("itemActions.addedToList", { name: e.name })) : O.info(A("itemActions.removedFromList", { name: e.name }));
		}
		function Ve(e) {
			D.isWatched(e.id) ? O.success(A("library.markedWatched", { name: e.name })) : O.info(A("library.markedUnwatched", { name: e.name }));
		}
		let Z = b(!1), Q = b(null);
		function He(e) {
			Q.value = e, Z.value = !0;
		}
		function Ue(e) {
			N.value = N.value.map((t) => t.id === e.id ? e : t), O.success(A("library.posterUpdated", { name: e.name }));
		}
		let $ = b(null);
		function We(e) {
			$.value = e;
		}
		async function Ge() {
			let e = $.value;
			if ($.value = null, e) try {
				await new l({ baseUrl: T.value }).deleteMediaItem(e.id), N.value = N.value.filter((t) => t.id !== e.id), O.success(A("library.itemRemoved", { name: e.name }));
			} catch (t) {
				O.error(A("library.itemRemoveFailed", { name: e.name }), { message: c(t, A("library.unknownError"), E?.locale) });
			}
		}
		return (e, t) => (y(), m("div", {
			ref_key: "rootRef",
			ref: H,
			class: "search-page"
		}, [
			h("header", Se, [h("h1", Ce, x(S(A)("search.title")), 1), h("form", {
				class: "search-form",
				onSubmit: t[2] ||= ve((...e) => S(R) && S(R)(...e), ["prevent"])
			}, [_e(h("input", {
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
				onKeydown: Pe
			}, null, 40, we), [[ge, M.value]]), _(s, {
				type: "submit",
				variant: "solid"
			}, {
				default: w(() => [g(x(S(A)("search.submit")), 1)]),
				_: 1
			})], 32)]),
			F.value ? (y(), m("div", Te, [_(re, { label: S(A)("search.searching") }, null, 8, ["label"])])) : je.value ? (y(), f(o, {
				key: 1,
				icon: "alert",
				title: I.value?.title ?? S(A)("search.failedTitle"),
				description: I.value?.description
			}, {
				actions: w(() => [_(s, {
					variant: "solid",
					size: "sm",
					onClick: B
				}, {
					default: w(() => [g(x(S(A)("common.retry")), 1)]),
					_: 1
				})]),
				_: 1
			}, 8, ["title", "description"])) : Ae.value ? (y(), f(o, {
				key: 2,
				icon: "search",
				title: S(A)("search.emptyTitle"),
				description: S(A)("search.emptyDescription")
			}, null, 8, ["title", "description"])) : ke.value ? (y(), f(o, {
				key: 3,
				icon: "film",
				title: S(A)("search.noResultsTitle", { query: M.value }),
				description: S(A)("search.noResultsDescription")
			}, null, 8, ["title", "description"])) : U.value ? (y(), m(fe, { key: 4 }, [Me.value ? (y(), m("p", Ee, x(Ne.value), 1)) : p("", !0), _(r, {
				items: N.value,
				total: P.value,
				"can-match": S(k).isAdmin,
				onPlay: Re,
				onInfo: ze,
				onWatchlist: Be,
				onMarkWatched: Ve,
				onMatch: q,
				onRefresh: q,
				onEditMetadata: q,
				onExploreData: S(Ie),
				onChoosePoster: He,
				onRemove: We
			}, null, 8, [
				"items",
				"total",
				"can-match",
				"onExploreData"
			])], 64)) : p("", !0),
			S(k).isAdmin ? (y(), f(i, {
				key: 5,
				modelValue: G.value,
				"onUpdate:modelValue": t[3] ||= (e) => G.value = e,
				item: W.value,
				onApplied: Le
			}, null, 8, ["modelValue", "item"])) : p("", !0),
			S(k).isAdmin ? (y(), f(a, {
				key: 6,
				modelValue: S(K),
				"onUpdate:modelValue": t[4] ||= (e) => me(K) ? K.value = e : null,
				item: S(Fe)
			}, null, 8, ["modelValue", "item"])) : p("", !0),
			S(k).isAdmin ? (y(), f(te, {
				key: 7,
				modelValue: Z.value,
				"onUpdate:modelValue": t[5] ||= (e) => Z.value = e,
				item: Q.value,
				onApplied: Ue
			}, null, 8, ["modelValue", "item"])) : p("", !0),
			_(ne, {
				open: $.value !== null,
				message: $.value ? S(A)("browse.removeConfirm", { name: $.value.name }) : "",
				"confirm-label": S(A)("itemActions.remove"),
				danger: "",
				"onUpdate:open": t[6] ||= (e) => {
					e || ($.value = null);
				},
				onConfirm: Ge
			}, null, 8, [
				"open",
				"message",
				"confirm-label"
			])
		], 512));
	}
}), [["__scopeId", "data-v-0bbffa14"]]);
export { T as default };

//# sourceMappingURL=SearchPage-DsmFO-Xs.js.map