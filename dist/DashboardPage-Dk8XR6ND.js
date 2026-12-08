import { t as e } from "./client-CK5-Gw7N.js";
import { t } from "./dashboard-BOPqZurh.js";
import { t as n } from "./useToastStore-C4gUSEOn.js";
import { r } from "./wireErrors-DheLYjp4.js";
import { t as i } from "./useSequencedFetch-0ec7MUMi.js";
import { t as a } from "./Badge-WI8cqfTf.js";
import { t as ee } from "./PageHint-DW6JDPyw.js";
import { t as te } from "./helpLinks-BiOTyPos.js";
import { t as o } from "./Button-vXcAhJq4.js";
import { t as ne } from "./Select-CHGtoOdq.js";
import { t as s } from "./Skeleton-hadcC6aV.js";
import { t as c } from "./EmptyState-BkTKUlNZ.js";
import { f as re } from "./messages-CJrHtZON.js";
import { Fragment as l, computed as ie, createBlock as u, createCommentVNode as d, createElementBlock as f, createElementVNode as p, createTextVNode as m, createVNode as h, defineComponent as ae, inject as oe, normalizeStyle as se, onBeforeUnmount as ce, onMounted as le, openBlock as g, ref as _, renderList as v, resolveComponent as ue, toDisplayString as y, unref as de, watch as fe, withCtx as b } from "vue";
// src/pages/admin/DashboardPage.vue?vue&type=script&setup=true&lang.ts
var pe = {
	class: "admin-dash",
	"aria-labelledby": "dash-heading"
}, me = { class: "admin-dash__head" }, he = { class: "admin-dash__grid" }, ge = {
	class: "admin-dash__card",
	"aria-labelledby": "np-heading"
}, _e = { class: "admin-dash__card-head" }, ve = {
	key: 0,
	class: "admin-dash__skel"
}, ye = {
	key: 3,
	class: "admin-dash__np-list",
	role: "list"
}, be = { class: "admin-dash__np-info" }, xe = { class: "admin-dash__np-user" }, Se = ["title"], Ce = { class: "admin-dash__np-progress" }, we = ["aria-valuenow"], Te = { class: "admin-dash__np-pct" }, Ee = {
	class: "admin-dash__card",
	"aria-labelledby": "tu-heading"
}, De = {
	key: 0,
	class: "admin-dash__skel"
}, Oe = {
	key: 3,
	class: "admin__table-wrap"
}, ke = {
	class: "admin-dash__table",
	"aria-label": "Top users leaderboard"
}, Ae = { class: "admin-dash__rank" }, je = {
	class: "admin-dash__card",
	"aria-labelledby": "tm-heading"
}, Me = {
	key: 0,
	class: "admin-dash__skel"
}, Ne = {
	key: 3,
	class: "admin-dash__media-list",
	role: "list"
}, Pe = { class: "admin-dash__media-rank" }, Fe = ["title"], Ie = {
	key: 1,
	class: "admin-dash__media-info"
}, Le = ["title"], Re = { class: "admin-dash__media-stats" }, ze = {
	class: "admin-dash__card admin-dash__card--full",
	"aria-labelledby": "st-heading"
}, Be = {
	key: 0,
	class: "admin-dash__skel"
}, Ve = { class: "admin-dash__storage-grid" }, He = { class: "admin-dash__storage-count" }, Ue = { class: "admin-dash__storage-size" }, We = {
	key: 0,
	class: "admin-dash__storage-note"
}, Ge = {
	class: "admin-dash__card admin-dash__card--full",
	"aria-labelledby": "act-heading"
}, Ke = {
	key: 0,
	class: "admin-dash__skel"
}, qe = {
	key: 3,
	class: "admin-dash__activity"
}, Je = {
	class: "admin-dash__activity-list",
	role: "list"
}, Ye = { class: "admin-dash__activity-user" }, Xe = ["title"], Ze = ["datetime", "title"], x = 20, Qe = 3e4, S = "Couldn’t load now playing", C = "Couldn’t load top users", w = "Couldn’t load top media", T = "Couldn’t load storage", E = "Couldn’t load activity", $e = 2, D = /*#__PURE__*/ re(/* @__PURE__ */ ae({
	__name: "DashboardPage",
	props: { client: {} },
	setup(re) {
		let ae = re, D = oe("apiBase", ""), O = oe("phlixConfig", null), et = ie(() => typeof D == "string" ? D : D?.value ?? ""), k = new t(ae.client ?? new e({ baseUrl: et.value })), A = n();
		function tt(e) {
			if (e === 0) return "—";
			let t = Math.floor(e / 3600), n = Math.floor(e % 3600 / 60);
			return t > 0 ? `${t}h ${n}m` : `${n}m`;
		}
		function nt(e) {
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
		function rt(e) {
			let t = new Date(e).getTime();
			if (!Number.isFinite(t)) return "";
			let n = Math.floor((Date.now() - t) / 1e3);
			if (n < 60) return `${n}s ago`;
			let r = Math.floor(n / 60);
			if (r < 60) return `${r}m ago`;
			let i = Math.floor(r / 60);
			return i < 24 ? `${i}h ago` : `${Math.floor(i / 24)}d ago`;
		}
		function j(e) {
			switch ((e ?? "").toLowerCase()) {
				case "movie": return "accent";
				case "series": return "success";
				case "photo": return "warning";
				case "audiobook": return "info";
				default: return "neutral";
			}
		}
		function it(e) {
			switch ((e ?? "").toLowerCase()) {
				case "playback": return "accent";
				case "library": return "success";
				default: return "neutral";
			}
		}
		let at = [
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
		], M = _(30), N = _([]), P = _([]), F = _([]), I = _([]), L = _([]), ot = _(!0), R = _(!0), z = _(!0), st = _(!0), B = _(!0), V = _(!1), H = _(!0), U = _(null), W = _(null), G = _(null), K = _(null), q = _(null), ct = ie(() => I.value.reduce((e, t) => e + t.transcode_cache_bytes, 0)), lt = i(), ut = i(), dt = i(), ft = i(), pt = i();
		async function J(e = !1) {
			e || (U.value = null), await lt.run(() => k.getNowPlaying(), {
				apply: (e) => {
					N.value = e, U.value = null, vt = 0;
				},
				fail: (t) => {
					e ? (vt += 1, vt >= $e && (U.value = r(t, S, O?.locale))) : (U.value = r(t, S, O?.locale), A.error(U.value));
				},
				settle: () => {
					ot.value = !1;
				}
			});
		}
		async function Y(e) {
			R.value = !0, W.value = null, await ut.run(() => k.getTopUsers(10, e), {
				apply: (e) => {
					P.value = e;
				},
				fail: (e) => {
					W.value = r(e, C, O?.locale), A.error(W.value);
				},
				settle: () => {
					R.value = !1;
				}
			});
		}
		async function X(e) {
			z.value = !0, G.value = null, await dt.run(() => k.getTopMedia(10, e), {
				apply: (e) => {
					F.value = e;
				},
				fail: (e) => {
					G.value = r(e, w, O?.locale), A.error(G.value);
				},
				settle: () => {
					z.value = !1;
				}
			});
		}
		async function mt() {
			K.value = null, await ft.run(() => k.getStorage(), {
				apply: (e) => {
					I.value = e;
				},
				fail: (e) => {
					K.value = r(e, T, O?.locale), A.error(K.value);
				},
				settle: () => {
					st.value = !1;
				}
			});
		}
		let ht = 0, Z = /* @__PURE__ */ new Set();
		function gt(e, t, n) {
			return n === 0 || t < e || e >= 100;
		}
		async function Q(e, t = !1) {
			let n = Math.min(Math.max(1, e), 100);
			t ? V.value = !0 : (B.value = !0, q.value = null), await pt.run(() => k.getActivity(n), {
				apply: (e) => {
					if (t) {
						let t = e.filter((e) => !Z.has(e.id));
						for (let e of t) Z.add(e.id);
						L.value = [...L.value, ...t], H.value = !gt(n, e.length, t.length);
					} else {
						L.value = e, Z.clear();
						for (let t of e) Z.add(t.id);
						H.value = !gt(n, e.length, e.length);
					}
					ht = n;
				},
				fail: (e) => {
					let n = r(e, E, O?.locale);
					t || (q.value = n), A.error(n);
				},
				settle: () => {
					B.value = !1, V.value = !1;
				}
			});
		}
		function _t() {
			Q(Math.min(ht + x, 100), !0);
		}
		let $ = null, vt = 0;
		function yt() {
			$ !== null && (clearInterval($), $ = null);
		}
		function bt() {
			$ === null && ($ = setInterval(() => void J(!0), Qe));
		}
		function xt() {
			document.hidden ? yt() : bt();
		}
		return fe(M, (e) => {
			Y(e), X(e);
		}), le(() => {
			J(), mt(), Q(x), Y(M.value), X(M.value), bt(), typeof document < "u" && document.addEventListener("visibilitychange", xt);
		}), ce(() => {
			yt(), typeof document < "u" && document.removeEventListener("visibilitychange", xt);
		}), (e, t) => {
			let n = ue("RouterLink");
			return g(), f("section", pe, [
				p("header", me, [t[5] ||= p("h1", {
					id: "dash-heading",
					class: "admin-dash__title"
				}, "Dashboard", -1), h(ne, {
					"model-value": M.value,
					options: at,
					label: "Date range",
					class: "admin-dash__range",
					"onUpdate:modelValue": t[0] ||= (e) => M.value = Number(e)
				}, null, 8, ["model-value"])]),
				h(ee, {
					links: de(te).dashboard.links,
					details: de(te).dashboard.details
				}, {
					default: b(() => [...t[6] ||= [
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
				p("div", he, [
					p("section", ge, [p("header", _e, [t[7] ||= p("h2", {
						id: "np-heading",
						class: "admin-dash__card-title"
					}, "Now playing", -1), N.value.length > 0 ? (g(), u(a, {
						key: 0,
						tone: "accent",
						label: `${N.value.length} active sessions`
					}, {
						default: b(() => [m(y(N.value.length), 1)]),
						_: 1
					}, 8, ["label"])) : d("", !0)]), ot.value ? (g(), f("div", ve, [h(s, {
						variant: "text",
						lines: 4
					})])) : U.value ? (g(), u(c, {
						key: 1,
						icon: "alert",
						title: S,
						description: U.value && U.value !== S ? U.value : void 0
					}, {
						actions: b(() => [h(o, {
							variant: "solid",
							size: "sm",
							"left-icon": "rewind",
							onClick: t[1] ||= (e) => J()
						}, {
							default: b(() => [...t[8] ||= [m("Retry", -1)]]),
							_: 1
						})]),
						_: 1
					}, 8, ["description"])) : N.value.length === 0 ? (g(), u(c, {
						key: 2,
						icon: "play",
						title: "No active sessions"
					})) : (g(), f("ul", ye, [(g(!0), f(l, null, v(N.value, (e) => (g(), f("li", {
						key: e.session_id,
						class: "admin-dash__np-item"
					}, [p("div", be, [
						p("span", xe, y(e.user_name), 1),
						p("span", {
							class: "admin-dash__np-mtitle",
							title: e.media_title
						}, y(e.media_title), 9, Se),
						h(a, { tone: j(e.media_type) }, {
							default: b(() => [m(y(e.media_type), 1)]),
							_: 2
						}, 1032, ["tone"])
					]), p("div", Ce, [p("div", {
						class: "admin-dash__bar",
						role: "progressbar",
						"aria-valuenow": e.progress_percent,
						"aria-valuemin": 0,
						"aria-valuemax": 100
					}, [p("div", {
						class: "admin-dash__bar-fill",
						style: se({ width: `${e.progress_percent}%` })
					}, null, 4)], 8, we), p("span", Te, y(e.progress_percent) + "%", 1)])]))), 128))]))]),
					p("section", Ee, [t[11] ||= p("header", { class: "admin-dash__card-head" }, [p("h2", {
						id: "tu-heading",
						class: "admin-dash__card-title"
					}, "Top users")], -1), R.value ? (g(), f("div", De, [h(s, {
						variant: "text",
						lines: 4
					})])) : W.value ? (g(), u(c, {
						key: 1,
						icon: "alert",
						title: C,
						description: W.value && W.value !== C ? W.value : void 0
					}, {
						actions: b(() => [h(o, {
							variant: "solid",
							size: "sm",
							"left-icon": "rewind",
							onClick: t[2] ||= (e) => Y(M.value)
						}, {
							default: b(() => [...t[9] ||= [m("Retry", -1)]]),
							_: 1
						})]),
						_: 1
					}, 8, ["description"])) : P.value.length === 0 ? (g(), u(c, {
						key: 2,
						icon: "user",
						title: "No user data yet"
					})) : (g(), f("div", Oe, [p("table", ke, [t[10] ||= p("thead", null, [p("tr", null, [
						p("th", {
							scope: "col",
							class: "admin-dash__rank"
						}, "#"),
						p("th", { scope: "col" }, "User"),
						p("th", { scope: "col" }, "Watch time"),
						p("th", { scope: "col" }, "Plays")
					])], -1), p("tbody", null, [(g(!0), f(l, null, v(P.value, (e, t) => (g(), f("tr", { key: e.user_id }, [
						p("td", Ae, y(t + 1), 1),
						p("td", null, y(e.user_name), 1),
						p("td", null, y(tt(e.total_watch_time_seconds)), 1),
						p("td", null, y(e.play_count), 1)
					]))), 128))])])]))]),
					p("section", je, [t[13] ||= p("header", { class: "admin-dash__card-head" }, [p("h2", {
						id: "tm-heading",
						class: "admin-dash__card-title"
					}, "Top media")], -1), z.value ? (g(), f("div", Me, [h(s, {
						variant: "text",
						lines: 4
					})])) : G.value ? (g(), u(c, {
						key: 1,
						icon: "alert",
						title: w,
						description: G.value && G.value !== w ? G.value : void 0
					}, {
						actions: b(() => [h(o, {
							variant: "solid",
							size: "sm",
							"left-icon": "rewind",
							onClick: t[3] ||= (e) => X(M.value)
						}, {
							default: b(() => [...t[12] ||= [m("Retry", -1)]]),
							_: 1
						})]),
						_: 1
					}, 8, ["description"])) : F.value.length === 0 ? (g(), u(c, {
						key: 2,
						icon: "film",
						title: "No media data yet"
					})) : (g(), f("ol", Ne, [(g(!0), f(l, null, v(F.value, (e, t) => (g(), f("li", {
						key: e.media_item_id,
						class: "admin-dash__media-item"
					}, [
						p("span", Pe, y(t + 1), 1),
						e.media_item_id ? (g(), u(n, {
							key: 0,
							to: `/app/media/${e.media_item_id}`,
							class: "admin-dash__media-info admin-dash__media-info--link"
						}, {
							default: b(() => [p("span", {
								class: "admin-dash__media-title",
								title: e.media_title
							}, y(e.media_title), 9, Fe), h(a, { tone: j(e.media_type) }, {
								default: b(() => [m(y(e.media_type), 1)]),
								_: 2
							}, 1032, ["tone"])]),
							_: 2
						}, 1032, ["to"])) : (g(), f("span", Ie, [p("span", {
							class: "admin-dash__media-title",
							title: e.media_title
						}, y(e.media_title), 9, Le), h(a, { tone: j(e.media_type) }, {
							default: b(() => [m(y(e.media_type), 1)]),
							_: 2
						}, 1032, ["tone"])])),
						p("div", Re, [p("span", null, y(e.play_count) + " plays", 1), p("span", null, y(tt(e.total_duration_seconds)), 1)])
					]))), 128))]))]),
					p("section", ze, [t[15] ||= p("header", { class: "admin-dash__card-head" }, [p("h2", {
						id: "st-heading",
						class: "admin-dash__card-title"
					}, "Storage")], -1), st.value ? (g(), f("div", Be, [h(s, {
						variant: "text",
						lines: 3
					})])) : K.value ? (g(), u(c, {
						key: 1,
						icon: "alert",
						title: T,
						description: K.value && K.value !== T ? K.value : void 0
					}, {
						actions: b(() => [h(o, {
							variant: "solid",
							size: "sm",
							"left-icon": "rewind",
							onClick: mt
						}, {
							default: b(() => [...t[14] ||= [m("Retry", -1)]]),
							_: 1
						})]),
						_: 1
					}, 8, ["description"])) : I.value.length === 0 ? (g(), u(c, {
						key: 2,
						icon: "image",
						title: "No storage data"
					})) : (g(), f(l, { key: 3 }, [p("div", Ve, [(g(!0), f(l, null, v(I.value, (e) => (g(), f("div", {
						key: e.media_type,
						class: "admin-dash__storage-card"
					}, [
						h(a, { tone: j(e.media_type) }, {
							default: b(() => [m(y(e.media_type), 1)]),
							_: 2
						}, 1032, ["tone"]),
						p("div", He, y(e.item_count.toLocaleString()) + " items", 1),
						p("div", Ue, y(nt(e.total_bytes)), 1)
					]))), 128))]), ct.value > 0 ? (g(), f("p", We, " Transcode cache: " + y(nt(ct.value)), 1)) : d("", !0)], 64))]),
					p("section", Ge, [t[18] ||= p("header", { class: "admin-dash__card-head" }, [p("h2", {
						id: "act-heading",
						class: "admin-dash__card-title"
					}, "Recent activity")], -1), B.value ? (g(), f("div", Ke, [h(s, {
						variant: "text",
						lines: 5
					})])) : q.value ? (g(), u(c, {
						key: 1,
						icon: "alert",
						title: E,
						description: q.value && q.value !== E ? q.value : void 0
					}, {
						actions: b(() => [h(o, {
							variant: "solid",
							size: "sm",
							"left-icon": "rewind",
							onClick: t[4] ||= (e) => Q(x)
						}, {
							default: b(() => [...t[16] ||= [m("Retry", -1)]]),
							_: 1
						})]),
						_: 1
					}, 8, ["description"])) : L.value.length === 0 ? (g(), u(c, {
						key: 2,
						icon: "list",
						title: "No recent activity"
					})) : (g(), f("div", qe, [p("ul", Je, [(g(!0), f(l, null, v(L.value, (e) => (g(), f("li", {
						key: e.id,
						class: "admin-dash__activity-item"
					}, [
						h(a, { tone: it(e.event_type) }, {
							default: b(() => [m(y(e.event_type), 1)]),
							_: 2
						}, 1032, ["tone"]),
						p("span", Ye, y(e.user_name), 1),
						p("span", {
							class: "admin-dash__activity-title",
							title: e.media_title
						}, y(e.media_title), 9, Xe),
						p("time", {
							class: "admin-dash__activity-time",
							datetime: e.created_at,
							title: e.created_at
						}, y(rt(e.created_at)), 9, Ze)
					]))), 128))]), H.value ? (g(), u(o, {
						key: 0,
						variant: "outline",
						size: "sm",
						loading: V.value,
						onClick: _t
					}, {
						default: b(() => [...t[17] ||= [m(" Load more ", -1)]]),
						_: 1
					}, 8, ["loading"])) : d("", !0)]))])
				])
			]);
		};
	}
}), [["__scopeId", "data-v-b0b32588"]]);
export { D as default };

//# sourceMappingURL=DashboardPage-Dk8XR6ND.js.map