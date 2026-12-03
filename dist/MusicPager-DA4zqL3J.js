import { n as e } from "./useMessages-BB_tWzWy.js";
import { d as t, f as n } from "./messages-DJWXoUr6.js";
import { Fragment as r, computed as i, createCommentVNode as a, createElementBlock as o, createElementVNode as s, createTextVNode as c, createVNode as l, defineComponent as u, openBlock as d, renderList as f, toDisplayString as p, unref as m } from "vue";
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
], C = ["value", "aria-current"], w = ["disabled", "aria-label"], T = ["disabled", "aria-label"], E = 1e3, D = /*#__PURE__*/ n(/* @__PURE__ */ u({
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
	setup(n, { emit: u }) {
		let D = n, O = u, { t: k } = e(), A = i(() => D.limit > 0 ? Math.floor(D.limit) : 1), j = i(() => D.total > 0 ? Math.floor(D.total) : 0), M = i(() => Math.max(1, Math.ceil(j.value / A.value))), N = i(() => Math.min(M.value, Math.max(1, Math.floor(D.offset / A.value) + 1))), P = i(() => N.value > 1), F = i(() => N.value < M.value), I = i(() => M.value > 1 && M.value <= E), L = i(() => j.value === 0 ? 0 : (N.value - 1) * A.value + 1), R = i(() => Math.min(N.value * A.value, j.value)), z = i(() => D.label === void 0 || D.label === "" ? k("music.pagination") : k("music.paginationOf", { label: D.label }));
		function B(e) {
			if (D.disabled) return;
			let t = Math.min(M.value, Math.max(1, Math.floor(e)));
			O("go", (t - 1) * A.value);
		}
		function V(e) {
			let t = Number(e.target.value);
			Number.isFinite(t) && B(t);
		}
		return (e, i) => M.value > 1 ? (d(), o("nav", {
			key: 0,
			class: "music-pager",
			"aria-label": z.value
		}, [
			s("button", {
				type: "button",
				class: "music-pager__btn",
				disabled: n.disabled || !P.value,
				"aria-label": m(k)("music.firstPage"),
				"data-nav": "first",
				onClick: i[0] ||= (e) => B(1)
			}, [l(t, {
				name: "chevrons-left",
				class: "music-pager__icon"
			})], 8, g),
			s("button", {
				type: "button",
				class: "music-pager__btn",
				disabled: n.disabled || !P.value,
				"aria-label": m(k)("music.prevPage"),
				"data-nav": "prev",
				onClick: i[1] ||= (e) => B(N.value - 1)
			}, [l(t, {
				name: "chevron-left",
				class: "music-pager__icon"
			})], 8, _),
			s("span", v, [c(p(m(k)("music.pageOf", {
				page: N.value,
				pages: M.value
			})) + " ", 1), s("span", y, " · " + p(m(k)("music.showingRange", {
				from: L.value.toLocaleString(),
				to: R.value.toLocaleString(),
				total: j.value.toLocaleString()
			})), 1)]),
			I.value ? (d(), o("label", b, [s("span", x, p(m(k)("music.jumpToPage")), 1), s("select", {
				class: "music-pager__select",
				value: N.value,
				disabled: n.disabled,
				"aria-controls": n.controls,
				"data-nav": "jump",
				onChange: V
			}, [(d(!0), o(r, null, f(M.value, (e) => (d(), o("option", {
				key: e,
				value: e,
				"aria-current": e === N.value ? "page" : void 0
			}, p(e), 9, C))), 128))], 40, S)])) : a("", !0),
			s("button", {
				type: "button",
				class: "music-pager__btn",
				disabled: n.disabled || !F.value,
				"aria-label": m(k)("music.nextPage"),
				"data-nav": "next",
				onClick: i[2] ||= (e) => B(N.value + 1)
			}, [l(t, {
				name: "chevron-right",
				class: "music-pager__icon"
			})], 8, w),
			s("button", {
				type: "button",
				class: "music-pager__btn",
				disabled: n.disabled || !F.value,
				"aria-label": m(k)("music.lastPage"),
				"data-nav": "last",
				onClick: i[3] ||= (e) => B(M.value)
			}, [l(t, {
				name: "chevrons-right",
				class: "music-pager__icon"
			})], 8, T)
		], 8, h)) : a("", !0);
	}
}), [["__scopeId", "data-v-7bd54de3"]]);
export { D as t };

//# sourceMappingURL=MusicPager-DA4zqL3J.js.map