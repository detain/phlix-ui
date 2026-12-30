import { Fragment as e, createBlock as t, createElementBlock as n, createElementVNode as r, createTextVNode as i, createVNode as a, defineComponent as o, inject as s, onMounted as c, openBlock as l, ref as u, renderList as ee, toDisplayString as d, unref as f, vModelText as p, watch as m, withCtx as h, withDirectives as g, withModifiers as te } from "vue";
import { i as ne } from "./client-DlPEoRga.js";
import { t as re } from "./useToastStore-C-q9iRWV.js";
import { r as _ } from "./wireErrors-BPJrp8Hi.js";
import { t as ie } from "./Badge-D8IkWnLr.js";
import { t as v } from "./Button-D2q2A-Hr.js";
import { t as ae } from "./Skeleton-C0xAhLqP.js";
import { t as y } from "./EmptyState-CWbF6ybR.js";
import { t as oe } from "./ConfirmDialog-DKhBxJa4.js";
import { t as se } from "./PageHint-MObEntOT.js";
import { t as b } from "./hubHelpLinks-D0zq6Fpj.js";
import { n as x } from "./Icon-CkPyiVbe.js";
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
}, rt = { class: "federation__name" }, S = { class: "federation__url" }, C = { class: "federation__num" }, w = { class: "federation__date" }, T = ["data-testid"], E = { class: "federation__actions" }, D = {
	class: "federation__add",
	"aria-labelledby": "federation-add-heading"
}, O = { class: "federation__field" }, k = ["aria-invalid", "aria-describedby"], A = {
	id: "federation-peer-name-error",
	class: "federation__field-error",
	"aria-live": "polite"
}, j = { class: "federation__field" }, M = ["aria-invalid", "aria-describedby"], N = {
	id: "federation-peer-url-error",
	class: "federation__field-error",
	"aria-live": "polite"
}, P = { class: "federation__field" }, F = ["aria-invalid", "aria-describedby"], I = {
	id: "federation-peer-key-error",
	class: "federation__field-error",
	"aria-live": "polite"
}, L = "Couldn’t load federation peers", R = /*#__PURE__*/ x(/* @__PURE__ */ o({
	__name: "FederationPage",
	props: { client: {} },
	setup(o) {
		let x = o.client ?? ne, R = re(), z = s("phlixConfig", null), B = u([]), V = u(!0), H = u(null), U = u(""), W = u(""), G = u(""), K = u(!1), q = u(null), J = u(null), Y = u(null);
		m(W, (e) => {
			e.trim() && (q.value = null);
		}), m(U, (e) => {
			e.trim() && (J.value = null);
		}), m(G, (e) => {
			e.trim() && (Y.value = null);
		});
		async function X(e = !1) {
			e && (V.value = !0), H.value = null;
			try {
				let e = await x.get("/api/v1/me/federation/peers");
				B.value = (e.peers || []).map((e) => ({
					id: e.id ?? "",
					name: e.name ?? "",
					url: e.url ?? "",
					status: e.status ?? "pending",
					shared_libraries_count: e.shared_library_count,
					last_sync: e.last_connected_at ?? e.last_seen_at ?? void 0
				}));
			} catch (e) {
				H.value = _(e, L, z?.locale), R.error(H.value);
			} finally {
				e && (V.value = !1);
			}
		}
		async function it() {
			let e = U.value.trim(), t = W.value.trim(), n = G.value.trim();
			if (q.value = t ? null : "Peer name is required.", J.value = e ? null : "Peer server URL is required.", Y.value = n ? null : "Peer public key is required.", e && t && n) {
				K.value = !0;
				try {
					await x.post("/api/v1/me/federation/peers", {
						url: e,
						name: t,
						public_key: n
					}), R.success("Peer added."), U.value = "", W.value = "", G.value = "", q.value = null, J.value = null, Y.value = null, await X();
				} catch (e) {
					R.error(_(e, "Couldn’t add peer.", z?.locale));
				} finally {
					K.value = !1;
				}
			}
		}
		let Z = u(null);
		async function at() {
			let e = Z.value;
			if (Z.value = null, !e) return;
			let t = e.id;
			try {
				await x.delete(`/api/v1/me/federation/peers/${t}`), R.success("Peer removed."), await X();
			} catch (e) {
				R.error(_(e, "Couldn’t remove peer.", z?.locale));
			}
		}
		let Q = [
			"connected",
			"disconnected",
			"suspended",
			"pending"
		];
		function $(e) {
			return Q.some((t) => t === e);
		}
		let ot = {
			connected: "Connected",
			disconnected: "Disconnected",
			suspended: "Suspended",
			pending: "Pending"
		}, st = {
			connected: "success",
			disconnected: "error",
			suspended: "warning",
			pending: "warning"
		};
		return c(() => X(!0)), (o, s) => (l(), n("section", ce, [
			r("header", le, [r("div", ue, [s[7] ||= r("h1", {
				id: "federation-heading",
				class: "federation__title"
			}, "Federation", -1), a(v, {
				variant: "ghost",
				size: "sm",
				"left-icon": "rewind",
				disabled: V.value,
				"data-testid": "federation-refresh",
				onClick: s[0] ||= (e) => X(!0)
			}, {
				default: h(() => [...s[6] ||= [i("Refresh", -1)]]),
				_: 1
			}, 8, ["disabled"])]), s[8] ||= r("p", { class: "federation__subtitle" }, "Connect with other Phlix servers to share libraries.", -1)]),
			a(se, {
				links: f(b).federation.links,
				details: f(b).federation.details
			}, {
				default: h(() => [...s[9] ||= [
					i(" Federation links whole servers together as ", -1),
					r("strong", null, "peers", -1),
					i(" so their libraries can be shared across the group. Adding a peer needs that server’s address and public key. This is an administrator feature. ", -1)
				]]),
				_: 1
			}, 8, ["links", "details"]),
			V.value ? (l(), n("div", de, [a(ae, {
				variant: "text",
				lines: 6
			})])) : H.value ? (l(), t(y, {
				key: 1,
				icon: "alert",
				title: L,
				description: H.value && H.value !== L ? H.value : void 0,
				role: "alert"
			}, {
				actions: h(() => [a(v, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: s[1] ||= (e) => X(!0)
				}, {
					default: h(() => [...s[10] ||= [i("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : (l(), n("div", et, [
				s[15] ||= r("h2", { class: "federation__section-title" }, "Connected peers", -1),
				B.value.length === 0 ? (l(), t(y, {
					key: 0,
					icon: "cast",
					title: "No federation peers connected",
					description: "Add a peer below to start sharing libraries."
				})) : (l(), n("div", tt, [r("table", nt, [s[12] ||= r("thead", null, [r("tr", null, [
					r("th", { scope: "col" }, "Peer"),
					r("th", { scope: "col" }, "Shared libraries"),
					r("th", { scope: "col" }, "Last sync"),
					r("th", { scope: "col" }, "Status"),
					r("th", {
						scope: "col",
						class: "federation__actions-col"
					}, "Actions")
				])], -1), r("tbody", null, [(l(!0), n(e, null, ee(B.value, (e) => {
					var t, o;
					return l(), n("tr", { key: e.id }, [
						r("td", null, [r("div", rt, d(e.name), 1), r("div", S, d(e.url), 1)]),
						r("td", C, d(e.shared_libraries_count === void 0 ? "—" : e.shared_libraries_count), 1),
						r("td", w, d((t = e.last_sync) ? new Date(t).toLocaleString() : "Never"), 1),
						r("td", null, [r("span", {
							class: "federation__status",
							"data-testid": `status-${e.id}`
						}, [a(ie, { tone: (o = e.status, $(o) ? st[o] : "neutral") }, {
							default: h(() => {
								var t;
								return [i(d((t = e.status, $(t) ? ot[t] : t)), 1)];
							}),
							_: 2
						}, 1032, ["tone"])], 8, T)]),
						r("td", null, [r("div", E, [a(v, {
							variant: "ghost",
							size: "sm",
							"aria-label": `Remove ${e.name}`,
							onClick: (t) => function(e) {
								Z.value = e;
							}(e)
						}, {
							default: h(() => [...s[11] ||= [i(" Remove ", -1)]]),
							_: 1
						}, 8, ["aria-label", "onClick"])])])
					]);
				}), 128))])])])),
				r("section", D, [s[14] ||= r("h2", {
					id: "federation-add-heading",
					class: "federation__section-title"
				}, "Add peer", -1), r("form", {
					class: "federation__form",
					onSubmit: te(it, ["prevent"])
				}, [
					r("div", O, [g(r("input", {
						"onUpdate:modelValue": s[2] ||= (e) => W.value = e,
						type: "text",
						dir: "auto",
						class: "federation__input",
						placeholder: "Peer name",
						"aria-label": "Peer name",
						autocomplete: "off",
						"aria-invalid": q.value ? "true" : void 0,
						"aria-describedby": q.value ? "federation-peer-name-error" : void 0
					}, null, 8, k), [[p, W.value]]), r("p", A, d(q.value || ""), 1)]),
					r("div", j, [g(r("input", {
						"onUpdate:modelValue": s[3] ||= (e) => U.value = e,
						type: "url",
						class: "federation__input",
						placeholder: "https://other-server.example.com",
						"aria-label": "Peer server URL",
						autocomplete: "off",
						"aria-invalid": J.value ? "true" : void 0,
						"aria-describedby": J.value ? "federation-peer-url-error" : void 0
					}, null, 8, M), [[p, U.value]]), r("p", N, d(J.value || ""), 1)]),
					r("div", P, [g(r("input", {
						"onUpdate:modelValue": s[4] ||= (e) => G.value = e,
						type: "text",
						class: "federation__input",
						placeholder: "Peer public key",
						"aria-label": "Peer public key",
						autocomplete: "off",
						"aria-invalid": Y.value ? "true" : void 0,
						"aria-describedby": Y.value ? "federation-peer-key-error" : void 0
					}, null, 8, F), [[p, G.value]]), r("p", I, d(Y.value || ""), 1)]),
					a(v, {
						type: "submit",
						variant: "solid",
						"left-icon": "plus",
						loading: K.value
					}, {
						default: h(() => [...s[13] ||= [i(" Add peer ", -1)]]),
						_: 1
					}, 8, ["loading"])
				], 32)])
			])),
			a(oe, {
				open: Z.value !== null,
				message: Z.value ? `Remove “${Z.value.name}” from your peers? The connection and every library shared with it end immediately — re-adding later requires pairing again from scratch (their URL and public key). This cannot be undone.` : "",
				"confirm-label": "Remove peer",
				danger: "",
				"onUpdate:open": s[5] ||= (e) => {
					e || (Z.value = null);
				},
				onConfirm: at
			}, null, 8, ["open", "message"])
		]));
	}
}), [["__scopeId", "data-v-e6c015e9"]]);
export { R as default };

//# sourceMappingURL=FederationPage-uWFkIxsN.js.map