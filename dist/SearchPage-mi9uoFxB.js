import { n as e } from "./useApiBase-DXTBY90j.js";
import { n as t } from "./ThumbRating-D5eSM9y2.js";
import { t as n } from "./MediaGrid-DWBDmQux.js";
import { t as r } from "./MetadataMatchModal-OzTobYon.js";
import { n as i, t as a } from "./useItemInspector-87J8YIJt.js";
import { t as ee } from "./PosterPicker-KNdnPZny.js";
import { t as te } from "./ConfirmDialog-B15mtndj.js";
import { t as o } from "./EmptyState-DjfWh3kt.js";
import { t as s } from "./Button-BQPTR6UK.js";
import { t as ne } from "./Spinner-CABtt3yM.js";
import { t as re } from "./useToastStore-C4gUSEOn.js";
import { t as ie } from "./useAuthStore-BosnHI0H.js";
import { a as ae } from "./usePlayerStore-DLCeV7xv.js";
import { r as oe } from "./useResolvePlayable-C1Fgbq2a.js";
import { n as se, r as ce, t as c } from "./wireErrors-CcPWXnkt.js";
import { E as l, t as u } from "./client-DSrX78E5.js";
import { n as d } from "./useMessages-B25uZ8Y2.js";
import { n as le } from "./debounce-BnRz-bwe.js";
import { n as f } from "./Icon-55iG1rR7.js";
import { Fragment as ue, computed as p, createBlock as m, createCommentVNode as h, createElementBlock as g, createElementVNode as _, createTextVNode as v, createVNode as y, defineComponent as b, inject as de, isRef as fe, onMounted as pe, openBlock as x, ref as S, toDisplayString as me, unref as C, vModelText as he, watch as ge, withCtx as w, withDirectives as _e, withModifiers as ve } from "vue";
import { useRoute as ye, useRouter as be } from "vue-router";
// src/pages/searchErrors.ts
function xe(e, t, n) {
	return se(e, {
		title: "Search failed",
		description: t
	}, n);
}
// src/pages/SearchPage.vue?vue&type=script&setup=true&lang.ts
var Se = { class: "search-header" }, Ce = ["aria-label", "autofocus"], we = {
	key: 0,
	class: "search-loading"
}, T = {
	key: 0,
	class: "search-cap-notice"
}, E = /*#__PURE__*/ f(/* @__PURE__ */ b({
	__name: "SearchPage",
	setup(se) {
		let f = ye(), b = be(), E = e(), D = de("phlixConfig", null), O = t(), k = re(), A = ie(), Te = ae(), { t: j } = d(), M = typeof window > "u" || typeof window.matchMedia != "function" || window.matchMedia("(pointer: fine)").matches || window.matchMedia("(any-pointer: fine)").matches, N = S(""), P = S([]), F = S(null), I = S(!1), L = S(null), R = S(!1), z = le(() => {
			N.value.trim() === "" ? b.replace({ query: {} }) : b.replace({ query: { q: N.value.trim() } }), B();
		}, 300);
		async function B() {
			let e = N.value.trim();
			if (e === "") P.value = [], F.value = null, R.value = !1, L.value = null;
			else {
				R.value = !0, I.value = !0, L.value = null;
				try {
					let t = await new u({ baseUrl: E.value }).get("/api/v1/media/search", { q: e });
					P.value = t.items ?? [], F.value = typeof t.total == "number" && Number.isFinite(t.total) ? t.total : null, P.value.forEach((e) => O.hydrate(e));
				} catch (e) {
					L.value = xe(c(e), l(e), D?.locale), P.value = [], F.value = null;
				} finally {
					I.value = !1;
				}
			}
		}
		let V = S(null), H = S(null);
		pe(() => {
			let e = f.query.q, t = Array.isArray(e) ? e[0] : e, n = typeof t == "string" ? t : "";
			N.value = n, M && V.value?.focus(), n.trim() !== "" && B();
		}), ge(() => f.query.q, (e) => {
			let t = Array.isArray(e) ? e[0] : e, n = typeof t == "string" ? t : "";
			n !== N.value && (N.value = n, n.trim() === "" ? (P.value = [], F.value = null, R.value = !1) : B());
		});
		let Ee = p(() => R.value && !I.value && P.value.length === 0 && L.value === null), U = p(() => R.value && !I.value && P.value.length > 0), De = p(() => !R.value && N.value.trim() === ""), Oe = p(() => R.value && L.value !== null), ke = p(() => F.value !== null && P.value.length < F.value), Ae = p(() => F.value === null ? "" : j("search.showingOf", {
			shown: P.value.length.toLocaleString(),
			total: F.value.toLocaleString()
		}));
		function je(e) {
			if (M || e.key !== "ArrowDown" || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || !U.value) return;
			let t = H.value?.querySelector(".media-card__link");
			t && (e.preventDefault(), t.focus());
		}
		let W = S(null), G = S(!1), { inspectorItem: Me, inspectorOpen: K, openInspector: Ne } = a();
		function q(e) {
			W.value = e, G.value = !0;
		}
		function Pe(e) {
			P.value = P.value.map((t) => t.id === e.id ? e : t), k.success(`Updated metadata for “${e.name}”.`);
		}
		function J(e, t) {
			b.push({
				name: e,
				params: { id: t }
			}).catch(() => {});
		}
		let Y = null;
		function Fe(e) {
			return typeof e == "object" && !!e && e.name === "AbortError";
		}
		async function Ie(e) {
			Y?.abort();
			let t = typeof AbortController < "u" ? new AbortController() : null;
			Y = t;
			let n = () => t !== Y;
			try {
				let r = new u({ baseUrl: E.value }), i = await oe(r, E.value, e, Te.resumeMap, t?.signal);
				if (n()) return;
				if (!i) {
					k.info(j("library.nothingToPlay"));
					return;
				}
				J("player", i.id);
			} catch (e) {
				if (n() || Fe(e)) return;
				k.info(j("library.nothingToPlay"));
			}
		}
		function Le(e) {
			b.hasRoute("media") ? J("media", e.id) : k.info(j("common.detailsUnavailable", { name: e.name }));
		}
		function X(e) {
			O.isFavorite(e.id) ? k.success(j("itemActions.addedToList", { name: e.name })) : k.info(j("itemActions.removedFromList", { name: e.name }));
		}
		function Re(e) {
			O.isWatched(e.id) ? k.success(`Marked “${e.name}” as watched.`) : k.info(`Marked “${e.name}” as unwatched.`);
		}
		let Z = S(!1), Q = S(null);
		function ze(e) {
			Q.value = e, Z.value = !0;
		}
		function Be(e) {
			P.value = P.value.map((t) => t.id === e.id ? e : t), k.success(`Updated poster for “${e.name}”.`);
		}
		let $ = S(null);
		function Ve(e) {
			$.value = e;
		}
		async function He() {
			let e = $.value;
			if ($.value = null, e) try {
				await new u({ baseUrl: E.value }).deleteMediaItem(e.id), P.value = P.value.filter((t) => t.id !== e.id), k.success(`Removed “${e.name}”.`);
			} catch (t) {
				k.error(`Failed to remove “${e.name}”.`, { message: ce(t, "Unknown error", D?.locale) });
			}
		}
		return (e, t) => (x(), g("div", {
			ref_key: "rootRef",
			ref: H,
			class: "search-page"
		}, [
			_("header", Se, [t[8] ||= _("h1", { class: "search-title" }, "Search", -1), _("form", {
				class: "search-form",
				onSubmit: t[2] ||= ve((...e) => C(z) && C(z)(...e), ["prevent"])
			}, [_e(_("input", {
				ref_key: "inputRef",
				ref: V,
				"onUpdate:modelValue": t[0] ||= (e) => N.value = e,
				type: "search",
				name: "q",
				dir: "auto",
				"aria-label": C(j)("search.inputLabel"),
				placeholder: "Search movies, shows, music, books...",
				class: "search-input",
				autocomplete: "off",
				autofocus: C(M),
				onInput: t[1] ||= (...e) => C(z) && C(z)(...e),
				onKeydown: je
			}, null, 40, Ce), [[he, N.value]]), y(s, {
				type: "submit",
				variant: "solid"
			}, {
				default: w(() => [...t[7] ||= [v(" Search ", -1)]]),
				_: 1
			})], 32)]),
			I.value ? (x(), g("div", we, [y(ne, { label: "Searching…" })])) : Oe.value ? (x(), m(o, {
				key: 1,
				icon: "alert",
				title: L.value?.title ?? "Search failed",
				description: L.value?.description
			}, {
				actions: w(() => [y(s, {
					variant: "solid",
					size: "sm",
					onClick: B
				}, {
					default: w(() => [...t[9] ||= [v("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["title", "description"])) : De.value ? (x(), m(o, {
				key: 2,
				icon: "search",
				title: "Search your library",
				description: "Enter a query above to find movies, shows, music, books, and more."
			})) : Ee.value ? (x(), m(o, {
				key: 3,
				icon: "film",
				title: `No results for "${N.value}"`,
				description: "Try a different spelling or fewer words."
			}, null, 8, ["title"])) : U.value ? (x(), g(ue, { key: 4 }, [ke.value ? (x(), g("p", T, me(Ae.value), 1)) : h("", !0), y(n, {
				items: P.value,
				total: F.value,
				"can-match": C(A).isAdmin,
				onPlay: Ie,
				onInfo: Le,
				onWatchlist: X,
				onMarkWatched: Re,
				onMatch: q,
				onRefresh: q,
				onEditMetadata: q,
				onExploreData: C(Ne),
				onChoosePoster: ze,
				onRemove: Ve
			}, null, 8, [
				"items",
				"total",
				"can-match",
				"onExploreData"
			])], 64)) : h("", !0),
			C(A).isAdmin ? (x(), m(r, {
				key: 5,
				modelValue: G.value,
				"onUpdate:modelValue": t[3] ||= (e) => G.value = e,
				item: W.value,
				onApplied: Pe
			}, null, 8, ["modelValue", "item"])) : h("", !0),
			C(A).isAdmin ? (x(), m(i, {
				key: 6,
				modelValue: C(K),
				"onUpdate:modelValue": t[4] ||= (e) => fe(K) ? K.value = e : null,
				item: C(Me)
			}, null, 8, ["modelValue", "item"])) : h("", !0),
			C(A).isAdmin ? (x(), m(ee, {
				key: 7,
				modelValue: Z.value,
				"onUpdate:modelValue": t[5] ||= (e) => Z.value = e,
				item: Q.value,
				onApplied: Be
			}, null, 8, ["modelValue", "item"])) : h("", !0),
			y(te, {
				open: $.value !== null,
				message: $.value ? `Remove “${$.value.name}” from the library? This cannot be undone.` : "",
				"confirm-label": "Remove",
				danger: "",
				"onUpdate:open": t[6] ||= (e) => {
					e || ($.value = null);
				},
				onConfirm: He
			}, null, 8, ["open", "message"])
		], 512));
	}
}), [["__scopeId", "data-v-f89ff70a"]]);
export { E as default };

//# sourceMappingURL=SearchPage-mi9uoFxB.js.map