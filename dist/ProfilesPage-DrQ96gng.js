import { Fragment as e, computed as t, createCommentVNode as n, createElementBlock as r, createElementVNode as i, createVNode as a, defineComponent as o, onMounted as s, openBlock as c, ref as l, renderList as u, toDisplayString as d, unref as f, vModelText as p, withDirectives as m, withKeys as h } from "vue";
import { r as g } from "./useProfileStore-Cfq_D_25.js";
import { n as _ } from "./useMessages-jvpG1uPT.js";
import { t as v } from "./ConfirmDialog-CdysGDPO.js";
import { t as y } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
// src/pages/ProfilesPage.vue?vue&type=script&setup=true&lang.ts
var b = { class: "manage-profiles" }, x = { class: "manage-profiles__head" }, S = { class: "manage-profiles__title" }, C = { class: "manage-profiles__hint" }, w = {
	key: 0,
	class: "manage-profiles__state",
	"data-testid": "profiles-loading"
}, T = {
	key: 1,
	class: "manage-profiles__state manage-profiles__state--error",
	role: "alert",
	"data-testid": "profiles-error"
}, E = {
	key: 0,
	class: "manage-profiles__state",
	"data-testid": "profiles-empty"
}, ee = {
	class: "manage-profiles__list",
	"data-testid": "profiles-list"
}, D = ["data-testid"], O = ["aria-label"], k = ["disabled"], A = [
	"disabled",
	"data-testid",
	"onClick"
], j = ["data-testid"], M = ["data-testid", "onClick"], N = [
	"disabled",
	"title",
	"data-testid",
	"onClick"
], P = { class: "manage-profiles__create" }, F = ["aria-label"], I = ["disabled"], L = {
	key: 1,
	class: "manage-profiles__state manage-profiles__state--error",
	role: "alert",
	"data-testid": "profiles-mutation-error"
}, R = /*#__PURE__*/ y(/* @__PURE__ */ o({
	__name: "ProfilesPage",
	setup(o) {
		let y = g(), { t: R } = _();
		s(() => {
			y.load();
		});
		let z = t(() => y.loading && !y.loaded), B = t(() => !y.loaded && y.error !== null), V = t(() => y.loaded && y.profiles.length === 0), H = l(null), U = l(""), W = l(!1);
		function G() {
			H.value = null, U.value = "";
		}
		async function K() {
			if (H.value === null || W.value) return;
			let e = U.value.trim();
			if (e.length < 3) y.error = R("profiles.renameTooShort");
			else {
				W.value = !0;
				try {
					await y.rename(H.value, e), G();
				} finally {
					W.value = !1;
				}
			}
		}
		let q = l(null), J = l(null);
		async function Y() {
			let e = J.value;
			if (J.value = null, e && q.value === null) {
				q.value = e.id;
				try {
					await y.removeProfile(e.id);
				} finally {
					q.value = null;
				}
			}
		}
		let X = l(!1), Z = l(""), Q = l(!1);
		async function $() {
			if (Q.value) return;
			let e = Z.value.trim();
			if (e.length < 3) return;
			Q.value = !0;
			let t = await y.createProfile(e);
			Q.value = !1, t && (X.value = !1, Z.value = "");
		}
		async function te(e) {
			await y.switchTo(e.id);
		}
		return (t, o) => (c(), r("section", b, [
			i("header", x, [i("h1", S, d(f(R)("profiles.manageTitle")), 1), i("p", C, d(f(R)("profiles.manageHint")), 1)]),
			z.value ? (c(), r("p", w, d(f(R)("profiles.loading")), 1)) : B.value ? (c(), r("div", T, [i("p", null, d(f(y).error), 1), i("button", {
				type: "button",
				class: "manage-profiles__action",
				"data-testid": "profiles-retry",
				onClick: o[0] ||= (e) => f(y).retry()
			}, d(f(R)("common.retry")), 1)])) : (c(), r(e, { key: 2 }, [
				V.value ? (c(), r("p", E, d(f(R)("profiles.empty")), 1)) : n("", !0),
				i("ul", ee, [(c(!0), r(e, null, u(f(y).profiles, (t) => (c(), r("li", {
					key: t.id,
					class: "manage-profiles__row",
					"data-testid": `profile-row-${t.id}`
				}, [H.value === t.id ? (c(), r(e, { key: 0 }, [
					m(i("input", {
						"onUpdate:modelValue": o[1] ||= (e) => U.value = e,
						class: "manage-profiles__input",
						"data-testid": "profile-rename-input",
						maxlength: 50,
						"aria-label": f(R)("profiles.rename"),
						onKeyup: [h(K, ["enter"]), h(G, ["esc"])]
					}, null, 40, O), [[p, U.value]]),
					i("button", {
						type: "button",
						class: "manage-profiles__action",
						"data-testid": "profile-rename-save",
						disabled: W.value,
						onClick: K
					}, d(f(R)("profiles.save")), 9, k),
					i("button", {
						type: "button",
						class: "manage-profiles__action manage-profiles__action--ghost",
						"data-testid": "profile-rename-cancel",
						onClick: G
					}, d(f(R)("profiles.cancel")), 1)
				], 64)) : (c(), r(e, { key: 1 }, [
					i("button", {
						type: "button",
						class: "manage-profiles__pick",
						disabled: f(y).switchingId !== null,
						"data-testid": `profile-use-${t.id}`,
						onClick: (e) => te(t)
					}, d(t.is_active ? f(R)("profiles.active") : f(R)("profiles.use")), 9, A),
					i("span", {
						class: "manage-profiles__name",
						"data-testid": `profile-name-${t.id}`
					}, d(t.name), 9, j),
					i("button", {
						type: "button",
						class: "manage-profiles__action manage-profiles__action--ghost",
						"data-testid": `profile-rename-${t.id}`,
						onClick: (e) => function(e) {
							H.value = e.id, U.value = e.name;
						}(t)
					}, d(f(R)("profiles.rename")), 9, M),
					i("button", {
						type: "button",
						class: "manage-profiles__action manage-profiles__action--danger",
						disabled: q.value !== null || f(y).profiles.length <= 1,
						title: f(y).profiles.length <= 1 ? f(R)("profiles.deleteBlocked") : void 0,
						"data-testid": `profile-delete-${t.id}`,
						onClick: (e) => function(e) {
							J.value = e;
						}(t)
					}, d(f(R)("profiles.delete")), 9, N)
				], 64))], 8, D))), 128))]),
				i("div", P, [X.value ? (c(), r(e, { key: 1 }, [m(i("input", {
					"onUpdate:modelValue": o[3] ||= (e) => Z.value = e,
					class: "manage-profiles__input",
					"data-testid": "profiles-add-input",
					maxlength: 50,
					"aria-label": f(R)("profiles.add"),
					onKeyup: h($, ["enter"])
				}, null, 40, F), [[p, Z.value]]), i("button", {
					type: "button",
					class: "manage-profiles__action",
					"data-testid": "profiles-add-save",
					disabled: Q.value,
					onClick: $
				}, d(f(R)("profiles.save")), 9, I)], 64)) : (c(), r("button", {
					key: 0,
					type: "button",
					class: "manage-profiles__action",
					"data-testid": "profiles-add-open",
					onClick: o[2] ||= (e) => X.value = !0
				}, " + " + d(f(R)("profiles.add")), 1))]),
				f(y).error ? (c(), r("p", L, d(f(y).error), 1)) : n("", !0)
			], 64)),
			a(v, {
				open: J.value !== null,
				message: J.value ? f(R)("profiles.deleteConfirm", { name: J.value.name }) : "",
				"confirm-label": f(R)("profiles.delete"),
				danger: "",
				"onUpdate:open": o[4] ||= (e) => {
					e || (J.value = null);
				},
				onConfirm: Y
			}, null, 8, [
				"open",
				"message",
				"confirm-label"
			])
		]));
	}
}), [["__scopeId", "data-v-5ebd147c"]]);
export { R as default };

//# sourceMappingURL=ProfilesPage-DrQ96gng.js.map