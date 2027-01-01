import { Fragment as e, createBlock as t, createCommentVNode as n, createElementBlock as r, createElementVNode as i, createTextVNode as a, createVNode as o, defineComponent as s, inject as c, onMounted as l, openBlock as u, ref as d, renderList as f, toDisplayString as p, withCtx as m } from "vue";
import { i as h } from "./client-BWZ05dEV.js";
import { t as g } from "./useToastStore-C-q9iRWV.js";
import { r as _ } from "./wireErrors-XXRZpLT4.js";
import { n as v } from "./useMessages-js6mzIvO.js";
import { t as y } from "./Badge-CU4oiu5A.js";
import { t as b } from "./Button-CvISsL1K.js";
import { t as x } from "./Skeleton-BYvmo4Wh.js";
import { t as S } from "./EmptyState-C0b6xKuh.js";
import { t as C } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
// src/pages/LibraryScanPage.vue?vue&type=script&setup=true&lang.ts
var w = {
	class: "library-scan",
	"aria-labelledby": "library-scan-heading"
}, T = {
	key: 0,
	class: "library-scan__skel"
}, E = {
	key: 3,
	class: "library-scan__table-wrap"
}, D = {
	class: "library-scan__table",
	"aria-label": "Libraries"
}, O = { class: "library-scan__name" }, k = {
	key: 0,
	class: "library-scan__paths"
}, A = ["data-testid"], j = { class: "library-scan__num" }, M = { class: "library-scan__date" }, ee = ["data-testid"], te = {
	key: 0,
	class: "library-scan__last-known"
}, ne = {
	key: 1,
	class: "library-scan__error"
}, N = { class: "library-scan__actions" }, P = "Couldn’t load libraries", F = 3, I = /*#__PURE__*/ C(/* @__PURE__ */ s({
	__name: "LibraryScanPage",
	props: { client: {} },
	setup(s) {
		let C = c("phlixConfig", null), I = s.client ?? h, L = g(), { t: R } = v(), z = d([]), B = d({}), V = d(!0), H = d(null), U = d(/* @__PURE__ */ new Set()), W = d({});
		function G(e) {
			return (W.value[e] ?? 0) >= F;
		}
		async function K() {
			V.value = !0, H.value = null;
			try {
				let e = await I.get("/api/v1/libraries");
				z.value = e.libraries || [];
				for (let e of z.value) q(e.id);
			} catch (e) {
				H.value = _(e, P, C?.locale), L.error(H.value);
			} finally {
				V.value = !1;
			}
		}
		async function q(e) {
			try {
				let t = await I.get(`/api/v1/libraries/${e}/scan-status`), n = t.scan_status ?? t.job ?? null;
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
					await I.post(`/api/v1/libraries/${e}/scan`), L.success("Scan queued."), await q(e);
				} catch (e) {
					L.error(_(e, "Couldn’t trigger scan.", C?.locale));
				} finally {
					U.value.delete(e);
				}
			}
		}
		async function Y(e) {
			if (!U.value.has(e)) {
				U.value.add(e);
				try {
					await I.post(`/api/v1/libraries/${e}/rescan`), L.success("Rescan queued."), await q(e);
				} catch (e) {
					L.error(_(e, "Couldn’t trigger rescan.", C?.locale));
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
		let Q = {
			queued: "library.scanQueued",
			running: "library.scanRunning",
			completed: "library.scanCompleted",
			failed: "library.scanFailed"
		}, re = [
			"movie",
			"series",
			"music",
			"photo",
			"video",
			"book",
			"audiobook"
		], ie = {
			movie: "library.typeMovie",
			series: "library.typeSeries",
			music: "library.typeMusic",
			photo: "library.typePhoto",
			video: "library.typeVideo",
			book: "library.typeBook",
			audiobook: "library.typeAudiobook"
		};
		function ae(e) {
			if (G(e)) return R("library.scanStatusUnavailable");
			let t = B.value[e];
			return t ? Object.hasOwn(Q, t.status) ? R(Q[t.status]) : t.status : R("library.scanIdle");
		}
		function $(e) {
			let t = B.value[e], n = t?.completed_at || t?.started_at || t?.queued_at;
			return n ? X(n) : null;
		}
		function oe(e) {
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
		return l(K), (s, c) => (u(), r("section", w, [c[4] ||= i("header", { class: "library-scan__head" }, [i("h1", {
			id: "library-scan-heading",
			class: "library-scan__title"
		}, "Library scanner"), i("p", { class: "library-scan__subtitle" }, "Scan your media libraries to discover new content.")], -1), V.value ? (u(), r("div", T, [o(x, {
			variant: "text",
			lines: 6
		})])) : H.value ? (u(), t(S, {
			key: 1,
			icon: "alert",
			title: P,
			description: H.value && H.value !== P ? H.value : void 0,
			role: "alert"
		}, {
			actions: m(() => [o(b, {
				variant: "solid",
				size: "sm",
				"left-icon": "rewind",
				onClick: K
			}, {
				default: m(() => [...c[0] ||= [a("Retry", -1)]]),
				_: 1
			})]),
			_: 1
		}, 8, ["description"])) : z.value.length === 0 ? (u(), t(S, {
			key: 2,
			icon: "film",
			title: "No libraries configured",
			description: "Add a library to get started."
		})) : (u(), r("div", E, [i("table", D, [c[3] ||= i("thead", null, [i("tr", null, [
			i("th", { scope: "col" }, "Library"),
			i("th", { scope: "col" }, "Type"),
			i("th", { scope: "col" }, "Items"),
			i("th", { scope: "col" }, "Last scan"),
			i("th", { scope: "col" }, "Status"),
			i("th", {
				scope: "col",
				class: "library-scan__actions-col"
			}, "Actions")
		])], -1), i("tbody", null, [(u(!0), r(e, null, f(z.value, (e) => {
			var t;
			return u(), r("tr", { key: e.id }, [
				i("td", null, [i("div", O, p(e.name), 1), e.paths?.length ? (u(), r("div", k, p(e.paths?.join(", ")), 1)) : n("", !0)]),
				i("td", { "data-testid": `type-${e.id}` }, p((t = e.type, function(e) {
					return re.some((t) => t === e);
				}(t) ? R(ie[t]) : t)), 9, A),
				i("td", j, p(e.item_count === void 0 ? "—" : e.item_count), 1),
				i("td", M, p(X(e.last_scan_at)), 1),
				i("td", null, [i("span", {
					class: "library-scan__status",
					"data-testid": `status-${e.id}`
				}, [
					o(y, { tone: oe(e.id) }, {
						default: m(() => [a(p(ae(e.id)), 1)]),
						_: 2
					}, 1032, ["tone"]),
					G(e.id) && $(e.id) ? (u(), r("span", te, " Last known: " + p($(e.id)), 1)) : n("", !0),
					B.value[e.id]?.status === "failed" && B.value[e.id]?.error ? (u(), r("span", ne, p(B.value[e.id]?.error), 1)) : n("", !0)
				], 8, ee)]),
				i("td", null, [i("div", N, [o(b, {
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
				]), o(b, {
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
			]);
		}), 128))])])]))]));
	}
}), [["__scopeId", "data-v-dc307167"]]);
export { I as default };

//# sourceMappingURL=LibraryScanPage-SimROgR4.js.map