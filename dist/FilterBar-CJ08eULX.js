import { t as e } from "./rolldown-runtime-BMBA7GOT.js";
import { Fragment as t, Transition as ee, computed as n, createBlock as r, createCommentVNode as i, createElementBlock as a, createElementVNode as o, createTextVNode as s, createVNode as c, defineComponent as l, normalizeClass as te, onBeforeUnmount as ne, onMounted as re, openBlock as u, ref as d, renderList as f, toDisplayString as p, unref as m, vModelText as h, vShow as ie, watch as ae, withCtx as g, withDirectives as _, withKeys as v, withModifiers as oe } from "vue";
import { t as se } from "./useMediaStore-Bu9uT5wp.js";
import { a as ce } from "./usePreferencesStore-DCF7U7J6.js";
import { d as y, f as b } from "./messages-DNOvS52D.js";
import { t as x } from "./Chip-DlB-E5ff.js";
import { t as S } from "./Combobox-DbnJANmX.js";
import { t as le } from "./Select-DVeoh14h.js";
import { t as ue } from "./Badge-C7GqPYGo.js";
import { t as de } from "./IconButton-CwjZJXh8.js";
import { n as et } from "./useMessages-CyjUQgsH.js";
import { n as tt } from "./debounce-Cz3OzTuk.js";
// src/components/FilterBar.vue?vue&type=script&setup=true&lang.ts
var nt = { class: "filterbar__main" }, rt = { class: "filterbar__search" }, it = ["placeholder", "aria-label"], at = ["aria-label"], ot = { class: "filterbar__sort" }, st = ["aria-label"], ct = ["aria-expanded"], lt = ["aria-label"], ut = { class: "filterbar__advanced" }, dt = { class: "filterbar__field" }, en = { class: "filterbar__field-label" }, tn = { class: "filterbar__field" }, nn = { class: "filterbar__field-label" }, rn = ["aria-label"], an = { class: "filterbar__field" }, C = { class: "filterbar__field-label" }, w = ["aria-label"], T = { class: "filterbar__field" }, on = { class: "filterbar__field-label" }, sn = ["aria-label"], cn = { class: "filterbar__field" }, ln = { class: "filterbar__field-label" }, un = { class: "filterbar__years" }, dn = { class: "filterbar__field" }, er = { class: "filterbar__field-label" }, tr = { class: "filterbar__ratings" }, nr = { class: "filterbar__rating-input" }, rr = ["value", "aria-label"], ir = { class: "filterbar__rating-input" }, ar = ["value", "aria-label"], or = { class: "filterbar__field filterbar__presets" }, sr = { class: "filterbar__field-label" }, cr = { class: "filterbar__chips" }, lr = {
	key: 0,
	class: "filterbar__presets-empty"
}, ur = {
	key: 0,
	class: "filterbar__preset-save"
}, dr = [
	"placeholder",
	"aria-label",
	"onKeydown"
], ei = ["disabled"], ti = { class: "filterbar__active" }, ni = {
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
		let b = e, D = l, O = se(), k = ce(), { t: A } = et(), ri = n(() => [
			...b.showArtistSort ? [{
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
		ae(() => O.search, (e) => {
			e !== j.value.trim() && (j.value = e);
		});
		function ii() {
			M?.cancel(), M = tt(() => {
				O.setSearch(j.value.trim()), D("change");
			}, b.searchDebounce), M();
		}
		function N() {
			j.value = "", O.setSearch(""), D("change");
		}
		let P = d(null), F = d(0), ai = n(() => O.availableGenres.filter((e) => !O.selectedGenres.includes(e)));
		function oi(e) {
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
		let si = n(() => [{
			value: "matched",
			label: A("filter.matched")
		}, {
			value: "unmatched",
			label: A("filter.unmatched")
		}]);
		function R(e) {
			O.setMatchStatus(O.matchStatus === e ? "" : e), D("change");
		}
		let ci = n(() => {
			try {
				return (/* @__PURE__ */ new Date()).getFullYear();
			} catch {
				return 2025;
			}
		}), z = n(() => {
			let e = [];
			for (let t = ci.value; t >= 1900; t--) e.push({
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
		function li(e) {
			O.setSort(e), D("change");
		}
		function ui() {
			O.order = O.order === "asc" ? "desc" : "asc", O.offset = 0, D("change");
		}
		let di = n(() => [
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
		function ea() {
			j.value = "", O.setSearch(""), O.setGenres([]), O.setRatings([]), O.setTypes([]), O.setActors([]), O.setMatchStatus(""), O.setYearRange(void 0, void 0), O.setMinRating(void 0), O.setMaxRating(void 0), D("change");
		}
		let q = d(!1), J = n(() => k.filterPresets), Y = d(!1), X = d("");
		function ta() {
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
			b.sticky && typeof window < "u" && (window.addEventListener("scroll", $, { passive: !0 }), $());
		}), ne(() => {
			M?.cancel(), typeof window < "u" && window.removeEventListener("scroll", $);
		}), (n, l) => (u(), a("div", { class: te(["filterbar", {
			"is-sticky": e.sticky,
			"is-stuck": e.sticky && Q.value
		}]) }, [
			o("div", nt, [
				o("label", rt, [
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
						onInput: ii
					}, null, 40, it), [[h, j.value]]),
					j.value ? (u(), a("button", {
						key: 0,
						type: "button",
						class: "filterbar__search-clear",
						"aria-label": m(A)("filter.clearSearchAria"),
						onClick: N
					}, [c(y, { name: "x" })], 8, at)) : i("", !0)
				]),
				o("div", ot, [c(le, {
					"model-value": m(O).sort,
					options: ri.value,
					label: m(A)("filter.sortBy"),
					"onUpdate:modelValue": li
				}, null, 8, [
					"model-value",
					"options",
					"label"
				]), o("button", {
					type: "button",
					class: "filterbar__order",
					"aria-label": m(O).order === "asc" ? m(A)("filter.sortAscending") : m(A)("filter.sortDescending"),
					onClick: ui
				}, [c(y, { name: m(O).order === "asc" ? "arrow-up" : "arrow-down" }, null, 8, ["name"])], 8, st)]),
				o("button", {
					type: "button",
					class: "filterbar__toggle",
					"aria-expanded": q.value,
					onClick: l[1] ||= (e) => q.value = !q.value
				}, [
					c(y, { name: "filter" }),
					o("span", null, p(m(A)("filter.filters")), 1),
					K.value ? (u(), r(ue, {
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
				], 8, ct),
				o("div", {
					class: "filterbar__views",
					role: "group",
					"aria-label": m(A)("filter.viewModeGroup")
				}, [(u(!0), a(t, null, f(di.value, (e) => (u(), r(de, {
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
				]))), 128))], 8, lt)
			]),
			c(ee, {
				name: "filterbar-panel",
				persisted: ""
			}, {
				default: g(() => [_(o("div", ut, [
					o("div", dt, [o("span", en, p(m(A)("filter.genres")), 1), (u(), r(S, {
						key: F.value,
						"model-value": P.value,
						options: ai.value,
						label: m(A)("filter.genres"),
						placeholder: m(A)("filter.addGenre"),
						"onUpdate:modelValue": oi
					}, null, 8, [
						"model-value",
						"options",
						"label",
						"placeholder"
					]))]),
					o("div", tn, [o("span", nn, p(m(A)("filter.rating")), 1), o("div", {
						class: "filterbar__chips",
						role: "group",
						"aria-label": m(A)("filter.rating")
					}, [(u(!0), a(t, null, f(m(O).availableRatings, (e) => (u(), r(x, {
						key: e,
						selected: m(O).selectedRatings.includes(e),
						"onUpdate:selected": (t) => I(e)
					}, {
						default: g(() => [s(p(e), 1)]),
						_: 2
					}, 1032, ["selected", "onUpdate:selected"]))), 128))], 8, rn)]),
					o("div", an, [o("span", C, p(m(A)("filter.type")), 1), o("div", {
						class: "filterbar__chips",
						role: "group",
						"aria-label": m(A)("filter.type")
					}, [(u(!0), a(t, null, f(m(O).availableTypes, (e) => (u(), r(x, {
						key: e,
						selected: m(O).selectedTypes.includes(e),
						"onUpdate:selected": (t) => L(e)
					}, {
						default: g(() => [s(p(e), 1)]),
						_: 2
					}, 1032, ["selected", "onUpdate:selected"]))), 128))], 8, w)]),
					o("div", T, [o("span", on, p(m(A)("filter.metadata")), 1), o("div", {
						class: "filterbar__chips",
						role: "group",
						"aria-label": m(A)("filter.matchStatusGroup")
					}, [(u(!0), a(t, null, f(si.value, (e) => (u(), r(x, {
						key: e.value,
						selected: m(O).matchStatus === e.value,
						"onUpdate:selected": (t) => R(e.value)
					}, {
						default: g(() => [s(p(e.label), 1)]),
						_: 2
					}, 1032, ["selected", "onUpdate:selected"]))), 128))], 8, sn)]),
					o("div", cn, [o("span", ln, p(m(A)("filter.year")), 1), o("div", un, [
						c(S, {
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
						c(S, {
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
					o("div", dn, [o("span", er, p(m(A)("filter.ratingRange")), 1), o("div", tr, [
						o("label", nr, [o("span", null, p(m(A)("filter.min")), 1), o("input", {
							type: "number",
							class: "filterbar__rating-number",
							value: m(O).minRating ?? "",
							placeholder: "0",
							min: "0",
							max: "10",
							step: "0.5",
							"aria-label": m(A)("filter.minRating"),
							onChange: l[2] ||= (e) => H(e.target.value === "" ? null : Number(e.target.value))
						}, null, 40, rr)]),
						l[7] ||= o("span", {
							class: "filterbar__years-dash",
							"aria-hidden": "true"
						}, "–", -1),
						o("label", ir, [o("span", null, p(m(A)("filter.max")), 1), o("input", {
							type: "number",
							class: "filterbar__rating-number",
							value: m(O).maxRating ?? "",
							placeholder: "10",
							min: "0",
							max: "10",
							step: "0.5",
							"aria-label": m(A)("filter.maxRating"),
							onChange: l[3] ||= (e) => U(e.target.value === "" ? null : Number(e.target.value))
						}, null, 40, ar)])
					])]),
					o("div", or, [
						o("span", sr, p(m(A)("filter.presets")), 1),
						o("div", cr, [(u(!0), a(t, null, f(J.value, (e) => (u(), r(x, {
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
						]))), 128)), J.value.length ? i("", !0) : (u(), a("span", lr, p(m(A)("filter.noPresets")), 1))]),
						Y.value ? (u(), a("div", ur, [_(o("input", {
							"onUpdate:modelValue": l[4] ||= (e) => X.value = e,
							type: "text",
							class: "filterbar__preset-input",
							placeholder: m(A)("filter.presetName"),
							"aria-label": m(A)("filter.presetName"),
							onKeydown: [v(oe(Z, ["prevent"]), ["enter"]), l[5] ||= v((e) => Y.value = !1, ["esc"])]
						}, null, 40, dr), [[h, X.value]]), o("button", {
							type: "button",
							class: "filterbar__preset-confirm",
							onClick: Z
						}, [c(y, { name: "check" }), s(" " + p(m(A)("filter.save")), 1)])])) : (u(), a("button", {
							key: 1,
							type: "button",
							class: "filterbar__preset-add",
							disabled: !G.value,
							onClick: ta
						}, [c(y, { name: "plus" }), s(" " + p(m(A)("filter.saveCurrent")), 1)], 8, ei))
					])
				], 512), [[ie, q.value]])]),
				_: 1
			}),
			o("div", ti, [o("span", ni, p(m(A)("library.titlesCount", {
				count: m(O).total,
				total: m(O).total.toLocaleString()
			})), 1), G.value ? (u(), a(t, { key: 0 }, [o("div", E, [(u(!0), a(t, null, f(W.value, (e) => (u(), r(x, {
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
				onClick: ea
			}, p(m(A)("filter.clearAll")), 1)], 64)) : i("", !0)])
		], 2));
	}
}), O = /* @__PURE__ */ e({ default: () => k }), k = /*#__PURE__*/ b(D, [["__scopeId", "data-v-8d008f80"]]);
export { O as n, k as t };

//# sourceMappingURL=FilterBar-CJ08eULX.js.map