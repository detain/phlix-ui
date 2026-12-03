import { t as e } from "./rolldown-runtime-CGnMp29N.js";
import { n as t } from "./useApiBase-DXTBY90j.js";
import { t as n } from "./client-B9-TpTBU.js";
import { t as r } from "./EmptyState-Cz57Fqfn.js";
import { t as i } from "./Spinner-Ddx9twB8.js";
import { t as a } from "./Button-Cw7aBDq5.js";
import { t as o } from "./ConfirmDialog-DG4AvfRS.js";
import { d as s, f as c } from "./messages-Ca6dwCDv.js";
import { t as l } from "./useToastStore-C4gUSEOn.js";
import { t as u } from "./useAuthStore-DOAQ3oEU.js";
import { n as d } from "./useMessages-ToYaSjFX.js";
import { r as f } from "./wireErrors-C0vJmH98.js";
import { Fragment as p, createBlock as m, createCommentVNode as h, createElementBlock as g, createElementVNode as _, createStaticVNode as v, createTextVNode as y, createVNode as b, defineComponent as x, inject as S, onMounted as C, openBlock as w, ref as T, renderList as E, toDisplayString as D, vModelRadio as O, vModelText as k, withCtx as A, withDirectives as j } from "vue";
// src/pages/SecuritySettingsPage.vue?vue&type=script&setup=true&lang.ts
var M = { class: "security-settings-page" }, ee = { class: "security-settings-page__card" }, te = { class: "security-settings-page__card-body" }, ne = {
	key: 3,
	class: "credentials-list"
}, re = { class: "credential-item__icon" }, ie = { class: "credential-item__info" }, ae = { class: "credential-item__id" }, oe = { class: "credential-item__meta" }, se = { class: "security-settings-page__card-footer" }, ce = { class: "register-form" }, le = { class: "register-form__field" }, ue = { class: "register-form__choice" }, de = { class: "register-form__segments" }, fe = ["value"], N = {
	key: 0,
	class: "security-settings-page__status",
	role: "status"
}, P = /*@__PURE__*/ x({
	__name: "SecuritySettingsPage",
	setup(e) {
		let c = [
			{
				value: "auto",
				label: "Let device decide"
			},
			{
				value: "platform",
				label: "Device passkey"
			},
			{
				value: "cross-platform",
				label: "Security key"
			}
		], x = t(), P = l(), F = u(), { t: I } = d(), L = S("phlixConfig", null);
		function R() {
			return new n({ baseUrl: x.value });
		}
		let z = T([]), B = T(!0), V = T(null), H = T(!1), U = T(null), W = T(""), G = T("auto"), K = T(null), q = T({});
		function J() {
			let e = F.user?.id;
			return e ? `phlix.passkey-meta.${e}` : "phlix.passkey-meta";
		}
		function pe(e) {
			if (typeof e != "object" || !e || Array.isArray(e)) return !1;
			let t = e;
			return !("nickname" in t && typeof t.nickname != "string" || "attachment" in t && t.attachment !== "platform" && t.attachment !== "cross-platform");
		}
		function me() {
			try {
				let e = localStorage.getItem(J()), t = e ? JSON.parse(e) : {}, n = typeof t == "object" && t && !Array.isArray(t) ? t : {}, r = {};
				for (let [e, t] of Object.entries(n)) pe(t) && (r[e] = t);
				q.value = r;
			} catch {
				q.value = {};
			}
		}
		function he(e, t) {
			q.value = {
				...q.value,
				[e]: t
			};
			try {
				localStorage.setItem(J(), JSON.stringify(q.value));
			} catch {}
		}
		function ge(e) {
			if (!(e in q.value)) return;
			let t = { ...q.value };
			delete t[e], q.value = t;
			try {
				localStorage.setItem(J(), JSON.stringify(t));
			} catch {}
		}
		function Y(e) {
			return q.value[e];
		}
		function X(e) {
			return Y(e.credential_id)?.nickname || `${e.credential_id.substring(0, 20)}…`;
		}
		function Z(e) {
			if (e.device_type === "platform" || e.device_type === "cross-platform") return e.device_type;
			let t = Y(e.credential_id)?.attachment;
			return t === "platform" || t === "cross-platform" ? t : null;
		}
		function _e(e) {
			return (/* @__PURE__ */ new Date(e * 1e3)).toLocaleDateString(void 0, {
				year: "numeric",
				month: "short",
				day: "numeric"
			});
		}
		function ve(e) {
			return e === "platform" ? "monitor" : "key";
		}
		function ye(e) {
			return e === "platform" ? "Platform authenticator" : e === "cross-platform" ? "Security key" : "Passkey";
		}
		async function Q() {
			B.value = !0, V.value = null;
			try {
				let e = await R().get("/api/v1/me/webauthn/credentials");
				z.value = e.credentials ?? [];
			} catch (e) {
				V.value = f(e, "Failed to load credentials", L?.locale);
			} finally {
				B.value = !1;
			}
		}
		let $ = T(null);
		function be(e) {
			$.value = e;
		}
		async function xe() {
			let e = $.value;
			if ($.value = null, e) {
				U.value = e;
				try {
					await R().delete(`/api/v1/me/webauthn/credentials/${encodeURIComponent(e)}`), ge(e), P.success("Passkey deleted."), await Q();
				} catch (e) {
					P.error(f(e, "Failed to delete passkey", L?.locale));
				} finally {
					U.value = null;
				}
			}
		}
		async function Se() {
			H.value = !0, K.value = null;
			try {
				let e = R(), t = await e.post("/api/v1/auth/webauthn/register/options", {}), n = t.user.name ?? F.user?.username ?? F.user?.email ?? "phlix user", r = t.user.displayName ?? F.user?.name ?? F.user?.username ?? n, i = {
					challenge: Uint8Array.from(atob(t.challenge), (e) => e.charCodeAt(0)),
					rp: { name: "PHLIX" },
					pubKeyCredParams: [{
						type: "public-key",
						alg: -7
					}, {
						type: "public-key",
						alg: -257
					}],
					user: {
						id: Uint8Array.from(atob(t.user.id), (e) => e.charCodeAt(0)),
						name: n,
						displayName: r
					},
					excludeCredentials: t.excludeCredentials?.map((e) => ({
						id: Uint8Array.from(atob(e.id), (e) => e.charCodeAt(0)),
						type: "public-key"
					})),
					timeout: 6e4,
					attestation: "none",
					authenticatorSelection: {
						...G.value === "auto" ? {} : { authenticatorAttachment: G.value },
						residentKey: "preferred",
						userVerification: "preferred"
					}
				}, a = await navigator.credentials.create({ publicKey: i });
				if (!a) throw Error(I("settings.passkeyNotCreated"));
				let o = a.response, s = (e) => {
					let t = e instanceof ArrayBuffer ? new Uint8Array(e) : new Uint8Array(e.buffer, e.byteOffset, e.byteLength), n = "";
					for (let e = 0; e < t.length; e += 32768) n += String.fromCharCode(...t.subarray(e, e + 32768));
					return btoa(n);
				}, c = {
					attestationObject: s(o.attestationObject),
					clientDataJSON: s(o.clientDataJSON),
					transports: o.getTransports ? o.getTransports() : []
				}, l = await e.post("/api/v1/auth/webauthn/register/verify", {
					credential: c,
					challenge: t.challenge
				}), u = W.value.trim();
				l.credential_id && (u || G.value !== "auto") && he(l.credential_id, {
					...u ? { nickname: u } : {},
					...G.value === "auto" ? {} : { attachment: G.value }
				}), W.value = "", K.value = "Passkey registered.", P.success("Passkey registered."), await Q();
			} catch (e) {
				e instanceof Error && e.name === "NotAllowedError" ? K.value = "Registration was cancelled or timed out — try again." : e instanceof Error && (K.value = null, P.error(f(e, "Couldn’t register the passkey.", L?.locale)));
			} finally {
				H.value = !1;
			}
		}
		function Ce() {
			Q();
		}
		return C(() => {
			me(), Q();
		}), (e, t) => (w(), g("div", M, [
			t[9] ||= _("header", { class: "security-settings-page__head" }, [
				_("p", { class: "security-settings-page__eyebrow" }, "Account Security"),
				_("h2", { class: "security-settings-page__title" }, "Passkey settings"),
				_("p", { class: "security-settings-page__desc" }, " Manage your passkeys (WebAuthn/FIDO2 credentials) for passwordless login. ")
			], -1),
			_("section", ee, [
				t[8] ||= _("header", { class: "security-settings-page__card-header" }, [_("h2", { class: "security-settings-page__card-title" }, "Registered Passkeys")], -1),
				_("div", te, [B.value ? (w(), m(i, {
					key: 0,
					label: "Loading credentials…"
				})) : V.value ? (w(), m(r, {
					key: 1,
					icon: "alert",
					title: "Couldn’t load passkeys",
					description: V.value
				}, {
					actions: A(() => [b(a, {
						variant: "solid",
						size: "sm",
						"left-icon": "refresh",
						onClick: Ce
					}, {
						default: A(() => [...t[3] ||= [y(" Retry ", -1)]]),
						_: 1
					})]),
					_: 1
				}, 8, ["description"])) : z.value.length === 0 ? (w(), m(r, {
					key: 2,
					icon: "key",
					title: "No passkeys registered",
					description: "Add a passkey to enable passwordless login on your devices."
				})) : (w(), g("ul", ne, [(w(!0), g(p, null, E(z.value, (e) => (w(), g("li", {
					key: e.credential_id,
					class: "credential-item"
				}, [
					_("div", re, [b(s, { name: ve(Z(e)) }, null, 8, ["name"])]),
					_("div", ie, [_("span", ae, D(X(e)), 1), _("span", oe, D(ye(Z(e))) + " · Registered " + D(_e(e.registered_at)), 1)]),
					b(a, {
						variant: "ghost",
						size: "sm",
						class: "credential-item__delete",
						disabled: U.value === e.credential_id,
						onClick: (t) => be(e.credential_id)
					}, {
						default: A(() => [U.value === e.credential_id ? (w(), m(i, {
							key: 0,
							size: "xs"
						})) : (w(), m(s, {
							key: 1,
							name: "trash"
						}))]),
						_: 2
					}, 1032, ["disabled", "onClick"])
				]))), 128))]))]),
				_("footer", se, [
					_("div", ce, [_("label", le, [t[4] ||= _("span", { class: "register-form__label" }, "Nickname (optional)", -1), j(_("input", {
						"onUpdate:modelValue": t[0] ||= (e) => W.value = e,
						type: "text",
						class: "register-form__input",
						placeholder: "e.g. Work laptop",
						maxlength: "60",
						autocomplete: "off"
					}, null, 512), [[k, W.value]])]), _("fieldset", ue, [t[5] ||= _("legend", { class: "register-form__label" }, "Authenticator type", -1), _("div", de, [(w(), g(p, null, E(c, (e) => _("label", {
						key: e.value,
						class: "register-form__segment"
					}, [j(_("input", {
						"onUpdate:modelValue": t[1] ||= (e) => G.value = e,
						type: "radio",
						name: "passkey-attachment",
						value: e.value
					}, null, 8, fe), [[O, G.value]]), _("span", null, D(e.label), 1)])), 64))])])]),
					K.value ? (w(), g("p", N, D(K.value), 1)) : h("", !0),
					b(a, {
						variant: "solid",
						disabled: H.value,
						onClick: Se
					}, {
						default: A(() => [H.value ? (w(), g(p, { key: 0 }, [b(i, {
							size: "xs",
							class: "mr-2"
						}), t[6] ||= y(" Starting… ", -1)], 64)) : (w(), g(p, { key: 1 }, [b(s, {
							name: "plus",
							class: "mr-2"
						}), t[7] ||= y(" Add Passkey ", -1)], 64))]),
						_: 1
					}, 8, ["disabled"])
				])
			]),
			t[10] ||= v("<section class=\"security-settings-page__info\" data-v-f69c7a0f><h3 class=\"security-settings-page__info-title\" data-v-f69c7a0f>What is a passkey?</h3><p data-v-f69c7a0f> A passkey is a FIDO2/WebAuthn credential that allows you to log in securely without a password. It uses public-key cryptography to protect your account from phishing and credential theft attacks. </p></section><section class=\"security-settings-page__notes\" data-v-f69c7a0f><h3 class=\"security-settings-page__notes-title\" data-v-f69c7a0f>Security Notes</h3><ul class=\"security-settings-page__notes-list\" data-v-f69c7a0f><li data-v-f69c7a0f>Passkeys are unique to each device and cannot be reused if lost.</li><li data-v-f69c7a0f>Keep backup codes or alternative login methods in a safe place.</li><li data-v-f69c7a0f>Deleting a passkey is permanent and cannot be undone.</li><li data-v-f69c7a0f>Platform authenticators (like Touch ID or Windows Hello) require the specific device.</li></ul></section>", 2),
			b(o, {
				open: $.value !== null,
				message: "Deleting this passkey is permanent and cannot be undone — devices using it will fall back to your other sign-in methods.",
				"confirm-label": "Delete passkey",
				danger: "",
				"onUpdate:open": t[2] ||= (e) => {
					e || ($.value = null);
				},
				onConfirm: xe
			}, null, 8, ["open"])
		]));
	}
}), F = /* @__PURE__ */ e({ default: () => I }), I = /*#__PURE__*/ c(P, [["__scopeId", "data-v-f69c7a0f"]]);
export { F as n, I as t };

//# sourceMappingURL=SecuritySettingsPage-D9MBMVTI.js.map