import { i as e } from "./client-B9-TpTBU.js";
import { t } from "./useToastStore-C4gUSEOn.js";
import { r as n } from "./wireErrors-C0vJmH98.js";
import { t as r } from "./Badge-DFbUExY4.js";
import { t as i } from "./Button-Cw7aBDq5.js";
import { t as a } from "./Skeleton-D_aTkTGr.js";
import { t as o } from "./EmptyState-Cz57Fqfn.js";
import { t as s } from "./ConfirmDialog-DG4AvfRS.js";
import { t as c } from "./PageHint-7S_d7nxC.js";
import { t as l } from "./hubHelpLinks-BNMhK6oW.js";
import { f as u } from "./messages-Ca6dwCDv.js";
import { Fragment as d, createBlock as f, createElementBlock as p, createElementVNode as m, createTextVNode as h, createVNode as g, defineComponent as _, inject as v, onMounted as y, openBlock as b, ref as x, renderList as S, toDisplayString as C, unref as w, vModelText as T, withCtx as E, withDirectives as D, withModifiers as O } from "vue";
// src/pages/FederationPage.vue?vue&type=script&setup=true&lang.ts
var k = {
	class: "federation",
	"aria-labelledby": "federation-heading"
}, A = { class: "federation__head" }, j = { class: "federation__head-row" }, ee = {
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
}, H = /*#__PURE__*/ u(/* @__PURE__ */ _({
	__name: "FederationPage",
	props: { client: {} },
	setup(u) {
		let _ = u.client ?? e, H = t(), U = v("phlixConfig", null), W = x([]), G = x(!0), K = x(null), q = x(""), J = x(""), Y = x(""), X = x(!1);
		async function Z(e = !1) {
			e && (G.value = !0), K.value = null;
			try {
				let e = await _.get("/api/v1/me/federation/peers");
				W.value = (e.peers || []).map((e) => ({
					id: e.id ?? "",
					name: e.name ?? "",
					url: e.url ?? "",
					status: e.status ?? "pending",
					shared_libraries_count: e.shared_library_count,
					last_sync: e.last_connected_at ?? e.last_seen_at ?? void 0
				}));
			} catch (e) {
				K.value = n(e, "Failed to load federation peers.", U?.locale), H.error(K.value);
			} finally {
				e && (G.value = !1);
			}
		}
		async function Q() {
			let e = q.value.trim(), t = J.value.trim(), r = Y.value.trim();
			if (e && t && r) {
				X.value = !0;
				try {
					await _.post("/api/v1/me/federation/peers", {
						url: e,
						name: t,
						public_key: r
					}), H.success("Peer added."), q.value = "", J.value = "", Y.value = "", await Z();
				} catch (e) {
					H.error(n(e, "Failed to add peer.", U?.locale));
				} finally {
					X.value = !1;
				}
			}
		}
		let $ = x(null);
		function te(e) {
			$.value = e;
		}
		async function ne() {
			let e = $.value;
			if ($.value = null, !e) return;
			let t = e.id;
			try {
				await _.delete(`/api/v1/me/federation/peers/${t}`), H.success("Peer removed."), await Z();
			} catch (e) {
				H.error(n(e, "Failed to remove peer.", U?.locale));
			}
		}
		function re(e) {
			return e ? new Date(e).toLocaleString() : "Never";
		}
		function ie(e) {
			switch (e) {
				case "connected": return "Connected";
				case "disconnected": return "Disconnected";
				case "suspended": return "Suspended";
				case "pending": return "Pending";
				default: return e;
			}
		}
		function ae(e) {
			switch (e) {
				case "connected": return "success";
				case "disconnected": return "error";
				case "suspended": return "warning";
				case "pending": return "warning";
				default: return "neutral";
			}
		}
		return y(() => Z(!0)), (e, t) => (b(), p("section", k, [
			m("header", A, [m("div", j, [t[7] ||= m("h1", {
				id: "federation-heading",
				class: "federation__title"
			}, "Federation", -1), g(i, {
				variant: "ghost",
				size: "sm",
				"left-icon": "rewind",
				disabled: G.value,
				"data-testid": "federation-refresh",
				onClick: t[0] ||= (e) => Z(!0)
			}, {
				default: E(() => [...t[6] ||= [h("Refresh", -1)]]),
				_: 1
			}, 8, ["disabled"])]), t[8] ||= m("p", { class: "federation__subtitle" }, "Connect with other Phlix servers to share libraries.", -1)]),
			g(c, {
				links: w(l).federation.links,
				details: w(l).federation.details
			}, {
				default: E(() => [...t[9] ||= [
					h(" Federation links whole servers together as ", -1),
					m("strong", null, "peers", -1),
					h(" so their libraries can be shared across the group. Adding a peer needs that server’s address and public key. This is an administrator feature. ", -1)
				]]),
				_: 1
			}, 8, ["links", "details"]),
			G.value ? (b(), p("div", ee, [g(a, {
				variant: "text",
				lines: 6
			})])) : K.value ? (b(), f(o, {
				key: 1,
				icon: "alert",
				title: "Couldn’t load federation peers",
				description: K.value
			}, {
				actions: E(() => [g(i, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: t[1] ||= (e) => Z(!0)
				}, {
					default: E(() => [...t[10] ||= [h("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : (b(), p("div", M, [
				t[15] ||= m("h2", { class: "federation__section-title" }, "Connected peers", -1),
				W.value.length === 0 ? (b(), f(o, {
					key: 0,
					icon: "cast",
					title: "No federation peers connected",
					description: "Add a peer below to start sharing libraries."
				})) : (b(), p("div", N, [m("table", P, [t[12] ||= m("thead", null, [m("tr", null, [
					m("th", { scope: "col" }, "Peer"),
					m("th", { scope: "col" }, "Shared libraries"),
					m("th", { scope: "col" }, "Last sync"),
					m("th", { scope: "col" }, "Status"),
					m("th", {
						scope: "col",
						class: "federation__actions-col"
					}, "Actions")
				])], -1), m("tbody", null, [(b(!0), p(d, null, S(W.value, (e) => (b(), p("tr", { key: e.id }, [
					m("td", null, [m("div", F, C(e.name), 1), m("div", I, C(e.url), 1)]),
					m("td", L, C(e.shared_libraries_count === void 0 ? "—" : e.shared_libraries_count), 1),
					m("td", R, C(re(e.last_sync)), 1),
					m("td", null, [m("span", {
						class: "federation__status",
						"data-testid": `status-${e.id}`
					}, [g(r, { tone: ae(e.status) }, {
						default: E(() => [h(C(ie(e.status)), 1)]),
						_: 2
					}, 1032, ["tone"])], 8, z)]),
					m("td", null, [m("div", B, [g(i, {
						variant: "ghost",
						size: "sm",
						"aria-label": `Remove ${e.name}`,
						onClick: (t) => te(e)
					}, {
						default: E(() => [...t[11] ||= [h(" Remove ", -1)]]),
						_: 1
					}, 8, ["aria-label", "onClick"])])])
				]))), 128))])])])),
				m("section", V, [t[14] ||= m("h2", {
					id: "federation-add-heading",
					class: "federation__section-title"
				}, "Add peer", -1), m("form", {
					class: "federation__form",
					onSubmit: O(Q, ["prevent"])
				}, [
					D(m("input", {
						"onUpdate:modelValue": t[2] ||= (e) => J.value = e,
						type: "text",
						dir: "auto",
						class: "federation__input",
						placeholder: "Peer name",
						"aria-label": "Peer name",
						autocomplete: "off"
					}, null, 512), [[T, J.value]]),
					D(m("input", {
						"onUpdate:modelValue": t[3] ||= (e) => q.value = e,
						type: "url",
						class: "federation__input",
						placeholder: "https://other-server.example.com",
						"aria-label": "Peer server URL",
						autocomplete: "off"
					}, null, 512), [[T, q.value]]),
					D(m("input", {
						"onUpdate:modelValue": t[4] ||= (e) => Y.value = e,
						type: "text",
						class: "federation__input",
						placeholder: "Peer public key",
						"aria-label": "Peer public key",
						autocomplete: "off"
					}, null, 512), [[T, Y.value]]),
					g(i, {
						type: "submit",
						variant: "solid",
						"left-icon": "plus",
						loading: X.value,
						disabled: !q.value.trim() || !J.value.trim() || !Y.value.trim()
					}, {
						default: E(() => [...t[13] ||= [h(" Add peer ", -1)]]),
						_: 1
					}, 8, ["loading", "disabled"])
				], 32)])
			])),
			g(s, {
				open: $.value !== null,
				message: $.value ? `Remove “${$.value.name}” from your peers? The connection and every library shared with it end immediately — re-adding later requires pairing again from scratch (their URL and public key). This cannot be undone.` : "",
				"confirm-label": "Remove peer",
				danger: "",
				"onUpdate:open": t[5] ||= (e) => {
					e || ($.value = null);
				},
				onConfirm: ne
			}, null, 8, ["open", "message"])
		]));
	}
}), [["__scopeId", "data-v-45f77b1c"]]);
export { H as default };

//# sourceMappingURL=FederationPage-CWyAE8qc.js.map