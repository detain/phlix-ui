import { n as e } from "./useApiBase-DXTBY90j.js";
import { n as t } from "./ThumbRating-D_g2-YF_.js";
import { r as n } from "./useProfileStore-B3JkBlbF.js";
import { t as r } from "./MediaGrid-BuQsl9tD.js";
import { t as i } from "./MetadataMatchModal-BiDKbQsm.js";
import { n as ee, t as te } from "./useItemInspector-BVNhp4wo.js";
import { t as ne } from "./PosterPicker-N6n-lytL.js";
import { t as re } from "./ConfirmDialog-D4LUEVUT.js";
import { t as a } from "./EmptyState-BkTKUlNZ.js";
import { t as o } from "./Button-vXcAhJq4.js";
import { t as ie } from "./Spinner-Dlurm9HU.js";
import { t as ae } from "./useToastStore-C4gUSEOn.js";
import { t as oe } from "./useAuthStore-B8zIwpSe.js";
import { a as se } from "./usePlayerStore-D92xJDuV.js";
import { r as ce } from "./useResolvePlayable-C1Fgbq2a.js";
import { n as le, r as s, t as ue } from "./wireErrors-DheLYjp4.js";
import { t as c } from "./client-CK5-Gw7N.js";
import { n as de } from "./useMessages-YyT0f4xD.js";
import { n as fe } from "./debounce-BnRz-bwe.js";
import { t as l } from "./focusable-D38xI3He.js";
import { f as u } from "./messages-CJrHtZON.js";
import { Fragment as pe, computed as d, createBlock as f, createCommentVNode as p, createElementBlock as m, createElementVNode as h, createTextVNode as g, createVNode as _, defineComponent as v, inject as me, isRef as he, onMounted as ge, openBlock as y, ref as b, renderList as _e, toDisplayString as x, unref as S, vModelText as ve, watch as C, withCtx as w, withDirectives as T, withModifiers as ye } from "vue";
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
}, Oe = ["aria-labelledby"], ke = ["id"], E = /*#__PURE__*/ u(/* @__PURE__ */ v({
	__name: "SearchPage",
	setup(le) {
		let u = be(), v = xe(), E = e(), D = me("phlixConfig", null), O = t(), k = ae(), A = oe(), Ae = n(), je = se(), { t: j } = de(), M = typeof window > "u" || typeof window.matchMedia != "function" || window.matchMedia("(pointer: fine)").matches || window.matchMedia("(any-pointer: fine)").matches, N = b(""), P = b([]), F = b(null), I = b(!1), L = b(null), R = b(!1), z = fe(() => {
			N.value.trim() === "" ? v.replace({ query: {} }) : v.replace({ query: { q: N.value.trim() } }), V();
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
					let r = await new c({ baseUrl: E.value }).get("/api/v1/media/search", { q: e }, t?.signal);
					if (n()) return;
					P.value = r.items ?? [], F.value = typeof r.total == "number" && Number.isFinite(r.total) ? r.total : null, P.value.forEach((e) => O.hydrate(e));
				} catch (e) {
					if (n() || Z(e)) return;
					L.value = Se(ue(e), s(e, j("search.requestFailed"), D?.locale), D?.locale), P.value = [], F.value = null;
				} finally {
					n() || (I.value = !1);
				}
			}
		}
		let H = b(null), U = b(null);
		ge(() => {
			let e = u.query.q, t = Array.isArray(e) ? e[0] : e, n = typeof t == "string" ? t : "";
			N.value = n, M && H.value?.focus(), n.trim() !== "" && V();
		}), C(() => u.query.q, (e) => {
			let t = Array.isArray(e) ? e[0] : e, n = typeof t == "string" ? t : "";
			n !== N.value && (N.value = n, V());
		}), C(() => Ae.epoch, () => {
			N.value.trim() !== "" && V();
		});
		let Me = d(() => R.value && !I.value && P.value.length === 0 && L.value === null), W = d(() => R.value && !I.value && P.value.length > 0), Ne = d(() => !R.value && N.value.trim() === ""), Pe = d(() => R.value && L.value !== null), Fe = d(() => F.value !== null && P.value.length < F.value), Ie = d(() => F.value === null ? "" : j("search.showingOf", {
			shown: P.value.length.toLocaleString(),
			total: F.value.toLocaleString()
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
				title: j("search.kindOther"),
				items: r
			}), n;
		});
		function ze(e) {
			if (M || e.key !== "ArrowDown" || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || !W.value) return;
			let t = U.value?.querySelector(".media-card__link");
			t && (e.preventDefault(), t.focus());
		}
		let G = b(null), K = b(!1), { inspectorItem: Be, inspectorOpen: q, openInspector: Ve } = te();
		function J(e) {
			G.value = e, K.value = !0;
		}
		function He(e) {
			P.value = P.value.map((t) => t.id === e.id ? e : t), k.success(j("library.metadataUpdated", { name: e.name }));
		}
		function Y(e, t) {
			v.push({
				name: e,
				params: { id: t }
			}).catch(() => {});
		}
		let X = null;
		function Z(e) {
			return typeof e == "object" && !!e && e.name === "AbortError";
		}
		async function Ue(e) {
			X?.abort();
			let t = typeof AbortController < "u" ? new AbortController() : null;
			X = t;
			let n = () => t !== X;
			try {
				let r = new c({ baseUrl: E.value }), i = await ce(r, E.value, e, je.resumeMap, t?.signal);
				if (n()) return;
				if (!i) {
					k.info(j("library.nothingToPlay"));
					return;
				}
				Y("player", i.id);
			} catch (e) {
				if (n() || Z(e)) return;
				k.info(j("library.nothingToPlay"));
			}
		}
		function We(e) {
			v.hasRoute("media") ? Y("media", e.id) : k.info(j("common.detailsUnavailable", { name: e.name }));
		}
		function Ge(e) {
			O.isFavorite(e.id) ? k.success(j("itemActions.addedToList", { name: e.name })) : k.info(j("itemActions.removedFromList", { name: e.name }));
		}
		function Ke(e) {
			O.isWatched(e.id) ? k.success(j("library.markedWatched", { name: e.name })) : k.info(j("library.markedUnwatched", { name: e.name }));
		}
		let Q = b(!1), qe = b(null);
		function Je(e) {
			qe.value = e, Q.value = !0;
		}
		function Ye(e) {
			P.value = P.value.map((t) => t.id === e.id ? e : t), k.success(j("library.posterUpdated", { name: e.name }));
		}
		let $ = b(null);
		function Xe(e) {
			$.value = e;
		}
		async function Ze() {
			let e = $.value;
			if ($.value = null, e) try {
				await new c({ baseUrl: E.value }).deleteMediaItem(e.id), P.value = P.value.filter((t) => t.id !== e.id), k.success(j("library.itemRemoved", { name: e.name }));
			} catch (t) {
				k.error(j("library.itemRemoveFailed", { name: e.name }), { message: s(t, j("library.unknownError"), D?.locale) });
			}
		}
		return (e, t) => (y(), m("div", {
			ref_key: "rootRef",
			ref: U,
			class: "search-page"
		}, [
			h("header", Ce, [h("h1", we, x(S(j)("search.title")), 1), h("form", {
				class: "search-form",
				onSubmit: t[2] ||= ye((...e) => S(z) && S(z)(...e), ["prevent"])
			}, [T(h("input", {
				ref_key: "inputRef",
				ref: H,
				"onUpdate:modelValue": t[0] ||= (e) => N.value = e,
				type: "search",
				name: "q",
				dir: "auto",
				"aria-label": S(j)("search.inputLabel"),
				placeholder: S(j)("search.inputPlaceholder"),
				class: "search-input",
				autocomplete: "off",
				autofocus: S(M),
				onInput: t[1] ||= (...e) => S(z) && S(z)(...e),
				onKeydown: ze
			}, null, 40, Te), [[ve, N.value], [S(l), {
				group: "search",
				order: 0
			}]]), T((y(), f(o, {
				type: "submit",
				variant: "solid"
			}, {
				default: w(() => [g(x(S(j)("search.submit")), 1)]),
				_: 1
			})), [[S(l), {
				group: "search",
				order: 1
			}]])], 32)]),
			I.value ? (y(), m("div", Ee, [_(ie, { label: S(j)("search.searching") }, null, 8, ["label"])])) : Pe.value ? (y(), f(a, {
				key: 1,
				icon: "alert",
				title: L.value?.title ?? S(j)("search.failedTitle"),
				description: L.value?.description
			}, {
				actions: w(() => [_(o, {
					variant: "solid",
					size: "sm",
					onClick: V
				}, {
					default: w(() => [g(x(S(j)("common.retry")), 1)]),
					_: 1
				})]),
				_: 1
			}, 8, ["title", "description"])) : Ne.value ? (y(), f(a, {
				key: 2,
				icon: "search",
				title: S(j)("search.emptyTitle"),
				description: S(j)("search.emptyDescription")
			}, null, 8, ["title", "description"])) : Me.value ? (y(), f(a, {
				key: 3,
				icon: "film",
				title: S(j)("search.noResultsTitle", { query: N.value }),
				description: S(j)("search.noResultsDescription")
			}, null, 8, ["title", "description"])) : W.value ? (y(), m(pe, { key: 4 }, [Fe.value ? (y(), m("p", De, x(Ie.value), 1)) : p("", !0), (y(!0), m(pe, null, _e(Re.value, (e) => (y(), m("section", {
				key: e.key,
				class: "search-section",
				"aria-labelledby": `search-section-${e.key}`
			}, [h("h2", {
				id: `search-section-${e.key}`,
				class: "search-section__title"
			}, x(e.title), 9, ke), _(r, {
				items: e.items,
				"can-match": S(A).isAdmin,
				onPlay: Ue,
				onInfo: We,
				onWatchlist: Ge,
				onMarkWatched: Ke,
				onMatch: J,
				onRefresh: J,
				onEditMetadata: J,
				onExploreData: S(Ve),
				onChoosePoster: Je,
				onRemove: Xe
			}, null, 8, [
				"items",
				"can-match",
				"onExploreData"
			])], 8, Oe))), 128))], 64)) : p("", !0),
			S(A).isAdmin ? (y(), f(i, {
				key: 5,
				modelValue: K.value,
				"onUpdate:modelValue": t[3] ||= (e) => K.value = e,
				item: G.value,
				onApplied: He
			}, null, 8, ["modelValue", "item"])) : p("", !0),
			S(A).isAdmin ? (y(), f(ee, {
				key: 6,
				modelValue: S(q),
				"onUpdate:modelValue": t[4] ||= (e) => he(q) ? q.value = e : null,
				item: S(Be)
			}, null, 8, ["modelValue", "item"])) : p("", !0),
			S(A).isAdmin ? (y(), f(ne, {
				key: 7,
				modelValue: Q.value,
				"onUpdate:modelValue": t[5] ||= (e) => Q.value = e,
				item: qe.value,
				onApplied: Ye
			}, null, 8, ["modelValue", "item"])) : p("", !0),
			_(re, {
				open: $.value !== null,
				message: $.value ? S(j)("browse.removeConfirm", { name: $.value.name }) : "",
				"confirm-label": S(j)("itemActions.remove"),
				danger: "",
				"onUpdate:open": t[6] ||= (e) => {
					e || ($.value = null);
				},
				onConfirm: Ze
			}, null, 8, [
				"open",
				"message",
				"confirm-label"
			])
		], 512));
	}
}), [["__scopeId", "data-v-1a98ec1c"]]);
export { E as default };

//# sourceMappingURL=SearchPage-BC22jEPF.js.map