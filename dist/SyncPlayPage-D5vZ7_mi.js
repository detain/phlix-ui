import { Fragment as e, computed as t, createElementBlock as n, createElementVNode as r, createTextVNode as i, createVNode as a, defineComponent as o, normalizeClass as ee, onMounted as te, onScopeDispose as ne, openBlock as s, ref as c, renderList as re, toDisplayString as l, unref as u, watch as ie, withCtx as d } from "vue";
import { useRoute as ae, useRouter as oe } from "vue-router";
import { n as f } from "./useMessages-DsjD9pAf.js";
import { t as p } from "./useSyncPlayStore-Clkf-Zcz.js";
import { t as se } from "./useToastStore-C-q9iRWV.js";
import { n as ce } from "./useApiBase-BXD5Hbq6.js";
import { r as le, t as ue } from "./SyncPlayModal-Stju-ApP.js";
import { t as m } from "./Button-CvISsL1K.js";
import { t as de } from "./ConfirmDialog-BERLS5Lb.js";
import { t as h } from "./Icon-CW9FfPUX.js";
import { t as et } from "./Spinner-BX5AdmOo.js";
import { t as tt } from "./Card-oOVf7Pm-.js";
import { t as g } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
// src/pages/SyncPlayPage.vue?vue&type=script&setup=true&lang.ts
var _ = { class: "syncplay-page" }, v = { class: "syncplay-page__header" }, y = { class: "syncplay-page__title-row" }, b = { class: "syncplay-page__title" }, x = {
	key: 0,
	class: "syncplay-page__loading",
	role: "status",
	"aria-busy": "true"
}, S = {
	key: 1,
	class: "syncplay-page__error",
	role: "alert"
}, C = { class: "syncplay-page__error-text" }, w = {
	key: 2,
	class: "syncplay-page__section"
}, T = { class: "syncplay-page__section-title" }, E = { class: "syncplay-page__room" }, D = { class: "syncplay-page__room-info" }, O = { class: "syncplay-page__room-name" }, k = { class: "syncplay-page__room-meta" }, A = { class: "syncplay-page__room-status" }, j = { class: "syncplay-page__members" }, M = { class: "syncplay-page__members-title" }, N = { class: "syncplay-page__member-list" }, P = { class: "syncplay-page__member-avatar" }, F = { class: "syncplay-page__member-name" }, I = { class: "syncplay-page__member-role" }, L = {
	key: 3,
	class: "syncplay-page__empty"
}, R = { class: "syncplay-page__empty-text" }, z = { class: "syncplay-page__empty-hint" }, nt = { class: "syncplay-page__empty-actions" }, B = 1e4, V = /*#__PURE__*/ g(/* @__PURE__ */ o({
	__name: "SyncPlayPage",
	setup(o) {
		let { t: g } = f(), V = p(), H = se(), rt = ce(), U = ae(), it = oe(), W = c(!1), G = c(void 0), K = c(!1), at = t(() => V.currentRoom ? g("syncplay.leaveConfirm", { name: V.currentRoom.name }) : g("syncplay.leaveRoom")), q = t(() => rt.value);
		function ot(e) {
			switch (e) {
				case "owner": return g("syncplay.roleOwner");
				case "editor": return g("syncplay.roleEditor");
				case "contributor": return g("syncplay.roleContributor");
				case "none": return g("syncplay.roleMember");
				default: return console.warn(`[syncplay] unmapped member role from the wire: ${JSON.stringify(e)}`), g("syncplay.roleMember");
			}
		}
		let J = t(() => le(V.syncStatus)), st = t(() => J.value.icon), ct = t(() => g(J.value.labelKey));
		function Y() {
			return !V.isInRoom || !V.currentRoom ? Promise.resolve() : (async () => {
				await V.refreshState(q.value), await V.refreshMembers(q.value);
			})().then(() => {
				X = !1;
			}).catch(lt);
		}
		let X = !1;
		function lt() {
			X || (X = !0, H.error(V.error ?? g("syncplay.errorRefreshState")));
		}
		let Z = null;
		function Q() {
			Z !== null && (clearInterval(Z), Z = null);
		}
		function $() {
			Q(), Z = setInterval(() => {
				!V.isInRoom || !V.currentRoom ? Q() : Y();
			}, B);
		}
		ie(() => V.isInRoom && V.currentRoom ? V.currentSession?.id ?? null : null, (e, t) => {
			e === null ? Q() : (e !== t && Y(), $());
		}), ne(Q), te(() => {
			Y(), V.isInRoom && V.currentRoom && $();
			let e = U.query.room, t = typeof e == "string" ? e : Array.isArray(e) ? e.find((e) => typeof e == "string") : void 0;
			t && t.trim() && (G.value = t.trim(), W.value = !0);
		});
		async function ut() {
			V.currentRoom && await V.leaveRoom(q.value);
		}
		function dt(e) {
			if (H.success(g("syncplay.joinedRoom", { name: e.name })), G.value = void 0, U.query.room !== void 0) {
				let { room: e, ...t } = U.query;
				it.replace({ query: t });
			}
		}
		return (t, o) => (s(), n("div", _, [
			r("header", v, [r("div", y, [r("h1", b, l(u(g)("syncplay.syncPlay")), 1), a(m, {
				variant: "solid",
				onClick: o[0] ||= (e) => W.value = !0
			}, {
				default: d(() => [a(h, { name: "plus" }), i(" " + l(u(g)("syncplay.createRoom")), 1)]),
				_: 1
			})])]),
			u(V).isLoading ? (s(), n("div", x, [a(et, { label: u(g)("syncplay.loading") }, null, 8, ["label"])])) : u(V).error ? (s(), n("div", S, [
				a(h, {
					name: "error",
					class: "syncplay-page__error-icon"
				}),
				r("p", C, l(u(V).error), 1),
				a(m, {
					variant: "ghost",
					size: "sm",
					onClick: o[1] ||= (e) => u(V).clearError()
				}, {
					default: d(() => [i(l(u(g)("common.dismiss")), 1)]),
					_: 1
				})
			])) : u(V).isInRoom ? (s(), n("section", w, [
				r("h2", T, l(u(g)("syncplay.currentRoom")), 1),
				a(tt, {
					class: "syncplay-page__room-card",
					padding: !1
				}, {
					default: d(() => [r("div", E, [r("div", D, [a(h, {
						name: "user",
						class: "syncplay-page__room-icon"
					}), r("div", null, [r("p", O, l(u(V).currentRoom?.name), 1), r("p", k, l(u(g)("syncplay.members", { count: u(V).members.length })), 1)])]), r("div", A, [r("span", { class: ee(["syncplay-page__status-badge", `syncplay-page__status-badge--${J.value.tone}`]) }, [a(h, {
						name: st.value,
						size: "sm"
					}, null, 8, ["name"]), i(" " + l(ct.value), 1)], 2), a(m, {
						variant: "ghost",
						size: "sm",
						onClick: o[2] ||= (e) => K.value = !0
					}, {
						default: d(() => [i(l(u(g)("syncplay.leaveRoom")), 1)]),
						_: 1
					})])])]),
					_: 1
				}),
				r("div", j, [r("h3", M, l(u(g)("syncplay.members", { count: u(V).members.length })), 1), r("ul", N, [(s(!0), n(e, null, re(u(V).members, (e) => (s(), n("li", {
					key: e.id,
					class: "syncplay-page__member"
				}, [
					r("span", P, l((e.name ?? g("syncplay.unknownMember")).charAt(0).toUpperCase()), 1),
					r("span", F, l(e.name ?? g("syncplay.unknownMember")), 1),
					r("span", I, l(ot(e.role)), 1)
				]))), 128))])])
			])) : (s(), n("div", L, [
				a(h, {
					name: "user",
					class: "syncplay-page__empty-icon"
				}),
				r("p", R, l(u(g)("syncplay.notInRoom")), 1),
				r("p", z, l(u(g)("syncplay.notInRoomHint")), 1),
				r("div", nt, [a(m, {
					variant: "solid",
					onClick: o[3] ||= (e) => W.value = !0
				}, {
					default: d(() => [a(h, { name: "plus" }), i(" " + l(u(g)("syncplay.createRoom")), 1)]),
					_: 1
				})])
			])),
			a(ue, {
				modelValue: W.value,
				"onUpdate:modelValue": o[4] ||= (e) => W.value = e,
				"prefilled-room-id": G.value,
				onJoined: dt
			}, null, 8, ["modelValue", "prefilled-room-id"]),
			a(de, {
				open: K.value,
				"onUpdate:open": o[5] ||= (e) => K.value = e,
				message: at.value,
				"confirm-label": u(g)("syncplay.leaveRoom"),
				danger: "",
				onConfirm: ut
			}, null, 8, [
				"open",
				"message",
				"confirm-label"
			])
		]));
	}
}), [["__scopeId", "data-v-1f975292"]]);
export { B as ROSTER_POLL_MS, V as default };

//# sourceMappingURL=SyncPlayPage-D5vZ7_mi.js.map