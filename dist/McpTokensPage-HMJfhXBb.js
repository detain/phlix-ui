import { Fragment as e, computed as t, createBlock as n, createCommentVNode as r, createElementBlock as i, createElementVNode as a, createTextVNode as o, createVNode as s, defineComponent as c, inject as l, onMounted as ee, openBlock as u, ref as d, renderList as f, toDisplayString as p, unref as m, vModelCheckbox as te, withCtx as h, withDirectives as ne } from "vue";
import { R as g, i as re } from "./client-Gi6lB8DW.js";
import { t as ie } from "./useToastStore-C-q9iRWV.js";
import { n as ae } from "./useMessages-BOWqzxJk.js";
import { r as _ } from "./wireErrors-DEq1PSP-.js";
import { t as v } from "./Badge-CU4oiu5A.js";
import { t as y } from "./Button-CvISsL1K.js";
import { t as oe } from "./Input-BVLaI22y.js";
import { t as b } from "./Modal-D8eqothL.js";
import { t as x } from "./Skeleton-BYvmo4Wh.js";
import { t as S } from "./EmptyState-C0b6xKuh.js";
import { t as se } from "./PageHint-KVXh9h1w.js";
import { t as C } from "./hubHelpLinks-D0zq6Fpj.js";
import { t as w } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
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
}, at = { class: "mcp-tokens__subtitle" }, ot = { key: 0 }, st = { key: 1 }, ct = {
	key: 0,
	class: "mcp-tokens__skel"
}, lt = {
	key: 3,
	class: "mcp-tokens__list"
}, ut = { class: "mcp-token-card__main" }, O = { class: "mcp-token-card__names" }, k = { class: "mcp-token-card__name" }, A = { class: "mcp-token-card__scopes" }, j = {
	key: 0,
	class: "mcp-token-card__noscope"
}, dt = { class: "mcp-token-card__meta" }, en = { class: "mcp-token-card__actions" }, tn = { class: "mcp-tokens__form" }, nn = { class: "mcp-scopes" }, rn = { class: "mcp-scopes__legend" }, an = { class: "mcp-scopes__hint" }, on = [
	"value",
	"checked",
	"onChange"
], sn = { class: "mcp-scope__text" }, cn = { class: "mcp-scope__label" }, ln = { class: "mcp-scope__code" }, un = {
	key: 0,
	class: "mcp-scope__desc"
}, dn = {
	key: 0,
	class: "mcp-scopes__warn"
}, er = { class: "mcp-reveal" }, tr = {
	class: "mcp-reveal__warn",
	role: "alert"
}, nr = { class: "mcp-reveal__value" }, rr = {
	class: "mcp-reveal__token",
	"data-testid": "mcp-token-plaintext"
}, ir = {
	class: "mcp-reveal__use",
	"data-testid": "mcp-token-reveal-use"
}, ar = {
	key: 0,
	class: "mcp-reveal__chip"
}, or = { key: 1 }, sr = { class: "mcp-reveal__facts" }, cr = { class: "mcp-reveal__ack" }, M = /*#__PURE__*/ w(/* @__PURE__ */ c({
	__name: "McpTokensPage",
	props: { client: {} },
	setup(c) {
		let g = l("phlixConfig", null), w = new et(c.client ?? re), T = ie(), { t: E } = ae(), M = d([]), N = d([...ce]), P = d(!0), F = d(null), I = d(!1), L = d(!1), R = d(""), z = d([]), lr = d(!1), B = d(null), V = d(!1), H = d(!1), ur = {
			header: "Authorization: Bearer",
			endpoint: "POST /mcp",
			prefix: de
		}, dr = t(() => {
			let e = E("mcpTokens.revealUse"), t = [], n = /\{(\w+)\}/g, r = 0, i;
			for (; (i = n.exec(e)) !== null;) {
				i.index > r && t.push({
					kind: "text",
					value: e.slice(r, i.index)
				});
				let n = ur[i[1]];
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
		}), ei = t(() => {
			let e = E("mcpTokens.hintUse"), t = {
				you: E("mcpTokens.hintYou"),
				once: E("mcpTokens.hintOnce"),
				revoke: E("mcpTokens.revoke")
			}, n = [], r = /\{(\w+)\}/g, i = 0, a;
			for (; (a = r.exec(e)) !== null;) {
				a.index > i && n.push({
					kind: "text",
					value: e.slice(i, a.index)
				});
				let r = t[a[1]];
				n.push(r === void 0 ? {
					kind: "text",
					value: a[0]
				} : {
					kind: "chip",
					value: r
				}), i = a.index + a[0].length;
			}
			return i < e.length && n.push({
				kind: "text",
				value: e.slice(i)
			}), n;
		}), U = d(null), W = d(!1), G = t(() => z.value.filter((e) => N.value.includes(e))), K = t(() => G.value.length > 0);
		function q(e) {
			return e === null || e === 0 ? "—" : (/* @__PURE__ */ new Date(e * 1e3)).toLocaleDateString();
		}
		function J(e) {
			return e.name.trim() === "" ? E("mcpTokens.unnamed") : e.name;
		}
		function ti(e) {
			return e.filter((e) => le.some((t) => t === e));
		}
		async function Y(e = !1) {
			e && (P.value = !0), F.value = null;
			try {
				let e = await w.list();
				M.value = e.tokens ?? [], Array.isArray(e.available_scopes) && e.available_scopes.length > 0 && (N.value = e.available_scopes), lr.value ||= (z.value = ti(N.value), !0);
			} catch (e) {
				F.value = _(e, E("mcpTokens.loadFailedToast"), g?.locale), T.error(F.value);
			} finally {
				e && (P.value = !1);
			}
		}
		function ni() {
			R.value = "", I.value = !0;
		}
		function X() {
			I.value = !1, R.value = "";
		}
		async function ri() {
			if (!K.value) T.error(E("mcpTokens.scopeRequiredToast"));
			else if (!L.value) {
				L.value = !0;
				try {
					let e = await w.create({
						name: R.value.trim(),
						scopes: G.value
					});
					I.value = !1, V.value = !1, B.value = e, await Y();
				} catch (e) {
					T.error(_(e, E("mcpTokens.createFailedToast"), g?.locale));
				} finally {
					L.value = !1;
				}
			}
		}
		async function Z() {
			let e = B.value?.token;
			if (e) {
				H.value = !0;
				try {
					await navigator.clipboard.writeText(e), T.success(E("mcpTokens.copied"));
				} catch {
					T.error(E("mcpTokens.copyFailed"));
				} finally {
					H.value = !1;
				}
			}
		}
		function Q() {
			V.value &&= (B.value = null, !1);
		}
		function $() {
			U.value = null;
		}
		async function ii() {
			let e = U.value;
			if (e && !W.value) {
				W.value = !0;
				try {
					await w.revoke(e.id), T.success(E("mcpTokens.revokeSuccess", { name: J(e) })), U.value = null, await Y();
				} catch (e) {
					T.error(_(e, E("mcpTokens.revokeFailed"), g?.locale));
				} finally {
					W.value = !1;
				}
			}
		}
		return ee(() => Y(!0)), (t, c) => (u(), i("section", tt, [
			a("header", nt, [a("div", rt, [a("h1", it, p(m(E)("mcpTokens.title")), 1), a("p", at, p(m(E)("mcpTokens.subtitle")), 1)]), s(y, {
				variant: "solid",
				size: "md",
				"left-icon": "plus",
				onClick: ni
			}, {
				default: h(() => [o(p(m(E)("mcpTokens.newToken")), 1)]),
				_: 1
			})]),
			s(se, {
				links: m(C)["mcp-tokens"].links,
				details: m(C)["mcp-tokens"].details
			}, {
				default: h(() => [(u(!0), i(e, null, f(ei.value, (t, n) => (u(), i(e, { key: n }, [t.kind === "chip" ? (u(), i("strong", ot, p(t.value), 1)) : (u(), i("span", st, p(t.value), 1))], 64))), 128))]),
				_: 1
			}, 8, ["links", "details"]),
			P.value ? (u(), i("div", ct, [s(x, {
				variant: "rect",
				height: "96px"
			}), s(x, {
				variant: "rect",
				height: "96px"
			})])) : F.value ? (u(), n(S, {
				key: 1,
				icon: "alert",
				title: m(E)("mcpTokens.loadErrorTitle"),
				description: F.value,
				role: "alert"
			}, {
				actions: h(() => [s(y, {
					variant: "solid",
					size: "sm",
					"left-icon": "refresh",
					onClick: c[0] ||= (e) => Y(!0)
				}, {
					default: h(() => [o(p(m(E)("common.retry")), 1)]),
					_: 1
				})]),
				_: 1
			}, 8, ["title", "description"])) : M.value.length === 0 ? (u(), n(S, {
				key: 2,
				icon: "key",
				title: m(E)("mcpTokens.emptyTitle"),
				description: m(E)("mcpTokens.emptyDescription")
			}, null, 8, ["title", "description"])) : (u(), i("div", lt, [(u(!0), i(e, null, f(M.value, (t) => {
				var l;
				return u(), i("article", {
					key: t.id,
					class: "mcp-token-card"
				}, [a("div", ut, [
					a("div", O, [a("span", k, p(J(t)), 1), s(v, { tone: t.revoked ? "error" : t.expired ? "warning" : "success" }, {
						default: h(() => {
							var e;
							return [o(p((e = t).revoked ? E("mcpTokens.statusRevoked") : e.expired ? E("mcpTokens.statusExpired") : E("mcpTokens.statusActive")), 1)];
						}),
						_: 2
					}, 1032, ["tone"])]),
					a("div", A, [(u(!0), i(e, null, f(t.scopes, (e) => (u(), n(v, {
						key: e,
						tone: "info",
						mono: ""
					}, {
						default: h(() => [o(p(e), 1)]),
						_: 2
					}, 1024))), 128)), t.scopes.length === 0 ? (u(), i("span", j, p(m(E)("mcpTokens.noScopes")), 1)) : r("", !0)]),
					a("div", dt, [
						a("span", null, p(m(E)("mcpTokens.created", { date: q(t.created_at) })), 1),
						c[3] ||= a("span", { class: "mcp-token-card__divider" }, "·", -1),
						a("span", null, p(m(E)("mcpTokens.expires", { date: q(t.expires_at) })), 1),
						c[4] ||= a("span", { class: "mcp-token-card__divider" }, "·", -1),
						a("span", null, p((l = t.last_used_at) === null || l === 0 ? E("mcpTokens.neverUsed") : E("sessions.lastUsed", { date: (/* @__PURE__ */ new Date(l * 1e3)).toLocaleDateString() })), 1)
					])
				]), a("div", en, [t.revoked ? r("", !0) : (u(), n(y, {
					key: 0,
					variant: "ghost",
					size: "sm",
					onClick: (e) => function(e) {
						U.value = e;
					}(t)
				}, {
					default: h(() => [o(p(m(E)("mcpTokens.revoke")), 1)]),
					_: 1
				}, 8, ["onClick"]))])]);
			}), 128))])),
			s(b, {
				"model-value": I.value,
				title: m(E)("mcpTokens.newTitle"),
				"onUpdate:modelValue": X
			}, {
				footer: h(() => [s(y, {
					variant: "ghost",
					size: "sm",
					onClick: X
				}, {
					default: h(() => [o(p(m(E)("confirm.cancel")), 1)]),
					_: 1
				}), s(y, {
					variant: "solid",
					size: "sm",
					class: "mcp-tokens__create",
					disabled: !K.value,
					loading: L.value,
					onClick: ri
				}, {
					default: h(() => [o(p(m(E)("mcpTokens.createButton")), 1)]),
					_: 1
				}, 8, ["disabled", "loading"])]),
				default: h(() => [a("div", tn, [s(oe, {
					modelValue: R.value,
					"onUpdate:modelValue": c[1] ||= (e) => R.value = e,
					label: m(E)("mcpTokens.nameLabel"),
					placeholder: m(E)("mcpTokens.namePlaceholder")
				}, null, 8, [
					"modelValue",
					"label",
					"placeholder"
				]), a("fieldset", nn, [
					a("legend", rn, p(m(E)("mcpTokens.scopesLegend")), 1),
					a("p", an, p(m(E)("mcpTokens.scopesHint")), 1),
					(u(!0), i(e, null, f(N.value, (e) => (u(), i("label", {
						key: e,
						class: "mcp-scope"
					}, [a("input", {
						class: "mcp-scope__box",
						type: "checkbox",
						value: e,
						checked: function(e) {
							return z.value.includes(e);
						}(e),
						onChange: (t) => function(e) {
							z.value.indexOf(e) === -1 ? z.value = [...z.value, e] : z.value = z.value.filter((t) => t !== e);
						}(e)
					}, null, 40, on), a("span", sn, [
						a("span", cn, p(m(ue)(e)), 1),
						a("span", ln, p(e), 1),
						m(D)(e) ? (u(), i("span", un, p(m(D)(e)), 1)) : r("", !0)
					])]))), 128)),
					K.value ? r("", !0) : (u(), i("p", dn, p(m(E)("mcpTokens.scopesWarn")), 1))
				])])]),
				_: 1
			}, 8, ["model-value", "title"]),
			s(b, {
				"model-value": B.value !== null,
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
					disabled: !V.value,
					onClick: Q
				}, {
					default: h(() => [o(p(m(E)("mcpTokens.done")), 1)]),
					_: 1
				}, 8, ["disabled"])]),
				default: h(() => [a("div", er, [
					a("p", tr, p(m(E)("mcpTokens.revealWarn")), 1),
					a("div", nr, [a("code", rr, p(B.value?.token), 1), s(y, {
						variant: "solid",
						size: "sm",
						"left-icon": "bookmark",
						loading: H.value,
						class: "mcp-reveal__copy",
						onClick: Z
					}, {
						default: h(() => [o(p(m(E)("mcpTokens.copy")), 1)]),
						_: 1
					}, 8, ["loading"])]),
					a("p", ir, [(u(!0), i(e, null, f(dr.value, (t, n) => (u(), i(e, { key: n }, [t.kind === "chip" ? (u(), i("code", ar, p(t.value), 1)) : (u(), i("span", or, p(t.value), 1))], 64))), 128))]),
					a("ul", sr, [a("li", null, p(m(E)("mcpTokens.scopesOf", { list: B.value?.scopes.join(", ") || m(E)("mcpTokens.scopesNone") })), 1), a("li", null, p(m(E)("mcpTokens.expires", { date: q(B.value?.expires_at ?? null) })), 1)]),
					a("label", cr, [ne(a("input", {
						"onUpdate:modelValue": c[2] ||= (e) => V.value = e,
						class: "mcp-reveal__ack-box",
						type: "checkbox",
						"data-testid": "mcp-token-ack"
					}, null, 512), [[te, V.value]]), a("span", null, p(m(E)("mcpTokens.ackSaved")), 1)])
				])]),
				_: 1
			}, 8, ["model-value", "title"]),
			s(b, {
				"model-value": U.value !== null,
				title: U.value ? m(E)("mcpTokens.revokeConfirmTitle") : "",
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
					loading: W.value,
					onClick: ii
				}, {
					default: h(() => [o(p(m(E)("mcpTokens.revokeToken")), 1)]),
					_: 1
				}, 8, ["loading"])]),
				default: h(() => [a("p", null, p(m(E)("mcpTokens.revokeConfirmBody", { name: U.value ? J(U.value) : "" })), 1)]),
				_: 1
			}, 8, ["model-value", "title"])
		]));
	}
}), [["__scopeId", "data-v-752aae3c"]]);
export { M as default };

//# sourceMappingURL=McpTokensPage-HMJfhXBb.js.map