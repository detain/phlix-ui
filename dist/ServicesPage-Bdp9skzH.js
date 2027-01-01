import { Fragment as e, computed as t, createBlock as n, createCommentVNode as r, createElementBlock as i, createElementVNode as a, createTextVNode as o, createVNode as s, defineComponent as c, inject as l, onMounted as u, openBlock as d, ref as f, toDisplayString as p, unref as m, withCtx as h } from "vue";
import { useRoute as g, useRouter as _ } from "vue-router";
import { t as v } from "./client-Gi6lB8DW.js";
import { t as y } from "./services-DgqYFdbh.js";
import { t as b } from "./useToastStore-C-q9iRWV.js";
import { r as x } from "./wireErrors-DEq1PSP-.js";
import { t as S } from "./Button-CvISsL1K.js";
import { t as ee } from "./PageHint-KVXh9h1w.js";
import { t as C } from "./helpLinks-CN9XVFOD.js";
import { t as w } from "./Badge-CU4oiu5A.js";
import { t as T } from "./Skeleton-BYvmo4Wh.js";
import { t as E } from "./EmptyState-C0b6xKuh.js";
import { t as D } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
// src/pages/admin/ServicesPage.vue?vue&type=script&setup=true&lang.ts
var O = {
	class: "admin-services",
	"aria-labelledby": "services-heading"
}, k = {
	class: "admin-services__section",
	"aria-labelledby": "trakt-heading"
}, A = { class: "admin-services__section-head" }, te = { class: "admin-services__card" }, ne = {
	key: 0,
	class: "admin-services__loading",
	"aria-hidden": "true"
}, j = {
	key: 0,
	class: "admin-services__dl"
}, M = {
	key: 1,
	class: "admin-services__hint"
}, re = { class: "admin-services__actions" }, ie = {
	class: "admin-services__section",
	"aria-labelledby": "lastfm-heading"
}, ae = { class: "admin-services__section-head" }, oe = { class: "admin-services__card" }, se = {
	key: 0,
	class: "admin-services__loading",
	"aria-hidden": "true"
}, ce = {
	key: 0,
	class: "admin-services__dl"
}, le = {
	key: 1,
	class: "admin-services__hint"
}, N = { class: "admin-services__actions" }, P = /*#__PURE__*/ D(/* @__PURE__ */ c({
	__name: "ServicesPage",
	props: { client: {} },
	setup(c) {
		let D = c, P = l("apiBase", ""), F = l("phlixConfig", null), I = t(() => typeof P == "string" ? P : P?.value ?? ""), L = new y(D.client ?? new v({ baseUrl: I.value })), R = b(), z = g(), B = _(), V = f(null), H = f(!0), U = f(null), W = f(!1), G = t(() => V.value?.configured === !1);
		async function K() {
			H.value = !0, U.value = null;
			try {
				V.value = await L.getTraktStatus();
			} catch (e) {
				U.value = x(e, "Couldn’t load Trakt status.", F?.locale), R.error(U.value);
			} finally {
				H.value = !1;
			}
		}
		function ue() {
			window.location.href = L.traktAuthorizeUrl();
		}
		async function de() {
			if (!W.value) {
				W.value = !0;
				try {
					await L.disconnectTrakt(), R.success("Trakt disconnected."), await K();
				} catch (e) {
					R.error(x(e, "Couldn’t disconnect Trakt.", F?.locale));
				} finally {
					W.value = !1;
				}
			}
		}
		let q = f(null), J = f(!0), Y = f(null), X = f(!1), Z = t(() => q.value?.api_key_set === !1);
		async function Q() {
			J.value = !0, Y.value = null;
			try {
				q.value = await L.getLastfmStatus();
			} catch (e) {
				Y.value = x(e, "Couldn’t load Last.fm status.", F?.locale), R.error(Y.value);
			} finally {
				J.value = !1;
			}
		}
		function et() {
			window.location.href = L.lastfmConnectUrl();
		}
		async function tt() {
			if (!X.value) {
				X.value = !0;
				try {
					await L.disconnectLastfm(), R.success("Last.fm disconnected."), await Q();
				} catch (e) {
					R.error(x(e, "Couldn’t disconnect Last.fm.", F?.locale));
				} finally {
					X.value = !1;
				}
			}
		}
		function nt(e) {
			if (!z || !B) return;
			let t = { ...z.query };
			delete t[e], B.replace({ query: t });
		}
		async function $(e, t) {
			let n = function(e) {
				let t = z?.query?.[e], n = Array.isArray(t) ? t[0] : t;
				return typeof n == "string" ? n : void 0;
			}(e);
			if (n === void 0) return;
			let r = e === "lastfm" ? "Last.fm" : "Trakt";
			n === "connected" ? R.success(`${r} connected.`) : n === "not_configured" ? R.error(e === "lastfm" ? "Add a Last.fm API key first." : "Add Trakt client ID and secret first.") : R.error(`${r} connection failed. Please try again.`), nt(e), await t();
		}
		return u(() => {
			K(), Q(), $("lastfm", Q), $("trakt", K);
		}), (t, c) => (d(), i("section", O, [
			c[12] ||= a("header", { class: "admin-services__head" }, [a("h1", {
				id: "services-heading",
				class: "admin-services__title"
			}, "Services")], -1),
			s(ee, {
				links: m(C).services.links,
				details: m(C).services.details
			}, {
				default: h(() => [...c[0] ||= [
					o(" Link your ", -1),
					a("strong", null, "Trakt.tv", -1),
					o(" and ", -1),
					a("strong", null, "Last.fm", -1),
					o(" accounts so watches and listens are scrobbled automatically. ", -1),
					a("strong", null, "Connect", -1),
					o(" starts the sign-in flow for a service (it's greyed out until you add that service's API keys under Settings), and ", -1),
					a("strong", null, "Disconnect", -1),
					o(" unlinks it. The badge beside each service shows whether it’s currently connected. ", -1)
				]]),
				_: 1
			}, 8, ["links", "details"]),
			a("section", k, [a("div", A, [c[1] ||= a("h2", {
				id: "trakt-heading",
				class: "admin-services__section-title"
			}, "Trakt.tv", -1), V.value === null ? r("", !0) : (d(), n(w, {
				key: 0,
				tone: V.value.connected ? "success" : "neutral",
				label: V.value.connected ? "Connected" : "Not connected"
			}, {
				default: h(() => [o(p(V.value.connected ? "Connected" : "Not connected"), 1)]),
				_: 1
			}, 8, ["tone", "label"]))]), a("div", te, [H.value ? (d(), i("div", ne, [s(T, {
				variant: "text",
				lines: 2
			})])) : V.value === null ? (d(), n(E, {
				key: 1,
				icon: "alert",
				title: "Couldn’t load Trakt",
				description: U.value ?? void 0,
				role: "alert"
			}, {
				actions: h(() => [s(S, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: K
				}, {
					default: h(() => [...c[2] ||= [o("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : (d(), i(e, { key: 2 }, [
				V.value.connected && V.value.username !== null ? (d(), i("dl", j, [c[3] ||= a("dt", null, "Username", -1), a("dd", null, p(V.value.username), 1)])) : r("", !0),
				!V.value.connected && G.value ? (d(), i("p", M, [...c[4] ||= [
					o(" Trakt isn’t configured yet. Register an application at ", -1),
					a("a", {
						href: "https://trakt.tv/oauth/applications",
						target: "_blank",
						rel: "noopener noreferrer"
					}, "trakt.tv/oauth/applications", -1),
					o(" (set its redirect URI to this server's ", -1),
					a("code", null, "/api/v1/oauth/trakt/callback", -1),
					o("), then add the client ID and secret in Settings or via the ", -1),
					a("code", null, "TRAKT_CLIENT_ID", -1),
					o(" / ", -1),
					a("code", null, "TRAKT_CLIENT_SECRET", -1),
					o(" environment variables. ", -1)
				]])) : r("", !0),
				a("div", re, [V.value.connected ? (d(), n(S, {
					key: 1,
					variant: "outline",
					loading: W.value,
					onClick: de
				}, {
					default: h(() => [o(p(W.value ? "Disconnecting" : "Disconnect"), 1)]),
					_: 1
				}, 8, ["loading"])) : (d(), n(S, {
					key: 0,
					variant: "solid",
					disabled: G.value,
					title: G.value ? "Add Trakt client ID and secret first" : void 0,
					onClick: ue
				}, {
					default: h(() => [...c[5] ||= [o(" Connect to Trakt ", -1)]]),
					_: 1
				}, 8, ["disabled", "title"]))])
			], 64))])]),
			a("section", ie, [a("div", ae, [c[6] ||= a("h2", {
				id: "lastfm-heading",
				class: "admin-services__section-title"
			}, "Last.fm", -1), q.value === null ? r("", !0) : (d(), n(w, {
				key: 0,
				tone: q.value.connected ? "success" : "neutral",
				label: q.value.connected ? "Connected" : "Not connected"
			}, {
				default: h(() => [o(p(q.value.connected ? "Connected" : "Not connected"), 1)]),
				_: 1
			}, 8, ["tone", "label"]))]), a("div", oe, [J.value ? (d(), i("div", se, [s(T, {
				variant: "text",
				lines: 2
			})])) : q.value === null ? (d(), n(E, {
				key: 1,
				icon: "alert",
				title: "Couldn’t load Last.fm",
				description: Y.value ?? void 0,
				role: "alert"
			}, {
				actions: h(() => [s(S, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: Q
				}, {
					default: h(() => [...c[7] ||= [o("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : (d(), i(e, { key: 2 }, [
				q.value.connected && q.value.username !== null ? (d(), i("dl", ce, [
					c[8] ||= a("dt", null, "Username", -1),
					a("dd", null, p(q.value.username), 1),
					c[9] ||= a("dt", null, "API key", -1),
					a("dd", null, p(q.value.api_key_set ? "Set" : "Not set"), 1)
				])) : r("", !0),
				!q.value.connected && Z.value ? (d(), i("p", le, [...c[10] ||= [
					o(" Last.fm isn’t configured yet. Register an API account at ", -1),
					a("a", {
						href: "https://www.last.fm/api/account/create",
						target: "_blank",
						rel: "noopener noreferrer"
					}, "last.fm/api/account/create", -1),
					o(", then add the Last.fm API key and secret in Settings or via the ", -1),
					a("code", null, "LASTFM_API_KEY", -1),
					o(" / ", -1),
					a("code", null, "LASTFM_API_SECRET", -1),
					o(" environment variables. ", -1)
				]])) : r("", !0),
				a("div", N, [q.value.connected ? (d(), n(S, {
					key: 1,
					variant: "outline",
					loading: X.value,
					onClick: tt
				}, {
					default: h(() => [o(p(X.value ? "Disconnecting" : "Disconnect"), 1)]),
					_: 1
				}, 8, ["loading"])) : (d(), n(S, {
					key: 0,
					variant: "solid",
					disabled: Z.value,
					title: Z.value ? "Add a Last.fm API key first" : void 0,
					onClick: et
				}, {
					default: h(() => [...c[11] ||= [o(" Connect Last.fm ", -1)]]),
					_: 1
				}, 8, ["disabled", "title"]))])
			], 64))])])
		]));
	}
}), [["__scopeId", "data-v-b0228354"]]);
export { P as default };

//# sourceMappingURL=ServicesPage-Bdp9skzH.js.map