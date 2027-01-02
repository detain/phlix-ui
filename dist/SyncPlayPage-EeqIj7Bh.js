import { Fragment as e, computed as t, createElementBlock as n, createElementVNode as r, createTextVNode as i, createVNode as a, defineComponent as o, normalizeClass as s, onMounted as c, openBlock as l, ref as u, renderList as d, toDisplayString as f, unref as p, withCtx as m } from "vue";
import { useRoute as h, useRouter as ee } from "vue-router";
import { n as te } from "./useMessages-CHdJ-LPD.js";
import { t as ne } from "./useSyncPlayStore-CeEqrZNd.js";
import { t as re } from "./useToastStore-C-q9iRWV.js";
import { n as ie } from "./useApiBase-BXD5Hbq6.js";
import { t as ae } from "./SyncPlayModal-BCrmo0Dn.js";
import { t as g } from "./Button-CvISsL1K.js";
import { t as _ } from "./ConfirmDialog-Br_nOhyj.js";
import { t as v } from "./Icon-CW9FfPUX.js";
import { t as y } from "./Spinner-CcNNO_Me.js";
import { t as b } from "./Card-oOVf7Pm-.js";
import { t as x } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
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
}, H = { class: "syncplay-page__empty-text" }, U = { class: "syncplay-page__empty-hint" }, W = { class: "syncplay-page__empty-actions" }, G = /*#__PURE__*/ x(/* @__PURE__ */ o({
	__name: "SyncPlayPage",
	setup(o) {
		let { t: x } = te(), G = ne(), K = re(), q = ie(), J = h(), se = ee(), Y = u(!1), X = u(void 0), Z = u(!1), Q = t(() => G.currentRoom ? x("syncplay.leaveConfirm", { name: G.currentRoom.name }) : x("syncplay.leaveRoom")), $ = t(() => q.value);
		function ce(e) {
			switch (e) {
				case "owner": return x("syncplay.roleOwner");
				case "editor": return x("syncplay.roleEditor");
				case "contributor": return x("syncplay.roleContributor");
				case "none": return x("syncplay.roleMember");
				default: return console.warn(`[syncplay] unmapped member role from the wire: ${JSON.stringify(e)}`), x("syncplay.roleMember");
			}
		}
		let le = t(() => {
			switch (G.syncStatus) {
				case "synced": return "check";
				case "outOfSync": return "alert";
				case "re-syncing": return "spinner";
				default: return "check";
			}
		}), ue = t(() => {
			switch (G.syncStatus) {
				case "synced": return x("syncplay.synced");
				case "outOfSync": return x("syncplay.outOfSync");
				case "re-syncing": return x("syncplay.reSyncing");
				default: return x("syncplay.synced");
			}
		});
		async function de() {
			G.isInRoom && G.currentRoom && (await G.refreshState($.value), await G.refreshMembers($.value));
		}
		c(() => {
			de();
			let e = J.query.room, t = typeof e == "string" ? e : Array.isArray(e) ? e.find((e) => typeof e == "string") : void 0;
			t && t.trim() && (X.value = t.trim(), Y.value = !0);
		});
		async function et() {
			G.currentRoom && await G.leaveRoom($.value);
		}
		function tt(e) {
			if (K.success(x("syncplay.joinedRoom", { name: e.name })), X.value = void 0, J.query.room !== void 0) {
				let { room: e, ...t } = J.query;
				se.replace({ query: t });
			}
		}
		return (t, o) => (l(), n("div", S, [
			r("header", C, [r("div", w, [r("h1", T, f(p(x)("syncplay.syncPlay")), 1), a(g, {
				variant: "solid",
				onClick: o[0] ||= (e) => Y.value = !0
			}, {
				default: m(() => [a(v, { name: "plus" }), i(" " + f(p(x)("syncplay.createRoom")), 1)]),
				_: 1
			})])]),
			p(G).isLoading ? (l(), n("div", E, [a(y, { label: p(x)("syncplay.loading") }, null, 8, ["label"])])) : p(G).error ? (l(), n("div", D, [
				a(v, {
					name: "error",
					class: "syncplay-page__error-icon"
				}),
				r("p", O, f(p(G).error), 1),
				a(g, {
					variant: "ghost",
					size: "sm",
					onClick: o[1] ||= (e) => p(G).clearError()
				}, {
					default: m(() => [i(f(p(x)("common.dismiss")), 1)]),
					_: 1
				})
			])) : p(G).isInRoom ? (l(), n("section", k, [
				r("h2", A, f(p(x)("syncplay.currentRoom")), 1),
				a(b, {
					class: "syncplay-page__room-card",
					padding: !1
				}, {
					default: m(() => [r("div", j, [r("div", M, [a(v, {
						name: "user",
						class: "syncplay-page__room-icon"
					}), r("div", null, [r("p", N, f(p(G).currentRoom?.name), 1), r("p", P, f(p(x)("syncplay.members", { count: p(G).members.length })), 1)])]), r("div", F, [r("span", { class: s(["syncplay-page__status-badge", `syncplay-page__status-badge--${p(G).syncStatus}`]) }, [a(v, {
						name: le.value,
						size: "sm"
					}, null, 8, ["name"]), i(" " + f(ue.value), 1)], 2), a(g, {
						variant: "ghost",
						size: "sm",
						onClick: o[2] ||= (e) => Z.value = !0
					}, {
						default: m(() => [i(f(p(x)("syncplay.leaveRoom")), 1)]),
						_: 1
					})])])]),
					_: 1
				}),
				r("div", oe, [r("h3", I, f(p(x)("syncplay.members", { count: p(G).members.length })), 1), r("ul", L, [(l(!0), n(e, null, d(p(G).members, (e) => (l(), n("li", {
					key: e.id,
					class: "syncplay-page__member"
				}, [
					r("span", R, f((e.name ?? x("syncplay.unknownMember")).charAt(0).toUpperCase()), 1),
					r("span", z, f(e.name ?? x("syncplay.unknownMember")), 1),
					r("span", B, f(ce(e.role)), 1)
				]))), 128))])])
			])) : (l(), n("div", V, [
				a(v, {
					name: "user",
					class: "syncplay-page__empty-icon"
				}),
				r("p", H, f(p(x)("syncplay.notInRoom")), 1),
				r("p", U, f(p(x)("syncplay.notInRoomHint")), 1),
				r("div", W, [a(g, {
					variant: "solid",
					onClick: o[3] ||= (e) => Y.value = !0
				}, {
					default: m(() => [a(v, { name: "plus" }), i(" " + f(p(x)("syncplay.createRoom")), 1)]),
					_: 1
				})])
			])),
			a(ae, {
				modelValue: Y.value,
				"onUpdate:modelValue": o[4] ||= (e) => Y.value = e,
				"prefilled-room-id": X.value,
				onJoined: tt
			}, null, 8, ["modelValue", "prefilled-room-id"]),
			a(_, {
				open: Z.value,
				"onUpdate:open": o[5] ||= (e) => Z.value = e,
				message: Q.value,
				"confirm-label": p(x)("syncplay.leaveRoom"),
				danger: "",
				onConfirm: et
			}, null, 8, [
				"open",
				"message",
				"confirm-label"
			])
		]));
	}
}), [["__scopeId", "data-v-180f3439"]]);
export { G as default };

//# sourceMappingURL=SyncPlayPage-EeqIj7Bh.js.map