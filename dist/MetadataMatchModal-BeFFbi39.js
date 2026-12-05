import { t as e } from "./rolldown-runtime-CGnMp29N.js";
import { F as t, M as n, l as r } from "./client-BgW9vvQv.js";
import { t as ee } from "./useAuthStore-BZ22xe6x.js";
import { t as te } from "./Modal-92dBsKaJ.js";
import { t as i } from "./Button-vXcAhJq4.js";
import { d as a, f as o } from "./messages-CJrHtZON.js";
import { t as ne } from "./Spinner-Dlurm9HU.js";
import { t as re } from "./useImageSrc-CSM61b-l.js";
import { n as ie } from "./useMessages-YyT0f4xD.js";
import { Fragment as s, computed as ae, createBlock as oe, createCommentVNode as c, createElementBlock as l, createElementVNode as u, createTextVNode as d, createVNode as f, defineComponent as p, onBeforeUnmount as se, openBlock as m, ref as h, renderList as g, toDisplayString as _, unref as v, vModelText as y, watch as ce, withCtx as b, withDirectives as x, withModifiers as le } from "vue";
// src/components/MetadataMatchModal.vue?vue&type=script&setup=true&lang.ts
var ue = { class: "match-modal" }, de = {
	key: 0,
	class: "match-modal__subject"
}, fe = { class: "match-modal__field match-modal__field--query" }, pe = {
	class: "match-modal__label",
	for: "match-query"
}, me = ["placeholder"], he = { class: "match-modal__field match-modal__field--year" }, ge = {
	class: "match-modal__label",
	for: "match-year"
}, _e = ["placeholder"], ve = {
	key: 1,
	class: "match-modal__source"
}, ye = { class: "match-modal__source-summary" }, be = { class: "match-modal__source-body" }, xe = {
	key: 0,
	class: "match-modal__source-filename"
}, Se = { class: "match-modal__source-label" }, Ce = ["title"], S = { class: "match-modal__source-label" }, C = ["innerHTML"], w = {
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
}, we = {
	key: 5,
	class: "match-modal__state",
	role: "status"
}, Te = { class: "match-modal__state-title" }, Ee = { class: "match-modal__state-hint" }, De = {
	key: 0,
	class: "match-modal__apply-error",
	role: "alert"
}, Oe = { class: "match-modal__results" }, ke = { class: "match-modal__poster" }, Ae = ["src", "alt"], je = {
	key: 1,
	class: "match-modal__poster-fallback",
	"aria-hidden": "true"
}, Me = { class: "match-modal__result-body" }, Ne = { class: "match-modal__result-title" }, Pe = {
	key: 0,
	class: "match-modal__result-year numeric"
}, Fe = { class: "match-modal__result-type" }, Ie = {
	key: 0,
	class: "match-modal__result-overview"
}, j = /*@__PURE__*/ p({
	__name: "MetadataMatchModal",
	props: {
		modelValue: { type: Boolean },
		item: {}
	},
	emits: ["update:modelValue", "applied"],
	setup(e, { emit: o }) {
		let { imgSrc: p } = re(), j = e, M = o, N = ee(), { t: P } = ie(), F = h(""), I = h(""), L = h([]), R = h(!1), z = h(!1), B = h(null), V = h(!1), H = h(null), U = h(null), W = h(null), G = h(!1), K = ae({
			get: () => j.modelValue,
			set: (e) => M("update:modelValue", e)
		}), q = null;
		function Le(e) {
			return typeof e == "object" && !!e && e.name === "AbortError";
		}
		function Re(e) {
			return e.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
		}
		function ze(e) {
			return e.split(/[/\\]/).map((e) => Re(e)).join(" › ");
		}
		function J(e) {
			return `${e.type}:${e.tmdb_id}`;
		}
		function Y() {
			q?.abort(), q = null;
		}
		function X() {
			L.value = [], R.value = !1, z.value = !1, B.value = null, V.value = !1, H.value = null, U.value = null, W.value = null, G.value = !1;
		}
		async function Z() {
			if (!j.item) return;
			q?.abort();
			let e = typeof AbortController < "u" ? new AbortController() : null;
			q = e;
			let n = () => q !== e;
			R.value = !0, z.value = !0, B.value = null, V.value = !1, U.value = null;
			try {
				let t = await N.client.matchSearch(j.item.id, {
					query: F.value.trim() || void 0,
					year: I.value.trim() || void 0
				}, e?.signal);
				if (n()) return;
				if (L.value = t.results, W.value = t.context ?? null, W.value?.parsed_title && !G.value) {
					let e = W.value.parsed_title;
					F.value !== e && (F.value = e);
				}
			} catch (e) {
				if (n() || Le(e)) return;
				L.value = [], r(e) ? V.value = !0 : B.value = t(e, "Search failed. Please try again.");
			} finally {
				n() || (R.value = !1);
			}
		}
		function Q() {
			Z();
		}
		function $() {
			let e = j.item?.name ?? "";
			G.value = F.value !== e;
		}
		async function Be(e) {
			if (j.item && !H.value) {
				H.value = J(e), U.value = null;
				try {
					let t = await N.client.matchApply(j.item.id, {
						tmdb_id: e.tmdb_id,
						type: e.type
					});
					M("applied", t.item), K.value = !1;
				} catch (e) {
					r(e) ? V.value = !0 : e instanceof n && e.status === 422 ? U.value = P("match.noDetails") : U.value = t(e, "Could not apply that match. Please try again.");
				} finally {
					H.value = null;
				}
			}
		}
		return ce(() => j.modelValue, (e) => {
			e && j.item ? (X(), F.value = j.item.name ?? "", I.value = j.item.year == null ? "" : String(j.item.year), Z()) : e || (Y(), X());
		}, { immediate: !0 }), se(Y), (t, n) => (m(), oe(te, {
			modelValue: K.value,
			"onUpdate:modelValue": n[2] ||= (e) => K.value = e,
			title: v(P)("itemActions.matchMetadata"),
			size: "lg"
		}, {
			default: b(() => [u("div", ue, [
				e.item ? (m(), l("p", de, _(e.item.year ? v(P)("match.subjectWithYear", {
					name: e.item.name,
					year: e.item.year
				}) : v(P)("match.subjectNoYear", { name: e.item.name })), 1)) : c("", !0),
				u("form", {
					class: "match-modal__form",
					onSubmit: le(Q, ["prevent"])
				}, [
					u("div", fe, [u("label", pe, _(v(P)("match.search")), 1), x(u("input", {
						id: "match-query",
						"onUpdate:modelValue": n[0] ||= (e) => F.value = e,
						type: "text",
						class: "match-modal__input",
						placeholder: v(P)("match.titlePlaceholder"),
						autocomplete: "off",
						onInput: $
					}, null, 40, me), [[y, F.value]])]),
					u("div", he, [u("label", ge, _(v(P)("filter.year")), 1), x(u("input", {
						id: "match-year",
						"onUpdate:modelValue": n[1] ||= (e) => I.value = e,
						type: "text",
						inputmode: "numeric",
						class: "match-modal__input numeric",
						placeholder: v(P)("match.yearPlaceholder"),
						autocomplete: "off"
					}, null, 8, _e), [[y, I.value]])]),
					f(i, {
						type: "submit",
						variant: "solid",
						"left-icon": "search",
						loading: R.value
					}, {
						default: b(() => [d(_(v(P)("match.search")), 1)]),
						_: 1
					}, 8, ["loading"])
				], 32),
				W.value && (W.value.original_filename || W.value.path || W.value.tags && Object.keys(W.value.tags).length) ? (m(), l("details", ve, [u("summary", ye, _(v(P)("match.sourceInfo")), 1), u("div", be, [
					W.value.original_filename ? (m(), l("p", xe, [u("span", Se, _(v(P)("match.fileLabel")), 1), u("code", null, _(W.value.original_filename), 1)])) : c("", !0),
					W.value.path ? (m(), l("p", {
						key: 1,
						class: "match-modal__source-path",
						title: W.value.path
					}, [u("span", S, _(v(P)("match.pathLabel")), 1), u("span", { innerHTML: ze(W.value.path) }, null, 8, C)], 8, Ce)) : c("", !0),
					W.value.tags && Object.keys(W.value.tags).length ? (m(), l("dl", w, [(m(!0), l(s, null, g(W.value.tags, (e, t) => (m(), l(s, { key: String(t) }, [u("dt", null, _(t), 1), u("dd", null, _(e), 1)], 64))), 128))])) : c("", !0)
				])])) : c("", !0),
				V.value ? (m(), l("div", T, [
					f(a, {
						name: "alert",
						class: "match-modal__state-icon"
					}),
					u("p", E, _(v(P)("media.tmdbNotConfigured")), 1),
					u("p", D, _(v(P)("media.tmdbMetadataHint")), 1)
				])) : B.value ? (m(), l("div", O, [
					f(a, {
						name: "error",
						class: "match-modal__state-icon"
					}),
					u("p", k, _(B.value), 1),
					f(i, {
						variant: "outline",
						size: "sm",
						"left-icon": "rewind",
						onClick: Q
					}, {
						default: b(() => [d(_(v(P)("match.tryAgain")), 1)]),
						_: 1
					})
				])) : R.value ? (m(), l("div", A, [f(ne, { label: v(P)("match.searching") }, null, 8, ["label"])])) : z.value && L.value.length === 0 ? (m(), l("div", we, [
					f(a, {
						name: "search",
						class: "match-modal__state-icon"
					}),
					u("p", Te, _(v(P)("match.noResults")), 1),
					u("p", Ee, _(v(P)("match.noResultsHint")), 1)
				])) : L.value.length ? (m(), l(s, { key: 6 }, [U.value ? (m(), l("p", De, _(U.value), 1)) : c("", !0), u("ul", Oe, [(m(!0), l(s, null, g(L.value, (e) => (m(), l("li", {
					key: J(e),
					class: "match-modal__result"
				}, [
					u("div", ke, [e.poster_url ? (m(), l("img", {
						key: 0,
						src: v(p)(e.poster_url),
						alt: e.title,
						loading: "lazy",
						decoding: "async"
					}, null, 8, Ae)) : (m(), l("div", je, [f(a, { name: e.type === "tv" ? "tv" : "film" }, null, 8, ["name"])]))]),
					u("div", Me, [u("p", Ne, [
						d(_(e.title) + " ", 1),
						e.year ? (m(), l("span", Pe, _(e.year), 1)) : c("", !0),
						u("span", Fe, _(e.type), 1)
					]), e.overview ? (m(), l("p", Ie, _(e.overview), 1)) : c("", !0)]),
					f(i, {
						variant: "solid",
						size: "sm",
						loading: H.value === J(e),
						disabled: H.value !== null && H.value !== J(e),
						onClick: (t) => Be(e)
					}, {
						default: b(() => [d(_(v(P)("match.useThis")), 1)]),
						_: 1
					}, 8, [
						"loading",
						"disabled",
						"onClick"
					])
				]))), 128))])], 64)) : c("", !0)
			])]),
			_: 1
		}, 8, ["modelValue", "title"]));
	}
}), M = /* @__PURE__ */ e({ default: () => N }), N = /*#__PURE__*/ o(j, [["__scopeId", "data-v-853762f0"]]);
export { M as n, N as t };

//# sourceMappingURL=MetadataMatchModal-BeFFbi39.js.map