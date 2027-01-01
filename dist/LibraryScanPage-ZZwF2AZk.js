import { Fragment as e, createBlock as t, createCommentVNode as n, createElementBlock as r, createElementVNode as i, createTextVNode as a, createVNode as o, defineComponent as s, inject as c, onMounted as l, openBlock as u, ref as d, renderList as ee, toDisplayString as f, unref as p, withCtx as m } from "vue";
import { i as h } from "./client-BX-_lJa2.js";
import { t as g } from "./useToastStore-C-q9iRWV.js";
import { n as _, t as v } from "./useAuthStore-Bu-ZXDK2.js";
import { r as y } from "./wireErrors-DwE17KLg.js";
import { n as b } from "./useMessages-jvpG1uPT.js";
import { t as x } from "./Badge-CU4oiu5A.js";
import { t as S } from "./Button-CvISsL1K.js";
import { t as C } from "./Skeleton-BYvmo4Wh.js";
import { t as w } from "./EmptyState-C0b6xKuh.js";
import { t as T } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
// src/pages/LibraryScanPage.vue?vue&type=script&setup=true&lang.ts
var te = {
	class: "library-scan",
	"aria-labelledby": "library-scan-heading"
}, ne = {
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
}, re = ["data-testid"], ie = { class: "library-scan__num" }, ae = { class: "library-scan__date" }, oe = ["data-testid"], A = {
	key: 0,
	class: "library-scan__last-known"
}, j = ["data-testid"], M = ["data-testid"], N = { class: "library-scan__error-raw" }, P = { class: "library-scan__actions" }, F = "Couldn’t load libraries", I = 3, L = /*#__PURE__*/ T(/* @__PURE__ */ s({
	__name: "LibraryScanPage",
	props: { client: {} },
	setup(s) {
		let T = c("phlixConfig", null), L = s.client ?? h, R = g(), { t: z } = b(), B = c(_) ?? c("auth", v), V = d([]), H = d({}), U = d(!0), W = d(null), G = d(/* @__PURE__ */ new Set()), K = d({});
		function q(e) {
			return (K.value[e] ?? 0) >= I;
		}
		async function J() {
			U.value = !0, W.value = null;
			try {
				let e = await L.get("/api/v1/libraries");
				V.value = e.libraries || [];
				for (let e of V.value) Y(e.id);
			} catch (e) {
				W.value = y(e, F, T?.locale), R.error(W.value);
			} finally {
				U.value = !1;
			}
		}
		async function Y(e) {
			try {
				let t = await L.get(`/api/v1/libraries/${e}/scan-status`), n = t.scan_status ?? t.job ?? null;
				n && (H.value = {
					...H.value,
					[e]: n
				});
				let r = { ...K.value };
				delete r[e], K.value = r;
			} catch {
				K.value = {
					...K.value,
					[e]: (K.value[e] ?? 0) + 1
				};
			}
		}
		async function se(e) {
			if (!G.value.has(e)) {
				G.value.add(e);
				try {
					await L.post(`/api/v1/libraries/${e}/scan`), R.success("Scan queued."), await Y(e);
				} catch (e) {
					R.error(y(e, "Couldn’t trigger scan.", T?.locale));
				} finally {
					G.value.delete(e);
				}
			}
		}
		async function ce(e) {
			if (!G.value.has(e)) {
				G.value.add(e);
				try {
					await L.post(`/api/v1/libraries/${e}/rescan`), R.success("Rescan queued."), await Y(e);
				} catch (e) {
					R.error(y(e, "Couldn’t trigger rescan.", T?.locale));
				} finally {
					G.value.delete(e);
				}
			}
		}
		function X(e) {
			return e ? new Date(e).toLocaleString() : "Never";
		}
		function Z(e) {
			var t;
			return G.value.has(e) ? !0 : !q(e) && ((t = H.value[e])?.status === "running" || t?.status === "queued");
		}
		let Q = {
			queued: "library.scanQueued",
			running: "library.scanRunning",
			completed: "library.scanCompleted",
			failed: "library.scanFailed"
		}, le = [
			"movie",
			"series",
			"music",
			"photo",
			"video",
			"book",
			"audiobook"
		], ue = {
			movie: "library.typeMovie",
			series: "library.typeSeries",
			music: "library.typeMusic",
			photo: "library.typePhoto",
			video: "library.typeVideo",
			book: "library.typeBook",
			audiobook: "library.typeAudiobook"
		};
		function de(e) {
			if (q(e)) return z("library.scanStatusUnavailable");
			let t = H.value[e];
			return t ? Object.hasOwn(Q, t.status) ? z(Q[t.status]) : t.status : z("library.scanIdle");
		}
		function $(e) {
			let t = H.value[e], n = t?.completed_at || t?.started_at || t?.queued_at;
			return n ? X(n) : null;
		}
		function et(e) {
			if (q(e)) return "warning";
			let t = H.value[e];
			if (!t) return "neutral";
			switch (t.status) {
				case "queued":
				case "running": return "info";
				case "completed": return "success";
				case "failed": return "error";
				default: return "neutral";
			}
		}
		return l(J), (s, c) => (u(), r("section", te, [c[4] ||= i("header", { class: "library-scan__head" }, [i("h1", {
			id: "library-scan-heading",
			class: "library-scan__title"
		}, "Library scanner"), i("p", { class: "library-scan__subtitle" }, "Scan your media libraries to discover new content.")], -1), U.value ? (u(), r("div", ne, [o(C, {
			variant: "text",
			lines: 6
		})])) : W.value ? (u(), t(w, {
			key: 1,
			icon: "alert",
			title: F,
			description: W.value && W.value !== F ? W.value : void 0,
			role: "alert"
		}, {
			actions: m(() => [o(S, {
				variant: "solid",
				size: "sm",
				"left-icon": "rewind",
				onClick: J
			}, {
				default: m(() => [...c[0] ||= [a("Retry", -1)]]),
				_: 1
			})]),
			_: 1
		}, 8, ["description"])) : V.value.length === 0 ? (u(), t(w, {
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
		])], -1), i("tbody", null, [(u(!0), r(e, null, ee(V.value, (e) => {
			var t;
			return u(), r("tr", { key: e.id }, [
				i("td", null, [i("div", O, f(e.name), 1), e.paths?.length ? (u(), r("div", k, f(e.paths?.join(", ")), 1)) : n("", !0)]),
				i("td", { "data-testid": `type-${e.id}` }, f((t = e.type, function(e) {
					return le.some((t) => t === e);
				}(t) ? z(ue[t]) : t)), 9, re),
				i("td", ie, f(e.item_count === void 0 ? "—" : e.item_count), 1),
				i("td", ae, f(X(e.last_scan_at)), 1),
				i("td", null, [i("span", {
					class: "library-scan__status",
					"data-testid": `status-${e.id}`
				}, [
					o(x, { tone: et(e.id) }, {
						default: m(() => [a(f(de(e.id)), 1)]),
						_: 2
					}, 1032, ["tone"]),
					q(e.id) && $(e.id) ? (u(), r("span", A, " Last known: " + f($(e.id)), 1)) : n("", !0),
					H.value[e.id]?.status === "failed" && H.value[e.id]?.error ? (u(), r("span", {
						key: 1,
						class: "library-scan__error",
						"data-testid": `scan-error-${e.id}`
					}, f(p(z)("library.scanFailedHint")), 9, j)) : n("", !0)
				], 8, oe), H.value[e.id]?.status === "failed" && H.value[e.id]?.error && p(B).isAdmin ? (u(), r("details", {
					key: 0,
					class: "library-scan__error-details",
					"data-testid": `scan-error-details-${e.id}`
				}, [i("summary", null, f(p(z)("library.scanFailedDetails")), 1), i("code", N, f(H.value[e.id]?.error), 1)], 8, M)) : n("", !0)]),
				i("td", null, [i("div", P, [o(S, {
					variant: "solid",
					size: "sm",
					"aria-label": `Scan ${e.name}`,
					disabled: Z(e.id),
					onClick: (t) => se(e.id)
				}, {
					default: m(() => [...c[1] ||= [a(" Scan ", -1)]]),
					_: 1
				}, 8, [
					"aria-label",
					"disabled",
					"onClick"
				]), o(S, {
					variant: "ghost",
					size: "sm",
					"aria-label": `Rescan ${e.name}`,
					disabled: Z(e.id),
					onClick: (t) => ce(e.id)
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
}), [["__scopeId", "data-v-212e595e"]]);
export { L as default };

//# sourceMappingURL=LibraryScanPage-ZZwF2AZk.js.map