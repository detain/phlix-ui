import { t as e } from "./client-CeOWigCl.js";
import { t } from "./services-BZbVowMH.js";
import { t as n } from "./useToastStore-C4gUSEOn.js";
import { r } from "./wireErrors-D3U4fL0a.js";
import { t as i } from "./Button-BL2R8l_1.js";
import { t as ee } from "./PageHint-C5JRxIfZ.js";
import { t as a } from "./helpLinks-3xhEuW25.js";
import { t as o } from "./Badge-Ig175Oq8.js";
import { t as s } from "./Skeleton-DZ88oZf2.js";
import { t as c } from "./EmptyState-Bb6NljWZ.js";
import { f as l } from "./messages-DJWXoUr6.js";
import { Fragment as u, computed as d, createBlock as f, createCommentVNode as p, createElementBlock as m, createElementVNode as h, createTextVNode as g, createVNode as _, defineComponent as v, inject as y, onMounted as te, openBlock as b, ref as x, toDisplayString as S, unref as C, withCtx as w } from "vue";
import { useRoute as ne, useRouter as T } from "vue-router";
// src/pages/admin/ServicesPage.vue?vue&type=script&setup=true&lang.ts
var E = {
	class: "admin-services",
	"aria-labelledby": "services-heading"
}, D = {
	class: "admin-services__section",
	"aria-labelledby": "trakt-heading"
}, O = { class: "admin-services__section-head" }, re = { class: "admin-services__card" }, ie = {
	key: 0,
	class: "admin-services__loading",
	"aria-hidden": "true"
}, ae = {
	key: 0,
	class: "admin-services__dl"
}, k = {
	key: 1,
	class: "admin-services__hint"
}, oe = { class: "admin-services__actions" }, A = {
	class: "admin-services__section",
	"aria-labelledby": "lastfm-heading"
}, j = { class: "admin-services__section-head" }, M = { class: "admin-services__card" }, N = {
	key: 0,
	class: "admin-services__loading",
	"aria-hidden": "true"
}, se = {
	key: 0,
	class: "admin-services__dl"
}, ce = {
	key: 1,
	class: "admin-services__hint"
}, le = { class: "admin-services__actions" }, P = /*#__PURE__*/ l(/* @__PURE__ */ v({
	__name: "ServicesPage",
	props: { client: {} },
	setup(l) {
		let v = l, P = y("apiBase", ""), F = y("phlixConfig", null), I = d(() => typeof P == "string" ? P : P?.value ?? ""), L = new t(v.client ?? new e({ baseUrl: I.value })), R = n(), z = ne(), B = T(), V = x(null), H = x(!0), U = x(null), W = x(!1), G = d(() => V.value?.configured === !1);
		async function K() {
			H.value = !0, U.value = null;
			try {
				V.value = await L.getTraktStatus();
			} catch (e) {
				U.value = r(e, "Failed to load Trakt status.", F?.locale), R.error(U.value);
			} finally {
				H.value = !1;
			}
		}
		function ue() {
			L.navigateToTraktAuthorize();
		}
		async function de() {
			if (!W.value) {
				W.value = !0;
				try {
					await L.disconnectTrakt(), R.success("Trakt disconnected."), await K();
				} catch (e) {
					R.error(r(e, "Failed to disconnect Trakt.", F?.locale));
				} finally {
					W.value = !1;
				}
			}
		}
		let q = x(null), J = x(!0), Y = x(null), X = x(!1), Z = d(() => q.value?.api_key_set === !1);
		async function Q() {
			J.value = !0, Y.value = null;
			try {
				q.value = await L.getLastfmStatus();
			} catch (e) {
				Y.value = r(e, "Failed to load Last.fm status.", F?.locale), R.error(Y.value);
			} finally {
				J.value = !1;
			}
		}
		function fe() {
			L.navigateToLastfmConnect();
		}
		async function pe() {
			if (!X.value) {
				X.value = !0;
				try {
					await L.disconnectLastfm(), R.success("Last.fm disconnected."), await Q();
				} catch (e) {
					R.error(r(e, "Failed to disconnect Last.fm.", F?.locale));
				} finally {
					X.value = !1;
				}
			}
		}
		function me(e) {
			let t = z?.query?.[e], n = Array.isArray(t) ? t[0] : t;
			return typeof n == "string" ? n : void 0;
		}
		function he(e) {
			if (!z || !B) return;
			let t = { ...z.query };
			delete t[e], B.replace({ query: t });
		}
		async function $(e, t) {
			let n = me(e);
			if (n === void 0) return;
			let r = e === "lastfm" ? "Last.fm" : "Trakt";
			n === "connected" ? R.success(`${r} connected.`) : n === "not_configured" ? R.error(e === "lastfm" ? "Add a Last.fm API key first." : "Add Trakt client ID and secret first.") : R.error(`${r} connection failed. Please try again.`), he(e), await t();
		}
		return te(() => {
			K(), Q(), $("lastfm", Q), $("trakt", K);
		}), (e, t) => (b(), m("section", E, [
			t[12] ||= h("header", { class: "admin-services__head" }, [h("h1", {
				id: "services-heading",
				class: "admin-services__title"
			}, "Services")], -1),
			_(ee, {
				links: C(a).services.links,
				details: C(a).services.details
			}, {
				default: w(() => [...t[0] ||= [
					g(" Link your ", -1),
					h("strong", null, "Trakt.tv", -1),
					g(" and ", -1),
					h("strong", null, "Last.fm", -1),
					g(" accounts so watches and listens are scrobbled automatically. ", -1),
					h("strong", null, "Connect", -1),
					g(" starts the sign-in flow for a service (it's greyed out until you add that service's API keys under Settings), and ", -1),
					h("strong", null, "Disconnect", -1),
					g(" unlinks it. The badge beside each service shows whether it’s currently connected. ", -1)
				]]),
				_: 1
			}, 8, ["links", "details"]),
			h("section", D, [h("div", O, [t[1] ||= h("h2", {
				id: "trakt-heading",
				class: "admin-services__section-title"
			}, "Trakt.tv", -1), V.value === null ? p("", !0) : (b(), f(o, {
				key: 0,
				tone: V.value.connected ? "success" : "neutral",
				label: V.value.connected ? "Connected" : "Not connected"
			}, {
				default: w(() => [g(S(V.value.connected ? "Connected" : "Not connected"), 1)]),
				_: 1
			}, 8, ["tone", "label"]))]), h("div", re, [H.value ? (b(), m("div", ie, [_(s, {
				variant: "text",
				lines: 2
			})])) : V.value === null ? (b(), f(c, {
				key: 1,
				icon: "alert",
				title: "Couldn’t load Trakt",
				description: U.value ?? void 0
			}, {
				actions: w(() => [_(i, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: K
				}, {
					default: w(() => [...t[2] ||= [g("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : (b(), m(u, { key: 2 }, [
				V.value.connected && V.value.username !== null ? (b(), m("dl", ae, [t[3] ||= h("dt", null, "Username", -1), h("dd", null, S(V.value.username), 1)])) : p("", !0),
				!V.value.connected && G.value ? (b(), m("p", k, [...t[4] ||= [
					g(" Trakt isn’t configured yet. Register an application at ", -1),
					h("a", {
						href: "https://trakt.tv/oauth/applications",
						target: "_blank",
						rel: "noopener noreferrer"
					}, "trakt.tv/oauth/applications", -1),
					g(" (set its redirect URI to this server's ", -1),
					h("code", null, "/api/v1/oauth/trakt/callback", -1),
					g("), then add the client ID and secret in Settings or via the ", -1),
					h("code", null, "TRAKT_CLIENT_ID", -1),
					g(" / ", -1),
					h("code", null, "TRAKT_CLIENT_SECRET", -1),
					g(" environment variables. ", -1)
				]])) : p("", !0),
				h("div", oe, [V.value.connected ? (b(), f(i, {
					key: 1,
					variant: "outline",
					loading: W.value,
					onClick: de
				}, {
					default: w(() => [g(S(W.value ? "Disconnecting" : "Disconnect"), 1)]),
					_: 1
				}, 8, ["loading"])) : (b(), f(i, {
					key: 0,
					variant: "solid",
					disabled: G.value,
					title: G.value ? "Add Trakt client ID and secret first" : void 0,
					onClick: ue
				}, {
					default: w(() => [...t[5] ||= [g(" Connect to Trakt ", -1)]]),
					_: 1
				}, 8, ["disabled", "title"]))])
			], 64))])]),
			h("section", A, [h("div", j, [t[6] ||= h("h2", {
				id: "lastfm-heading",
				class: "admin-services__section-title"
			}, "Last.fm", -1), q.value === null ? p("", !0) : (b(), f(o, {
				key: 0,
				tone: q.value.connected ? "success" : "neutral",
				label: q.value.connected ? "Connected" : "Not connected"
			}, {
				default: w(() => [g(S(q.value.connected ? "Connected" : "Not connected"), 1)]),
				_: 1
			}, 8, ["tone", "label"]))]), h("div", M, [J.value ? (b(), m("div", N, [_(s, {
				variant: "text",
				lines: 2
			})])) : q.value === null ? (b(), f(c, {
				key: 1,
				icon: "alert",
				title: "Couldn’t load Last.fm",
				description: Y.value ?? void 0
			}, {
				actions: w(() => [_(i, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: Q
				}, {
					default: w(() => [...t[7] ||= [g("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : (b(), m(u, { key: 2 }, [
				q.value.connected && q.value.username !== null ? (b(), m("dl", se, [
					t[8] ||= h("dt", null, "Username", -1),
					h("dd", null, S(q.value.username), 1),
					t[9] ||= h("dt", null, "API key", -1),
					h("dd", null, S(q.value.api_key_set ? "Set" : "Not set"), 1)
				])) : p("", !0),
				!q.value.connected && Z.value ? (b(), m("p", ce, [...t[10] ||= [
					g(" Last.fm isn’t configured yet. Register an API account at ", -1),
					h("a", {
						href: "https://www.last.fm/api/account/create",
						target: "_blank",
						rel: "noopener noreferrer"
					}, "last.fm/api/account/create", -1),
					g(", then add the Last.fm API key and secret in Settings or via the ", -1),
					h("code", null, "LASTFM_API_KEY", -1),
					g(" / ", -1),
					h("code", null, "LASTFM_API_SECRET", -1),
					g(" environment variables. ", -1)
				]])) : p("", !0),
				h("div", le, [q.value.connected ? (b(), f(i, {
					key: 1,
					variant: "outline",
					loading: X.value,
					onClick: pe
				}, {
					default: w(() => [g(S(X.value ? "Disconnecting" : "Disconnect"), 1)]),
					_: 1
				}, 8, ["loading"])) : (b(), f(i, {
					key: 0,
					variant: "solid",
					disabled: Z.value,
					title: Z.value ? "Add a Last.fm API key first" : void 0,
					onClick: fe
				}, {
					default: w(() => [...t[11] ||= [g(" Connect Last.fm ", -1)]]),
					_: 1
				}, 8, ["disabled", "title"]))])
			], 64))])])
		]));
	}
}), [["__scopeId", "data-v-009e0e12"]]);
export { P as default };

//# sourceMappingURL=ServicesPage-CWUqnYNY.js.map