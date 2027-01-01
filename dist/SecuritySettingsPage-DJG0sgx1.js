import { t as e } from "./rolldown-runtime-BMBA7GOT.js";
import { Fragment as t, createBlock as n, createCommentVNode as r, createElementBlock as i, createElementVNode as a, createStaticVNode as o, createTextVNode as s, createVNode as c, defineComponent as l, inject as u, onMounted as d, openBlock as f, ref as p, renderList as m, toDisplayString as h, vModelRadio as g, vModelText as ee, withCtx as _, withDirectives as v } from "vue";
import { n as y } from "./useApiBase-BXD5Hbq6.js";
import { t as te } from "./client-Gi6lB8DW.js";
import { t as b } from "./EmptyState-C0b6xKuh.js";
import { t as x } from "./Spinner-i_v90oav.js";
import { t as S } from "./Button-CvISsL1K.js";
import { t as C } from "./ConfirmDialog-MHPUnNQy.js";
import { t as w } from "./Icon-CW9FfPUX.js";
import { t as T } from "./useToastStore-C-q9iRWV.js";
import { r as E } from "./useAuthStore-IAHn3JDC.js";
import { n as D } from "./useMessages-BOWqzxJk.js";
import { r as O } from "./wireErrors-DEq1PSP-.js";
import { t as k } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
// src/pages/SecuritySettingsPage.vue?vue&type=script&setup=true&lang.ts
var ne = { class: "security-settings-page" }, re = { class: "security-settings-page__card" }, ie = { class: "security-settings-page__card-body" }, ae = {
	key: 3,
	class: "credentials-list"
}, oe = { class: "credential-item__icon" }, se = { class: "credential-item__info" }, ce = { class: "credential-item__id" }, le = { class: "credential-item__meta" }, ue = { class: "security-settings-page__card-footer" }, de = { class: "register-form" }, et = { class: "register-form__field" }, A = { class: "register-form__choice" }, j = { class: "register-form__segments" }, M = ["value"], N = {
	key: 0,
	class: "security-settings-page__status",
	role: "status"
}, P = /*@__PURE__*/ l({
	__name: "SecuritySettingsPage",
	setup(e) {
		let l = [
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
		], k = y(), P = T(), F = E(), { t: I } = D(), L = u("phlixConfig", null);
		function R() {
			return new te({ baseUrl: k.value });
		}
		let z = p([]), B = p(!0), V = p(null), H = p(!1), U = p(null), W = p(""), G = p("auto"), K = p(null), q = p({});
		function J() {
			let e = F.user?.id;
			return e ? `phlix.passkey-meta.${e}` : null;
		}
		function tt(e) {
			if (typeof e != "object" || !e || Array.isArray(e)) return !1;
			let t = e;
			return !("nickname" in t && typeof t.nickname != "string" || "attachment" in t && t.attachment !== "platform" && t.attachment !== "cross-platform");
		}
		function nt() {
			let e = J();
			if (!e) q.value = {};
			else try {
				let t = localStorage.getItem(e), n = t ? JSON.parse(t) : {}, r = typeof n == "object" && n && !Array.isArray(n) ? n : {}, i = {};
				for (let [e, t] of Object.entries(r)) tt(t) && (i[e] = t);
				q.value = i;
			} catch {
				q.value = {};
			}
		}
		function rt(e, t) {
			q.value = {
				...q.value,
				[e]: t
			};
			let n = J();
			if (n) try {
				localStorage.setItem(n, JSON.stringify(q.value));
			} catch {}
		}
		function it(e) {
			if (!(e in q.value)) return;
			let t = { ...q.value };
			delete t[e], q.value = t;
			let n = J();
			if (n) try {
				localStorage.setItem(n, JSON.stringify(t));
			} catch {}
		}
		function Y(e) {
			return q.value[e];
		}
		function X(e) {
			if (e.device_type === "platform" || e.device_type === "cross-platform") return e.device_type;
			let t = Y(e.credential_id)?.attachment;
			return t === "platform" || t === "cross-platform" ? t : null;
		}
		async function Z() {
			B.value = !0, V.value = null;
			try {
				let e = await R().get("/api/v1/me/webauthn/credentials");
				z.value = e.credentials ?? [];
			} catch (e) {
				V.value = O(e, "Couldn’t load credentials", L?.locale);
			} finally {
				B.value = !1;
			}
		}
		let Q = p(null);
		async function $() {
			let e = Q.value;
			if (Q.value = null, e) {
				U.value = e;
				try {
					await R().delete(`/api/v1/me/webauthn/credentials/${encodeURIComponent(e)}`), it(e), P.success("Passkey deleted."), await Z();
				} catch (e) {
					P.error(O(e, "Couldn’t delete passkey", L?.locale));
				} finally {
					U.value = null;
				}
			}
		}
		async function at() {
			if (!H.value) {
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
					l.credential_id && (u || G.value !== "auto") && rt(l.credential_id, {
						...u ? { nickname: u } : {},
						...G.value === "auto" ? {} : { attachment: G.value }
					}), W.value = "", K.value = "Passkey registered.", P.success("Passkey registered."), await Z();
				} catch (e) {
					e instanceof Error && e.name === "NotAllowedError" ? K.value = "Registration was cancelled or timed out — try again." : (K.value = null, P.error(O(e, "Couldn’t register the passkey.", L?.locale)));
				} finally {
					H.value = !1;
				}
			}
		}
		function ot() {
			Z();
		}
		return d(() => {
			nt(), Z();
		}), (e, u) => (f(), i("div", ne, [
			u[9] ||= a("header", { class: "security-settings-page__head" }, [
				a("p", { class: "security-settings-page__eyebrow" }, "Account security"),
				a("h2", { class: "security-settings-page__title" }, "Passkey settings"),
				a("p", { class: "security-settings-page__desc" }, " Manage your passkeys (WebAuthn/FIDO2 credentials) for passwordless login. ")
			], -1),
			a("section", re, [
				u[8] ||= a("header", { class: "security-settings-page__card-header" }, [a("h2", { class: "security-settings-page__card-title" }, "Registered passkeys")], -1),
				a("div", ie, [B.value ? (f(), n(x, {
					key: 0,
					label: "Loading credentials…"
				})) : V.value ? (f(), n(b, {
					key: 1,
					icon: "alert",
					title: "Couldn’t load passkeys",
					description: V.value,
					role: "alert"
				}, {
					actions: _(() => [c(S, {
						variant: "solid",
						size: "sm",
						"left-icon": "refresh",
						onClick: ot
					}, {
						default: _(() => [...u[3] ||= [s(" Retry ", -1)]]),
						_: 1
					})]),
					_: 1
				}, 8, ["description"])) : z.value.length === 0 ? (f(), n(b, {
					key: 2,
					icon: "key",
					title: "No passkeys registered",
					description: "Add a passkey to enable passwordless login on your devices."
				})) : (f(), i("ul", ae, [(f(!0), i(t, null, m(z.value, (e) => {
					var t;
					return f(), i("li", {
						key: e.credential_id,
						class: "credential-item"
					}, [
						a("div", oe, [c(w, { name: X(e) === "platform" ? "monitor" : "key" }, null, 8, ["name"])]),
						a("div", se, [a("span", ce, h(Y(e.credential_id)?.nickname || `${e.credential_id.substring(0, 20)}…`), 1), a("span", le, h((t = X(e)) === "platform" ? "Platform authenticator" : t === "cross-platform" ? "Security key" : "Passkey") + " · Registered " + h(function(e) {
							return (/* @__PURE__ */ new Date(e * 1e3)).toLocaleDateString(void 0, {
								year: "numeric",
								month: "short",
								day: "numeric"
							});
						}(e.registered_at)), 1)]),
						c(S, {
							variant: "ghost",
							size: "sm",
							class: "credential-item__delete",
							disabled: U.value === e.credential_id,
							onClick: (t) => function(e) {
								Q.value = e;
							}(e.credential_id)
						}, {
							default: _(() => [U.value === e.credential_id ? (f(), n(x, {
								key: 0,
								size: "xs"
							})) : (f(), n(w, {
								key: 1,
								name: "trash"
							}))]),
							_: 2
						}, 1032, ["disabled", "onClick"])
					]);
				}), 128))]))]),
				a("footer", ue, [
					a("div", de, [a("label", et, [u[4] ||= a("span", { class: "register-form__label" }, "Nickname (optional)", -1), v(a("input", {
						"onUpdate:modelValue": u[0] ||= (e) => W.value = e,
						type: "text",
						class: "register-form__input",
						placeholder: "e.g. Work laptop",
						maxlength: "60",
						autocomplete: "off"
					}, null, 512), [[ee, W.value]])]), a("fieldset", A, [u[5] ||= a("legend", { class: "register-form__label" }, "Authenticator type", -1), a("div", j, [(f(), i(t, null, m(l, (e) => a("label", {
						key: e.value,
						class: "register-form__segment"
					}, [v(a("input", {
						"onUpdate:modelValue": u[1] ||= (e) => G.value = e,
						type: "radio",
						name: "passkey-attachment",
						value: e.value
					}, null, 8, M), [[g, G.value]]), a("span", null, h(e.label), 1)])), 64))])])]),
					K.value ? (f(), i("p", N, h(K.value), 1)) : r("", !0),
					c(S, {
						variant: "solid",
						disabled: H.value,
						onClick: at
					}, {
						default: _(() => [H.value ? (f(), i(t, { key: 0 }, [c(x, {
							size: "xs",
							class: "mr-2"
						}), u[6] ||= s(" Starting… ", -1)], 64)) : (f(), i(t, { key: 1 }, [c(w, {
							name: "plus",
							class: "mr-2"
						}), u[7] ||= s(" Add passkey ", -1)], 64))]),
						_: 1
					}, 8, ["disabled"])
				])
			]),
			u[10] ||= o("<section class=\"security-settings-page__info\" data-v-ba08cf72><h3 class=\"security-settings-page__info-title\" data-v-ba08cf72>What is a passkey?</h3><p data-v-ba08cf72> A passkey is a FIDO2/WebAuthn credential that allows you to log in securely without a password. It uses public-key cryptography to protect your account from phishing and credential theft attacks. </p></section><section class=\"security-settings-page__notes\" data-v-ba08cf72><h3 class=\"security-settings-page__notes-title\" data-v-ba08cf72>Security notes</h3><ul class=\"security-settings-page__notes-list\" data-v-ba08cf72><li data-v-ba08cf72>Passkeys are unique to each device and cannot be reused if lost.</li><li data-v-ba08cf72>Keep backup codes or alternative login methods in a safe place.</li><li data-v-ba08cf72>Deleting a passkey is permanent and cannot be undone.</li><li data-v-ba08cf72>Platform authenticators (like Touch ID or Windows Hello) require the specific device.</li></ul></section>", 2),
			c(C, {
				open: Q.value !== null,
				message: "Deleting this passkey is permanent and cannot be undone — devices using it will fall back to your other sign-in methods.",
				"confirm-label": "Delete passkey",
				danger: "",
				"onUpdate:open": u[2] ||= (e) => {
					e || (Q.value = null);
				},
				onConfirm: $
			}, null, 8, ["open"])
		]));
	}
}), F = /* @__PURE__ */ e({ default: () => I }), I = /*#__PURE__*/ k(P, [["__scopeId", "data-v-ba08cf72"]]);
export { F as n, I as t };

//# sourceMappingURL=SecuritySettingsPage-DJG0sgx1.js.map