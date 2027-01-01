import { t as e } from "./rolldown-runtime-BMBA7GOT.js";
import { Fragment as t, computed as n, createBlock as ee, createCommentVNode as r, createElementBlock as i, createElementVNode as a, createTextVNode as o, createVNode as s, defineComponent as c, onBeforeUnmount as te, openBlock as l, ref as u, renderList as d, toDisplayString as f, unref as p, vModelText as m, watch as ne, withCtx as h, withDirectives as g, withModifiers as re } from "vue";
import { I as _, N as ie, l as v } from "./client-C42mtboM.js";
import { r as ae } from "./useAuthStore-BJ3CMyif.js";
import { t as oe } from "./Modal-DhIDMG22.js";
import { t as y } from "./Button-CvISsL1K.js";
import { t as b } from "./Icon-CW9FfPUX.js";
import { t as se } from "./Spinner-DcMzlYVe.js";
import { t as ce } from "./useImageSrc-CaP_4WBe.js";
import { n as le } from "./useMessages-Br-x7cJ8.js";
import { t as x } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
// src/components/MetadataMatchModal.vue?vue&type=script&setup=true&lang.ts
var ue = { class: "match-modal" }, de = {
	key: 0,
	class: "match-modal__subject"
}, et = { class: "match-modal__field match-modal__field--query" }, tt = {
	class: "match-modal__label",
	for: "match-query"
}, nt = ["placeholder"], rt = { class: "match-modal__field match-modal__field--year" }, it = {
	class: "match-modal__label",
	for: "match-year"
}, at = ["placeholder"], ot = {
	key: 1,
	class: "match-modal__source"
}, st = { class: "match-modal__source-summary" }, ct = { class: "match-modal__source-body" }, lt = {
	key: 0,
	class: "match-modal__source-filename"
}, ut = { class: "match-modal__source-label" }, dt = ["title"], S = { class: "match-modal__source-label" }, C = ["innerHTML"], w = {
	key: 2,
	class: "match-modal__source-tags"
}, T = {
	key: 2,
	class: "match-modal__state",
	role: "status"
}, E = { class: "match-modal__state-title" }, D = { class: "match-modal__state-hint" }, O = {
	key: 3,
	class: "match-modal__state",
	role: "alert"
}, k = { class: "match-modal__state-title" }, A = {
	key: 4,
	class: "match-modal__loading",
	role: "status",
	"aria-busy": "true"
}, en = {
	key: 5,
	class: "match-modal__state",
	role: "status"
}, tn = { class: "match-modal__state-title" }, nn = { class: "match-modal__state-hint" }, j = {
	key: 0,
	class: "match-modal__apply-error",
	role: "alert"
}, rn = { class: "match-modal__results" }, an = { class: "match-modal__poster" }, on = ["src", "alt"], sn = {
	key: 1,
	class: "match-modal__poster-fallback",
	"aria-hidden": "true"
}, cn = { class: "match-modal__result-body" }, ln = { class: "match-modal__result-title" }, un = {
	key: 0,
	class: "match-modal__result-year numeric"
}, dn = { class: "match-modal__result-type" }, er = {
	key: 0,
	class: "match-modal__result-overview"
}, M = /*@__PURE__*/ c({
	__name: "MetadataMatchModal",
	props: {
		modelValue: { type: Boolean },
		item: {}
	},
	emits: ["update:modelValue", "applied"],
	setup(e, { emit: c }) {
		let { imgSrc: x } = ce(), M = e, N = c, P = ae(), { t: F } = le(), I = u(""), L = u(""), R = u([]), z = u(!1), B = u(!1), V = u(null), H = u(!1), U = u(null), W = u(null), G = u(null), K = u(!1), q = n({
			get: () => M.modelValue,
			set: (e) => N("update:modelValue", e)
		}), J = null;
		function tr(e) {
			return typeof e == "object" && !!e && e.name === "AbortError";
		}
		function Y(e) {
			return `${e.type}:${e.tmdb_id}`;
		}
		function X() {
			J?.abort(), J = null;
		}
		function Z() {
			R.value = [], z.value = !1, B.value = !1, V.value = null, H.value = !1, U.value = null, W.value = null, G.value = null, K.value = !1;
		}
		async function Q() {
			if (!M.item) return;
			J?.abort();
			let e = typeof AbortController < "u" ? new AbortController() : null;
			J = e;
			let t = () => J !== e;
			z.value = !0, B.value = !0, V.value = null, H.value = !1, W.value = null;
			try {
				let n = await P.client.matchSearch(M.item.id, {
					query: I.value.trim() || void 0,
					year: L.value.trim() || void 0
				}, e?.signal);
				if (t()) return;
				if (R.value = n.results, G.value = n.context ?? null, G.value?.parsed_title && !K.value) {
					let e = G.value.parsed_title;
					I.value !== e && (I.value = e);
				}
			} catch (e) {
				if (t() || tr(e)) return;
				R.value = [], v(e) ? H.value = !0 : V.value = _(e, "Search failed. Please try again.");
			} finally {
				t() || (z.value = !1);
			}
		}
		function $() {
			Q();
		}
		function nr() {
			let e = M.item?.name ?? "";
			K.value = I.value !== e;
		}
		async function rr(e) {
			if (M.item && !U.value) {
				U.value = Y(e), W.value = null;
				try {
					let t = await P.client.matchApply(M.item.id, {
						tmdb_id: e.tmdb_id,
						type: e.type
					});
					N("applied", t.item), q.value = !1;
				} catch (e) {
					v(e) ? H.value = !0 : e instanceof ie && e.status === 422 ? W.value = F("match.noDetails") : W.value = _(e, "Could not apply that match. Please try again.");
				} finally {
					U.value = null;
				}
			}
		}
		return ne(() => M.modelValue, (e) => {
			e && M.item ? (Z(), I.value = M.item.name ?? "", L.value = M.item.year == null ? "" : String(M.item.year), Q()) : e || (X(), Z());
		}, { immediate: !0 }), te(X), (n, c) => (l(), ee(oe, {
			modelValue: q.value,
			"onUpdate:modelValue": c[2] ||= (e) => q.value = e,
			title: p(F)("itemActions.matchMetadata"),
			size: "lg"
		}, {
			default: h(() => [a("div", ue, [
				e.item ? (l(), i("p", de, f(e.item.year ? p(F)("match.subjectWithYear", {
					name: e.item.name,
					year: e.item.year
				}) : p(F)("match.subjectNoYear", { name: e.item.name })), 1)) : r("", !0),
				a("form", {
					class: "match-modal__form",
					onSubmit: re($, ["prevent"])
				}, [
					a("div", et, [a("label", tt, f(p(F)("match.search")), 1), g(a("input", {
						id: "match-query",
						"onUpdate:modelValue": c[0] ||= (e) => I.value = e,
						type: "text",
						class: "match-modal__input",
						placeholder: p(F)("match.titlePlaceholder"),
						autocomplete: "off",
						onInput: nr
					}, null, 40, nt), [[m, I.value]])]),
					a("div", rt, [a("label", it, f(p(F)("filter.year")), 1), g(a("input", {
						id: "match-year",
						"onUpdate:modelValue": c[1] ||= (e) => L.value = e,
						type: "text",
						inputmode: "numeric",
						class: "match-modal__input numeric",
						placeholder: p(F)("match.yearPlaceholder"),
						autocomplete: "off"
					}, null, 8, at), [[m, L.value]])]),
					s(y, {
						type: "submit",
						variant: "solid",
						"left-icon": "search",
						loading: z.value
					}, {
						default: h(() => [o(f(p(F)("match.search")), 1)]),
						_: 1
					}, 8, ["loading"])
				], 32),
				G.value && (G.value.original_filename || G.value.path || G.value.tags && Object.keys(G.value.tags).length) ? (l(), i("details", ot, [a("summary", st, f(p(F)("match.sourceInfo")), 1), a("div", ct, [
					G.value.original_filename ? (l(), i("p", lt, [a("span", ut, f(p(F)("match.fileLabel")), 1), a("code", null, f(G.value.original_filename), 1)])) : r("", !0),
					G.value.path ? (l(), i("p", {
						key: 1,
						class: "match-modal__source-path",
						title: G.value.path
					}, [a("span", S, f(p(F)("match.pathLabel")), 1), a("span", { innerHTML: G.value.path.split(/[/\\]/).map((e) => e.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;")).join(" › ") }, null, 8, C)], 8, dt)) : r("", !0),
					G.value.tags && Object.keys(G.value.tags).length ? (l(), i("dl", w, [(l(!0), i(t, null, d(G.value.tags, (e, n) => (l(), i(t, { key: String(n) }, [a("dt", null, f(n), 1), a("dd", null, f(e), 1)], 64))), 128))])) : r("", !0)
				])])) : r("", !0),
				H.value ? (l(), i("div", T, [
					s(b, {
						name: "alert",
						class: "match-modal__state-icon"
					}),
					a("p", E, f(p(F)("media.tmdbNotConfigured")), 1),
					a("p", D, f(p(F)("media.tmdbMetadataHint")), 1)
				])) : V.value ? (l(), i("div", O, [
					s(b, {
						name: "error",
						class: "match-modal__state-icon"
					}),
					a("p", k, f(V.value), 1),
					s(y, {
						variant: "outline",
						size: "sm",
						"left-icon": "rewind",
						onClick: $
					}, {
						default: h(() => [o(f(p(F)("match.tryAgain")), 1)]),
						_: 1
					})
				])) : z.value ? (l(), i("div", A, [s(se, { label: p(F)("match.searching") }, null, 8, ["label"])])) : B.value && R.value.length === 0 ? (l(), i("div", en, [
					s(b, {
						name: "search",
						class: "match-modal__state-icon"
					}),
					a("p", tn, f(p(F)("match.noResults")), 1),
					a("p", nn, f(p(F)("match.noResultsHint")), 1)
				])) : R.value.length ? (l(), i(t, { key: 6 }, [W.value ? (l(), i("p", j, f(W.value), 1)) : r("", !0), a("ul", rn, [(l(!0), i(t, null, d(R.value, (e) => (l(), i("li", {
					key: Y(e),
					class: "match-modal__result"
				}, [
					a("div", an, [e.poster_url ? (l(), i("img", {
						key: 0,
						src: p(x)(e.poster_url),
						alt: e.title,
						loading: "lazy",
						decoding: "async"
					}, null, 8, on)) : (l(), i("div", sn, [s(b, { name: e.type === "tv" ? "tv" : "film" }, null, 8, ["name"])]))]),
					a("div", cn, [a("p", ln, [
						o(f(e.title) + " ", 1),
						e.year ? (l(), i("span", un, f(e.year), 1)) : r("", !0),
						a("span", dn, f(e.type), 1)
					]), e.overview ? (l(), i("p", er, f(e.overview), 1)) : r("", !0)]),
					s(y, {
						variant: "solid",
						size: "sm",
						loading: U.value === Y(e),
						disabled: U.value !== null && U.value !== Y(e),
						onClick: (t) => rr(e)
					}, {
						default: h(() => [o(f(p(F)("match.useThis")), 1)]),
						_: 1
					}, 8, [
						"loading",
						"disabled",
						"onClick"
					])
				]))), 128))])], 64)) : r("", !0)
			])]),
			_: 1
		}, 8, ["modelValue", "title"]));
	}
}), N = /* @__PURE__ */ e({ default: () => P }), P = /*#__PURE__*/ x(M, [["__scopeId", "data-v-853762f0"]]);
export { N as n, P as t };

//# sourceMappingURL=MetadataMatchModal-BDc38M-7.js.map