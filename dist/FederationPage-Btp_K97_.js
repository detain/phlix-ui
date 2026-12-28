import { Fragment as e, createBlock as t, createElementBlock as n, createElementVNode as r, createTextVNode as i, createVNode as a, defineComponent as o, inject as s, onMounted as ee, openBlock as c, ref as l, renderList as te, toDisplayString as u, unref as d, vModelText as f, watch as p, withCtx as m, withDirectives as h, withModifiers as ne } from "vue";
import { i as re } from "./client-DbDbbPbB.js";
import { t as ie } from "./useToastStore-C-q9iRWV.js";
import { r as g } from "./wireErrors-CJo7nKfv.js";
import { t as _ } from "./Badge-CJI7UOFW.js";
import { t as v } from "./Button-CVU3keNo.js";
import { t as ae } from "./Skeleton-DYrd5-QR.js";
import { t as y } from "./EmptyState-CfjhD5Pn.js";
import { t as oe } from "./ConfirmDialog-BaG_JasK.js";
import { t as se } from "./PageHint-B1P_DlT5.js";
import { t as b } from "./hubHelpLinks-D0zq6Fpj.js";
import { f as x } from "./messages-CB1FMGCV.js";
// src/pages/FederationPage.vue?vue&type=script&setup=true&lang.ts
var ce = {
	class: "federation",
	"aria-labelledby": "federation-heading"
}, le = { class: "federation__head" }, ue = { class: "federation__head-row" }, de = {
	key: 0,
	class: "federation__skel"
}, et = {
	key: 2,
	class: "federation__content"
}, tt = {
	key: 1,
	class: "federation__table-wrap"
}, nt = {
	class: "federation__table",
	"aria-label": "Federation peers"
}, S = { class: "federation__name" }, C = { class: "federation__url" }, w = { class: "federation__num" }, T = { class: "federation__date" }, E = ["data-testid"], D = { class: "federation__actions" }, O = {
	class: "federation__add",
	"aria-labelledby": "federation-add-heading"
}, k = { class: "federation__field" }, A = ["aria-invalid", "aria-describedby"], j = {
	id: "federation-peer-name-error",
	class: "federation__field-error",
	"aria-live": "polite"
}, M = { class: "federation__field" }, N = ["aria-invalid", "aria-describedby"], P = {
	id: "federation-peer-url-error",
	class: "federation__field-error",
	"aria-live": "polite"
}, F = { class: "federation__field" }, I = ["aria-invalid", "aria-describedby"], L = {
	id: "federation-peer-key-error",
	class: "federation__field-error",
	"aria-live": "polite"
}, R = "Couldn’t load federation peers", z = /*#__PURE__*/ x(/* @__PURE__ */ o({
	__name: "FederationPage",
	props: { client: {} },
	setup(o) {
		let x = o.client ?? re, z = ie(), B = s("phlixConfig", null), V = l([]), H = l(!0), U = l(null), W = l(""), G = l(""), K = l(""), q = l(!1), J = l(null), Y = l(null), X = l(null);
		p(G, (e) => {
			e.trim() && (J.value = null);
		}), p(W, (e) => {
			e.trim() && (Y.value = null);
		}), p(K, (e) => {
			e.trim() && (X.value = null);
		});
		async function Z(e = !1) {
			e && (H.value = !0), U.value = null;
			try {
				let e = await x.get("/api/v1/me/federation/peers");
				V.value = (e.peers || []).map((e) => ({
					id: e.id ?? "",
					name: e.name ?? "",
					url: e.url ?? "",
					status: e.status ?? "pending",
					shared_libraries_count: e.shared_library_count,
					last_sync: e.last_connected_at ?? e.last_seen_at ?? void 0
				}));
			} catch (e) {
				U.value = g(e, R, B?.locale), z.error(U.value);
			} finally {
				e && (H.value = !1);
			}
		}
		async function rt() {
			let e = W.value.trim(), t = G.value.trim(), n = K.value.trim();
			if (J.value = t ? null : "Peer name is required.", Y.value = e ? null : "Peer server URL is required.", X.value = n ? null : "Peer public key is required.", e && t && n) {
				q.value = !0;
				try {
					await x.post("/api/v1/me/federation/peers", {
						url: e,
						name: t,
						public_key: n
					}), z.success("Peer added."), W.value = "", G.value = "", K.value = "", J.value = null, Y.value = null, X.value = null, await Z();
				} catch (e) {
					z.error(g(e, "Couldn’t add peer.", B?.locale));
				} finally {
					q.value = !1;
				}
			}
		}
		let Q = l(null);
		async function it() {
			let e = Q.value;
			if (Q.value = null, !e) return;
			let t = e.id;
			try {
				await x.delete(`/api/v1/me/federation/peers/${t}`), z.success("Peer removed."), await Z();
			} catch (e) {
				z.error(g(e, "Couldn’t remove peer.", B?.locale));
			}
		}
		function $(e) {
			switch (e) {
				case "connected": return "Connected";
				case "disconnected": return "Disconnected";
				case "suspended": return "Suspended";
				case "pending": return "Pending";
				default: return e;
			}
		}
		function at(e) {
			switch (e) {
				case "connected": return "success";
				case "disconnected": return "error";
				case "suspended":
				case "pending": return "warning";
				default: return "neutral";
			}
		}
		return ee(() => Z(!0)), (o, s) => (c(), n("section", ce, [
			r("header", le, [r("div", ue, [s[7] ||= r("h1", {
				id: "federation-heading",
				class: "federation__title"
			}, "Federation", -1), a(v, {
				variant: "ghost",
				size: "sm",
				"left-icon": "rewind",
				disabled: H.value,
				"data-testid": "federation-refresh",
				onClick: s[0] ||= (e) => Z(!0)
			}, {
				default: m(() => [...s[6] ||= [i("Refresh", -1)]]),
				_: 1
			}, 8, ["disabled"])]), s[8] ||= r("p", { class: "federation__subtitle" }, "Connect with other Phlix servers to share libraries.", -1)]),
			a(se, {
				links: d(b).federation.links,
				details: d(b).federation.details
			}, {
				default: m(() => [...s[9] ||= [
					i(" Federation links whole servers together as ", -1),
					r("strong", null, "peers", -1),
					i(" so their libraries can be shared across the group. Adding a peer needs that server’s address and public key. This is an administrator feature. ", -1)
				]]),
				_: 1
			}, 8, ["links", "details"]),
			H.value ? (c(), n("div", de, [a(ae, {
				variant: "text",
				lines: 6
			})])) : U.value ? (c(), t(y, {
				key: 1,
				icon: "alert",
				title: R,
				description: U.value && U.value !== R ? U.value : void 0,
				role: "alert"
			}, {
				actions: m(() => [a(v, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: s[1] ||= (e) => Z(!0)
				}, {
					default: m(() => [...s[10] ||= [i("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : (c(), n("div", et, [
				s[15] ||= r("h2", { class: "federation__section-title" }, "Connected peers", -1),
				V.value.length === 0 ? (c(), t(y, {
					key: 0,
					icon: "cast",
					title: "No federation peers connected",
					description: "Add a peer below to start sharing libraries."
				})) : (c(), n("div", tt, [r("table", nt, [s[12] ||= r("thead", null, [r("tr", null, [
					r("th", { scope: "col" }, "Peer"),
					r("th", { scope: "col" }, "Shared libraries"),
					r("th", { scope: "col" }, "Last sync"),
					r("th", { scope: "col" }, "Status"),
					r("th", {
						scope: "col",
						class: "federation__actions-col"
					}, "Actions")
				])], -1), r("tbody", null, [(c(!0), n(e, null, te(V.value, (e) => {
					var t;
					return c(), n("tr", { key: e.id }, [
						r("td", null, [r("div", S, u(e.name), 1), r("div", C, u(e.url), 1)]),
						r("td", w, u(e.shared_libraries_count === void 0 ? "—" : e.shared_libraries_count), 1),
						r("td", T, u((t = e.last_sync) ? new Date(t).toLocaleString() : "Never"), 1),
						r("td", null, [r("span", {
							class: "federation__status",
							"data-testid": `status-${e.id}`
						}, [a(_, { tone: at(e.status) }, {
							default: m(() => [i(u($(e.status)), 1)]),
							_: 2
						}, 1032, ["tone"])], 8, E)]),
						r("td", null, [r("div", D, [a(v, {
							variant: "ghost",
							size: "sm",
							"aria-label": `Remove ${e.name}`,
							onClick: (t) => function(e) {
								Q.value = e;
							}(e)
						}, {
							default: m(() => [...s[11] ||= [i(" Remove ", -1)]]),
							_: 1
						}, 8, ["aria-label", "onClick"])])])
					]);
				}), 128))])])])),
				r("section", O, [s[14] ||= r("h2", {
					id: "federation-add-heading",
					class: "federation__section-title"
				}, "Add peer", -1), r("form", {
					class: "federation__form",
					onSubmit: ne(rt, ["prevent"])
				}, [
					r("div", k, [h(r("input", {
						"onUpdate:modelValue": s[2] ||= (e) => G.value = e,
						type: "text",
						dir: "auto",
						class: "federation__input",
						placeholder: "Peer name",
						"aria-label": "Peer name",
						autocomplete: "off",
						"aria-invalid": J.value ? "true" : void 0,
						"aria-describedby": J.value ? "federation-peer-name-error" : void 0
					}, null, 8, A), [[f, G.value]]), r("p", j, u(J.value || ""), 1)]),
					r("div", M, [h(r("input", {
						"onUpdate:modelValue": s[3] ||= (e) => W.value = e,
						type: "url",
						class: "federation__input",
						placeholder: "https://other-server.example.com",
						"aria-label": "Peer server URL",
						autocomplete: "off",
						"aria-invalid": Y.value ? "true" : void 0,
						"aria-describedby": Y.value ? "federation-peer-url-error" : void 0
					}, null, 8, N), [[f, W.value]]), r("p", P, u(Y.value || ""), 1)]),
					r("div", F, [h(r("input", {
						"onUpdate:modelValue": s[4] ||= (e) => K.value = e,
						type: "text",
						class: "federation__input",
						placeholder: "Peer public key",
						"aria-label": "Peer public key",
						autocomplete: "off",
						"aria-invalid": X.value ? "true" : void 0,
						"aria-describedby": X.value ? "federation-peer-key-error" : void 0
					}, null, 8, I), [[f, K.value]]), r("p", L, u(X.value || ""), 1)]),
					a(v, {
						type: "submit",
						variant: "solid",
						"left-icon": "plus",
						loading: q.value
					}, {
						default: m(() => [...s[13] ||= [i(" Add peer ", -1)]]),
						_: 1
					}, 8, ["loading"])
				], 32)])
			])),
			a(oe, {
				open: Q.value !== null,
				message: Q.value ? `Remove “${Q.value.name}” from your peers? The connection and every library shared with it end immediately — re-adding later requires pairing again from scratch (their URL and public key). This cannot be undone.` : "",
				"confirm-label": "Remove peer",
				danger: "",
				"onUpdate:open": s[5] ||= (e) => {
					e || (Q.value = null);
				},
				onConfirm: it
			}, null, 8, ["open", "message"])
		]));
	}
}), [["__scopeId", "data-v-b68e9e6e"]]);
export { z as default };

//# sourceMappingURL=FederationPage-Btp_K97_.js.map