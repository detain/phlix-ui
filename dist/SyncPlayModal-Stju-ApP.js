import { t as e } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
import { t } from "./Icon-CW9FfPUX.js";
import { n } from "./useMessages-DsjD9pAf.js";
import { f as r, t as i, u as a } from "./useSyncPlayStore-Clkf-Zcz.js";
import { S as o } from "./client-56H697Xo.js";
import { t as s } from "./playerErrors-BQWfD8qt.js";
import { n as c } from "./useApiBase-BXD5Hbq6.js";
import { t as l } from "./Modal-DC1pWQ7U.js";
import { t as u } from "./Button-CvISsL1K.js";
import { Fragment as d, computed as f, createBlock as p, createCommentVNode as m, createElementBlock as h, createElementVNode as g, createTextVNode as _, createVNode as v, defineComponent as y, inject as b, nextTick as x, normalizeClass as S, openBlock as C, ref as w, renderList as ee, toDisplayString as T, unref as E, vModelDynamic as D, vModelText as O, watch as k, withCtx as A, withDirectives as j, withModifiers as te } from "vue";
// src/components/syncplay/SyncPlayOverlay.vue?vue&type=script&setup=true&lang.ts
var M = {
	key: 0,
	class: "syncplay-overlay"
}, N = { class: "syncplay-overlay__badge" }, P = { class: "syncplay-overlay__label" }, F = { class: "syncplay-overlay__status-label" }, I = {
	key: 0,
	class: "syncplay-overlay__reconnect",
	role: "alert"
}, L = { class: "syncplay-overlay__reconnect-label" }, R = {
	key: 1,
	class: "syncplay-overlay__parse",
	role: "status"
}, z = { class: "syncplay-overlay__parse-label" }, B = { class: "syncplay-overlay__members" }, ne = { class: "syncplay-overlay__member-count" }, V = { class: "syncplay-overlay__member-list" }, H = { class: "syncplay-overlay__member-name" }, U = {
	key: 0,
	class: "syncplay-overlay__member syncplay-overlay__member--more"
}, W = {
	icon: "check",
	labelKey: "syncplay.synced",
	tone: "synced"
}, G = {
	icon: "spinner",
	labelKey: "syncplay.reSyncing",
	tone: "re-syncing"
}, K = {
	icon: "alert",
	labelKey: "syncplay.outOfSync",
	tone: "outOfSync"
};
function q(e) {
	switch (e) {
		case "synced": return W;
		case "re-syncing": return G;
		default: return K;
	}
}
var J = /*@__PURE__*/ y({
	__name: "SyncPlayOverlay",
	props: { apiBase: {} },
	setup(e) {
		let r = e, { t: a } = n(), o = i(), s = c(), l = f(() => r.apiBase ?? s.value), p = f(() => o.currentRoom?.name ?? "SyncPlay"), y = f(() => o.onlineMembers.length), b = f(() => o.syncStatus), x = f(() => q(b.value)), w = f(() => a(x.value.labelKey)), D = f(() => x.value.icon), O = f(() => o.syncPlayParseErrors);
		async function k() {
			await o.leaveRoom(l.value);
		}
		function j() {
			o.retryRealtimeConnection();
		}
		return (e, n) => E(o).isInRoom ? (C(), h("div", M, [
			g("div", N, [v(t, {
				name: "user",
				class: "syncplay-overlay__icon"
			}), g("span", P, "SyncPlay: " + T(p.value), 1)]),
			g("div", { class: S(["syncplay-overlay__status", `syncplay-overlay__status--${x.value.tone}`]) }, [v(t, {
				name: D.value,
				class: "syncplay-overlay__status-icon"
			}, null, 8, ["name"]), g("span", F, T(w.value), 1)], 2),
			E(o).reconnectExhausted ? (C(), h("div", I, [
				v(t, {
					name: "alert",
					class: "syncplay-overlay__reconnect-icon"
				}),
				g("span", L, T(E(a)("syncplay.reconnectExhausted")), 1),
				v(u, {
					variant: "ghost",
					size: "sm",
					onClick: j
				}, {
					default: A(() => [_(T(E(a)("common.retry")), 1)]),
					_: 1
				})
			])) : m("", !0),
			O.value > 0 ? (C(), h("div", R, [v(t, {
				name: "alert",
				class: "syncplay-overlay__parse-icon"
			}), g("span", z, T(E(a)("syncplay.malformedFrames", { count: O.value })), 1)])) : m("", !0),
			g("div", B, [g("span", ne, [v(t, { name: "user" }), _(" " + T(E(a)("syncplay.members", { count: y.value })), 1)]), g("ul", V, [(C(!0), h(d, null, ee(E(o).onlineMembers.slice(0, 5), (e) => (C(), h("li", {
				key: e.id,
				class: "syncplay-overlay__member"
			}, [n[0] ||= g("span", { class: "syncplay-overlay__member-dot" }, null, -1), g("span", H, T(e.name ?? a("syncplay.unknownMember")), 1)]))), 128)), E(o).onlineMembers.length > 5 ? (C(), h("li", U, T(E(a)("syncplay.moreMembers", { count: E(o).onlineMembers.length - 5 })), 1)) : m("", !0)])]),
			v(u, {
				variant: "ghost",
				size: "sm",
				onClick: k
			}, {
				default: A(() => [_(T(E(a)("syncplay.leaveRoom")), 1)]),
				_: 1
			})
		])) : m("", !0);
	}
}), re = ["aria-label"], ie = ["aria-checked", "tabindex"], ae = ["aria-checked", "tabindex"], oe = {
	key: 0,
	class: "syncplay-modal__fields"
}, se = { class: "syncplay-modal__field" }, ce = {
	class: "syncplay-modal__label",
	for: "room-name"
}, le = ["placeholder"], ue = { class: "syncplay-modal__field" }, de = {
	class: "syncplay-modal__label",
	for: "room-password"
}, et = { class: "syncplay-modal__pw-wrap" }, tt = ["type"], nt = ["aria-label", "aria-pressed"], rt = {
	id: "room-password-optional",
	class: "syncplay-modal__hint"
}, it = {
	key: 1,
	class: "syncplay-modal__fields"
}, at = { class: "syncplay-modal__field" }, ot = {
	class: "syncplay-modal__label",
	for: "room-id"
}, st = ["placeholder", "aria-describedby"], ct = {
	key: 0,
	id: "room-joining",
	class: "syncplay-modal__hint",
	"data-testid": "syncplay-joining-room"
}, lt = { class: "syncplay-modal__field" }, ut = {
	class: "syncplay-modal__label",
	for: "room-password"
}, dt = { class: "syncplay-modal__pw-wrap" }, en = [
	"type",
	"required",
	"aria-describedby"
], tn = ["aria-label", "aria-pressed"], nn = {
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
}, sn = { class: "syncplay-modal__rooms-title" }, cn = { class: "syncplay-modal__rooms-list" }, ln = ["aria-pressed", "onClick"], un = { class: "syncplay-modal__room-name" }, dn = { class: "syncplay-modal__room-count" }, er = {
	key: 5,
	class: "syncplay-modal__rooms-empty",
	"data-testid": "syncplay-rooms-empty",
	role: "status"
}, tr = {
	key: 6,
	class: "syncplay-modal__loading",
	role: "status"
}, Y = /*#__PURE__*/ e(/* @__PURE__ */ y({
	__name: "SyncPlayModal",
	props: {
		modelValue: { type: Boolean },
		apiBase: {},
		prefilledRoomId: {}
	},
	emits: ["update:modelValue", "joined"],
	setup(e, { emit: y }) {
		let M = e, N = y, { t: P } = n(), F = i(), I = c(), L = f(() => M.apiBase ?? I.value), R = w("create"), z = w(null), B = w(null);
		function ne(e) {
			switch (e.key) {
				case "ArrowLeft":
				case "ArrowUp":
					e.preventDefault(), R.value = "create", z.value?.focus();
					break;
				case "ArrowRight":
				case "ArrowDown": e.preventDefault(), R.value = "join", B.value?.focus();
			}
		}
		let V = w(""), H = w(""), U = w(""), W = w(!1), G = w(!1), K = w(null), q = b("phlixConfig", null), J = w(!1), Y = w(null), X = w(!1), Z = w([]), Q = w(!1), nr = f(() => V.value.trim().length > 0), rr = f(() => H.value.trim().length > 0 && (!G.value || U.value !== "")), ir = f(() => (R.value === "create" ? nr.value : rr.value) && !J.value), $ = f(() => Z.value.find((e) => e.id === H.value.trim()) ?? null);
		k(() => M.modelValue, async (e) => {
			e && (Y.value = null, X.value = !1, V.value = "", U.value = "", W.value = !1, G.value = !1, M.prefilledRoomId ? (H.value = M.prefilledRoomId, R.value = "join") : (H.value = "", R.value = "create"), await ar());
		});
		async function ar() {
			Q.value = !0, X.value = !1;
			try {
				let e = new a(L.value);
				Z.value = await e.listGroups();
			} catch (e) {
				Z.value = [], X.value = !0, console.error("[phlix-ui] SyncPlay room listing failed:", e instanceof Error ? e.message : e);
			} finally {
				Q.value = !1;
			}
		}
		async function or() {
			if (ir.value) {
				J.value = !0, Y.value = null;
				try {
					R.value === "create" ? await F.createAndJoinRoom(L.value, {
						name: V.value.trim(),
						password: U.value
					}) : await F.joinRoom(L.value, H.value.trim(), U.value), F.currentRoom && N("joined", F.currentRoom), N("update:modelValue", !1);
				} catch (e) {
					R.value === "join" && r(e) ? (G.value = !0, Y.value = o("syncplay.invalid_password", q?.locale, null), x(() => K.value?.focus())) : Y.value = s(e, q?.locale, R.value === "create" ? P("syncplay.errorCreate") : P("syncplay.errorJoin"));
				} finally {
					J.value = !1;
				}
			}
		}
		function sr() {
			N("update:modelValue", !1);
		}
		return (n, r) => (C(), p(l, {
			"model-value": e.modelValue,
			title: E(P)("syncplay.title"),
			size: "md",
			"onUpdate:modelValue": r[8] ||= (e) => N("update:modelValue", e),
			onClose: sr
		}, {
			footer: A(() => [v(u, {
				variant: "ghost",
				type: "button",
				onClick: sr
			}, {
				default: A(() => [_(T(E(P)("common.close")), 1)]),
				_: 1
			}), v(u, {
				variant: "solid",
				type: "button",
				loading: J.value,
				disabled: !ir.value,
				onClick: or
			}, {
				default: A(() => [_(T(R.value === "create" ? E(P)("syncplay.createRoom") : E(P)("syncplay.joinRoom")), 1)]),
				_: 1
			}, 8, ["loading", "disabled"])]),
			default: A(() => [g("form", {
				class: "syncplay-modal",
				onSubmit: te(or, ["prevent"])
			}, [
				g("div", {
					class: "syncplay-modal__tabs",
					role: "radiogroup",
					"aria-label": E(P)("syncplay.modeSelect"),
					onKeydown: ne
				}, [g("button", {
					ref_key: "createOptionEl",
					ref: z,
					type: "button",
					role: "radio",
					class: S(["syncplay-modal__tab", { "is-active": R.value === "create" }]),
					"aria-checked": R.value === "create",
					tabindex: R.value === "create" ? 0 : -1,
					onClick: r[0] ||= (e) => R.value = "create"
				}, T(E(P)("syncplay.createRoom")), 11, ie), g("button", {
					ref_key: "joinOptionEl",
					ref: B,
					type: "button",
					role: "radio",
					class: S(["syncplay-modal__tab", { "is-active": R.value === "join" }]),
					"aria-checked": R.value === "join",
					tabindex: R.value === "join" ? 0 : -1,
					onClick: r[1] ||= (e) => R.value = "join"
				}, T(E(P)("syncplay.joinRoom")), 11, ae)], 40, re),
				R.value === "create" ? (C(), h("div", oe, [g("div", se, [g("label", ce, T(E(P)("syncplay.roomName")), 1), j(g("input", {
					id: "room-name",
					"onUpdate:modelValue": r[2] ||= (e) => V.value = e,
					type: "text",
					class: "syncplay-modal__input",
					placeholder: E(P)("syncplay.roomNamePlaceholder"),
					autocomplete: "off"
				}, null, 8, le), [[O, V.value]])]), g("div", ue, [
					g("label", de, T(E(P)("syncplay.roomPassword")), 1),
					g("div", et, [j(g("input", {
						id: "room-password",
						"onUpdate:modelValue": r[3] ||= (e) => U.value = e,
						type: W.value ? "text" : "password",
						class: "syncplay-modal__input",
						autocomplete: "off",
						spellcheck: "false",
						"aria-describedby": "room-password-optional"
					}, null, 8, tt), [[D, U.value]]), g("button", {
						type: "button",
						class: "syncplay-modal__pw-toggle",
						"aria-label": W.value ? E(P)("auth.hidePassword") : E(P)("auth.showPassword"),
						"aria-pressed": W.value,
						onClick: r[4] ||= (e) => W.value = !W.value
					}, [v(t, { name: W.value ? "eye-off" : "eye" }, null, 8, ["name"])], 8, nt)]),
					g("p", rt, T(E(P)("syncplay.passwordOptional")), 1)
				])])) : (C(), h("div", it, [g("div", at, [
					g("label", ot, T(E(P)("syncplay.roomId")), 1),
					j(g("input", {
						id: "room-id",
						"onUpdate:modelValue": r[5] ||= (e) => H.value = e,
						type: "text",
						class: "syncplay-modal__input",
						placeholder: E(P)("syncplay.roomIdPlaceholder"),
						autocomplete: "off",
						"aria-describedby": $.value ? "room-joining" : void 0
					}, null, 8, st), [[O, H.value]]),
					$.value ? (C(), h("p", ct, T(E(P)("syncplay.joiningRoom", { name: $.value.name })), 1)) : m("", !0)
				]), g("div", lt, [
					g("label", ut, T(E(P)("syncplay.roomPassword")), 1),
					g("div", dt, [j(g("input", {
						id: "room-password",
						ref_key: "passwordInputEl",
						ref: K,
						"onUpdate:modelValue": r[6] ||= (e) => U.value = e,
						type: W.value ? "text" : "password",
						class: "syncplay-modal__input",
						required: G.value,
						autocomplete: "off",
						spellcheck: "false",
						"aria-describedby": G.value ? "room-password-hint" : void 0
					}, null, 8, en), [[D, U.value]]), g("button", {
						type: "button",
						class: "syncplay-modal__pw-toggle",
						"aria-label": W.value ? E(P)("auth.hidePassword") : E(P)("auth.showPassword"),
						"aria-pressed": W.value,
						onClick: r[7] ||= (e) => W.value = !W.value
					}, [v(t, { name: W.value ? "eye-off" : "eye" }, null, 8, ["name"])], 8, tn)]),
					G.value ? (C(), h("p", nn, T(E(P)("syncplay.lockedRoomHint")), 1)) : m("", !0)
				])])),
				Y.value ? (C(), h("p", rn, T(Y.value), 1)) : m("", !0),
				R.value === "join" && X.value ? (C(), h("div", an, [g("span", null, T(E(P)("syncplay.errorLoadRooms")), 1), g("button", {
					class: "syncplay-modal__rooms-retry",
					type: "button",
					onClick: ar
				}, T(E(P)("common.retry")), 1)])) : m("", !0),
				R.value === "join" && Z.value.length > 0 ? (C(), h("div", on, [g("h3", sn, T(E(P)("syncplay.availableRooms")), 1), g("ul", cn, [(C(!0), h(d, null, ee(Z.value, (e) => (C(), h("li", {
					key: e.id,
					class: "syncplay-modal__room"
				}, [g("button", {
					type: "button",
					class: S(["syncplay-modal__room-btn", { "is-selected": $.value?.id === e.id }]),
					"aria-pressed": $.value?.id === e.id ? "true" : "false",
					onClick: (t) => function(e) {
						R.value = "join", H.value = e.id, V.value = e.name, G.value = !e.isPublic;
					}(e)
				}, [
					v(t, {
						name: "user",
						class: "syncplay-modal__room-icon"
					}),
					g("span", un, T(e.name), 1),
					e.isPublic ? m("", !0) : (C(), p(t, {
						key: 0,
						name: "lock",
						label: E(P)("syncplay.lockedRoom"),
						class: "syncplay-modal__room-lock"
					}, null, 8, ["label"])),
					g("span", dn, T(E(P)("syncplay.members", { count: e.memberCount })), 1)
				], 10, ln)]))), 128))])])) : m("", !0),
				R.value === "join" && !Q.value && !X.value && Z.value.length === 0 ? (C(), h("p", er, T(E(P)("syncplay.noRooms")), 1)) : m("", !0),
				Q.value ? (C(), h("div", tr, [v(t, { name: "spinner" }), g("span", null, T(E(P)("common.loading")), 1)])) : m("", !0)
			], 32)]),
			_: 1
		}, 8, ["model-value", "title"]));
	}
}), [["__scopeId", "data-v-866af2c8"]]);
export { J as n, q as r, Y as t };

//# sourceMappingURL=SyncPlayModal-Stju-ApP.js.map