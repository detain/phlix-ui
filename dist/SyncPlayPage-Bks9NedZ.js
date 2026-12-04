import { n as e } from "./useMessages-Cv_c630o.js";
import { t } from "./useSyncPlayStore-DGSOHp7k.js";
import { t as n } from "./useToastStore-C4gUSEOn.js";
import { n as r } from "./useApiBase-DXTBY90j.js";
import { t as i } from "./SyncPlayModal-bUW8liwT.js";
import { t as a } from "./Button-CwZhd4pO.js";
import { t as o } from "./ConfirmDialog-DAsplYkB.js";
import { d as s, f as ee } from "./messages-otwvvF1J.js";
import { t as te } from "./Spinner-CftQ87Tn.js";
import { t as ne } from "./Card-Ced-5rFY.js";
import { Fragment as re, computed as c, createElementBlock as l, createElementVNode as u, createTextVNode as d, createVNode as f, defineComponent as p, normalizeClass as ie, onMounted as ae, openBlock as m, ref as h, renderList as g, toDisplayString as _, unref as v, withCtx as y } from "vue";
import { useRoute as b, useRouter as x } from "vue-router";
// src/pages/SyncPlayPage.vue?vue&type=script&setup=true&lang.ts
var S = { class: "syncplay-page" }, C = { class: "syncplay-page__header" }, w = { class: "syncplay-page__title-row" }, T = { class: "syncplay-page__title" }, E = {
	key: 0,
	class: "syncplay-page__loading",
	role: "status",
	"aria-busy": "true"
}, D = {
	key: 1,
	class: "syncplay-page__error",
	role: "alert"
}, O = { class: "syncplay-page__error-text" }, k = {
	key: 2,
	class: "syncplay-page__section"
}, A = { class: "syncplay-page__section-title" }, j = { class: "syncplay-page__room" }, M = { class: "syncplay-page__room-info" }, N = { class: "syncplay-page__room-name" }, P = { class: "syncplay-page__room-meta" }, F = { class: "syncplay-page__room-status" }, oe = { class: "syncplay-page__members" }, I = { class: "syncplay-page__members-title" }, L = { class: "syncplay-page__member-list" }, R = { class: "syncplay-page__member-avatar" }, z = { class: "syncplay-page__member-name" }, B = { class: "syncplay-page__member-role" }, V = {
	key: 3,
	class: "syncplay-page__empty"
}, H = { class: "syncplay-page__empty-text" }, U = { class: "syncplay-page__empty-hint" }, W = { class: "syncplay-page__empty-actions" }, G = /*#__PURE__*/ ee(/* @__PURE__ */ p({
	__name: "SyncPlayPage",
	setup(ee) {
		let { t: p } = e(), G = t(), K = n(), q = r(), J = b(), se = x(), Y = h(!1), X = h(void 0), Z = h(!1), Q = c(() => G.currentRoom ? p("syncplay.leaveConfirm", { name: G.currentRoom.name }) : p("syncplay.leaveRoom")), $ = c(() => q.value);
		function ce(e) {
			switch (e) {
				case "owner": return p("syncplay.roleOwner");
				case "editor": return p("syncplay.roleEditor");
				case "contributor": return p("syncplay.roleContributor");
				case "none": return p("syncplay.roleMember");
				default: return e;
			}
		}
		let le = c(() => {
			switch (G.syncStatus) {
				case "synced": return "check";
				case "outOfSync": return "alert";
				case "re-syncing": return "spinner";
				default: return "check";
			}
		}), ue = c(() => {
			switch (G.syncStatus) {
				case "synced": return p("syncplay.synced");
				case "outOfSync": return p("syncplay.outOfSync");
				case "re-syncing": return p("syncplay.reSyncing");
				default: return p("syncplay.synced");
			}
		});
		async function de() {
			G.isInRoom && G.currentRoom && (await G.refreshState($.value), await G.refreshMembers($.value));
		}
		ae(() => {
			de();
			let e = J.query.room, t = typeof e == "string" ? e : Array.isArray(e) ? e.find((e) => typeof e == "string") : void 0;
			t && t.trim() && (X.value = t.trim(), Y.value = !0);
		});
		async function fe() {
			G.currentRoom && await G.leaveRoom($.value);
		}
		function pe(e) {
			if (K.success(p("syncplay.joinedRoom", { name: e.name })), X.value = void 0, J.query.room !== void 0) {
				let { room: e, ...t } = J.query;
				se.replace({ query: t });
			}
		}
		return (e, t) => (m(), l("div", S, [
			u("header", C, [u("div", w, [u("h1", T, _(v(p)("syncplay.syncPlay")), 1), f(a, {
				variant: "solid",
				onClick: t[0] ||= (e) => Y.value = !0
			}, {
				default: y(() => [f(s, { name: "plus" }), d(" " + _(v(p)("syncplay.createRoom")), 1)]),
				_: 1
			})])]),
			v(G).isLoading ? (m(), l("div", E, [f(te, { label: v(p)("syncplay.loading") }, null, 8, ["label"])])) : v(G).error ? (m(), l("div", D, [
				f(s, {
					name: "error",
					class: "syncplay-page__error-icon"
				}),
				u("p", O, _(v(G).error), 1),
				f(a, {
					variant: "ghost",
					size: "sm",
					onClick: t[1] ||= (e) => v(G).clearError()
				}, {
					default: y(() => [d(_(v(p)("common.dismiss")), 1)]),
					_: 1
				})
			])) : v(G).isInRoom ? (m(), l("section", k, [
				u("h2", A, _(v(p)("syncplay.currentRoom")), 1),
				f(ne, {
					class: "syncplay-page__room-card",
					padding: !1
				}, {
					default: y(() => [u("div", j, [u("div", M, [f(s, {
						name: "user",
						class: "syncplay-page__room-icon"
					}), u("div", null, [u("p", N, _(v(G).currentRoom?.name), 1), u("p", P, _(v(p)("syncplay.members", { count: v(G).members.length })), 1)])]), u("div", F, [u("span", { class: ie(["syncplay-page__status-badge", `syncplay-page__status-badge--${v(G).syncStatus}`]) }, [f(s, {
						name: le.value,
						size: "sm"
					}, null, 8, ["name"]), d(" " + _(ue.value), 1)], 2), f(a, {
						variant: "ghost",
						size: "sm",
						onClick: t[2] ||= (e) => Z.value = !0
					}, {
						default: y(() => [d(_(v(p)("syncplay.leaveRoom")), 1)]),
						_: 1
					})])])]),
					_: 1
				}),
				u("div", oe, [u("h3", I, _(v(p)("syncplay.members", { count: v(G).members.length })), 1), u("ul", L, [(m(!0), l(re, null, g(v(G).members, (e) => (m(), l("li", {
					key: e.id,
					class: "syncplay-page__member"
				}, [
					u("span", R, _(e.name.charAt(0).toUpperCase() ?? "?"), 1),
					u("span", z, _(e.name), 1),
					u("span", B, _(ce(e.role)), 1)
				]))), 128))])])
			])) : (m(), l("div", V, [
				f(s, {
					name: "user",
					class: "syncplay-page__empty-icon"
				}),
				u("p", H, _(v(p)("syncplay.notInRoom")), 1),
				u("p", U, _(v(p)("syncplay.notInRoomHint")), 1),
				u("div", W, [f(a, {
					variant: "solid",
					onClick: t[3] ||= (e) => Y.value = !0
				}, {
					default: y(() => [f(s, { name: "plus" }), d(" " + _(v(p)("syncplay.createRoom")), 1)]),
					_: 1
				})])
			])),
			f(i, {
				modelValue: Y.value,
				"onUpdate:modelValue": t[4] ||= (e) => Y.value = e,
				"prefilled-room-id": X.value,
				onJoined: pe
			}, null, 8, ["modelValue", "prefilled-room-id"]),
			f(o, {
				open: Z.value,
				"onUpdate:open": t[5] ||= (e) => Z.value = e,
				message: Q.value,
				"confirm-label": v(p)("syncplay.leaveRoom"),
				danger: "",
				onConfirm: fe
			}, null, 8, [
				"open",
				"message",
				"confirm-label"
			])
		]));
	}
}), [["__scopeId", "data-v-d14e7072"]]);
export { G as default };

//# sourceMappingURL=SyncPlayPage-Bks9NedZ.js.map