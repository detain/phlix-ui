import { Fragment as e, computed as t, createBlock as n, createCommentVNode as r, createElementBlock as i, createElementVNode as a, createTextVNode as o, createVNode as s, defineComponent as c, inject as l, normalizeClass as u, onMounted as d, openBlock as f, ref as p, renderList as m, toDisplayString as h, unref as g, withCtx as _ } from "vue";
import { RouterLink as v, RouterView as y } from "vue-router";
import { d as b, f as x } from "./messages-DNOvS52D.js";
import { F as S, M as C, t as w } from "./client-BcECtrP-.js";
import { t as T } from "./updates-w9dfdvK_.js";
import { t as E } from "./Button-BPdIqb1d.js";
// src/components/admin/UpdateAvailableBanner.vue?vue&type=script&setup=true&lang.ts
var D = ["data-variant"], O = { class: "update-banner__body" }, k = {
	id: "update-banner-title",
	class: "update-banner__title"
}, A = {
	key: 0,
	class: "update-banner__versions"
}, j = {
	key: 1,
	class: "update-banner__versions"
}, M = {
	key: 2,
	class: "update-banner__error"
}, N = {
	key: 3,
	class: "update-banner__command"
}, P = {
	class: "update-banner__announcement",
	"aria-live": "polite"
}, F = /*#__PURE__*/ x(/* @__PURE__ */ c({
	__name: "UpdateAvailableBanner",
	setup(c) {
		let m = [
			401,
			403,
			404
		], g = l("apiBase", ""), v = t(() => typeof g == "string" ? g : g?.value ?? ""), y = new T(new w({ baseUrl: v.value })), x = p(null), F = p(null), I = p(""), L = t(() => x.value?.updateAvailable === !0), R = t(() => {
			let e = x.value;
			return e === null || !e.checkEnabled ? null : e.lastError;
		}), z = t(() => R.value ?? F.value), B = t(() => L.value || z.value !== null), V = t(() => L.value ? "update" : "warning"), H = t(() => x.value?.currentVersion ?? ""), U = t(() => x.value?.latestVersion ?? null), W = t(() => x.value?.updateCommand ?? ""), G = t(() => L.value && W.value !== ""), K = t(() => {
			let e = x.value?.lastCheckedAt ?? null;
			return e === null ? "never" : q(e);
		});
		function q(e) {
			let t = Math.floor(Date.now() / 1e3 - e);
			if (t < 60) return `${Math.max(t, 0)}s ago`;
			let n = Math.floor(t / 60);
			if (n < 60) return `${n}m ago`;
			let r = Math.floor(n / 60);
			return r < 24 ? `${r}h ago` : `${Math.floor(r / 24)}d ago`;
		}
		function J(e) {
			return e instanceof C && m.includes(e.status);
		}
		async function Y() {
			try {
				x.value = await y.getStatus(), F.value = null;
			} catch (e) {
				x.value = null, F.value = J(e) ? null : S(e, "Couldn’t reach the update check.");
			}
		}
		async function X() {
			let e = W.value;
			if (e !== "") try {
				await navigator.clipboard.writeText(e), I.value = "Update command copied to clipboard.";
			} catch {
				I.value = "Couldn’t copy the update command — copy it manually instead.";
			}
		}
		return d(() => {
			Y();
		}), (t, c) => B.value ? (f(), i("section", {
			key: 0,
			class: u(["update-banner", `update-banner--${V.value}`]),
			"data-variant": V.value,
			role: "status",
			"aria-labelledby": "update-banner-title"
		}, [
			s(b, {
				name: V.value === "update" ? "arrow-up" : "alert",
				class: "update-banner__icon",
				"aria-hidden": "true"
			}, null, 8, ["name"]),
			a("div", O, [
				a("p", k, [V.value === "update" ? (f(), i(e, { key: 0 }, [o("Update available")], 64)) : (f(), i(e, { key: 1 }, [o("Update check is not working")], 64))]),
				V.value === "update" ? (f(), i("p", A, " Running " + h(H.value) + " — " + h(U.value) + " is available. ", 1)) : (f(), i("p", j, " Running " + h(H.value) + ". Last successful check: " + h(K.value) + ". ", 1)),
				z.value === null ? r("", !0) : (f(), i("p", M, h(z.value), 1)),
				G.value ? (f(), i("code", N, h(W.value), 1)) : r("", !0),
				a("p", P, h(I.value), 1)
			]),
			G.value ? (f(), n(E, {
				key: 0,
				class: "update-banner__copy",
				variant: "outline",
				size: "sm",
				"left-icon": "check",
				onClick: X
			}, {
				default: _(() => [...c[0] ||= [o(" Copy update command ", -1)]]),
				_: 1
			})) : r("", !0)
		], 10, D)) : r("", !0);
	}
}), [["__scopeId", "data-v-0cd1f0a0"]]), I = { class: "admin" }, L = { class: "admin__sidebar" }, R = {
	class: "admin__nav",
	"aria-labelledby": "admin-nav-heading"
}, z = { class: "admin__label" }, B = { class: "admin__content" }, V = /* @__PURE__ */ c({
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
		return (t, o) => (f(), i("div", I, [a("aside", L, [o[0] ||= a("p", {
			id: "admin-nav-heading",
			class: "admin__heading"
		}, "Admin", -1), a("nav", R, [(f(!0), i(e, null, m(l.value, (e) => (f(), n(g(v), {
			key: e.id,
			to: e.to ?? "",
			class: "admin__link"
		}, {
			default: _(() => [e.icon ? (f(), n(b, {
				key: 0,
				name: e.icon,
				class: "admin__icon",
				"aria-hidden": "true"
			}, null, 8, ["name"])) : r("", !0), a("span", z, h(e.label), 1)]),
			_: 2
		}, 1032, ["to"]))), 128))])]), a("div", B, [s(F), s(g(y))])]));
	}
});
export { V as default };

//# sourceMappingURL=AdminLayout-BB5lIpZH.js.map