import { Fragment as e, createBlock as t, createElementBlock as n, createElementVNode as r, createTextVNode as i, createVNode as a, defineComponent as o, inject as s, onMounted as c, openBlock as l, ref as u, renderList as d, toDisplayString as f, unref as p, vModelText as m, withCtx as h, withDirectives as g, withModifiers as _ } from "vue";
import { i as v } from "./client-CVlQJ4D_.js";
import { t as y } from "./useToastStore-C-q9iRWV.js";
import { r as b } from "./wireErrors-CnDY58iz.js";
import { t as x } from "./Badge-CjoN3Rsx.js";
import { t as S } from "./Button-DvV4Mmu2.js";
import { t as C } from "./Skeleton-9n5Q4jGg.js";
import { t as w } from "./EmptyState-D76yAFAt.js";
import { t as T } from "./ConfirmDialog-Dr4qf4ZA.js";
import { t as E } from "./PageHint-DtfL2V9T.js";
import { t as D } from "./hubHelpLinks-D0zq6Fpj.js";
import { f as O } from "./messages-CD7vkmYF.js";
// src/pages/FederationPage.vue?vue&type=script&setup=true&lang.ts
var ee = {
	class: "federation",
	"aria-labelledby": "federation-heading"
}, k = { class: "federation__head" }, A = { class: "federation__head-row" }, j = {
	key: 0,
	class: "federation__skel"
}, M = {
	key: 2,
	class: "federation__content"
}, N = {
	key: 1,
	class: "federation__table-wrap"
}, P = {
	class: "federation__table",
	"aria-label": "Federation peers"
}, F = { class: "federation__name" }, I = { class: "federation__url" }, L = { class: "federation__num" }, R = { class: "federation__date" }, z = ["data-testid"], B = { class: "federation__actions" }, V = {
	class: "federation__add",
	"aria-labelledby": "federation-add-heading"
}, H = "Couldn’t load federation peers", U = /*#__PURE__*/ O(/* @__PURE__ */ o({
	__name: "FederationPage",
	props: { client: {} },
	setup(o) {
		let O = o.client ?? v, U = y(), W = s("phlixConfig", null), G = u([]), K = u(!0), q = u(null), J = u(""), Y = u(""), X = u(""), Z = u(!1);
		async function Q(e = !1) {
			e && (K.value = !0), q.value = null;
			try {
				let e = await O.get("/api/v1/me/federation/peers");
				G.value = (e.peers || []).map((e) => ({
					id: e.id ?? "",
					name: e.name ?? "",
					url: e.url ?? "",
					status: e.status ?? "pending",
					shared_libraries_count: e.shared_library_count,
					last_sync: e.last_connected_at ?? e.last_seen_at ?? void 0
				}));
			} catch (e) {
				q.value = b(e, H, W?.locale), U.error(q.value);
			} finally {
				e && (K.value = !1);
			}
		}
		async function te() {
			let e = J.value.trim(), t = Y.value.trim(), n = X.value.trim();
			if (e && t && n) {
				Z.value = !0;
				try {
					await O.post("/api/v1/me/federation/peers", {
						url: e,
						name: t,
						public_key: n
					}), U.success("Peer added."), J.value = "", Y.value = "", X.value = "", await Q();
				} catch (e) {
					U.error(b(e, "Couldn’t add peer.", W?.locale));
				} finally {
					Z.value = !1;
				}
			}
		}
		let $ = u(null);
		async function ne() {
			let e = $.value;
			if ($.value = null, !e) return;
			let t = e.id;
			try {
				await O.delete(`/api/v1/me/federation/peers/${t}`), U.success("Peer removed."), await Q();
			} catch (e) {
				U.error(b(e, "Couldn’t remove peer.", W?.locale));
			}
		}
		function re(e) {
			switch (e) {
				case "connected": return "Connected";
				case "disconnected": return "Disconnected";
				case "suspended": return "Suspended";
				case "pending": return "Pending";
				default: return e;
			}
		}
		function ie(e) {
			switch (e) {
				case "connected": return "success";
				case "disconnected": return "error";
				case "suspended":
				case "pending": return "warning";
				default: return "neutral";
			}
		}
		return c(() => Q(!0)), (o, s) => (l(), n("section", ee, [
			r("header", k, [r("div", A, [s[7] ||= r("h1", {
				id: "federation-heading",
				class: "federation__title"
			}, "Federation", -1), a(S, {
				variant: "ghost",
				size: "sm",
				"left-icon": "rewind",
				disabled: K.value,
				"data-testid": "federation-refresh",
				onClick: s[0] ||= (e) => Q(!0)
			}, {
				default: h(() => [...s[6] ||= [i("Refresh", -1)]]),
				_: 1
			}, 8, ["disabled"])]), s[8] ||= r("p", { class: "federation__subtitle" }, "Connect with other Phlix servers to share libraries.", -1)]),
			a(E, {
				links: p(D).federation.links,
				details: p(D).federation.details
			}, {
				default: h(() => [...s[9] ||= [
					i(" Federation links whole servers together as ", -1),
					r("strong", null, "peers", -1),
					i(" so their libraries can be shared across the group. Adding a peer needs that server’s address and public key. This is an administrator feature. ", -1)
				]]),
				_: 1
			}, 8, ["links", "details"]),
			K.value ? (l(), n("div", j, [a(C, {
				variant: "text",
				lines: 6
			})])) : q.value ? (l(), t(w, {
				key: 1,
				icon: "alert",
				title: H,
				description: q.value && q.value !== H ? q.value : void 0,
				role: "alert"
			}, {
				actions: h(() => [a(S, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: s[1] ||= (e) => Q(!0)
				}, {
					default: h(() => [...s[10] ||= [i("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : (l(), n("div", M, [
				s[15] ||= r("h2", { class: "federation__section-title" }, "Connected peers", -1),
				G.value.length === 0 ? (l(), t(w, {
					key: 0,
					icon: "cast",
					title: "No federation peers connected",
					description: "Add a peer below to start sharing libraries."
				})) : (l(), n("div", N, [r("table", P, [s[12] ||= r("thead", null, [r("tr", null, [
					r("th", { scope: "col" }, "Peer"),
					r("th", { scope: "col" }, "Shared libraries"),
					r("th", { scope: "col" }, "Last sync"),
					r("th", { scope: "col" }, "Status"),
					r("th", {
						scope: "col",
						class: "federation__actions-col"
					}, "Actions")
				])], -1), r("tbody", null, [(l(!0), n(e, null, d(G.value, (e) => {
					var t;
					return l(), n("tr", { key: e.id }, [
						r("td", null, [r("div", F, f(e.name), 1), r("div", I, f(e.url), 1)]),
						r("td", L, f(e.shared_libraries_count === void 0 ? "—" : e.shared_libraries_count), 1),
						r("td", R, f((t = e.last_sync) ? new Date(t).toLocaleString() : "Never"), 1),
						r("td", null, [r("span", {
							class: "federation__status",
							"data-testid": `status-${e.id}`
						}, [a(x, { tone: ie(e.status) }, {
							default: h(() => [i(f(re(e.status)), 1)]),
							_: 2
						}, 1032, ["tone"])], 8, z)]),
						r("td", null, [r("div", B, [a(S, {
							variant: "ghost",
							size: "sm",
							"aria-label": `Remove ${e.name}`,
							onClick: (t) => function(e) {
								$.value = e;
							}(e)
						}, {
							default: h(() => [...s[11] ||= [i(" Remove ", -1)]]),
							_: 1
						}, 8, ["aria-label", "onClick"])])])
					]);
				}), 128))])])])),
				r("section", V, [s[14] ||= r("h2", {
					id: "federation-add-heading",
					class: "federation__section-title"
				}, "Add peer", -1), r("form", {
					class: "federation__form",
					onSubmit: _(te, ["prevent"])
				}, [
					g(r("input", {
						"onUpdate:modelValue": s[2] ||= (e) => Y.value = e,
						type: "text",
						dir: "auto",
						class: "federation__input",
						placeholder: "Peer name",
						"aria-label": "Peer name",
						autocomplete: "off"
					}, null, 512), [[m, Y.value]]),
					g(r("input", {
						"onUpdate:modelValue": s[3] ||= (e) => J.value = e,
						type: "url",
						class: "federation__input",
						placeholder: "https://other-server.example.com",
						"aria-label": "Peer server URL",
						autocomplete: "off"
					}, null, 512), [[m, J.value]]),
					g(r("input", {
						"onUpdate:modelValue": s[4] ||= (e) => X.value = e,
						type: "text",
						class: "federation__input",
						placeholder: "Peer public key",
						"aria-label": "Peer public key",
						autocomplete: "off"
					}, null, 512), [[m, X.value]]),
					a(S, {
						type: "submit",
						variant: "solid",
						"left-icon": "plus",
						loading: Z.value,
						disabled: !J.value.trim() || !Y.value.trim() || !X.value.trim()
					}, {
						default: h(() => [...s[13] ||= [i(" Add peer ", -1)]]),
						_: 1
					}, 8, ["loading", "disabled"])
				], 32)])
			])),
			a(T, {
				open: $.value !== null,
				message: $.value ? `Remove “${$.value.name}” from your peers? The connection and every library shared with it end immediately — re-adding later requires pairing again from scratch (their URL and public key). This cannot be undone.` : "",
				"confirm-label": "Remove peer",
				danger: "",
				"onUpdate:open": s[5] ||= (e) => {
					e || ($.value = null);
				},
				onConfirm: ne
			}, null, 8, ["open", "message"])
		]));
	}
}), [["__scopeId", "data-v-e355f833"]]);
export { U as default };

//# sourceMappingURL=FederationPage-CwnjtDMY.js.map