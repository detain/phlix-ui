import { n as e, t } from "./Icon-55iG1rR7.js";
import { t as n } from "./IconButton-DklI1qDM.js";
import { n as r } from "./useMessages-BPp5BAkV.js";
import { a as i, b as a, f as o, v as s } from "./usePreferencesStore-DpCTZhsN.js";
import { C as c, E as l, t as u } from "./client-Uq9jxPhg.js";
import { n as d, t as f } from "./useApiBase-DXTBY90j.js";
import { t as p } from "./useAuthStore-liZeaTnN.js";
import { t as m } from "./Button-BQPTR6UK.js";
import { t as h } from "./useToastStore-C4gUSEOn.js";
import { t as g } from "./Spinner-BhbX6gfw.js";
import { t as _ } from "./EmptyState-DjfWh3kt.js";
import { t as ee } from "./ConfirmDialog-BhH-42CW.js";
import { r as v } from "./wireErrors-BkDu4Iek.js";
import { Fragment as y, computed as b, createBlock as x, createCommentVNode as S, createElementBlock as C, createElementVNode as w, createStaticVNode as T, createTextVNode as E, createVNode as D, defineComponent as O, inject as te, nextTick as k, onMounted as ne, openBlock as A, ref as j, renderList as M, toDisplayString as N, unref as P, vModelRadio as F, vModelText as I, withCtx as L, withDirectives as R } from "vue";
import { defineStore as z } from "pinia";
// src/api/themes.ts
async function B(e, t) {
	let n = await new u({ baseUrl: e }).get("/api/v1/themes", void 0, t), r = Array.isArray(n.themes) ? n.themes : [], i = [];
	for (let e of r) {
		let t = a(e);
		t !== null && i.push(t);
	}
	return i;
}
// src/stores/useThemesStore.ts
var V = z("themes", () => {
	let e = j([]), t = j(!1), n = j(!1), r = j(null), i = null;
	async function a(a, o = !1) {
		if (a !== null && (!n.value || o)) return i || (t.value = !0, r.value = null, i = (async () => {
			try {
				e.value = await B(a), n.value = !0;
			} catch (e) {
				r.value = l(e, "Failed to load themes");
			} finally {
				t.value = !1, i = null;
			}
		})(), i);
	}
	let s = b(() => e.value.filter((e) => !e.builtIn));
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
async function H(e, t) {
	let n = (await new u({ baseUrl: e }).get("/api/v1/users/me/settings", void 0, t))?.settings;
	if (typeof n != "object" || !n) return null;
	let r = n.theme;
	return typeof r == "string" && r !== "" ? r : null;
}
async function U(e, t, n) {
	await new u({ baseUrl: e }).put("/api/v1/users/me/settings", { theme: t }, n);
}
// src/stores/useThemeSyncStore.ts
var W = 1e3, G = z("themeSync", () => {
	let e = i(), t = V(), n = p(), r = j(null), a = j(!1), o = !1, c, l = null, u = 0;
	function d() {
		c !== void 0 && (clearTimeout(c), c = void 0);
	}
	async function f(n) {
		if (!(n === null || o)) {
			o = !0;
			try {
				if (await t.load(n), t.error !== null) return;
				let i = await H(n);
				if (i === null || !(s(i) || t.byId(i) !== void 0)) return;
				r.value = i, e.theme !== i && (e.theme = i);
			} catch {}
		}
	}
	function m(e, t) {
		n.isLoggedIn && (d(), (t !== r.value || u !== 0) && (l = t, c = setTimeout(() => {
			c = void 0;
			let t = l;
			t === null || t === r.value && u === 0 || (u += 1, U(typeof e == "function" ? e() : e, t).then(() => {
				t === l && (r.value = t, a.value = !1);
			}).catch(() => {
				t === l && (a.value = !0);
			}).finally(() => {
				--u;
			}));
		}, W)));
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
}), re = { class: "security-settings-page" }, K = { class: "security-settings-page__card" }, ie = { class: "security-settings-page__card-body" }, ae = {
	key: 3,
	class: "credentials-list"
}, q = { class: "credential-item__icon" }, J = { class: "credential-item__info" }, oe = { class: "credential-item__id" }, se = { class: "credential-item__meta" }, ce = { class: "security-settings-page__card-footer" }, le = { class: "register-form" }, ue = { class: "register-form__field" }, de = { class: "register-form__choice" }, fe = { class: "register-form__segments" }, pe = ["value"], me = {
	key: 0,
	class: "security-settings-page__status",
	role: "status"
}, he = /*#__PURE__*/ e(/* @__PURE__ */ O({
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
		], i = d(), a = h(), o = p(), { t: s } = r(), c = te("phlixConfig", null);
		function l() {
			return new u({ baseUrl: i.value });
		}
		let f = j([]), b = j(!0), O = j(null), k = j(!1), P = j(null), z = j(""), B = j("auto"), V = j(null), H = j({});
		function U() {
			let e = o.user?.id;
			return e ? `phlix.passkey-meta.${e}` : "phlix.passkey-meta";
		}
		function W(e) {
			if (typeof e != "object" || !e || Array.isArray(e)) return !1;
			let t = e;
			return !("nickname" in t && typeof t.nickname != "string" || "attachment" in t && t.attachment !== "platform" && t.attachment !== "cross-platform");
		}
		function G() {
			try {
				let e = localStorage.getItem(U()), t = e ? JSON.parse(e) : {}, n = typeof t == "object" && t && !Array.isArray(t) ? t : {}, r = {};
				for (let [e, t] of Object.entries(n)) W(t) && (r[e] = t);
				H.value = r;
			} catch {
				H.value = {};
			}
		}
		function he(e, t) {
			H.value = {
				...H.value,
				[e]: t
			};
			try {
				localStorage.setItem(U(), JSON.stringify(H.value));
			} catch {}
		}
		function Y(e) {
			if (!(e in H.value)) return;
			let t = { ...H.value };
			delete t[e], H.value = t;
			try {
				localStorage.setItem(U(), JSON.stringify(t));
			} catch {}
		}
		function X(e) {
			return H.value[e];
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
			b.value = !0, O.value = null;
			try {
				let e = await l().get("/api/v1/me/webauthn/credentials");
				f.value = e.credentials ?? [];
			} catch (e) {
				O.value = v(e, "Failed to load credentials", c?.locale);
			} finally {
				b.value = !1;
			}
		}
		let $ = j(null);
		function be(e) {
			$.value = e;
		}
		async function xe() {
			let e = $.value;
			if ($.value = null, e) {
				P.value = e;
				try {
					await l().delete(`/api/v1/me/webauthn/credentials/${encodeURIComponent(e)}`), Y(e), a.success("Passkey deleted."), await Q();
				} catch (e) {
					a.error(v(e, "Failed to delete passkey", c?.locale));
				} finally {
					P.value = null;
				}
			}
		}
		async function Se() {
			k.value = !0, V.value = null;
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
						...B.value === "auto" ? {} : { authenticatorAttachment: B.value },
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
				}), m = z.value.trim();
				p.credential_id && (m || B.value !== "auto") && he(p.credential_id, {
					...m ? { nickname: m } : {},
					...B.value === "auto" ? {} : { attachment: B.value }
				}), z.value = "", V.value = "Passkey registered.", a.success("Passkey registered."), await Q();
			} catch (e) {
				e instanceof Error && e.name === "NotAllowedError" ? V.value = "Registration was cancelled or timed out — try again." : e instanceof Error && (V.value = null, a.error(v(e, "Couldn’t register the passkey.", c?.locale)));
			} finally {
				k.value = !1;
			}
		}
		function Ce() {
			Q();
		}
		return ne(() => {
			G(), Q();
		}), (e, r) => (A(), C("div", re, [
			r[9] ||= w("header", { class: "security-settings-page__head" }, [
				w("p", { class: "security-settings-page__eyebrow" }, "Account Security"),
				w("h2", { class: "security-settings-page__title" }, "Passkey settings"),
				w("p", { class: "security-settings-page__desc" }, " Manage your passkeys (WebAuthn/FIDO2 credentials) for passwordless login. ")
			], -1),
			w("section", K, [
				r[8] ||= w("header", { class: "security-settings-page__card-header" }, [w("h2", { class: "security-settings-page__card-title" }, "Registered Passkeys")], -1),
				w("div", ie, [b.value ? (A(), x(g, {
					key: 0,
					label: "Loading credentials…"
				})) : O.value ? (A(), x(_, {
					key: 1,
					icon: "alert",
					title: "Couldn’t load passkeys",
					description: O.value
				}, {
					actions: L(() => [D(m, {
						variant: "solid",
						size: "sm",
						"left-icon": "refresh",
						onClick: Ce
					}, {
						default: L(() => [...r[3] ||= [E(" Retry ", -1)]]),
						_: 1
					})]),
					_: 1
				}, 8, ["description"])) : f.value.length === 0 ? (A(), x(_, {
					key: 2,
					icon: "key",
					title: "No passkeys registered",
					description: "Add a passkey to enable passwordless login on your devices."
				})) : (A(), C("ul", ae, [(A(!0), C(y, null, M(f.value, (e) => (A(), C("li", {
					key: e.credential_id,
					class: "credential-item"
				}, [
					w("div", q, [D(t, { name: ve(Z(e)) }, null, 8, ["name"])]),
					w("div", J, [w("span", oe, N(ge(e)), 1), w("span", se, N(ye(Z(e))) + " · Registered " + N(_e(e.registered_at)), 1)]),
					D(m, {
						variant: "ghost",
						size: "sm",
						class: "credential-item__delete",
						disabled: P.value === e.credential_id,
						onClick: (t) => be(e.credential_id)
					}, {
						default: L(() => [P.value === e.credential_id ? (A(), x(g, {
							key: 0,
							size: "xs"
						})) : (A(), x(t, {
							key: 1,
							name: "trash"
						}))]),
						_: 2
					}, 1032, ["disabled", "onClick"])
				]))), 128))]))]),
				w("footer", ce, [
					w("div", le, [w("label", ue, [r[4] ||= w("span", { class: "register-form__label" }, "Nickname (optional)", -1), R(w("input", {
						"onUpdate:modelValue": r[0] ||= (e) => z.value = e,
						type: "text",
						class: "register-form__input",
						placeholder: "e.g. Work laptop",
						maxlength: "60",
						autocomplete: "off"
					}, null, 512), [[I, z.value]])]), w("fieldset", de, [r[5] ||= w("legend", { class: "register-form__label" }, "Authenticator type", -1), w("div", fe, [(A(), C(y, null, M(n, (e) => w("label", {
						key: e.value,
						class: "register-form__segment"
					}, [R(w("input", {
						"onUpdate:modelValue": r[1] ||= (e) => B.value = e,
						type: "radio",
						name: "passkey-attachment",
						value: e.value
					}, null, 8, pe), [[F, B.value]]), w("span", null, N(e.label), 1)])), 64))])])]),
					V.value ? (A(), C("p", me, N(V.value), 1)) : S("", !0),
					D(m, {
						variant: "solid",
						disabled: k.value,
						onClick: Se
					}, {
						default: L(() => [k.value ? (A(), C(y, { key: 0 }, [D(g, {
							size: "xs",
							class: "mr-2"
						}), r[6] ||= E(" Starting… ", -1)], 64)) : (A(), C(y, { key: 1 }, [D(t, {
							name: "plus",
							class: "mr-2"
						}), r[7] ||= E(" Add Passkey ", -1)], 64))]),
						_: 1
					}, 8, ["disabled"])
				])
			]),
			r[10] ||= T("<section class=\"security-settings-page__info\" data-v-f69c7a0f><h3 class=\"security-settings-page__info-title\" data-v-f69c7a0f>What is a passkey?</h3><p data-v-f69c7a0f> A passkey is a FIDO2/WebAuthn credential that allows you to log in securely without a password. It uses public-key cryptography to protect your account from phishing and credential theft attacks. </p></section><section class=\"security-settings-page__notes\" data-v-f69c7a0f><h3 class=\"security-settings-page__notes-title\" data-v-f69c7a0f>Security Notes</h3><ul class=\"security-settings-page__notes-list\" data-v-f69c7a0f><li data-v-f69c7a0f>Passkeys are unique to each device and cannot be reused if lost.</li><li data-v-f69c7a0f>Keep backup codes or alternative login methods in a safe place.</li><li data-v-f69c7a0f>Deleting a passkey is permanent and cannot be undone.</li><li data-v-f69c7a0f>Platform authenticators (like Touch ID or Windows Hello) require the specific device.</li></ul></section>", 2),
			D(ee, {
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
}, Ne = /*#__PURE__*/ e(/* @__PURE__ */ O({
	__name: "DeviceSessionsPage",
	setup(e) {
		let i = f(), a = h(), { t: o } = r(), s = te("phlixConfig", null), c = j([]), l = j(!0), u = j(null), d = j(null), p = j(!1), T = j(null), O = b(() => c.value.filter((e) => !e.current)), F = b(() => O.value.length > 0), I = b(() => d.value !== null || p.value), R = b(() => c.value.length >= 200), z = j(null);
		async function B() {
			l.value = !0, u.value = null;
			try {
				c.value = await ge(i.value);
			} catch (e) {
				u.value = e instanceof X ? o("sessions.loadError") : v(e, o("sessions.loadError"), s?.locale);
			} finally {
				l.value = !1;
			}
		}
		async function V() {
			if (await B(), await k(), typeof document > "u") return;
			let e = document.activeElement;
			e !== null && e !== document.body && e.isConnected || z.value?.focus();
		}
		function H() {
			V();
		}
		function U(e) {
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
		function W(e) {
			if (!e) return null;
			let t = /^\d{4}-\d{2}-\d{2}[ T](\d{2}):(\d{2})/.exec(e);
			return t ? `${t[1]}:${t[2]}` : null;
		}
		function G(e) {
			return e.device_name ?? o("sessions.unknownDevice");
		}
		function re(e) {
			return e.device_type === "tv" ? "tv" : "monitor";
		}
		function K(e) {
			let t = U(e.created_at), n = U(e.last_used_at), r = [];
			if (t && r.push(o("sessions.created", { date: t })), n) {
				let t = W(e.last_used_at);
				r.push(t ? o("sessions.lastUsedAt", {
					date: n,
					time: t
				}) : o("sessions.lastUsed", { date: n }));
			}
			return r.join(" · ");
		}
		let ie = b(() => {
			let e = T.value;
			if (e?.kind === "others") return o("sessions.revokeAllConfirm", { count: O.value.length });
			let t = e ? c.value.find((t) => t.id === e.id) : void 0;
			return t ? o("sessions.revokeConfirmDevice", { device: G(t) }) : o("sessions.revokeConfirm");
		});
		function ae(e) {
			T.value = {
				kind: "one",
				id: e
			};
		}
		function q() {
			T.value = { kind: "others" };
		}
		function J(e) {
			e || (T.value = null);
		}
		async function oe() {
			let e = T.value;
			if (T.value = null, !e) return;
			if (e.kind === "one") {
				d.value = e.id;
				try {
					await Z(i.value, e.id), a.success(o("sessions.revokeSuccess"));
				} catch (e) {
					a.error(v(e, o("sessions.revokeError"), s?.locale));
				} finally {
					d.value = null;
				}
				await V();
				return;
			}
			let t = O.value.map((e) => e.id);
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
			d.value = null, p.value = !1, n === null ? a.success(o("sessions.revokeOthersSuccess", { count: t.length })) : a.error(v(n, o("sessions.revokeOthersError"), s?.locale)), await V();
		}
		return ne(() => {
			B();
		}), (e, r) => (A(), C("div", ve, [
			w("header", ye, [
				w("p", Q, N(P(o)("sessions.eyebrow")), 1),
				w("h2", $, N(P(o)("sessions.title")), 1),
				w("p", be, N(P(o)("sessions.desc")), 1)
			]),
			w("section", xe, [w("header", Se, [w("div", Ce, [w("h2", {
				ref_key: "parkEl",
				ref: z,
				class: "device-sessions-page__card-title",
				tabindex: "-1",
				"data-testid": "sessions-card-title"
			}, N(P(o)("sessions.cardTitle")), 513), !l.value && !u.value ? (A(), C("span", we, N(R.value ? P(o)("sessions.truncated", { count: P(200) }) : P(o)("sessions.count", { count: c.value.length })), 1)) : S("", !0)]), w("div", Te, [D(m, {
				variant: "ghost",
				size: "sm",
				"left-icon": "refresh",
				loading: l.value,
				disabled: I.value,
				"data-testid": "sessions-refresh",
				onClick: H
			}, {
				default: L(() => [E(N(P(o)("sessions.refresh")), 1)]),
				_: 1
			}, 8, ["loading", "disabled"]), F.value ? (A(), x(m, {
				key: 0,
				variant: "ghost",
				size: "sm",
				loading: p.value,
				disabled: I.value && !p.value,
				"data-testid": "sessions-revoke-others",
				onClick: q
			}, {
				default: L(() => [E(N(P(o)("sessions.revokeAll")), 1)]),
				_: 1
			}, 8, ["loading", "disabled"])) : S("", !0)])]), w("div", Ee, [l.value ? (A(), x(g, {
				key: 0,
				label: P(o)("sessions.loading")
			}, null, 8, ["label"])) : u.value ? (A(), x(_, {
				key: 1,
				icon: "alert",
				title: P(o)("sessions.loadErrorTitle"),
				description: u.value
			}, {
				actions: L(() => [D(m, {
					variant: "solid",
					size: "sm",
					"left-icon": "refresh",
					"data-testid": "sessions-retry",
					onClick: H
				}, {
					default: L(() => [E(N(P(o)("sessions.refresh")), 1)]),
					_: 1
				})]),
				_: 1
			}, 8, ["title", "description"])) : c.value.length === 0 ? (A(), x(_, {
				key: 2,
				icon: "monitor",
				title: P(o)("sessions.emptyTitle"),
				description: P(o)("sessions.emptyDescription")
			}, null, 8, ["title", "description"])) : (A(), C("ul", De, [(A(!0), C(y, null, M(c.value, (e) => (A(), C("li", {
				key: e.id,
				class: "session-item",
				"data-testid": "session-item"
			}, [
				w("div", Oe, [D(t, { name: re(e) }, null, 8, ["name"])]),
				w("div", ke, [w("span", Ae, [E(N(G(e)) + " ", 1), e.current ? (A(), C("span", je, N(P(o)("sessions.thisDevice")), 1)) : S("", !0)]), K(e) ? (A(), C("span", Me, N(K(e)), 1)) : S("", !0)]),
				e.current ? S("", !0) : (A(), x(n, {
					key: 0,
					name: "trash",
					size: "sm",
					class: "session-item__revoke",
					label: P(o)("sessions.revokeDevice", { device: G(e) }),
					loading: d.value === e.id,
					disabled: I.value && d.value !== e.id,
					"data-testid": `session-revoke-${e.id}`,
					onClick: (t) => ae(e.id)
				}, null, 8, [
					"label",
					"loading",
					"disabled",
					"data-testid",
					"onClick"
				]))
			]))), 128))]))])]),
			D(ee, {
				open: T.value !== null,
				message: ie.value,
				"confirm-label": T.value?.kind === "others" ? P(o)("sessions.revokeAll") : P(o)("sessions.revoke"),
				danger: "",
				"onUpdate:open": J,
				onConfirm: oe
			}, null, 8, [
				"open",
				"message",
				"confirm-label"
			])
		]));
	}
}), [["__scopeId", "data-v-1f6cb8e0"]]);
export { B as a, V as i, he as n, G as r, Ne as t };

//# sourceMappingURL=DeviceSessionsPage-B0U7eHF8.js.map