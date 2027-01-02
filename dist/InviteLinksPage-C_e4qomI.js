import { Fragment as e, Teleport as t, computed as n, createBlock as r, createCommentVNode as i, createElementBlock as a, createElementVNode as o, createTextVNode as s, createVNode as c, defineComponent as l, inject as ee, onMounted as te, openBlock as u, ref as d, renderList as ne, toDisplayString as f, unref as p, vModelText as re, withCtx as m, withDirectives as ie, withModifiers as ae } from "vue";
import { R as h, i as oe } from "./client-56H697Xo.js";
import { t as se } from "./useToastStore-C-q9iRWV.js";
import { n as ce } from "./useMessages-DsjD9pAf.js";
import { t as le } from "./ConfirmDialog-BERLS5Lb.js";
import { s as ue } from "./useFocusTrap-Bhq5su6N.js";
import { r as g } from "./wireErrors-spflSUqr.js";
import { t as de } from "./Badge-CU4oiu5A.js";
import { t as _ } from "./Button-CvISsL1K.js";
import { t as v } from "./Skeleton-BYvmo4Wh.js";
import { t as y } from "./EmptyState-C6OX1yXY.js";
import { t as et } from "./PageHint-CR_NSel3.js";
import { t as b } from "./hubHelpLinks-D0zq6Fpj.js";
import { t as x } from "./Select-CCCPy7Dv.js";
import { t as S } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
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
	class: "invite-links__list-wrap"
}, ct = {
	key: 0,
	class: "invite-links__stale",
	role: "status",
	"data-testid": "invite-links-stale-note"
}, lt = {
	key: 0,
	class: "invite-links__stale-detail"
}, ut = { class: "invite-links__list" }, dt = { class: "invite-link-card__main" }, en = { class: "invite-link-card__names" }, tn = { class: "invite-link-card__server" }, nn = { class: "invite-link-card__library" }, rn = { class: "invite-link-card__meta" }, an = { class: "invite-link-card__uses" }, on = { class: "invite-link-card__expires" }, sn = { class: "invite-link-card__actions" }, C = {
	key: 1,
	class: "invite-link-card__secret-note"
}, cn = { class: "modal__header" }, ln = { class: "modal__body" }, un = {
	key: 0,
	class: "invite-result"
}, dn = { class: "form-field form-field--full" }, er = { class: "invite-result__row" }, tr = {
	class: "invite-result__value",
	"data-testid": "created-url"
}, nr = {
	key: 0,
	class: "form-field form-field--full"
}, rr = { class: "invite-result__row" }, ir = {
	class: "invite-result__value invite-result__value--token",
	"data-testid": "created-token"
}, ar = {
	key: 1,
	class: "form-grid"
}, or = { class: "form-field" }, sr = { class: "form-field" }, cr = { class: "form-field" }, lr = { class: "form-field" }, ur = { class: "form-field form-field--full" }, dr = { class: "modal__footer" }, w = "Couldn’t load invite links", T = /*#__PURE__*/ S(/* @__PURE__ */ l({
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
		], T = [{
			value: "read",
			label: "Read"
		}, {
			value: "readwrite",
			label: "Read/Write"
		}], E = l.client ?? oe, D = new tt(E), ei = new nt(E), ti = new rt(E), O = se(), k = d([]), A = d([]), j = d(!0), M = d(null), { t: N } = ce(), P = d(!1), F = d(null), I = d(null), L = d(!1), R = d(!1), z = d(null), B = d(null), V = d(null), H = d(null), U = d("read"), W = d(1), G = d(604800), K = d([]), q = d(!1), J = d(null), ni = n(() => {
			let e = /* @__PURE__ */ new Map();
			for (let t of A.value) t.serverId && e.set(t.serverId, t.serverName ?? t.serverId);
			return e;
		}), ri = n(() => {
			let e = /* @__PURE__ */ new Map();
			for (let t of K.value) e.set(t.id, t.name);
			return e;
		}), ii = n(() => A.value.filter((e) => !!e.serverId).map((e) => ({
			value: e.serverId,
			label: e.serverName ?? e.serverId
		}))), ai = n(() => [{
			value: "",
			label: "All libraries"
		}, ...K.value.map((e) => ({
			value: e.id,
			label: e.name
		}))]);
		async function Y(e = !1) {
			e && (j.value = !0), M.value = null;
			try {
				let e = await D.list();
				k.value = e.invite_links ?? [], P.value = !1, F.value = null;
			} catch (e) {
				let t = g(e, w, h?.locale);
				k.value.length > 0 ? (P.value = !0, F.value = t) : (M.value = t, O.error(t));
			} finally {
				e && (j.value = !1);
			}
		}
		async function oi() {
			try {
				let e = await ei.list();
				A.value = e.servers ?? [];
			} catch (e) {
				O.error(g(e, "Couldn’t load servers.", h?.locale));
			}
		}
		async function si(e) {
			q.value = !0, H.value = null;
			try {
				let t = await ti.listByServer(e);
				K.value = t.libraries ?? [];
			} catch (e) {
				O.error(g(e, "Couldn’t load libraries.", h?.locale));
			} finally {
				q.value = !1;
			}
		}
		function X(e) {
			let t = String(e).trim();
			if (t === "") return 1;
			let n = typeof e == "number" ? e : parseInt(t, 10);
			return Number.isFinite(n) ? Math.max(0, Math.trunc(n)) : null;
		}
		async function ci() {
			if (!V.value) {
				O.error("Select a server.");
				return;
			}
			let e = X(W.value);
			if (e === null) O.error("Max uses must be a whole number — 0 for unlimited.");
			else {
				R.value = !0;
				try {
					let t = await D.create({
						server_id: V.value,
						library_id: H.value || null,
						permission: U.value,
						max_uses: e,
						expires_in: G.value
					});
					z.value = t;
					try {
						await navigator.clipboard.writeText(t.url), O.success("Invite link created and copied to clipboard.");
					} catch {
						O.warning("Invite link created — but it wasn’t copied. Copy it below before closing this dialog.");
					}
					await Y();
				} catch (e) {
					O.error(g(e, "Couldn’t create invite link.", h?.locale));
				} finally {
					R.value = !1;
				}
			}
		}
		async function li(e) {
			try {
				await D.revoke(e), O.success(N("invite.revoked")), await Y();
			} catch (e) {
				O.error(g(e, N("invite.revokeFailed"), h?.locale));
			} finally {
				I.value = null;
			}
		}
		async function ui() {
			let e = I.value;
			e !== null && await li(e);
		}
		async function di(e) {
			if (e.url !== null) {
				J.value = e.id;
				try {
					await navigator.clipboard.writeText(e.url), O.success(N("invite.linkCopied"));
				} catch {
					O.error(N("invite.linkCopyFailed"));
				} finally {
					J.value = null;
				}
			}
		}
		async function ea() {
			if (z.value) {
				B.value = "url";
				try {
					await navigator.clipboard.writeText(z.value.url), O.success(N("invite.urlCopied"));
				} catch {
					O.error(N("invite.urlCopyFailed"));
				} finally {
					B.value = null;
				}
			}
		}
		async function ta() {
			let e = z.value?.token;
			if (e) {
				B.value = "token";
				try {
					await navigator.clipboard.writeText(e), O.success(N("invite.tokenCopied"));
				} catch {
					O.error(N("invite.tokenCopyFailed"));
				} finally {
					B.value = null;
				}
			}
		}
		async function na() {
			$(), L.value = !0, await oi();
		}
		function Z() {
			L.value = !1, $();
		}
		function ra() {
			z.value || Z();
		}
		let Q = d(null);
		ue(Q, L, { onEscape: () => !z.value && (Z(), !0) });
		function $() {
			z.value = null, B.value = null, V.value = null, H.value = null, U.value = "read", W.value = 1, G.value = 604800, K.value = [];
		}
		function ia(e) {
			e ? si(String(e)) : (K.value = [], H.value = null);
		}
		function aa(e) {
			switch (e) {
				case "read": return "info";
				case "readwrite": return "success";
				default: return "neutral";
			}
		}
		return te(() => Y(!0)), (n, l) => (u(), a("section", it, [
			o("header", at, [l[9] ||= o("div", { class: "invite-links__head-text" }, [o("h1", {
				id: "invite-links-heading",
				class: "invite-links__title"
			}, "Invite links"), o("p", { class: "invite-links__subtitle" }, "Create and manage invite links for sharing access to your servers.")], -1), c(_, {
				variant: "solid",
				size: "md",
				"left-icon": "plus",
				onClick: na
			}, {
				default: m(() => [...l[8] ||= [s(" New invite ", -1)]]),
				_: 1
			})]),
			c(et, {
				links: p(b)["invite-links"].links,
				details: p(b)["invite-links"].details
			}, {
				default: m(() => [...l[10] ||= [
					s(" Give someone access to a library on one of your servers by sending them a URL. ", -1),
					o("strong", null, "New invite", -1),
					s(" creates a link scoped to a server and permission, with an optional use limit and expiry. ", -1),
					o("strong", null, "Revoke", -1),
					s(" disables a link immediately. ", -1)
				]]),
				_: 1
			}, 8, ["links", "details"]),
			j.value ? (u(), a("div", ot, [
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
			])) : M.value ? (u(), r(y, {
				key: 1,
				icon: "alert",
				title: w,
				description: M.value && M.value !== w ? M.value : void 0,
				role: "alert"
			}, {
				actions: m(() => [c(_, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: l[0] ||= (e) => Y(!0)
				}, {
					default: m(() => [...l[11] ||= [s("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : k.value.length === 0 ? (u(), r(y, {
				key: 2,
				icon: "bookmark-plus",
				title: "No invite links",
				description: "Create an invite link to share access to your servers and libraries."
			})) : (u(), a("div", st, [P.value ? (u(), a("p", ct, [
				l[13] ||= o("span", { class: "invite-links__stale-text" }, "Couldn’t refresh — showing the links from your last successful load.", -1),
				F.value && F.value !== w ? (u(), a("span", lt, f(F.value), 1)) : i("", !0),
				c(_, {
					variant: "ghost",
					size: "sm",
					"left-icon": "rewind",
					onClick: l[1] ||= (e) => Y()
				}, {
					default: m(() => [...l[12] ||= [s("Retry", -1)]]),
					_: 1
				})
			])) : i("", !0), o("div", ut, [(u(!0), a(e, null, ne(k.value, (e) => {
				var t, n, i;
				return u(), a("article", {
					key: e.id,
					class: "invite-link-card"
				}, [o("div", dt, [o("div", en, [
					o("span", tn, f((t = e.server_id, ni.value.get(t) ?? t)), 1),
					l[14] ||= o("span", { class: "invite-link-card__separator" }, "›", -1),
					o("span", nn, f((n = e.library_id) === null ? "All libraries" : ri.value.get(n) ?? n), 1)
				]), o("div", rn, [
					c(de, { tone: aa(e.permission) }, {
						default: m(() => [s(f(e.permission), 1)]),
						_: 2
					}, 1032, ["tone"]),
					o("span", an, f(function(e, t) {
						return t === 0 ? `${e} / Unlimited` : `${e} / ${t}`;
					}(e.use_count, e.max_uses)) + " uses", 1),
					l[15] ||= o("span", { class: "invite-link-card__divider" }, "·", -1),
					o("span", on, " Expires " + f((i = e.expires_at) === null ? "Never" : (/* @__PURE__ */ new Date(i * 1e3)).toLocaleDateString()), 1)
				])]), o("div", sn, [e.url ? (u(), r(_, {
					key: 0,
					variant: "ghost",
					size: "sm",
					loading: J.value === e.id,
					onClick: (t) => di(e)
				}, {
					default: m(() => [...l[16] ||= [s(" Copy URL ", -1)]]),
					_: 1
				}, 8, ["loading", "onClick"])) : (u(), a("span", C, "URL shown only at creation")), c(_, {
					variant: "ghost",
					size: "sm",
					onClick: (t) => I.value = e.id
				}, {
					default: m(() => [...l[17] ||= [s(" Revoke ", -1)]]),
					_: 1
				}, 8, ["onClick"])])]);
			}), 128))])])),
			(u(), r(t, { to: "body" }, [L.value ? (u(), a("div", {
				key: 0,
				class: "modal-backdrop",
				onClick: ae(ra, ["self"])
			}, [o("div", {
				ref_key: "createModalEl",
				ref: Q,
				class: "modal",
				role: "dialog",
				"aria-modal": "true",
				"aria-labelledby": "create-modal-title"
			}, [
				o("header", cn, [l[19] ||= o("h2", {
					id: "create-modal-title",
					class: "modal__title"
				}, "New invite link", -1), z.value ? i("", !0) : (u(), a("button", {
					key: 0,
					type: "button",
					class: "modal__close",
					"aria-label": "Close",
					onClick: Z
				}, [...l[18] ||= [o("svg", {
					width: "20",
					height: "20",
					viewBox: "0 0 24 24",
					fill: "none",
					stroke: "currentColor",
					"stroke-width": "2"
				}, [o("path", { d: "M18 6L6 18M6 6l12 12" })], -1)]]))]),
				o("div", ln, [z.value ? (u(), a("div", un, [
					l[24] ||= o("p", {
						class: "invite-result__warning",
						role: "alert"
					}, [o("strong", null, "This is shown only once."), s(" The hub keeps just a one-way hash of the secret — once you close this dialog the URL can never be recovered. Copy it now and store it somewhere safe. ")], -1),
					o("div", dn, [l[21] ||= o("span", {
						class: "form-label",
						id: "created-url-label"
					}, "Invite URL", -1), o("div", er, [o("code", tr, f(z.value.url), 1), c(_, {
						variant: "ghost",
						size: "sm",
						loading: B.value === "url",
						onClick: ea
					}, {
						default: m(() => [...l[20] ||= [s(" Copy ", -1)]]),
						_: 1
					}, 8, ["loading"])])]),
					z.value.token ? (u(), a("div", nr, [l[23] ||= o("span", {
						class: "form-label",
						id: "created-token-label"
					}, "Secret token", -1), o("div", rr, [o("code", ir, f(z.value.token), 1), c(_, {
						variant: "ghost",
						size: "sm",
						loading: B.value === "token",
						onClick: ta
					}, {
						default: m(() => [...l[22] ||= [s(" Copy ", -1)]]),
						_: 1
					}, 8, ["loading"])])])) : i("", !0)
				])) : (u(), a("div", ar, [
					o("div", or, [l[25] ||= o("label", {
						class: "form-label",
						for: "server-select"
					}, [s("Server "), o("span", { class: "form-required" }, "*")], -1), c(x, {
						id: "server-select",
						modelValue: V.value,
						"onUpdate:modelValue": l[2] ||= (e) => V.value = e,
						options: ii.value,
						placeholder: "Select a server",
						onChange: ia
					}, null, 8, ["modelValue", "options"])]),
					o("div", sr, [l[26] ||= o("label", {
						class: "form-label",
						for: "library-select"
					}, "Library", -1), c(x, {
						id: "library-select",
						modelValue: H.value,
						"onUpdate:modelValue": l[3] ||= (e) => H.value = e,
						options: ai.value,
						disabled: !V.value || q.value,
						placeholder: q.value ? "Loading…" : "All libraries"
					}, null, 8, [
						"modelValue",
						"options",
						"disabled",
						"placeholder"
					])]),
					o("div", cr, [l[27] ||= o("label", {
						class: "form-label",
						for: "permission-select"
					}, "Permission", -1), c(x, {
						id: "permission-select",
						modelValue: U.value,
						"onUpdate:modelValue": l[4] ||= (e) => U.value = e,
						options: T
					}, null, 8, ["modelValue"])]),
					o("div", lr, [l[28] ||= o("label", {
						class: "form-label",
						for: "max-uses"
					}, "Max uses", -1), ie(o("input", {
						id: "max-uses",
						"onUpdate:modelValue": l[5] ||= (e) => W.value = e,
						type: "number",
						min: "0",
						class: "form-input"
					}, null, 512), [[
						re,
						W.value,
						void 0,
						{ number: !0 }
					]])]),
					o("div", ur, [l[29] ||= o("label", {
						class: "form-label",
						for: "expires-select"
					}, "Expires in", -1), c(x, {
						id: "expires-select",
						modelValue: G.value,
						"onUpdate:modelValue": l[6] ||= (e) => G.value = e,
						options: S
					}, null, 8, ["modelValue"])])
				]))]),
				o("footer", dr, [z.value ? (u(), r(_, {
					key: 0,
					variant: "solid",
					size: "md",
					onClick: Z
				}, {
					default: m(() => [...l[30] ||= [s("Done", -1)]]),
					_: 1
				})) : (u(), a(e, { key: 1 }, [c(_, {
					variant: "ghost",
					size: "md",
					onClick: Z
				}, {
					default: m(() => [...l[31] ||= [s("Cancel", -1)]]),
					_: 1
				}), c(_, {
					variant: "solid",
					size: "md",
					loading: R.value,
					disabled: !V.value,
					onClick: ci
				}, {
					default: m(() => [...l[32] ||= [s(" Create invite ", -1)]]),
					_: 1
				}, 8, ["loading", "disabled"])], 64))])
			], 512)])) : i("", !0)])),
			c(le, {
				open: I.value !== null,
				message: p(N)("invite.revokeConfirm"),
				"confirm-label": p(N)("invite.revokeLabel"),
				danger: "",
				"onUpdate:open": l[7] ||= (e) => {
					e || (I.value = null);
				},
				onConfirm: ui
			}, null, 8, [
				"open",
				"message",
				"confirm-label"
			])
		]));
	}
}), [["__scopeId", "data-v-986ae363"]]);
export { T as default };

//# sourceMappingURL=InviteLinksPage-C_e4qomI.js.map