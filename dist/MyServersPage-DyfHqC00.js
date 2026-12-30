import { Fragment as e, computed as t, createBlock as n, createCommentVNode as r, createElementBlock as i, createElementVNode as a, createTextVNode as o, createVNode as s, defineComponent as c, inject as l, onMounted as u, openBlock as d, ref as f, renderList as ee, toDisplayString as p, unref as m, vModelText as te, watch as ne, withCtx as h, withDirectives as re, withModifiers as ie } from "vue";
import { useRouter as ae } from "vue-router";
import { P as oe, R as g, a as _, i as v, o as y } from "./client-FzZfKW8a.js";
import { t as b } from "./messages-BNyPDcPg.js";
import { t as se } from "./useToastStore-C-q9iRWV.js";
import { t as ce } from "./useAuthStore-BHc_VzOu.js";
import { r as le } from "./useServerStore-XMDpISqo.js";
import { r as x } from "./wireErrors-rXOJl_vj.js";
import { t as ue } from "./useOnline-BNl9otos.js";
import { t as de } from "./normalize-C0eYP52c.js";
import { t as et } from "./safeHref-DBJvnC9v.js";
import { t as S } from "./Badge-D8IkWnLr.js";
import { t as C } from "./Button-CuF_qgrT.js";
import { t as tt } from "./Modal-uhb8HzCs.js";
import { t as nt } from "./Skeleton-C0xAhLqP.js";
import { t as w } from "./EmptyState-CWbF6ybR.js";
import { t as rt } from "./ConfirmDialog-BFpshhFW.js";
import { t as it } from "./PageHint-CLtsCGKE.js";
import { t as T } from "./hubHelpLinks-D0zq6Fpj.js";
import { n as E } from "./Icon-CkPyiVbe.js";
// src/api/claimServer.ts
var D = class extends Error {
	constructor(e, t, n = null) {
		super(t), g(this, "kind", void 0), g(this, "code", void 0), this.kind = e, this.code = n, this.name = "ClaimError";
	}
}, O = {
	"claim.code_not_found": "not_found",
	"claim.code_expired": "expired",
	"claim.code_already_claimed": "already_claimed",
	"auth.unauthenticated": "unauthorized"
}, k = {
	401: "unauthorized",
	404: "not_found",
	409: "already_claimed",
	410: "expired"
}, A = {
	empty: "Enter the claim code shown on your server.",
	network: b.errors.network,
	unauthorized: "Your session expired — please sign in again.",
	not_found: "That claim code was not found. Double-check it and try again.",
	expired: "That claim code has expired. Generate a new one on your server.",
	already_claimed: "That server has already been claimed.",
	invalid: "Could not add the server. Check the claim code and try again."
};
async function at(e, t, n) {
	let r = t.trim();
	if (r === "") throw new D("empty", "Enter the claim code shown on your server.");
	let i = y(), a = i.getAccessToken(), o = `${e}/api/v1/server-claims/claim`, s;
	try {
		s = await fetch(o, {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
				"Accept-Phlix-Protocol": "v1",
				...a ? { Authorization: `Bearer ${a}` } : {}
			},
			credentials: _(i, o),
			body: JSON.stringify({ claim_code: r }),
			signal: n
		});
	} catch {
		throw new D("network", A.network);
	}
	if (s.ok) {
		let e = await s.json().catch(() => ({}));
		return { serverId: typeof e.server_id == "string" ? e.server_id : "" };
	}
	let c = await s.json().catch(() => ({})), l = typeof c.message == "string" ? c.message : typeof c.error == "string" ? c.error : "", u = typeof c.code == "string" && c.code !== "" ? c.code : null, d = (u !== null && Object.prototype.hasOwnProperty.call(O, u) ? O[u] : void 0) ?? k[s.status] ?? "invalid", f = A[d];
	throw new D(d, d === "invalid" && l || f, u);
}
// src/pages/MyServersPage.vue?vue&type=script&setup=true&lang.ts
var ot = {
	class: "my-servers",
	"aria-labelledby": "my-servers-heading"
}, st = { class: "my-servers__head" }, j = {
	key: 0,
	class: "my-servers__skel"
}, M = {
	key: 3,
	class: "my-servers__table-wrap"
}, N = {
	key: 0,
	class: "my-servers__stale",
	role: "status",
	"data-testid": "servers-stale-note"
}, P = {
	class: "my-servers__table",
	"aria-label": "Connected servers"
}, ct = { class: "my-servers__name" }, lt = { class: "my-servers__url" }, ut = { class: "my-servers__num" }, dt = { class: "my-servers__date" }, en = ["data-testid"], tn = { class: "my-servers__actions" }, nn = ["disabled"], F = {
	key: 0,
	class: "my-servers__add-error",
	role: "alert"
}, I = "Couldn’t load servers", L = /*#__PURE__*/ E(/* @__PURE__ */ c({
	__name: "MyServersPage",
	props: { client: {} },
	setup(c) {
		let g = c.client ?? v, _ = se(), y = ce(), b = le(), E = ae(), O = l("phlixConfig", void 0), k = O?.routerBase || "/app", A = f([]), L = f(!0), R = f(null), z = f(null), B = ue(), V = f(null), H = f(!1), U = t(() => !B.value || H.value);
		function W(e) {
			return new Date(e).toLocaleTimeString([], {
				hour: "2-digit",
				minute: "2-digit"
			});
		}
		let rn = t(() => B.value && V.value !== null ? `since ${W(V.value)}` : "unavailable"), an = t(() => {
			let e = V.value === null ? "" : ` since ${W(V.value)}`;
			return B.value ? `Couldn’t refresh — showing last known status${e}.` : `You appear to be offline — showing last known status${e}.`;
		}), G = f(!1), K = f(""), q = f(!1), J = f(null);
		function Y() {
			K.value = "", J.value = null, G.value = !0;
		}
		async function X() {
			q.value = !0, J.value = null;
			try {
				await at("", K.value), G.value = !1, _.success("Server added."), await Z();
			} catch (e) {
				J.value = e instanceof D ? e.message : x(e, "Couldn’t add the server.", O?.locale);
			} finally {
				q.value = !1;
			}
		}
		async function Z() {
			if (B.value) {
				L.value = !0, R.value = null;
				try {
					let e = await g.get("/api/v1/me/servers"), t = y.user?.username || y.user?.name || y.user?.email || "—";
					A.value = (e.servers || []).map((e) => ({
						id: e.serverId ?? "",
						name: e.serverName ?? "",
						url: e.hostnameCandidates?.[0] ?? "",
						status: e.status ?? "offline",
						relayActive: e.relayActive === !0,
						owner: t,
						last_seen: de(e.lastSeenAt),
						library_count: typeof e.libraryCount == "number" ? e.libraryCount : void 0
					})), V.value = Date.now(), H.value = !1;
				} catch (e) {
					let t = x(e, I, O?.locale);
					_.error(t), A.value.length > 0 ? H.value = !0 : R.value = t;
				} finally {
					L.value = !1;
				}
			} else {
				let e = new oe().message;
				_.error(e), A.value.length === 0 && (R.value = e, L.value = !1);
			}
		}
		ne(B, (e) => {
			e && Z();
		});
		function on(e) {
			switch (e) {
				case "online": return "Online";
				case "offline": return "Offline";
				case "connecting": return "Connecting";
				default: return e;
			}
		}
		function sn(e) {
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
		function cn(e) {
			if (!e.url) return;
			let t = et(e.url);
			t && window.open(t, "_blank", "noopener,noreferrer");
		}
		let $ = f(null);
		async function ln() {
			let e = $.value;
			if ($.value = null, e) {
				z.value = e.id;
				try {
					await v.delete(`/api/v1/me/servers/${e.id}`), A.value = A.value.filter((t) => t.id !== e.id), _.success(`“${e.name}” removed.`);
				} catch (t) {
					_.error(x(t, `Couldn’t remove “${e.name}”.`, O?.locale));
				} finally {
					z.value = null;
				}
			}
		}
		return u(Z), (t, c) => (d(), i("section", ot, [
			a("header", st, [c[5] ||= a("div", null, [a("h1", {
				id: "my-servers-heading",
				class: "my-servers__title"
			}, "My servers"), a("p", { class: "my-servers__subtitle" }, "Manage your connected media servers.")], -1), s(C, {
				variant: "solid",
				size: "sm",
				"left-icon": "plus",
				onClick: Y
			}, {
				default: h(() => [...c[4] ||= [o("Add server", -1)]]),
				_: 1
			})]),
			s(it, {
				links: m(T)["my-servers"].links,
				details: m(T)["my-servers"].details
			}, {
				default: h(() => [...c[6] ||= [
					o(" The Phlix servers you have claimed to your hub account. ", -1),
					a("strong", null, "Add server", -1),
					o(" claims another; ", -1),
					a("strong", null, "Browse", -1),
					o(" opens a server’s library once its relay is active; ", -1),
					a("strong", null, "Manage", -1),
					o(" opens the server’s own admin page; ", -1),
					a("strong", null, "Remove", -1),
					o(" unlinks it from your account. ", -1)
				]]),
				_: 1
			}, 8, ["links", "details"]),
			L.value ? (d(), i("div", j, [s(nt, {
				variant: "text",
				lines: 6
			})])) : R.value ? (d(), n(w, {
				key: 1,
				icon: "alert",
				title: I,
				description: R.value && R.value !== I ? R.value : void 0,
				role: "alert"
			}, {
				actions: h(() => [s(C, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: Z
				}, {
					default: h(() => [...c[7] ||= [o("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : A.value.length === 0 ? (d(), n(w, {
				key: 2,
				icon: "tv",
				title: "No servers connected yet",
				description: "Connect a media server to start streaming."
			}, {
				actions: h(() => [s(C, {
					variant: "solid",
					size: "sm",
					"left-icon": "plus",
					onClick: Y
				}, {
					default: h(() => [...c[8] ||= [o("Add server", -1)]]),
					_: 1
				})]),
				_: 1
			})) : (d(), i("div", M, [U.value ? (d(), i("p", N, [o(p(an.value) + " ", 1), s(C, {
				variant: "ghost",
				size: "sm",
				"left-icon": "rewind",
				onClick: Z
			}, {
				default: h(() => [...c[9] ||= [o("Retry", -1)]]),
				_: 1
			})])) : r("", !0), a("table", P, [c[14] ||= a("thead", null, [a("tr", null, [
				a("th", { scope: "col" }, "Server"),
				a("th", { scope: "col" }, "Owner"),
				a("th", { scope: "col" }, "Libraries"),
				a("th", { scope: "col" }, "Last seen"),
				a("th", { scope: "col" }, "Status"),
				a("th", {
					scope: "col",
					class: "my-servers__actions-col"
				}, "Actions")
			])], -1), a("tbody", null, [(d(!0), i(e, null, ee(A.value, (t) => {
				var l;
				return d(), i("tr", { key: t.id }, [
					a("td", null, [a("div", ct, p(t.name), 1), a("div", lt, p(t.url), 1)]),
					a("td", null, p(t.owner), 1),
					a("td", ut, p(t.library_count === void 0 ? "—" : t.library_count), 1),
					a("td", dt, p((l = t.last_seen) ? new Date(l).toLocaleString() : "Never"), 1),
					a("td", null, [a("span", {
						class: "my-servers__status",
						"data-testid": `status-${t.id}`
					}, [U.value ? (d(), n(S, {
						key: 0,
						tone: "neutral"
					}, {
						default: h(() => [o(p(rn.value), 1)]),
						_: 1
					})) : (d(), i(e, { key: 1 }, [s(S, { tone: sn(t.status) }, {
						default: h(() => [o(p(on(t.status)), 1)]),
						_: 2
					}, 1032, ["tone"]), Q(t) ? (d(), n(S, {
						key: 0,
						tone: "warning"
					}, {
						default: h(() => [...c[10] ||= [o("Relay connecting", -1)]]),
						_: 1
					})) : r("", !0)], 64))], 8, en)]),
					a("td", null, [a("div", tn, [
						s(C, {
							variant: "solid",
							size: "sm",
							"left-icon": "play",
							disabled: !t.relayActive,
							title: t.relayActive ? `Browse ${t.name} here` : Q(t) ? `${t.name} is online but its relay tunnel isn’t connected yet — it can’t be browsed here until it reconnects.` : "This server is offline — it must be connected to browse it here",
							"aria-label": `Browse ${t.name}`,
							onClick: (e) => function(e) {
								e.relayActive && (b.setCurrent(e.id, e.name, e.url), E.push(k));
							}(t)
						}, {
							default: h(() => [...c[11] ||= [o("Browse", -1)]]),
							_: 1
						}, 8, [
							"disabled",
							"title",
							"aria-label",
							"onClick"
						]),
						s(C, {
							variant: "ghost",
							size: "sm",
							disabled: !t.url,
							title: t.url ? `Open ${t.url}` : "This server has not reported a reachable URL yet",
							"aria-label": `Manage ${t.name}`,
							onClick: (e) => cn(t)
						}, {
							default: h(() => [...c[12] ||= [o("Manage", -1)]]),
							_: 1
						}, 8, [
							"disabled",
							"title",
							"aria-label",
							"onClick"
						]),
						s(C, {
							variant: "danger",
							size: "sm",
							loading: z.value === t.id,
							disabled: z.value === t.id,
							"aria-label": `Remove ${t.name}`,
							onClick: (e) => function(e) {
								$.value = e;
							}(t)
						}, {
							default: h(() => [...c[13] ||= [o("Remove", -1)]]),
							_: 1
						}, 8, [
							"loading",
							"disabled",
							"aria-label",
							"onClick"
						])
					])])
				]);
			}), 128))])])])),
			s(tt, {
				modelValue: G.value,
				"onUpdate:modelValue": c[2] ||= (e) => G.value = e,
				title: "Add a server"
			}, {
				footer: h(() => [s(C, {
					variant: "ghost",
					size: "sm",
					disabled: q.value,
					onClick: c[1] ||= (e) => G.value = !1
				}, {
					default: h(() => [...c[17] ||= [o("Cancel", -1)]]),
					_: 1
				}, 8, ["disabled"]), s(C, {
					variant: "solid",
					size: "sm",
					"left-icon": "plus",
					loading: q.value,
					disabled: q.value,
					onClick: X
				}, {
					default: h(() => [...c[18] ||= [o(" Add server ", -1)]]),
					_: 1
				}, 8, ["loading", "disabled"])]),
				default: h(() => [a("form", {
					class: "my-servers__add-form",
					onSubmit: ie(X, ["prevent"])
				}, [
					c[15] ||= a("p", { class: "my-servers__add-help" }, [
						o(" On your media server, open "),
						a("strong", null, "Settings → Connect to hub"),
						o(" to get a claim code, then paste it here. ")
					], -1),
					c[16] ||= a("label", {
						class: "my-servers__add-label",
						for: "claim-code"
					}, "Claim code", -1),
					re(a("input", {
						id: "claim-code",
						"onUpdate:modelValue": c[0] ||= (e) => K.value = e,
						class: "my-servers__add-input",
						type: "text",
						autocomplete: "off",
						spellcheck: "false",
						placeholder: "e.g. ABCD-1234",
						disabled: q.value
					}, null, 8, nn), [[te, K.value]]),
					J.value ? (d(), i("p", F, p(J.value), 1)) : r("", !0)
				], 32)]),
				_: 1
			}, 8, ["modelValue"]),
			s(rt, {
				open: $.value !== null,
				message: $.value ? `Remove “${$.value.name}”? This cannot be undone.` : "",
				"confirm-label": "Remove",
				danger: "",
				"onUpdate:open": c[3] ||= (e) => {
					e || ($.value = null);
				},
				onConfirm: ln
			}, null, 8, ["open", "message"])
		]));
	}
}), [["__scopeId", "data-v-27ea0314"]]);
export { L as default };

//# sourceMappingURL=MyServersPage-DyfHqC00.js.map