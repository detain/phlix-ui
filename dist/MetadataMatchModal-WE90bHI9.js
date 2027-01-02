import { Fragment as e, computed as t, createBlock as n, createCommentVNode as r, createElementBlock as i, createElementVNode as a, createTextVNode as o, createVNode as s, defineComponent as c, onBeforeUnmount as l, openBlock as u, ref as d, renderList as f, toDisplayString as p, unref as m, vModelText as h, watch as ee, withCtx as g, withDirectives as _, withModifiers as te } from "vue";
import { I as v, N as ne, l as y } from "./client-56H697Xo.js";
import { r as re } from "./useAuthStore-Be9TVDhE.js";
import { t as ie } from "./Modal-DC1pWQ7U.js";
import { t as b } from "./Button-CvISsL1K.js";
import { t as x } from "./Icon-CW9FfPUX.js";
import { t as ae } from "./Spinner-BX5AdmOo.js";
import { t as oe } from "./useImageSrc-CaP_4WBe.js";
import { n as se } from "./useMessages-DsjD9pAf.js";
import { t as S } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
// src/components/MetadataMatchModal.vue?vue&type=script&setup=true&lang.ts
var ce = { class: "match-modal" }, le = {
	key: 0,
	class: "match-modal__subject"
}, ue = { class: "match-modal__field match-modal__field--query" }, de = {
	class: "match-modal__label",
	for: "match-query"
}, et = ["placeholder"], tt = { class: "match-modal__field match-modal__field--year" }, nt = {
	class: "match-modal__label",
	for: "match-year"
}, rt = ["placeholder"], it = {
	key: 1,
	class: "match-modal__source"
}, at = { class: "match-modal__source-summary" }, ot = { class: "match-modal__source-body" }, st = {
	key: 0,
	class: "match-modal__source-filename"
}, ct = { class: "match-modal__source-label" }, lt = ["title"], ut = { class: "match-modal__source-label" }, dt = ["innerHTML"], en = {
	key: 2,
	class: "match-modal__source-tags"
}, C = {
	key: 2,
	class: "match-modal__state",
	role: "status"
}, w = { class: "match-modal__state-title" }, T = { class: "match-modal__state-hint" }, E = {
	key: 3,
	class: "match-modal__state",
	role: "alert"
}, D = { class: "match-modal__state-title" }, O = {
	key: 4,
	class: "match-modal__loading",
	role: "status",
	"aria-busy": "true"
}, k = {
	key: 5,
	class: "match-modal__state",
	role: "status"
}, tn = { class: "match-modal__state-title" }, nn = { class: "match-modal__state-hint" }, rn = {
	key: 0,
	class: "match-modal__apply-error",
	role: "alert"
}, an = { class: "match-modal__results" }, A = { class: "match-modal__poster" }, on = ["src", "alt"], sn = {
	key: 1,
	class: "match-modal__poster-fallback",
	"aria-hidden": "true"
}, cn = { class: "match-modal__result-body" }, ln = { class: "match-modal__result-title" }, un = {
	key: 0,
	class: "match-modal__result-year numeric"
}, dn = { class: "match-modal__result-type" }, er = {
	key: 0,
	class: "match-modal__result-overview"
}, j = /*#__PURE__*/ S(/* @__PURE__ */ c({
	__name: "MetadataMatchModal",
	props: {
		modelValue: { type: Boolean },
		item: {}
	},
	emits: ["update:modelValue", "applied"],
	setup(c, { emit: S }) {
		let { imgSrc: j } = oe(), M = c, N = S, P = re(), { t: F } = se(), I = d(""), L = d(""), R = d([]), z = d(!1), B = d(!1), V = d(null), H = d(!1), U = d(null), W = d(null), G = d(null), K = d(!1), q = t({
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
				R.value = [], y(e) ? H.value = !0 : V.value = v(e, "Search failed. Please try again.");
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
					y(e) ? H.value = !0 : e instanceof ne && e.status === 422 ? W.value = F("match.noDetails") : W.value = v(e, "Could not apply that match. Please try again.");
				} finally {
					U.value = null;
				}
			}
		}
		return ee(() => M.modelValue, (e) => {
			e && M.item ? (Z(), I.value = M.item.name ?? "", L.value = M.item.year == null ? "" : String(M.item.year), Q()) : e || (X(), Z());
		}, { immediate: !0 }), l(X), (t, l) => (u(), n(ie, {
			modelValue: q.value,
			"onUpdate:modelValue": l[2] ||= (e) => q.value = e,
			title: m(F)("itemActions.matchMetadata"),
			size: "lg"
		}, {
			default: g(() => [a("div", ce, [
				c.item ? (u(), i("p", le, p(c.item.year ? m(F)("match.subjectWithYear", {
					name: c.item.name,
					year: c.item.year
				}) : m(F)("match.subjectNoYear", { name: c.item.name })), 1)) : r("", !0),
				a("form", {
					class: "match-modal__form",
					onSubmit: te($, ["prevent"])
				}, [
					a("div", ue, [a("label", de, p(m(F)("match.search")), 1), _(a("input", {
						id: "match-query",
						"onUpdate:modelValue": l[0] ||= (e) => I.value = e,
						type: "text",
						class: "match-modal__input",
						placeholder: m(F)("match.titlePlaceholder"),
						autocomplete: "off",
						onInput: nr
					}, null, 40, et), [[h, I.value]])]),
					a("div", tt, [a("label", nt, p(m(F)("filter.year")), 1), _(a("input", {
						id: "match-year",
						"onUpdate:modelValue": l[1] ||= (e) => L.value = e,
						type: "text",
						inputmode: "numeric",
						class: "match-modal__input numeric",
						placeholder: m(F)("match.yearPlaceholder"),
						autocomplete: "off"
					}, null, 8, rt), [[h, L.value]])]),
					s(b, {
						type: "submit",
						variant: "solid",
						"left-icon": "search",
						loading: z.value
					}, {
						default: g(() => [o(p(m(F)("match.search")), 1)]),
						_: 1
					}, 8, ["loading"])
				], 32),
				G.value && (G.value.original_filename || G.value.path || G.value.tags && Object.keys(G.value.tags).length) ? (u(), i("details", it, [a("summary", at, p(m(F)("match.sourceInfo")), 1), a("div", ot, [
					G.value.original_filename ? (u(), i("p", st, [a("span", ct, p(m(F)("match.fileLabel")), 1), a("code", null, p(G.value.original_filename), 1)])) : r("", !0),
					G.value.path ? (u(), i("p", {
						key: 1,
						class: "match-modal__source-path",
						title: G.value.path
					}, [a("span", ut, p(m(F)("match.pathLabel")), 1), a("span", { innerHTML: G.value.path.split(/[/\\]/).map((e) => e.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;")).join(" › ") }, null, 8, dt)], 8, lt)) : r("", !0),
					G.value.tags && Object.keys(G.value.tags).length ? (u(), i("dl", en, [(u(!0), i(e, null, f(G.value.tags, (t, n) => (u(), i(e, { key: String(n) }, [a("dt", null, p(n), 1), a("dd", null, p(t), 1)], 64))), 128))])) : r("", !0)
				])])) : r("", !0),
				H.value ? (u(), i("div", C, [
					s(x, {
						name: "alert",
						class: "match-modal__state-icon"
					}),
					a("p", w, p(m(F)("media.tmdbNotConfigured")), 1),
					a("p", T, p(m(F)("media.tmdbMetadataHint")), 1)
				])) : V.value ? (u(), i("div", E, [
					s(x, {
						name: "error",
						class: "match-modal__state-icon"
					}),
					a("p", D, p(V.value), 1),
					s(b, {
						variant: "outline",
						size: "sm",
						"left-icon": "rewind",
						onClick: $
					}, {
						default: g(() => [o(p(m(F)("match.tryAgain")), 1)]),
						_: 1
					})
				])) : z.value ? (u(), i("div", O, [s(ae, { label: m(F)("match.searching") }, null, 8, ["label"])])) : B.value && R.value.length === 0 ? (u(), i("div", k, [
					s(x, {
						name: "search",
						class: "match-modal__state-icon"
					}),
					a("p", tn, p(m(F)("match.noResults")), 1),
					a("p", nn, p(m(F)("match.noResultsHint")), 1)
				])) : R.value.length ? (u(), i(e, { key: 6 }, [W.value ? (u(), i("p", rn, p(W.value), 1)) : r("", !0), a("ul", an, [(u(!0), i(e, null, f(R.value, (e) => (u(), i("li", {
					key: Y(e),
					class: "match-modal__result"
				}, [
					a("div", A, [e.poster_url ? (u(), i("img", {
						key: 0,
						src: m(j)(e.poster_url),
						alt: e.title,
						loading: "lazy",
						decoding: "async"
					}, null, 8, on)) : (u(), i("div", sn, [s(x, { name: e.type === "tv" ? "tv" : "film" }, null, 8, ["name"])]))]),
					a("div", cn, [a("p", ln, [
						o(p(e.title) + " ", 1),
						e.year ? (u(), i("span", un, p(e.year), 1)) : r("", !0),
						a("span", dn, p(e.type), 1)
					]), e.overview ? (u(), i("p", er, p(e.overview), 1)) : r("", !0)]),
					s(b, {
						variant: "solid",
						size: "sm",
						loading: U.value === Y(e),
						disabled: U.value !== null && U.value !== Y(e),
						onClick: (t) => rr(e)
					}, {
						default: g(() => [o(p(m(F)("match.useThis")), 1)]),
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
}), [["__scopeId", "data-v-853762f0"]]);
export { j as default };

//# sourceMappingURL=MetadataMatchModal-WE90bHI9.js.map