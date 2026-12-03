import { t as e } from "./client-CeOWigCl.js";
import { t } from "./dashboard-u87zYQAo.js";
import { t as n } from "./useToastStore-C4gUSEOn.js";
import { r } from "./wireErrors-D3U4fL0a.js";
import { t as i } from "./useSequencedFetch-0ec7MUMi.js";
import { t as a } from "./Badge-Ig175Oq8.js";
import { t as ee } from "./PageHint-C5JRxIfZ.js";
import { t as te } from "./helpLinks-Bdocw1Yg.js";
import { t as o } from "./Button-BL2R8l_1.js";
import { t as ne } from "./Select-BGUgQWBn.js";
import { t as s } from "./Skeleton-DZ88oZf2.js";
import { t as c } from "./EmptyState-Bb6NljWZ.js";
import { f as re } from "./messages-DJWXoUr6.js";
import { Fragment as l, computed as ie, createBlock as u, createCommentVNode as d, createElementBlock as f, createElementVNode as p, createTextVNode as m, createVNode as h, defineComponent as g, inject as _, normalizeStyle as ae, onBeforeUnmount as oe, onMounted as se, openBlock as v, ref as y, renderList as b, resolveComponent as ce, toDisplayString as x, unref as le, watch as ue, withCtx as S } from "vue";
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
}, qe = { class: "admin-dash__activity-user" }, Je = ["title"], Ye = ["datetime", "title"], C = 20, Xe = 3e4, Ze = 2, w = /*#__PURE__*/ re(/* @__PURE__ */ g({
	__name: "DashboardPage",
	props: { client: {} },
	setup(re) {
		let g = re, w = _("apiBase", ""), T = _("phlixConfig", null), Qe = ie(() => typeof w == "string" ? w : w?.value ?? ""), E = new t(g.client ?? new e({ baseUrl: Qe.value })), D = n();
		function $e(e) {
			if (e === 0) return "—";
			let t = Math.floor(e / 3600), n = Math.floor(e % 3600 / 60);
			return t > 0 ? `${t}h ${n}m` : `${n}m`;
		}
		function et(e) {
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
		function tt(e) {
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
		function nt(e) {
			switch ((e ?? "").toLowerCase()) {
				case "playback": return "accent";
				case "library": return "success";
				default: return "neutral";
			}
		}
		let rt = [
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
		], k = y(30), A = y([]), j = y([]), M = y([]), N = y([]), P = y([]), it = y(!0), F = y(!0), I = y(!0), at = y(!0), L = y(!0), R = y(!1), z = y(!0), B = y(null), V = y(null), H = y(null), U = y(null), W = y(null), G = ie(() => N.value.reduce((e, t) => e + t.transcode_cache_bytes, 0)), ot = i(), st = i(), ct = i(), lt = i(), ut = i();
		async function K(e = !1) {
			e || (B.value = null), await ot.run(() => E.getNowPlaying(), {
				apply: (e) => {
					A.value = e, B.value = null, Q = 0;
				},
				fail: (t) => {
					e ? (Q += 1, Q >= Ze && (B.value = r(t, "Failed to load now playing.", T?.locale))) : (B.value = r(t, "Failed to load now playing.", T?.locale), D.error(B.value));
				},
				settle: () => {
					it.value = !1;
				}
			});
		}
		async function q(e) {
			F.value = !0, V.value = null, await st.run(() => E.getTopUsers(10, e), {
				apply: (e) => {
					j.value = e;
				},
				fail: (e) => {
					V.value = r(e, "Failed to load top users.", T?.locale), D.error(V.value);
				},
				settle: () => {
					F.value = !1;
				}
			});
		}
		async function J(e) {
			I.value = !0, H.value = null, await ct.run(() => E.getTopMedia(10, e), {
				apply: (e) => {
					M.value = e;
				},
				fail: (e) => {
					H.value = r(e, "Failed to load top media.", T?.locale), D.error(H.value);
				},
				settle: () => {
					I.value = !1;
				}
			});
		}
		async function dt() {
			U.value = null, await lt.run(() => E.getStorage(), {
				apply: (e) => {
					N.value = e;
				},
				fail: (e) => {
					U.value = r(e, "Failed to load storage.", T?.locale), D.error(U.value);
				},
				settle: () => {
					at.value = !1;
				}
			});
		}
		let ft = 0, Y = /* @__PURE__ */ new Set();
		function pt(e, t, n) {
			return n === 0 || t < e || e >= 100;
		}
		async function X(e, t = !1) {
			let n = Math.min(Math.max(1, e), 100);
			t ? R.value = !0 : (L.value = !0, W.value = null), await ut.run(() => E.getActivity(n), {
				apply: (e) => {
					if (t) {
						let t = e.filter((e) => !Y.has(e.id));
						for (let e of t) Y.add(e.id);
						P.value = [...P.value, ...t], z.value = !pt(n, e.length, t.length);
					} else {
						P.value = e, Y.clear();
						for (let t of e) Y.add(t.id);
						z.value = !pt(n, e.length, e.length);
					}
					ft = n;
				},
				fail: (e) => {
					let n = r(e, "Failed to load activity.", T?.locale);
					t || (W.value = n), D.error(n);
				},
				settle: () => {
					L.value = !1, R.value = !1;
				}
			});
		}
		function mt() {
			X(Math.min(ft + C, 100), !0);
		}
		let Z = null, Q = 0;
		function ht() {
			Z !== null && (clearInterval(Z), Z = null);
		}
		function gt() {
			Z === null && (Z = setInterval(() => void K(!0), Xe));
		}
		function $() {
			document.hidden ? ht() : gt();
		}
		return ue(k, (e) => {
			q(e), J(e);
		}), se(() => {
			K(), dt(), X(C), q(k.value), J(k.value), gt(), typeof document < "u" && document.addEventListener("visibilitychange", $);
		}), oe(() => {
			ht(), typeof document < "u" && document.removeEventListener("visibilitychange", $);
		}), (e, t) => {
			let n = ce("RouterLink");
			return v(), f("section", de, [
				p("header", fe, [t[5] ||= p("h1", {
					id: "dash-heading",
					class: "admin-dash__title"
				}, "Dashboard", -1), h(ne, {
					"model-value": k.value,
					options: rt,
					label: "Date range",
					class: "admin-dash__range",
					"onUpdate:modelValue": t[0] ||= (e) => k.value = Number(e)
				}, null, 8, ["model-value"])]),
				h(ee, {
					links: le(te).dashboard.links,
					details: le(te).dashboard.details
				}, {
					default: S(() => [...t[6] ||= [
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
					p("section", me, [p("header", he, [t[7] ||= p("h2", {
						id: "np-heading",
						class: "admin-dash__card-title"
					}, "Now playing", -1), A.value.length > 0 ? (v(), u(a, {
						key: 0,
						tone: "accent",
						label: `${A.value.length} active sessions`
					}, {
						default: S(() => [m(x(A.value.length), 1)]),
						_: 1
					}, 8, ["label"])) : d("", !0)]), it.value ? (v(), f("div", ge, [h(s, {
						variant: "text",
						lines: 4
					})])) : B.value ? (v(), u(c, {
						key: 1,
						icon: "alert",
						title: "Couldn’t load now playing",
						description: B.value
					}, {
						actions: S(() => [h(o, {
							variant: "solid",
							size: "sm",
							"left-icon": "rewind",
							onClick: t[1] ||= (e) => K()
						}, {
							default: S(() => [...t[8] ||= [m("Retry", -1)]]),
							_: 1
						})]),
						_: 1
					}, 8, ["description"])) : A.value.length === 0 ? (v(), u(c, {
						key: 2,
						icon: "play",
						title: "No active sessions"
					})) : (v(), f("ul", _e, [(v(!0), f(l, null, b(A.value, (e) => (v(), f("li", {
						key: e.session_id,
						class: "admin-dash__np-item"
					}, [p("div", ve, [
						p("span", ye, x(e.user_name), 1),
						p("span", {
							class: "admin-dash__np-mtitle",
							title: e.media_title
						}, x(e.media_title), 9, be),
						h(a, { tone: O(e.media_type) }, {
							default: S(() => [m(x(e.media_type), 1)]),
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
						style: ae({ width: `${e.progress_percent}%` })
					}, null, 4)], 8, Se), p("span", Ce, x(e.progress_percent) + "%", 1)])]))), 128))]))]),
					p("section", we, [t[11] ||= p("header", { class: "admin-dash__card-head" }, [p("h2", {
						id: "tu-heading",
						class: "admin-dash__card-title"
					}, "Top users")], -1), F.value ? (v(), f("div", Te, [h(s, {
						variant: "text",
						lines: 4
					})])) : V.value ? (v(), u(c, {
						key: 1,
						icon: "alert",
						title: "Couldn’t load top users",
						description: V.value
					}, {
						actions: S(() => [h(o, {
							variant: "solid",
							size: "sm",
							"left-icon": "rewind",
							onClick: t[2] ||= (e) => q(k.value)
						}, {
							default: S(() => [...t[9] ||= [m("Retry", -1)]]),
							_: 1
						})]),
						_: 1
					}, 8, ["description"])) : j.value.length === 0 ? (v(), u(c, {
						key: 2,
						icon: "user",
						title: "No user data yet"
					})) : (v(), f("div", Ee, [p("table", De, [t[10] ||= p("thead", null, [p("tr", null, [
						p("th", {
							scope: "col",
							class: "admin-dash__rank"
						}, "#"),
						p("th", { scope: "col" }, "User"),
						p("th", { scope: "col" }, "Watch time"),
						p("th", { scope: "col" }, "Plays")
					])], -1), p("tbody", null, [(v(!0), f(l, null, b(j.value, (e, t) => (v(), f("tr", { key: e.user_id }, [
						p("td", Oe, x(t + 1), 1),
						p("td", null, x(e.user_name), 1),
						p("td", null, x($e(e.total_watch_time_seconds)), 1),
						p("td", null, x(e.play_count), 1)
					]))), 128))])])]))]),
					p("section", ke, [t[13] ||= p("header", { class: "admin-dash__card-head" }, [p("h2", {
						id: "tm-heading",
						class: "admin-dash__card-title"
					}, "Top media")], -1), I.value ? (v(), f("div", Ae, [h(s, {
						variant: "text",
						lines: 4
					})])) : H.value ? (v(), u(c, {
						key: 1,
						icon: "alert",
						title: "Couldn’t load top media",
						description: H.value
					}, {
						actions: S(() => [h(o, {
							variant: "solid",
							size: "sm",
							"left-icon": "rewind",
							onClick: t[3] ||= (e) => J(k.value)
						}, {
							default: S(() => [...t[12] ||= [m("Retry", -1)]]),
							_: 1
						})]),
						_: 1
					}, 8, ["description"])) : M.value.length === 0 ? (v(), u(c, {
						key: 2,
						icon: "film",
						title: "No media data yet"
					})) : (v(), f("ol", je, [(v(!0), f(l, null, b(M.value, (e, t) => (v(), f("li", {
						key: e.media_item_id,
						class: "admin-dash__media-item"
					}, [
						p("span", Me, x(t + 1), 1),
						e.media_item_id ? (v(), u(n, {
							key: 0,
							to: `/app/media/${e.media_item_id}`,
							class: "admin-dash__media-info admin-dash__media-info--link"
						}, {
							default: S(() => [p("span", {
								class: "admin-dash__media-title",
								title: e.media_title
							}, x(e.media_title), 9, Ne), h(a, { tone: O(e.media_type) }, {
								default: S(() => [m(x(e.media_type), 1)]),
								_: 2
							}, 1032, ["tone"])]),
							_: 2
						}, 1032, ["to"])) : (v(), f("span", Pe, [p("span", {
							class: "admin-dash__media-title",
							title: e.media_title
						}, x(e.media_title), 9, Fe), h(a, { tone: O(e.media_type) }, {
							default: S(() => [m(x(e.media_type), 1)]),
							_: 2
						}, 1032, ["tone"])])),
						p("div", Ie, [p("span", null, x(e.play_count) + " plays", 1), p("span", null, x($e(e.total_duration_seconds)), 1)])
					]))), 128))]))]),
					p("section", Le, [t[15] ||= p("header", { class: "admin-dash__card-head" }, [p("h2", {
						id: "st-heading",
						class: "admin-dash__card-title"
					}, "Storage")], -1), at.value ? (v(), f("div", Re, [h(s, {
						variant: "text",
						lines: 3
					})])) : U.value ? (v(), u(c, {
						key: 1,
						icon: "alert",
						title: "Couldn’t load storage",
						description: U.value
					}, {
						actions: S(() => [h(o, {
							variant: "solid",
							size: "sm",
							"left-icon": "rewind",
							onClick: dt
						}, {
							default: S(() => [...t[14] ||= [m("Retry", -1)]]),
							_: 1
						})]),
						_: 1
					}, 8, ["description"])) : N.value.length === 0 ? (v(), u(c, {
						key: 2,
						icon: "image",
						title: "No storage data"
					})) : (v(), f(l, { key: 3 }, [p("div", ze, [(v(!0), f(l, null, b(N.value, (e) => (v(), f("div", {
						key: e.media_type,
						class: "admin-dash__storage-card"
					}, [
						h(a, { tone: O(e.media_type) }, {
							default: S(() => [m(x(e.media_type), 1)]),
							_: 2
						}, 1032, ["tone"]),
						p("div", Be, x(e.item_count.toLocaleString()) + " items", 1),
						p("div", Ve, x(et(e.total_bytes)), 1)
					]))), 128))]), G.value > 0 ? (v(), f("p", He, " Transcode cache: " + x(et(G.value)), 1)) : d("", !0)], 64))]),
					p("section", Ue, [t[18] ||= p("header", { class: "admin-dash__card-head" }, [p("h2", {
						id: "act-heading",
						class: "admin-dash__card-title"
					}, "Recent activity")], -1), L.value ? (v(), f("div", We, [h(s, {
						variant: "text",
						lines: 5
					})])) : W.value ? (v(), u(c, {
						key: 1,
						icon: "alert",
						title: "Couldn’t load activity",
						description: W.value
					}, {
						actions: S(() => [h(o, {
							variant: "solid",
							size: "sm",
							"left-icon": "rewind",
							onClick: t[4] ||= (e) => X(C)
						}, {
							default: S(() => [...t[16] ||= [m("Retry", -1)]]),
							_: 1
						})]),
						_: 1
					}, 8, ["description"])) : P.value.length === 0 ? (v(), u(c, {
						key: 2,
						icon: "list",
						title: "No recent activity"
					})) : (v(), f("div", Ge, [p("ul", Ke, [(v(!0), f(l, null, b(P.value, (e) => (v(), f("li", {
						key: e.id,
						class: "admin-dash__activity-item"
					}, [
						h(a, { tone: nt(e.event_type) }, {
							default: S(() => [m(x(e.event_type), 1)]),
							_: 2
						}, 1032, ["tone"]),
						p("span", qe, x(e.user_name), 1),
						p("span", {
							class: "admin-dash__activity-title",
							title: e.media_title
						}, x(e.media_title), 9, Je),
						p("time", {
							class: "admin-dash__activity-time",
							datetime: e.created_at,
							title: e.created_at
						}, x(tt(e.created_at)), 9, Ye)
					]))), 128))]), z.value ? (v(), u(o, {
						key: 0,
						variant: "outline",
						size: "sm",
						loading: R.value,
						onClick: mt
					}, {
						default: S(() => [...t[17] ||= [m(" Load more ", -1)]]),
						_: 1
					}, 8, ["loading"])) : d("", !0)]))])
				])
			]);
		};
	}
}), [["__scopeId", "data-v-c0ee70cb"]]);
export { w as default };

//# sourceMappingURL=DashboardPage-jGoZWjuL.js.map