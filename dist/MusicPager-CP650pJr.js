import { Fragment as e, computed as t, createCommentVNode as n, createElementBlock as r, createElementVNode as i, createTextVNode as a, createVNode as o, defineComponent as s, openBlock as c, renderList as l, toDisplayString as u, unref as d } from "vue";
import { n as f } from "./useMessages-BOWqzxJk.js";
import { t as p } from "./Icon-CW9FfPUX.js";
import { t as m } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
// src/components/MusicPager.vue?vue&type=script&setup=true&lang.ts
var h = ["aria-label"], g = ["disabled", "aria-label"], _ = ["disabled", "aria-label"], v = {
	class: "music-pager__info",
	"data-nav": "info",
	role: "status",
	"aria-live": "polite",
	"aria-atomic": "true"
}, y = { class: "music-pager__range" }, b = {
	key: 0,
	class: "music-pager__jump"
}, x = { class: "music-pager__jump-label" }, S = [
	"value",
	"disabled",
	"aria-controls"
], C = ["value", "aria-current"], w = ["disabled", "aria-label"], T = ["disabled", "aria-label"], E = 1e3, D = /*#__PURE__*/ m(/* @__PURE__ */ s({
	__name: "MusicPager",
	props: {
		offset: {},
		limit: {},
		total: {},
		label: { default: void 0 },
		controls: { default: void 0 },
		disabled: {
			type: Boolean,
			default: !1
		}
	},
	emits: ["go"],
	setup(s, { emit: m }) {
		let D = s, O = m, { t: k } = f(), A = t(() => D.limit > 0 ? Math.floor(D.limit) : 1), j = t(() => D.total > 0 ? Math.floor(D.total) : 0), M = t(() => Math.max(1, Math.ceil(j.value / A.value))), N = t(() => Math.min(M.value, Math.max(1, Math.floor(D.offset / A.value) + 1))), P = t(() => N.value > 1), F = t(() => N.value < M.value), I = t(() => M.value > 1 && M.value <= E), L = t(() => j.value === 0 ? 0 : (N.value - 1) * A.value + 1), R = t(() => Math.min(N.value * A.value, j.value)), z = t(() => D.label === void 0 || D.label === "" ? k("music.pagination") : k("music.paginationOf", { label: D.label }));
		function B(e) {
			if (D.disabled) return;
			let t = Math.min(M.value, Math.max(1, Math.floor(e)));
			O("go", (t - 1) * A.value);
		}
		function V(e) {
			let t = Number(e.target.value);
			Number.isFinite(t) && B(t);
		}
		return (t, f) => M.value > 1 ? (c(), r("nav", {
			key: 0,
			class: "music-pager",
			"aria-label": z.value
		}, [
			i("button", {
				type: "button",
				class: "music-pager__btn",
				disabled: s.disabled || !P.value,
				"aria-label": d(k)("music.firstPage"),
				"data-nav": "first",
				onClick: f[0] ||= (e) => B(1)
			}, [o(p, {
				name: "chevrons-left",
				class: "music-pager__icon"
			})], 8, g),
			i("button", {
				type: "button",
				class: "music-pager__btn",
				disabled: s.disabled || !P.value,
				"aria-label": d(k)("music.prevPage"),
				"data-nav": "prev",
				onClick: f[1] ||= (e) => B(N.value - 1)
			}, [o(p, {
				name: "chevron-left",
				class: "music-pager__icon"
			})], 8, _),
			i("span", v, [a(u(d(k)("music.pageOf", {
				page: N.value,
				pages: M.value
			})) + " ", 1), i("span", y, " · " + u(d(k)("music.showingRange", {
				from: L.value.toLocaleString(),
				to: R.value.toLocaleString(),
				total: j.value.toLocaleString()
			})), 1)]),
			I.value ? (c(), r("label", b, [i("span", x, u(d(k)("music.jumpToPage")), 1), i("select", {
				class: "music-pager__select",
				value: N.value,
				disabled: s.disabled,
				"aria-controls": s.controls,
				"data-nav": "jump",
				onChange: V
			}, [(c(!0), r(e, null, l(M.value, (e) => (c(), r("option", {
				key: e,
				value: e,
				"aria-current": e === N.value ? "page" : void 0
			}, u(e), 9, C))), 128))], 40, S)])) : n("", !0),
			i("button", {
				type: "button",
				class: "music-pager__btn",
				disabled: s.disabled || !F.value,
				"aria-label": d(k)("music.nextPage"),
				"data-nav": "next",
				onClick: f[2] ||= (e) => B(N.value + 1)
			}, [o(p, {
				name: "chevron-right",
				class: "music-pager__icon"
			})], 8, w),
			i("button", {
				type: "button",
				class: "music-pager__btn",
				disabled: s.disabled || !F.value,
				"aria-label": d(k)("music.lastPage"),
				"data-nav": "last",
				onClick: f[3] ||= (e) => B(M.value)
			}, [o(p, {
				name: "chevrons-right",
				class: "music-pager__icon"
			})], 8, T)
		], 8, h)) : n("", !0);
	}
}), [["__scopeId", "data-v-901509e5"]]);
export { D as t };

//# sourceMappingURL=MusicPager-CP650pJr.js.map