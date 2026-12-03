import { i as e } from "./client-DL2E_ucP.js";
import { t } from "./useToastStore-C4gUSEOn.js";
import { r as n } from "./wireErrors-D0_rwBI2.js";
import { t as r } from "./Badge-DRRm3QkH.js";
import { t as i } from "./Button-DMfACk-K.js";
import { t as a } from "./Skeleton-BPq_27c4.js";
import { t as o } from "./EmptyState-CIhLkd7d.js";
import { f as s } from "./messages-BXx_KK2R.js";
import { Fragment as c, createBlock as l, createCommentVNode as u, createElementBlock as d, createElementVNode as f, createTextVNode as p, createVNode as m, defineComponent as h, inject as g, onMounted as _, openBlock as v, ref as y, renderList as b, toDisplayString as x, withCtx as S } from "vue";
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
}, ee = {
	key: 1,
	class: "library-scan__error"
}, N = { class: "library-scan__actions" }, P = "Couldn’t load libraries", F = 3, I = /*#__PURE__*/ s(/* @__PURE__ */ h({
	__name: "LibraryScanPage",
	props: { client: {} },
	setup(s) {
		let h = g("phlixConfig", null), I = s.client ?? e, L = t(), R = y([]), z = y({}), B = y(!0), V = y(null), H = y(/* @__PURE__ */ new Set()), U = y({});
		function W(e) {
			return (U.value[e] ?? 0) >= F;
		}
		async function G() {
			B.value = !0, V.value = null;
			try {
				let e = await I.get("/api/v1/libraries");
				R.value = e.libraries || [];
				for (let e of R.value) K(e.id);
			} catch (e) {
				V.value = n(e, P, h?.locale), L.error(V.value);
			} finally {
				B.value = !1;
			}
		}
		async function K(e) {
			try {
				let t = await I.get(`/api/v1/libraries/${e}/scan-status`), n = t.scan_status ?? t.job ?? null;
				n && (z.value = {
					...z.value,
					[e]: n
				});
				let r = { ...U.value };
				delete r[e], U.value = r;
			} catch {
				U.value = {
					...U.value,
					[e]: (U.value[e] ?? 0) + 1
				};
			}
		}
		async function q(e) {
			if (!H.value.has(e)) {
				H.value.add(e);
				try {
					await I.post(`/api/v1/libraries/${e}/scan`), L.success("Scan queued."), await K(e);
				} catch (e) {
					L.error(n(e, "Couldn’t trigger scan.", h?.locale));
				} finally {
					H.value.delete(e);
				}
			}
		}
		async function J(e) {
			if (!H.value.has(e)) {
				H.value.add(e);
				try {
					await I.post(`/api/v1/libraries/${e}/rescan`), L.success("Rescan queued."), await K(e);
				} catch (e) {
					L.error(n(e, "Couldn’t trigger rescan.", h?.locale));
				} finally {
					H.value.delete(e);
				}
			}
		}
		function Y(e) {
			return e ? new Date(e).toLocaleString() : "Never";
		}
		function X(e) {
			return H.value.has(e) ? !0 : !W(e) && Z(z.value[e]);
		}
		function Z(e) {
			return e?.status === "running" || e?.status === "queued";
		}
		function Q(e) {
			if (W(e)) return "Status unavailable";
			let t = z.value[e];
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
			let t = z.value[e], n = t?.completed_at || t?.started_at || t?.queued_at;
			return n ? Y(n) : null;
		}
		function te(e) {
			if (W(e)) return "warning";
			let t = z.value[e];
			if (!t) return "neutral";
			switch (t.status) {
				case "queued":
				case "running": return "info";
				case "completed": return "success";
				case "failed": return "error";
				default: return "neutral";
			}
		}
		return _(G), (e, t) => (v(), d("section", C, [t[4] ||= f("header", { class: "library-scan__head" }, [f("h1", {
			id: "library-scan-heading",
			class: "library-scan__title"
		}, "Library scanner"), f("p", { class: "library-scan__subtitle" }, "Scan your media libraries to discover new content.")], -1), B.value ? (v(), d("div", w, [m(a, {
			variant: "text",
			lines: 6
		})])) : V.value ? (v(), l(o, {
			key: 1,
			icon: "alert",
			title: P,
			description: V.value && V.value !== P ? V.value : void 0
		}, {
			actions: S(() => [m(i, {
				variant: "solid",
				size: "sm",
				"left-icon": "rewind",
				onClick: G
			}, {
				default: S(() => [...t[0] ||= [p("Retry", -1)]]),
				_: 1
			})]),
			_: 1
		}, 8, ["description"])) : R.value.length === 0 ? (v(), l(o, {
			key: 2,
			icon: "film",
			title: "No libraries configured",
			description: "Add a library to get started."
		})) : (v(), d("div", T, [f("table", E, [t[3] ||= f("thead", null, [f("tr", null, [
			f("th", { scope: "col" }, "Library"),
			f("th", { scope: "col" }, "Type"),
			f("th", { scope: "col" }, "Items"),
			f("th", { scope: "col" }, "Last scan"),
			f("th", { scope: "col" }, "Status"),
			f("th", {
				scope: "col",
				class: "library-scan__actions-col"
			}, "Actions")
		])], -1), f("tbody", null, [(v(!0), d(c, null, b(R.value, (e) => (v(), d("tr", { key: e.id }, [
			f("td", null, [f("div", D, x(e.name), 1), e.paths?.length ? (v(), d("div", O, x(e.paths?.join(", ")), 1)) : u("", !0)]),
			f("td", null, x(e.type), 1),
			f("td", k, x(e.item_count === void 0 ? "—" : e.item_count), 1),
			f("td", A, x(Y(e.last_scan_at)), 1),
			f("td", null, [f("span", {
				class: "library-scan__status",
				"data-testid": `status-${e.id}`
			}, [
				m(r, { tone: te(e.id) }, {
					default: S(() => [p(x(Q(e.id)), 1)]),
					_: 2
				}, 1032, ["tone"]),
				W(e.id) && $(e.id) ? (v(), d("span", M, " Last known: " + x($(e.id)), 1)) : u("", !0),
				z.value[e.id]?.status === "failed" && z.value[e.id]?.error ? (v(), d("span", ee, x(z.value[e.id]?.error), 1)) : u("", !0)
			], 8, j)]),
			f("td", null, [f("div", N, [m(i, {
				variant: "solid",
				size: "sm",
				"aria-label": `Scan ${e.name}`,
				disabled: X(e.id),
				onClick: (t) => q(e.id)
			}, {
				default: S(() => [...t[1] ||= [p(" Scan ", -1)]]),
				_: 1
			}, 8, [
				"aria-label",
				"disabled",
				"onClick"
			]), m(i, {
				variant: "ghost",
				size: "sm",
				"aria-label": `Rescan ${e.name}`,
				disabled: X(e.id),
				onClick: (t) => J(e.id)
			}, {
				default: S(() => [...t[2] ||= [p(" Rescan ", -1)]]),
				_: 1
			}, 8, [
				"aria-label",
				"disabled",
				"onClick"
			])])])
		]))), 128))])])]))]));
	}
}), [["__scopeId", "data-v-2808aeea"]]);
export { I as default };

//# sourceMappingURL=LibraryScanPage-BhHcPi-l.js.map