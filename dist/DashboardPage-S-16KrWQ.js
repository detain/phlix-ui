import { F as e, t } from "./client-CUJH-9ca.js";
import { t as n } from "./dashboard-ChrgebzK.js";
import { t as r } from "./useToastStore-C4gUSEOn.js";
import { t as i } from "./Badge-DFbUExY4.js";
import { t as ee } from "./PageHint-7S_d7nxC.js";
import { t as a } from "./helpLinks-3xhEuW25.js";
import { t as o } from "./Button-Cw7aBDq5.js";
import { t as te } from "./Select-CP6rhuYs.js";
import { t as s } from "./Skeleton-D_aTkTGr.js";
import { t as c } from "./EmptyState-Cz57Fqfn.js";
import { f as ne } from "./messages-Ca6dwCDv.js";
import { Fragment as l, computed as re, createBlock as u, createCommentVNode as d, createElementBlock as f, createElementVNode as p, createTextVNode as m, createVNode as h, defineComponent as ie, inject as ae, normalizeStyle as oe, onBeforeUnmount as se, onMounted as ce, openBlock as g, ref as _, renderList as v, resolveComponent as le, toDisplayString as y, unref as b, watch as ue, withCtx as x } from "vue";
// src/pages/admin/DashboardPage.vue?vue&type=script&setup=true&lang.ts
var de = {
	class: "admin-dash",
	"aria-labelledby": "dash-heading"
}, fe = { class: "admin-dash__head" }, pe = { class: "admin-dash__grid" }, me = {
	class: "admin-dash__card",
	"aria-labelledby": "np-heading"
}, he = { class: "admin-dash__card-head" }, ge = {
	key: 0,
	class: "admin-dash__skel"
}, _e = {
	key: 3,
	class: "admin-dash__np-list",
	role: "list"
}, ve = { class: "admin-dash__np-info" }, ye = { class: "admin-dash__np-user" }, be = ["title"], xe = { class: "admin-dash__np-progress" }, Se = ["aria-valuenow"], Ce = { class: "admin-dash__np-pct" }, we = {
	class: "admin-dash__card",
	"aria-labelledby": "tu-heading"
}, Te = {
	key: 0,
	class: "admin-dash__skel"
}, Ee = {
	key: 3,
	class: "admin__table-wrap"
}, De = {
	class: "admin-dash__table",
	"aria-label": "Top users leaderboard"
}, Oe = { class: "admin-dash__rank" }, ke = {
	class: "admin-dash__card",
	"aria-labelledby": "tm-heading"
}, Ae = {
	key: 0,
	class: "admin-dash__skel"
}, je = {
	key: 3,
	class: "admin-dash__media-list",
	role: "list"
}, Me = { class: "admin-dash__media-rank" }, Ne = ["title"], Pe = {
	key: 1,
	class: "admin-dash__media-info"
}, Fe = ["title"], Ie = { class: "admin-dash__media-stats" }, Le = {
	class: "admin-dash__card admin-dash__card--full",
	"aria-labelledby": "st-heading"
}, Re = {
	key: 0,
	class: "admin-dash__skel"
}, ze = { class: "admin-dash__storage-grid" }, Be = { class: "admin-dash__storage-count" }, Ve = { class: "admin-dash__storage-size" }, He = {
	key: 0,
	class: "admin-dash__storage-note"
}, Ue = {
	class: "admin-dash__card admin-dash__card--full",
	"aria-labelledby": "act-heading"
}, We = {
	key: 0,
	class: "admin-dash__skel"
}, Ge = {
	key: 3,
	class: "admin-dash__activity"
}, Ke = {
	class: "admin-dash__activity-list",
	role: "list"
}, qe = { class: "admin-dash__activity-user" }, Je = ["title"], Ye = ["datetime", "title"], S = 20, Xe = 3e4, Ze = 2, C = /*#__PURE__*/ ne(/* @__PURE__ */ ie({
	__name: "DashboardPage",
	props: { client: {} },
	setup(ne) {
		let ie = ne, C = ae("apiBase", ""), Qe = re(() => typeof C == "string" ? C : C?.value ?? ""), w = new n(ie.client ?? new t({ baseUrl: Qe.value })), T = r();
		function $e(e) {
			if (e === 0) return "—";
			let t = Math.floor(e / 3600), n = Math.floor(e % 3600 / 60);
			return t > 0 ? `${t}h ${n}m` : `${n}m`;
		}
		function E(e) {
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
		function et(e) {
			let t = new Date(e).getTime();
			if (!Number.isFinite(t)) return "";
			let n = Math.floor((Date.now() - t) / 1e3);
			if (n < 60) return `${n}s ago`;
			let r = Math.floor(n / 60);
			if (r < 60) return `${r}m ago`;
			let i = Math.floor(r / 60);
			return i < 24 ? `${i}h ago` : `${Math.floor(i / 24)}d ago`;
		}
		function D(e) {
			switch ((e ?? "").toLowerCase()) {
				case "movie": return "accent";
				case "series": return "success";
				case "photo": return "warning";
				case "audiobook": return "info";
				default: return "neutral";
			}
		}
		function tt(e) {
			switch ((e ?? "").toLowerCase()) {
				case "playback": return "accent";
				case "library": return "success";
				default: return "neutral";
			}
		}
		let nt = [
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
		], O = _(30), k = _([]), A = _([]), j = _([]), M = _([]), N = _([]), P = _(!0), F = _(!0), I = _(!0), rt = _(!0), L = _(!0), R = _(!1), z = _(!0), B = _(null), V = _(null), H = _(null), U = _(null), W = _(null), G = re(() => M.value.reduce((e, t) => e + t.transcode_cache_bytes, 0));
		async function K() {
			B.value = null;
			try {
				k.value = await w.getNowPlaying();
			} catch (t) {
				B.value = e(t, "Failed to load now playing."), T.error(B.value);
			} finally {
				P.value = !1;
			}
		}
		async function q(t) {
			F.value = !0, V.value = null;
			try {
				A.value = await w.getTopUsers(10, t);
			} catch (t) {
				V.value = e(t, "Failed to load top users."), T.error(V.value);
			} finally {
				F.value = !1;
			}
		}
		async function J(t) {
			I.value = !0, H.value = null;
			try {
				j.value = await w.getTopMedia(10, t);
			} catch (t) {
				H.value = e(t, "Failed to load top media."), T.error(H.value);
			} finally {
				I.value = !1;
			}
		}
		async function it() {
			U.value = null;
			try {
				M.value = await w.getStorage();
			} catch (t) {
				U.value = e(t, "Failed to load storage."), T.error(U.value);
			} finally {
				rt.value = !1;
			}
		}
		let at = 0, Y = /* @__PURE__ */ new Set();
		function X(e, t, n) {
			return n === 0 || t < e || e >= 100;
		}
		async function Z(t, n = !1) {
			let r = Math.min(Math.max(1, t), 100);
			n ? R.value = !0 : (L.value = !0, W.value = null);
			try {
				let e = await w.getActivity(r);
				if (n) {
					let t = e.filter((e) => !Y.has(e.id));
					for (let e of t) Y.add(e.id);
					N.value = [...N.value, ...t], z.value = !X(r, e.length, t.length);
				} else {
					N.value = e, Y.clear();
					for (let t of e) Y.add(t.id);
					z.value = !X(r, e.length, e.length);
				}
				at = r;
			} catch (t) {
				let r = e(t, "Failed to load activity.");
				n || (W.value = r), T.error(r);
			} finally {
				L.value = !1, R.value = !1;
			}
		}
		function ot() {
			Z(Math.min(at + S, 100), !0);
		}
		let Q = null, $ = 0;
		function st() {
			Q !== null && (clearInterval(Q), Q = null);
		}
		function ct() {
			Q === null && (Q = setInterval(() => {
				w.getNowPlaying().then((e) => {
					k.value = e, B.value = null, $ = 0;
				}).catch((t) => {
					$ += 1, $ >= Ze && (B.value = e(t, "Failed to load now playing."));
				});
			}, Xe));
		}
		function lt() {
			document.hidden ? st() : ct();
		}
		return ue(O, (e) => {
			q(e), J(e);
		}), ce(() => {
			K(), it(), Z(S), q(O.value), J(O.value), ct(), typeof document < "u" && document.addEventListener("visibilitychange", lt);
		}), se(() => {
			st(), typeof document < "u" && document.removeEventListener("visibilitychange", lt);
		}), (e, t) => {
			let n = le("RouterLink");
			return g(), f("section", de, [
				p("header", fe, [t[4] ||= p("h1", {
					id: "dash-heading",
					class: "admin-dash__title"
				}, "Dashboard", -1), h(te, {
					"model-value": O.value,
					options: nt,
					label: "Date range",
					class: "admin-dash__range",
					"onUpdate:modelValue": t[0] ||= (e) => O.value = Number(e)
				}, null, 8, ["model-value"])]),
				h(ee, {
					links: b(a).dashboard.links,
					details: b(a).dashboard.details
				}, {
					default: x(() => [...t[5] ||= [
						m(" A live overview of your server. The cards show ", -1),
						p("strong", null, "who’s watching right now", -1),
						m(", your ", -1),
						p("strong", null, "top users", -1),
						m(" and ", -1),
						p("strong", null, "most-watched titles", -1),
						m(", current ", -1),
						p("strong", null, "storage use", -1),
						m(", and a feed of ", -1),
						p("strong", null, "recent activity", -1),
						m(". Use the ", -1),
						p("strong", null, "Date range", -1),
						m(" menu to switch the top-users and top-media stats between the last 7, 30, or 90 days. ", -1)
					]]),
					_: 1
				}, 8, ["links", "details"]),
				p("div", pe, [
					p("section", me, [p("header", he, [t[6] ||= p("h2", {
						id: "np-heading",
						class: "admin-dash__card-title"
					}, "Now playing", -1), k.value.length > 0 ? (g(), u(i, {
						key: 0,
						tone: "accent",
						label: `${k.value.length} active sessions`
					}, {
						default: x(() => [m(y(k.value.length), 1)]),
						_: 1
					}, 8, ["label"])) : d("", !0)]), P.value ? (g(), f("div", ge, [h(s, {
						variant: "text",
						lines: 4
					})])) : B.value ? (g(), u(c, {
						key: 1,
						icon: "alert",
						title: "Couldn’t load now playing",
						description: B.value
					}, {
						actions: x(() => [h(o, {
							variant: "solid",
							size: "sm",
							"left-icon": "rewind",
							onClick: K
						}, {
							default: x(() => [...t[7] ||= [m("Retry", -1)]]),
							_: 1
						})]),
						_: 1
					}, 8, ["description"])) : k.value.length === 0 ? (g(), u(c, {
						key: 2,
						icon: "play",
						title: "No active sessions"
					})) : (g(), f("ul", _e, [(g(!0), f(l, null, v(k.value, (e) => (g(), f("li", {
						key: e.session_id,
						class: "admin-dash__np-item"
					}, [p("div", ve, [
						p("span", ye, y(e.user_name), 1),
						p("span", {
							class: "admin-dash__np-mtitle",
							title: e.media_title
						}, y(e.media_title), 9, be),
						h(i, { tone: D(e.media_type) }, {
							default: x(() => [m(y(e.media_type), 1)]),
							_: 2
						}, 1032, ["tone"])
					]), p("div", xe, [p("div", {
						class: "admin-dash__bar",
						role: "progressbar",
						"aria-valuenow": e.progress_percent,
						"aria-valuemin": 0,
						"aria-valuemax": 100
					}, [p("div", {
						class: "admin-dash__bar-fill",
						style: oe({ width: `${e.progress_percent}%` })
					}, null, 4)], 8, Se), p("span", Ce, y(e.progress_percent) + "%", 1)])]))), 128))]))]),
					p("section", we, [t[10] ||= p("header", { class: "admin-dash__card-head" }, [p("h2", {
						id: "tu-heading",
						class: "admin-dash__card-title"
					}, "Top Users")], -1), F.value ? (g(), f("div", Te, [h(s, {
						variant: "text",
						lines: 4
					})])) : V.value ? (g(), u(c, {
						key: 1,
						icon: "alert",
						title: "Couldn’t load top users",
						description: V.value
					}, {
						actions: x(() => [h(o, {
							variant: "solid",
							size: "sm",
							"left-icon": "rewind",
							onClick: t[1] ||= (e) => q(O.value)
						}, {
							default: x(() => [...t[8] ||= [m("Retry", -1)]]),
							_: 1
						})]),
						_: 1
					}, 8, ["description"])) : A.value.length === 0 ? (g(), u(c, {
						key: 2,
						icon: "user",
						title: "No user data yet"
					})) : (g(), f("div", Ee, [p("table", De, [t[9] ||= p("thead", null, [p("tr", null, [
						p("th", {
							scope: "col",
							class: "admin-dash__rank"
						}, "#"),
						p("th", { scope: "col" }, "User"),
						p("th", { scope: "col" }, "Watch Time"),
						p("th", { scope: "col" }, "Plays")
					])], -1), p("tbody", null, [(g(!0), f(l, null, v(A.value, (e, t) => (g(), f("tr", { key: e.user_id }, [
						p("td", Oe, y(t + 1), 1),
						p("td", null, y(e.user_name), 1),
						p("td", null, y($e(e.total_watch_time_seconds)), 1),
						p("td", null, y(e.play_count), 1)
					]))), 128))])])]))]),
					p("section", ke, [t[12] ||= p("header", { class: "admin-dash__card-head" }, [p("h2", {
						id: "tm-heading",
						class: "admin-dash__card-title"
					}, "Top Media")], -1), I.value ? (g(), f("div", Ae, [h(s, {
						variant: "text",
						lines: 4
					})])) : H.value ? (g(), u(c, {
						key: 1,
						icon: "alert",
						title: "Couldn’t load top media",
						description: H.value
					}, {
						actions: x(() => [h(o, {
							variant: "solid",
							size: "sm",
							"left-icon": "rewind",
							onClick: t[2] ||= (e) => J(O.value)
						}, {
							default: x(() => [...t[11] ||= [m("Retry", -1)]]),
							_: 1
						})]),
						_: 1
					}, 8, ["description"])) : j.value.length === 0 ? (g(), u(c, {
						key: 2,
						icon: "film",
						title: "No media data yet"
					})) : (g(), f("ol", je, [(g(!0), f(l, null, v(j.value, (e, t) => (g(), f("li", {
						key: e.media_item_id,
						class: "admin-dash__media-item"
					}, [
						p("span", Me, y(t + 1), 1),
						e.media_item_id ? (g(), u(n, {
							key: 0,
							to: `/app/media/${e.media_item_id}`,
							class: "admin-dash__media-info admin-dash__media-info--link"
						}, {
							default: x(() => [p("span", {
								class: "admin-dash__media-title",
								title: e.media_title
							}, y(e.media_title), 9, Ne), h(i, { tone: D(e.media_type) }, {
								default: x(() => [m(y(e.media_type), 1)]),
								_: 2
							}, 1032, ["tone"])]),
							_: 2
						}, 1032, ["to"])) : (g(), f("span", Pe, [p("span", {
							class: "admin-dash__media-title",
							title: e.media_title
						}, y(e.media_title), 9, Fe), h(i, { tone: D(e.media_type) }, {
							default: x(() => [m(y(e.media_type), 1)]),
							_: 2
						}, 1032, ["tone"])])),
						p("div", Ie, [p("span", null, y(e.play_count) + " plays", 1), p("span", null, y($e(e.total_duration_seconds)), 1)])
					]))), 128))]))]),
					p("section", Le, [t[14] ||= p("header", { class: "admin-dash__card-head" }, [p("h2", {
						id: "st-heading",
						class: "admin-dash__card-title"
					}, "Storage")], -1), rt.value ? (g(), f("div", Re, [h(s, {
						variant: "text",
						lines: 3
					})])) : U.value ? (g(), u(c, {
						key: 1,
						icon: "alert",
						title: "Couldn’t load storage",
						description: U.value
					}, {
						actions: x(() => [h(o, {
							variant: "solid",
							size: "sm",
							"left-icon": "rewind",
							onClick: it
						}, {
							default: x(() => [...t[13] ||= [m("Retry", -1)]]),
							_: 1
						})]),
						_: 1
					}, 8, ["description"])) : M.value.length === 0 ? (g(), u(c, {
						key: 2,
						icon: "image",
						title: "No storage data"
					})) : (g(), f(l, { key: 3 }, [p("div", ze, [(g(!0), f(l, null, v(M.value, (e) => (g(), f("div", {
						key: e.media_type,
						class: "admin-dash__storage-card"
					}, [
						h(i, { tone: D(e.media_type) }, {
							default: x(() => [m(y(e.media_type), 1)]),
							_: 2
						}, 1032, ["tone"]),
						p("div", Be, y(e.item_count.toLocaleString()) + " items", 1),
						p("div", Ve, y(E(e.total_bytes)), 1)
					]))), 128))]), G.value > 0 ? (g(), f("p", He, " Transcode cache: " + y(E(G.value)), 1)) : d("", !0)], 64))]),
					p("section", Ue, [t[17] ||= p("header", { class: "admin-dash__card-head" }, [p("h2", {
						id: "act-heading",
						class: "admin-dash__card-title"
					}, "Recent Activity")], -1), L.value ? (g(), f("div", We, [h(s, {
						variant: "text",
						lines: 5
					})])) : W.value ? (g(), u(c, {
						key: 1,
						icon: "alert",
						title: "Couldn’t load activity",
						description: W.value
					}, {
						actions: x(() => [h(o, {
							variant: "solid",
							size: "sm",
							"left-icon": "rewind",
							onClick: t[3] ||= (e) => Z(S)
						}, {
							default: x(() => [...t[15] ||= [m("Retry", -1)]]),
							_: 1
						})]),
						_: 1
					}, 8, ["description"])) : N.value.length === 0 ? (g(), u(c, {
						key: 2,
						icon: "list",
						title: "No recent activity"
					})) : (g(), f("div", Ge, [p("ul", Ke, [(g(!0), f(l, null, v(N.value, (e) => (g(), f("li", {
						key: e.id,
						class: "admin-dash__activity-item"
					}, [
						h(i, { tone: tt(e.event_type) }, {
							default: x(() => [m(y(e.event_type), 1)]),
							_: 2
						}, 1032, ["tone"]),
						p("span", qe, y(e.user_name), 1),
						p("span", {
							class: "admin-dash__activity-title",
							title: e.media_title
						}, y(e.media_title), 9, Je),
						p("time", {
							class: "admin-dash__activity-time",
							datetime: e.created_at,
							title: e.created_at
						}, y(et(e.created_at)), 9, Ye)
					]))), 128))]), z.value ? (g(), u(o, {
						key: 0,
						variant: "outline",
						size: "sm",
						loading: R.value,
						onClick: ot
					}, {
						default: x(() => [...t[16] ||= [m(" Load more ", -1)]]),
						_: 1
					}, 8, ["loading"])) : d("", !0)]))])
				])
			]);
		};
	}
}), [["__scopeId", "data-v-15f88dbf"]]);
export { C as default };

//# sourceMappingURL=DashboardPage-S-16KrWQ.js.map