import { Fragment as e, computed as t, createBlock as n, createCommentVNode as r, createElementBlock as i, createElementVNode as a, createTextVNode as o, createVNode as s, defineComponent as c, inject as l, nextTick as ee, normalizeClass as u, openBlock as d, ref as f, renderList as te, toDisplayString as p, unref as m, vModelDynamic as h, vModelText as g, watch as ne, withCtx as _, withDirectives as v, withModifiers as re } from "vue";
import { t as ie } from "./Modal-DC1pWQ7U.js";
import { t as y } from "./Button-CvISsL1K.js";
import { t as b } from "./Icon-CW9FfPUX.js";
import { n as ae } from "./useMessages-DsjD9pAf.js";
import { f as oe, t as se, u as ce } from "./useSyncPlayStore-Clkf-Zcz.js";
import { t as le } from "./playerErrors-BQWfD8qt.js";
import { S as ue } from "./client-56H697Xo.js";
import { n as de } from "./useApiBase-BXD5Hbq6.js";
import { t as x } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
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
}, nn = { class: "syncplay-modal__field" }, S = {
	class: "syncplay-modal__label",
	for: "room-id"
}, C = ["placeholder", "aria-describedby"], w = {
	key: 0,
	id: "room-joining",
	class: "syncplay-modal__hint",
	"data-testid": "syncplay-joining-room"
}, T = { class: "syncplay-modal__field" }, E = {
	class: "syncplay-modal__label",
	for: "room-password"
}, D = { class: "syncplay-modal__pw-wrap" }, rn = [
	"type",
	"required",
	"aria-describedby"
], an = ["aria-label", "aria-pressed"], on = {
	key: 0,
	id: "room-password-hint",
	class: "syncplay-modal__hint"
}, sn = {
	key: 2,
	class: "syncplay-modal__error",
	role: "alert"
}, cn = {
	key: 3,
	class: "syncplay-modal__rooms-error",
	role: "alert"
}, ln = {
	key: 4,
	class: "syncplay-modal__rooms"
}, un = { class: "syncplay-modal__rooms-title" }, O = { class: "syncplay-modal__rooms-list" }, dn = ["aria-pressed", "onClick"], er = { class: "syncplay-modal__room-name" }, tr = { class: "syncplay-modal__room-count" }, nr = {
	key: 5,
	class: "syncplay-modal__rooms-empty",
	"data-testid": "syncplay-rooms-empty",
	role: "status"
}, rr = {
	key: 6,
	class: "syncplay-modal__loading",
	role: "status"
}, k = /*#__PURE__*/ x(/* @__PURE__ */ c({
	__name: "SyncPlayModal",
	props: {
		modelValue: { type: Boolean },
		apiBase: {},
		prefilledRoomId: {}
	},
	emits: ["update:modelValue", "joined"],
	setup(c, { emit: x }) {
		let k = c, A = x, { t: j } = ae(), M = se(), ir = de(), N = t(() => k.apiBase ?? ir.value), P = f("create"), F = f(null), I = f(null);
		function ar(e) {
			switch (e.key) {
				case "ArrowLeft":
				case "ArrowUp":
					e.preventDefault(), P.value = "create", F.value?.focus();
					break;
				case "ArrowRight":
				case "ArrowDown": e.preventDefault(), P.value = "join", I.value?.focus();
			}
		}
		let L = f(""), R = f(""), z = f(""), B = f(!1), V = f(!1), H = f(null), U = l("phlixConfig", null), W = f(!1), G = f(null), K = f(!1), q = f([]), J = f(!1), or = t(() => L.value.trim().length > 0), sr = t(() => R.value.trim().length > 0 && (!V.value || z.value !== "")), Y = t(() => (P.value === "create" ? or.value : sr.value) && !W.value), X = t(() => q.value.find((e) => e.id === R.value.trim()) ?? null);
		ne(() => k.modelValue, async (e) => {
			e && (G.value = null, K.value = !1, L.value = "", z.value = "", B.value = !1, V.value = !1, k.prefilledRoomId ? (R.value = k.prefilledRoomId, P.value = "join") : (R.value = "", P.value = "create"), await Z());
		});
		async function Z() {
			J.value = !0, K.value = !1;
			try {
				let e = new ce(N.value);
				q.value = await e.listGroups();
			} catch (e) {
				q.value = [], K.value = !0, console.error("[phlix-ui] SyncPlay room listing failed:", e instanceof Error ? e.message : e);
			} finally {
				J.value = !1;
			}
		}
		async function Q() {
			if (Y.value) {
				W.value = !0, G.value = null;
				try {
					P.value === "create" ? await M.createAndJoinRoom(N.value, {
						name: L.value.trim(),
						password: z.value
					}) : await M.joinRoom(N.value, R.value.trim(), z.value), M.currentRoom && A("joined", M.currentRoom), A("update:modelValue", !1);
				} catch (e) {
					P.value === "join" && oe(e) ? (V.value = !0, G.value = ue("syncplay.invalid_password", U?.locale, null), ee(() => H.value?.focus())) : G.value = le(e, U?.locale, P.value === "create" ? j("syncplay.errorCreate") : j("syncplay.errorJoin"));
				} finally {
					W.value = !1;
				}
			}
		}
		function $() {
			A("update:modelValue", !1);
		}
		return (t, l) => (d(), n(ie, {
			"model-value": c.modelValue,
			title: m(j)("syncplay.title"),
			size: "md",
			"onUpdate:modelValue": l[8] ||= (e) => A("update:modelValue", e),
			onClose: $
		}, {
			footer: _(() => [s(y, {
				variant: "ghost",
				type: "button",
				onClick: $
			}, {
				default: _(() => [o(p(m(j)("common.close")), 1)]),
				_: 1
			}), s(y, {
				variant: "solid",
				type: "button",
				loading: W.value,
				disabled: !Y.value,
				onClick: Q
			}, {
				default: _(() => [o(p(P.value === "create" ? m(j)("syncplay.createRoom") : m(j)("syncplay.joinRoom")), 1)]),
				_: 1
			}, 8, ["loading", "disabled"])]),
			default: _(() => [a("form", {
				class: "syncplay-modal",
				onSubmit: re(Q, ["prevent"])
			}, [
				a("div", {
					class: "syncplay-modal__tabs",
					role: "radiogroup",
					"aria-label": m(j)("syncplay.modeSelect"),
					onKeydown: ar
				}, [a("button", {
					ref_key: "createOptionEl",
					ref: F,
					type: "button",
					role: "radio",
					class: u(["syncplay-modal__tab", { "is-active": P.value === "create" }]),
					"aria-checked": P.value === "create",
					tabindex: P.value === "create" ? 0 : -1,
					onClick: l[0] ||= (e) => P.value = "create"
				}, p(m(j)("syncplay.createRoom")), 11, tt), a("button", {
					ref_key: "joinOptionEl",
					ref: I,
					type: "button",
					role: "radio",
					class: u(["syncplay-modal__tab", { "is-active": P.value === "join" }]),
					"aria-checked": P.value === "join",
					tabindex: P.value === "join" ? 0 : -1,
					onClick: l[1] ||= (e) => P.value = "join"
				}, p(m(j)("syncplay.joinRoom")), 11, nt)], 40, et),
				P.value === "create" ? (d(), i("div", rt, [a("div", it, [a("label", at, p(m(j)("syncplay.roomName")), 1), v(a("input", {
					id: "room-name",
					"onUpdate:modelValue": l[2] ||= (e) => L.value = e,
					type: "text",
					class: "syncplay-modal__input",
					placeholder: m(j)("syncplay.roomNamePlaceholder"),
					autocomplete: "off"
				}, null, 8, ot), [[g, L.value]])]), a("div", st, [
					a("label", ct, p(m(j)("syncplay.roomPassword")), 1),
					a("div", lt, [v(a("input", {
						id: "room-password",
						"onUpdate:modelValue": l[3] ||= (e) => z.value = e,
						type: B.value ? "text" : "password",
						class: "syncplay-modal__input",
						autocomplete: "off",
						spellcheck: "false",
						"aria-describedby": "room-password-optional"
					}, null, 8, ut), [[h, z.value]]), a("button", {
						type: "button",
						class: "syncplay-modal__pw-toggle",
						"aria-label": B.value ? m(j)("auth.hidePassword") : m(j)("auth.showPassword"),
						"aria-pressed": B.value,
						onClick: l[4] ||= (e) => B.value = !B.value
					}, [s(b, { name: B.value ? "eye-off" : "eye" }, null, 8, ["name"])], 8, dt)]),
					a("p", en, p(m(j)("syncplay.passwordOptional")), 1)
				])])) : (d(), i("div", tn, [a("div", nn, [
					a("label", S, p(m(j)("syncplay.roomId")), 1),
					v(a("input", {
						id: "room-id",
						"onUpdate:modelValue": l[5] ||= (e) => R.value = e,
						type: "text",
						class: "syncplay-modal__input",
						placeholder: m(j)("syncplay.roomIdPlaceholder"),
						autocomplete: "off",
						"aria-describedby": X.value ? "room-joining" : void 0
					}, null, 8, C), [[g, R.value]]),
					X.value ? (d(), i("p", w, p(m(j)("syncplay.joiningRoom", { name: X.value.name })), 1)) : r("", !0)
				]), a("div", T, [
					a("label", E, p(m(j)("syncplay.roomPassword")), 1),
					a("div", D, [v(a("input", {
						id: "room-password",
						ref_key: "passwordInputEl",
						ref: H,
						"onUpdate:modelValue": l[6] ||= (e) => z.value = e,
						type: B.value ? "text" : "password",
						class: "syncplay-modal__input",
						required: V.value,
						autocomplete: "off",
						spellcheck: "false",
						"aria-describedby": V.value ? "room-password-hint" : void 0
					}, null, 8, rn), [[h, z.value]]), a("button", {
						type: "button",
						class: "syncplay-modal__pw-toggle",
						"aria-label": B.value ? m(j)("auth.hidePassword") : m(j)("auth.showPassword"),
						"aria-pressed": B.value,
						onClick: l[7] ||= (e) => B.value = !B.value
					}, [s(b, { name: B.value ? "eye-off" : "eye" }, null, 8, ["name"])], 8, an)]),
					V.value ? (d(), i("p", on, p(m(j)("syncplay.lockedRoomHint")), 1)) : r("", !0)
				])])),
				G.value ? (d(), i("p", sn, p(G.value), 1)) : r("", !0),
				P.value === "join" && K.value ? (d(), i("div", cn, [a("span", null, p(m(j)("syncplay.errorLoadRooms")), 1), a("button", {
					class: "syncplay-modal__rooms-retry",
					type: "button",
					onClick: Z
				}, p(m(j)("common.retry")), 1)])) : r("", !0),
				P.value === "join" && q.value.length > 0 ? (d(), i("div", ln, [a("h3", un, p(m(j)("syncplay.availableRooms")), 1), a("ul", O, [(d(!0), i(e, null, te(q.value, (e) => (d(), i("li", {
					key: e.id,
					class: "syncplay-modal__room"
				}, [a("button", {
					type: "button",
					class: u(["syncplay-modal__room-btn", { "is-selected": X.value?.id === e.id }]),
					"aria-pressed": X.value?.id === e.id ? "true" : "false",
					onClick: (t) => function(e) {
						P.value = "join", R.value = e.id, L.value = e.name, V.value = !e.isPublic;
					}(e)
				}, [
					s(b, {
						name: "user",
						class: "syncplay-modal__room-icon"
					}),
					a("span", er, p(e.name), 1),
					e.isPublic ? r("", !0) : (d(), n(b, {
						key: 0,
						name: "lock",
						label: m(j)("syncplay.lockedRoom"),
						class: "syncplay-modal__room-lock"
					}, null, 8, ["label"])),
					a("span", tr, p(m(j)("syncplay.members", { count: e.memberCount })), 1)
				], 10, dn)]))), 128))])])) : r("", !0),
				P.value === "join" && !J.value && !K.value && q.value.length === 0 ? (d(), i("p", nr, p(m(j)("syncplay.noRooms")), 1)) : r("", !0),
				J.value ? (d(), i("div", rr, [s(b, { name: "spinner" }), a("span", null, p(m(j)("common.loading")), 1)])) : r("", !0)
			], 32)]),
			_: 1
		}, 8, ["model-value", "title"]));
	}
}), [["__scopeId", "data-v-866af2c8"]]);
export { k as t };

//# sourceMappingURL=SyncPlayModal-CXB67qHA.js.map