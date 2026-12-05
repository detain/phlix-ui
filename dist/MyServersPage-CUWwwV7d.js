import { L as e, N as t, a as n, i as r, o as i } from "./client-BgW9vvQv.js";
import { f as a, t as o } from "./messages-CJrHtZON.js";
import { t as s } from "./useToastStore-C4gUSEOn.js";
import { t as c } from "./useAuthStore-BZ22xe6x.js";
import { r as l } from "./useServerStore-B8--N3pj.js";
import { r as u } from "./wireErrors-DOtiuZUq.js";
import { t as d } from "./useOnline-5prs8k14.js";
import { t as f } from "./normalize-BFykafcz.js";
import { t as p } from "./safeHref-Be5nFpx7.js";
import { t as m } from "./Badge-WI8cqfTf.js";
import { t as h } from "./Button-vXcAhJq4.js";
import { t as ee } from "./Modal-92dBsKaJ.js";
import { t as te } from "./Skeleton-hadcC6aV.js";
import { t as g } from "./EmptyState-BkTKUlNZ.js";
import { t as ne } from "./ConfirmDialog-H70Io5J-.js";
import { t as re } from "./PageHint-DW6JDPyw.js";
import { t as _ } from "./hubHelpLinks-Cd1Fx0ej.js";
import { Fragment as v, computed as y, createBlock as b, createCommentVNode as x, createElementBlock as S, createElementVNode as C, createTextVNode as w, createVNode as T, defineComponent as E, inject as ie, onMounted as ae, openBlock as D, ref as O, renderList as oe, toDisplayString as k, unref as A, vModelText as se, watch as ce, withCtx as j, withDirectives as le, withModifiers as ue } from "vue";
import { useRouter as de } from "vue-router";
// src/api/claimServer.ts
var M = class extends Error {
	constructor(t, n, r = null) {
		super(n), e(this, "kind", void 0), e(this, "code", void 0), this.kind = t, this.code = r, this.name = "ClaimError";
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
	network: o.errors.network,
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
}, ve = {
	class: "my-servers__table",
	"aria-label": "Connected servers"
}, ye = { class: "my-servers__name" }, be = { class: "my-servers__url" }, xe = { class: "my-servers__num" }, Se = { class: "my-servers__date" }, Ce = ["data-testid"], we = { class: "my-servers__actions" }, Te = ["disabled"], Ee = {
	key: 0,
	class: "my-servers__add-error",
	role: "alert"
}, I = "Couldn’t load servers", L = /*#__PURE__*/ a(/* @__PURE__ */ E({
	__name: "MyServersPage",
	props: { client: {} },
	setup(e) {
		let n = e.client ?? r, i = s(), a = c(), o = l(), E = de(), N = ie("phlixConfig", void 0), P = N?.routerBase || "/app", F = O([]), L = O(!0), R = O(null), z = O(null), B = d(), V = O(null), H = O(!1), U = y(() => !B.value || H.value);
		function W(e) {
			return new Date(e).toLocaleTimeString([], {
				hour: "2-digit",
				minute: "2-digit"
			});
		}
		let De = y(() => B.value && V.value !== null ? `since ${W(V.value)}` : "unavailable"), Oe = y(() => {
			let e = V.value === null ? "" : ` since ${W(V.value)}`;
			return B.value ? `Couldn’t refresh — showing last known status${e}.` : `You appear to be offline — showing last known status${e}.`;
		}), G = O(!1), K = O(""), q = O(!1), J = O(null);
		function Y() {
			K.value = "", J.value = null, G.value = !0;
		}
		async function X() {
			q.value = !0, J.value = null;
			try {
				await fe("", K.value), G.value = !1, i.success("Server added."), await Z();
			} catch (e) {
				J.value = e instanceof M ? e.message : u(e, "Couldn’t add the server.", N?.locale);
			} finally {
				q.value = !1;
			}
		}
		async function Z() {
			if (B.value) {
				L.value = !0, R.value = null;
				try {
					let e = await n.get("/api/v1/me/servers"), t = a.user?.username || a.user?.name || a.user?.email || "—";
					F.value = (e.servers || []).map((e) => ({
						id: e.serverId ?? "",
						name: e.serverName ?? "",
						url: e.hostnameCandidates?.[0] ?? "",
						status: e.status ?? "offline",
						relayActive: e.relayActive === !0,
						owner: t,
						last_seen: f(e.lastSeenAt),
						library_count: typeof e.libraryCount == "number" ? e.libraryCount : void 0
					})), V.value = Date.now(), H.value = !1;
				} catch (e) {
					let t = u(e, I, N?.locale);
					i.error(t), F.value.length > 0 ? H.value = !0 : R.value = t;
				} finally {
					L.value = !1;
				}
			} else {
				let e = new t().message;
				i.error(e), F.value.length === 0 && (R.value = e, L.value = !1);
			}
		}
		ce(B, (e) => {
			e && Z();
		});
		function ke(e) {
			return e ? new Date(e).toLocaleString() : "Never";
		}
		function Ae(e) {
			switch (e) {
				case "online": return "Online";
				case "offline": return "Offline";
				case "connecting": return "Connecting";
				default: return e;
			}
		}
		function je(e) {
			switch (e) {
				case "online": return "success";
				case "offline": return "error";
				case "connecting": return "warning";
				default: return "neutral";
			}
		}
		function Q(e) {
			return e.status === "online" && !e.relayActive;
		}
		function Me(e) {
			if (!e.url) return;
			let t = p(e.url);
			t && window.open(t, "_blank", "noopener,noreferrer");
		}
		function Ne(e) {
			e.relayActive && (o.setCurrent(e.id, e.name, e.url), E.push(P));
		}
		function Pe(e) {
			$.value = e;
		}
		let $ = O(null);
		async function Fe() {
			let e = $.value;
			if ($.value = null, e) {
				z.value = e.id;
				try {
					await r.delete(`/api/v1/me/servers/${e.id}`), F.value = F.value.filter((t) => t.id !== e.id), i.success(`“${e.name}” removed.`);
				} catch (t) {
					i.error(u(t, `Couldn’t remove “${e.name}”.`, N?.locale));
				} finally {
					z.value = null;
				}
			}
		}
		return ae(Z), (e, t) => (D(), S("section", pe, [
			C("header", me, [t[5] ||= C("div", null, [C("h1", {
				id: "my-servers-heading",
				class: "my-servers__title"
			}, "My servers"), C("p", { class: "my-servers__subtitle" }, "Manage your connected media servers.")], -1), T(h, {
				variant: "solid",
				size: "sm",
				"left-icon": "plus",
				onClick: Y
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
			L.value ? (D(), S("div", he, [T(te, {
				variant: "text",
				lines: 6
			})])) : R.value ? (D(), b(g, {
				key: 1,
				icon: "alert",
				title: I,
				description: R.value && R.value !== I ? R.value : void 0
			}, {
				actions: j(() => [T(h, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: Z
				}, {
					default: j(() => [...t[7] ||= [w("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : F.value.length === 0 ? (D(), b(g, {
				key: 2,
				icon: "tv",
				title: "No servers connected yet",
				description: "Connect a media server to start streaming."
			}, {
				actions: j(() => [T(h, {
					variant: "solid",
					size: "sm",
					"left-icon": "plus",
					onClick: Y
				}, {
					default: j(() => [...t[8] ||= [w("Add server", -1)]]),
					_: 1
				})]),
				_: 1
			})) : (D(), S("div", ge, [U.value ? (D(), S("p", _e, [w(k(Oe.value) + " ", 1), T(h, {
				variant: "ghost",
				size: "sm",
				"left-icon": "rewind",
				onClick: Z
			}, {
				default: j(() => [...t[9] ||= [w("Retry", -1)]]),
				_: 1
			})])) : x("", !0), C("table", ve, [t[14] ||= C("thead", null, [C("tr", null, [
				C("th", { scope: "col" }, "Server"),
				C("th", { scope: "col" }, "Owner"),
				C("th", { scope: "col" }, "Libraries"),
				C("th", { scope: "col" }, "Last seen"),
				C("th", { scope: "col" }, "Status"),
				C("th", {
					scope: "col",
					class: "my-servers__actions-col"
				}, "Actions")
			])], -1), C("tbody", null, [(D(!0), S(v, null, oe(F.value, (e) => (D(), S("tr", { key: e.id }, [
				C("td", null, [C("div", ye, k(e.name), 1), C("div", be, k(e.url), 1)]),
				C("td", null, k(e.owner), 1),
				C("td", xe, k(e.library_count === void 0 ? "—" : e.library_count), 1),
				C("td", Se, k(ke(e.last_seen)), 1),
				C("td", null, [C("span", {
					class: "my-servers__status",
					"data-testid": `status-${e.id}`
				}, [U.value ? (D(), b(m, {
					key: 0,
					tone: "neutral"
				}, {
					default: j(() => [w(k(De.value), 1)]),
					_: 1
				})) : (D(), S(v, { key: 1 }, [T(m, { tone: je(e.status) }, {
					default: j(() => [w(k(Ae(e.status)), 1)]),
					_: 2
				}, 1032, ["tone"]), Q(e) ? (D(), b(m, {
					key: 0,
					tone: "warning"
				}, {
					default: j(() => [...t[10] ||= [w("Relay connecting", -1)]]),
					_: 1
				})) : x("", !0)], 64))], 8, Ce)]),
				C("td", null, [C("div", we, [
					T(h, {
						variant: "solid",
						size: "sm",
						"left-icon": "play",
						disabled: !e.relayActive,
						title: e.relayActive ? `Browse ${e.name} here` : Q(e) ? `${e.name} is online but its relay tunnel isn’t connected yet — it can’t be browsed here until it reconnects.` : "This server is offline — it must be connected to browse it here",
						"aria-label": `Browse ${e.name}`,
						onClick: (t) => Ne(e)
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
						onClick: (t) => Me(e)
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
						loading: z.value === e.id,
						disabled: z.value === e.id,
						"aria-label": `Remove ${e.name}`,
						onClick: (t) => Pe(e)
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
				modelValue: G.value,
				"onUpdate:modelValue": t[2] ||= (e) => G.value = e,
				title: "Add a server"
			}, {
				footer: j(() => [T(h, {
					variant: "ghost",
					size: "sm",
					disabled: q.value,
					onClick: t[1] ||= (e) => G.value = !1
				}, {
					default: j(() => [...t[17] ||= [w("Cancel", -1)]]),
					_: 1
				}, 8, ["disabled"]), T(h, {
					variant: "solid",
					size: "sm",
					"left-icon": "plus",
					loading: q.value,
					disabled: q.value,
					onClick: X
				}, {
					default: j(() => [...t[18] ||= [w(" Add server ", -1)]]),
					_: 1
				}, 8, ["loading", "disabled"])]),
				default: j(() => [C("form", {
					class: "my-servers__add-form",
					onSubmit: ue(X, ["prevent"])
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
						"onUpdate:modelValue": t[0] ||= (e) => K.value = e,
						class: "my-servers__add-input",
						type: "text",
						autocomplete: "off",
						spellcheck: "false",
						placeholder: "e.g. ABCD-1234",
						disabled: q.value
					}, null, 8, Te), [[se, K.value]]),
					J.value ? (D(), S("p", Ee, k(J.value), 1)) : x("", !0)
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
				onConfirm: Fe
			}, null, 8, ["open", "message"])
		]));
	}
}), [["__scopeId", "data-v-ea9084a2"]]);
export { L as default };

//# sourceMappingURL=MyServersPage-CUWwwV7d.js.map