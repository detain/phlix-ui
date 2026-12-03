import { L as e, i as t } from "./client-CeOWigCl.js";
import { t as ee } from "./useToastStore-C4gUSEOn.js";
import { n as te } from "./useMessages-BB_tWzWy.js";
import { t as ne } from "./ConfirmDialog-iuaHVvi_.js";
import { i as re } from "./useFocusTrap-BqEcSVwv.js";
import { r as n } from "./wireErrors-D3U4fL0a.js";
import { t as ie } from "./Badge-Ig175Oq8.js";
import { t as r } from "./Button-BL2R8l_1.js";
import { t as i } from "./Skeleton-DZ88oZf2.js";
import { t as a } from "./EmptyState-Bb6NljWZ.js";
import { t as ae } from "./PageHint-C5JRxIfZ.js";
import { t as o } from "./hubHelpLinks-BNMhK6oW.js";
import { t as s } from "./Select-BGUgQWBn.js";
import { f as c } from "./messages-DJWXoUr6.js";
import { Fragment as l, Teleport as oe, computed as u, createBlock as d, createCommentVNode as f, createElementBlock as p, createElementVNode as m, createTextVNode as h, createVNode as g, defineComponent as _, inject as se, onMounted as ce, openBlock as v, ref as y, renderList as le, toDisplayString as b, unref as x, vModelText as ue, withCtx as S, withDirectives as de, withModifiers as fe } from "vue";
// src/api/invite-links.ts
var pe = class {
	constructor(t) {
		e(this, "client", void 0), this.client = t;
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
}, me = class {
	constructor(t) {
		e(this, "client", void 0), this.client = t;
	}
	list() {
		return this.client.get("/api/v1/me/servers");
	}
}, he = class {
	constructor(t) {
		e(this, "client", void 0), this.client = t;
	}
	listByServer(e) {
		return this.client.get(`/api/v1/me/libraries?server_id=${encodeURIComponent(e)}`);
	}
}, ge = {
	class: "invite-links",
	"aria-labelledby": "invite-links-heading"
}, _e = { class: "invite-links__head" }, ve = {
	key: 0,
	class: "invite-links__skel"
}, ye = {
	key: 3,
	class: "invite-links__list"
}, be = { class: "invite-link-card__main" }, xe = { class: "invite-link-card__names" }, Se = { class: "invite-link-card__server" }, Ce = { class: "invite-link-card__library" }, we = { class: "invite-link-card__meta" }, Te = { class: "invite-link-card__uses" }, Ee = { class: "invite-link-card__expires" }, De = { class: "invite-link-card__actions" }, C = {
	key: 1,
	class: "invite-link-card__secret-note"
}, w = { class: "modal__body" }, T = {
	key: 0,
	class: "invite-result"
}, E = { class: "form-field form-field--full" }, Oe = { class: "invite-result__row" }, ke = {
	class: "invite-result__value",
	"data-testid": "created-url"
}, Ae = {
	key: 0,
	class: "form-field form-field--full"
}, je = { class: "invite-result__row" }, Me = {
	class: "invite-result__value invite-result__value--token",
	"data-testid": "created-token"
}, D = {
	key: 1,
	class: "form-grid"
}, Ne = { class: "form-field" }, Pe = { class: "form-field" }, Fe = { class: "form-field" }, Ie = { class: "form-field" }, Le = { class: "form-field form-field--full" }, Re = { class: "modal__footer" }, O = /*#__PURE__*/ c(/* @__PURE__ */ _({
	__name: "InviteLinksPage",
	props: { client: {} },
	setup(e) {
		let c = se("phlixConfig", null), _ = [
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
		], O = [{
			value: "read",
			label: "Read"
		}, {
			value: "readwrite",
			label: "Read/Write"
		}], k = e.client ?? t, A = new pe(k), ze = new me(k), Be = new he(k), j = ee(), M = y([]), N = y([]), P = y(!0), F = y(null), { t: I } = te(), L = y(null), R = y(!1), z = y(!1), B = y(null), V = y(null), H = y(null), U = y(null), W = y("read"), G = y(1), K = y(604800), q = y([]), J = y(!1), Y = y(null), Ve = u(() => {
			let e = /* @__PURE__ */ new Map();
			for (let t of N.value) t.serverId && e.set(t.serverId, t.serverName ?? t.serverId);
			return e;
		}), He = u(() => {
			let e = /* @__PURE__ */ new Map();
			for (let t of q.value) e.set(t.id, t.name);
			return e;
		}), Ue = u(() => N.value.filter((e) => !!e.serverId).map((e) => ({
			value: e.serverId,
			label: e.serverName ?? e.serverId
		}))), We = u(() => [{
			value: "",
			label: "All libraries"
		}, ...q.value.map((e) => ({
			value: e.id,
			label: e.name
		}))]);
		async function X(e = !1) {
			e && (P.value = !0), F.value = null;
			try {
				let e = await A.list();
				M.value = e.invite_links ?? [];
			} catch (e) {
				F.value = n(e, "Failed to load invite links.", c?.locale), j.error(F.value);
			} finally {
				e && (P.value = !1);
			}
		}
		async function Ge() {
			try {
				let e = await ze.list();
				N.value = e.servers ?? [];
			} catch (e) {
				j.error(n(e, "Failed to load servers.", c?.locale));
			}
		}
		async function Ke(e) {
			J.value = !0, U.value = null;
			try {
				let t = await Be.listByServer(e);
				q.value = t.libraries ?? [];
			} catch (e) {
				j.error(n(e, "Failed to load libraries.", c?.locale));
			} finally {
				J.value = !1;
			}
		}
		async function qe() {
			if (!H.value) j.error("Select a server.");
			else {
				z.value = !0;
				try {
					let e = await A.create({
						server_id: H.value,
						library_id: U.value || null,
						permission: W.value,
						max_uses: G.value,
						expires_in: K.value
					});
					B.value = e;
					try {
						await navigator.clipboard.writeText(e.url), j.success("Invite link created and copied to clipboard.");
					} catch {
						j.success("Invite link created.");
					}
					await X();
				} catch (e) {
					j.error(n(e, "Failed to create invite link.", c?.locale));
				} finally {
					z.value = !1;
				}
			}
		}
		async function Je(e) {
			try {
				await A.revoke(e), j.success(I("invite.revoked")), await X();
			} catch (e) {
				j.error(n(e, I("invite.revokeFailed"), c?.locale));
			} finally {
				L.value = null;
			}
		}
		async function Ye() {
			let e = L.value;
			e !== null && await Je(e);
		}
		async function Xe(e) {
			if (e.url !== null) {
				Y.value = e.id;
				try {
					await navigator.clipboard.writeText(e.url), j.success(I("invite.linkCopied"));
				} catch {
					j.error(I("invite.linkCopyFailed"));
				} finally {
					Y.value = null;
				}
			}
		}
		async function Ze() {
			if (B.value) {
				V.value = "url";
				try {
					await navigator.clipboard.writeText(B.value.url), j.success(I("invite.urlCopied"));
				} catch {
					j.error(I("invite.urlCopyFailed"));
				} finally {
					V.value = null;
				}
			}
		}
		async function Qe() {
			let e = B.value?.token;
			if (e) {
				V.value = "token";
				try {
					await navigator.clipboard.writeText(e), j.success(I("invite.tokenCopied"));
				} catch {
					j.error(I("invite.tokenCopyFailed"));
				} finally {
					V.value = null;
				}
			}
		}
		async function $e() {
			$(), R.value = !0, await Ge();
		}
		function Z() {
			R.value = !1, $();
		}
		let Q = y(null);
		re(Q, R, { onEscape: () => (Z(), !0) });
		function $() {
			B.value = null, V.value = null, H.value = null, U.value = null, W.value = "read", G.value = 1, K.value = 604800, q.value = [];
		}
		function et(e) {
			e ? Ke(String(e)) : (q.value = [], U.value = null);
		}
		function tt(e) {
			return Ve.value.get(e) ?? e;
		}
		function nt(e) {
			return e === null ? "All libraries" : He.value.get(e) ?? e;
		}
		function rt(e) {
			return e === null ? "Never" : (/* @__PURE__ */ new Date(e * 1e3)).toLocaleDateString();
		}
		function it(e, t) {
			return t === 0 ? `${e} / Unlimited` : `${e} / ${t}`;
		}
		function at(e) {
			switch (e) {
				case "read": return "info";
				case "readwrite": return "success";
				default: return "neutral";
			}
		}
		return ce(() => X(!0)), (e, t) => (v(), p("section", ge, [
			m("header", _e, [t[8] ||= m("div", { class: "invite-links__head-text" }, [m("h1", {
				id: "invite-links-heading",
				class: "invite-links__title"
			}, "Invite links"), m("p", { class: "invite-links__subtitle" }, "Create and manage invite links for sharing access to your servers.")], -1), g(r, {
				variant: "solid",
				size: "md",
				"left-icon": "plus",
				onClick: $e
			}, {
				default: S(() => [...t[7] ||= [h(" New invite ", -1)]]),
				_: 1
			})]),
			g(ae, {
				links: x(o)["invite-links"].links,
				details: x(o)["invite-links"].details
			}, {
				default: S(() => [...t[9] ||= [
					h(" Give someone access to a library on one of your servers by sending them a URL. ", -1),
					m("strong", null, "New invite", -1),
					h(" creates a link scoped to a server and permission, with an optional use limit and expiry. ", -1),
					m("strong", null, "Revoke", -1),
					h(" disables a link immediately. ", -1)
				]]),
				_: 1
			}, 8, ["links", "details"]),
			P.value ? (v(), p("div", ve, [
				g(i, {
					variant: "rect",
					height: "120px"
				}),
				g(i, {
					variant: "rect",
					height: "120px"
				}),
				g(i, {
					variant: "rect",
					height: "120px"
				})
			])) : F.value ? (v(), d(a, {
				key: 1,
				icon: "alert",
				title: "Couldn’t load invite links",
				description: F.value
			}, {
				actions: S(() => [g(r, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: t[0] ||= (e) => X(!0)
				}, {
					default: S(() => [...t[10] ||= [h("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : M.value.length === 0 ? (v(), d(a, {
				key: 2,
				icon: "bookmark-plus",
				title: "No invite links",
				description: "Create an invite link to share access to your servers and libraries."
			})) : (v(), p("div", ye, [(v(!0), p(l, null, le(M.value, (e) => (v(), p("article", {
				key: e.id,
				class: "invite-link-card"
			}, [m("div", be, [m("div", xe, [
				m("span", Se, b(tt(e.server_id)), 1),
				t[11] ||= m("span", { class: "invite-link-card__separator" }, "›", -1),
				m("span", Ce, b(nt(e.library_id)), 1)
			]), m("div", we, [
				g(ie, { tone: at(e.permission) }, {
					default: S(() => [h(b(e.permission), 1)]),
					_: 2
				}, 1032, ["tone"]),
				m("span", Te, b(it(e.use_count, e.max_uses)) + " uses", 1),
				t[12] ||= m("span", { class: "invite-link-card__divider" }, "·", -1),
				m("span", Ee, " Expires " + b(rt(e.expires_at)), 1)
			])]), m("div", De, [e.url ? (v(), d(r, {
				key: 0,
				variant: "ghost",
				size: "sm",
				loading: Y.value === e.id,
				onClick: (t) => Xe(e)
			}, {
				default: S(() => [...t[13] ||= [h(" Copy URL ", -1)]]),
				_: 1
			}, 8, ["loading", "onClick"])) : (v(), p("span", C, "URL shown only at creation")), g(r, {
				variant: "ghost",
				size: "sm",
				onClick: (t) => L.value = e.id
			}, {
				default: S(() => [...t[14] ||= [h(" Revoke ", -1)]]),
				_: 1
			}, 8, ["onClick"])])]))), 128))])),
			(v(), d(oe, { to: "body" }, [R.value ? (v(), p("div", {
				key: 0,
				class: "modal-backdrop",
				onClick: fe(Z, ["self"])
			}, [m("div", {
				ref_key: "createModalEl",
				ref: Q,
				class: "modal",
				role: "dialog",
				"aria-modal": "true",
				"aria-labelledby": "create-modal-title"
			}, [
				m("header", { class: "modal__header" }, [t[16] ||= m("h2", {
					id: "create-modal-title",
					class: "modal__title"
				}, "New invite link", -1), m("button", {
					type: "button",
					class: "modal__close",
					"aria-label": "Close",
					onClick: Z
				}, [...t[15] ||= [m("svg", {
					width: "20",
					height: "20",
					viewBox: "0 0 24 24",
					fill: "none",
					stroke: "currentColor",
					"stroke-width": "2"
				}, [m("path", { d: "M18 6L6 18M6 6l12 12" })], -1)]])]),
				m("div", w, [B.value ? (v(), p("div", T, [
					t[21] ||= m("p", {
						class: "invite-result__warning",
						role: "alert"
					}, [m("strong", null, "This is shown only once."), h(" The hub keeps just a one-way hash of the secret — once you close this dialog the URL can never be recovered. Copy it now and store it somewhere safe. ")], -1),
					m("div", E, [t[18] ||= m("span", {
						class: "form-label",
						id: "created-url-label"
					}, "Invite URL", -1), m("div", Oe, [m("code", ke, b(B.value.url), 1), g(r, {
						variant: "ghost",
						size: "sm",
						loading: V.value === "url",
						onClick: Ze
					}, {
						default: S(() => [...t[17] ||= [h(" Copy ", -1)]]),
						_: 1
					}, 8, ["loading"])])]),
					B.value.token ? (v(), p("div", Ae, [t[20] ||= m("span", {
						class: "form-label",
						id: "created-token-label"
					}, "Secret token", -1), m("div", je, [m("code", Me, b(B.value.token), 1), g(r, {
						variant: "ghost",
						size: "sm",
						loading: V.value === "token",
						onClick: Qe
					}, {
						default: S(() => [...t[19] ||= [h(" Copy ", -1)]]),
						_: 1
					}, 8, ["loading"])])])) : f("", !0)
				])) : (v(), p("div", D, [
					m("div", Ne, [t[22] ||= m("label", {
						class: "form-label",
						for: "server-select"
					}, [h("Server "), m("span", { class: "form-required" }, "*")], -1), g(s, {
						id: "server-select",
						modelValue: H.value,
						"onUpdate:modelValue": t[1] ||= (e) => H.value = e,
						options: Ue.value,
						placeholder: "Select a server",
						onChange: et
					}, null, 8, ["modelValue", "options"])]),
					m("div", Pe, [t[23] ||= m("label", {
						class: "form-label",
						for: "library-select"
					}, "Library", -1), g(s, {
						id: "library-select",
						modelValue: U.value,
						"onUpdate:modelValue": t[2] ||= (e) => U.value = e,
						options: We.value,
						disabled: !H.value || J.value,
						placeholder: J.value ? "Loading…" : "All libraries"
					}, null, 8, [
						"modelValue",
						"options",
						"disabled",
						"placeholder"
					])]),
					m("div", Fe, [t[24] ||= m("label", {
						class: "form-label",
						for: "permission-select"
					}, "Permission", -1), g(s, {
						id: "permission-select",
						modelValue: W.value,
						"onUpdate:modelValue": t[3] ||= (e) => W.value = e,
						options: O
					}, null, 8, ["modelValue"])]),
					m("div", Ie, [t[25] ||= m("label", {
						class: "form-label",
						for: "max-uses"
					}, "Max Uses", -1), de(m("input", {
						id: "max-uses",
						"onUpdate:modelValue": t[4] ||= (e) => G.value = e,
						type: "number",
						min: "0",
						class: "form-input"
					}, null, 512), [[
						ue,
						G.value,
						void 0,
						{ number: !0 }
					]])]),
					m("div", Le, [t[26] ||= m("label", {
						class: "form-label",
						for: "expires-select"
					}, "Expires In", -1), g(s, {
						id: "expires-select",
						modelValue: K.value,
						"onUpdate:modelValue": t[5] ||= (e) => K.value = e,
						options: _
					}, null, 8, ["modelValue"])])
				]))]),
				m("footer", Re, [B.value ? (v(), d(r, {
					key: 0,
					variant: "solid",
					size: "md",
					onClick: Z
				}, {
					default: S(() => [...t[27] ||= [h("Done", -1)]]),
					_: 1
				})) : (v(), p(l, { key: 1 }, [g(r, {
					variant: "ghost",
					size: "md",
					onClick: Z
				}, {
					default: S(() => [...t[28] ||= [h("Cancel", -1)]]),
					_: 1
				}), g(r, {
					variant: "solid",
					size: "md",
					loading: z.value,
					disabled: !H.value,
					onClick: qe
				}, {
					default: S(() => [...t[29] ||= [h(" Create invite ", -1)]]),
					_: 1
				}, 8, ["loading", "disabled"])], 64))])
			], 512)])) : f("", !0)])),
			g(ne, {
				open: L.value !== null,
				message: x(I)("invite.revokeConfirm"),
				"confirm-label": x(I)("invite.revokeLabel"),
				danger: "",
				"onUpdate:open": t[6] ||= (e) => {
					e || (L.value = null);
				},
				onConfirm: Ye
			}, null, 8, [
				"open",
				"message",
				"confirm-label"
			])
		]));
	}
}), [["__scopeId", "data-v-9434df56"]]);
export { O as default };

//# sourceMappingURL=InviteLinksPage-VzeZ0y6K.js.map