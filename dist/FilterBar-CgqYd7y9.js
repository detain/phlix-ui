import { t as e } from "./rolldown-runtime-BMBA7GOT.js";
import { Fragment as t, Transition as ee, computed as n, createBlock as r, createCommentVNode as i, createElementBlock as a, createElementVNode as o, createTextVNode as s, createVNode as c, defineComponent as l, normalizeClass as te, onBeforeUnmount as ne, onMounted as re, openBlock as u, ref as d, renderList as f, toDisplayString as p, unref as m, vModelText as h, watch as ie, withCtx as g, withDirectives as _, withKeys as v, withModifiers as ae } from "vue";
import { t as oe } from "./useMediaStore-DZvz0qo5.js";
import { a as se } from "./usePreferencesStore-D5Y4DAKX.js";
import { t as y } from "./Icon-CW9FfPUX.js";
import { t as b } from "./Chip-CTQ2b8RS.js";
import { t as x } from "./Combobox-sfFSLsH6.js";
import { t as ce } from "./Select-D-dsGxNW.js";
import { t as le } from "./Badge-CU4oiu5A.js";
import { t as ue } from "./IconButton-8aotsTxz.js";
import { n as de } from "./useMessages-Br-x7cJ8.js";
import { n as et } from "./debounce-Cz3OzTuk.js";
import { t as S } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
// src/components/FilterBar.vue?vue&type=script&setup=true&lang.ts
var tt = { class: "filterbar__main" }, nt = { class: "filterbar__search" }, rt = ["placeholder", "aria-label"], it = ["aria-label"], at = { class: "filterbar__sort" }, ot = ["aria-label"], st = ["aria-expanded"], ct = ["aria-label"], lt = {
	key: 0,
	class: "filterbar__advanced"
}, ut = { class: "filterbar__field" }, dt = { class: "filterbar__field-label" }, en = { class: "filterbar__field" }, tn = { class: "filterbar__field-label" }, nn = ["aria-label"], rn = { class: "filterbar__field" }, an = { class: "filterbar__field-label" }, C = ["aria-label"], w = { class: "filterbar__field" }, T = { class: "filterbar__field-label" }, on = ["aria-label"], sn = { class: "filterbar__field" }, cn = { class: "filterbar__field-label" }, ln = { class: "filterbar__years" }, un = { class: "filterbar__field" }, dn = { class: "filterbar__field-label" }, er = { class: "filterbar__ratings" }, tr = { class: "filterbar__rating-input" }, nr = ["value", "aria-label"], rr = { class: "filterbar__rating-input" }, ir = ["value", "aria-label"], ar = { class: "filterbar__field filterbar__presets" }, or = { class: "filterbar__field-label" }, sr = { class: "filterbar__chips" }, cr = {
	key: 0,
	class: "filterbar__presets-empty"
}, lr = {
	key: 0,
	class: "filterbar__preset-save"
}, ur = [
	"placeholder",
	"aria-label",
	"onKeydown"
], dr = ["disabled"], ei = { class: "filterbar__active" }, ti = {
	class: "filterbar__count",
	"aria-live": "polite"
}, E = { class: "filterbar__pills" }, D = /*@__PURE__*/ l({
	__name: "FilterBar",
	props: {
		searchDebounce: { default: 250 },
		sticky: {
			type: Boolean,
			default: !0
		},
		showArtistSort: {
			type: Boolean,
			default: !1
		}
	},
	emits: ["change"],
	setup(e, { emit: l }) {
		let S = e, D = l, O = oe(), k = se(), { t: A } = de(), ni = n(() => [
			...S.showArtistSort ? [{
				value: "artist",
				label: A("filter.sortArtist")
			}] : [],
			{
				value: "name",
				label: A("filter.sortName")
			},
			{
				value: "year",
				label: A("filter.year")
			},
			{
				value: "rating",
				label: A("filter.rating")
			},
			{
				value: "date_added",
				label: A("filter.sortDateAdded")
			},
			{
				value: "runtime",
				label: A("filter.sortRuntime")
			},
			{
				value: "genre",
				label: A("filter.sortGenre")
			}
		]), j = d(O.search), M;
		ie(() => O.search, (e) => {
			e !== j.value.trim() && (j.value = e);
		});
		function ri() {
			M?.cancel(), M = et(() => {
				O.setSearch(j.value.trim()), D("change");
			}, S.searchDebounce), M();
		}
		function N() {
			j.value = "", O.setSearch(""), D("change");
		}
		let P = d(null), F = d(0), ii = n(() => O.availableGenres.filter((e) => !O.selectedGenres.includes(e)));
		function ai(e) {
			if (e == null || e === "") return;
			let t = String(e);
			O.selectedGenres.includes(t) || (O.setGenres([...O.selectedGenres, t]), D("change")), P.value = null, F.value++;
		}
		function I(e) {
			let t = O.selectedRatings;
			O.setRatings(t.includes(e) ? t.filter((t) => t !== e) : [...t, e]), D("change");
		}
		function L(e) {
			let t = O.selectedTypes;
			O.setTypes(t.includes(e) ? t.filter((t) => t !== e) : [...t, e]), D("change");
		}
		let oi = n(() => [{
			value: "matched",
			label: A("filter.matched")
		}, {
			value: "unmatched",
			label: A("filter.unmatched")
		}]);
		function R(e) {
			O.setMatchStatus(O.matchStatus === e ? "" : e), D("change");
		}
		let si = n(() => {
			try {
				return (/* @__PURE__ */ new Date()).getFullYear();
			} catch {
				return 2025;
			}
		}), z = n(() => {
			let e = [];
			for (let t = si.value; t >= 1900; t--) e.push({
				value: t,
				label: String(t)
			});
			return e;
		});
		function B(e) {
			O.setYearRange(e == null || e === "" ? void 0 : Number(e), O.yearTo), D("change");
		}
		function V(e) {
			O.setYearRange(O.yearFrom, e == null || e === "" ? void 0 : Number(e)), D("change");
		}
		function H(e) {
			O.setMinRating(e == null ? void 0 : Number(e)), D("change");
		}
		function U(e) {
			O.setMaxRating(e == null ? void 0 : Number(e)), D("change");
		}
		function ci(e) {
			O.setSort(e), D("change");
		}
		function li() {
			O.order = O.order === "asc" ? "desc" : "asc", O.offset = 0, D("change");
		}
		let ui = n(() => [
			{
				value: "grid",
				label: A("filter.viewGrid"),
				icon: "grid"
			},
			{
				value: "list",
				label: A("filter.viewList"),
				icon: "list"
			},
			{
				value: "backdrop",
				label: A("filter.viewBackdrop"),
				icon: "backdrop"
			},
			{
				value: "table",
				label: A("filter.viewTable"),
				icon: "table"
			}
		]), W = n(() => {
			let e = [];
			return O.search && e.push({
				key: "search",
				label: `“${O.search}”`,
				remove: N
			}), O.selectedGenres.forEach((t) => e.push({
				key: `g:${t}`,
				label: t,
				remove: () => {
					O.setGenres(O.selectedGenres.filter((e) => e !== t)), D("change");
				}
			})), O.selectedRatings.forEach((t) => e.push({
				key: `r:${t}`,
				label: t,
				remove: () => I(t)
			})), O.selectedTypes.forEach((t) => e.push({
				key: `t:${t}`,
				label: t,
				remove: () => L(t)
			})), O.selectedActors.forEach((t) => e.push({
				key: `a:${t}`,
				label: t,
				remove: () => function(e) {
					O.setActors(O.selectedActors.filter((t) => t !== e)), D("change");
				}(t)
			})), O.matchStatus && e.push({
				key: "match",
				label: O.matchStatus === "matched" ? A("filter.matched") : A("filter.unmatched"),
				remove: () => R(O.matchStatus)
			}), O.yearFrom !== void 0 && e.push({
				key: "yf",
				label: A("filter.pillFrom", { year: O.yearFrom }),
				remove: () => B(null)
			}), O.yearTo !== void 0 && e.push({
				key: "yt",
				label: A("filter.pillTo", { year: O.yearTo }),
				remove: () => V(null)
			}), O.minRating !== void 0 && e.push({
				key: "minR",
				label: A("filter.pillMinRating", { rating: O.minRating.toFixed(1) }),
				remove: () => H(null)
			}), O.maxRating !== void 0 && e.push({
				key: "maxR",
				label: A("filter.pillMaxRating", { rating: O.maxRating.toFixed(1) }),
				remove: () => U(null)
			}), e;
		}), G = n(() => W.value.length > 0), K = n(() => O.selectedGenres.length + O.selectedRatings.length + O.selectedTypes.length + O.selectedActors.length + +!!O.matchStatus + (O.yearFrom === void 0 ? 0 : 1) + (O.yearTo === void 0 ? 0 : 1) + (O.minRating === void 0 ? 0 : 1) + (O.maxRating === void 0 ? 0 : 1));
		function di() {
			j.value = "", O.setSearch(""), O.setGenres([]), O.setRatings([]), O.setTypes([]), O.setActors([]), O.setMatchStatus(""), O.setYearRange(void 0, void 0), O.setMinRating(void 0), O.setMaxRating(void 0), D("change");
		}
		let q = d(!1), J = n(() => k.filterPresets), Y = d(!1), X = d("");
		function ea() {
			Y.value = !0, X.value = "";
		}
		function Z() {
			let e = X.value.trim();
			e && (k.saveFilterPreset(e, O.toQuery()), Y.value = !1, X.value = "");
		}
		let Q = d(!1);
		function $() {
			typeof window < "u" && (Q.value = window.scrollY > 24);
		}
		return re(() => {
			S.sticky && typeof window < "u" && (window.addEventListener("scroll", $, { passive: !0 }), $());
		}), ne(() => {
			M?.cancel(), typeof window < "u" && window.removeEventListener("scroll", $);
		}), (n, l) => (u(), a("div", { class: te(["filterbar", {
			"is-sticky": e.sticky,
			"is-stuck": e.sticky && Q.value
		}]) }, [
			o("div", tt, [
				o("label", nt, [
					c(y, {
						name: "search",
						class: "filterbar__search-icon"
					}),
					_(o("input", {
						"onUpdate:modelValue": l[0] ||= (e) => j.value = e,
						type: "search",
						class: "filterbar__search-input",
						placeholder: m(A)("filter.searchHint"),
						"aria-label": m(A)("filter.searchAria"),
						onInput: ri
					}, null, 40, rt), [[h, j.value]]),
					j.value ? (u(), a("button", {
						key: 0,
						type: "button",
						class: "filterbar__search-clear",
						"aria-label": m(A)("filter.clearSearchAria"),
						onClick: N
					}, [c(y, { name: "x" })], 8, it)) : i("", !0)
				]),
				o("div", at, [c(ce, {
					"model-value": m(O).sort,
					options: ni.value,
					label: m(A)("filter.sortBy"),
					"onUpdate:modelValue": ci
				}, null, 8, [
					"model-value",
					"options",
					"label"
				]), o("button", {
					type: "button",
					class: "filterbar__order",
					"aria-label": m(O).order === "asc" ? m(A)("filter.sortAscending") : m(A)("filter.sortDescending"),
					onClick: li
				}, [c(y, { name: m(O).order === "asc" ? "arrow-up" : "arrow-down" }, null, 8, ["name"])], 8, ot)]),
				o("button", {
					type: "button",
					class: "filterbar__toggle",
					"aria-expanded": q.value,
					onClick: l[1] ||= (e) => q.value = !q.value
				}, [
					c(y, { name: "filter" }),
					o("span", null, p(m(A)("filter.filters")), 1),
					K.value ? (u(), r(le, {
						key: 0,
						class: "filterbar__toggle-badge"
					}, {
						default: g(() => [s(p(K.value), 1)]),
						_: 1
					})) : i("", !0),
					c(y, {
						name: q.value ? "chevron-up" : "chevron-down",
						class: "filterbar__toggle-caret"
					}, null, 8, ["name"])
				], 8, st),
				o("div", {
					class: "filterbar__views",
					role: "group",
					"aria-label": m(A)("filter.viewModeGroup")
				}, [(u(!0), a(t, null, f(ui.value, (e) => (u(), r(ue, {
					key: e.value,
					name: e.icon,
					label: e.label,
					size: "sm",
					pressed: m(k).viewMode === e.value,
					onClick: (t) => function(e) {
						k.viewMode = e;
					}(e.value)
				}, null, 8, [
					"name",
					"label",
					"pressed",
					"onClick"
				]))), 128))], 8, ct)
			]),
			c(ee, { name: "filterbar-panel" }, {
				default: g(() => [q.value ? (u(), a("div", lt, [
					o("div", ut, [o("span", dt, p(m(A)("filter.genres")), 1), (u(), r(x, {
						key: F.value,
						"model-value": P.value,
						options: ii.value,
						label: m(A)("filter.genres"),
						placeholder: m(A)("filter.addGenre"),
						"onUpdate:modelValue": ai
					}, null, 8, [
						"model-value",
						"options",
						"label",
						"placeholder"
					]))]),
					o("div", en, [o("span", tn, p(m(A)("filter.rating")), 1), o("div", {
						class: "filterbar__chips",
						role: "group",
						"aria-label": m(A)("filter.rating")
					}, [(u(!0), a(t, null, f(m(O).availableRatings, (e) => (u(), r(b, {
						key: e,
						selected: m(O).selectedRatings.includes(e),
						"onUpdate:selected": (t) => I(e)
					}, {
						default: g(() => [s(p(e), 1)]),
						_: 2
					}, 1032, ["selected", "onUpdate:selected"]))), 128))], 8, nn)]),
					o("div", rn, [o("span", an, p(m(A)("filter.type")), 1), o("div", {
						class: "filterbar__chips",
						role: "group",
						"aria-label": m(A)("filter.type")
					}, [(u(!0), a(t, null, f(m(O).availableTypes, (e) => (u(), r(b, {
						key: e,
						selected: m(O).selectedTypes.includes(e),
						"onUpdate:selected": (t) => L(e)
					}, {
						default: g(() => [s(p(e), 1)]),
						_: 2
					}, 1032, ["selected", "onUpdate:selected"]))), 128))], 8, C)]),
					o("div", w, [o("span", T, p(m(A)("filter.metadata")), 1), o("div", {
						class: "filterbar__chips",
						role: "group",
						"aria-label": m(A)("filter.matchStatusGroup")
					}, [(u(!0), a(t, null, f(oi.value, (e) => (u(), r(b, {
						key: e.value,
						selected: m(O).matchStatus === e.value,
						"onUpdate:selected": (t) => R(e.value)
					}, {
						default: g(() => [s(p(e.label), 1)]),
						_: 2
					}, 1032, ["selected", "onUpdate:selected"]))), 128))], 8, on)]),
					o("div", sn, [o("span", cn, p(m(A)("filter.year")), 1), o("div", ln, [
						c(x, {
							"model-value": m(O).yearFrom ?? null,
							options: z.value,
							placeholder: m(A)("filter.yearFromHint"),
							label: m(A)("filter.yearFrom"),
							"onUpdate:modelValue": B
						}, null, 8, [
							"model-value",
							"options",
							"placeholder",
							"label"
						]),
						l[6] ||= o("span", {
							class: "filterbar__years-dash",
							"aria-hidden": "true"
						}, "–", -1),
						c(x, {
							"model-value": m(O).yearTo ?? null,
							options: z.value,
							placeholder: m(A)("filter.yearToHint"),
							label: m(A)("filter.yearTo"),
							"onUpdate:modelValue": V
						}, null, 8, [
							"model-value",
							"options",
							"placeholder",
							"label"
						])
					])]),
					o("div", un, [o("span", dn, p(m(A)("filter.ratingRange")), 1), o("div", er, [
						o("label", tr, [o("span", null, p(m(A)("filter.min")), 1), o("input", {
							type: "number",
							class: "filterbar__rating-number",
							value: m(O).minRating ?? "",
							placeholder: "0",
							min: "0",
							max: "10",
							step: "0.5",
							"aria-label": m(A)("filter.minRating"),
							onChange: l[2] ||= (e) => H(e.target.value === "" ? null : Number(e.target.value))
						}, null, 40, nr)]),
						l[7] ||= o("span", {
							class: "filterbar__years-dash",
							"aria-hidden": "true"
						}, "–", -1),
						o("label", rr, [o("span", null, p(m(A)("filter.max")), 1), o("input", {
							type: "number",
							class: "filterbar__rating-number",
							value: m(O).maxRating ?? "",
							placeholder: "10",
							min: "0",
							max: "10",
							step: "0.5",
							"aria-label": m(A)("filter.maxRating"),
							onChange: l[3] ||= (e) => U(e.target.value === "" ? null : Number(e.target.value))
						}, null, 40, ir)])
					])]),
					o("div", ar, [
						o("span", or, p(m(A)("filter.presets")), 1),
						o("div", sr, [(u(!0), a(t, null, f(J.value, (e) => (u(), r(b, {
							key: e.id,
							removable: "",
							"remove-label": m(A)("filter.deletePreset", { name: e.name }),
							onClick: (t) => function(e) {
								O.applyQuery(e.query), j.value = O.search, D("change");
							}(e),
							onRemove: (t) => function(e) {
								k.removeFilterPreset(e.id);
							}(e)
						}, {
							default: g(() => [s(p(e.name), 1)]),
							_: 2
						}, 1032, [
							"remove-label",
							"onClick",
							"onRemove"
						]))), 128)), J.value.length ? i("", !0) : (u(), a("span", cr, p(m(A)("filter.noPresets")), 1))]),
						Y.value ? (u(), a("div", lr, [_(o("input", {
							"onUpdate:modelValue": l[4] ||= (e) => X.value = e,
							type: "text",
							class: "filterbar__preset-input",
							placeholder: m(A)("filter.presetName"),
							"aria-label": m(A)("filter.presetName"),
							onKeydown: [v(ae(Z, ["prevent"]), ["enter"]), l[5] ||= v((e) => Y.value = !1, ["esc"])]
						}, null, 40, ur), [[h, X.value]]), o("button", {
							type: "button",
							class: "filterbar__preset-confirm",
							onClick: Z
						}, [c(y, { name: "check" }), s(" " + p(m(A)("filter.save")), 1)])])) : (u(), a("button", {
							key: 1,
							type: "button",
							class: "filterbar__preset-add",
							disabled: !G.value,
							onClick: ea
						}, [c(y, { name: "plus" }), s(" " + p(m(A)("filter.saveCurrent")), 1)], 8, dr))
					])
				])) : i("", !0)]),
				_: 1
			}),
			o("div", ei, [o("span", ti, p(m(A)("library.titlesCount", {
				count: m(O).total,
				total: m(O).total.toLocaleString()
			})), 1), G.value ? (u(), a(t, { key: 0 }, [o("div", E, [(u(!0), a(t, null, f(W.value, (e) => (u(), r(b, {
				key: e.key,
				removable: "",
				"remove-label": m(A)("filter.removePill", { label: e.label }),
				onRemove: e.remove
			}, {
				default: g(() => [s(p(e.label), 1)]),
				_: 2
			}, 1032, ["remove-label", "onRemove"]))), 128))]), o("button", {
				type: "button",
				class: "filterbar__clear",
				onClick: di
			}, p(m(A)("filter.clearAll")), 1)], 64)) : i("", !0)])
		], 2));
	}
}), O = /* @__PURE__ */ e({ default: () => k }), k = /*#__PURE__*/ S(D, [["__scopeId", "data-v-80d63ae6"]]);
export { O as n, k as t };

//# sourceMappingURL=FilterBar-CgqYd7y9.js.map