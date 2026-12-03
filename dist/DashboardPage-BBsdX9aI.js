import { F as e, t } from "./client-BWfrGOLT.js";
import { t as n } from "./dashboard-Ce7tL3bV.js";
import { t as r } from "./useToastStore-C4gUSEOn.js";
import { t as i } from "./useSequencedFetch-0ec7MUMi.js";
import { t as a } from "./Badge-DFbUExY4.js";
import { t as ee } from "./PageHint-7S_d7nxC.js";
import { t as o } from "./helpLinks-3xhEuW25.js";
import { t as s } from "./Button-Cw7aBDq5.js";
import { t as te } from "./Select-DOecifi6.js";
import { t as c } from "./Skeleton-D_aTkTGr.js";
import { t as l } from "./EmptyState-Cz57Fqfn.js";
import { f as u } from "./messages-Ca6dwCDv.js";
import { Fragment as d, computed as ne, createBlock as f, createCommentVNode as p, createElementBlock as m, createElementVNode as h, createTextVNode as g, createVNode as _, defineComponent as v, inject as re, normalizeStyle as ie, onBeforeUnmount as ae, onMounted as oe, openBlock as y, ref as b, renderList as x, resolveComponent as se, toDisplayString as S, unref as ce, watch as le, withCtx as C } from "vue";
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
	class: "admin__table-wrap"
}, Ee = {
	class: "admin-dash__table",
	"aria-label": "Top users leaderboard"
}, De = { class: "admin-dash__rank" }, Oe = {
	class: "admin-dash__card",
	"aria-labelledby": "tm-heading"
}, ke = {
	key: 0,
	class: "admin-dash__skel"
}, Ae = {
	key: 3,
	class: "admin-dash__media-list",
	role: "list"
}, je = { class: "admin-dash__media-rank" }, Me = ["title"], Ne = {
	key: 1,
	class: "admin-dash__media-info"
}, Pe = ["title"], Fe = { class: "admin-dash__media-stats" }, Ie = {
	class: "admin-dash__card admin-dash__card--full",
	"aria-labelledby": "st-heading"
}, Le = {
	key: 0,
	class: "admin-dash__skel"
}, Re = { class: "admin-dash__storage-grid" }, ze = { class: "admin-dash__storage-count" }, Be = { class: "admin-dash__storage-size" }, Ve = {
	key: 0,
	class: "admin-dash__storage-note"
}, He = {
	class: "admin-dash__card admin-dash__card--full",
	"aria-labelledby": "act-heading"
}, Ue = {
	key: 0,
	class: "admin-dash__skel"
}, We = {
	key: 3,
	class: "admin-dash__activity"
}, Ge = {
	class: "admin-dash__activity-list",
	role: "list"
}, Ke = { class: "admin-dash__activity-user" }, qe = ["title"], Je = ["datetime", "title"], w = 20, Ye = 3e4, Xe = 2, T = /*#__PURE__*/ u(/* @__PURE__ */ v({
	__name: "DashboardPage",
	props: { client: {} },
	setup(u) {
		let v = u, T = re("apiBase", ""), Ze = ne(() => typeof T == "string" ? T : T?.value ?? ""), E = new n(v.client ?? new t({ baseUrl: Ze.value })), D = r();
		function Qe(e) {
			if (e === 0) return "—";
			let t = Math.floor(e / 3600), n = Math.floor(e % 3600 / 60);
			return t > 0 ? `${t}h ${n}m` : `${n}m`;
		}
		function $e(e) {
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
		function O(e) {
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
		], k = b(30), A = b([]), j = b([]), M = b([]), N = b([]), P = b([]), F = b(!0), I = b(!0), L = b(!0), R = b(!0), z = b(!0), B = b(!1), V = b(!0), H = b(null), U = b(null), W = b(null), G = b(null), K = b(null), rt = ne(() => N.value.reduce((e, t) => e + t.transcode_cache_bytes, 0)), it = i(), at = i(), ot = i(), st = i(), ct = i();
		async function q(t = !1) {
			t || (H.value = null), await it.run(() => E.getNowPlaying(), {
				apply: (e) => {
					A.value = e, H.value = null, $ = 0;
				},
				fail: (n) => {
					t ? ($ += 1, $ >= Xe && (H.value = e(n, "Failed to load now playing."))) : (H.value = e(n, "Failed to load now playing."), D.error(H.value));
				},
				settle: () => {
					F.value = !1;
				}
			});
		}
		async function J(t) {
			I.value = !0, U.value = null, await at.run(() => E.getTopUsers(10, t), {
				apply: (e) => {
					j.value = e;
				},
				fail: (t) => {
					U.value = e(t, "Failed to load top users."), D.error(U.value);
				},
				settle: () => {
					I.value = !1;
				}
			});
		}
		async function Y(t) {
			L.value = !0, W.value = null, await ot.run(() => E.getTopMedia(10, t), {
				apply: (e) => {
					M.value = e;
				},
				fail: (t) => {
					W.value = e(t, "Failed to load top media."), D.error(W.value);
				},
				settle: () => {
					L.value = !1;
				}
			});
		}
		async function lt() {
			G.value = null, await st.run(() => E.getStorage(), {
				apply: (e) => {
					N.value = e;
				},
				fail: (t) => {
					G.value = e(t, "Failed to load storage."), D.error(G.value);
				},
				settle: () => {
					R.value = !1;
				}
			});
		}
		let ut = 0, X = /* @__PURE__ */ new Set();
		function dt(e, t, n) {
			return n === 0 || t < e || e >= 100;
		}
		async function Z(t, n = !1) {
			let r = Math.min(Math.max(1, t), 100);
			n ? B.value = !0 : (z.value = !0, K.value = null), await ct.run(() => E.getActivity(r), {
				apply: (e) => {
					if (n) {
						let t = e.filter((e) => !X.has(e.id));
						for (let e of t) X.add(e.id);
						P.value = [...P.value, ...t], V.value = !dt(r, e.length, t.length);
					} else {
						P.value = e, X.clear();
						for (let t of e) X.add(t.id);
						V.value = !dt(r, e.length, e.length);
					}
					ut = r;
				},
				fail: (t) => {
					let r = e(t, "Failed to load activity.");
					n || (K.value = r), D.error(r);
				},
				settle: () => {
					z.value = !1, B.value = !1;
				}
			});
		}
		function ft() {
			Z(Math.min(ut + w, 100), !0);
		}
		let Q = null, $ = 0;
		function pt() {
			Q !== null && (clearInterval(Q), Q = null);
		}
		function mt() {
			Q === null && (Q = setInterval(() => void q(!0), Ye));
		}
		function ht() {
			document.hidden ? pt() : mt();
		}
		return le(k, (e) => {
			J(e), Y(e);
		}), oe(() => {
			q(), lt(), Z(w), J(k.value), Y(k.value), mt(), typeof document < "u" && document.addEventListener("visibilitychange", ht);
		}), ae(() => {
			pt(), typeof document < "u" && document.removeEventListener("visibilitychange", ht);
		}), (e, t) => {
			let n = se("RouterLink");
			return y(), m("section", ue, [
				h("header", de, [t[5] ||= h("h1", {
					id: "dash-heading",
					class: "admin-dash__title"
				}, "Dashboard", -1), _(te, {
					"model-value": k.value,
					options: nt,
					label: "Date range",
					class: "admin-dash__range",
					"onUpdate:modelValue": t[0] ||= (e) => k.value = Number(e)
				}, null, 8, ["model-value"])]),
				_(ee, {
					links: ce(o).dashboard.links,
					details: ce(o).dashboard.details
				}, {
					default: C(() => [...t[6] ||= [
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
				h("div", fe, [
					h("section", pe, [h("header", me, [t[7] ||= h("h2", {
						id: "np-heading",
						class: "admin-dash__card-title"
					}, "Now playing", -1), A.value.length > 0 ? (y(), f(a, {
						key: 0,
						tone: "accent",
						label: `${A.value.length} active sessions`
					}, {
						default: C(() => [g(S(A.value.length), 1)]),
						_: 1
					}, 8, ["label"])) : p("", !0)]), F.value ? (y(), m("div", he, [_(c, {
						variant: "text",
						lines: 4
					})])) : H.value ? (y(), f(l, {
						key: 1,
						icon: "alert",
						title: "Couldn’t load now playing",
						description: H.value
					}, {
						actions: C(() => [_(s, {
							variant: "solid",
							size: "sm",
							"left-icon": "rewind",
							onClick: t[1] ||= (e) => q()
						}, {
							default: C(() => [...t[8] ||= [g("Retry", -1)]]),
							_: 1
						})]),
						_: 1
					}, 8, ["description"])) : A.value.length === 0 ? (y(), f(l, {
						key: 2,
						icon: "play",
						title: "No active sessions"
					})) : (y(), m("ul", ge, [(y(!0), m(d, null, x(A.value, (e) => (y(), m("li", {
						key: e.session_id,
						class: "admin-dash__np-item"
					}, [h("div", _e, [
						h("span", ve, S(e.user_name), 1),
						h("span", {
							class: "admin-dash__np-mtitle",
							title: e.media_title
						}, S(e.media_title), 9, ye),
						_(a, { tone: O(e.media_type) }, {
							default: C(() => [g(S(e.media_type), 1)]),
							_: 2
						}, 1032, ["tone"])
					]), h("div", be, [h("div", {
						class: "admin-dash__bar",
						role: "progressbar",
						"aria-valuenow": e.progress_percent,
						"aria-valuemin": 0,
						"aria-valuemax": 100
					}, [h("div", {
						class: "admin-dash__bar-fill",
						style: ie({ width: `${e.progress_percent}%` })
					}, null, 4)], 8, xe), h("span", Se, S(e.progress_percent) + "%", 1)])]))), 128))]))]),
					h("section", Ce, [t[11] ||= h("header", { class: "admin-dash__card-head" }, [h("h2", {
						id: "tu-heading",
						class: "admin-dash__card-title"
					}, "Top Users")], -1), I.value ? (y(), m("div", we, [_(c, {
						variant: "text",
						lines: 4
					})])) : U.value ? (y(), f(l, {
						key: 1,
						icon: "alert",
						title: "Couldn’t load top users",
						description: U.value
					}, {
						actions: C(() => [_(s, {
							variant: "solid",
							size: "sm",
							"left-icon": "rewind",
							onClick: t[2] ||= (e) => J(k.value)
						}, {
							default: C(() => [...t[9] ||= [g("Retry", -1)]]),
							_: 1
						})]),
						_: 1
					}, 8, ["description"])) : j.value.length === 0 ? (y(), f(l, {
						key: 2,
						icon: "user",
						title: "No user data yet"
					})) : (y(), m("div", Te, [h("table", Ee, [t[10] ||= h("thead", null, [h("tr", null, [
						h("th", {
							scope: "col",
							class: "admin-dash__rank"
						}, "#"),
						h("th", { scope: "col" }, "User"),
						h("th", { scope: "col" }, "Watch Time"),
						h("th", { scope: "col" }, "Plays")
					])], -1), h("tbody", null, [(y(!0), m(d, null, x(j.value, (e, t) => (y(), m("tr", { key: e.user_id }, [
						h("td", De, S(t + 1), 1),
						h("td", null, S(e.user_name), 1),
						h("td", null, S(Qe(e.total_watch_time_seconds)), 1),
						h("td", null, S(e.play_count), 1)
					]))), 128))])])]))]),
					h("section", Oe, [t[13] ||= h("header", { class: "admin-dash__card-head" }, [h("h2", {
						id: "tm-heading",
						class: "admin-dash__card-title"
					}, "Top Media")], -1), L.value ? (y(), m("div", ke, [_(c, {
						variant: "text",
						lines: 4
					})])) : W.value ? (y(), f(l, {
						key: 1,
						icon: "alert",
						title: "Couldn’t load top media",
						description: W.value
					}, {
						actions: C(() => [_(s, {
							variant: "solid",
							size: "sm",
							"left-icon": "rewind",
							onClick: t[3] ||= (e) => Y(k.value)
						}, {
							default: C(() => [...t[12] ||= [g("Retry", -1)]]),
							_: 1
						})]),
						_: 1
					}, 8, ["description"])) : M.value.length === 0 ? (y(), f(l, {
						key: 2,
						icon: "film",
						title: "No media data yet"
					})) : (y(), m("ol", Ae, [(y(!0), m(d, null, x(M.value, (e, t) => (y(), m("li", {
						key: e.media_item_id,
						class: "admin-dash__media-item"
					}, [
						h("span", je, S(t + 1), 1),
						e.media_item_id ? (y(), f(n, {
							key: 0,
							to: `/app/media/${e.media_item_id}`,
							class: "admin-dash__media-info admin-dash__media-info--link"
						}, {
							default: C(() => [h("span", {
								class: "admin-dash__media-title",
								title: e.media_title
							}, S(e.media_title), 9, Me), _(a, { tone: O(e.media_type) }, {
								default: C(() => [g(S(e.media_type), 1)]),
								_: 2
							}, 1032, ["tone"])]),
							_: 2
						}, 1032, ["to"])) : (y(), m("span", Ne, [h("span", {
							class: "admin-dash__media-title",
							title: e.media_title
						}, S(e.media_title), 9, Pe), _(a, { tone: O(e.media_type) }, {
							default: C(() => [g(S(e.media_type), 1)]),
							_: 2
						}, 1032, ["tone"])])),
						h("div", Fe, [h("span", null, S(e.play_count) + " plays", 1), h("span", null, S(Qe(e.total_duration_seconds)), 1)])
					]))), 128))]))]),
					h("section", Ie, [t[15] ||= h("header", { class: "admin-dash__card-head" }, [h("h2", {
						id: "st-heading",
						class: "admin-dash__card-title"
					}, "Storage")], -1), R.value ? (y(), m("div", Le, [_(c, {
						variant: "text",
						lines: 3
					})])) : G.value ? (y(), f(l, {
						key: 1,
						icon: "alert",
						title: "Couldn’t load storage",
						description: G.value
					}, {
						actions: C(() => [_(s, {
							variant: "solid",
							size: "sm",
							"left-icon": "rewind",
							onClick: lt
						}, {
							default: C(() => [...t[14] ||= [g("Retry", -1)]]),
							_: 1
						})]),
						_: 1
					}, 8, ["description"])) : N.value.length === 0 ? (y(), f(l, {
						key: 2,
						icon: "image",
						title: "No storage data"
					})) : (y(), m(d, { key: 3 }, [h("div", Re, [(y(!0), m(d, null, x(N.value, (e) => (y(), m("div", {
						key: e.media_type,
						class: "admin-dash__storage-card"
					}, [
						_(a, { tone: O(e.media_type) }, {
							default: C(() => [g(S(e.media_type), 1)]),
							_: 2
						}, 1032, ["tone"]),
						h("div", ze, S(e.item_count.toLocaleString()) + " items", 1),
						h("div", Be, S($e(e.total_bytes)), 1)
					]))), 128))]), rt.value > 0 ? (y(), m("p", Ve, " Transcode cache: " + S($e(rt.value)), 1)) : p("", !0)], 64))]),
					h("section", He, [t[18] ||= h("header", { class: "admin-dash__card-head" }, [h("h2", {
						id: "act-heading",
						class: "admin-dash__card-title"
					}, "Recent Activity")], -1), z.value ? (y(), m("div", Ue, [_(c, {
						variant: "text",
						lines: 5
					})])) : K.value ? (y(), f(l, {
						key: 1,
						icon: "alert",
						title: "Couldn’t load activity",
						description: K.value
					}, {
						actions: C(() => [_(s, {
							variant: "solid",
							size: "sm",
							"left-icon": "rewind",
							onClick: t[4] ||= (e) => Z(w)
						}, {
							default: C(() => [...t[16] ||= [g("Retry", -1)]]),
							_: 1
						})]),
						_: 1
					}, 8, ["description"])) : P.value.length === 0 ? (y(), f(l, {
						key: 2,
						icon: "list",
						title: "No recent activity"
					})) : (y(), m("div", We, [h("ul", Ge, [(y(!0), m(d, null, x(P.value, (e) => (y(), m("li", {
						key: e.id,
						class: "admin-dash__activity-item"
					}, [
						_(a, { tone: tt(e.event_type) }, {
							default: C(() => [g(S(e.event_type), 1)]),
							_: 2
						}, 1032, ["tone"]),
						h("span", Ke, S(e.user_name), 1),
						h("span", {
							class: "admin-dash__activity-title",
							title: e.media_title
						}, S(e.media_title), 9, qe),
						h("time", {
							class: "admin-dash__activity-time",
							datetime: e.created_at,
							title: e.created_at
						}, S(et(e.created_at)), 9, Je)
					]))), 128))]), V.value ? (y(), f(s, {
						key: 0,
						variant: "outline",
						size: "sm",
						loading: B.value,
						onClick: ft
					}, {
						default: C(() => [...t[17] ||= [g(" Load more ", -1)]]),
						_: 1
					}, 8, ["loading"])) : p("", !0)]))])
				])
			]);
		};
	}
}), [["__scopeId", "data-v-1f6d6cc6"]]);
export { T as default };

//# sourceMappingURL=DashboardPage-BBsdX9aI.js.map