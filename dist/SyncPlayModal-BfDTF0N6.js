import { Fragment as e, computed as t, createBlock as n, createCommentVNode as r, createElementBlock as i, createElementVNode as a, createTextVNode as o, createVNode as s, defineComponent as c, inject as l, nextTick as ee, normalizeClass as u, openBlock as d, ref as f, renderList as te, toDisplayString as p, unref as m, vModelDynamic as h, vModelText as g, watch as ne, withCtx as _, withDirectives as v, withModifiers as re } from "vue";
import { t as ie } from "./Modal-OX_eRDpc.js";
import { t as y } from "./Button-BPdIqb1d.js";
import { d as b, f as x } from "./messages-DNOvS52D.js";
import { n as ae } from "./useMessages-CyjUQgsH.js";
import { n as oe, r as se, t as ce } from "./useSyncPlayStore-IdQrOF-O.js";
import { t as le } from "./playerErrors-Bs5AbVUH.js";
import { S as ue } from "./client-QmEItb09.js";
import { n as de } from "./useApiBase-BXD5Hbq6.js";
// src/components/syncplay/SyncPlayModal.vue?vue&type=script&setup=true&lang.ts
var et = ["aria-label"], tt = ["aria-checked", "tabindex"], nt = ["aria-checked", "tabindex"], rt = {
	key: 0,
	class: "syncplay-modal__fields"
}, it = { class: "syncplay-modal__field" }, at = {
	class: "syncplay-modal__label",
	for: "room-name"
}, ot = ["placeholder"], st = { class: "syncplay-modal__field" }, ct = {
	class: "syncplay-modal__label",
	for: "room-password"
}, lt = { class: "syncplay-modal__pw-wrap" }, ut = ["type"], dt = ["aria-label", "aria-pressed"], en = {
	id: "room-password-optional",
	class: "syncplay-modal__hint"
}, tn = {
	key: 1,
	class: "syncplay-modal__fields"
}, S = { class: "syncplay-modal__field" }, C = {
	class: "syncplay-modal__label",
	for: "room-id"
}, w = ["placeholder"], T = { class: "syncplay-modal__field" }, E = {
	class: "syncplay-modal__label",
	for: "room-password"
}, D = { class: "syncplay-modal__pw-wrap" }, O = [
	"type",
	"required",
	"aria-describedby"
], k = ["aria-label", "aria-pressed"], nn = {
	key: 0,
	id: "room-password-hint",
	class: "syncplay-modal__hint"
}, rn = {
	key: 2,
	class: "syncplay-modal__error",
	role: "alert"
}, an = {
	key: 3,
	class: "syncplay-modal__rooms-error",
	role: "alert"
}, on = {
	key: 4,
	class: "syncplay-modal__rooms"
}, sn = { class: "syncplay-modal__rooms-title" }, cn = { class: "syncplay-modal__rooms-list" }, ln = ["onClick"], un = { class: "syncplay-modal__room-name" }, dn = { class: "syncplay-modal__room-count" }, er = {
	key: 5,
	class: "syncplay-modal__loading",
	role: "status"
}, A = /*#__PURE__*/ x(/* @__PURE__ */ c({
	__name: "SyncPlayModal",
	props: {
		modelValue: { type: Boolean },
		apiBase: {},
		prefilledRoomId: {}
	},
	emits: ["update:modelValue", "joined"],
	setup(c, { emit: x }) {
		let A = c, j = x, { t: M } = ae(), N = ce(), tr = de(), P = t(() => A.apiBase ?? tr.value), F = f("create"), I = f(null), L = f(null);
		function nr(e) {
			switch (e.key) {
				case "ArrowLeft":
				case "ArrowUp":
					e.preventDefault(), F.value = "create", I.value?.focus();
					break;
				case "ArrowRight":
				case "ArrowDown": e.preventDefault(), F.value = "join", L.value?.focus();
			}
		}
		let R = f(""), z = f(""), B = f(""), V = f(!1), H = f(!1), U = f(null), W = l("phlixConfig", null), G = f(!1), K = f(null), q = f(!1), J = f([]), Y = f(!1), rr = t(() => R.value.trim().length > 0), ir = t(() => z.value.trim().length > 0 && (!H.value || B.value !== "")), X = t(() => (F.value === "create" ? rr.value : ir.value) && !G.value);
		ne(() => A.modelValue, async (e) => {
			e && (K.value = null, q.value = !1, R.value = "", B.value = "", V.value = !1, H.value = !1, A.prefilledRoomId ? (z.value = A.prefilledRoomId, F.value = "join") : (z.value = "", F.value = "create"), await Z());
		});
		async function Z() {
			Y.value = !0, q.value = !1;
			try {
				let e = new oe(P.value);
				J.value = await e.listGroups();
			} catch (e) {
				J.value = [], q.value = !0, console.error("[phlix-ui] SyncPlay room listing failed:", e instanceof Error ? e.message : e);
			} finally {
				Y.value = !1;
			}
		}
		async function Q() {
			if (X.value) {
				G.value = !0, K.value = null;
				try {
					F.value === "create" ? await N.createAndJoinRoom(P.value, {
						name: R.value.trim(),
						password: B.value
					}) : await N.joinRoom(P.value, z.value.trim(), B.value), N.currentRoom && j("joined", N.currentRoom), j("update:modelValue", !1);
				} catch (e) {
					F.value === "join" && se(e) ? (H.value = !0, K.value = ue("syncplay.invalid_password", W?.locale, null), ee(() => U.value?.focus())) : K.value = le(e, W?.locale, F.value === "create" ? M("syncplay.errorCreate") : M("syncplay.errorJoin"));
				} finally {
					G.value = !1;
				}
			}
		}
		function $() {
			j("update:modelValue", !1);
		}
		return (t, l) => (d(), n(ie, {
			"model-value": c.modelValue,
			title: m(M)("syncplay.title"),
			size: "md",
			"onUpdate:modelValue": l[8] ||= (e) => j("update:modelValue", e),
			onClose: $
		}, {
			footer: _(() => [s(y, {
				variant: "ghost",
				type: "button",
				onClick: $
			}, {
				default: _(() => [o(p(m(M)("common.close")), 1)]),
				_: 1
			}), s(y, {
				variant: "solid",
				type: "button",
				loading: G.value,
				disabled: !X.value,
				onClick: Q
			}, {
				default: _(() => [o(p(F.value === "create" ? m(M)("syncplay.createRoom") : m(M)("syncplay.joinRoom")), 1)]),
				_: 1
			}, 8, ["loading", "disabled"])]),
			default: _(() => [a("form", {
				class: "syncplay-modal",
				onSubmit: re(Q, ["prevent"])
			}, [
				a("div", {
					class: "syncplay-modal__tabs",
					role: "radiogroup",
					"aria-label": m(M)("syncplay.modeSelect"),
					onKeydown: nr
				}, [a("button", {
					ref_key: "createOptionEl",
					ref: I,
					type: "button",
					role: "radio",
					class: u(["syncplay-modal__tab", { "is-active": F.value === "create" }]),
					"aria-checked": F.value === "create",
					tabindex: F.value === "create" ? 0 : -1,
					onClick: l[0] ||= (e) => F.value = "create"
				}, p(m(M)("syncplay.createRoom")), 11, tt), a("button", {
					ref_key: "joinOptionEl",
					ref: L,
					type: "button",
					role: "radio",
					class: u(["syncplay-modal__tab", { "is-active": F.value === "join" }]),
					"aria-checked": F.value === "join",
					tabindex: F.value === "join" ? 0 : -1,
					onClick: l[1] ||= (e) => F.value = "join"
				}, p(m(M)("syncplay.joinRoom")), 11, nt)], 40, et),
				F.value === "create" ? (d(), i("div", rt, [a("div", it, [a("label", at, p(m(M)("syncplay.roomName")), 1), v(a("input", {
					id: "room-name",
					"onUpdate:modelValue": l[2] ||= (e) => R.value = e,
					type: "text",
					class: "syncplay-modal__input",
					placeholder: m(M)("syncplay.roomNamePlaceholder"),
					autocomplete: "off"
				}, null, 8, ot), [[g, R.value]])]), a("div", st, [
					a("label", ct, p(m(M)("syncplay.roomPassword")), 1),
					a("div", lt, [v(a("input", {
						id: "room-password",
						"onUpdate:modelValue": l[3] ||= (e) => B.value = e,
						type: V.value ? "text" : "password",
						class: "syncplay-modal__input",
						autocomplete: "off",
						spellcheck: "false",
						"aria-describedby": "room-password-optional"
					}, null, 8, ut), [[h, B.value]]), a("button", {
						type: "button",
						class: "syncplay-modal__pw-toggle",
						"aria-label": V.value ? m(M)("auth.hidePassword") : m(M)("auth.showPassword"),
						"aria-pressed": V.value,
						onClick: l[4] ||= (e) => V.value = !V.value
					}, [s(b, { name: V.value ? "eye-off" : "eye" }, null, 8, ["name"])], 8, dt)]),
					a("p", en, p(m(M)("syncplay.passwordOptional")), 1)
				])])) : (d(), i("div", tn, [a("div", S, [a("label", C, p(m(M)("syncplay.roomId")), 1), v(a("input", {
					id: "room-id",
					"onUpdate:modelValue": l[5] ||= (e) => z.value = e,
					type: "text",
					class: "syncplay-modal__input",
					placeholder: m(M)("syncplay.roomIdPlaceholder"),
					autocomplete: "off"
				}, null, 8, w), [[g, z.value]])]), a("div", T, [
					a("label", E, p(m(M)("syncplay.roomPassword")), 1),
					a("div", D, [v(a("input", {
						id: "room-password",
						ref_key: "passwordInputEl",
						ref: U,
						"onUpdate:modelValue": l[6] ||= (e) => B.value = e,
						type: V.value ? "text" : "password",
						class: "syncplay-modal__input",
						required: H.value,
						autocomplete: "off",
						spellcheck: "false",
						"aria-describedby": H.value ? "room-password-hint" : void 0
					}, null, 8, O), [[h, B.value]]), a("button", {
						type: "button",
						class: "syncplay-modal__pw-toggle",
						"aria-label": V.value ? m(M)("auth.hidePassword") : m(M)("auth.showPassword"),
						"aria-pressed": V.value,
						onClick: l[7] ||= (e) => V.value = !V.value
					}, [s(b, { name: V.value ? "eye-off" : "eye" }, null, 8, ["name"])], 8, k)]),
					H.value ? (d(), i("p", nn, p(m(M)("syncplay.lockedRoomHint")), 1)) : r("", !0)
				])])),
				K.value ? (d(), i("p", rn, p(K.value), 1)) : r("", !0),
				F.value === "join" && q.value ? (d(), i("div", an, [a("span", null, p(m(M)("syncplay.errorLoadRooms")), 1), a("button", {
					class: "syncplay-modal__rooms-retry",
					type: "button",
					onClick: Z
				}, p(m(M)("common.retry")), 1)])) : r("", !0),
				F.value === "join" && J.value.length > 0 ? (d(), i("div", on, [a("h3", sn, p(m(M)("syncplay.availableRooms")), 1), a("ul", cn, [(d(!0), i(e, null, te(J.value, (e) => (d(), i("li", {
					key: e.id,
					class: "syncplay-modal__room"
				}, [a("button", {
					type: "button",
					class: "syncplay-modal__room-btn",
					onClick: (t) => function(e) {
						F.value = "join", z.value = e.id, R.value = e.name, H.value = !e.isPublic;
					}(e)
				}, [
					s(b, {
						name: "user",
						class: "syncplay-modal__room-icon"
					}),
					a("span", un, p(e.name), 1),
					e.isPublic ? r("", !0) : (d(), n(b, {
						key: 0,
						name: "lock",
						label: m(M)("syncplay.lockedRoom"),
						class: "syncplay-modal__room-lock"
					}, null, 8, ["label"])),
					a("span", dn, p(m(M)("syncplay.members", { count: e.memberCount })), 1)
				], 8, ln)]))), 128))])])) : r("", !0),
				Y.value ? (d(), i("div", er, [s(b, { name: "spinner" }), a("span", null, p(m(M)("common.loading")), 1)])) : r("", !0)
			], 32)]),
			_: 1
		}, 8, ["model-value", "title"]));
	}
}), [["__scopeId", "data-v-4564f3ca"]]);
export { A as t };

//# sourceMappingURL=SyncPlayModal-BfDTF0N6.js.map