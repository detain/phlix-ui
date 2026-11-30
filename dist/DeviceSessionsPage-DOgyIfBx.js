import { n as e, t } from "./Icon-55iG1rR7.js";
import { t as n } from "./IconButton-DklI1qDM.js";
import { n as r } from "./useMessages-B25uZ8Y2.js";
import { a as i, b as a, f as o, v as s } from "./usePreferencesStore-DpCTZhsN.js";
import { C as c, E as l, t as u } from "./client-Uq9jxPhg.js";
import { n as d, t as f } from "./useApiBase-DXTBY90j.js";
import { t as p } from "./useAuthStore-ZRHcO-2m.js";
import { t as m } from "./useToastStore-C4gUSEOn.js";
import { t as h } from "./Spinner-CABtt3yM.js";
import { t as g } from "./EmptyState-DjfWh3kt.js";
import { t as _ } from "./Button-BQPTR6UK.js";
import { t as v } from "./ConfirmDialog-B15mtndj.js";
import { r as y } from "./wireErrors-BkDu4Iek.js";
import { Fragment as b, computed as x, createBlock as S, createCommentVNode as C, createElementBlock as w, createElementVNode as T, createStaticVNode as E, createTextVNode as D, createVNode as O, defineComponent as k, inject as A, nextTick as j, onMounted as M, openBlock as N, ref as P, renderList as F, toDisplayString as I, unref as L, vModelRadio as ee, vModelText as R, withCtx as z, withDirectives as B } from "vue";
import { defineStore as V } from "pinia";
// src/api/themes.ts
async function H(e, t) {
	let n = await new u({ baseUrl: e }).get("/api/v1/themes", void 0, t), r = Array.isArray(n.themes) ? n.themes : [], i = [];
	for (let e of r) {
		let t = a(e);
		t !== null && i.push(t);
	}
	return i;
}
// src/stores/useThemesStore.ts
var U = V("themes", () => {
	let e = P([]), t = P(!1), n = P(!1), r = P(null), i = null;
	async function a(a, o = !1) {
		if (a !== null && (!n.value || o)) return i || (t.value = !0, r.value = null, i = (async () => {
			try {
				e.value = await H(a), n.value = !0;
			} catch (e) {
				r.value = l(e, "Failed to load themes");
			} finally {
				t.value = !1, i = null;
			}
		})(), i);
	}
	let s = x(() => e.value.filter((e) => !e.builtIn));
	function c(t) {
		return e.value.find((e) => e.id === t);
	}
	function u(t) {
		return o(t, e.value);
	}
	return {
		items: e,
		loading: t,
		loaded: n,
		error: r,
		pluginThemes: s,
		load: a,
		byId: c,
		styleFor: u
	};
});
// src/api/themeSettings.ts
async function W(e, t) {
	let n = (await new u({ baseUrl: e }).get("/api/v1/users/me/settings", void 0, t))?.settings;
	if (typeof n != "object" || !n) return null;
	let r = n.theme;
	return typeof r == "string" && r !== "" ? r : null;
}
async function G(e, t, n) {
	await new u({ baseUrl: e }).put("/api/v1/users/me/settings", { theme: t }, n);
}
// src/stores/useThemeSyncStore.ts
var K = 1e3, q = V("themeSync", () => {
	let e = i(), t = U(), n = p(), r = P(null), a = P(!1), o = !1, c, l = null, u = 0;
	function d() {
		c !== void 0 && (clearTimeout(c), c = void 0);
	}
	async function f(n) {
		if (!(n === null || o)) {
			o = !0;
			try {
				if (await t.load(n), t.error !== null) return;
				let i = await W(n);
				if (i === null || !(s(i) || t.byId(i) !== void 0)) return;
				r.value = i, e.theme !== i && (e.theme = i);
			} catch {}
		}
	}
	function m(e, t) {
		n.isLoggedIn && (d(), (t !== r.value || u !== 0) && (l = t, c = setTimeout(() => {
			c = void 0;
			let t = l;
			t === null || t === r.value && u === 0 || (u += 1, G(typeof e == "function" ? e() : e, t).then(() => {
				t === l && (r.value = t, a.value = !1);
			}).catch(() => {
				t === l && (a.value = !0);
			}).finally(() => {
				--u;
			}));
		}, K)));
	}
	function h() {
		o = !1, d(), l = null, r.value = null, a.value = !1;
	}
	return {
		serverTheme: r,
		putFailed: a,
		syncFromServer: f,
		queuePut: m,
		endSession: h
	};
}), te = { class: "security-settings-page" }, J = { class: "security-settings-page__card" }, ne = { class: "security-settings-page__card-body" }, re = {
	key: 3,
	class: "credentials-list"
}, ie = { class: "credential-item__icon" }, ae = { class: "credential-item__info" }, oe = { class: "credential-item__id" }, se = { class: "credential-item__meta" }, ce = { class: "security-settings-page__card-footer" }, le = { class: "register-form" }, ue = { class: "register-form__field" }, de = { class: "register-form__choice" }, fe = { class: "register-form__segments" }, pe = ["value"], me = {
	key: 0,
	class: "security-settings-page__status",
	role: "status"
}, he = /*#__PURE__*/ e(/* @__PURE__ */ k({
	__name: "SecuritySettingsPage",
	setup(e) {
		let n = [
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
		], i = d(), a = m(), o = p(), { t: s } = r(), c = A("phlixConfig", null);
		function l() {
			return new u({ baseUrl: i.value });
		}
		let f = P([]), x = P(!0), k = P(null), j = P(!1), L = P(null), V = P(""), H = P("auto"), U = P(null), W = P({});
		function G() {
			let e = o.user?.id;
			return e ? `phlix.passkey-meta.${e}` : "phlix.passkey-meta";
		}
		function K(e) {
			if (typeof e != "object" || !e || Array.isArray(e)) return !1;
			let t = e;
			return !("nickname" in t && typeof t.nickname != "string" || "attachment" in t && t.attachment !== "platform" && t.attachment !== "cross-platform");
		}
		function q() {
			try {
				let e = localStorage.getItem(G()), t = e ? JSON.parse(e) : {}, n = typeof t == "object" && t && !Array.isArray(t) ? t : {}, r = {};
				for (let [e, t] of Object.entries(n)) K(t) && (r[e] = t);
				W.value = r;
			} catch {
				W.value = {};
			}
		}
		function he(e, t) {
			W.value = {
				...W.value,
				[e]: t
			};
			try {
				localStorage.setItem(G(), JSON.stringify(W.value));
			} catch {}
		}
		function Y(e) {
			if (!(e in W.value)) return;
			let t = { ...W.value };
			delete t[e], W.value = t;
			try {
				localStorage.setItem(G(), JSON.stringify(t));
			} catch {}
		}
		function X(e) {
			return W.value[e];
		}
		function ge(e) {
			return X(e.credential_id)?.nickname || `${e.credential_id.substring(0, 20)}…`;
		}
		function Z(e) {
			if (e.device_type === "platform" || e.device_type === "cross-platform") return e.device_type;
			let t = X(e.credential_id)?.attachment;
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
			x.value = !0, k.value = null;
			try {
				let e = await l().get("/api/v1/me/webauthn/credentials");
				f.value = e.credentials ?? [];
			} catch (e) {
				k.value = y(e, "Failed to load credentials", c?.locale);
			} finally {
				x.value = !1;
			}
		}
		let $ = P(null);
		function be(e) {
			$.value = e;
		}
		async function xe() {
			let e = $.value;
			if ($.value = null, e) {
				L.value = e;
				try {
					await l().delete(`/api/v1/me/webauthn/credentials/${encodeURIComponent(e)}`), Y(e), a.success("Passkey deleted."), await Q();
				} catch (e) {
					a.error(y(e, "Failed to delete passkey", c?.locale));
				} finally {
					L.value = null;
				}
			}
		}
		async function Se() {
			j.value = !0, U.value = null;
			try {
				let e = l(), t = await e.post("/api/v1/auth/webauthn/register/options", {}), n = t.user.name ?? o.user?.username ?? o.user?.email ?? "phlix user", r = t.user.displayName ?? o.user?.name ?? o.user?.username ?? n, i = {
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
						...H.value === "auto" ? {} : { authenticatorAttachment: H.value },
						residentKey: "preferred",
						userVerification: "preferred"
					}
				}, c = await navigator.credentials.create({ publicKey: i });
				if (!c) throw Error(s("settings.passkeyNotCreated"));
				let u = c.response, d = (e) => {
					let t = e instanceof ArrayBuffer ? new Uint8Array(e) : new Uint8Array(e.buffer, e.byteOffset, e.byteLength), n = "";
					for (let e = 0; e < t.length; e += 32768) n += String.fromCharCode(...t.subarray(e, e + 32768));
					return btoa(n);
				}, f = {
					attestationObject: d(u.attestationObject),
					clientDataJSON: d(u.clientDataJSON),
					transports: u.getTransports ? u.getTransports() : []
				}, p = await e.post("/api/v1/auth/webauthn/register/verify", {
					credential: f,
					challenge: t.challenge
				}), m = V.value.trim();
				p.credential_id && (m || H.value !== "auto") && he(p.credential_id, {
					...m ? { nickname: m } : {},
					...H.value === "auto" ? {} : { attachment: H.value }
				}), V.value = "", U.value = "Passkey registered.", a.success("Passkey registered."), await Q();
			} catch (e) {
				e instanceof Error && e.name === "NotAllowedError" ? U.value = "Registration was cancelled or timed out — try again." : e instanceof Error && (U.value = null, a.error(y(e, "Couldn’t register the passkey.", c?.locale)));
			} finally {
				j.value = !1;
			}
		}
		function Ce() {
			Q();
		}
		return M(() => {
			q(), Q();
		}), (e, r) => (N(), w("div", te, [
			r[9] ||= T("header", { class: "security-settings-page__head" }, [
				T("p", { class: "security-settings-page__eyebrow" }, "Account Security"),
				T("h2", { class: "security-settings-page__title" }, "Passkey settings"),
				T("p", { class: "security-settings-page__desc" }, " Manage your passkeys (WebAuthn/FIDO2 credentials) for passwordless login. ")
			], -1),
			T("section", J, [
				r[8] ||= T("header", { class: "security-settings-page__card-header" }, [T("h2", { class: "security-settings-page__card-title" }, "Registered Passkeys")], -1),
				T("div", ne, [x.value ? (N(), S(h, {
					key: 0,
					label: "Loading credentials…"
				})) : k.value ? (N(), S(g, {
					key: 1,
					icon: "alert",
					title: "Couldn’t load passkeys",
					description: k.value
				}, {
					actions: z(() => [O(_, {
						variant: "solid",
						size: "sm",
						"left-icon": "refresh",
						onClick: Ce
					}, {
						default: z(() => [...r[3] ||= [D(" Retry ", -1)]]),
						_: 1
					})]),
					_: 1
				}, 8, ["description"])) : f.value.length === 0 ? (N(), S(g, {
					key: 2,
					icon: "key",
					title: "No passkeys registered",
					description: "Add a passkey to enable passwordless login on your devices."
				})) : (N(), w("ul", re, [(N(!0), w(b, null, F(f.value, (e) => (N(), w("li", {
					key: e.credential_id,
					class: "credential-item"
				}, [
					T("div", ie, [O(t, { name: ve(Z(e)) }, null, 8, ["name"])]),
					T("div", ae, [T("span", oe, I(ge(e)), 1), T("span", se, I(ye(Z(e))) + " · Registered " + I(_e(e.registered_at)), 1)]),
					O(_, {
						variant: "ghost",
						size: "sm",
						class: "credential-item__delete",
						disabled: L.value === e.credential_id,
						onClick: (t) => be(e.credential_id)
					}, {
						default: z(() => [L.value === e.credential_id ? (N(), S(h, {
							key: 0,
							size: "xs"
						})) : (N(), S(t, {
							key: 1,
							name: "trash"
						}))]),
						_: 2
					}, 1032, ["disabled", "onClick"])
				]))), 128))]))]),
				T("footer", ce, [
					T("div", le, [T("label", ue, [r[4] ||= T("span", { class: "register-form__label" }, "Nickname (optional)", -1), B(T("input", {
						"onUpdate:modelValue": r[0] ||= (e) => V.value = e,
						type: "text",
						class: "register-form__input",
						placeholder: "e.g. Work laptop",
						maxlength: "60",
						autocomplete: "off"
					}, null, 512), [[R, V.value]])]), T("fieldset", de, [r[5] ||= T("legend", { class: "register-form__label" }, "Authenticator type", -1), T("div", fe, [(N(), w(b, null, F(n, (e) => T("label", {
						key: e.value,
						class: "register-form__segment"
					}, [B(T("input", {
						"onUpdate:modelValue": r[1] ||= (e) => H.value = e,
						type: "radio",
						name: "passkey-attachment",
						value: e.value
					}, null, 8, pe), [[ee, H.value]]), T("span", null, I(e.label), 1)])), 64))])])]),
					U.value ? (N(), w("p", me, I(U.value), 1)) : C("", !0),
					O(_, {
						variant: "solid",
						disabled: j.value,
						onClick: Se
					}, {
						default: z(() => [j.value ? (N(), w(b, { key: 0 }, [O(h, {
							size: "xs",
							class: "mr-2"
						}), r[6] ||= D(" Starting… ", -1)], 64)) : (N(), w(b, { key: 1 }, [O(t, {
							name: "plus",
							class: "mr-2"
						}), r[7] ||= D(" Add Passkey ", -1)], 64))]),
						_: 1
					}, 8, ["disabled"])
				])
			]),
			r[10] ||= E("<section class=\"security-settings-page__info\" data-v-f69c7a0f><h3 class=\"security-settings-page__info-title\" data-v-f69c7a0f>What is a passkey?</h3><p data-v-f69c7a0f> A passkey is a FIDO2/WebAuthn credential that allows you to log in securely without a password. It uses public-key cryptography to protect your account from phishing and credential theft attacks. </p></section><section class=\"security-settings-page__notes\" data-v-f69c7a0f><h3 class=\"security-settings-page__notes-title\" data-v-f69c7a0f>Security Notes</h3><ul class=\"security-settings-page__notes-list\" data-v-f69c7a0f><li data-v-f69c7a0f>Passkeys are unique to each device and cannot be reused if lost.</li><li data-v-f69c7a0f>Keep backup codes or alternative login methods in a safe place.</li><li data-v-f69c7a0f>Deleting a passkey is permanent and cannot be undone.</li><li data-v-f69c7a0f>Platform authenticators (like Touch ID or Windows Hello) require the specific device.</li></ul></section>", 2),
			O(v, {
				open: $.value !== null,
				message: "Deleting this passkey is permanent and cannot be undone — devices using it will fall back to your other sign-in methods.",
				"confirm-label": "Delete passkey",
				danger: "",
				"onUpdate:open": r[2] ||= (e) => {
					e || ($.value = null);
				},
				onConfirm: xe
			}, null, 8, ["open"])
		]));
	}
}), [["__scopeId", "data-v-f69c7a0f"]]), Y = "/api/v1/auth/sessions", X = class extends Error {
	constructor() {
		super("Malformed /api/v1/auth/sessions envelope: missing or non-array \"sessions\""), this.name = "MalformedSessionsEnvelopeError";
	}
};
async function ge(e, t) {
	let n = (await new u({ baseUrl: e }).get(Y, void 0, t))?.sessions;
	if (!Array.isArray(n)) throw new X();
	let r = [];
	for (let e of n) {
		if (typeof e != "object" || !e) continue;
		let t = e;
		typeof t.id == "string" && t.id !== "" && r.push({
			id: t.id,
			current: t.current === !0,
			created_at: typeof t.created_at == "string" ? t.created_at : null,
			last_used_at: typeof t.last_used_at == "string" ? t.last_used_at : null,
			device_type: typeof t.device_type == "string" && t.device_type !== "" ? t.device_type : null,
			device_name: typeof t.device_name == "string" && t.device_name !== "" ? t.device_name : null
		});
	}
	return r;
}
async function Z(e, t, n) {
	await new u({ baseUrl: e }).delete(`${Y}/${encodeURIComponent(t)}`, n);
}
function _e(e) {
	return e instanceof c && e.status === 404;
}
// src/pages/DeviceSessionsPage.vue?vue&type=script&setup=true&lang.ts
var ve = { class: "device-sessions-page" }, ye = { class: "device-sessions-page__head" }, Q = { class: "device-sessions-page__eyebrow" }, $ = { class: "device-sessions-page__title" }, be = { class: "device-sessions-page__desc" }, xe = { class: "device-sessions-page__card" }, Se = { class: "device-sessions-page__card-header" }, Ce = { class: "device-sessions-page__card-heading" }, we = {
	key: 0,
	class: "device-sessions-page__count",
	"data-testid": "sessions-count"
}, Te = { class: "device-sessions-page__card-actions" }, Ee = { class: "device-sessions-page__card-body" }, De = {
	key: 3,
	class: "session-list"
}, Oe = { class: "session-item__icon" }, ke = { class: "session-item__info" }, Ae = { class: "session-item__label" }, je = {
	key: 0,
	class: "session-item__badge",
	"data-testid": "session-current-badge"
}, Me = {
	key: 0,
	class: "session-item__meta"
}, Ne = /*#__PURE__*/ e(/* @__PURE__ */ k({
	__name: "DeviceSessionsPage",
	setup(e) {
		let i = f(), a = m(), { t: o } = r(), s = A("phlixConfig", null), c = P([]), l = P(!0), u = P(null), d = P(null), p = P(!1), E = P(null), k = x(() => c.value.filter((e) => !e.current)), ee = x(() => k.value.length > 0), R = x(() => d.value !== null || p.value), B = x(() => c.value.length >= 200), V = P(null);
		async function H() {
			l.value = !0, u.value = null;
			try {
				c.value = await ge(i.value);
			} catch (e) {
				u.value = e instanceof X ? o("sessions.loadError") : y(e, o("sessions.loadError"), s?.locale);
			} finally {
				l.value = !1;
			}
		}
		async function U() {
			if (await H(), await j(), typeof document > "u") return;
			let e = document.activeElement;
			e !== null && e !== document.body && e.isConnected || V.value?.focus();
		}
		function W() {
			U();
		}
		function G(e) {
			if (!e) return null;
			let t = /^(\d{4})-(\d{2})-(\d{2})/.exec(e);
			if (!t) return null;
			let [, n, r, i] = t;
			return new Date(Number(n), Number(r) - 1, Number(i)).toLocaleDateString(void 0, {
				year: "numeric",
				month: "short",
				day: "numeric"
			});
		}
		function K(e) {
			if (!e) return null;
			let t = /^\d{4}-\d{2}-\d{2}[ T](\d{2}):(\d{2})/.exec(e);
			return t ? `${t[1]}:${t[2]}` : null;
		}
		function q(e) {
			return e.device_name ?? o("sessions.unknownDevice");
		}
		function te(e) {
			return e.device_type === "tv" ? "tv" : "monitor";
		}
		function J(e) {
			let t = G(e.created_at), n = G(e.last_used_at), r = [];
			if (t && r.push(o("sessions.created", { date: t })), n) {
				let t = K(e.last_used_at);
				r.push(t ? o("sessions.lastUsedAt", {
					date: n,
					time: t
				}) : o("sessions.lastUsed", { date: n }));
			}
			return r.join(" · ");
		}
		let ne = x(() => {
			let e = E.value;
			if (e?.kind === "others") return o("sessions.revokeAllConfirm", { count: k.value.length });
			let t = e ? c.value.find((t) => t.id === e.id) : void 0;
			return t ? o("sessions.revokeConfirmDevice", { device: q(t) }) : o("sessions.revokeConfirm");
		});
		function re(e) {
			E.value = {
				kind: "one",
				id: e
			};
		}
		function ie() {
			E.value = { kind: "others" };
		}
		function ae(e) {
			e || (E.value = null);
		}
		async function oe() {
			let e = E.value;
			if (E.value = null, !e) return;
			if (e.kind === "one") {
				d.value = e.id;
				try {
					await Z(i.value, e.id), a.success(o("sessions.revokeSuccess"));
				} catch (e) {
					a.error(y(e, o("sessions.revokeError"), s?.locale));
				} finally {
					d.value = null;
				}
				await U();
				return;
			}
			let t = k.value.map((e) => e.id);
			p.value = !0;
			let n = null;
			for (let e of t) {
				d.value = e;
				try {
					await Z(i.value, e);
				} catch (e) {
					if (_e(e)) continue;
					n = e;
					break;
				}
			}
			d.value = null, p.value = !1, n === null ? a.success(o("sessions.revokeOthersSuccess", { count: t.length })) : a.error(y(n, o("sessions.revokeOthersError"), s?.locale)), await U();
		}
		return M(() => {
			H();
		}), (e, r) => (N(), w("div", ve, [
			T("header", ye, [
				T("p", Q, I(L(o)("sessions.eyebrow")), 1),
				T("h2", $, I(L(o)("sessions.title")), 1),
				T("p", be, I(L(o)("sessions.desc")), 1)
			]),
			T("section", xe, [T("header", Se, [T("div", Ce, [T("h2", {
				ref_key: "parkEl",
				ref: V,
				class: "device-sessions-page__card-title",
				tabindex: "-1",
				"data-testid": "sessions-card-title"
			}, I(L(o)("sessions.cardTitle")), 513), !l.value && !u.value ? (N(), w("span", we, I(B.value ? L(o)("sessions.truncated", { count: L(200) }) : L(o)("sessions.count", { count: c.value.length })), 1)) : C("", !0)]), T("div", Te, [O(_, {
				variant: "ghost",
				size: "sm",
				"left-icon": "refresh",
				loading: l.value,
				disabled: R.value,
				"data-testid": "sessions-refresh",
				onClick: W
			}, {
				default: z(() => [D(I(L(o)("sessions.refresh")), 1)]),
				_: 1
			}, 8, ["loading", "disabled"]), ee.value ? (N(), S(_, {
				key: 0,
				variant: "ghost",
				size: "sm",
				loading: p.value,
				disabled: R.value && !p.value,
				"data-testid": "sessions-revoke-others",
				onClick: ie
			}, {
				default: z(() => [D(I(L(o)("sessions.revokeAll")), 1)]),
				_: 1
			}, 8, ["loading", "disabled"])) : C("", !0)])]), T("div", Ee, [l.value ? (N(), S(h, {
				key: 0,
				label: L(o)("sessions.loading")
			}, null, 8, ["label"])) : u.value ? (N(), S(g, {
				key: 1,
				icon: "alert",
				title: L(o)("sessions.loadErrorTitle"),
				description: u.value
			}, {
				actions: z(() => [O(_, {
					variant: "solid",
					size: "sm",
					"left-icon": "refresh",
					"data-testid": "sessions-retry",
					onClick: W
				}, {
					default: z(() => [D(I(L(o)("sessions.refresh")), 1)]),
					_: 1
				})]),
				_: 1
			}, 8, ["title", "description"])) : c.value.length === 0 ? (N(), S(g, {
				key: 2,
				icon: "monitor",
				title: L(o)("sessions.emptyTitle"),
				description: L(o)("sessions.emptyDescription")
			}, null, 8, ["title", "description"])) : (N(), w("ul", De, [(N(!0), w(b, null, F(c.value, (e) => (N(), w("li", {
				key: e.id,
				class: "session-item",
				"data-testid": "session-item"
			}, [
				T("div", Oe, [O(t, { name: te(e) }, null, 8, ["name"])]),
				T("div", ke, [T("span", Ae, [D(I(q(e)) + " ", 1), e.current ? (N(), w("span", je, I(L(o)("sessions.thisDevice")), 1)) : C("", !0)]), J(e) ? (N(), w("span", Me, I(J(e)), 1)) : C("", !0)]),
				e.current ? C("", !0) : (N(), S(n, {
					key: 0,
					name: "trash",
					size: "sm",
					class: "session-item__revoke",
					label: L(o)("sessions.revokeDevice", { device: q(e) }),
					loading: d.value === e.id,
					disabled: R.value && d.value !== e.id,
					"data-testid": `session-revoke-${e.id}`,
					onClick: (t) => re(e.id)
				}, null, 8, [
					"label",
					"loading",
					"disabled",
					"data-testid",
					"onClick"
				]))
			]))), 128))]))])]),
			O(v, {
				open: E.value !== null,
				message: ne.value,
				"confirm-label": E.value?.kind === "others" ? L(o)("sessions.revokeAll") : L(o)("sessions.revoke"),
				danger: "",
				"onUpdate:open": ae,
				onConfirm: oe
			}, null, 8, [
				"open",
				"message",
				"confirm-label"
			])
		]));
	}
}), [["__scopeId", "data-v-1f6cb8e0"]]);
export { H as a, U as i, he as n, q as r, Ne as t };

//# sourceMappingURL=DeviceSessionsPage-DOgyIfBx.js.map