import { F as e, L as t, i as ee } from "./client-CUJH-9ca.js";
import { t as te } from "./useToastStore-C4gUSEOn.js";
import { n as ne } from "./useMessages-ToYaSjFX.js";
import { t as re } from "./ConfirmDialog-DG4AvfRS.js";
import { i as ie } from "./useFocusTrap-BqEcSVwv.js";
import { t as ae } from "./Badge-DFbUExY4.js";
import { t as n } from "./Button-Cw7aBDq5.js";
import { t as r } from "./Skeleton-D_aTkTGr.js";
import { t as i } from "./EmptyState-Cz57Fqfn.js";
import { t as oe } from "./PageHint-7S_d7nxC.js";
import { t as a } from "./hubHelpLinks-BNMhK6oW.js";
import { t as o } from "./Select-CP6rhuYs.js";
import { f as s } from "./messages-Ca6dwCDv.js";
import { Fragment as c, Teleport as se, computed as l, createBlock as u, createCommentVNode as d, createElementBlock as f, createElementVNode as p, createTextVNode as m, createVNode as h, defineComponent as g, onMounted as ce, openBlock as _, ref as v, renderList as le, toDisplayString as y, unref as b, vModelText as ue, withCtx as x, withDirectives as de, withModifiers as fe } from "vue";
// src/api/invite-links.ts
var pe = class {
	constructor(e) {
		t(this, "client", void 0), this.client = e;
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
	constructor(e) {
		t(this, "client", void 0), this.client = e;
	}
	list() {
		return this.client.get("/api/v1/me/servers");
	}
}, he = class {
	constructor(e) {
		t(this, "client", void 0), this.client = e;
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
}, be = { class: "invite-link-card__main" }, xe = { class: "invite-link-card__names" }, Se = { class: "invite-link-card__server" }, Ce = { class: "invite-link-card__library" }, we = { class: "invite-link-card__meta" }, Te = { class: "invite-link-card__uses" }, Ee = { class: "invite-link-card__expires" }, S = { class: "invite-link-card__actions" }, C = {
	key: 1,
	class: "invite-link-card__secret-note"
}, w = { class: "modal__body" }, T = {
	key: 0,
	class: "invite-result"
}, E = { class: "form-field form-field--full" }, D = { class: "invite-result__row" }, De = {
	class: "invite-result__value",
	"data-testid": "created-url"
}, Oe = {
	key: 0,
	class: "form-field form-field--full"
}, ke = { class: "invite-result__row" }, Ae = {
	class: "invite-result__value invite-result__value--token",
	"data-testid": "created-token"
}, je = {
	key: 1,
	class: "form-grid"
}, O = { class: "form-field" }, Me = { class: "form-field" }, Ne = { class: "form-field" }, Pe = { class: "form-field" }, Fe = { class: "form-field form-field--full" }, Ie = { class: "modal__footer" }, k = /*#__PURE__*/ s(/* @__PURE__ */ g({
	__name: "InviteLinksPage",
	props: { client: {} },
	setup(t) {
		let s = [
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
		], g = [{
			value: "read",
			label: "Read"
		}, {
			value: "readwrite",
			label: "Read/Write"
		}], k = t.client ?? ee, A = new pe(k), Le = new me(k), Re = new he(k), j = te(), M = v([]), N = v([]), P = v(!0), F = v(null), { t: I } = ne(), L = v(null), R = v(!1), z = v(!1), B = v(null), V = v(null), H = v(null), U = v(null), W = v("read"), G = v(1), K = v(604800), q = v([]), J = v(!1), Y = v(null), ze = l(() => {
			let e = /* @__PURE__ */ new Map();
			for (let t of N.value) t.serverId && e.set(t.serverId, t.serverName ?? t.serverId);
			return e;
		}), Be = l(() => {
			let e = /* @__PURE__ */ new Map();
			for (let t of q.value) e.set(t.id, t.name);
			return e;
		}), Ve = l(() => N.value.filter((e) => !!e.serverId).map((e) => ({
			value: e.serverId,
			label: e.serverName ?? e.serverId
		}))), He = l(() => [{
			value: "",
			label: "All libraries"
		}, ...q.value.map((e) => ({
			value: e.id,
			label: e.name
		}))]);
		async function X(t = !1) {
			t && (P.value = !0), F.value = null;
			try {
				let e = await A.list();
				M.value = e.invite_links ?? [];
			} catch (t) {
				F.value = e(t, "Failed to load invite links."), j.error(F.value);
			} finally {
				t && (P.value = !1);
			}
		}
		async function Ue() {
			try {
				let e = await Le.list();
				N.value = e.servers ?? [];
			} catch (t) {
				j.error(e(t, "Failed to load servers."));
			}
		}
		async function We(t) {
			J.value = !0, U.value = null;
			try {
				let e = await Re.listByServer(t);
				q.value = e.libraries ?? [];
			} catch (t) {
				j.error(e(t, "Failed to load libraries."));
			} finally {
				J.value = !1;
			}
		}
		async function Ge() {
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
				} catch (t) {
					j.error(e(t, "Failed to create invite link."));
				} finally {
					z.value = !1;
				}
			}
		}
		async function Ke(t) {
			try {
				await A.revoke(t), j.success(I("invite.revoked")), await X();
			} catch (t) {
				j.error(e(t, I("invite.revokeFailed")));
			} finally {
				L.value = null;
			}
		}
		async function qe() {
			let e = L.value;
			e !== null && await Ke(e);
		}
		async function Je(e) {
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
		async function Ye() {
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
		async function Xe() {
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
		async function Ze() {
			$(), R.value = !0, await Ue();
		}
		function Z() {
			R.value = !1, $();
		}
		let Q = v(null);
		ie(Q, R, { onEscape: () => (Z(), !0) });
		function $() {
			B.value = null, V.value = null, H.value = null, U.value = null, W.value = "read", G.value = 1, K.value = 604800, q.value = [];
		}
		function Qe(e) {
			e ? We(String(e)) : (q.value = [], U.value = null);
		}
		function $e(e) {
			return ze.value.get(e) ?? e;
		}
		function et(e) {
			return e === null ? "All libraries" : Be.value.get(e) ?? e;
		}
		function tt(e) {
			return e === null ? "Never" : (/* @__PURE__ */ new Date(e * 1e3)).toLocaleDateString();
		}
		function nt(e, t) {
			return t === 0 ? `${e} / Unlimited` : `${e} / ${t}`;
		}
		function rt(e) {
			switch (e) {
				case "read": return "info";
				case "readwrite": return "success";
				default: return "neutral";
			}
		}
		return ce(() => X(!0)), (e, t) => (_(), f("section", ge, [
			p("header", _e, [t[8] ||= p("div", { class: "invite-links__head-text" }, [p("h1", {
				id: "invite-links-heading",
				class: "invite-links__title"
			}, "Invite links"), p("p", { class: "invite-links__subtitle" }, "Create and manage invite links for sharing access to your servers.")], -1), h(n, {
				variant: "solid",
				size: "md",
				"left-icon": "plus",
				onClick: Ze
			}, {
				default: x(() => [...t[7] ||= [m(" New invite ", -1)]]),
				_: 1
			})]),
			h(oe, {
				links: b(a)["invite-links"].links,
				details: b(a)["invite-links"].details
			}, {
				default: x(() => [...t[9] ||= [
					m(" Give someone access to a library on one of your servers by sending them a URL. ", -1),
					p("strong", null, "New invite", -1),
					m(" creates a link scoped to a server and permission, with an optional use limit and expiry. ", -1),
					p("strong", null, "Revoke", -1),
					m(" disables a link immediately. ", -1)
				]]),
				_: 1
			}, 8, ["links", "details"]),
			P.value ? (_(), f("div", ve, [
				h(r, {
					variant: "rect",
					height: "120px"
				}),
				h(r, {
					variant: "rect",
					height: "120px"
				}),
				h(r, {
					variant: "rect",
					height: "120px"
				})
			])) : F.value ? (_(), u(i, {
				key: 1,
				icon: "alert",
				title: "Couldn’t load invite links",
				description: F.value
			}, {
				actions: x(() => [h(n, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: t[0] ||= (e) => X(!0)
				}, {
					default: x(() => [...t[10] ||= [m("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : M.value.length === 0 ? (_(), u(i, {
				key: 2,
				icon: "bookmark-plus",
				title: "No invite links",
				description: "Create an invite link to share access to your servers and libraries."
			})) : (_(), f("div", ye, [(_(!0), f(c, null, le(M.value, (e) => (_(), f("article", {
				key: e.id,
				class: "invite-link-card"
			}, [p("div", be, [p("div", xe, [
				p("span", Se, y($e(e.server_id)), 1),
				t[11] ||= p("span", { class: "invite-link-card__separator" }, "›", -1),
				p("span", Ce, y(et(e.library_id)), 1)
			]), p("div", we, [
				h(ae, { tone: rt(e.permission) }, {
					default: x(() => [m(y(e.permission), 1)]),
					_: 2
				}, 1032, ["tone"]),
				p("span", Te, y(nt(e.use_count, e.max_uses)) + " uses", 1),
				t[12] ||= p("span", { class: "invite-link-card__divider" }, "·", -1),
				p("span", Ee, " Expires " + y(tt(e.expires_at)), 1)
			])]), p("div", S, [e.url ? (_(), u(n, {
				key: 0,
				variant: "ghost",
				size: "sm",
				loading: Y.value === e.id,
				onClick: (t) => Je(e)
			}, {
				default: x(() => [...t[13] ||= [m(" Copy URL ", -1)]]),
				_: 1
			}, 8, ["loading", "onClick"])) : (_(), f("span", C, "URL shown only at creation")), h(n, {
				variant: "ghost",
				size: "sm",
				onClick: (t) => L.value = e.id
			}, {
				default: x(() => [...t[14] ||= [m(" Revoke ", -1)]]),
				_: 1
			}, 8, ["onClick"])])]))), 128))])),
			(_(), u(se, { to: "body" }, [R.value ? (_(), f("div", {
				key: 0,
				class: "modal-backdrop",
				onClick: fe(Z, ["self"])
			}, [p("div", {
				ref_key: "createModalEl",
				ref: Q,
				class: "modal",
				role: "dialog",
				"aria-modal": "true",
				"aria-labelledby": "create-modal-title"
			}, [
				p("header", { class: "modal__header" }, [t[16] ||= p("h2", {
					id: "create-modal-title",
					class: "modal__title"
				}, "New invite link", -1), p("button", {
					type: "button",
					class: "modal__close",
					"aria-label": "Close",
					onClick: Z
				}, [...t[15] ||= [p("svg", {
					width: "20",
					height: "20",
					viewBox: "0 0 24 24",
					fill: "none",
					stroke: "currentColor",
					"stroke-width": "2"
				}, [p("path", { d: "M18 6L6 18M6 6l12 12" })], -1)]])]),
				p("div", w, [B.value ? (_(), f("div", T, [
					t[21] ||= p("p", {
						class: "invite-result__warning",
						role: "alert"
					}, [p("strong", null, "This is shown only once."), m(" The hub keeps just a one-way hash of the secret — once you close this dialog the URL can never be recovered. Copy it now and store it somewhere safe. ")], -1),
					p("div", E, [t[18] ||= p("span", {
						class: "form-label",
						id: "created-url-label"
					}, "Invite URL", -1), p("div", D, [p("code", De, y(B.value.url), 1), h(n, {
						variant: "ghost",
						size: "sm",
						loading: V.value === "url",
						onClick: Ye
					}, {
						default: x(() => [...t[17] ||= [m(" Copy ", -1)]]),
						_: 1
					}, 8, ["loading"])])]),
					B.value.token ? (_(), f("div", Oe, [t[20] ||= p("span", {
						class: "form-label",
						id: "created-token-label"
					}, "Secret token", -1), p("div", ke, [p("code", Ae, y(B.value.token), 1), h(n, {
						variant: "ghost",
						size: "sm",
						loading: V.value === "token",
						onClick: Xe
					}, {
						default: x(() => [...t[19] ||= [m(" Copy ", -1)]]),
						_: 1
					}, 8, ["loading"])])])) : d("", !0)
				])) : (_(), f("div", je, [
					p("div", O, [t[22] ||= p("label", {
						class: "form-label",
						for: "server-select"
					}, [m("Server "), p("span", { class: "form-required" }, "*")], -1), h(o, {
						id: "server-select",
						modelValue: H.value,
						"onUpdate:modelValue": t[1] ||= (e) => H.value = e,
						options: Ve.value,
						placeholder: "Select a server",
						onChange: Qe
					}, null, 8, ["modelValue", "options"])]),
					p("div", Me, [t[23] ||= p("label", {
						class: "form-label",
						for: "library-select"
					}, "Library", -1), h(o, {
						id: "library-select",
						modelValue: U.value,
						"onUpdate:modelValue": t[2] ||= (e) => U.value = e,
						options: He.value,
						disabled: !H.value || J.value,
						placeholder: J.value ? "Loading…" : "All libraries"
					}, null, 8, [
						"modelValue",
						"options",
						"disabled",
						"placeholder"
					])]),
					p("div", Ne, [t[24] ||= p("label", {
						class: "form-label",
						for: "permission-select"
					}, "Permission", -1), h(o, {
						id: "permission-select",
						modelValue: W.value,
						"onUpdate:modelValue": t[3] ||= (e) => W.value = e,
						options: g
					}, null, 8, ["modelValue"])]),
					p("div", Pe, [t[25] ||= p("label", {
						class: "form-label",
						for: "max-uses"
					}, "Max Uses", -1), de(p("input", {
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
					p("div", Fe, [t[26] ||= p("label", {
						class: "form-label",
						for: "expires-select"
					}, "Expires In", -1), h(o, {
						id: "expires-select",
						modelValue: K.value,
						"onUpdate:modelValue": t[5] ||= (e) => K.value = e,
						options: s
					}, null, 8, ["modelValue"])])
				]))]),
				p("footer", Ie, [B.value ? (_(), u(n, {
					key: 0,
					variant: "solid",
					size: "md",
					onClick: Z
				}, {
					default: x(() => [...t[27] ||= [m("Done", -1)]]),
					_: 1
				})) : (_(), f(c, { key: 1 }, [h(n, {
					variant: "ghost",
					size: "md",
					onClick: Z
				}, {
					default: x(() => [...t[28] ||= [m("Cancel", -1)]]),
					_: 1
				}), h(n, {
					variant: "solid",
					size: "md",
					loading: z.value,
					disabled: !H.value,
					onClick: Ge
				}, {
					default: x(() => [...t[29] ||= [m(" Create invite ", -1)]]),
					_: 1
				}, 8, ["loading", "disabled"])], 64))])
			], 512)])) : d("", !0)])),
			h(re, {
				open: L.value !== null,
				message: b(I)("invite.revokeConfirm"),
				"confirm-label": b(I)("invite.revokeLabel"),
				danger: "",
				"onUpdate:open": t[6] ||= (e) => {
					e || (L.value = null);
				},
				onConfirm: qe
			}, null, 8, [
				"open",
				"message",
				"confirm-label"
			])
		]));
	}
}), [["__scopeId", "data-v-85f1ad34"]]);
export { k as default };

//# sourceMappingURL=InviteLinksPage-U-ZQYA4m.js.map