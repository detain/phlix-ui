import { Fragment as e, computed as ee, createBlock as t, createCommentVNode as n, createElementBlock as r, createElementVNode as i, createTextVNode as a, createVNode as o, defineComponent as s, inject as c, onMounted as l, openBlock as u, ref as d, renderList as f, toDisplayString as p, unref as m, vModelText as h, withCtx as g, withDirectives as _, withModifiers as v } from "vue";
import { t as te } from "./client-BX-_lJa2.js";
import { t as ne } from "./syncPlay-BlvmlaTu.js";
import { t as y } from "./useToastStore-C-q9iRWV.js";
import { r as b } from "./wireErrors-DwE17KLg.js";
import { t as x } from "./Badge-CU4oiu5A.js";
import { t as S } from "./PageHint-CisNonli.js";
import { t as C } from "./helpLinks-CN9XVFOD.js";
import { t as w } from "./Button-CvISsL1K.js";
import { t as T } from "./Modal-BIBLHPXk.js";
import { t as re } from "./Skeleton-BYvmo4Wh.js";
import { t as E } from "./EmptyState-C0b6xKuh.js";
import { c as D } from "./messages-BSikB7pl.js";
import { t as O } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
// src/pages/admin/SyncPlayPage.vue?vue&type=script&setup=true&lang.ts
var k = {
	class: "admin-syncplay",
	"aria-labelledby": "syncplay-heading"
}, ie = { class: "admin-syncplay__head" }, ae = {
	key: 0,
	class: "admin-syncplay__skel"
}, A = {
	key: 3,
	class: "admin__table-wrap"
}, oe = {
	class: "admin-syncplay__table",
	"aria-label": "SyncPlay groups"
}, se = { class: "admin-syncplay__name" }, ce = { class: "admin-syncplay__media" }, le = { class: "admin-syncplay__field" }, ue = { class: "admin-syncplay__field" }, de = { class: "admin-syncplay__field" }, et = { class: "admin-syncplay__field" }, j = "Couldn’t load groups", M = /*#__PURE__*/ O(/* @__PURE__ */ s({
	__name: "SyncPlayPage",
	props: { client: {} },
	setup(s) {
		let O = s, M = c("apiBase", ""), N = c("phlixConfig", null), P = ee(() => typeof M == "string" ? M : M?.value ?? ""), F = new ne(O.client ?? new te({ baseUrl: P.value })), I = y(), L = d([]), R = d(!0), z = d(null);
		async function B() {
			R.value = !0, z.value = null;
			try {
				L.value = await F.listGroups();
			} catch (e) {
				z.value = b(e, j, N?.locale), I.error(z.value);
			} finally {
				R.value = !1;
			}
		}
		let V = d(!1), H = d(""), U = d(""), W = d(!1);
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
					I.error(b(e, "Couldn’t create group.", N?.locale));
				} finally {
					W.value = !1;
				}
			}
		}
		let J = d(!1), Y = d(""), X = d(""), Z = d(!1);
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
					I.error(b(e, "Couldn’t join group.", N?.locale));
				} finally {
					Z.value = !1;
				}
			}
		}
		return l(B), (ee, s) => (u(), r("section", k, [
			i("header", ie, [s[7] ||= i("div", { class: "admin-syncplay__heading-group" }, [i("h1", {
				id: "syncplay-heading",
				class: "admin-syncplay__title"
			}, "SyncPlay"), i("p", { class: "admin-syncplay__subtitle" }, " Watch together with synchronized playback for multiple viewers. ")], -1), o(w, {
				variant: "solid",
				size: "sm",
				"left-icon": "plus",
				onClick: G
			}, {
				default: g(() => [...s[6] ||= [a(" Create group ", -1)]]),
				_: 1
			})]),
			o(S, {
				links: m(C).syncplay.links,
				details: m(C).syncplay.details
			}, {
				default: g(() => [...s[8] ||= [
					a(" SyncPlay keeps playback in step across several viewers so everyone watches the same moment together. ", -1),
					i("strong", null, "Create group", -1),
					a(" starts a new shared session (optionally password-protected), and ", -1),
					i("strong", null, "Join", -1),
					a(" on a listed group lets someone hop into an existing session by ID. ", -1)
				]]),
				_: 1
			}, 8, ["links", "details"]),
			R.value ? (u(), r("div", ae, [o(re, {
				variant: "text",
				lines: 5
			})])) : z.value ? (u(), t(E, {
				key: 1,
				icon: "alert",
				title: j,
				description: z.value && z.value !== j ? z.value : void 0,
				role: "alert"
			}, {
				actions: g(() => [o(w, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: B
				}, {
					default: g(() => [...s[9] ||= [a("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : L.value.length === 0 ? (u(), t(E, {
				key: 2,
				icon: "tv",
				title: "No groups yet",
				description: "Create one to start watching together."
			}, {
				actions: g(() => [o(w, {
					variant: "solid",
					size: "sm",
					"left-icon": "plus",
					onClick: G
				}, {
					default: g(() => [...s[10] ||= [a(" Create group ", -1)]]),
					_: 1
				})]),
				_: 1
			})) : (u(), r("div", A, [i("table", oe, [s[13] ||= i("thead", null, [i("tr", null, [
				i("th", { scope: "col" }, "Name"),
				i("th", { scope: "col" }, "Members"),
				i("th", { scope: "col" }, "Status"),
				i("th", { scope: "col" }, "Media"),
				i("th", {
					scope: "col",
					class: "admin-syncplay__actions-col"
				}, "Actions")
			])], -1), i("tbody", null, [(u(!0), r(e, null, f(L.value, (e) => (u(), r("tr", { key: e.id }, [
				i("td", null, [i("span", se, p(e.name), 1), e.has_password ? (u(), t(x, {
					key: 0,
					tone: "warning"
				}, {
					default: g(() => [...s[11] ||= [a("Password", -1)]]),
					_: 1
				})) : n("", !0)]),
				i("td", null, p(function(e) {
					return D(e, "member", "members");
				}(e.member_count)), 1),
				i("td", null, [o(x, { tone: e.is_playing ? "accent" : "neutral" }, {
					default: g(() => [a(p(e.is_playing ? "Playing" : "Idle"), 1)]),
					_: 2
				}, 1032, ["tone"])]),
				i("td", ce, p(e.current_media ?? "—"), 1),
				i("td", null, [o(w, {
					variant: "ghost",
					size: "sm",
					"aria-label": `Join ${e.name}`,
					onClick: (ee) => function(e) {
						Y.value = e ?? "", X.value = "", J.value = !0;
					}(e.id)
				}, {
					default: g(() => [...s[12] ||= [a(" Join ", -1)]]),
					_: 1
				}, 8, ["aria-label", "onClick"])])
			]))), 128))])])])),
			o(T, {
				modelValue: V.value,
				"onUpdate:modelValue": s[2] ||= (e) => V.value = e,
				title: "Create SyncPlay group",
				onClose: K
			}, {
				footer: g(() => [o(w, {
					variant: "ghost",
					size: "sm",
					onClick: K
				}, {
					default: g(() => [...s[16] ||= [a("Cancel", -1)]]),
					_: 1
				}), o(w, {
					variant: "solid",
					size: "sm",
					loading: W.value,
					onClick: q
				}, {
					default: g(() => [...s[17] ||= [a(" Create group ", -1)]]),
					_: 1
				}, 8, ["loading"])]),
				default: g(() => [i("form", {
					class: "admin-syncplay__form",
					onSubmit: v(q, ["prevent"])
				}, [i("label", le, [s[14] ||= i("span", { class: "admin-syncplay__label" }, "Group name", -1), _(i("input", {
					"onUpdate:modelValue": s[0] ||= (e) => H.value = e,
					type: "text",
					class: "admin-syncplay__input",
					autocomplete: "off",
					placeholder: "Movie Night",
					required: ""
				}, null, 512), [[h, H.value]])]), i("label", ue, [s[15] ||= i("span", { class: "admin-syncplay__label" }, "Password (optional)", -1), _(i("input", {
					"onUpdate:modelValue": s[1] ||= (e) => U.value = e,
					type: "password",
					class: "admin-syncplay__input",
					autocomplete: "new-password",
					"data-lpignore": "true",
					"data-1p-ignore": "",
					"data-bwignore": "",
					"data-form-type": "other",
					placeholder: "Leave empty for an open group"
				}, null, 512), [[h, U.value]])])], 32)]),
				_: 1
			}, 8, ["modelValue"]),
			o(T, {
				modelValue: J.value,
				"onUpdate:modelValue": s[5] ||= (e) => J.value = e,
				title: "Join SyncPlay group",
				onClose: Q
			}, {
				footer: g(() => [o(w, {
					variant: "ghost",
					size: "sm",
					onClick: Q
				}, {
					default: g(() => [...s[20] ||= [a("Cancel", -1)]]),
					_: 1
				}), o(w, {
					variant: "solid",
					size: "sm",
					loading: Z.value,
					onClick: $
				}, {
					default: g(() => [...s[21] ||= [a(" Join group ", -1)]]),
					_: 1
				}, 8, ["loading"])]),
				default: g(() => [i("form", {
					class: "admin-syncplay__form",
					onSubmit: v($, ["prevent"])
				}, [i("label", de, [s[18] ||= i("span", { class: "admin-syncplay__label" }, "Group ID", -1), _(i("input", {
					"onUpdate:modelValue": s[3] ||= (e) => Y.value = e,
					type: "text",
					class: "admin-syncplay__input",
					autocomplete: "off",
					placeholder: "sp_abc123def456",
					required: ""
				}, null, 512), [[h, Y.value]])]), i("label", et, [s[19] ||= i("span", { class: "admin-syncplay__label" }, "Password (if required)", -1), _(i("input", {
					"onUpdate:modelValue": s[4] ||= (e) => X.value = e,
					type: "password",
					class: "admin-syncplay__input",
					autocomplete: "new-password",
					"data-lpignore": "true",
					"data-1p-ignore": "",
					"data-bwignore": "",
					"data-form-type": "other",
					placeholder: "Leave empty if no password"
				}, null, 512), [[h, X.value]])])], 32)]),
				_: 1
			}, 8, ["modelValue"])
		]));
	}
}), [["__scopeId", "data-v-4eb0d2a7"]]);
export { M as default };

//# sourceMappingURL=SyncPlayPage-LuHO-eVh.js.map