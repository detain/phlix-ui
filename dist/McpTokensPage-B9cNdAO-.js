import { Fragment as e, computed as t, createBlock as n, createCommentVNode as r, createElementBlock as i, createElementVNode as a, createTextVNode as o, createVNode as s, defineComponent as c, inject as l, onMounted as ee, openBlock as u, ref as d, renderList as f, toDisplayString as p, unref as m, vModelCheckbox as te, withCtx as h, withDirectives as ne } from "vue";
import { L as g, i as re } from "./client-29N8GYin.js";
import { t as ie } from "./useToastStore-C-q9iRWV.js";
import { n as ae } from "./useMessages-BKlx9AVz.js";
import { r as _ } from "./wireErrors-CuTNNGNM.js";
import { t as v } from "./Badge-CJI7UOFW.js";
import { t as y } from "./Button-CVU3keNo.js";
import { t as oe } from "./Input-C37tDHGS.js";
import { t as b } from "./Modal-Blxt00KZ.js";
import { t as x } from "./Skeleton-DYrd5-QR.js";
import { t as S } from "./EmptyState-CfjhD5Pn.js";
import { t as se } from "./PageHint-B1P_DlT5.js";
import { t as C } from "./hubHelpLinks-D0zq6Fpj.js";
import { f as w } from "./messages-CB1FMGCV.js";
// src/api/mcp-tokens.ts
var ce = [
	"mcp:servers:read",
	"mcp:library:read",
	"mcp:playback:read",
	"mcp:playback:control"
], le = [
	"mcp:servers:read",
	"mcp:library:read",
	"mcp:playback:read"
], T = {
	"mcp:servers:read": "List my servers",
	"mcp:library:read": "Read library and media metadata",
	"mcp:playback:read": "Read playback information",
	"mcp:playback:control": "Control playback already in progress (write)"
}, E = {
	"mcp:servers:read": "Enumerate the media servers this account owns.",
	"mcp:library:read": "Browse libraries and read media metadata over the relay.",
	"mcp:playback:read": "Read stream decisions for an owned media item.",
	"mcp:playback:control": "Pause, resume, stop or seek a cast session already running on an owned server. The only scope here that can change anything — it cannot start playback, but it can stop somebody else’s."
};
function ue(e) {
	return T[e] ?? e;
}
function D(e) {
	return E[e] ?? "";
}
var de = "phlix-mcp-", et = class {
	constructor(e) {
		g(this, "client", void 0), this.client = e;
	}
	list() {
		return this.client.get("/api/v1/me/mcp-tokens");
	}
	create(e) {
		return this.client.post("/api/v1/me/mcp-tokens", e);
	}
	revoke(e) {
		return this.client.delete(`/api/v1/me/mcp-tokens/${encodeURIComponent(e)}`);
	}
}, tt = {
	class: "mcp-tokens",
	"aria-labelledby": "mcp-tokens-heading"
}, nt = { class: "mcp-tokens__head" }, rt = { class: "mcp-tokens__head-text" }, it = {
	id: "mcp-tokens-heading",
	class: "mcp-tokens__title"
}, at = { class: "mcp-tokens__subtitle" }, ot = {
	key: 0,
	class: "mcp-tokens__skel"
}, st = {
	key: 3,
	class: "mcp-tokens__list"
}, ct = { class: "mcp-token-card__main" }, lt = { class: "mcp-token-card__names" }, ut = { class: "mcp-token-card__name" }, O = { class: "mcp-token-card__scopes" }, k = {
	key: 0,
	class: "mcp-token-card__noscope"
}, A = { class: "mcp-token-card__meta" }, j = { class: "mcp-token-card__actions" }, dt = { class: "mcp-tokens__form" }, en = { class: "mcp-scopes" }, tn = { class: "mcp-scopes__legend" }, nn = { class: "mcp-scopes__hint" }, rn = [
	"value",
	"checked",
	"onChange"
], an = { class: "mcp-scope__text" }, on = { class: "mcp-scope__label" }, sn = { class: "mcp-scope__code" }, cn = {
	key: 0,
	class: "mcp-scope__desc"
}, ln = {
	key: 0,
	class: "mcp-scopes__warn"
}, un = { class: "mcp-reveal" }, dn = {
	class: "mcp-reveal__warn",
	role: "alert"
}, er = { class: "mcp-reveal__value" }, tr = {
	class: "mcp-reveal__token",
	"data-testid": "mcp-token-plaintext"
}, M = {
	class: "mcp-reveal__use",
	"data-testid": "mcp-token-reveal-use"
}, nr = {
	key: 0,
	class: "mcp-reveal__chip"
}, rr = { key: 1 }, ir = { class: "mcp-reveal__facts" }, ar = { class: "mcp-reveal__ack" }, N = /*#__PURE__*/ w(/* @__PURE__ */ c({
	__name: "McpTokensPage",
	props: { client: {} },
	setup(c) {
		let g = l("phlixConfig", null), w = new et(c.client ?? re), T = ie(), { t: E } = ae(), N = d([]), P = d([...ce]), F = d(!0), I = d(null), L = d(!1), R = d(!1), z = d(""), B = d([]), or = d(!1), V = d(null), H = d(!1), U = d(!1), sr = {
			header: "Authorization: Bearer",
			endpoint: "POST /mcp",
			prefix: de
		}, cr = t(() => {
			let e = E("mcpTokens.revealUse"), t = [], n = /\{(\w+)\}/g, r = 0, i;
			for (; (i = n.exec(e)) !== null;) {
				i.index > r && t.push({
					kind: "text",
					value: e.slice(r, i.index)
				});
				let n = sr[i[1]];
				t.push(n === void 0 ? {
					kind: "text",
					value: i[0]
				} : {
					kind: "chip",
					value: n
				}), r = i.index + i[0].length;
			}
			return r < e.length && t.push({
				kind: "text",
				value: e.slice(r)
			}), t;
		}), W = d(null), G = d(!1), K = t(() => B.value.filter((e) => P.value.includes(e))), q = t(() => K.value.length > 0);
		function J(e) {
			return e === null || e === 0 ? "—" : (/* @__PURE__ */ new Date(e * 1e3)).toLocaleDateString();
		}
		function Y(e) {
			return e.name.trim() === "" ? E("mcpTokens.unnamed") : e.name;
		}
		function lr(e) {
			return e.filter((e) => le.some((t) => t === e));
		}
		async function X(e = !1) {
			e && (F.value = !0), I.value = null;
			try {
				let e = await w.list();
				N.value = e.tokens ?? [], Array.isArray(e.available_scopes) && e.available_scopes.length > 0 && (P.value = e.available_scopes), or.value ||= (B.value = lr(P.value), !0);
			} catch (e) {
				I.value = _(e, E("mcpTokens.loadFailedToast"), g?.locale), T.error(I.value);
			} finally {
				e && (F.value = !1);
			}
		}
		function ur() {
			z.value = "", L.value = !0;
		}
		function Z() {
			L.value = !1, z.value = "";
		}
		async function dr() {
			if (!q.value) T.error(E("mcpTokens.scopeRequiredToast"));
			else if (!R.value) {
				R.value = !0;
				try {
					let e = await w.create({
						name: z.value.trim(),
						scopes: K.value
					});
					L.value = !1, H.value = !1, V.value = e, await X();
				} catch (e) {
					T.error(_(e, E("mcpTokens.createFailedToast"), g?.locale));
				} finally {
					R.value = !1;
				}
			}
		}
		async function ei() {
			let e = V.value?.token;
			if (e) {
				U.value = !0;
				try {
					await navigator.clipboard.writeText(e), T.success(E("mcpTokens.copied"));
				} catch {
					T.error(E("mcpTokens.copyFailed"));
				} finally {
					U.value = !1;
				}
			}
		}
		function Q() {
			H.value &&= (V.value = null, !1);
		}
		function $() {
			W.value = null;
		}
		async function ti() {
			let e = W.value;
			if (e && !G.value) {
				G.value = !0;
				try {
					await w.revoke(e.id), T.success(E("mcpTokens.revokeSuccess", { name: Y(e) })), W.value = null, await X();
				} catch (e) {
					T.error(_(e, E("mcpTokens.revokeFailed"), g?.locale));
				} finally {
					G.value = !1;
				}
			}
		}
		return ee(() => X(!0)), (t, c) => (u(), i("section", tt, [
			a("header", nt, [a("div", rt, [a("h1", it, p(m(E)("mcpTokens.title")), 1), a("p", at, p(m(E)("mcpTokens.subtitle")), 1)]), s(y, {
				variant: "solid",
				size: "md",
				"left-icon": "plus",
				onClick: ur
			}, {
				default: h(() => [o(p(m(E)("mcpTokens.newToken")), 1)]),
				_: 1
			})]),
			s(se, {
				links: m(C)["mcp-tokens"].links,
				details: m(C)["mcp-tokens"].details
			}, {
				default: h(() => [...c[3] ||= [
					o(" An MCP token lets an assistant reach the servers ", -1),
					a("strong", null, "you", -1),
					o(" own, and nothing else. The token is shown ", -1),
					a("strong", null, "once", -1),
					o(" when you create it and is never recoverable afterwards. ", -1),
					a("strong", null, "Revoke", -1),
					o(" kills it immediately. ", -1)
				]]),
				_: 1
			}, 8, ["links", "details"]),
			F.value ? (u(), i("div", ot, [s(x, {
				variant: "rect",
				height: "96px"
			}), s(x, {
				variant: "rect",
				height: "96px"
			})])) : I.value ? (u(), n(S, {
				key: 1,
				icon: "alert",
				title: m(E)("mcpTokens.loadErrorTitle"),
				description: I.value,
				role: "alert"
			}, {
				actions: h(() => [s(y, {
					variant: "solid",
					size: "sm",
					"left-icon": "refresh",
					onClick: c[0] ||= (e) => X(!0)
				}, {
					default: h(() => [o(p(m(E)("common.retry")), 1)]),
					_: 1
				})]),
				_: 1
			}, 8, ["title", "description"])) : N.value.length === 0 ? (u(), n(S, {
				key: 2,
				icon: "key",
				title: m(E)("mcpTokens.emptyTitle"),
				description: m(E)("mcpTokens.emptyDescription")
			}, null, 8, ["title", "description"])) : (u(), i("div", st, [(u(!0), i(e, null, f(N.value, (t) => {
				var l;
				return u(), i("article", {
					key: t.id,
					class: "mcp-token-card"
				}, [a("div", ct, [
					a("div", lt, [a("span", ut, p(Y(t)), 1), s(v, { tone: t.revoked ? "error" : t.expired ? "warning" : "success" }, {
						default: h(() => {
							var e;
							return [o(p((e = t).revoked ? E("mcpTokens.statusRevoked") : e.expired ? E("mcpTokens.statusExpired") : E("mcpTokens.statusActive")), 1)];
						}),
						_: 2
					}, 1032, ["tone"])]),
					a("div", O, [(u(!0), i(e, null, f(t.scopes, (e) => (u(), n(v, {
						key: e,
						tone: "info",
						mono: ""
					}, {
						default: h(() => [o(p(e), 1)]),
						_: 2
					}, 1024))), 128)), t.scopes.length === 0 ? (u(), i("span", k, p(m(E)("mcpTokens.noScopes")), 1)) : r("", !0)]),
					a("div", A, [
						a("span", null, p(m(E)("mcpTokens.created", { date: J(t.created_at) })), 1),
						c[4] ||= a("span", { class: "mcp-token-card__divider" }, "·", -1),
						a("span", null, p(m(E)("mcpTokens.expires", { date: J(t.expires_at) })), 1),
						c[5] ||= a("span", { class: "mcp-token-card__divider" }, "·", -1),
						a("span", null, p((l = t.last_used_at) === null || l === 0 ? E("mcpTokens.neverUsed") : E("sessions.lastUsed", { date: (/* @__PURE__ */ new Date(l * 1e3)).toLocaleDateString() })), 1)
					])
				]), a("div", j, [t.revoked ? r("", !0) : (u(), n(y, {
					key: 0,
					variant: "ghost",
					size: "sm",
					onClick: (e) => function(e) {
						W.value = e;
					}(t)
				}, {
					default: h(() => [o(p(m(E)("mcpTokens.revoke")), 1)]),
					_: 1
				}, 8, ["onClick"]))])]);
			}), 128))])),
			s(b, {
				"model-value": L.value,
				title: m(E)("mcpTokens.newTitle"),
				"onUpdate:modelValue": Z
			}, {
				footer: h(() => [s(y, {
					variant: "ghost",
					size: "sm",
					onClick: Z
				}, {
					default: h(() => [o(p(m(E)("confirm.cancel")), 1)]),
					_: 1
				}), s(y, {
					variant: "solid",
					size: "sm",
					class: "mcp-tokens__create",
					disabled: !q.value,
					loading: R.value,
					onClick: dr
				}, {
					default: h(() => [o(p(m(E)("mcpTokens.createButton")), 1)]),
					_: 1
				}, 8, ["disabled", "loading"])]),
				default: h(() => [a("div", dt, [s(oe, {
					modelValue: z.value,
					"onUpdate:modelValue": c[1] ||= (e) => z.value = e,
					label: m(E)("mcpTokens.nameLabel"),
					placeholder: m(E)("mcpTokens.namePlaceholder")
				}, null, 8, [
					"modelValue",
					"label",
					"placeholder"
				]), a("fieldset", en, [
					a("legend", tn, p(m(E)("mcpTokens.scopesLegend")), 1),
					a("p", nn, p(m(E)("mcpTokens.scopesHint")), 1),
					(u(!0), i(e, null, f(P.value, (e) => (u(), i("label", {
						key: e,
						class: "mcp-scope"
					}, [a("input", {
						class: "mcp-scope__box",
						type: "checkbox",
						value: e,
						checked: function(e) {
							return B.value.includes(e);
						}(e),
						onChange: (t) => function(e) {
							B.value.indexOf(e) === -1 ? B.value = [...B.value, e] : B.value = B.value.filter((t) => t !== e);
						}(e)
					}, null, 40, rn), a("span", an, [
						a("span", on, p(m(ue)(e)), 1),
						a("span", sn, p(e), 1),
						m(D)(e) ? (u(), i("span", cn, p(m(D)(e)), 1)) : r("", !0)
					])]))), 128)),
					q.value ? r("", !0) : (u(), i("p", ln, p(m(E)("mcpTokens.scopesWarn")), 1))
				])])]),
				_: 1
			}, 8, ["model-value", "title"]),
			s(b, {
				"model-value": V.value !== null,
				title: m(E)("mcpTokens.revealTitle"),
				dismissible: !1,
				"hide-close": "",
				size: "lg",
				"onUpdate:modelValue": Q
			}, {
				footer: h(() => [s(y, {
					variant: "solid",
					size: "sm",
					class: "mcp-reveal__done",
					disabled: !H.value,
					onClick: Q
				}, {
					default: h(() => [o(p(m(E)("mcpTokens.done")), 1)]),
					_: 1
				}, 8, ["disabled"])]),
				default: h(() => [a("div", un, [
					a("p", dn, p(m(E)("mcpTokens.revealWarn")), 1),
					a("div", er, [a("code", tr, p(V.value?.token), 1), s(y, {
						variant: "solid",
						size: "sm",
						"left-icon": "bookmark",
						loading: U.value,
						class: "mcp-reveal__copy",
						onClick: ei
					}, {
						default: h(() => [o(p(m(E)("mcpTokens.copy")), 1)]),
						_: 1
					}, 8, ["loading"])]),
					a("p", M, [(u(!0), i(e, null, f(cr.value, (t, n) => (u(), i(e, { key: n }, [t.kind === "chip" ? (u(), i("code", nr, p(t.value), 1)) : (u(), i("span", rr, p(t.value), 1))], 64))), 128))]),
					a("ul", ir, [a("li", null, p(m(E)("mcpTokens.scopesOf", { list: V.value?.scopes.join(", ") || m(E)("mcpTokens.scopesNone") })), 1), a("li", null, p(m(E)("mcpTokens.expires", { date: J(V.value?.expires_at ?? null) })), 1)]),
					a("label", ar, [ne(a("input", {
						"onUpdate:modelValue": c[2] ||= (e) => H.value = e,
						class: "mcp-reveal__ack-box",
						type: "checkbox",
						"data-testid": "mcp-token-ack"
					}, null, 512), [[te, H.value]]), a("span", null, p(m(E)("mcpTokens.ackSaved")), 1)])
				])]),
				_: 1
			}, 8, ["model-value", "title"]),
			s(b, {
				"model-value": W.value !== null,
				title: W.value ? m(E)("mcpTokens.revokeConfirmTitle") : "",
				"onUpdate:modelValue": $
			}, {
				footer: h(() => [s(y, {
					variant: "ghost",
					size: "sm",
					onClick: $
				}, {
					default: h(() => [o(p(m(E)("confirm.cancel")), 1)]),
					_: 1
				}), s(y, {
					variant: "danger",
					size: "sm",
					class: "mcp-tokens__revoke-confirm",
					loading: G.value,
					onClick: ti
				}, {
					default: h(() => [o(p(m(E)("mcpTokens.revokeToken")), 1)]),
					_: 1
				}, 8, ["loading"])]),
				default: h(() => [a("p", null, p(m(E)("mcpTokens.revokeConfirmBody", { name: W.value ? Y(W.value) : "" })), 1)]),
				_: 1
			}, 8, ["model-value", "title"])
		]));
	}
}), [["__scopeId", "data-v-395573ae"]]);
export { N as default };

//# sourceMappingURL=McpTokensPage-B9cNdAO-.js.map