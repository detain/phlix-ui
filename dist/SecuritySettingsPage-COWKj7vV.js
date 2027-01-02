import { t as e } from "./rolldown-runtime-BMBA7GOT.js";
import { Fragment as t, createBlock as n, createCommentVNode as r, createElementBlock as i, createElementVNode as a, createTextVNode as o, createVNode as s, defineComponent as c, inject as l, onMounted as u, openBlock as d, ref as f, renderList as p, toDisplayString as m, unref as h, vModelRadio as ee, vModelText as te, withCtx as g, withDirectives as _ } from "vue";
import { n as ne } from "./useApiBase-BXD5Hbq6.js";
import { t as re } from "./client-Di6G7Ka3.js";
import { t as v } from "./EmptyState-C6OX1yXY.js";
import { t as y } from "./Spinner-CcNNO_Me.js";
import { t as b } from "./Button-CvISsL1K.js";
import { t as ie } from "./ConfirmDialog-Br_nOhyj.js";
import { t as x } from "./Icon-CW9FfPUX.js";
import { t as ae } from "./useToastStore-C-q9iRWV.js";
import { r as oe } from "./useAuthStore-DhgGtHmO.js";
import { n as se } from "./useMessages-CHdJ-LPD.js";
import { r as S } from "./wireErrors-Dk2wZOLC.js";
import { t as C } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
// src/pages/SecuritySettingsPage.vue?vue&type=script&setup=true&lang.ts
var ce = { class: "security-settings-page" }, le = { class: "security-settings-page__head" }, ue = { class: "security-settings-page__eyebrow" }, de = { class: "security-settings-page__title" }, et = { class: "security-settings-page__desc" }, tt = { class: "security-settings-page__card" }, nt = { class: "security-settings-page__card-header" }, rt = { class: "security-settings-page__card-title" }, it = { class: "security-settings-page__card-body" }, at = {
	key: 3,
	class: "credentials-list"
}, ot = { class: "credential-item__icon" }, st = { class: "credential-item__info" }, ct = { class: "credential-item__id" }, w = { class: "credential-item__meta" }, T = { class: "security-settings-page__card-footer" }, E = { class: "register-form" }, D = { class: "register-form__field" }, O = { class: "register-form__label" }, k = ["placeholder"], A = { class: "register-form__choice" }, j = { class: "register-form__label" }, M = { class: "register-form__segments" }, N = ["value"], lt = {
	key: 0,
	class: "security-settings-page__status",
	role: "status"
}, ut = { class: "security-settings-page__info" }, P = { class: "security-settings-page__info-title" }, dt = { class: "security-settings-page__notes" }, en = { class: "security-settings-page__notes-title" }, tn = { class: "security-settings-page__notes-list" }, F = /*@__PURE__*/ c({
	__name: "SecuritySettingsPage",
	setup(e) {
		let c = [
			{
				value: "auto",
				label: "security.attachAuto"
			},
			{
				value: "platform",
				label: "security.attachPlatform"
			},
			{
				value: "cross-platform",
				label: "security.kindSecurityKey"
			}
		], C = ne(), F = ae(), I = oe(), { t: L } = se(), R = l("phlixConfig", null);
		function z() {
			return new re({ baseUrl: C.value });
		}
		let B = f([]), V = f(!0), H = f(null), U = f(!1), W = f(null), G = f(""), K = f("auto"), q = f(null), J = f({});
		function Y() {
			let e = I.user?.id;
			return e ? `phlix.passkey-meta.${e}` : null;
		}
		function nn(e) {
			if (typeof e != "object" || !e || Array.isArray(e)) return !1;
			let t = e;
			return !("nickname" in t && typeof t.nickname != "string" || "attachment" in t && t.attachment !== "platform" && t.attachment !== "cross-platform");
		}
		function rn() {
			let e = Y();
			if (!e) J.value = {};
			else try {
				let t = localStorage.getItem(e), n = t ? JSON.parse(t) : {}, r = typeof n == "object" && n && !Array.isArray(n) ? n : {}, i = {};
				for (let [e, t] of Object.entries(r)) nn(t) && (i[e] = t);
				J.value = i;
			} catch {
				J.value = {};
			}
		}
		function an(e, t) {
			J.value = {
				...J.value,
				[e]: t
			};
			let n = Y();
			if (n) try {
				localStorage.setItem(n, JSON.stringify(J.value));
			} catch {}
		}
		function on(e) {
			if (!(e in J.value)) return;
			let t = { ...J.value };
			delete t[e], J.value = t;
			let n = Y();
			if (n) try {
				localStorage.setItem(n, JSON.stringify(t));
			} catch {}
		}
		function X(e) {
			return J.value[e];
		}
		function Z(e) {
			if (e.device_type === "platform" || e.device_type === "cross-platform") return e.device_type;
			let t = X(e.credential_id)?.attachment;
			return t === "platform" || t === "cross-platform" ? t : null;
		}
		async function Q() {
			V.value = !0, H.value = null;
			try {
				let e = await z().get("/api/v1/me/webauthn/credentials");
				B.value = e.credentials ?? [];
			} catch (e) {
				H.value = S(e, L("security.loadFailed"), R?.locale);
			} finally {
				V.value = !1;
			}
		}
		let $ = f(null);
		async function sn() {
			let e = $.value;
			if ($.value = null, e) {
				W.value = e;
				try {
					await z().delete(`/api/v1/me/webauthn/credentials/${encodeURIComponent(e)}`), on(e), F.success(L("security.deleteSuccess")), await Q();
				} catch (e) {
					F.error(S(e, L("security.deleteError"), R?.locale));
				} finally {
					W.value = null;
				}
			}
		}
		async function cn() {
			if (!U.value) {
				U.value = !0, q.value = null;
				try {
					let e = z(), t = await e.post("/api/v1/auth/webauthn/register/options", {}), n = t.user.name ?? I.user?.username ?? I.user?.email ?? "phlix user", r = t.user.displayName ?? I.user?.name ?? I.user?.username ?? n, i = {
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
							...K.value === "auto" ? {} : { authenticatorAttachment: K.value },
							residentKey: "preferred",
							userVerification: "preferred"
						}
					}, a = await navigator.credentials.create({ publicKey: i });
					if (!a) throw Error(L("settings.passkeyNotCreated"));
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
					}), u = G.value.trim();
					l.credential_id && (u || K.value !== "auto") && an(l.credential_id, {
						...u ? { nickname: u } : {},
						...K.value === "auto" ? {} : { attachment: K.value }
					}), G.value = "", q.value = L("security.registerSuccess"), F.success(L("security.registerSuccess")), await Q();
				} catch (e) {
					e instanceof Error && e.name === "NotAllowedError" ? q.value = L("security.registerCancelled") : (q.value = null, F.error(S(e, L("security.registerError"), R?.locale)));
				} finally {
					U.value = !1;
				}
			}
		}
		function ln() {
			Q();
		}
		return u(() => {
			rn(), Q();
		}), (e, l) => (d(), i("div", ce, [
			a("header", le, [
				a("p", ue, m(h(L)("security.eyebrow")), 1),
				a("h2", de, m(h(L)("security.title")), 1),
				a("p", et, m(h(L)("security.desc")), 1)
			]),
			a("section", tt, [
				a("header", nt, [a("h2", rt, m(h(L)("security.cardTitle")), 1)]),
				a("div", it, [V.value ? (d(), n(y, {
					key: 0,
					label: h(L)("security.loading")
				}, null, 8, ["label"])) : H.value ? (d(), n(v, {
					key: 1,
					icon: "alert",
					title: h(L)("security.loadErrorTitle"),
					description: H.value,
					role: "alert"
				}, {
					actions: g(() => [s(b, {
						variant: "solid",
						size: "sm",
						"left-icon": "refresh",
						onClick: ln
					}, {
						default: g(() => [o(m(h(L)("common.retry")), 1)]),
						_: 1
					})]),
					_: 1
				}, 8, ["title", "description"])) : B.value.length === 0 ? (d(), n(v, {
					key: 2,
					icon: "key",
					title: h(L)("security.emptyTitle"),
					description: h(L)("security.emptyDescription")
				}, null, 8, ["title", "description"])) : (d(), i("ul", at, [(d(!0), i(t, null, p(B.value, (e) => {
					var t;
					return d(), i("li", {
						key: e.credential_id,
						class: "credential-item"
					}, [
						a("div", ot, [s(x, { name: Z(e) === "platform" ? "monitor" : "key" }, null, 8, ["name"])]),
						a("div", st, [a("span", ct, m(X(e.credential_id)?.nickname || `${e.credential_id.substring(0, 20)}…`), 1), a("span", w, m((t = Z(e), L(t === "platform" ? "security.kindPlatform" : t === "cross-platform" ? "security.kindSecurityKey" : "security.kindPasskey"))) + " · " + m(h(L)("security.registered", { date: function(e) {
							return (/* @__PURE__ */ new Date(e * 1e3)).toLocaleDateString(void 0, {
								year: "numeric",
								month: "short",
								day: "numeric"
							});
						}(e.registered_at) })), 1)]),
						s(b, {
							variant: "ghost",
							size: "sm",
							class: "credential-item__delete",
							disabled: W.value === e.credential_id,
							onClick: (t) => function(e) {
								$.value = e;
							}(e.credential_id)
						}, {
							default: g(() => [W.value === e.credential_id ? (d(), n(y, {
								key: 0,
								size: "xs"
							})) : (d(), n(x, {
								key: 1,
								name: "trash"
							}))]),
							_: 2
						}, 1032, ["disabled", "onClick"])
					]);
				}), 128))]))]),
				a("footer", T, [
					a("div", E, [a("label", D, [a("span", O, m(h(L)("security.nickname")), 1), _(a("input", {
						"onUpdate:modelValue": l[0] ||= (e) => G.value = e,
						type: "text",
						class: "register-form__input",
						placeholder: h(L)("security.nicknameExample"),
						maxlength: "60",
						autocomplete: "off"
					}, null, 8, k), [[te, G.value]])]), a("fieldset", A, [a("legend", j, m(h(L)("security.authenticatorType")), 1), a("div", M, [(d(), i(t, null, p(c, (e) => a("label", {
						key: e.value,
						class: "register-form__segment"
					}, [_(a("input", {
						"onUpdate:modelValue": l[1] ||= (e) => K.value = e,
						type: "radio",
						name: "passkey-attachment",
						value: e.value
					}, null, 8, N), [[ee, K.value]]), a("span", null, m(h(L)(e.label)), 1)])), 64))])])]),
					q.value ? (d(), i("p", lt, m(q.value), 1)) : r("", !0),
					s(b, {
						variant: "solid",
						disabled: U.value,
						onClick: cn
					}, {
						default: g(() => [U.value ? (d(), i(t, { key: 0 }, [s(y, {
							size: "xs",
							class: "mr-2"
						}), o(" " + m(h(L)("security.starting")), 1)], 64)) : (d(), i(t, { key: 1 }, [s(x, {
							name: "plus",
							class: "mr-2"
						}), o(" " + m(h(L)("security.add")), 1)], 64))]),
						_: 1
					}, 8, ["disabled"])
				])
			]),
			a("section", ut, [a("h3", P, m(h(L)("security.whatTitle")), 1), a("p", null, m(h(L)("security.whatBody")), 1)]),
			a("section", dt, [a("h3", en, m(h(L)("security.notesTitle")), 1), a("ul", tn, [
				a("li", null, m(h(L)("security.noteDevice")), 1),
				a("li", null, m(h(L)("security.noteBackup")), 1),
				a("li", null, m(h(L)("security.notePermanent")), 1),
				a("li", null, m(h(L)("security.notePlatform")), 1)
			])]),
			s(ie, {
				open: $.value !== null,
				message: h(L)("security.deleteConfirm"),
				"confirm-label": h(L)("security.deleteConfirmButton"),
				danger: "",
				"onUpdate:open": l[2] ||= (e) => {
					e || ($.value = null);
				},
				onConfirm: sn
			}, null, 8, [
				"open",
				"message",
				"confirm-label"
			])
		]));
	}
}), I = /* @__PURE__ */ e({ default: () => L }), L = /*#__PURE__*/ C(F, [["__scopeId", "data-v-51a487f8"]]);
export { I as n, L as t };

//# sourceMappingURL=SecuritySettingsPage-COWKj7vV.js.map