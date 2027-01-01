import { Fragment as e, computed as t, createBlock as n, createCommentVNode as r, createElementBlock as i, createElementVNode as a, createTextVNode as o, createVNode as s, defineComponent as c, inject as l, normalizeClass as u, onMounted as d, openBlock as f, ref as p, renderList as m, toDisplayString as h, unref as g, withCtx as _ } from "vue";
import { RouterLink as v, RouterView as y } from "vue-router";
import { t as b } from "./Icon-CW9FfPUX.js";
import { I as x, N as S, t as C } from "./client-BWZ05dEV.js";
import { n as w } from "./useNow-rr-491h2.js";
import { t as T } from "./updates-BqA9Qi11.js";
import { t as E } from "./Button-CvISsL1K.js";
import { t as D } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
// src/components/admin/UpdateAvailableBanner.vue?vue&type=script&setup=true&lang.ts
var O = ["data-variant"], k = { class: "update-banner__body" }, A = {
	id: "update-banner-title",
	class: "update-banner__title"
}, j = {
	key: 0,
	class: "update-banner__versions"
}, M = {
	key: 1,
	class: "update-banner__versions"
}, N = {
	key: 2,
	class: "update-banner__error"
}, P = {
	key: 3,
	class: "update-banner__command"
}, F = {
	class: "update-banner__announcement",
	"aria-live": "polite"
}, I = /*#__PURE__*/ D(/* @__PURE__ */ c({
	__name: "UpdateAvailableBanner",
	setup(c) {
		let m = [
			401,
			403,
			404
		], g = l("apiBase", ""), v = t(() => typeof g == "string" ? g : g?.value ?? ""), y = new T(new C({ baseUrl: v.value })), D = w(), I = p(null), L = p(null), R = p(""), z = t(() => I.value?.updateAvailable === !0), B = t(() => {
			let e = I.value;
			return e === null || !e.checkEnabled ? null : e.lastError;
		}), V = t(() => B.value ?? L.value), H = t(() => z.value || V.value !== null), U = t(() => z.value ? "update" : "warning"), W = t(() => I.value?.currentVersion ?? ""), G = t(() => I.value?.latestVersion ?? null), K = t(() => I.value?.updateCommand ?? ""), q = t(() => z.value && K.value !== ""), J = t(() => {
			let e = I.value?.lastCheckedAt ?? null;
			return e === null ? "never" : Y(e);
		});
		function Y(e) {
			let t = Math.floor(D.value / 1e3 - e);
			if (t < 60) return `${Math.max(t, 0)}s ago`;
			let n = Math.floor(t / 60);
			if (n < 60) return `${n}m ago`;
			let r = Math.floor(n / 60);
			return r < 24 ? `${r}h ago` : `${Math.floor(r / 24)}d ago`;
		}
		function X(e) {
			return e instanceof S && m.includes(e.status);
		}
		async function Z() {
			try {
				I.value = await y.getStatus(), L.value = null;
			} catch (e) {
				I.value = null, L.value = X(e) ? null : x(e, "Couldn’t reach the update check.");
			}
		}
		async function Q() {
			let e = K.value;
			if (e !== "") try {
				await navigator.clipboard.writeText(e), R.value = "Update command copied to clipboard.";
			} catch {
				R.value = "Couldn’t copy the update command — copy it manually instead.";
			}
		}
		return d(() => {
			Z();
		}), (t, c) => H.value ? (f(), i("section", {
			key: 0,
			class: u(["update-banner", `update-banner--${U.value}`]),
			"data-variant": U.value,
			role: "status",
			"aria-labelledby": "update-banner-title"
		}, [
			s(b, {
				name: U.value === "update" ? "arrow-up" : "alert",
				class: "update-banner__icon",
				"aria-hidden": "true"
			}, null, 8, ["name"]),
			a("div", k, [
				a("p", A, [U.value === "update" ? (f(), i(e, { key: 0 }, [o("Update available")], 64)) : (f(), i(e, { key: 1 }, [o("Update check is not working")], 64))]),
				U.value === "update" ? (f(), i("p", j, " Running " + h(W.value) + " — " + h(G.value) + " is available. ", 1)) : (f(), i("p", M, " Running " + h(W.value) + ". Last successful check: " + h(J.value) + ". ", 1)),
				V.value === null ? r("", !0) : (f(), i("p", N, h(V.value), 1)),
				q.value ? (f(), i("code", P, h(K.value), 1)) : r("", !0),
				a("p", F, h(R.value), 1)
			]),
			q.value ? (f(), n(E, {
				key: 0,
				class: "update-banner__copy",
				variant: "outline",
				size: "sm",
				"left-icon": "check",
				onClick: Q
			}, {
				default: _(() => [...c[0] ||= [o(" Copy update command ", -1)]]),
				_: 1
			})) : r("", !0)
		], 10, O)) : r("", !0);
	}
}), [["__scopeId", "data-v-ebd92cbf"]]), L = { class: "admin" }, R = { class: "admin__sidebar" }, z = {
	class: "admin__nav",
	"aria-labelledby": "admin-nav-heading"
}, B = { class: "admin__label" }, V = { class: "admin__content" }, H = /* @__PURE__ */ c({
	__name: "AdminLayout",
	props: {
		base: { default: "/app" },
		pages: { default: () => [] }
	},
	setup(o) {
		let c = o, l = t(() => c.pages.map((e) => ({
			id: e.name,
			label: e.label,
			icon: e.icon,
			to: `${c.base}/admin/${e.path}`
		})));
		return (t, o) => (f(), i("div", L, [a("aside", R, [o[0] ||= a("p", {
			id: "admin-nav-heading",
			class: "admin__heading"
		}, "Admin", -1), a("nav", z, [(f(!0), i(e, null, m(l.value, (e) => (f(), n(g(v), {
			key: e.id,
			to: e.to ?? "",
			class: "admin__link"
		}, {
			default: _(() => [e.icon ? (f(), n(b, {
				key: 0,
				name: e.icon,
				class: "admin__icon",
				"aria-hidden": "true"
			}, null, 8, ["name"])) : r("", !0), a("span", B, h(e.label), 1)]),
			_: 2
		}, 1032, ["to"]))), 128))])]), a("div", V, [s(I), s(g(y))])]));
	}
});
export { H as default };

//# sourceMappingURL=AdminLayout-B3T4R5SH.js.map