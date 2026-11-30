import { n as e } from "./useApiBase-DXTBY90j.js";
import { n as t } from "./ThumbRating-BFWzYj_r.js";
import { t as n } from "./MediaGrid-D4HIp1JE.js";
import { t as r } from "./MetadataMatchModal-DdneUpi9.js";
import { n as i, t as ee } from "./useItemInspector-DInKEp76.js";
import { t as te } from "./PosterPicker-CbDufhop.js";
import { t as ne } from "./ConfirmDialog-y39Im-hn.js";
import { t as a } from "./EmptyState-DjfWh3kt.js";
import { t as o } from "./Button-BQPTR6UK.js";
import { t as re } from "./Spinner-XA4pl2pG.js";
import { t as ie } from "./useToastStore-C4gUSEOn.js";
import { t as ae } from "./useAuthStore-D9AUzvBI.js";
import { a as oe } from "./usePlayerStore-02-VMJgj.js";
import { r as se } from "./useResolvePlayable-C1Fgbq2a.js";
import { n as ce, r as le, t as ue } from "./wireErrors-BkDu4Iek.js";
import { E as de, t as s } from "./client-Uq9jxPhg.js";
import { n as c } from "./useMessages-C6kR2SzQ.js";
import { n as l } from "./debounce-BnRz-bwe.js";
import { n as u } from "./Icon-55iG1rR7.js";
import { Fragment as fe, computed as d, createBlock as f, createCommentVNode as p, createElementBlock as m, createElementVNode as h, createTextVNode as g, createVNode as _, defineComponent as v, inject as pe, isRef as me, onMounted as he, openBlock as y, ref as b, toDisplayString as ge, unref as x, vModelText as _e, watch as ve, withCtx as S, withDirectives as ye, withModifiers as C } from "vue";
import { useRoute as be, useRouter as xe } from "vue-router";
// src/pages/searchErrors.ts
function Se(e, t, n) {
	return ce(e, {
		title: "Search failed",
		description: t
	}, n);
}
// src/pages/SearchPage.vue?vue&type=script&setup=true&lang.ts
var Ce = { class: "search-header" }, we = ["aria-label", "autofocus"], Te = {
	key: 0,
	class: "search-loading"
}, Ee = {
	key: 0,
	class: "search-cap-notice"
}, w = /*#__PURE__*/ u(/* @__PURE__ */ v({
	__name: "SearchPage",
	setup(ce) {
		let u = be(), v = xe(), w = e(), T = pe("phlixConfig", null), E = t(), D = ie(), O = ae(), De = oe(), { t: k } = c(), A = typeof window > "u" || typeof window.matchMedia != "function" || window.matchMedia("(pointer: fine)").matches || window.matchMedia("(any-pointer: fine)").matches, j = b(""), M = b([]), N = b(null), P = b(!1), F = b(null), I = b(!1), L = l(() => {
			j.value.trim() === "" ? v.replace({ query: {} }) : v.replace({ query: { q: j.value.trim() } }), z();
		}, 300), R = null;
		async function z() {
			let e = j.value.trim();
			R?.abort();
			let t = typeof AbortController < "u" ? new AbortController() : null;
			R = t;
			let n = () => t !== R;
			if (e === "") M.value = [], N.value = null, I.value = !1, F.value = null, P.value = !1;
			else {
				I.value = !0, P.value = !0, F.value = null;
				try {
					let r = await new s({ baseUrl: w.value }).get("/api/v1/media/search", { q: e }, t?.signal);
					if (n()) return;
					M.value = r.items ?? [], N.value = typeof r.total == "number" && Number.isFinite(r.total) ? r.total : null, M.value.forEach((e) => E.hydrate(e));
				} catch (e) {
					if (n() || Y(e)) return;
					F.value = Se(ue(e), de(e), T?.locale), M.value = [], N.value = null;
				} finally {
					n() || (P.value = !1);
				}
			}
		}
		let B = b(null), V = b(null);
		he(() => {
			let e = u.query.q, t = Array.isArray(e) ? e[0] : e, n = typeof t == "string" ? t : "";
			j.value = n, A && B.value?.focus(), n.trim() !== "" && z();
		}), ve(() => u.query.q, (e) => {
			let t = Array.isArray(e) ? e[0] : e, n = typeof t == "string" ? t : "";
			n !== j.value && (j.value = n, z());
		});
		let Oe = d(() => I.value && !P.value && M.value.length === 0 && F.value === null), H = d(() => I.value && !P.value && M.value.length > 0), ke = d(() => !I.value && j.value.trim() === ""), Ae = d(() => I.value && F.value !== null), je = d(() => N.value !== null && M.value.length < N.value), Me = d(() => N.value === null ? "" : k("search.showingOf", {
			shown: M.value.length.toLocaleString(),
			total: N.value.toLocaleString()
		}));
		function Ne(e) {
			if (A || e.key !== "ArrowDown" || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || !H.value) return;
			let t = V.value?.querySelector(".media-card__link");
			t && (e.preventDefault(), t.focus());
		}
		let U = b(null), W = b(!1), { inspectorItem: Pe, inspectorOpen: G, openInspector: Fe } = ee();
		function K(e) {
			U.value = e, W.value = !0;
		}
		function Ie(e) {
			M.value = M.value.map((t) => t.id === e.id ? e : t), D.success(`Updated metadata for “${e.name}”.`);
		}
		function q(e, t) {
			v.push({
				name: e,
				params: { id: t }
			}).catch(() => {});
		}
		let J = null;
		function Y(e) {
			return typeof e == "object" && !!e && e.name === "AbortError";
		}
		async function Le(e) {
			J?.abort();
			let t = typeof AbortController < "u" ? new AbortController() : null;
			J = t;
			let n = () => t !== J;
			try {
				let r = new s({ baseUrl: w.value }), i = await se(r, w.value, e, De.resumeMap, t?.signal);
				if (n()) return;
				if (!i) {
					D.info(k("library.nothingToPlay"));
					return;
				}
				q("player", i.id);
			} catch (e) {
				if (n() || Y(e)) return;
				D.info(k("library.nothingToPlay"));
			}
		}
		function Re(e) {
			v.hasRoute("media") ? q("media", e.id) : D.info(k("common.detailsUnavailable", { name: e.name }));
		}
		function ze(e) {
			E.isFavorite(e.id) ? D.success(k("itemActions.addedToList", { name: e.name })) : D.info(k("itemActions.removedFromList", { name: e.name }));
		}
		function X(e) {
			E.isWatched(e.id) ? D.success(`Marked “${e.name}” as watched.`) : D.info(`Marked “${e.name}” as unwatched.`);
		}
		let Z = b(!1), Q = b(null);
		function Be(e) {
			Q.value = e, Z.value = !0;
		}
		function Ve(e) {
			M.value = M.value.map((t) => t.id === e.id ? e : t), D.success(`Updated poster for “${e.name}”.`);
		}
		let $ = b(null);
		function He(e) {
			$.value = e;
		}
		async function Ue() {
			let e = $.value;
			if ($.value = null, e) try {
				await new s({ baseUrl: w.value }).deleteMediaItem(e.id), M.value = M.value.filter((t) => t.id !== e.id), D.success(`Removed “${e.name}”.`);
			} catch (t) {
				D.error(`Failed to remove “${e.name}”.`, { message: le(t, "Unknown error", T?.locale) });
			}
		}
		return (e, t) => (y(), m("div", {
			ref_key: "rootRef",
			ref: V,
			class: "search-page"
		}, [
			h("header", Ce, [t[8] ||= h("h1", { class: "search-title" }, "Search", -1), h("form", {
				class: "search-form",
				onSubmit: t[2] ||= C((...e) => x(L) && x(L)(...e), ["prevent"])
			}, [ye(h("input", {
				ref_key: "inputRef",
				ref: B,
				"onUpdate:modelValue": t[0] ||= (e) => j.value = e,
				type: "search",
				name: "q",
				dir: "auto",
				"aria-label": x(k)("search.inputLabel"),
				placeholder: "Search movies, shows, music, books...",
				class: "search-input",
				autocomplete: "off",
				autofocus: x(A),
				onInput: t[1] ||= (...e) => x(L) && x(L)(...e),
				onKeydown: Ne
			}, null, 40, we), [[_e, j.value]]), _(o, {
				type: "submit",
				variant: "solid"
			}, {
				default: S(() => [...t[7] ||= [g(" Search ", -1)]]),
				_: 1
			})], 32)]),
			P.value ? (y(), m("div", Te, [_(re, { label: "Searching…" })])) : Ae.value ? (y(), f(a, {
				key: 1,
				icon: "alert",
				title: F.value?.title ?? "Search failed",
				description: F.value?.description
			}, {
				actions: S(() => [_(o, {
					variant: "solid",
					size: "sm",
					onClick: z
				}, {
					default: S(() => [...t[9] ||= [g("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["title", "description"])) : ke.value ? (y(), f(a, {
				key: 2,
				icon: "search",
				title: "Search your library",
				description: "Enter a query above to find movies, shows, music, books, and more."
			})) : Oe.value ? (y(), f(a, {
				key: 3,
				icon: "film",
				title: `No results for "${j.value}"`,
				description: "Try a different spelling or fewer words."
			}, null, 8, ["title"])) : H.value ? (y(), m(fe, { key: 4 }, [je.value ? (y(), m("p", Ee, ge(Me.value), 1)) : p("", !0), _(n, {
				items: M.value,
				total: N.value,
				"can-match": x(O).isAdmin,
				onPlay: Le,
				onInfo: Re,
				onWatchlist: ze,
				onMarkWatched: X,
				onMatch: K,
				onRefresh: K,
				onEditMetadata: K,
				onExploreData: x(Fe),
				onChoosePoster: Be,
				onRemove: He
			}, null, 8, [
				"items",
				"total",
				"can-match",
				"onExploreData"
			])], 64)) : p("", !0),
			x(O).isAdmin ? (y(), f(r, {
				key: 5,
				modelValue: W.value,
				"onUpdate:modelValue": t[3] ||= (e) => W.value = e,
				item: U.value,
				onApplied: Ie
			}, null, 8, ["modelValue", "item"])) : p("", !0),
			x(O).isAdmin ? (y(), f(i, {
				key: 6,
				modelValue: x(G),
				"onUpdate:modelValue": t[4] ||= (e) => me(G) ? G.value = e : null,
				item: x(Pe)
			}, null, 8, ["modelValue", "item"])) : p("", !0),
			x(O).isAdmin ? (y(), f(te, {
				key: 7,
				modelValue: Z.value,
				"onUpdate:modelValue": t[5] ||= (e) => Z.value = e,
				item: Q.value,
				onApplied: Ve
			}, null, 8, ["modelValue", "item"])) : p("", !0),
			_(ne, {
				open: $.value !== null,
				message: $.value ? `Remove “${$.value.name}” from the library? This cannot be undone.` : "",
				"confirm-label": "Remove",
				danger: "",
				"onUpdate:open": t[6] ||= (e) => {
					e || ($.value = null);
				},
				onConfirm: Ue
			}, null, 8, ["open", "message"])
		], 512));
	}
}), [["__scopeId", "data-v-fda7ebdc"]]);
export { w as default };

//# sourceMappingURL=SearchPage-Bgux9b5_.js.map