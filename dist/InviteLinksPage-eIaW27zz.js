import { Fragment as e, Teleport as t, computed as n, createBlock as r, createCommentVNode as i, createElementBlock as a, createElementVNode as o, createTextVNode as s, createVNode as c, defineComponent as l, inject as ee, onMounted as te, openBlock as u, ref as d, renderList as ne, toDisplayString as f, unref as p, vModelText as re, withCtx as m, withDirectives as ie, withModifiers as ae } from "vue";
import { L as h, i as oe } from "./client-Cz-l53gn.js";
import { t as se } from "./useToastStore-C-q9iRWV.js";
import { n as ce } from "./useMessages-cMN8o8wp.js";
import { t as le } from "./ConfirmDialog-YUexaxmK.js";
import { i as ue } from "./useFocusTrap-DfJZHafb.js";
import { r as g } from "./wireErrors-CaUer4zv.js";
import { t as de } from "./Badge-3xGOnns2.js";
import { t as _ } from "./Button-Cs8lyOgv.js";
import { t as v } from "./Skeleton-CG23wZ6F.js";
import { t as y } from "./EmptyState-CcSj5O1U.js";
import { t as et } from "./PageHint-CSbyLVJG.js";
import { t as b } from "./hubHelpLinks-D0zq6Fpj.js";
import { t as x } from "./Select-NKVCQQyF.js";
import { f as S } from "./messages-gy5MheNA.js";
// src/api/invite-links.ts
var tt = class {
	constructor(e) {
		h(this, "client", void 0), this.client = e;
	}
	list() {
		return this.client.get("/api/v1/me/invite-links");
	}
	create(e) {
		return this.client.post("/api/v1/me/invite-links", e);
	}
	revoke(e) {
		return this.client.delete(`/api/v1/me/invite-links/${e}`);
	}
}, nt = class {
	constructor(e) {
		h(this, "client", void 0), this.client = e;
	}
	list() {
		return this.client.get("/api/v1/me/servers");
	}
}, rt = class {
	constructor(e) {
		h(this, "client", void 0), this.client = e;
	}
	listByServer(e) {
		return this.client.get(`/api/v1/me/libraries?server_id=${encodeURIComponent(e)}`);
	}
}, it = {
	class: "invite-links",
	"aria-labelledby": "invite-links-heading"
}, at = { class: "invite-links__head" }, ot = {
	key: 0,
	class: "invite-links__skel"
}, st = {
	key: 3,
	class: "invite-links__list"
}, ct = { class: "invite-link-card__main" }, lt = { class: "invite-link-card__names" }, ut = { class: "invite-link-card__server" }, dt = { class: "invite-link-card__library" }, en = { class: "invite-link-card__meta" }, tn = { class: "invite-link-card__uses" }, nn = { class: "invite-link-card__expires" }, rn = { class: "invite-link-card__actions" }, an = {
	key: 1,
	class: "invite-link-card__secret-note"
}, C = { class: "modal__body" }, w = {
	key: 0,
	class: "invite-result"
}, T = { class: "form-field form-field--full" }, on = { class: "invite-result__row" }, sn = {
	class: "invite-result__value",
	"data-testid": "created-url"
}, cn = {
	key: 0,
	class: "form-field form-field--full"
}, ln = { class: "invite-result__row" }, un = {
	class: "invite-result__value invite-result__value--token",
	"data-testid": "created-token"
}, dn = {
	key: 1,
	class: "form-grid"
}, er = { class: "form-field" }, tr = { class: "form-field" }, nr = { class: "form-field" }, rr = { class: "form-field" }, ir = { class: "form-field form-field--full" }, ar = { class: "modal__footer" }, E = "Couldn’t load invite links", D = /*#__PURE__*/ S(/* @__PURE__ */ l({
	__name: "InviteLinksPage",
	props: { client: {} },
	setup(l) {
		let h = ee("phlixConfig", null), S = [
			{
				value: 604800,
				label: "7 days"
			},
			{
				value: 2592e3,
				label: "30 days"
			},
			{
				value: 7776e3,
				label: "90 days"
			},
			{
				value: 31536e3,
				label: "1 year"
			},
			{
				value: 0,
				label: "Never"
			}
		], D = [{
			value: "read",
			label: "Read"
		}, {
			value: "readwrite",
			label: "Read/Write"
		}], O = l.client ?? oe, k = new tt(O), or = new nt(O), sr = new rt(O), A = se(), j = d([]), M = d([]), N = d(!0), P = d(null), { t: F } = ce(), I = d(null), L = d(!1), R = d(!1), z = d(null), B = d(null), V = d(null), H = d(null), U = d("read"), W = d(1), G = d(604800), K = d([]), q = d(!1), J = d(null), cr = n(() => {
			let e = /* @__PURE__ */ new Map();
			for (let t of M.value) t.serverId && e.set(t.serverId, t.serverName ?? t.serverId);
			return e;
		}), lr = n(() => {
			let e = /* @__PURE__ */ new Map();
			for (let t of K.value) e.set(t.id, t.name);
			return e;
		}), ur = n(() => M.value.filter((e) => !!e.serverId).map((e) => ({
			value: e.serverId,
			label: e.serverName ?? e.serverId
		}))), dr = n(() => [{
			value: "",
			label: "All libraries"
		}, ...K.value.map((e) => ({
			value: e.id,
			label: e.name
		}))]);
		async function Y(e = !1) {
			e && (N.value = !0), P.value = null;
			try {
				let e = await k.list();
				j.value = e.invite_links ?? [];
			} catch (e) {
				P.value = g(e, E, h?.locale), A.error(P.value);
			} finally {
				e && (N.value = !1);
			}
		}
		async function ei() {
			try {
				let e = await or.list();
				M.value = e.servers ?? [];
			} catch (e) {
				A.error(g(e, "Couldn’t load servers.", h?.locale));
			}
		}
		async function X(e) {
			q.value = !0, H.value = null;
			try {
				let t = await sr.listByServer(e);
				K.value = t.libraries ?? [];
			} catch (e) {
				A.error(g(e, "Couldn’t load libraries.", h?.locale));
			} finally {
				q.value = !1;
			}
		}
		async function ti() {
			if (!V.value) A.error("Select a server.");
			else {
				R.value = !0;
				try {
					let e = await k.create({
						server_id: V.value,
						library_id: H.value || null,
						permission: U.value,
						max_uses: W.value,
						expires_in: G.value
					});
					z.value = e;
					try {
						await navigator.clipboard.writeText(e.url), A.success("Invite link created and copied to clipboard.");
					} catch {
						A.success("Invite link created.");
					}
					await Y();
				} catch (e) {
					A.error(g(e, "Couldn’t create invite link.", h?.locale));
				} finally {
					R.value = !1;
				}
			}
		}
		async function ni(e) {
			try {
				await k.revoke(e), A.success(F("invite.revoked")), await Y();
			} catch (e) {
				A.error(g(e, F("invite.revokeFailed"), h?.locale));
			} finally {
				I.value = null;
			}
		}
		async function ri() {
			let e = I.value;
			e !== null && await ni(e);
		}
		async function ii(e) {
			if (e.url !== null) {
				J.value = e.id;
				try {
					await navigator.clipboard.writeText(e.url), A.success(F("invite.linkCopied"));
				} catch {
					A.error(F("invite.linkCopyFailed"));
				} finally {
					J.value = null;
				}
			}
		}
		async function ai() {
			if (z.value) {
				B.value = "url";
				try {
					await navigator.clipboard.writeText(z.value.url), A.success(F("invite.urlCopied"));
				} catch {
					A.error(F("invite.urlCopyFailed"));
				} finally {
					B.value = null;
				}
			}
		}
		async function oi() {
			let e = z.value?.token;
			if (e) {
				B.value = "token";
				try {
					await navigator.clipboard.writeText(e), A.success(F("invite.tokenCopied"));
				} catch {
					A.error(F("invite.tokenCopyFailed"));
				} finally {
					B.value = null;
				}
			}
		}
		async function si() {
			$(), L.value = !0, await ei();
		}
		function Z() {
			L.value = !1, $();
		}
		let Q = d(null);
		ue(Q, L, { onEscape: () => (Z(), !0) });
		function $() {
			z.value = null, B.value = null, V.value = null, H.value = null, U.value = "read", W.value = 1, G.value = 604800, K.value = [];
		}
		function ci(e) {
			e ? X(String(e)) : (K.value = [], H.value = null);
		}
		function li(e) {
			switch (e) {
				case "read": return "info";
				case "readwrite": return "success";
				default: return "neutral";
			}
		}
		return te(() => Y(!0)), (n, l) => (u(), a("section", it, [
			o("header", at, [l[8] ||= o("div", { class: "invite-links__head-text" }, [o("h1", {
				id: "invite-links-heading",
				class: "invite-links__title"
			}, "Invite links"), o("p", { class: "invite-links__subtitle" }, "Create and manage invite links for sharing access to your servers.")], -1), c(_, {
				variant: "solid",
				size: "md",
				"left-icon": "plus",
				onClick: si
			}, {
				default: m(() => [...l[7] ||= [s(" New invite ", -1)]]),
				_: 1
			})]),
			c(et, {
				links: p(b)["invite-links"].links,
				details: p(b)["invite-links"].details
			}, {
				default: m(() => [...l[9] ||= [
					s(" Give someone access to a library on one of your servers by sending them a URL. ", -1),
					o("strong", null, "New invite", -1),
					s(" creates a link scoped to a server and permission, with an optional use limit and expiry. ", -1),
					o("strong", null, "Revoke", -1),
					s(" disables a link immediately. ", -1)
				]]),
				_: 1
			}, 8, ["links", "details"]),
			N.value ? (u(), a("div", ot, [
				c(v, {
					variant: "rect",
					height: "120px"
				}),
				c(v, {
					variant: "rect",
					height: "120px"
				}),
				c(v, {
					variant: "rect",
					height: "120px"
				})
			])) : P.value ? (u(), r(y, {
				key: 1,
				icon: "alert",
				title: E,
				description: P.value && P.value !== E ? P.value : void 0,
				role: "alert"
			}, {
				actions: m(() => [c(_, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: l[0] ||= (e) => Y(!0)
				}, {
					default: m(() => [...l[10] ||= [s("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : j.value.length === 0 ? (u(), r(y, {
				key: 2,
				icon: "bookmark-plus",
				title: "No invite links",
				description: "Create an invite link to share access to your servers and libraries."
			})) : (u(), a("div", st, [(u(!0), a(e, null, ne(j.value, (e) => {
				var t, n, i;
				return u(), a("article", {
					key: e.id,
					class: "invite-link-card"
				}, [o("div", ct, [o("div", lt, [
					o("span", ut, f((t = e.server_id, cr.value.get(t) ?? t)), 1),
					l[11] ||= o("span", { class: "invite-link-card__separator" }, "›", -1),
					o("span", dt, f((n = e.library_id) === null ? "All libraries" : lr.value.get(n) ?? n), 1)
				]), o("div", en, [
					c(de, { tone: li(e.permission) }, {
						default: m(() => [s(f(e.permission), 1)]),
						_: 2
					}, 1032, ["tone"]),
					o("span", tn, f(function(e, t) {
						return t === 0 ? `${e} / Unlimited` : `${e} / ${t}`;
					}(e.use_count, e.max_uses)) + " uses", 1),
					l[12] ||= o("span", { class: "invite-link-card__divider" }, "·", -1),
					o("span", nn, " Expires " + f((i = e.expires_at) === null ? "Never" : (/* @__PURE__ */ new Date(i * 1e3)).toLocaleDateString()), 1)
				])]), o("div", rn, [e.url ? (u(), r(_, {
					key: 0,
					variant: "ghost",
					size: "sm",
					loading: J.value === e.id,
					onClick: (t) => ii(e)
				}, {
					default: m(() => [...l[13] ||= [s(" Copy URL ", -1)]]),
					_: 1
				}, 8, ["loading", "onClick"])) : (u(), a("span", an, "URL shown only at creation")), c(_, {
					variant: "ghost",
					size: "sm",
					onClick: (t) => I.value = e.id
				}, {
					default: m(() => [...l[14] ||= [s(" Revoke ", -1)]]),
					_: 1
				}, 8, ["onClick"])])]);
			}), 128))])),
			(u(), r(t, { to: "body" }, [L.value ? (u(), a("div", {
				key: 0,
				class: "modal-backdrop",
				onClick: ae(Z, ["self"])
			}, [o("div", {
				ref_key: "createModalEl",
				ref: Q,
				class: "modal",
				role: "dialog",
				"aria-modal": "true",
				"aria-labelledby": "create-modal-title"
			}, [
				o("header", { class: "modal__header" }, [l[16] ||= o("h2", {
					id: "create-modal-title",
					class: "modal__title"
				}, "New invite link", -1), o("button", {
					type: "button",
					class: "modal__close",
					"aria-label": "Close",
					onClick: Z
				}, [...l[15] ||= [o("svg", {
					width: "20",
					height: "20",
					viewBox: "0 0 24 24",
					fill: "none",
					stroke: "currentColor",
					"stroke-width": "2"
				}, [o("path", { d: "M18 6L6 18M6 6l12 12" })], -1)]])]),
				o("div", C, [z.value ? (u(), a("div", w, [
					l[21] ||= o("p", {
						class: "invite-result__warning",
						role: "alert"
					}, [o("strong", null, "This is shown only once."), s(" The hub keeps just a one-way hash of the secret — once you close this dialog the URL can never be recovered. Copy it now and store it somewhere safe. ")], -1),
					o("div", T, [l[18] ||= o("span", {
						class: "form-label",
						id: "created-url-label"
					}, "Invite URL", -1), o("div", on, [o("code", sn, f(z.value.url), 1), c(_, {
						variant: "ghost",
						size: "sm",
						loading: B.value === "url",
						onClick: ai
					}, {
						default: m(() => [...l[17] ||= [s(" Copy ", -1)]]),
						_: 1
					}, 8, ["loading"])])]),
					z.value.token ? (u(), a("div", cn, [l[20] ||= o("span", {
						class: "form-label",
						id: "created-token-label"
					}, "Secret token", -1), o("div", ln, [o("code", un, f(z.value.token), 1), c(_, {
						variant: "ghost",
						size: "sm",
						loading: B.value === "token",
						onClick: oi
					}, {
						default: m(() => [...l[19] ||= [s(" Copy ", -1)]]),
						_: 1
					}, 8, ["loading"])])])) : i("", !0)
				])) : (u(), a("div", dn, [
					o("div", er, [l[22] ||= o("label", {
						class: "form-label",
						for: "server-select"
					}, [s("Server "), o("span", { class: "form-required" }, "*")], -1), c(x, {
						id: "server-select",
						modelValue: V.value,
						"onUpdate:modelValue": l[1] ||= (e) => V.value = e,
						options: ur.value,
						placeholder: "Select a server",
						onChange: ci
					}, null, 8, ["modelValue", "options"])]),
					o("div", tr, [l[23] ||= o("label", {
						class: "form-label",
						for: "library-select"
					}, "Library", -1), c(x, {
						id: "library-select",
						modelValue: H.value,
						"onUpdate:modelValue": l[2] ||= (e) => H.value = e,
						options: dr.value,
						disabled: !V.value || q.value,
						placeholder: q.value ? "Loading…" : "All libraries"
					}, null, 8, [
						"modelValue",
						"options",
						"disabled",
						"placeholder"
					])]),
					o("div", nr, [l[24] ||= o("label", {
						class: "form-label",
						for: "permission-select"
					}, "Permission", -1), c(x, {
						id: "permission-select",
						modelValue: U.value,
						"onUpdate:modelValue": l[3] ||= (e) => U.value = e,
						options: D
					}, null, 8, ["modelValue"])]),
					o("div", rr, [l[25] ||= o("label", {
						class: "form-label",
						for: "max-uses"
					}, "Max uses", -1), ie(o("input", {
						id: "max-uses",
						"onUpdate:modelValue": l[4] ||= (e) => W.value = e,
						type: "number",
						min: "0",
						class: "form-input"
					}, null, 512), [[
						re,
						W.value,
						void 0,
						{ number: !0 }
					]])]),
					o("div", ir, [l[26] ||= o("label", {
						class: "form-label",
						for: "expires-select"
					}, "Expires in", -1), c(x, {
						id: "expires-select",
						modelValue: G.value,
						"onUpdate:modelValue": l[5] ||= (e) => G.value = e,
						options: S
					}, null, 8, ["modelValue"])])
				]))]),
				o("footer", ar, [z.value ? (u(), r(_, {
					key: 0,
					variant: "solid",
					size: "md",
					onClick: Z
				}, {
					default: m(() => [...l[27] ||= [s("Done", -1)]]),
					_: 1
				})) : (u(), a(e, { key: 1 }, [c(_, {
					variant: "ghost",
					size: "md",
					onClick: Z
				}, {
					default: m(() => [...l[28] ||= [s("Cancel", -1)]]),
					_: 1
				}), c(_, {
					variant: "solid",
					size: "md",
					loading: R.value,
					disabled: !V.value,
					onClick: ti
				}, {
					default: m(() => [...l[29] ||= [s(" Create invite ", -1)]]),
					_: 1
				}, 8, ["loading", "disabled"])], 64))])
			], 512)])) : i("", !0)])),
			c(le, {
				open: I.value !== null,
				message: p(F)("invite.revokeConfirm"),
				"confirm-label": p(F)("invite.revokeLabel"),
				danger: "",
				"onUpdate:open": l[6] ||= (e) => {
					e || (I.value = null);
				},
				onConfirm: ri
			}, null, 8, [
				"open",
				"message",
				"confirm-label"
			])
		]));
	}
}), [["__scopeId", "data-v-a0e47ad9"]]);
export { D as default };

//# sourceMappingURL=InviteLinksPage-eIaW27zz.js.map