import { Fragment as e, createBlock as t, createCommentVNode as n, createElementBlock as r, createElementVNode as i, createTextVNode as a, createVNode as o, defineComponent as s, inject as c, onMounted as l, openBlock as u, ref as d, renderList as f, toDisplayString as p, withCtx as m } from "vue";
import { i as h } from "./client-CV-XqyPN.js";
import { t as g } from "./useToastStore-C-q9iRWV.js";
import { r as _ } from "./wireErrors-p8CT2hFJ.js";
import { t as v } from "./Badge-ClodXBNC.js";
import { t as y } from "./Button-DSWy2jtg.js";
import { t as b } from "./Skeleton-YbXvfX01.js";
import { t as x } from "./EmptyState-5tkeNtyu.js";
import { f as S } from "./messages-CNOgo03i.js";
// src/pages/LibraryScanPage.vue?vue&type=script&setup=true&lang.ts
var C = {
	class: "library-scan",
	"aria-labelledby": "library-scan-heading"
}, w = {
	key: 0,
	class: "library-scan__skel"
}, T = {
	key: 3,
	class: "library-scan__table-wrap"
}, E = {
	class: "library-scan__table",
	"aria-label": "Libraries"
}, D = { class: "library-scan__name" }, O = {
	key: 0,
	class: "library-scan__paths"
}, k = { class: "library-scan__num" }, A = { class: "library-scan__date" }, j = ["data-testid"], M = {
	key: 0,
	class: "library-scan__last-known"
}, N = {
	key: 1,
	class: "library-scan__error"
}, P = { class: "library-scan__actions" }, F = "Couldn’t load libraries", I = 3, L = /*#__PURE__*/ S(/* @__PURE__ */ s({
	__name: "LibraryScanPage",
	props: { client: {} },
	setup(s) {
		let S = c("phlixConfig", null), L = s.client ?? h, R = g(), z = d([]), B = d({}), V = d(!0), H = d(null), U = d(/* @__PURE__ */ new Set()), W = d({});
		function G(e) {
			return (W.value[e] ?? 0) >= I;
		}
		async function K() {
			V.value = !0, H.value = null;
			try {
				let e = await L.get("/api/v1/libraries");
				z.value = e.libraries || [];
				for (let e of z.value) q(e.id);
			} catch (e) {
				H.value = _(e, F, S?.locale), R.error(H.value);
			} finally {
				V.value = !1;
			}
		}
		async function q(e) {
			try {
				let t = await L.get(`/api/v1/libraries/${e}/scan-status`), n = t.scan_status ?? t.job ?? null;
				n && (B.value = {
					...B.value,
					[e]: n
				});
				let r = { ...W.value };
				delete r[e], W.value = r;
			} catch {
				W.value = {
					...W.value,
					[e]: (W.value[e] ?? 0) + 1
				};
			}
		}
		async function J(e) {
			if (!U.value.has(e)) {
				U.value.add(e);
				try {
					await L.post(`/api/v1/libraries/${e}/scan`), R.success("Scan queued."), await q(e);
				} catch (e) {
					R.error(_(e, "Couldn’t trigger scan.", S?.locale));
				} finally {
					U.value.delete(e);
				}
			}
		}
		async function Y(e) {
			if (!U.value.has(e)) {
				U.value.add(e);
				try {
					await L.post(`/api/v1/libraries/${e}/rescan`), R.success("Rescan queued."), await q(e);
				} catch (e) {
					R.error(_(e, "Couldn’t trigger rescan.", S?.locale));
				} finally {
					U.value.delete(e);
				}
			}
		}
		function X(e) {
			return e ? new Date(e).toLocaleString() : "Never";
		}
		function Z(e) {
			var t;
			return U.value.has(e) ? !0 : !G(e) && ((t = B.value[e])?.status === "running" || t?.status === "queued");
		}
		function Q(e) {
			if (G(e)) return "Status unavailable";
			let t = B.value[e];
			if (!t) return "Idle";
			switch (t.status) {
				case "queued": return "Queued";
				case "running": return "Running";
				case "completed": return "Completed";
				case "failed": return "Failed";
				default: return t.status;
			}
		}
		function $(e) {
			let t = B.value[e], n = t?.completed_at || t?.started_at || t?.queued_at;
			return n ? X(n) : null;
		}
		function ee(e) {
			if (G(e)) return "warning";
			let t = B.value[e];
			if (!t) return "neutral";
			switch (t.status) {
				case "queued":
				case "running": return "info";
				case "completed": return "success";
				case "failed": return "error";
				default: return "neutral";
			}
		}
		return l(K), (s, c) => (u(), r("section", C, [c[4] ||= i("header", { class: "library-scan__head" }, [i("h1", {
			id: "library-scan-heading",
			class: "library-scan__title"
		}, "Library scanner"), i("p", { class: "library-scan__subtitle" }, "Scan your media libraries to discover new content.")], -1), V.value ? (u(), r("div", w, [o(b, {
			variant: "text",
			lines: 6
		})])) : H.value ? (u(), t(x, {
			key: 1,
			icon: "alert",
			title: F,
			description: H.value && H.value !== F ? H.value : void 0,
			role: "alert"
		}, {
			actions: m(() => [o(y, {
				variant: "solid",
				size: "sm",
				"left-icon": "rewind",
				onClick: K
			}, {
				default: m(() => [...c[0] ||= [a("Retry", -1)]]),
				_: 1
			})]),
			_: 1
		}, 8, ["description"])) : z.value.length === 0 ? (u(), t(x, {
			key: 2,
			icon: "film",
			title: "No libraries configured",
			description: "Add a library to get started."
		})) : (u(), r("div", T, [i("table", E, [c[3] ||= i("thead", null, [i("tr", null, [
			i("th", { scope: "col" }, "Library"),
			i("th", { scope: "col" }, "Type"),
			i("th", { scope: "col" }, "Items"),
			i("th", { scope: "col" }, "Last scan"),
			i("th", { scope: "col" }, "Status"),
			i("th", {
				scope: "col",
				class: "library-scan__actions-col"
			}, "Actions")
		])], -1), i("tbody", null, [(u(!0), r(e, null, f(z.value, (e) => (u(), r("tr", { key: e.id }, [
			i("td", null, [i("div", D, p(e.name), 1), e.paths?.length ? (u(), r("div", O, p(e.paths?.join(", ")), 1)) : n("", !0)]),
			i("td", null, p(e.type), 1),
			i("td", k, p(e.item_count === void 0 ? "—" : e.item_count), 1),
			i("td", A, p(X(e.last_scan_at)), 1),
			i("td", null, [i("span", {
				class: "library-scan__status",
				"data-testid": `status-${e.id}`
			}, [
				o(v, { tone: ee(e.id) }, {
					default: m(() => [a(p(Q(e.id)), 1)]),
					_: 2
				}, 1032, ["tone"]),
				G(e.id) && $(e.id) ? (u(), r("span", M, " Last known: " + p($(e.id)), 1)) : n("", !0),
				B.value[e.id]?.status === "failed" && B.value[e.id]?.error ? (u(), r("span", N, p(B.value[e.id]?.error), 1)) : n("", !0)
			], 8, j)]),
			i("td", null, [i("div", P, [o(y, {
				variant: "solid",
				size: "sm",
				"aria-label": `Scan ${e.name}`,
				disabled: Z(e.id),
				onClick: (t) => J(e.id)
			}, {
				default: m(() => [...c[1] ||= [a(" Scan ", -1)]]),
				_: 1
			}, 8, [
				"aria-label",
				"disabled",
				"onClick"
			]), o(y, {
				variant: "ghost",
				size: "sm",
				"aria-label": `Rescan ${e.name}`,
				disabled: Z(e.id),
				onClick: (t) => Y(e.id)
			}, {
				default: m(() => [...c[2] ||= [a(" Rescan ", -1)]]),
				_: 1
			}, 8, [
				"aria-label",
				"disabled",
				"onClick"
			])])])
		]))), 128))])])]))]));
	}
}), [["__scopeId", "data-v-4988b602"]]);
export { L as default };

//# sourceMappingURL=LibraryScanPage-CEX4hY0r.js.map