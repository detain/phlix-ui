import { E as e, t } from "./client-CYiLOVY3.js";
import { t as n } from "./dashboard-JUvVEsl2.js";
import { t as r } from "./useToastStore-C4gUSEOn.js";
import { t as i } from "./Badge-D7vacFbh.js";
import { t as ee } from "./PageHint-CPnQSoQ5.js";
import { t as a } from "./helpLinks-3xhEuW25.js";
import { t as o } from "./Button-BQPTR6UK.js";
import { t as te } from "./Select-bB-EQ35o.js";
import { t as s } from "./Skeleton-GS8NHLEh.js";
import { t as c } from "./EmptyState-DjfWh3kt.js";
import { n as ne } from "./Icon-55iG1rR7.js";
import { Fragment as l, computed as u, createBlock as d, createCommentVNode as f, createElementBlock as p, createElementVNode as m, createTextVNode as h, createVNode as g, defineComponent as _, inject as re, normalizeStyle as ie, onBeforeUnmount as ae, onMounted as oe, openBlock as v, ref as y, renderList as b, resolveComponent as se, toDisplayString as x, unref as ce, watch as le, withCtx as S } from "vue";
// src/pages/admin/DashboardPage.vue?vue&type=script&setup=true&lang.ts
var ue = {
	class: "admin-dash",
	"aria-labelledby": "dash-heading"
}, de = { class: "admin-dash__head" }, fe = { class: "admin-dash__grid" }, pe = {
	class: "admin-dash__card",
	"aria-labelledby": "np-heading"
}, me = { class: "admin-dash__card-head" }, he = {
	key: 0,
	class: "admin-dash__skel"
}, ge = {
	key: 3,
	class: "admin-dash__np-list",
	role: "list"
}, _e = { class: "admin-dash__np-info" }, ve = { class: "admin-dash__np-user" }, ye = ["title"], be = { class: "admin-dash__np-progress" }, xe = ["aria-valuenow"], Se = { class: "admin-dash__np-pct" }, Ce = {
	class: "admin-dash__card",
	"aria-labelledby": "tu-heading"
}, we = {
	key: 0,
	class: "admin-dash__skel"
}, Te = {
	key: 3,
	class: "admin-dash__table",
	"aria-label": "Top users leaderboard"
}, Ee = { class: "admin-dash__rank" }, De = {
	class: "admin-dash__card",
	"aria-labelledby": "tm-heading"
}, Oe = {
	key: 0,
	class: "admin-dash__skel"
}, ke = {
	key: 3,
	class: "admin-dash__media-list",
	role: "list"
}, Ae = { class: "admin-dash__media-rank" }, je = ["title"], Me = {
	key: 1,
	class: "admin-dash__media-info"
}, Ne = ["title"], Pe = { class: "admin-dash__media-stats" }, Fe = {
	class: "admin-dash__card admin-dash__card--full",
	"aria-labelledby": "st-heading"
}, Ie = {
	key: 0,
	class: "admin-dash__skel"
}, Le = { class: "admin-dash__storage-grid" }, Re = { class: "admin-dash__storage-count" }, ze = { class: "admin-dash__storage-size" }, Be = {
	key: 0,
	class: "admin-dash__storage-note"
}, Ve = {
	class: "admin-dash__card admin-dash__card--full",
	"aria-labelledby": "act-heading"
}, He = {
	key: 0,
	class: "admin-dash__skel"
}, Ue = {
	key: 3,
	class: "admin-dash__activity"
}, We = {
	class: "admin-dash__activity-list",
	role: "list"
}, Ge = { class: "admin-dash__activity-user" }, Ke = ["title"], qe = ["datetime", "title"], C = 20, Je = 3e4, Ye = 2, w = /*#__PURE__*/ ne(/* @__PURE__ */ _({
	__name: "DashboardPage",
	props: { client: {} },
	setup(ne) {
		let _ = ne, w = re("apiBase", ""), Xe = u(() => typeof w == "string" ? w : w?.value ?? ""), T = new n(_.client ?? new t({ baseUrl: Xe.value })), E = r();
		function D(e) {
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
		], A = y(30), j = y([]), M = y([]), N = y([]), P = y([]), F = y([]), I = y(!0), L = y(!0), R = y(!0), et = y(!0), z = y(!0), B = y(!1), V = y(!0), H = y(null), U = y(null), W = y(null), G = y(null), K = y(null), tt = u(() => P.value.reduce((e, t) => e + t.transcode_cache_bytes, 0));
		async function nt() {
			H.value = null;
			try {
				j.value = await T.getNowPlaying();
			} catch (t) {
				H.value = e(t, "Failed to load now playing."), E.error(H.value);
			} finally {
				I.value = !1;
			}
		}
		async function q(t) {
			L.value = !0, U.value = null;
			try {
				M.value = await T.getTopUsers(10, t);
			} catch (t) {
				U.value = e(t, "Failed to load top users."), E.error(U.value);
			} finally {
				L.value = !1;
			}
		}
		async function J(t) {
			R.value = !0, W.value = null;
			try {
				N.value = await T.getTopMedia(10, t);
			} catch (t) {
				W.value = e(t, "Failed to load top media."), E.error(W.value);
			} finally {
				R.value = !1;
			}
		}
		async function rt() {
			G.value = null;
			try {
				P.value = await T.getStorage();
			} catch (t) {
				G.value = e(t, "Failed to load storage."), E.error(G.value);
			} finally {
				et.value = !1;
			}
		}
		let it = 0, Y = /* @__PURE__ */ new Set();
		function at(e, t, n) {
			return n === 0 || t < e || e >= 100;
		}
		async function X(t, n = !1) {
			let r = Math.min(Math.max(1, t), 100);
			n ? B.value = !0 : (z.value = !0, K.value = null);
			try {
				let e = await T.getActivity(r);
				if (n) {
					let t = e.filter((e) => !Y.has(e.id));
					for (let e of t) Y.add(e.id);
					F.value = [...F.value, ...t], V.value = !at(r, e.length, t.length);
				} else {
					F.value = e, Y.clear();
					for (let t of e) Y.add(t.id);
					V.value = !at(r, e.length, e.length);
				}
				it = r;
			} catch (t) {
				let r = e(t, "Failed to load activity.");
				n || (K.value = r), E.error(r);
			} finally {
				z.value = !1, B.value = !1;
			}
		}
		function ot() {
			X(Math.min(it + C, 100), !0);
		}
		let Z = null, Q = 0;
		function st() {
			Z !== null && (clearInterval(Z), Z = null);
		}
		function ct() {
			Z === null && (Z = setInterval(() => {
				T.getNowPlaying().then((e) => {
					j.value = e, H.value = null, Q = 0;
				}).catch((t) => {
					Q += 1, Q >= Ye && (H.value = e(t, "Failed to load now playing."));
				});
			}, Je));
		}
		function $() {
			document.hidden ? st() : ct();
		}
		return le(A, (e) => {
			q(e), J(e);
		}), oe(() => {
			nt(), rt(), X(C), q(A.value), J(A.value), ct(), typeof document < "u" && document.addEventListener("visibilitychange", $);
		}), ae(() => {
			st(), typeof document < "u" && document.removeEventListener("visibilitychange", $);
		}), (e, t) => {
			let n = se("RouterLink");
			return v(), p("section", ue, [
				m("header", de, [t[4] ||= m("h1", {
					id: "dash-heading",
					class: "admin-dash__title"
				}, "Dashboard", -1), g(te, {
					"model-value": A.value,
					options: $e,
					label: "Date range",
					class: "admin-dash__range",
					"onUpdate:modelValue": t[0] ||= (e) => A.value = Number(e)
				}, null, 8, ["model-value"])]),
				g(ee, {
					links: ce(a).dashboard.links,
					details: ce(a).dashboard.details
				}, {
					default: S(() => [...t[5] ||= [
						h(" A live overview of your server. The cards show ", -1),
						m("strong", null, "who’s watching right now", -1),
						h(", your ", -1),
						m("strong", null, "top users", -1),
						h(" and ", -1),
						m("strong", null, "most-watched titles", -1),
						h(", current ", -1),
						m("strong", null, "storage use", -1),
						h(", and a feed of ", -1),
						m("strong", null, "recent activity", -1),
						h(". Use the ", -1),
						m("strong", null, "Date range", -1),
						h(" menu to switch the top-users and top-media stats between the last 7, 30, or 90 days. ", -1)
					]]),
					_: 1
				}, 8, ["links", "details"]),
				m("div", fe, [
					m("section", pe, [m("header", me, [t[6] ||= m("h2", {
						id: "np-heading",
						class: "admin-dash__card-title"
					}, "Now playing", -1), j.value.length > 0 ? (v(), d(i, {
						key: 0,
						tone: "accent",
						label: `${j.value.length} active sessions`
					}, {
						default: S(() => [h(x(j.value.length), 1)]),
						_: 1
					}, 8, ["label"])) : f("", !0)]), I.value ? (v(), p("div", he, [g(s, {
						variant: "text",
						lines: 4
					})])) : H.value ? (v(), d(c, {
						key: 1,
						icon: "alert",
						title: "Couldn’t load now playing",
						description: H.value
					}, {
						actions: S(() => [g(o, {
							variant: "solid",
							size: "sm",
							"left-icon": "rewind",
							onClick: nt
						}, {
							default: S(() => [...t[7] ||= [h("Retry", -1)]]),
							_: 1
						})]),
						_: 1
					}, 8, ["description"])) : j.value.length === 0 ? (v(), d(c, {
						key: 2,
						icon: "play",
						title: "No active sessions"
					})) : (v(), p("ul", ge, [(v(!0), p(l, null, b(j.value, (e) => (v(), p("li", {
						key: e.session_id,
						class: "admin-dash__np-item"
					}, [m("div", _e, [
						m("span", ve, x(e.user_name), 1),
						m("span", {
							class: "admin-dash__np-mtitle",
							title: e.media_title
						}, x(e.media_title), 9, ye),
						g(i, { tone: k(e.media_type) }, {
							default: S(() => [h(x(e.media_type), 1)]),
							_: 2
						}, 1032, ["tone"])
					]), m("div", be, [m("div", {
						class: "admin-dash__bar",
						role: "progressbar",
						"aria-valuenow": e.progress_percent,
						"aria-valuemin": 0,
						"aria-valuemax": 100
					}, [m("div", {
						class: "admin-dash__bar-fill",
						style: ie({ width: `${e.progress_percent}%` })
					}, null, 4)], 8, xe), m("span", Se, x(e.progress_percent) + "%", 1)])]))), 128))]))]),
					m("section", Ce, [t[10] ||= m("header", { class: "admin-dash__card-head" }, [m("h2", {
						id: "tu-heading",
						class: "admin-dash__card-title"
					}, "Top Users")], -1), L.value ? (v(), p("div", we, [g(s, {
						variant: "text",
						lines: 4
					})])) : U.value ? (v(), d(c, {
						key: 1,
						icon: "alert",
						title: "Couldn’t load top users",
						description: U.value
					}, {
						actions: S(() => [g(o, {
							variant: "solid",
							size: "sm",
							"left-icon": "rewind",
							onClick: t[1] ||= (e) => q(A.value)
						}, {
							default: S(() => [...t[8] ||= [h("Retry", -1)]]),
							_: 1
						})]),
						_: 1
					}, 8, ["description"])) : M.value.length === 0 ? (v(), d(c, {
						key: 2,
						icon: "user",
						title: "No user data yet"
					})) : (v(), p("table", Te, [t[9] ||= m("thead", null, [m("tr", null, [
						m("th", {
							scope: "col",
							class: "admin-dash__rank"
						}, "#"),
						m("th", { scope: "col" }, "User"),
						m("th", { scope: "col" }, "Watch Time"),
						m("th", { scope: "col" }, "Plays")
					])], -1), m("tbody", null, [(v(!0), p(l, null, b(M.value, (e, t) => (v(), p("tr", { key: e.user_id }, [
						m("td", Ee, x(t + 1), 1),
						m("td", null, x(e.user_name), 1),
						m("td", null, x(D(e.total_watch_time_seconds)), 1),
						m("td", null, x(e.play_count), 1)
					]))), 128))])]))]),
					m("section", De, [t[12] ||= m("header", { class: "admin-dash__card-head" }, [m("h2", {
						id: "tm-heading",
						class: "admin-dash__card-title"
					}, "Top Media")], -1), R.value ? (v(), p("div", Oe, [g(s, {
						variant: "text",
						lines: 4
					})])) : W.value ? (v(), d(c, {
						key: 1,
						icon: "alert",
						title: "Couldn’t load top media",
						description: W.value
					}, {
						actions: S(() => [g(o, {
							variant: "solid",
							size: "sm",
							"left-icon": "rewind",
							onClick: t[2] ||= (e) => J(A.value)
						}, {
							default: S(() => [...t[11] ||= [h("Retry", -1)]]),
							_: 1
						})]),
						_: 1
					}, 8, ["description"])) : N.value.length === 0 ? (v(), d(c, {
						key: 2,
						icon: "film",
						title: "No media data yet"
					})) : (v(), p("ol", ke, [(v(!0), p(l, null, b(N.value, (e, t) => (v(), p("li", {
						key: e.media_item_id,
						class: "admin-dash__media-item"
					}, [
						m("span", Ae, x(t + 1), 1),
						e.media_item_id ? (v(), d(n, {
							key: 0,
							to: `/app/media/${e.media_item_id}`,
							class: "admin-dash__media-info admin-dash__media-info--link"
						}, {
							default: S(() => [m("span", {
								class: "admin-dash__media-title",
								title: e.media_title
							}, x(e.media_title), 9, je), g(i, { tone: k(e.media_type) }, {
								default: S(() => [h(x(e.media_type), 1)]),
								_: 2
							}, 1032, ["tone"])]),
							_: 2
						}, 1032, ["to"])) : (v(), p("span", Me, [m("span", {
							class: "admin-dash__media-title",
							title: e.media_title
						}, x(e.media_title), 9, Ne), g(i, { tone: k(e.media_type) }, {
							default: S(() => [h(x(e.media_type), 1)]),
							_: 2
						}, 1032, ["tone"])])),
						m("div", Pe, [m("span", null, x(e.play_count) + " plays", 1), m("span", null, x(D(e.total_duration_seconds)), 1)])
					]))), 128))]))]),
					m("section", Fe, [t[14] ||= m("header", { class: "admin-dash__card-head" }, [m("h2", {
						id: "st-heading",
						class: "admin-dash__card-title"
					}, "Storage")], -1), et.value ? (v(), p("div", Ie, [g(s, {
						variant: "text",
						lines: 3
					})])) : G.value ? (v(), d(c, {
						key: 1,
						icon: "alert",
						title: "Couldn’t load storage",
						description: G.value
					}, {
						actions: S(() => [g(o, {
							variant: "solid",
							size: "sm",
							"left-icon": "rewind",
							onClick: rt
						}, {
							default: S(() => [...t[13] ||= [h("Retry", -1)]]),
							_: 1
						})]),
						_: 1
					}, 8, ["description"])) : P.value.length === 0 ? (v(), d(c, {
						key: 2,
						icon: "image",
						title: "No storage data"
					})) : (v(), p(l, { key: 3 }, [m("div", Le, [(v(!0), p(l, null, b(P.value, (e) => (v(), p("div", {
						key: e.media_type,
						class: "admin-dash__storage-card"
					}, [
						g(i, { tone: k(e.media_type) }, {
							default: S(() => [h(x(e.media_type), 1)]),
							_: 2
						}, 1032, ["tone"]),
						m("div", Re, x(e.item_count.toLocaleString()) + " items", 1),
						m("div", ze, x(O(e.total_bytes)), 1)
					]))), 128))]), tt.value > 0 ? (v(), p("p", Be, " Transcode cache: " + x(O(tt.value)), 1)) : f("", !0)], 64))]),
					m("section", Ve, [t[17] ||= m("header", { class: "admin-dash__card-head" }, [m("h2", {
						id: "act-heading",
						class: "admin-dash__card-title"
					}, "Recent Activity")], -1), z.value ? (v(), p("div", He, [g(s, {
						variant: "text",
						lines: 5
					})])) : K.value ? (v(), d(c, {
						key: 1,
						icon: "alert",
						title: "Couldn’t load activity",
						description: K.value
					}, {
						actions: S(() => [g(o, {
							variant: "solid",
							size: "sm",
							"left-icon": "rewind",
							onClick: t[3] ||= (e) => X(C)
						}, {
							default: S(() => [...t[15] ||= [h("Retry", -1)]]),
							_: 1
						})]),
						_: 1
					}, 8, ["description"])) : F.value.length === 0 ? (v(), d(c, {
						key: 2,
						icon: "list",
						title: "No recent activity"
					})) : (v(), p("div", Ue, [m("ul", We, [(v(!0), p(l, null, b(F.value, (e) => (v(), p("li", {
						key: e.id,
						class: "admin-dash__activity-item"
					}, [
						g(i, { tone: Qe(e.event_type) }, {
							default: S(() => [h(x(e.event_type), 1)]),
							_: 2
						}, 1032, ["tone"]),
						m("span", Ge, x(e.user_name), 1),
						m("span", {
							class: "admin-dash__activity-title",
							title: e.media_title
						}, x(e.media_title), 9, Ke),
						m("time", {
							class: "admin-dash__activity-time",
							datetime: e.created_at,
							title: e.created_at
						}, x(Ze(e.created_at)), 9, qe)
					]))), 128))]), V.value ? (v(), d(o, {
						key: 0,
						variant: "outline",
						size: "sm",
						loading: B.value,
						onClick: ot
					}, {
						default: S(() => [...t[16] ||= [h(" Load more ", -1)]]),
						_: 1
					}, 8, ["loading"])) : f("", !0)]))])
				])
			]);
		};
	}
}), [["__scopeId", "data-v-f6f10900"]]);
export { w as default };

//# sourceMappingURL=DashboardPage-CLTYV0yu.js.map