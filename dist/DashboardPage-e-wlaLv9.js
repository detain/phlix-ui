import { Fragment as e, computed as t, createBlock as n, createCommentVNode as r, createElementBlock as i, createElementVNode as a, createTextVNode as o, createVNode as s, defineComponent as c, inject as l, normalizeStyle as ee, onBeforeUnmount as te, onMounted as ne, openBlock as u, ref as d, renderList as f, resolveComponent as re, toDisplayString as p, unref as m, watch as ie, withCtx as h } from "vue";
import { t as ae } from "./client-C42mtboM.js";
import { t as oe } from "./dashboard-CxTV7D09.js";
import { t as se } from "./useToastStore-C-q9iRWV.js";
import { c as ce } from "./messages-CKz8WYxI.js";
import { r as g } from "./wireErrors-Cr0wKtAT.js";
import { t as _ } from "./useSequencedFetch-CL2OpUsD.js";
import { t as v } from "./Badge-CU4oiu5A.js";
import { t as le } from "./PageHint-BNJy7G0I.js";
import { t as ue } from "./helpLinks-CN9XVFOD.js";
import { t as y } from "./Button-CvISsL1K.js";
import { t as de } from "./Select-D-dsGxNW.js";
import { t as b } from "./Skeleton-BYvmo4Wh.js";
import { t as x } from "./EmptyState-C0b6xKuh.js";
import { t as et } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
// src/pages/admin/DashboardPage.vue?vue&type=script&setup=true&lang.ts
var tt = {
	class: "admin-dash",
	"aria-labelledby": "dash-heading"
}, nt = { class: "admin-dash__head" }, rt = { class: "admin-dash__grid" }, it = {
	class: "admin-dash__card",
	"aria-labelledby": "np-heading"
}, at = { class: "admin-dash__card-head" }, ot = {
	key: 0,
	class: "admin-dash__skel"
}, st = {
	key: 3,
	class: "admin-dash__np-list",
	role: "list"
}, ct = { class: "admin-dash__np-info" }, lt = { class: "admin-dash__np-user" }, ut = ["title"], dt = { class: "admin-dash__np-progress" }, en = ["aria-valuenow"], tn = { class: "admin-dash__np-pct" }, nn = {
	class: "admin-dash__card",
	"aria-labelledby": "tu-heading"
}, rn = {
	key: 0,
	class: "admin-dash__skel"
}, an = {
	key: 3,
	class: "admin__table-wrap"
}, on = {
	class: "admin-dash__table",
	"aria-label": "Top users leaderboard"
}, sn = { class: "admin-dash__rank" }, cn = {
	class: "admin-dash__card",
	"aria-labelledby": "tm-heading"
}, ln = {
	key: 0,
	class: "admin-dash__skel"
}, un = {
	key: 3,
	class: "admin-dash__media-list",
	role: "list"
}, dn = { class: "admin-dash__media-rank" }, er = ["title"], tr = {
	key: 1,
	class: "admin-dash__media-info"
}, nr = ["title"], rr = { class: "admin-dash__media-stats" }, ir = {
	class: "admin-dash__card admin-dash__card--full",
	"aria-labelledby": "st-heading"
}, ar = {
	key: 0,
	class: "admin-dash__skel"
}, or = { class: "admin-dash__storage-grid" }, sr = { class: "admin-dash__storage-count" }, cr = { class: "admin-dash__storage-size" }, lr = {
	key: 0,
	class: "admin-dash__storage-note"
}, ur = {
	class: "admin-dash__card admin-dash__card--full",
	"aria-labelledby": "act-heading"
}, dr = {
	key: 0,
	class: "admin-dash__skel"
}, ei = {
	key: 3,
	class: "admin-dash__activity"
}, ti = {
	class: "admin-dash__activity-list",
	role: "list"
}, ni = { class: "admin-dash__activity-user" }, ri = ["title"], ii = ["datetime", "title"], S = 20, ai = 3e4, C = "Couldn’t load now playing", w = "Couldn’t load top users", T = "Couldn’t load top media", E = "Couldn’t load storage", D = "Couldn’t load activity", oi = 2, O = /*#__PURE__*/ et(/* @__PURE__ */ c({
	__name: "DashboardPage",
	props: { client: {} },
	setup(c) {
		let et = c, O = l("apiBase", ""), k = l("phlixConfig", null), si = t(() => typeof O == "string" ? O : O?.value ?? ""), A = new oe(et.client ?? new ae({ baseUrl: si.value })), j = se();
		function ci(e) {
			if (e === 0) return "—";
			let t = Math.floor(e / 3600), n = Math.floor(e % 3600 / 60);
			return t > 0 ? `${t}h ${n}m` : `${n}m`;
		}
		function li(e) {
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
		function ui(e) {
			let t = new Date(e).getTime();
			if (!Number.isFinite(t)) return "";
			let n = Math.floor((Date.now() - t) / 1e3);
			if (n < 60) return `${n}s ago`;
			let r = Math.floor(n / 60);
			if (r < 60) return `${r}m ago`;
			let i = Math.floor(r / 60);
			return i < 24 ? `${i}h ago` : `${Math.floor(i / 24)}d ago`;
		}
		function M(e) {
			switch ((e ?? "").toLowerCase()) {
				case "movie": return "accent";
				case "series": return "success";
				case "photo": return "warning";
				case "audiobook": return "info";
				default: return "neutral";
			}
		}
		function di(e) {
			switch ((e ?? "").toLowerCase()) {
				case "playback": return "accent";
				case "library": return "success";
				default: return "neutral";
			}
		}
		let ea = [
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
		], N = d(30), P = d([]), F = d([]), I = d([]), L = d([]), R = d([]), ta = d(!0), na = d(!0), z = d(!0), ra = d(!0), B = d(!0), V = d(!1), H = d(!0), U = d(null), W = d(null), G = d(null), K = d(null), q = d(null), ia = t(() => L.value.reduce((e, t) => e + t.transcode_cache_bytes, 0)), aa = _(), oa = _(), sa = _(), ca = _(), la = _();
		async function J(e = !1) {
			e || (U.value = null), await aa.run(() => A.getNowPlaying(), {
				apply: (e) => {
					P.value = e, U.value = null, no = 0;
				},
				fail: (t) => {
					e ? (no += 1) >= oi && (U.value = g(t, C, k?.locale)) : (U.value = g(t, C, k?.locale), j.error(U.value));
				},
				settle: () => {
					ta.value = !1;
				}
			});
		}
		async function Y(e) {
			na.value = !0, W.value = null, await oa.run(() => A.getTopUsers(10, e), {
				apply: (e) => {
					F.value = e;
				},
				fail: (e) => {
					W.value = g(e, w, k?.locale), j.error(W.value);
				},
				settle: () => {
					na.value = !1;
				}
			});
		}
		async function X(e) {
			z.value = !0, G.value = null, await sa.run(() => A.getTopMedia(10, e), {
				apply: (e) => {
					I.value = e;
				},
				fail: (e) => {
					G.value = g(e, T, k?.locale), j.error(G.value);
				},
				settle: () => {
					z.value = !1;
				}
			});
		}
		async function ua() {
			K.value = null, await ca.run(() => A.getStorage(), {
				apply: (e) => {
					L.value = e;
				},
				fail: (e) => {
					K.value = g(e, E, k?.locale), j.error(K.value);
				},
				settle: () => {
					ra.value = !1;
				}
			});
		}
		let da = 0, Z = /* @__PURE__ */ new Set();
		function eo(e, t, n) {
			return n === 0 || t < e || e >= 100;
		}
		async function Q(e, t = !1) {
			let n = Math.min(Math.max(1, e), 100);
			t ? V.value = !0 : (B.value = !0, q.value = null), await la.run(() => A.getActivity(n), {
				apply: (e) => {
					if (t) {
						let t = e.filter((e) => !Z.has(e.id));
						for (let e of t) Z.add(e.id);
						R.value = [...R.value, ...t], H.value = !eo(n, e.length, t.length);
					} else {
						R.value = e, Z.clear();
						for (let t of e) Z.add(t.id);
						H.value = !eo(n, e.length, e.length);
					}
					da = n;
				},
				fail: (e) => {
					let n = g(e, D, k?.locale);
					t || (q.value = n), j.error(n);
				},
				settle: () => {
					B.value = !1, V.value = !1;
				}
			});
		}
		function to() {
			Q(Math.min(da + S, 100), !0);
		}
		let $ = null, no = 0;
		function ro() {
			$ !== null && (clearInterval($), $ = null);
		}
		function io() {
			$ === null && ($ = setInterval(() => void J(!0), ai));
		}
		function ao() {
			document.hidden ? ro() : io();
		}
		return ie(N, (e) => {
			Y(e), X(e);
		}), ne(() => {
			J(), ua(), Q(S), Y(N.value), X(N.value), io(), document.addEventListener("visibilitychange", ao);
		}), te(() => {
			ro(), document.removeEventListener("visibilitychange", ao);
		}), (t, c) => {
			let l = re("RouterLink");
			return u(), i("section", tt, [
				a("header", nt, [c[5] ||= a("h1", {
					id: "dash-heading",
					class: "admin-dash__title"
				}, "Dashboard", -1), s(de, {
					"model-value": N.value,
					options: ea,
					label: "Date range",
					class: "admin-dash__range",
					"onUpdate:modelValue": c[0] ||= (e) => N.value = Number(e)
				}, null, 8, ["model-value"])]),
				s(le, {
					links: m(ue).dashboard.links,
					details: m(ue).dashboard.details
				}, {
					default: h(() => [...c[6] ||= [
						o(" A live overview of your server. The cards show ", -1),
						a("strong", null, "who’s watching right now", -1),
						o(", your ", -1),
						a("strong", null, "top users", -1),
						o(" and ", -1),
						a("strong", null, "most-watched titles", -1),
						o(", current ", -1),
						a("strong", null, "storage use", -1),
						o(", and a feed of ", -1),
						a("strong", null, "recent activity", -1),
						o(". Use the ", -1),
						a("strong", null, "Date range", -1),
						o(" menu to switch the top-users and top-media stats between the last 7, 30, or 90 days. ", -1)
					]]),
					_: 1
				}, 8, ["links", "details"]),
				a("div", rt, [
					a("section", it, [a("header", at, [c[7] ||= a("h2", {
						id: "np-heading",
						class: "admin-dash__card-title"
					}, "Now playing", -1), P.value.length > 0 ? (u(), n(v, {
						key: 0,
						tone: "accent",
						label: m(ce)(P.value.length, "active session", "active sessions")
					}, {
						default: h(() => [o(p(P.value.length), 1)]),
						_: 1
					}, 8, ["label"])) : r("", !0)]), ta.value ? (u(), i("div", ot, [s(b, {
						variant: "text",
						lines: 4
					})])) : U.value ? (u(), n(x, {
						key: 1,
						icon: "alert",
						title: C,
						description: U.value && U.value !== C ? U.value : void 0,
						role: "alert"
					}, {
						actions: h(() => [s(y, {
							variant: "solid",
							size: "sm",
							"left-icon": "rewind",
							onClick: c[1] ||= (e) => J()
						}, {
							default: h(() => [...c[8] ||= [o("Retry", -1)]]),
							_: 1
						})]),
						_: 1
					}, 8, ["description"])) : P.value.length === 0 ? (u(), n(x, {
						key: 2,
						icon: "play",
						title: "No active sessions"
					})) : (u(), i("ul", st, [(u(!0), i(e, null, f(P.value, (e) => (u(), i("li", {
						key: e.session_id,
						class: "admin-dash__np-item"
					}, [a("div", ct, [
						a("span", lt, p(e.user_name), 1),
						a("span", {
							class: "admin-dash__np-mtitle",
							title: e.media_title
						}, p(e.media_title), 9, ut),
						s(v, { tone: M(e.media_type) }, {
							default: h(() => [o(p(e.media_type), 1)]),
							_: 2
						}, 1032, ["tone"])
					]), a("div", dt, [a("div", {
						class: "admin-dash__bar",
						role: "progressbar",
						"aria-valuenow": e.progress_percent,
						"aria-valuemin": 0,
						"aria-valuemax": 100
					}, [a("div", {
						class: "admin-dash__bar-fill",
						style: ee({ width: `${e.progress_percent}%` })
					}, null, 4)], 8, en), a("span", tn, p(e.progress_percent) + "%", 1)])]))), 128))]))]),
					a("section", nn, [c[11] ||= a("header", { class: "admin-dash__card-head" }, [a("h2", {
						id: "tu-heading",
						class: "admin-dash__card-title"
					}, "Top users")], -1), na.value ? (u(), i("div", rn, [s(b, {
						variant: "text",
						lines: 4
					})])) : W.value ? (u(), n(x, {
						key: 1,
						icon: "alert",
						title: w,
						description: W.value && W.value !== w ? W.value : void 0,
						role: "alert"
					}, {
						actions: h(() => [s(y, {
							variant: "solid",
							size: "sm",
							"left-icon": "rewind",
							onClick: c[2] ||= (e) => Y(N.value)
						}, {
							default: h(() => [...c[9] ||= [o("Retry", -1)]]),
							_: 1
						})]),
						_: 1
					}, 8, ["description"])) : F.value.length === 0 ? (u(), n(x, {
						key: 2,
						icon: "user",
						title: "No user data yet"
					})) : (u(), i("div", an, [a("table", on, [c[10] ||= a("thead", null, [a("tr", null, [
						a("th", {
							scope: "col",
							class: "admin-dash__rank"
						}, "#"),
						a("th", { scope: "col" }, "User"),
						a("th", { scope: "col" }, "Watch time"),
						a("th", { scope: "col" }, "Plays")
					])], -1), a("tbody", null, [(u(!0), i(e, null, f(F.value, (e, t) => (u(), i("tr", { key: e.user_id }, [
						a("td", sn, p(t + 1), 1),
						a("td", null, p(e.user_name), 1),
						a("td", null, p(ci(e.total_watch_time_seconds)), 1),
						a("td", null, p(e.play_count), 1)
					]))), 128))])])]))]),
					a("section", cn, [c[13] ||= a("header", { class: "admin-dash__card-head" }, [a("h2", {
						id: "tm-heading",
						class: "admin-dash__card-title"
					}, "Top media")], -1), z.value ? (u(), i("div", ln, [s(b, {
						variant: "text",
						lines: 4
					})])) : G.value ? (u(), n(x, {
						key: 1,
						icon: "alert",
						title: T,
						description: G.value && G.value !== T ? G.value : void 0,
						role: "alert"
					}, {
						actions: h(() => [s(y, {
							variant: "solid",
							size: "sm",
							"left-icon": "rewind",
							onClick: c[3] ||= (e) => X(N.value)
						}, {
							default: h(() => [...c[12] ||= [o("Retry", -1)]]),
							_: 1
						})]),
						_: 1
					}, 8, ["description"])) : I.value.length === 0 ? (u(), n(x, {
						key: 2,
						icon: "film",
						title: "No media data yet"
					})) : (u(), i("ol", un, [(u(!0), i(e, null, f(I.value, (e, t) => (u(), i("li", {
						key: e.media_item_id,
						class: "admin-dash__media-item"
					}, [
						a("span", dn, p(t + 1), 1),
						e.media_item_id ? (u(), n(l, {
							key: 0,
							to: `/app/media/${e.media_item_id}`,
							class: "admin-dash__media-info admin-dash__media-info--link"
						}, {
							default: h(() => [a("span", {
								class: "admin-dash__media-title",
								title: e.media_title
							}, p(e.media_title), 9, er), s(v, { tone: M(e.media_type) }, {
								default: h(() => [o(p(e.media_type), 1)]),
								_: 2
							}, 1032, ["tone"])]),
							_: 2
						}, 1032, ["to"])) : (u(), i("span", tr, [a("span", {
							class: "admin-dash__media-title",
							title: e.media_title
						}, p(e.media_title), 9, nr), s(v, { tone: M(e.media_type) }, {
							default: h(() => [o(p(e.media_type), 1)]),
							_: 2
						}, 1032, ["tone"])])),
						a("div", rr, [a("span", null, p(e.play_count) + " plays", 1), a("span", null, p(ci(e.total_duration_seconds)), 1)])
					]))), 128))]))]),
					a("section", ir, [c[15] ||= a("header", { class: "admin-dash__card-head" }, [a("h2", {
						id: "st-heading",
						class: "admin-dash__card-title"
					}, "Storage")], -1), ra.value ? (u(), i("div", ar, [s(b, {
						variant: "text",
						lines: 3
					})])) : K.value ? (u(), n(x, {
						key: 1,
						icon: "alert",
						title: E,
						description: K.value && K.value !== E ? K.value : void 0,
						role: "alert"
					}, {
						actions: h(() => [s(y, {
							variant: "solid",
							size: "sm",
							"left-icon": "rewind",
							onClick: ua
						}, {
							default: h(() => [...c[14] ||= [o("Retry", -1)]]),
							_: 1
						})]),
						_: 1
					}, 8, ["description"])) : L.value.length === 0 ? (u(), n(x, {
						key: 2,
						icon: "image",
						title: "No storage data"
					})) : (u(), i(e, { key: 3 }, [a("div", or, [(u(!0), i(e, null, f(L.value, (e) => (u(), i("div", {
						key: e.media_type,
						class: "admin-dash__storage-card"
					}, [
						s(v, { tone: M(e.media_type) }, {
							default: h(() => [o(p(e.media_type), 1)]),
							_: 2
						}, 1032, ["tone"]),
						a("div", sr, p(m(ce)(e.item_count, "item", "items", { formatNumber: !0 })), 1),
						a("div", cr, p(li(e.total_bytes)), 1)
					]))), 128))]), ia.value > 0 ? (u(), i("p", lr, " Transcode cache: " + p(li(ia.value)), 1)) : r("", !0)], 64))]),
					a("section", ur, [c[18] ||= a("header", { class: "admin-dash__card-head" }, [a("h2", {
						id: "act-heading",
						class: "admin-dash__card-title"
					}, "Recent activity")], -1), B.value ? (u(), i("div", dr, [s(b, {
						variant: "text",
						lines: 5
					})])) : q.value ? (u(), n(x, {
						key: 1,
						icon: "alert",
						title: D,
						description: q.value && q.value !== D ? q.value : void 0,
						role: "alert"
					}, {
						actions: h(() => [s(y, {
							variant: "solid",
							size: "sm",
							"left-icon": "rewind",
							onClick: c[4] ||= (e) => Q(S)
						}, {
							default: h(() => [...c[16] ||= [o("Retry", -1)]]),
							_: 1
						})]),
						_: 1
					}, 8, ["description"])) : R.value.length === 0 ? (u(), n(x, {
						key: 2,
						icon: "list",
						title: "No recent activity"
					})) : (u(), i("div", ei, [a("ul", ti, [(u(!0), i(e, null, f(R.value, (e) => (u(), i("li", {
						key: e.id,
						class: "admin-dash__activity-item"
					}, [
						s(v, { tone: di(e.event_type) }, {
							default: h(() => [o(p(e.event_type), 1)]),
							_: 2
						}, 1032, ["tone"]),
						a("span", ni, p(e.user_name), 1),
						a("span", {
							class: "admin-dash__activity-title",
							title: e.media_title
						}, p(e.media_title), 9, ri),
						a("time", {
							class: "admin-dash__activity-time",
							datetime: e.created_at,
							title: e.created_at
						}, p(ui(e.created_at)), 9, ii)
					]))), 128))]), H.value ? (u(), n(y, {
						key: 0,
						variant: "outline",
						size: "sm",
						loading: V.value,
						onClick: to
					}, {
						default: h(() => [...c[17] ||= [o(" Load more ", -1)]]),
						_: 1
					}, 8, ["loading"])) : r("", !0)]))])
				])
			]);
		};
	}
}), [["__scopeId", "data-v-58262d8f"]]);
export { O as default };

//# sourceMappingURL=DashboardPage-e-wlaLv9.js.map