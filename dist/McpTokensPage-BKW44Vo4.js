import { L as e, i as t } from "./client-WlRfSKmL.js";
import { t as ee } from "./useToastStore-C4gUSEOn.js";
import { n as te } from "./useMessages-BB_tWzWy.js";
import { r as n } from "./wireErrors-IWJvig7q.js";
import { t as r } from "./Badge-Ig175Oq8.js";
import { t as i } from "./Button-BL2R8l_1.js";
import { t as ne } from "./Input-Bj4Dresw.js";
import { t as a } from "./Modal-riQDi8kI.js";
import { t as o } from "./Skeleton-DZ88oZf2.js";
import { t as s } from "./EmptyState-Bb6NljWZ.js";
import { t as re } from "./PageHint-C5JRxIfZ.js";
import { t as c } from "./hubHelpLinks-BNMhK6oW.js";
import { f as l } from "./messages-DJWXoUr6.js";
import { Fragment as u, computed as d, createBlock as f, createCommentVNode as p, createElementBlock as m, createElementVNode as h, createTextVNode as g, createVNode as _, defineComponent as v, inject as ie, onMounted as ae, openBlock as y, ref as b, renderList as x, toDisplayString as S, unref as C, vModelCheckbox as oe, withCtx as w, withDirectives as se } from "vue";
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
var de = "phlix-mcp-", fe = class {
	constructor(t) {
		e(this, "client", void 0), this.client = t;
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
}, pe = {
	class: "mcp-tokens",
	"aria-labelledby": "mcp-tokens-heading"
}, me = { class: "mcp-tokens__head" }, he = { class: "mcp-tokens__head-text" }, ge = { class: "mcp-tokens__subtitle" }, _e = {
	key: 0,
	class: "mcp-tokens__skel"
}, ve = {
	key: 3,
	class: "mcp-tokens__list"
}, ye = { class: "mcp-token-card__main" }, be = { class: "mcp-token-card__names" }, xe = { class: "mcp-token-card__name" }, Se = { class: "mcp-token-card__scopes" }, O = {
	key: 0,
	class: "mcp-token-card__noscope"
}, k = { class: "mcp-token-card__meta" }, A = { class: "mcp-token-card__actions" }, j = { class: "mcp-tokens__form" }, Ce = { class: "mcp-scopes" }, we = { class: "mcp-scopes__legend" }, Te = { class: "mcp-scopes__hint" }, Ee = [
	"value",
	"checked",
	"onChange"
], De = { class: "mcp-scope__text" }, Oe = { class: "mcp-scope__label" }, ke = { class: "mcp-scope__code" }, Ae = {
	key: 0,
	class: "mcp-scope__desc"
}, je = {
	key: 0,
	class: "mcp-scopes__warn"
}, Me = { class: "mcp-reveal" }, Ne = {
	class: "mcp-reveal__warn",
	role: "alert"
}, Pe = { class: "mcp-reveal__value" }, Fe = {
	class: "mcp-reveal__token",
	"data-testid": "mcp-token-plaintext"
}, Ie = { class: "mcp-reveal__use" }, Le = { class: "mcp-reveal__facts" }, Re = { class: "mcp-reveal__ack" }, M = /*#__PURE__*/ l(/* @__PURE__ */ v({
	__name: "McpTokensPage",
	props: { client: {} },
	setup(e) {
		let l = ie("phlixConfig", null), v = new fe(e.client ?? t), T = ee(), { t: E } = te(), M = b([]), N = b([...ce]), P = b(!0), F = b(null), I = b(!1), L = b(!1), R = b(""), z = b([]), ze = b(!1), B = b(null), V = b(!1), H = b(!1), U = b(null), W = b(!1), G = d(() => z.value.filter((e) => N.value.includes(e))), K = d(() => G.value.length > 0);
		function q(e) {
			return e === null || e === 0 ? "—" : (/* @__PURE__ */ new Date(e * 1e3)).toLocaleDateString();
		}
		function Be(e) {
			return e === null || e === 0 ? E("mcpTokens.neverUsed") : E("sessions.lastUsed", { date: (/* @__PURE__ */ new Date(e * 1e3)).toLocaleDateString() });
		}
		function Ve(e) {
			return e.revoked ? E("mcpTokens.statusRevoked") : e.expired ? E("mcpTokens.statusExpired") : E("mcpTokens.statusActive");
		}
		function He(e) {
			return e.revoked ? "error" : e.expired ? "warning" : "success";
		}
		function J(e) {
			return e.name.trim() === "" ? E("mcpTokens.unnamed") : e.name;
		}
		function Ue(e) {
			return !e.revoked;
		}
		function We(e) {
			return e.filter((e) => le.some((t) => t === e));
		}
		async function Y(e = !1) {
			e && (P.value = !0), F.value = null;
			try {
				let e = await v.list();
				M.value = e.tokens ?? [], Array.isArray(e.available_scopes) && e.available_scopes.length > 0 && (N.value = e.available_scopes), ze.value ||= (z.value = We(N.value), !0);
			} catch (e) {
				F.value = n(e, E("mcpTokens.loadFailedToast"), l?.locale), T.error(F.value);
			} finally {
				e && (P.value = !1);
			}
		}
		function Ge() {
			R.value = "", I.value = !0;
		}
		function X() {
			I.value = !1, R.value = "";
		}
		function Ke(e) {
			z.value.indexOf(e) === -1 ? z.value = [...z.value, e] : z.value = z.value.filter((t) => t !== e);
		}
		function Z(e) {
			return z.value.includes(e);
		}
		async function qe() {
			if (!K.value) T.error(E("mcpTokens.scopeRequiredToast"));
			else if (!L.value) {
				L.value = !0;
				try {
					let e = await v.create({
						name: R.value.trim(),
						scopes: G.value
					});
					I.value = !1, V.value = !1, B.value = e, await Y();
				} catch (e) {
					T.error(n(e, E("mcpTokens.createFailedToast"), l?.locale));
				} finally {
					L.value = !1;
				}
			}
		}
		async function Je() {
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
		function Ye(e) {
			U.value = e;
		}
		function $() {
			U.value = null;
		}
		async function Xe() {
			let e = U.value;
			if (e && !W.value) {
				W.value = !0;
				try {
					await v.revoke(e.id), T.success(E("mcpTokens.revokeSuccess", { name: J(e) })), U.value = null, await Y();
				} catch (e) {
					T.error(n(e, E("mcpTokens.revokeFailed"), l?.locale));
				} finally {
					W.value = !1;
				}
			}
		}
		return ae(() => Y(!0)), (e, t) => (y(), m("section", pe, [
			h("header", me, [h("div", he, [t[3] ||= h("h1", {
				id: "mcp-tokens-heading",
				class: "mcp-tokens__title"
			}, "MCP tokens", -1), h("p", ge, S(C(E)("mcpTokens.subtitle")), 1)]), _(i, {
				variant: "solid",
				size: "md",
				"left-icon": "plus",
				onClick: Ge
			}, {
				default: w(() => [g(S(C(E)("mcpTokens.newToken")), 1)]),
				_: 1
			})]),
			_(re, {
				links: C(c)["mcp-tokens"].links,
				details: C(c)["mcp-tokens"].details
			}, {
				default: w(() => [...t[4] ||= [
					g(" An MCP token lets an assistant reach the servers ", -1),
					h("strong", null, "you", -1),
					g(" own, and nothing else. The token is shown ", -1),
					h("strong", null, "once", -1),
					g(" when you create it and is never recoverable afterwards. ", -1),
					h("strong", null, "Revoke", -1),
					g(" kills it immediately. ", -1)
				]]),
				_: 1
			}, 8, ["links", "details"]),
			P.value ? (y(), m("div", _e, [_(o, {
				variant: "rect",
				height: "96px"
			}), _(o, {
				variant: "rect",
				height: "96px"
			})])) : F.value ? (y(), f(s, {
				key: 1,
				icon: "alert",
				title: C(E)("mcpTokens.loadErrorTitle"),
				description: F.value
			}, {
				actions: w(() => [_(i, {
					variant: "solid",
					size: "sm",
					"left-icon": "refresh",
					onClick: t[0] ||= (e) => Y(!0)
				}, {
					default: w(() => [g(S(C(E)("common.retry")), 1)]),
					_: 1
				})]),
				_: 1
			}, 8, ["title", "description"])) : M.value.length === 0 ? (y(), f(s, {
				key: 2,
				icon: "key",
				title: C(E)("mcpTokens.emptyTitle"),
				description: C(E)("mcpTokens.emptyDescription")
			}, null, 8, ["title", "description"])) : (y(), m("div", ve, [(y(!0), m(u, null, x(M.value, (e) => (y(), m("article", {
				key: e.id,
				class: "mcp-token-card"
			}, [h("div", ye, [
				h("div", be, [h("span", xe, S(J(e)), 1), _(r, { tone: He(e) }, {
					default: w(() => [g(S(Ve(e)), 1)]),
					_: 2
				}, 1032, ["tone"])]),
				h("div", Se, [(y(!0), m(u, null, x(e.scopes, (e) => (y(), f(r, {
					key: e,
					tone: "info",
					mono: ""
				}, {
					default: w(() => [g(S(e), 1)]),
					_: 2
				}, 1024))), 128)), e.scopes.length === 0 ? (y(), m("span", O, S(C(E)("mcpTokens.noScopes")), 1)) : p("", !0)]),
				h("div", k, [
					h("span", null, S(C(E)("mcpTokens.created", { date: q(e.created_at) })), 1),
					t[5] ||= h("span", { class: "mcp-token-card__divider" }, "·", -1),
					h("span", null, S(C(E)("mcpTokens.expires", { date: q(e.expires_at) })), 1),
					t[6] ||= h("span", { class: "mcp-token-card__divider" }, "·", -1),
					h("span", null, S(Be(e.last_used_at)), 1)
				])
			]), h("div", A, [Ue(e) ? (y(), f(i, {
				key: 0,
				variant: "ghost",
				size: "sm",
				onClick: (t) => Ye(e)
			}, {
				default: w(() => [g(S(C(E)("mcpTokens.revoke")), 1)]),
				_: 1
			}, 8, ["onClick"])) : p("", !0)])]))), 128))])),
			_(a, {
				"model-value": I.value,
				title: C(E)("mcpTokens.newTitle"),
				"onUpdate:modelValue": X
			}, {
				footer: w(() => [_(i, {
					variant: "ghost",
					size: "sm",
					onClick: X
				}, {
					default: w(() => [g(S(C(E)("confirm.cancel")), 1)]),
					_: 1
				}), _(i, {
					variant: "solid",
					size: "sm",
					class: "mcp-tokens__create",
					disabled: !K.value,
					loading: L.value,
					onClick: qe
				}, {
					default: w(() => [g(S(C(E)("mcpTokens.createButton")), 1)]),
					_: 1
				}, 8, ["disabled", "loading"])]),
				default: w(() => [h("div", j, [_(ne, {
					modelValue: R.value,
					"onUpdate:modelValue": t[1] ||= (e) => R.value = e,
					label: C(E)("mcpTokens.nameLabel"),
					placeholder: C(E)("mcpTokens.namePlaceholder")
				}, null, 8, [
					"modelValue",
					"label",
					"placeholder"
				]), h("fieldset", Ce, [
					h("legend", we, S(C(E)("mcpTokens.scopesLegend")), 1),
					h("p", Te, S(C(E)("mcpTokens.scopesHint")), 1),
					(y(!0), m(u, null, x(N.value, (e) => (y(), m("label", {
						key: e,
						class: "mcp-scope"
					}, [h("input", {
						class: "mcp-scope__box",
						type: "checkbox",
						value: e,
						checked: Z(e),
						onChange: (t) => Ke(e)
					}, null, 40, Ee), h("span", De, [
						h("span", Oe, S(C(ue)(e)), 1),
						h("span", ke, S(e), 1),
						C(D)(e) ? (y(), m("span", Ae, S(C(D)(e)), 1)) : p("", !0)
					])]))), 128)),
					K.value ? p("", !0) : (y(), m("p", je, S(C(E)("mcpTokens.scopesWarn")), 1))
				])])]),
				_: 1
			}, 8, ["model-value", "title"]),
			_(a, {
				"model-value": B.value !== null,
				title: C(E)("mcpTokens.revealTitle"),
				dismissible: !1,
				"hide-close": "",
				size: "lg",
				"onUpdate:modelValue": Q
			}, {
				footer: w(() => [_(i, {
					variant: "solid",
					size: "sm",
					class: "mcp-reveal__done",
					disabled: !V.value,
					onClick: Q
				}, {
					default: w(() => [g(S(C(E)("mcpTokens.done")), 1)]),
					_: 1
				}, 8, ["disabled"])]),
				default: w(() => [h("div", Me, [
					h("p", Ne, S(C(E)("mcpTokens.revealWarn")), 1),
					h("div", Pe, [h("code", Fe, S(B.value?.token), 1), _(i, {
						variant: "solid",
						size: "sm",
						"left-icon": "bookmark",
						loading: H.value,
						class: "mcp-reveal__copy",
						onClick: Je
					}, {
						default: w(() => [g(S(C(E)("mcpTokens.copy")), 1)]),
						_: 1
					}, 8, ["loading"])]),
					h("p", Ie, [
						t[7] ||= g(" Give it to your MCP client as an ", -1),
						t[8] ||= h("code", null, "Authorization: Bearer", -1),
						t[9] ||= g(" header against ", -1),
						t[10] ||= h("code", null, "POST /mcp", -1),
						t[11] ||= g(". Every token starts ", -1),
						h("code", null, S(C(de)), 1),
						t[12] ||= g(". ", -1)
					]),
					h("ul", Le, [h("li", null, S(C(E)("mcpTokens.scopesOf", { list: B.value?.scopes.join(", ") || C(E)("mcpTokens.scopesNone") })), 1), h("li", null, S(C(E)("mcpTokens.expires", { date: q(B.value?.expires_at ?? null) })), 1)]),
					h("label", Re, [se(h("input", {
						"onUpdate:modelValue": t[2] ||= (e) => V.value = e,
						class: "mcp-reveal__ack-box",
						type: "checkbox",
						"data-testid": "mcp-token-ack"
					}, null, 512), [[oe, V.value]]), h("span", null, S(C(E)("mcpTokens.ackSaved")), 1)])
				])]),
				_: 1
			}, 8, ["model-value", "title"]),
			_(a, {
				"model-value": U.value !== null,
				title: U.value ? C(E)("mcpTokens.revokeConfirmTitle") : "",
				"onUpdate:modelValue": $
			}, {
				footer: w(() => [_(i, {
					variant: "ghost",
					size: "sm",
					onClick: $
				}, {
					default: w(() => [g(S(C(E)("confirm.cancel")), 1)]),
					_: 1
				}), _(i, {
					variant: "danger",
					size: "sm",
					class: "mcp-tokens__revoke-confirm",
					loading: W.value,
					onClick: Xe
				}, {
					default: w(() => [g(S(C(E)("mcpTokens.revokeToken")), 1)]),
					_: 1
				}, 8, ["loading"])]),
				default: w(() => [h("p", null, S(C(E)("mcpTokens.revokeConfirmBody", { name: U.value ? J(U.value) : "" })), 1)]),
				_: 1
			}, 8, ["model-value", "title"])
		]));
	}
}), [["__scopeId", "data-v-48d1e838"]]);
export { M as default };

//# sourceMappingURL=McpTokensPage-BKW44Vo4.js.map