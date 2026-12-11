import { t as e } from "./client-CK5-Gw7N.js";
import { t } from "./syncPlay-BetSGgrK.js";
import { t as n } from "./useToastStore-C4gUSEOn.js";
import { r } from "./wireErrors-DheLYjp4.js";
import { t as i } from "./Badge-WI8cqfTf.js";
import { t as ee } from "./PageHint-DW6JDPyw.js";
import { t as a } from "./helpLinks-BiOTyPos.js";
import { t as o } from "./Button-vXcAhJq4.js";
import { t as s } from "./Modal-B8-acZLs.js";
import { t as c } from "./Skeleton-hadcC6aV.js";
import { t as l } from "./EmptyState-BkTKUlNZ.js";
import { c as te, f as u } from "./messages-CJrHtZON.js";
import { Fragment as d, computed as ne, createBlock as f, createCommentVNode as re, createElementBlock as p, createElementVNode as m, createTextVNode as h, createVNode as g, defineComponent as _, inject as v, onMounted as y, openBlock as b, ref as x, renderList as S, toDisplayString as C, unref as w, vModelText as T, withCtx as E, withDirectives as D, withModifiers as O } from "vue";
// src/pages/admin/SyncPlayPage.vue?vue&type=script&setup=true&lang.ts
var ie = {
	class: "admin-syncplay",
	"aria-labelledby": "syncplay-heading"
}, ae = { class: "admin-syncplay__head" }, oe = {
	key: 0,
	class: "admin-syncplay__skel"
}, k = {
	key: 3,
	class: "admin__table-wrap"
}, se = {
	class: "admin-syncplay__table",
	"aria-label": "SyncPlay groups"
}, ce = { class: "admin-syncplay__name" }, A = { class: "admin-syncplay__media" }, j = { class: "admin-syncplay__field" }, le = { class: "admin-syncplay__field" }, ue = { class: "admin-syncplay__field" }, de = { class: "admin-syncplay__field" }, M = "Couldn’t load groups", N = /*#__PURE__*/ u(/* @__PURE__ */ _({
	__name: "SyncPlayPage",
	props: { client: {} },
	setup(u) {
		let _ = u, N = v("apiBase", ""), P = v("phlixConfig", null), fe = ne(() => typeof N == "string" ? N : N?.value ?? ""), F = new t(_.client ?? new e({ baseUrl: fe.value })), I = n(), L = x([]), R = x(!0), z = x(null);
		async function B() {
			R.value = !0, z.value = null;
			try {
				L.value = await F.listGroups();
			} catch (e) {
				z.value = r(e, M, P?.locale), I.error(z.value);
			} finally {
				R.value = !1;
			}
		}
		let V = x(!1), H = x(""), U = x(""), W = x(!1);
		function G() {
			H.value = "", U.value = "", V.value = !0;
		}
		function K() {
			V.value = !1;
		}
		async function q() {
			if (!H.value.trim()) I.error("Group name is required.");
			else {
				W.value = !0;
				try {
					let e = { name: H.value.trim() };
					U.value.trim() && (e.password = U.value.trim()), await F.createGroup(e), I.success("Group created."), K(), await B();
				} catch (e) {
					I.error(r(e, "Couldn’t create group.", P?.locale));
				} finally {
					W.value = !1;
				}
			}
		}
		let J = x(!1), Y = x(""), X = x(""), Z = x(!1);
		function pe(e) {
			Y.value = e ?? "", X.value = "", J.value = !0;
		}
		function Q() {
			J.value = !1;
		}
		async function $() {
			if (!Y.value.trim()) I.error("Group ID is required.");
			else {
				Z.value = !0;
				try {
					let e = {};
					X.value.trim() && (e.password = X.value.trim()), await F.joinGroup(Y.value.trim(), e), I.success("Joined group."), Q();
				} catch (e) {
					I.error(r(e, "Couldn’t join group.", P?.locale));
				} finally {
					Z.value = !1;
				}
			}
		}
		function me(e) {
			return te(e, "member", "members");
		}
		return y(B), (e, t) => (b(), p("section", ie, [
			m("header", ae, [t[7] ||= m("div", { class: "admin-syncplay__heading-group" }, [m("h1", {
				id: "syncplay-heading",
				class: "admin-syncplay__title"
			}, "SyncPlay"), m("p", { class: "admin-syncplay__subtitle" }, " Watch together with synchronized playback for multiple viewers. ")], -1), g(o, {
				variant: "solid",
				size: "sm",
				"left-icon": "plus",
				onClick: G
			}, {
				default: E(() => [...t[6] ||= [h(" Create group ", -1)]]),
				_: 1
			})]),
			g(ee, {
				links: w(a).syncplay.links,
				details: w(a).syncplay.details
			}, {
				default: E(() => [...t[8] ||= [
					h(" SyncPlay keeps playback in step across several viewers so everyone watches the same moment together. ", -1),
					m("strong", null, "Create group", -1),
					h(" starts a new shared session (optionally password-protected), and ", -1),
					m("strong", null, "Join", -1),
					h(" on a listed group lets someone hop into an existing session by ID. ", -1)
				]]),
				_: 1
			}, 8, ["links", "details"]),
			R.value ? (b(), p("div", oe, [g(c, {
				variant: "text",
				lines: 5
			})])) : z.value ? (b(), f(l, {
				key: 1,
				icon: "alert",
				title: M,
				description: z.value && z.value !== M ? z.value : void 0
			}, {
				actions: E(() => [g(o, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: B
				}, {
					default: E(() => [...t[9] ||= [h("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : L.value.length === 0 ? (b(), f(l, {
				key: 2,
				icon: "tv",
				title: "No groups yet",
				description: "Create one to start watching together."
			}, {
				actions: E(() => [g(o, {
					variant: "solid",
					size: "sm",
					"left-icon": "plus",
					onClick: G
				}, {
					default: E(() => [...t[10] ||= [h(" Create group ", -1)]]),
					_: 1
				})]),
				_: 1
			})) : (b(), p("div", k, [m("table", se, [t[13] ||= m("thead", null, [m("tr", null, [
				m("th", { scope: "col" }, "Name"),
				m("th", { scope: "col" }, "Members"),
				m("th", { scope: "col" }, "Status"),
				m("th", { scope: "col" }, "Media"),
				m("th", {
					scope: "col",
					class: "admin-syncplay__actions-col"
				}, "Actions")
			])], -1), m("tbody", null, [(b(!0), p(d, null, S(L.value, (e) => (b(), p("tr", { key: e.id }, [
				m("td", null, [m("span", ce, C(e.name), 1), e.has_password ? (b(), f(i, {
					key: 0,
					tone: "warning"
				}, {
					default: E(() => [...t[11] ||= [h("Password", -1)]]),
					_: 1
				})) : re("", !0)]),
				m("td", null, C(me(e.member_count)), 1),
				m("td", null, [g(i, { tone: e.is_playing ? "accent" : "neutral" }, {
					default: E(() => [h(C(e.is_playing ? "Playing" : "Idle"), 1)]),
					_: 2
				}, 1032, ["tone"])]),
				m("td", A, C(e.current_media ?? "—"), 1),
				m("td", null, [g(o, {
					variant: "ghost",
					size: "sm",
					"aria-label": `Join ${e.name}`,
					onClick: (t) => pe(e.id)
				}, {
					default: E(() => [...t[12] ||= [h(" Join ", -1)]]),
					_: 1
				}, 8, ["aria-label", "onClick"])])
			]))), 128))])])])),
			g(s, {
				modelValue: V.value,
				"onUpdate:modelValue": t[2] ||= (e) => V.value = e,
				title: "Create SyncPlay group",
				onClose: K
			}, {
				footer: E(() => [g(o, {
					variant: "ghost",
					size: "sm",
					onClick: K
				}, {
					default: E(() => [...t[16] ||= [h("Cancel", -1)]]),
					_: 1
				}), g(o, {
					variant: "solid",
					size: "sm",
					loading: W.value,
					onClick: q
				}, {
					default: E(() => [...t[17] ||= [h(" Create group ", -1)]]),
					_: 1
				}, 8, ["loading"])]),
				default: E(() => [m("form", {
					class: "admin-syncplay__form",
					onSubmit: O(q, ["prevent"])
				}, [m("label", j, [t[14] ||= m("span", { class: "admin-syncplay__label" }, "Group name", -1), D(m("input", {
					"onUpdate:modelValue": t[0] ||= (e) => H.value = e,
					type: "text",
					class: "admin-syncplay__input",
					autocomplete: "off",
					placeholder: "Movie Night",
					required: ""
				}, null, 512), [[T, H.value]])]), m("label", le, [t[15] ||= m("span", { class: "admin-syncplay__label" }, "Password (optional)", -1), D(m("input", {
					"onUpdate:modelValue": t[1] ||= (e) => U.value = e,
					type: "password",
					class: "admin-syncplay__input",
					autocomplete: "new-password",
					"data-lpignore": "true",
					"data-1p-ignore": "",
					"data-bwignore": "",
					"data-form-type": "other",
					placeholder: "Leave empty for an open group"
				}, null, 512), [[T, U.value]])])], 32)]),
				_: 1
			}, 8, ["modelValue"]),
			g(s, {
				modelValue: J.value,
				"onUpdate:modelValue": t[5] ||= (e) => J.value = e,
				title: "Join SyncPlay group",
				onClose: Q
			}, {
				footer: E(() => [g(o, {
					variant: "ghost",
					size: "sm",
					onClick: Q
				}, {
					default: E(() => [...t[20] ||= [h("Cancel", -1)]]),
					_: 1
				}), g(o, {
					variant: "solid",
					size: "sm",
					loading: Z.value,
					onClick: $
				}, {
					default: E(() => [...t[21] ||= [h(" Join group ", -1)]]),
					_: 1
				}, 8, ["loading"])]),
				default: E(() => [m("form", {
					class: "admin-syncplay__form",
					onSubmit: O($, ["prevent"])
				}, [m("label", ue, [t[18] ||= m("span", { class: "admin-syncplay__label" }, "Group ID", -1), D(m("input", {
					"onUpdate:modelValue": t[3] ||= (e) => Y.value = e,
					type: "text",
					class: "admin-syncplay__input",
					autocomplete: "off",
					placeholder: "sp_abc123def456",
					required: ""
				}, null, 512), [[T, Y.value]])]), m("label", de, [t[19] ||= m("span", { class: "admin-syncplay__label" }, "Password (if required)", -1), D(m("input", {
					"onUpdate:modelValue": t[4] ||= (e) => X.value = e,
					type: "password",
					class: "admin-syncplay__input",
					autocomplete: "new-password",
					"data-lpignore": "true",
					"data-1p-ignore": "",
					"data-bwignore": "",
					"data-form-type": "other",
					placeholder: "Leave empty if no password"
				}, null, 512), [[T, X.value]])])], 32)]),
				_: 1
			}, 8, ["modelValue"])
		]));
	}
}), [["__scopeId", "data-v-123b61ad"]]);
export { N as default };

//# sourceMappingURL=SyncPlayPage-H_qMAiz9.js.map