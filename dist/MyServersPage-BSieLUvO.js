import { E as e, O as t, a as n, i as r, o as i, w as a } from "./client-B9-TpTBU.js";
import { f as o, t as s } from "./messages-Ca6dwCDv.js";
import { t as c } from "./useToastStore-C4gUSEOn.js";
import { t as l } from "./useAuthStore-DOAQ3oEU.js";
import { i as u, t as d } from "./useOnline-D3rQ9vXl.js";
import { t as f } from "./normalize-BFykafcz.js";
import { t as p } from "./safeHref-Be5nFpx7.js";
import { t as m } from "./Badge-DFbUExY4.js";
import { t as h } from "./Button-Cw7aBDq5.js";
import { t as ee } from "./Modal-DLTjSKBY.js";
import { t as te } from "./Skeleton-D_aTkTGr.js";
import { t as g } from "./EmptyState-Cz57Fqfn.js";
import { t as ne } from "./ConfirmDialog-DG4AvfRS.js";
import { t as re } from "./PageHint-7S_d7nxC.js";
import { t as _ } from "./hubHelpLinks-BNMhK6oW.js";
import { Fragment as v, computed as y, createBlock as b, createCommentVNode as x, createElementBlock as S, createElementVNode as C, createTextVNode as w, createVNode as T, defineComponent as E, inject as ie, onMounted as ae, openBlock as D, ref as O, renderList as oe, toDisplayString as k, unref as A, vModelText as se, watch as ce, withCtx as j, withDirectives as le, withModifiers as ue } from "vue";
import { useRouter as de } from "vue-router";
// src/api/claimServer.ts
var M = class extends Error {
	constructor(e, n, r = null) {
		super(n), t(this, "kind", void 0), t(this, "code", void 0), this.kind = e, this.code = r, this.name = "ClaimError";
	}
}, N = {
	"claim.code_not_found": "not_found",
	"claim.code_expired": "expired",
	"claim.code_already_claimed": "already_claimed",
	"auth.unauthenticated": "unauthorized"
}, P = {
	401: "unauthorized",
	404: "not_found",
	409: "already_claimed",
	410: "expired"
}, F = {
	empty: "Enter the claim code shown on your server.",
	network: s.errors.network,
	unauthorized: "Your session expired — please sign in again.",
	not_found: "That claim code was not found. Double-check it and try again.",
	expired: "That claim code has expired. Generate a new one on your server.",
	already_claimed: "That server has already been claimed.",
	invalid: "Could not add the server. Check the claim code and try again."
};
async function fe(e, t, r) {
	let a = t.trim();
	if (a === "") throw new M("empty", "Enter the claim code shown on your server.");
	let o = i(), s = o.getAccessToken(), c = `${e}/api/v1/server-claims/claim`, l;
	try {
		l = await fetch(c, {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
				"Accept-Phlix-Protocol": "v1",
				...s ? { Authorization: `Bearer ${s}` } : {}
			},
			credentials: n(o, c),
			body: JSON.stringify({ claim_code: a }),
			signal: r
		});
	} catch {
		throw new M("network", F.network);
	}
	if (l.ok) {
		let e = await l.json().catch(() => ({}));
		return { serverId: typeof e.server_id == "string" ? e.server_id : "" };
	}
	let u = await l.json().catch(() => ({})), d = typeof u.message == "string" ? u.message : typeof u.error == "string" ? u.error : "", f = typeof u.code == "string" && u.code !== "" ? u.code : null, p = (f !== null && Object.prototype.hasOwnProperty.call(N, f) ? N[f] : void 0) ?? P[l.status] ?? "invalid", m = F[p];
	throw new M(p, p === "invalid" && d || m, f);
}
// src/pages/MyServersPage.vue?vue&type=script&setup=true&lang.ts
var pe = {
	class: "my-servers",
	"aria-labelledby": "my-servers-heading"
}, me = { class: "my-servers__head" }, he = {
	key: 0,
	class: "my-servers__skel"
}, ge = {
	key: 3,
	class: "my-servers__table-wrap"
}, _e = {
	key: 0,
	class: "my-servers__stale",
	role: "status",
	"data-testid": "servers-stale-note"
}, I = {
	class: "my-servers__table",
	"aria-label": "Connected servers"
}, ve = { class: "my-servers__name" }, ye = { class: "my-servers__url" }, be = { class: "my-servers__num" }, xe = { class: "my-servers__date" }, Se = ["data-testid"], Ce = { class: "my-servers__actions" }, we = ["disabled"], Te = {
	key: 0,
	class: "my-servers__add-error",
	role: "alert"
}, L = /*#__PURE__*/ o(/* @__PURE__ */ E({
	__name: "MyServersPage",
	props: { client: {} },
	setup(t) {
		let n = t.client ?? r, i = c(), o = l(), s = u(), E = de(), N = ie("phlixConfig", void 0)?.routerBase || "/app", P = O([]), F = O(!0), L = O(null), R = O(null), z = d(), B = O(null), V = O(!1), H = y(() => !z.value || V.value);
		function U(e) {
			return new Date(e).toLocaleTimeString([], {
				hour: "2-digit",
				minute: "2-digit"
			});
		}
		let Ee = y(() => z.value && B.value !== null ? `since ${U(B.value)}` : "unavailable"), De = y(() => {
			let e = B.value === null ? "" : ` since ${U(B.value)}`;
			return z.value ? `Could not refresh — showing last known status${e}.` : `You appear to be offline — showing last known status${e}.`;
		}), W = O(!1), G = O(""), K = O(!1), q = O(null);
		function J() {
			G.value = "", q.value = null, W.value = !0;
		}
		async function Y() {
			K.value = !0, q.value = null;
			try {
				await fe("", G.value), W.value = !1, i.success("Server added."), await X();
			} catch (t) {
				q.value = t instanceof M ? t.message : e(t, "Could not add the server.");
			} finally {
				K.value = !1;
			}
		}
		async function X() {
			if (z.value) {
				F.value = !0, L.value = null;
				try {
					let e = await n.get("/api/v1/me/servers"), t = o.user?.username || o.user?.name || o.user?.email || "—";
					P.value = (e.servers || []).map((e) => ({
						id: e.serverId ?? "",
						name: e.serverName ?? "",
						url: e.hostnameCandidates?.[0] ?? "",
						status: e.status ?? "offline",
						relayActive: e.relayActive === !0,
						owner: t,
						last_seen: f(e.lastSeenAt),
						library_count: typeof e.libraryCount == "number" ? e.libraryCount : void 0
					})), B.value = Date.now(), V.value = !1;
				} catch (t) {
					let n = e(t, "Failed to load servers.");
					i.error(n), P.value.length > 0 ? V.value = !0 : L.value = n;
				} finally {
					F.value = !1;
				}
			} else {
				let e = new a().message;
				i.error(e), P.value.length === 0 && (L.value = e, F.value = !1);
			}
		}
		ce(z, (e) => {
			e && X();
		});
		function Oe(e) {
			return e ? new Date(e).toLocaleString() : "Never";
		}
		function ke(e) {
			switch (e) {
				case "online": return "Online";
				case "offline": return "Offline";
				case "connecting": return "Connecting";
				default: return e;
			}
		}
		function Ae(e) {
			switch (e) {
				case "online": return "success";
				case "offline": return "error";
				case "connecting": return "warning";
				default: return "neutral";
			}
		}
		function Z(e) {
			return e.status === "online" && !e.relayActive;
		}
		function je(e) {
			if (!e.url) return;
			let t = p(e.url);
			t && window.open(t, "_blank", "noopener,noreferrer");
		}
		function Q(e) {
			e.relayActive && (s.setCurrent(e.id, e.name, e.url), E.push(N));
		}
		function Me(e) {
			$.value = e;
		}
		let $ = O(null);
		async function Ne() {
			let t = $.value;
			if ($.value = null, t) {
				R.value = t.id;
				try {
					await r.delete(`/api/v1/me/servers/${t.id}`), P.value = P.value.filter((e) => e.id !== t.id), i.success(`“${t.name}” removed.`);
				} catch (n) {
					i.error(e(n, `Failed to remove “${t.name}”.`));
				} finally {
					R.value = null;
				}
			}
		}
		return ae(X), (e, t) => (D(), S("section", pe, [
			C("header", me, [t[5] ||= C("div", null, [C("h1", {
				id: "my-servers-heading",
				class: "my-servers__title"
			}, "My servers"), C("p", { class: "my-servers__subtitle" }, "Manage your connected media servers.")], -1), T(h, {
				variant: "solid",
				size: "sm",
				"left-icon": "plus",
				onClick: J
			}, {
				default: j(() => [...t[4] ||= [w("Add server", -1)]]),
				_: 1
			})]),
			T(re, {
				links: A(_)["my-servers"].links,
				details: A(_)["my-servers"].details
			}, {
				default: j(() => [...t[6] ||= [
					w(" The Phlix servers you have claimed to your hub account. ", -1),
					C("strong", null, "Add server", -1),
					w(" claims another; ", -1),
					C("strong", null, "Browse", -1),
					w(" opens a server’s library once its relay is active; ", -1),
					C("strong", null, "Manage", -1),
					w(" opens the server’s own admin page; ", -1),
					C("strong", null, "Remove", -1),
					w(" unlinks it from your account. ", -1)
				]]),
				_: 1
			}, 8, ["links", "details"]),
			F.value ? (D(), S("div", he, [T(te, {
				variant: "text",
				lines: 6
			})])) : L.value ? (D(), b(g, {
				key: 1,
				icon: "alert",
				title: "Couldn’t load servers",
				description: L.value
			}, {
				actions: j(() => [T(h, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: X
				}, {
					default: j(() => [...t[7] ||= [w("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : P.value.length === 0 ? (D(), b(g, {
				key: 2,
				icon: "tv",
				title: "No servers connected yet",
				description: "Connect a media server to start streaming."
			}, {
				actions: j(() => [T(h, {
					variant: "solid",
					size: "sm",
					"left-icon": "plus",
					onClick: J
				}, {
					default: j(() => [...t[8] ||= [w("Add server", -1)]]),
					_: 1
				})]),
				_: 1
			})) : (D(), S("div", ge, [H.value ? (D(), S("p", _e, [w(k(De.value) + " ", 1), T(h, {
				variant: "ghost",
				size: "sm",
				"left-icon": "rewind",
				onClick: X
			}, {
				default: j(() => [...t[9] ||= [w("Retry", -1)]]),
				_: 1
			})])) : x("", !0), C("table", I, [t[14] ||= C("thead", null, [C("tr", null, [
				C("th", { scope: "col" }, "Server"),
				C("th", { scope: "col" }, "Owner"),
				C("th", { scope: "col" }, "Libraries"),
				C("th", { scope: "col" }, "Last seen"),
				C("th", { scope: "col" }, "Status"),
				C("th", {
					scope: "col",
					class: "my-servers__actions-col"
				}, "Actions")
			])], -1), C("tbody", null, [(D(!0), S(v, null, oe(P.value, (e) => (D(), S("tr", { key: e.id }, [
				C("td", null, [C("div", ve, k(e.name), 1), C("div", ye, k(e.url), 1)]),
				C("td", null, k(e.owner), 1),
				C("td", be, k(e.library_count === void 0 ? "—" : e.library_count), 1),
				C("td", xe, k(Oe(e.last_seen)), 1),
				C("td", null, [C("span", {
					class: "my-servers__status",
					"data-testid": `status-${e.id}`
				}, [H.value ? (D(), b(m, {
					key: 0,
					tone: "neutral"
				}, {
					default: j(() => [w(k(Ee.value), 1)]),
					_: 1
				})) : (D(), S(v, { key: 1 }, [T(m, { tone: Ae(e.status) }, {
					default: j(() => [w(k(ke(e.status)), 1)]),
					_: 2
				}, 1032, ["tone"]), Z(e) ? (D(), b(m, {
					key: 0,
					tone: "warning"
				}, {
					default: j(() => [...t[10] ||= [w("Relay connecting", -1)]]),
					_: 1
				})) : x("", !0)], 64))], 8, Se)]),
				C("td", null, [C("div", Ce, [
					T(h, {
						variant: "solid",
						size: "sm",
						"left-icon": "play",
						disabled: !e.relayActive,
						title: e.relayActive ? `Browse ${e.name} here` : Z(e) ? `${e.name} is online but its relay tunnel isn’t connected yet — it can’t be browsed here until it reconnects.` : "This server is offline — it must be connected to browse it here",
						"aria-label": `Browse ${e.name}`,
						onClick: (t) => Q(e)
					}, {
						default: j(() => [...t[11] ||= [w("Browse", -1)]]),
						_: 1
					}, 8, [
						"disabled",
						"title",
						"aria-label",
						"onClick"
					]),
					T(h, {
						variant: "ghost",
						size: "sm",
						disabled: !e.url,
						title: e.url ? `Open ${e.url}` : "This server has not reported a reachable URL yet",
						"aria-label": `Manage ${e.name}`,
						onClick: (t) => je(e)
					}, {
						default: j(() => [...t[12] ||= [w("Manage", -1)]]),
						_: 1
					}, 8, [
						"disabled",
						"title",
						"aria-label",
						"onClick"
					]),
					T(h, {
						variant: "danger",
						size: "sm",
						loading: R.value === e.id,
						disabled: R.value === e.id,
						"aria-label": `Remove ${e.name}`,
						onClick: (t) => Me(e)
					}, {
						default: j(() => [...t[13] ||= [w("Remove", -1)]]),
						_: 1
					}, 8, [
						"loading",
						"disabled",
						"aria-label",
						"onClick"
					])
				])])
			]))), 128))])])])),
			T(ee, {
				modelValue: W.value,
				"onUpdate:modelValue": t[2] ||= (e) => W.value = e,
				title: "Add a server"
			}, {
				footer: j(() => [T(h, {
					variant: "ghost",
					size: "sm",
					disabled: K.value,
					onClick: t[1] ||= (e) => W.value = !1
				}, {
					default: j(() => [...t[17] ||= [w("Cancel", -1)]]),
					_: 1
				}, 8, ["disabled"]), T(h, {
					variant: "solid",
					size: "sm",
					"left-icon": "plus",
					loading: K.value,
					disabled: K.value,
					onClick: Y
				}, {
					default: j(() => [...t[18] ||= [w(" Add server ", -1)]]),
					_: 1
				}, 8, ["loading", "disabled"])]),
				default: j(() => [C("form", {
					class: "my-servers__add-form",
					onSubmit: ue(Y, ["prevent"])
				}, [
					t[15] ||= C("p", { class: "my-servers__add-help" }, [
						w(" On your media server, open "),
						C("strong", null, "Settings → Connect to hub"),
						w(" to get a claim code, then paste it here. ")
					], -1),
					t[16] ||= C("label", {
						class: "my-servers__add-label",
						for: "claim-code"
					}, "Claim code", -1),
					le(C("input", {
						id: "claim-code",
						"onUpdate:modelValue": t[0] ||= (e) => G.value = e,
						class: "my-servers__add-input",
						type: "text",
						autocomplete: "off",
						spellcheck: "false",
						placeholder: "e.g. ABCD-1234",
						disabled: K.value
					}, null, 8, we), [[se, G.value]]),
					q.value ? (D(), S("p", Te, k(q.value), 1)) : x("", !0)
				], 32)]),
				_: 1
			}, 8, ["modelValue"]),
			T(ne, {
				open: $.value !== null,
				message: $.value ? `Remove “${$.value.name}”? This cannot be undone.` : "",
				"confirm-label": "Remove",
				danger: "",
				"onUpdate:open": t[3] ||= (e) => {
					e || ($.value = null);
				},
				onConfirm: Ne
			}, null, 8, ["open", "message"])
		]));
	}
}), [["__scopeId", "data-v-85c5e724"]]);
export { L as default };

//# sourceMappingURL=MyServersPage-BSieLUvO.js.map