import { n as e } from "./useApiBase-DXTBY90j.js";
import { n as t } from "./ThumbRating-lLbBkhUz.js";
import { t as n } from "./MediaGrid-08fbLtMm.js";
import { t as r } from "./MetadataMatchModal-DcuTAtHf.js";
import { n as i, t as a } from "./useItemInspector-BF3-qwuO.js";
import { t as ee } from "./PosterPicker-BE169dXo.js";
import { t as te } from "./ConfirmDialog-z9Azwrij.js";
import { t as o } from "./EmptyState-DjfWh3kt.js";
import { t as s } from "./Button-BQPTR6UK.js";
import { t as ne } from "./Spinner-BhbX6gfw.js";
import { t as re } from "./useToastStore-C4gUSEOn.js";
import { t as ie } from "./useAuthStore-liZeaTnN.js";
import { a as ae } from "./usePlayerStore-02-VMJgj.js";
import { r as oe } from "./useResolvePlayable-C1Fgbq2a.js";
import { n as c, r as l, t as se } from "./wireErrors-BkDu4Iek.js";
import { t as u } from "./client-Uq9jxPhg.js";
import { n as ce } from "./useMessages-BPp5BAkV.js";
import { n as le } from "./debounce-BnRz-bwe.js";
import { n as d } from "./Icon-55iG1rR7.js";
import { Fragment as f, computed as p, createBlock as m, createCommentVNode as h, createElementBlock as g, createElementVNode as _, createTextVNode as v, createVNode as y, defineComponent as b, inject as ue, isRef as de, onMounted as fe, openBlock as x, ref as S, toDisplayString as pe, unref as C, vModelText as me, watch as he, withCtx as w, withDirectives as ge, withModifiers as _e } from "vue";
import { useRoute as ve, useRouter as ye } from "vue-router";
// src/pages/searchErrors.ts
function be(e, t, n) {
	return c(e, {
		title: "Search failed",
		description: t
	}, n);
}
// src/pages/SearchPage.vue?vue&type=script&setup=true&lang.ts
var xe = { class: "search-header" }, Se = ["aria-label", "autofocus"], Ce = {
	key: 0,
	class: "search-loading"
}, we = {
	key: 0,
	class: "search-cap-notice"
}, T = /*#__PURE__*/ d(/* @__PURE__ */ b({
	__name: "SearchPage",
	setup(c) {
		let d = ve(), b = ye(), T = e(), E = ue("phlixConfig", null), D = t(), O = re(), k = ie(), Te = ae(), { t: A } = ce(), j = typeof window > "u" || typeof window.matchMedia != "function" || window.matchMedia("(pointer: fine)").matches || window.matchMedia("(any-pointer: fine)").matches, M = S(""), N = S([]), P = S(null), F = S(!1), I = S(null), L = S(!1), R = le(() => {
			M.value.trim() === "" ? b.replace({ query: {} }) : b.replace({ query: { q: M.value.trim() } }), B();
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
					let r = await new u({ baseUrl: T.value }).get("/api/v1/media/search", { q: e }, t?.signal);
					if (n()) return;
					N.value = r.items ?? [], P.value = typeof r.total == "number" && Number.isFinite(r.total) ? r.total : null, N.value.forEach((e) => D.hydrate(e));
				} catch (e) {
					if (n() || X(e)) return;
					I.value = be(se(e), l(e, A("search.requestFailed"), E?.locale), E?.locale), N.value = [], P.value = null;
				} finally {
					n() || (F.value = !1);
				}
			}
		}
		let V = S(null), H = S(null);
		fe(() => {
			let e = d.query.q, t = Array.isArray(e) ? e[0] : e, n = typeof t == "string" ? t : "";
			M.value = n, j && V.value?.focus(), n.trim() !== "" && B();
		}), he(() => d.query.q, (e) => {
			let t = Array.isArray(e) ? e[0] : e, n = typeof t == "string" ? t : "";
			n !== M.value && (M.value = n, B());
		});
		let Ee = p(() => L.value && !F.value && N.value.length === 0 && I.value === null), U = p(() => L.value && !F.value && N.value.length > 0), De = p(() => !L.value && M.value.trim() === ""), Oe = p(() => L.value && I.value !== null), ke = p(() => P.value !== null && N.value.length < P.value), Ae = p(() => P.value === null ? "" : A("search.showingOf", {
			shown: N.value.length.toLocaleString(),
			total: P.value.toLocaleString()
		}));
		function je(e) {
			if (j || e.key !== "ArrowDown" || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || !U.value) return;
			let t = H.value?.querySelector(".media-card__link");
			t && (e.preventDefault(), t.focus());
		}
		let W = S(null), G = S(!1), { inspectorItem: Me, inspectorOpen: K, openInspector: Ne } = a();
		function q(e) {
			W.value = e, G.value = !0;
		}
		function Pe(e) {
			N.value = N.value.map((t) => t.id === e.id ? e : t), O.success(`Updated metadata for “${e.name}”.`);
		}
		function J(e, t) {
			b.push({
				name: e,
				params: { id: t }
			}).catch(() => {});
		}
		let Y = null;
		function X(e) {
			return typeof e == "object" && !!e && e.name === "AbortError";
		}
		async function Fe(e) {
			Y?.abort();
			let t = typeof AbortController < "u" ? new AbortController() : null;
			Y = t;
			let n = () => t !== Y;
			try {
				let r = new u({ baseUrl: T.value }), i = await oe(r, T.value, e, Te.resumeMap, t?.signal);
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
		function Ie(e) {
			b.hasRoute("media") ? J("media", e.id) : O.info(A("common.detailsUnavailable", { name: e.name }));
		}
		function Le(e) {
			D.isFavorite(e.id) ? O.success(A("itemActions.addedToList", { name: e.name })) : O.info(A("itemActions.removedFromList", { name: e.name }));
		}
		function Re(e) {
			D.isWatched(e.id) ? O.success(`Marked “${e.name}” as watched.`) : O.info(`Marked “${e.name}” as unwatched.`);
		}
		let Z = S(!1), Q = S(null);
		function ze(e) {
			Q.value = e, Z.value = !0;
		}
		function Be(e) {
			N.value = N.value.map((t) => t.id === e.id ? e : t), O.success(`Updated poster for “${e.name}”.`);
		}
		let $ = S(null);
		function Ve(e) {
			$.value = e;
		}
		async function He() {
			let e = $.value;
			if ($.value = null, e) try {
				await new u({ baseUrl: T.value }).deleteMediaItem(e.id), N.value = N.value.filter((t) => t.id !== e.id), O.success(`Removed “${e.name}”.`);
			} catch (t) {
				O.error(`Failed to remove “${e.name}”.`, { message: l(t, "Unknown error", E?.locale) });
			}
		}
		return (e, t) => (x(), g("div", {
			ref_key: "rootRef",
			ref: H,
			class: "search-page"
		}, [
			_("header", xe, [t[8] ||= _("h1", { class: "search-title" }, "Search", -1), _("form", {
				class: "search-form",
				onSubmit: t[2] ||= _e((...e) => C(R) && C(R)(...e), ["prevent"])
			}, [ge(_("input", {
				ref_key: "inputRef",
				ref: V,
				"onUpdate:modelValue": t[0] ||= (e) => M.value = e,
				type: "search",
				name: "q",
				dir: "auto",
				"aria-label": C(A)("search.inputLabel"),
				placeholder: "Search movies, shows, music, books...",
				class: "search-input",
				autocomplete: "off",
				autofocus: C(j),
				onInput: t[1] ||= (...e) => C(R) && C(R)(...e),
				onKeydown: je
			}, null, 40, Se), [[me, M.value]]), y(s, {
				type: "submit",
				variant: "solid"
			}, {
				default: w(() => [...t[7] ||= [v(" Search ", -1)]]),
				_: 1
			})], 32)]),
			F.value ? (x(), g("div", Ce, [y(ne, { label: "Searching…" })])) : Oe.value ? (x(), m(o, {
				key: 1,
				icon: "alert",
				title: I.value?.title ?? "Search failed",
				description: I.value?.description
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
				title: `No results for "${M.value}"`,
				description: "Try a different spelling or fewer words."
			}, null, 8, ["title"])) : U.value ? (x(), g(f, { key: 4 }, [ke.value ? (x(), g("p", we, pe(Ae.value), 1)) : h("", !0), y(n, {
				items: N.value,
				total: P.value,
				"can-match": C(k).isAdmin,
				onPlay: Fe,
				onInfo: Ie,
				onWatchlist: Le,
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
			C(k).isAdmin ? (x(), m(r, {
				key: 5,
				modelValue: G.value,
				"onUpdate:modelValue": t[3] ||= (e) => G.value = e,
				item: W.value,
				onApplied: Pe
			}, null, 8, ["modelValue", "item"])) : h("", !0),
			C(k).isAdmin ? (x(), m(i, {
				key: 6,
				modelValue: C(K),
				"onUpdate:modelValue": t[4] ||= (e) => de(K) ? K.value = e : null,
				item: C(Me)
			}, null, 8, ["modelValue", "item"])) : h("", !0),
			C(k).isAdmin ? (x(), m(ee, {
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
}), [["__scopeId", "data-v-4776da9a"]]);
export { T as default };

//# sourceMappingURL=SearchPage-BA1M06Wp.js.map