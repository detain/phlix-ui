import { E as e, t } from "./client-CYiLOVY3.js";
import { t as n } from "./dashboard-DjMEWO4y.js";
import { t as r } from "./useToastStore-C4gUSEOn.js";
import { t as i } from "./Badge-D7vacFbh.js";
import { t as ee } from "./PageHint-BNCNYCEq.js";
import { t as a } from "./helpLinks-3xhEuW25.js";
import { t as o } from "./Button-BQPTR6UK.js";
import { t as te } from "./Select-B2ikCCFt.js";
import { t as s } from "./Skeleton-DDhrDRE7.js";
import { t as c } from "./EmptyState-DjfWh3kt.js";
import { n as l } from "./Icon-55iG1rR7.js";
import { Fragment as u, computed as d, createBlock as f, createCommentVNode as p, createElementBlock as m, createElementVNode as h, createTextVNode as g, createVNode as _, defineComponent as v, inject as ne, normalizeStyle as re, onBeforeUnmount as ie, onMounted as ae, openBlock as y, ref as b, renderList as x, resolveComponent as oe, toDisplayString as S, unref as se, watch as ce, withCtx as C } from "vue";
// src/pages/admin/DashboardPage.vue?vue&type=script&setup=true&lang.ts
var le = {
	class: "admin-dash",
	"aria-labelledby": "dash-heading"
}, ue = { class: "admin-dash__head" }, de = { class: "admin-dash__grid" }, fe = {
	class: "admin-dash__card",
	"aria-labelledby": "np-heading"
}, pe = { class: "admin-dash__card-head" }, me = {
	key: 0,
	class: "admin-dash__skel"
}, he = {
	key: 3,
	class: "admin-dash__np-list",
	role: "list"
}, ge = { class: "admin-dash__np-info" }, _e = { class: "admin-dash__np-user" }, ve = ["title"], ye = { class: "admin-dash__np-progress" }, be = ["aria-valuenow"], xe = { class: "admin-dash__np-pct" }, Se = {
	class: "admin-dash__card",
	"aria-labelledby": "tu-heading"
}, Ce = {
	key: 0,
	class: "admin-dash__skel"
}, we = {
	key: 3,
	class: "admin-dash__table",
	"aria-label": "Top users leaderboard"
}, Te = { class: "admin-dash__rank" }, Ee = {
	class: "admin-dash__card",
	"aria-labelledby": "tm-heading"
}, De = {
	key: 0,
	class: "admin-dash__skel"
}, Oe = {
	key: 3,
	class: "admin-dash__media-list",
	role: "list"
}, ke = { class: "admin-dash__media-rank" }, Ae = ["title"], je = {
	key: 1,
	class: "admin-dash__media-info"
}, Me = ["title"], Ne = { class: "admin-dash__media-stats" }, Pe = {
	class: "admin-dash__card admin-dash__card--full",
	"aria-labelledby": "st-heading"
}, Fe = {
	key: 0,
	class: "admin-dash__skel"
}, Ie = { class: "admin-dash__storage-grid" }, Le = { class: "admin-dash__storage-count" }, Re = { class: "admin-dash__storage-size" }, ze = {
	key: 0,
	class: "admin-dash__storage-note"
}, Be = {
	class: "admin-dash__card admin-dash__card--full",
	"aria-labelledby": "act-heading"
}, Ve = {
	key: 0,
	class: "admin-dash__skel"
}, He = {
	key: 3,
	class: "admin-dash__activity"
}, Ue = {
	class: "admin-dash__activity-list",
	role: "list"
}, We = { class: "admin-dash__activity-user" }, Ge = ["title"], Ke = ["datetime", "title"], w = 20, qe = 3e4, Je = 2, T = /*#__PURE__*/ l(/* @__PURE__ */ v({
	__name: "DashboardPage",
	props: { client: {} },
	setup(l) {
		let v = l, T = ne("apiBase", ""), Ye = d(() => typeof T == "string" ? T : T?.value ?? ""), E = new n(v.client ?? new t({ baseUrl: Ye.value })), D = r();
		function Xe(e) {
			if (e === 0) return "—";
			let t = Math.floor(e / 3600), n = Math.floor(e % 3600 / 60);
			return t > 0 ? `${t}h ${n}m` : `${n}m`;
		}
		function O(e) {
			if (e === 0) return "0 B";
			let t = [
				"B",
				"KB",
				"MB",
				"GB",
				"TB"
			], n = Math.min(Math.floor(Math.log(e) / Math.log(1024)), t.length - 1);
			return `${(e / 1024 ** n).toFixed(1)} ${t[n]}`;
		}
		function Ze(e) {
			let t = new Date(e).getTime();
			if (!Number.isFinite(t)) return "";
			let n = Math.floor((Date.now() - t) / 1e3);
			if (n < 60) return `${n}s ago`;
			let r = Math.floor(n / 60);
			if (r < 60) return `${r}m ago`;
			let i = Math.floor(r / 60);
			return i < 24 ? `${i}h ago` : `${Math.floor(i / 24)}d ago`;
		}
		function k(e) {
			switch ((e ?? "").toLowerCase()) {
				case "movie": return "accent";
				case "series": return "success";
				case "photo": return "warning";
				case "audiobook": return "info";
				default: return "neutral";
			}
		}
		function Qe(e) {
			switch ((e ?? "").toLowerCase()) {
				case "playback": return "accent";
				case "library": return "success";
				default: return "neutral";
			}
		}
		let $e = [
			{
				value: 7,
				label: "Last 7 days"
			},
			{
				value: 30,
				label: "Last 30 days"
			},
			{
				value: 90,
				label: "Last 90 days"
			}
		], A = b(30), j = b([]), M = b([]), N = b([]), P = b([]), F = b([]), I = b(!0), L = b(!0), R = b(!0), z = b(!0), B = b(!0), V = b(!1), H = b(!0), U = b(null), W = b(null), G = b(null), K = b(null), q = b(null), et = d(() => P.value.reduce((e, t) => e + t.transcode_cache_bytes, 0));
		async function tt() {
			U.value = null;
			try {
				j.value = await E.getNowPlaying();
			} catch (t) {
				U.value = e(t, "Failed to load now playing."), D.error(U.value);
			} finally {
				I.value = !1;
			}
		}
		async function J(t) {
			L.value = !0, W.value = null;
			try {
				M.value = await E.getTopUsers(10, t);
			} catch (t) {
				W.value = e(t, "Failed to load top users."), D.error(W.value);
			} finally {
				L.value = !1;
			}
		}
		async function Y(t) {
			R.value = !0, G.value = null;
			try {
				N.value = await E.getTopMedia(10, t);
			} catch (t) {
				G.value = e(t, "Failed to load top media."), D.error(G.value);
			} finally {
				R.value = !1;
			}
		}
		async function nt() {
			K.value = null;
			try {
				P.value = await E.getStorage();
			} catch (t) {
				K.value = e(t, "Failed to load storage."), D.error(K.value);
			} finally {
				z.value = !1;
			}
		}
		async function X(t, n = !1) {
			n ? V.value = !0 : (B.value = !0, q.value = null);
			try {
				let e = await E.getActivity(t);
				n ? F.value = [...F.value, ...e] : F.value = e, H.value = e.length === w;
			} catch (t) {
				let r = e(t, "Failed to load activity.");
				n || (q.value = r), D.error(r);
			} finally {
				B.value = !1, V.value = !1;
			}
		}
		function rt() {
			X(F.value.length + w, !0);
		}
		let Z = null, Q = 0;
		function it() {
			Z !== null && (clearInterval(Z), Z = null);
		}
		function at() {
			Z === null && (Z = setInterval(() => {
				E.getNowPlaying().then((e) => {
					j.value = e, U.value = null, Q = 0;
				}).catch((t) => {
					Q += 1, Q >= Je && (U.value = e(t, "Failed to load now playing."));
				});
			}, qe));
		}
		function $() {
			document.hidden ? it() : at();
		}
		return ce(A, (e) => {
			J(e), Y(e);
		}), ae(() => {
			tt(), nt(), X(w), J(A.value), Y(A.value), at(), typeof document < "u" && document.addEventListener("visibilitychange", $);
		}), ie(() => {
			it(), typeof document < "u" && document.removeEventListener("visibilitychange", $);
		}), (e, t) => {
			let n = oe("RouterLink");
			return y(), m("section", le, [
				h("header", ue, [t[4] ||= h("h1", {
					id: "dash-heading",
					class: "admin-dash__title"
				}, "Dashboard", -1), _(te, {
					"model-value": A.value,
					options: $e,
					label: "Date range",
					class: "admin-dash__range",
					"onUpdate:modelValue": t[0] ||= (e) => A.value = Number(e)
				}, null, 8, ["model-value"])]),
				_(ee, {
					links: se(a).dashboard.links,
					details: se(a).dashboard.details
				}, {
					default: C(() => [...t[5] ||= [
						g(" A live overview of your server. The cards show ", -1),
						h("strong", null, "who’s watching right now", -1),
						g(", your ", -1),
						h("strong", null, "top users", -1),
						g(" and ", -1),
						h("strong", null, "most-watched titles", -1),
						g(", current ", -1),
						h("strong", null, "storage use", -1),
						g(", and a feed of ", -1),
						h("strong", null, "recent activity", -1),
						g(". Use the ", -1),
						h("strong", null, "Date range", -1),
						g(" menu to switch the top-users and top-media stats between the last 7, 30, or 90 days. ", -1)
					]]),
					_: 1
				}, 8, ["links", "details"]),
				h("div", de, [
					h("section", fe, [h("header", pe, [t[6] ||= h("h2", {
						id: "np-heading",
						class: "admin-dash__card-title"
					}, "Now playing", -1), j.value.length > 0 ? (y(), f(i, {
						key: 0,
						tone: "accent",
						label: `${j.value.length} active sessions`
					}, {
						default: C(() => [g(S(j.value.length), 1)]),
						_: 1
					}, 8, ["label"])) : p("", !0)]), I.value ? (y(), m("div", me, [_(s, {
						variant: "text",
						lines: 4
					})])) : U.value ? (y(), f(c, {
						key: 1,
						icon: "alert",
						title: "Couldn’t load now playing",
						description: U.value
					}, {
						actions: C(() => [_(o, {
							variant: "solid",
							size: "sm",
							"left-icon": "rewind",
							onClick: tt
						}, {
							default: C(() => [...t[7] ||= [g("Retry", -1)]]),
							_: 1
						})]),
						_: 1
					}, 8, ["description"])) : j.value.length === 0 ? (y(), f(c, {
						key: 2,
						icon: "play",
						title: "No active sessions"
					})) : (y(), m("ul", he, [(y(!0), m(u, null, x(j.value, (e) => (y(), m("li", {
						key: e.session_id,
						class: "admin-dash__np-item"
					}, [h("div", ge, [
						h("span", _e, S(e.user_name), 1),
						h("span", {
							class: "admin-dash__np-mtitle",
							title: e.media_title
						}, S(e.media_title), 9, ve),
						_(i, { tone: k(e.media_type) }, {
							default: C(() => [g(S(e.media_type), 1)]),
							_: 2
						}, 1032, ["tone"])
					]), h("div", ye, [h("div", {
						class: "admin-dash__bar",
						role: "progressbar",
						"aria-valuenow": e.progress_percent,
						"aria-valuemin": 0,
						"aria-valuemax": 100
					}, [h("div", {
						class: "admin-dash__bar-fill",
						style: re({ width: `${e.progress_percent}%` })
					}, null, 4)], 8, be), h("span", xe, S(e.progress_percent) + "%", 1)])]))), 128))]))]),
					h("section", Se, [t[10] ||= h("header", { class: "admin-dash__card-head" }, [h("h2", {
						id: "tu-heading",
						class: "admin-dash__card-title"
					}, "Top Users")], -1), L.value ? (y(), m("div", Ce, [_(s, {
						variant: "text",
						lines: 4
					})])) : W.value ? (y(), f(c, {
						key: 1,
						icon: "alert",
						title: "Couldn’t load top users",
						description: W.value
					}, {
						actions: C(() => [_(o, {
							variant: "solid",
							size: "sm",
							"left-icon": "rewind",
							onClick: t[1] ||= (e) => J(A.value)
						}, {
							default: C(() => [...t[8] ||= [g("Retry", -1)]]),
							_: 1
						})]),
						_: 1
					}, 8, ["description"])) : M.value.length === 0 ? (y(), f(c, {
						key: 2,
						icon: "user",
						title: "No user data yet"
					})) : (y(), m("table", we, [t[9] ||= h("thead", null, [h("tr", null, [
						h("th", {
							scope: "col",
							class: "admin-dash__rank"
						}, "#"),
						h("th", { scope: "col" }, "User"),
						h("th", { scope: "col" }, "Watch Time"),
						h("th", { scope: "col" }, "Plays")
					])], -1), h("tbody", null, [(y(!0), m(u, null, x(M.value, (e, t) => (y(), m("tr", { key: e.user_id }, [
						h("td", Te, S(t + 1), 1),
						h("td", null, S(e.user_name), 1),
						h("td", null, S(Xe(e.total_watch_time_seconds)), 1),
						h("td", null, S(e.play_count), 1)
					]))), 128))])]))]),
					h("section", Ee, [t[12] ||= h("header", { class: "admin-dash__card-head" }, [h("h2", {
						id: "tm-heading",
						class: "admin-dash__card-title"
					}, "Top Media")], -1), R.value ? (y(), m("div", De, [_(s, {
						variant: "text",
						lines: 4
					})])) : G.value ? (y(), f(c, {
						key: 1,
						icon: "alert",
						title: "Couldn’t load top media",
						description: G.value
					}, {
						actions: C(() => [_(o, {
							variant: "solid",
							size: "sm",
							"left-icon": "rewind",
							onClick: t[2] ||= (e) => Y(A.value)
						}, {
							default: C(() => [...t[11] ||= [g("Retry", -1)]]),
							_: 1
						})]),
						_: 1
					}, 8, ["description"])) : N.value.length === 0 ? (y(), f(c, {
						key: 2,
						icon: "film",
						title: "No media data yet"
					})) : (y(), m("ol", Oe, [(y(!0), m(u, null, x(N.value, (e, t) => (y(), m("li", {
						key: e.media_item_id,
						class: "admin-dash__media-item"
					}, [
						h("span", ke, S(t + 1), 1),
						e.media_item_id ? (y(), f(n, {
							key: 0,
							to: `/app/media/${e.media_item_id}`,
							class: "admin-dash__media-info admin-dash__media-info--link"
						}, {
							default: C(() => [h("span", {
								class: "admin-dash__media-title",
								title: e.media_title
							}, S(e.media_title), 9, Ae), _(i, { tone: k(e.media_type) }, {
								default: C(() => [g(S(e.media_type), 1)]),
								_: 2
							}, 1032, ["tone"])]),
							_: 2
						}, 1032, ["to"])) : (y(), m("span", je, [h("span", {
							class: "admin-dash__media-title",
							title: e.media_title
						}, S(e.media_title), 9, Me), _(i, { tone: k(e.media_type) }, {
							default: C(() => [g(S(e.media_type), 1)]),
							_: 2
						}, 1032, ["tone"])])),
						h("div", Ne, [h("span", null, S(e.play_count) + " plays", 1), h("span", null, S(Xe(e.total_duration_seconds)), 1)])
					]))), 128))]))]),
					h("section", Pe, [t[14] ||= h("header", { class: "admin-dash__card-head" }, [h("h2", {
						id: "st-heading",
						class: "admin-dash__card-title"
					}, "Storage")], -1), z.value ? (y(), m("div", Fe, [_(s, {
						variant: "text",
						lines: 3
					})])) : K.value ? (y(), f(c, {
						key: 1,
						icon: "alert",
						title: "Couldn’t load storage",
						description: K.value
					}, {
						actions: C(() => [_(o, {
							variant: "solid",
							size: "sm",
							"left-icon": "rewind",
							onClick: nt
						}, {
							default: C(() => [...t[13] ||= [g("Retry", -1)]]),
							_: 1
						})]),
						_: 1
					}, 8, ["description"])) : P.value.length === 0 ? (y(), f(c, {
						key: 2,
						icon: "image",
						title: "No storage data"
					})) : (y(), m(u, { key: 3 }, [h("div", Ie, [(y(!0), m(u, null, x(P.value, (e) => (y(), m("div", {
						key: e.media_type,
						class: "admin-dash__storage-card"
					}, [
						_(i, { tone: k(e.media_type) }, {
							default: C(() => [g(S(e.media_type), 1)]),
							_: 2
						}, 1032, ["tone"]),
						h("div", Le, S(e.item_count.toLocaleString()) + " items", 1),
						h("div", Re, S(O(e.total_bytes)), 1)
					]))), 128))]), et.value > 0 ? (y(), m("p", ze, " Transcode cache: " + S(O(et.value)), 1)) : p("", !0)], 64))]),
					h("section", Be, [t[17] ||= h("header", { class: "admin-dash__card-head" }, [h("h2", {
						id: "act-heading",
						class: "admin-dash__card-title"
					}, "Recent Activity")], -1), B.value ? (y(), m("div", Ve, [_(s, {
						variant: "text",
						lines: 5
					})])) : q.value ? (y(), f(c, {
						key: 1,
						icon: "alert",
						title: "Couldn’t load activity",
						description: q.value
					}, {
						actions: C(() => [_(o, {
							variant: "solid",
							size: "sm",
							"left-icon": "rewind",
							onClick: t[3] ||= (e) => X(w)
						}, {
							default: C(() => [...t[15] ||= [g("Retry", -1)]]),
							_: 1
						})]),
						_: 1
					}, 8, ["description"])) : F.value.length === 0 ? (y(), f(c, {
						key: 2,
						icon: "list",
						title: "No recent activity"
					})) : (y(), m("div", He, [h("ul", Ue, [(y(!0), m(u, null, x(F.value, (e) => (y(), m("li", {
						key: e.id,
						class: "admin-dash__activity-item"
					}, [
						_(i, { tone: Qe(e.event_type) }, {
							default: C(() => [g(S(e.event_type), 1)]),
							_: 2
						}, 1032, ["tone"]),
						h("span", We, S(e.user_name), 1),
						h("span", {
							class: "admin-dash__activity-title",
							title: e.media_title
						}, S(e.media_title), 9, Ge),
						h("time", {
							class: "admin-dash__activity-time",
							datetime: e.created_at,
							title: e.created_at
						}, S(Ze(e.created_at)), 9, Ke)
					]))), 128))]), H.value ? (y(), f(o, {
						key: 0,
						variant: "outline",
						size: "sm",
						loading: V.value,
						onClick: rt
					}, {
						default: C(() => [...t[16] ||= [g(" Load more ", -1)]]),
						_: 1
					}, 8, ["loading"])) : p("", !0)]))])
				])
			]);
		};
	}
}), [["__scopeId", "data-v-efa15b08"]]);
export { T as default };

//# sourceMappingURL=DashboardPage-3QaDIZLZ.js.map