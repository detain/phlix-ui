import { E as e, i as t } from "./client-B9-TpTBU.js";
import { t as n } from "./useToastStore-C4gUSEOn.js";
import { t as r } from "./Badge-DFbUExY4.js";
import { t as i } from "./Button-Cw7aBDq5.js";
import { t as a } from "./Skeleton-D_aTkTGr.js";
import { t as o } from "./EmptyState-Cz57Fqfn.js";
import { f as s } from "./messages-Ca6dwCDv.js";
import { Fragment as c, createBlock as l, createCommentVNode as u, createElementBlock as d, createElementVNode as f, createTextVNode as p, createVNode as m, defineComponent as h, onMounted as g, openBlock as _, ref as v, renderList as y, toDisplayString as b, withCtx as x } from "vue";
// src/pages/LibraryScanPage.vue?vue&type=script&setup=true&lang.ts
var S = {
	class: "library-scan",
	"aria-labelledby": "library-scan-heading"
}, C = {
	key: 0,
	class: "library-scan__skel"
}, w = {
	key: 3,
	class: "library-scan__table-wrap"
}, T = {
	class: "library-scan__table",
	"aria-label": "Libraries"
}, E = { class: "library-scan__name" }, D = {
	key: 0,
	class: "library-scan__paths"
}, O = { class: "library-scan__num" }, k = { class: "library-scan__date" }, A = ["data-testid"], j = {
	key: 0,
	class: "library-scan__error"
}, M = { class: "library-scan__actions" }, N = /*#__PURE__*/ s(/* @__PURE__ */ h({
	__name: "LibraryScanPage",
	props: { client: {} },
	setup(s) {
		let h = s.client ?? t, N = n(), P = v([]), F = v({}), I = v(!0), L = v(null);
		async function R() {
			I.value = !0, L.value = null;
			try {
				let e = await h.get("/api/v1/libraries");
				P.value = e.libraries || [];
				for (let e of P.value) z(e.id);
			} catch (t) {
				L.value = e(t, "Failed to load libraries."), N.error(L.value);
			} finally {
				I.value = !1;
			}
		}
		async function z(e) {
			try {
				let t = await h.get(`/api/v1/libraries/${e}/scan-status`), n = t.scan_status ?? t.job ?? null;
				n && (F.value = {
					...F.value,
					[e]: n
				});
			} catch {}
		}
		async function B(t) {
			try {
				await h.post(`/api/v1/libraries/${t}/scan`), N.success("Scan queued."), await z(t);
			} catch (t) {
				N.error(e(t, "Failed to trigger scan."));
			}
		}
		async function V(t) {
			try {
				await h.post(`/api/v1/libraries/${t}/rescan`), N.success("Rescan queued."), await z(t);
			} catch (t) {
				N.error(e(t, "Failed to trigger rescan."));
			}
		}
		function H(e) {
			return e ? new Date(e).toLocaleString() : "Never";
		}
		function U(e) {
			return e?.status === "running" || e?.status === "queued";
		}
		function W(e) {
			if (!e) return "Idle";
			switch (e.status) {
				case "queued": return "Queued";
				case "running": return "Running";
				case "completed": return "Completed";
				case "failed": return "Failed";
				default: return e.status;
			}
		}
		function G(e) {
			if (!e) return "neutral";
			switch (e.status) {
				case "queued":
				case "running": return "info";
				case "completed": return "success";
				case "failed": return "error";
				default: return "neutral";
			}
		}
		return g(R), (e, t) => (_(), d("section", S, [t[4] ||= f("header", { class: "library-scan__head" }, [f("h1", {
			id: "library-scan-heading",
			class: "library-scan__title"
		}, "Library scanner"), f("p", { class: "library-scan__subtitle" }, "Scan your media libraries to discover new content.")], -1), I.value ? (_(), d("div", C, [m(a, {
			variant: "text",
			lines: 6
		})])) : L.value ? (_(), l(o, {
			key: 1,
			icon: "alert",
			title: "Couldn’t load libraries",
			description: L.value
		}, {
			actions: x(() => [m(i, {
				variant: "solid",
				size: "sm",
				"left-icon": "rewind",
				onClick: R
			}, {
				default: x(() => [...t[0] ||= [p("Retry", -1)]]),
				_: 1
			})]),
			_: 1
		}, 8, ["description"])) : P.value.length === 0 ? (_(), l(o, {
			key: 2,
			icon: "film",
			title: "No libraries configured",
			description: "Add a library to get started."
		})) : (_(), d("div", w, [f("table", T, [t[3] ||= f("thead", null, [f("tr", null, [
			f("th", { scope: "col" }, "Library"),
			f("th", { scope: "col" }, "Type"),
			f("th", { scope: "col" }, "Items"),
			f("th", { scope: "col" }, "Last scan"),
			f("th", { scope: "col" }, "Status"),
			f("th", {
				scope: "col",
				class: "library-scan__actions-col"
			}, "Actions")
		])], -1), f("tbody", null, [(_(!0), d(c, null, y(P.value, (e) => (_(), d("tr", { key: e.id }, [
			f("td", null, [f("div", E, b(e.name), 1), e.paths?.length ? (_(), d("div", D, b(e.paths?.join(", ")), 1)) : u("", !0)]),
			f("td", null, b(e.type), 1),
			f("td", O, b(e.item_count === void 0 ? "—" : e.item_count), 1),
			f("td", k, b(H(e.last_scan_at)), 1),
			f("td", null, [f("span", {
				class: "library-scan__status",
				"data-testid": `status-${e.id}`
			}, [m(r, { tone: G(F.value[e.id]) }, {
				default: x(() => [p(b(W(F.value[e.id])), 1)]),
				_: 2
			}, 1032, ["tone"]), F.value[e.id]?.status === "failed" && F.value[e.id]?.error ? (_(), d("span", j, b(F.value[e.id]?.error), 1)) : u("", !0)], 8, A)]),
			f("td", null, [f("div", M, [m(i, {
				variant: "solid",
				size: "sm",
				"aria-label": `Scan ${e.name}`,
				disabled: U(F.value[e.id]),
				onClick: (t) => B(e.id)
			}, {
				default: x(() => [...t[1] ||= [p(" Scan ", -1)]]),
				_: 1
			}, 8, [
				"aria-label",
				"disabled",
				"onClick"
			]), m(i, {
				variant: "ghost",
				size: "sm",
				"aria-label": `Rescan ${e.name}`,
				disabled: U(F.value[e.id]),
				onClick: (t) => V(e.id)
			}, {
				default: x(() => [...t[2] ||= [p(" Rescan ", -1)]]),
				_: 1
			}, 8, [
				"aria-label",
				"disabled",
				"onClick"
			])])])
		]))), 128))])])]))]));
	}
}), [["__scopeId", "data-v-e7fa62f0"]]);
export { N as default };

//# sourceMappingURL=LibraryScanPage-8MqKCKd5.js.map