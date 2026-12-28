import { Fragment as e, computed as t, createBlock as n, createCommentVNode as r, createElementBlock as i, createElementVNode as a, createTextVNode as o, createVNode as s, defineComponent as c, inject as ee, normalizeClass as te, onMounted as ne, openBlock as l, reactive as re, ref as u, renderList as d, toDisplayString as f, unref as ie, vModelText as p, watch as ae, withCtx as m, withDirectives as h, withKeys as oe, withModifiers as se } from "vue";
import { t as ce } from "./client-CV-XqyPN.js";
import { t as le } from "./liveTv-BGZiyi8N.js";
import { t as ue } from "./useToastStore-C-q9iRWV.js";
import { r as g } from "./wireErrors-p8CT2hFJ.js";
import { t as de } from "./useSequencedFetch-CL2OpUsD.js";
import { t as _ } from "./Badge-ClodXBNC.js";
import { t as et } from "./PageHint-DAUeKcAH.js";
import { t as tt } from "./helpLinks-CN9XVFOD.js";
import { t as v } from "./Button-DSWy2jtg.js";
import { t as y } from "./Modal-CcnmdBFr.js";
import { t as nt } from "./Select-BwBV9JMx.js";
import { t as rt } from "./Switch-DyRdCex0.js";
import { t as it } from "./Skeleton-YbXvfX01.js";
import { t as b } from "./EmptyState-5tkeNtyu.js";
import { c as x, d as S, f as at } from "./messages-CNOgo03i.js";
import { n as ot } from "./listbox-DGqPjnqk.js";
// src/pages/admin/LiveTvPage.vue?vue&type=script&setup=true&lang.ts
var st = {
	class: "admin-livetv",
	"aria-labelledby": "livetv-heading"
}, ct = {
	class: "admin-livetv__section",
	"aria-labelledby": "livetv-tuners-heading"
}, lt = ["aria-expanded"], ut = { class: "admin-livetv__section-title-row" }, dt = { class: "admin-livetv__section-summary" }, en = {
	key: 0,
	id: "livetv-tuners-body",
	class: "admin-livetv__section-body"
}, tn = { class: "admin-livetv__toolbar" }, nn = {
	key: 0,
	class: "admin-livetv__skel"
}, rn = {
	key: 3,
	class: "admin-livetv__card-grid"
}, an = { class: "admin-livetv__card-head" }, on = { class: "admin-livetv__card-title-row" }, sn = { class: "admin-livetv__card-name" }, cn = { class: "admin-livetv__dl" }, ln = { class: "admin-livetv__card-actions" }, un = {
	class: "admin-livetv__section",
	"aria-labelledby": "livetv-guide-heading"
}, dn = ["aria-expanded"], er = { class: "admin-livetv__section-title-row" }, tr = { class: "admin-livetv__section-summary" }, nr = {
	key: 0,
	id: "livetv-guide-body",
	class: "admin-livetv__section-body"
}, rr = { class: "admin-livetv__toolbar" }, ir = {
	class: "admin-livetv__segmented",
	role: "group",
	"aria-label": "Guide date"
}, ar = ["aria-pressed", "onClick"], or = {
	key: 0,
	class: "admin-livetv__skel"
}, sr = {
	key: 3,
	class: "admin-livetv__guide-grid"
}, cr = [
	"aria-pressed",
	"aria-label",
	"onClick",
	"onKeydown"
], lr = { class: "admin-livetv__program-time" }, ur = { class: "admin-livetv__program-title" }, dr = {
	key: 0,
	class: "admin-livetv__program-desc"
}, ei = {
	key: 1,
	class: "admin-livetv__program-expanded"
}, ti = {
	key: 0,
	class: "admin-livetv__program-full-desc"
}, ni = { class: "admin-livetv__program-meta" }, ri = {
	class: "admin-livetv__section",
	"aria-labelledby": "livetv-recordings-heading"
}, ii = ["aria-expanded"], ai = { class: "admin-livetv__section-title-row" }, oi = { class: "admin-livetv__section-summary" }, si = {
	key: 0,
	id: "livetv-recordings-body",
	class: "admin-livetv__section-body"
}, ci = { class: "admin-livetv__toolbar" }, li = [
	"id",
	"aria-selected",
	"aria-controls",
	"tabindex",
	"onClick"
], ui = ["id", "aria-labelledby"], di = {
	key: 0,
	class: "admin-livetv__skel"
}, ea = {
	key: 3,
	class: "admin-livetv__rec-list"
}, ta = { class: "admin-livetv__card-head" }, na = { class: "admin-livetv__card-name" }, ra = { class: "admin-livetv__rec-meta" }, ia = { key: 0 }, aa = { class: "admin-livetv__card-actions" }, oa = {
	class: "admin-livetv__section",
	"aria-labelledby": "livetv-rules-heading"
}, sa = ["aria-expanded"], ca = { class: "admin-livetv__section-title-row" }, la = { class: "admin-livetv__section-summary" }, ua = {
	key: 0,
	id: "livetv-rules-body",
	class: "admin-livetv__section-body"
}, da = { class: "admin-livetv__toolbar" }, eo = {
	key: 0,
	class: "admin-livetv__skel"
}, to = {
	key: 3,
	class: "admin-livetv__rule-list"
}, no = { class: "admin-livetv__rule-info" }, ro = { class: "admin-livetv__rule-title" }, io = { class: "admin-livetv__rule-meta" }, ao = { class: "admin-livetv__field" }, oo = { class: "admin-livetv__field" }, so = {
	key: 0,
	class: "admin-livetv__field-error",
	role: "alert"
}, co = { class: "admin-livetv__field-row" }, lo = { class: "admin-livetv__field" }, uo = { class: "admin-livetv__field" }, es = { class: "admin-livetv__field-row" }, ts = { class: "admin-livetv__field" }, ns = { class: "admin-livetv__field" }, rs = { class: "admin-livetv__field" }, is = { class: "admin-livetv__field" }, as = {
	key: 0,
	class: "admin-livetv__field-error",
	role: "alert"
}, os = { class: "admin-livetv__field" }, ss = ["value"], cs = { class: "admin-livetv__field" }, ls = "Couldn’t load tuners", us = "Couldn’t load guide", ds = "Couldn’t load recordings", ec = "Couldn’t load series rules", tc = /*#__PURE__*/ at(/* @__PURE__ */ c({
	__name: "LiveTvPage",
	props: { client: {} },
	setup(c) {
		let at = c, tc = ee("apiBase", ""), C = ee("phlixConfig", null), nc = t(() => typeof tc == "string" ? tc : tc?.value ?? ""), w = new le(at.client ?? new ce({ baseUrl: nc.value })), T = ue();
		function rc(e, t) {
			let n = Math.round((t - e) / 60);
			if (n < 60) return `${n}m`;
			let r = Math.floor(n / 60), i = n % 60;
			return i > 0 ? `${r}h ${i}m` : `${r}h`;
		}
		function E(e) {
			return (/* @__PURE__ */ new Date(e * 1e3)).toLocaleTimeString([], {
				hour: "2-digit",
				minute: "2-digit"
			});
		}
		let D = re({
			tuners: !0,
			guide: !1,
			recordings: !1,
			seriesRules: !1
		});
		function O(e) {
			D[e] = !D[e];
		}
		let k = u([]), A = u(null);
		async function j() {
			A.value = null;
			try {
				k.value = await w.listChannels();
			} catch (e) {
				A.value = g(e, "Couldn’t load channels.", C?.locale), T.error(A.value);
			}
		}
		let ic = t(() => k.value.map((e) => ({
			value: e.id,
			label: `${e.name} (${e.number})`
		}))), M = u([]), ac = u(!1), oc = u(!1), sc = u(!1), cc = re({}), N = u(null);
		async function lc() {
			ac.value = !0, N.value = null;
			try {
				M.value = await w.listTuners(), oc.value = !0;
			} catch (e) {
				N.value = g(e, ls, C?.locale), T.error(N.value);
			} finally {
				ac.value = !1;
			}
		}
		async function uc() {
			if (!sc.value) {
				sc.value = !0;
				try {
					let e = await w.scanTuners();
					M.value = e, oc.value = !0, T.success(`Scan complete. Found ${x(e.length, "tuner", "tuners")}.`);
				} catch (e) {
					T.error(g(e, "Tuner scan failed.", C?.locale));
				} finally {
					sc.value = !1;
				}
			}
		}
		async function dc(e) {
			if (!cc[e.tuner_id]) {
				cc[e.tuner_id] = !0;
				try {
					let t = await w.updateTuner(e.tuner_id, { enabled: !e.enabled });
					M.value = M.value.map((n) => n.tuner_id === e.tuner_id ? {
						...n,
						...t
					} : n);
				} catch (e) {
					T.error(g(e, "Couldn’t update tuner.", C?.locale));
				} finally {
					cc[e.tuner_id] = !1;
				}
			}
		}
		let P = u(null);
		async function el() {
			let e = P.value;
			if (e) try {
				await w.deleteTuner(e.tuner_id), M.value = M.value.filter((t) => t.tuner_id !== e.tuner_id), T.success("Tuner removed."), P.value = null;
			} catch (e) {
				T.error(g(e, "Couldn’t delete tuner.", C?.locale)), P.value = null;
			}
		}
		let tl = t(() => ac.value ? "Loading…" : M.value.length === 0 ? "No tuners found" : `${x(M.value.length, "tuner", "tuners")} configured`), F = u([]), nl = u(!1), rl = u(!1), I = u(0), L = u(null), il = u(!1), al = [
			"Today",
			"+1 Day",
			"+2 Days"
		], R = u(null), ol = de();
		async function sl(e) {
			nl.value = !0, R.value = null;
			let t = Math.floor(Date.now() / 1e3) + e * 86400, n = t + 86400;
			await ol.run(() => w.listGuide({
				from: t,
				to: n
			}), {
				apply: (e) => {
					F.value = e, rl.value = !0;
				},
				fail: (e) => {
					R.value = g(e, us, C?.locale), T.error(R.value);
				},
				settle: () => {
					nl.value = !1;
				}
			});
		}
		function cl(e) {
			L.value = L.value === e.id ? null : e.id;
		}
		async function ll() {
			if (!il.value) {
				il.value = !0;
				try {
					let e = await w.refreshGuide();
					T.success(`Guide refreshed. ${x(e, "program", "programs")} imported.`), await sl(I.value);
				} catch (e) {
					T.error(g(e, "Guide refresh failed.", C?.locale));
				} finally {
					il.value = !1;
				}
			}
		}
		let ul = t(() => nl.value ? "Loading…" : F.value.length === 0 ? "No programs" : x(F.value.length, "program", "programs")), z = u([]), dl = u(!1), eu = u(!1), B = u("all"), tu = [
			{
				value: "all",
				label: "All Recordings"
			},
			{
				value: "upcoming",
				label: "Upcoming"
			},
			{
				value: "by-series",
				label: "By Series"
			}
		], nu = u(null);
		function ru(e) {
			let t = tu.map((e) => ({
				value: e.value,
				label: e.label
			})), n = tu.findIndex((e) => e.value === B.value), r;
			switch (e.key) {
				case "ArrowRight":
				case "ArrowDown":
					r = ot(t, n, 1);
					break;
				case "ArrowLeft":
				case "ArrowUp":
					r = ot(t, n, -1);
					break;
				case "Home":
					r = ot(t, -1, 1);
					break;
				case "End":
					r = ot(t, 0, -1);
					break;
				default: return;
			}
			r >= 0 && (e.preventDefault(), B.value = tu[r].value, function(e) {
				nu.value?.querySelectorAll("[role=\"tab\"]")[e]?.focus();
			}(r));
		}
		let V = u(null);
		async function iu() {
			dl.value = !0, V.value = null;
			try {
				z.value = await w.listRecordings(), eu.value = !0;
			} catch (e) {
				V.value = g(e, ds, C?.locale), T.error(V.value);
			} finally {
				dl.value = !1;
			}
		}
		let H = u(null);
		async function au() {
			let e = H.value;
			if (e) try {
				await w.deleteRecording(e.id), z.value = z.value.filter((t) => t.id !== e.id), T.success("Recording deleted."), H.value = null;
			} catch (e) {
				T.error(g(e, "Couldn’t delete recording.", C?.locale)), H.value = null;
			}
		}
		let ou = t(() => dl.value ? "Loading…" : x(z.value.length, "recording", "recordings")), su = t(() => B.value === "upcoming" ? "No upcoming recordings." : B.value === "by-series" ? "No series recordings." : "No recordings yet."), cu = u(!1), U = u(""), W = u(""), G = u(""), K = u(""), q = u(""), J = u(""), lu = u(!1);
		async function uu() {
			await j(), U.value = k.value[0]?.id ?? "", W.value = "", G.value = "", K.value = "", q.value = "", J.value = "", cu.value = !0;
		}
		function du() {
			cu.value = !1;
		}
		async function ed() {
			if (!U.value) {
				T.error("Channel is required.");
				return;
			}
			if (!W.value.trim()) {
				T.error("Title is required.");
				return;
			}
			if (!G.value || !K.value || !q.value || !J.value) {
				T.error("Start and end date/time are required.");
				return;
			}
			let e = Math.floor((/* @__PURE__ */ new Date(`${G.value}T${K.value}`)).getTime() / 1e3), t = Math.floor((/* @__PURE__ */ new Date(`${q.value}T${J.value}`)).getTime() / 1e3);
			if (t <= e) T.error("End must be after start.");
			else {
				lu.value = !0;
				try {
					let n = await w.createRecording({
						channel_id: U.value,
						start_time: e,
						end_time: t,
						title: W.value.trim()
					});
					z.value = [...z.value, n], T.success("Recording scheduled."), du();
				} catch (e) {
					T.error(g(e, "Couldn’t schedule recording.", C?.locale));
				} finally {
					lu.value = !1;
				}
			}
		}
		let Y = u([]), td = u(!1), nd = u(!1), X = u(null);
		async function rd() {
			td.value = !0, X.value = null;
			try {
				Y.value = await w.listSeriesRules(), nd.value = !0;
			} catch (e) {
				X.value = g(e, ec, C?.locale), T.error(X.value);
			} finally {
				td.value = !1;
			}
		}
		let Z = u(null);
		async function id() {
			let e = Z.value;
			if (e) try {
				await w.deleteSeriesRule(e.id), Y.value = Y.value.filter((t) => t.id !== e.id), T.success("Series rule deleted."), Z.value = null;
			} catch (e) {
				T.error(g(e, "Couldn’t delete rule.", C?.locale)), Z.value = null;
			}
		}
		let ad = t(() => td.value ? "Loading…" : x(Y.value.length, "rule", "rules")), od = u(!1), Q = u(""), $ = u(""), sd = u("space"), cd = u(3), ld = u(!1), ud = [{
			value: "space",
			label: "Until space needed"
		}, {
			value: "forever",
			label: "Forever"
		}];
		async function dd() {
			await j(), Q.value = "", $.value = k.value[0]?.id ?? "", sd.value = "space", cd.value = 3, od.value = !0;
		}
		function ef() {
			od.value = !1;
		}
		async function tf() {
			if (!Q.value.trim()) T.error("Title pattern is required.");
			else if (!$.value) T.error("Channel is required.");
			else {
				ld.value = !0;
				try {
					let e = await w.createSeriesRule({
						series_id: crypto.randomUUID(),
						channel_id: $.value,
						title: Q.value.trim(),
						priority: cd.value,
						keep_until: sd.value
					});
					Y.value = [...Y.value, e], T.success("Series rule created."), ef();
				} catch (e) {
					T.error(g(e, "Couldn’t create rule.", C?.locale));
				} finally {
					ld.value = !1;
				}
			}
		}
		return ae(() => D.tuners, (e) => {
			e && !oc.value && lc();
		}, { immediate: !0 }), ae(() => D.guide, (e) => {
			e && !rl.value && sl(I.value);
		}), ae(() => D.recordings, (e) => {
			e && !eu.value && iu();
		}), ae(() => D.seriesRules, (e) => {
			e && !nd.value && (rd(), j());
		}), ne(() => {}), (t, c) => (l(), i("section", st, [
			c[73] ||= a("header", { class: "admin-livetv__head" }, [a("h1", {
				id: "livetv-heading",
				class: "admin-livetv__title"
			}, "Live TV / DVR")], -1),
			s(et, {
				links: ie(tt).livetv.links,
				details: ie(tt).livetv.details
			}, {
				default: m(() => [...c[23] ||= [
					o(" Set up over-the-air or IPTV channels and record them. In ", -1),
					a("strong", null, "Tuners", -1),
					o(", ", -1),
					a("strong", null, "Scan for tuners", -1),
					o(" finds devices on your network, which you can then enable or remove. The ", -1),
					a("strong", null, "Guide", -1),
					o(" shows what’s on — pick a day and ", -1),
					a("strong", null, "Refresh guide", -1),
					o(" to update listings. ", -1),
					a("strong", null, "Recordings", -1),
					o(" lists what’s scheduled or captured (", -1),
					a("strong", null, "Schedule recording", -1),
					o(" adds one manually), and ", -1),
					a("strong", null, "Series rules", -1),
					o(" stores a per-show rule — see below before relying on it. ", -1)
				]]),
				_: 1
			}, 8, ["links", "details"]),
			a("section", ct, [a("button", {
				type: "button",
				class: "admin-livetv__section-header",
				"aria-expanded": D.tuners,
				"aria-controls": "livetv-tuners-body",
				onClick: c[0] ||= (e) => O("tuners")
			}, [a("span", ut, [
				s(S, {
					name: "tv",
					class: "admin-livetv__section-icon"
				}),
				c[24] ||= a("h2", {
					id: "livetv-tuners-heading",
					class: "admin-livetv__section-title"
				}, "Tuners", -1),
				s(S, {
					name: D.tuners ? "chevron-up" : "chevron-down",
					class: "admin-livetv__chevron"
				}, null, 8, ["name"])
			]), a("span", dt, f(tl.value), 1)], 8, lt), D.tuners ? (l(), i("div", en, [a("div", tn, [s(v, {
				variant: "solid",
				size: "sm",
				"left-icon": "monitor",
				loading: sc.value,
				onClick: uc
			}, {
				default: m(() => [...c[25] ||= [o(" Scan for tuners ", -1)]]),
				_: 1
			}, 8, ["loading"])]), ac.value ? (l(), i("div", nn, [s(it, {
				variant: "text",
				lines: 3
			})])) : N.value ? (l(), n(b, {
				key: 1,
				icon: "alert",
				title: ls,
				description: N.value && N.value !== ls ? N.value : void 0,
				role: "alert"
			}, {
				actions: m(() => [s(v, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: lc
				}, {
					default: m(() => [...c[26] ||= [o("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : M.value.length === 0 ? (l(), n(b, {
				key: 2,
				icon: "tv",
				title: "No tuners found",
				description: "Scan for tuners to discover HDHomeRun devices on your network."
			})) : (l(), i("div", rn, [(l(!0), i(e, null, d(M.value, (t) => (l(), i("article", {
				key: t.tuner_id,
				class: "admin-livetv__card"
			}, [
				a("div", an, [a("span", on, [s(_, { tone: t.type === "HDHomeRun" ? "accent" : "info" }, {
					default: m(() => [o(f(t.type), 1)]),
					_: 2
				}, 1032, ["tone"]), a("span", sn, f(t.name), 1)]), s(_, { tone: t.enabled ? "success" : "neutral" }, {
					default: m(() => [o(f(t.enabled ? "Enabled" : "Disabled"), 1)]),
					_: 2
				}, 1032, ["tone"])]),
				a("dl", cn, [
					c[30] ||= a("dt", null, "Host", -1),
					a("dd", null, f(t.host) + ":" + f(t.port), 1),
					t.device_id ? (l(), i(e, { key: 0 }, [c[27] ||= a("dt", null, "Device ID", -1), a("dd", null, f(t.device_id), 1)], 64)) : r("", !0),
					t.last_seen ? (l(), i(e, { key: 1 }, [c[28] ||= a("dt", null, "Last seen", -1), a("dd", null, f(new Date(t.last_seen).toLocaleString()), 1)], 64)) : r("", !0),
					t.status ? (l(), i(e, { key: 2 }, [c[29] ||= a("dt", null, "Status", -1), a("dd", null, f(t.status), 1)], 64)) : r("", !0)
				]),
				a("div", ln, [s(rt, {
					"model-value": !!t.enabled,
					disabled: cc[t.tuner_id],
					label: t.enabled ? "Enabled" : "Disabled",
					"onUpdate:modelValue": (e) => dc(t)
				}, null, 8, [
					"model-value",
					"disabled",
					"label",
					"onUpdate:modelValue"
				]), s(v, {
					variant: "ghost",
					size: "sm",
					"aria-label": `Remove tuner ${t.name}`,
					onClick: (e) => P.value = t
				}, {
					default: m(() => [...c[31] ||= [o(" Remove ", -1)]]),
					_: 1
				}, 8, ["aria-label", "onClick"])])
			]))), 128))]))])) : r("", !0)]),
			a("section", un, [a("button", {
				type: "button",
				class: "admin-livetv__section-header",
				"aria-expanded": D.guide,
				"aria-controls": "livetv-guide-body",
				onClick: c[1] ||= (e) => O("guide")
			}, [a("span", er, [
				s(S, {
					name: "calendar",
					class: "admin-livetv__section-icon"
				}),
				c[32] ||= a("h2", {
					id: "livetv-guide-heading",
					class: "admin-livetv__section-title"
				}, "Guide / EPG", -1),
				s(S, {
					name: D.guide ? "chevron-up" : "chevron-down",
					class: "admin-livetv__chevron"
				}, null, 8, ["name"])
			]), a("span", tr, f(ul.value), 1)], 8, dn), D.guide ? (l(), i("div", nr, [a("div", rr, [a("div", ir, [(l(), i(e, null, d(al, (e, t) => a("button", {
				key: e,
				type: "button",
				class: te(["admin-livetv__seg-btn", { "is-active": I.value === t }]),
				"aria-pressed": I.value === t,
				onClick: (e) => function(e) {
					I.value = e, sl(e);
				}(t)
			}, f(e), 11, ar)), 64))]), s(v, {
				variant: "outline",
				size: "sm",
				"left-icon": "rewind",
				loading: il.value,
				onClick: ll
			}, {
				default: m(() => [...c[33] ||= [o(" Refresh guide ", -1)]]),
				_: 1
			}, 8, ["loading"])]), nl.value ? (l(), i("div", or, [s(it, {
				variant: "text",
				lines: 4
			})])) : R.value ? (l(), n(b, {
				key: 1,
				icon: "alert",
				title: us,
				description: R.value && R.value !== us ? R.value : void 0,
				role: "alert"
			}, {
				actions: m(() => [s(v, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: c[2] ||= (e) => sl(I.value)
				}, {
					default: m(() => [...c[34] ||= [o("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : F.value.length === 0 ? (l(), n(b, {
				key: 2,
				icon: "calendar",
				title: "No programs",
				description: "No programs listed for this date. Try a different day or refresh the guide."
			})) : (l(), i("div", sr, [(l(!0), i(e, null, d(F.value, (e) => (l(), i("div", {
				key: e.id,
				class: te(["admin-livetv__program", { "is-selected": L.value === e.id }]),
				role: "button",
				tabindex: "0",
				"aria-pressed": L.value === e.id,
				"aria-label": `${e.title}, ${E(e.start_time)} to ${E(e.end_time)}`,
				onClick: (t) => cl(e),
				onKeydown: [oe(se((t) => cl(e), ["prevent"]), ["enter"]), oe(se((t) => cl(e), ["prevent"]), ["space"])]
			}, [
				a("div", lr, f(E(e.start_time)) + " – " + f(E(e.end_time)), 1),
				a("div", ur, f(e.title), 1),
				e.description && L.value !== e.id ? (l(), i("p", dr, f(e.description.slice(0, 100)) + f(e.description.length > 100 ? "…" : ""), 1)) : r("", !0),
				L.value === e.id ? (l(), i("div", ei, [e.description ? (l(), i("p", ti, f(e.description), 1)) : r("", !0), a("div", ni, [
					e.rating ? (l(), n(_, {
						key: 0,
						tone: "neutral"
					}, {
						default: m(() => [o("Rating: " + f(e.rating), 1)]),
						_: 2
					}, 1024)) : r("", !0),
					e.season ? (l(), n(_, {
						key: 1,
						tone: "info"
					}, {
						default: m(() => [o(f(function(e, t) {
							return `S${String(e ?? 0).padStart(2, "0")}E${String(t ?? 0).padStart(2, "0")}`;
						}(e.season, e.episode)), 1)]),
						_: 2
					}, 1024)) : r("", !0),
					e.year ? (l(), n(_, {
						key: 2,
						tone: "neutral"
					}, {
						default: m(() => [o(f(e.year), 1)]),
						_: 2
					}, 1024)) : r("", !0)
				])])) : r("", !0)
			], 42, cr))), 128))]))])) : r("", !0)]),
			a("section", ri, [a("button", {
				type: "button",
				class: "admin-livetv__section-header",
				"aria-expanded": D.recordings,
				"aria-controls": "livetv-recordings-body",
				onClick: c[3] ||= (e) => O("recordings")
			}, [a("span", ai, [
				s(S, {
					name: "film",
					class: "admin-livetv__section-icon"
				}),
				c[35] ||= a("h2", {
					id: "livetv-recordings-heading",
					class: "admin-livetv__section-title"
				}, "Recordings", -1),
				s(S, {
					name: D.recordings ? "chevron-up" : "chevron-down",
					class: "admin-livetv__chevron"
				}, null, 8, ["name"])
			]), a("span", oi, f(ou.value), 1)], 8, ii), D.recordings ? (l(), i("div", si, [a("div", ci, [a("div", {
				ref_key: "recTablistEl",
				ref: nu,
				class: "admin-livetv__segmented",
				role: "tablist",
				"aria-label": "Recording filter",
				onKeydown: ru
			}, [(l(), i(e, null, d(tu, (e) => a("button", {
				id: `rec-tab-${e.value}`,
				key: e.value,
				type: "button",
				role: "tab",
				class: te(["admin-livetv__seg-btn", { "is-active": B.value === e.value }]),
				"aria-selected": B.value === e.value,
				"aria-controls": `rec-panel-${e.value}`,
				tabindex: B.value === e.value ? 0 : -1,
				onClick: (t) => B.value = e.value
			}, f(e.label), 11, li)), 64))], 544), s(v, {
				variant: "solid",
				size: "sm",
				"left-icon": "plus",
				onClick: uu
			}, {
				default: m(() => [...c[36] ||= [o(" Schedule recording ", -1)]]),
				_: 1
			})]), a("div", {
				id: `rec-panel-${B.value}`,
				role: "tabpanel",
				"aria-labelledby": `rec-tab-${B.value}`
			}, [dl.value ? (l(), i("div", di, [s(it, {
				variant: "text",
				lines: 3
			})])) : V.value ? (l(), n(b, {
				key: 1,
				icon: "alert",
				title: ds,
				description: V.value && V.value !== ds ? V.value : void 0,
				role: "alert"
			}, {
				actions: m(() => [s(v, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: iu
				}, {
					default: m(() => [...c[37] ||= [o("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : z.value.length === 0 ? (l(), n(b, {
				key: 2,
				icon: "film",
				title: "No recordings",
				description: su.value
			}, null, 8, ["description"])) : (l(), i("div", ea, [(l(!0), i(e, null, d(z.value, (e) => {
				var t;
				return l(), i("article", {
					key: e.id,
					class: "admin-livetv__card"
				}, [
					a("div", ta, [a("span", na, f(e.program_title ?? "Untitled"), 1), e.status ? (l(), n(_, {
						key: 0,
						tone: (t = e.status) === "completed" ? "success" : t === "failed" ? "warning" : "neutral"
					}, {
						default: m(() => [o(f(e.status), 1)]),
						_: 2
					}, 1032, ["tone"])) : r("", !0)]),
					a("div", ra, [
						a("span", null, f(e.channel_name ?? e.channel_id), 1),
						a("span", null, f(function(e) {
							return (/* @__PURE__ */ new Date(e * 1e3)).toLocaleDateString();
						}(e.start_time)) + " · " + f(E(e.start_time)) + " – " + f(E(e.end_time)), 1),
						a("span", null, f(rc(e.start_time, e.end_time)), 1),
						e.size ? (l(), i("span", ia, f(function(e) {
							return `${(e / 1024 / 1024).toFixed(1)} MB`;
						}(e.size)), 1)) : r("", !0)
					]),
					a("div", aa, [s(v, {
						variant: "ghost",
						size: "sm",
						"aria-label": `Delete recording ${e.program_title ?? e.id}`,
						onClick: (t) => H.value = e
					}, {
						default: m(() => [...c[38] ||= [o(" Delete ", -1)]]),
						_: 1
					}, 8, ["aria-label", "onClick"])])
				]);
			}), 128))]))], 8, ui)])) : r("", !0)]),
			a("section", oa, [a("button", {
				type: "button",
				class: "admin-livetv__section-header",
				"aria-expanded": D.seriesRules,
				"aria-controls": "livetv-rules-body",
				onClick: c[4] ||= (e) => O("seriesRules")
			}, [a("span", ca, [
				s(S, {
					name: "list",
					class: "admin-livetv__section-icon"
				}),
				c[39] ||= a("h2", {
					id: "livetv-rules-heading",
					class: "admin-livetv__section-title"
				}, "Series rules", -1),
				s(S, {
					name: D.seriesRules ? "chevron-up" : "chevron-down",
					class: "admin-livetv__chevron"
				}, null, 8, ["name"])
			]), a("span", la, f(ad.value), 1)], 8, sa), D.seriesRules ? (l(), i("div", ua, [a("div", da, [s(v, {
				variant: "solid",
				size: "sm",
				"left-icon": "plus",
				onClick: dd
			}, {
				default: m(() => [...c[40] ||= [o("Add rule", -1)]]),
				_: 1
			})]), td.value ? (l(), i("div", eo, [s(it, {
				variant: "text",
				lines: 3
			})])) : X.value ? (l(), n(b, {
				key: 1,
				icon: "alert",
				title: ec,
				description: X.value && X.value !== ec ? X.value : void 0,
				role: "alert"
			}, {
				actions: m(() => [s(v, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: rd
				}, {
					default: m(() => [...c[41] ||= [o("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : Y.value.length === 0 ? (l(), n(b, {
				key: 2,
				icon: "list",
				title: "No series rules",
				description: "Add a rule to automatically record programs by title pattern."
			})) : (l(), i("div", to, [(l(!0), i(e, null, d(Y.value, (e) => (l(), i("article", {
				key: e.id,
				class: "admin-livetv__rule"
			}, [a("div", no, [a("span", ro, f(e.title_pattern), 1), a("div", io, [
				a("span", null, f(function(e) {
					let t = k.value.find((t) => t.id === e.channel_id);
					return t ? `${t.name} (${t.number})` : e.channel_id ?? "Any channel";
				}(e)), 1),
				e.priority ? (l(), n(_, {
					key: 0,
					tone: "info"
				}, {
					default: m(() => [o("Priority " + f(e.priority), 1)]),
					_: 2
				}, 1024)) : r("", !0),
				e.keep_until ? (l(), n(_, {
					key: 1,
					tone: "neutral"
				}, {
					default: m(() => [o("Keep: " + f(e.keep_until), 1)]),
					_: 2
				}, 1024)) : r("", !0)
			])]), s(v, {
				variant: "ghost",
				size: "sm",
				"aria-label": `Delete series rule ${e.title_pattern}`,
				onClick: (t) => Z.value = e
			}, {
				default: m(() => [...c[42] ||= [o(" Delete ", -1)]]),
				_: 1
			}, 8, ["aria-label", "onClick"])]))), 128))]))])) : r("", !0)]),
			s(y, {
				modelValue: cu.value,
				"onUpdate:modelValue": c[11] ||= (e) => cu.value = e,
				title: "Schedule recording",
				onClose: du
			}, {
				footer: m(() => [s(v, {
					variant: "ghost",
					size: "sm",
					onClick: du
				}, {
					default: m(() => [...c[50] ||= [o("Cancel", -1)]]),
					_: 1
				}), s(v, {
					variant: "solid",
					size: "sm",
					loading: lu.value,
					onClick: ed
				}, {
					default: m(() => [...c[51] ||= [o(" Schedule recording ", -1)]]),
					_: 1
				}, 8, ["loading"])]),
				default: m(() => [a("form", {
					class: "admin-livetv__form",
					onSubmit: se(ed, ["prevent"])
				}, [
					a("label", ao, [c[43] ||= a("span", { class: "admin-livetv__label" }, "Title", -1), h(a("input", {
						"onUpdate:modelValue": c[5] ||= (e) => W.value = e,
						type: "text",
						class: "admin-livetv__input",
						placeholder: "e.g. News at Six"
					}, null, 512), [[p, W.value]])]),
					a("label", oo, [
						c[45] ||= a("span", { class: "admin-livetv__label" }, "Channel", -1),
						s(nt, {
							modelValue: U.value,
							"onUpdate:modelValue": c[6] ||= (e) => U.value = e,
							options: ic.value,
							label: "Channel",
							placeholder: "Select a channel"
						}, null, 8, ["modelValue", "options"]),
						A.value ? (l(), i("span", so, [o(f(A.value) + " ", 1), s(v, {
							variant: "solid",
							size: "sm",
							"left-icon": "rewind",
							onClick: j
						}, {
							default: m(() => [...c[44] ||= [o("Retry", -1)]]),
							_: 1
						})])) : r("", !0)
					]),
					a("div", co, [a("label", lo, [c[46] ||= a("span", { class: "admin-livetv__label" }, "Start date", -1), h(a("input", {
						"onUpdate:modelValue": c[7] ||= (e) => G.value = e,
						type: "date",
						class: "admin-livetv__input"
					}, null, 512), [[p, G.value]])]), a("label", uo, [c[47] ||= a("span", { class: "admin-livetv__label" }, "Start time", -1), h(a("input", {
						"onUpdate:modelValue": c[8] ||= (e) => K.value = e,
						type: "time",
						class: "admin-livetv__input"
					}, null, 512), [[p, K.value]])])]),
					a("div", es, [a("label", ts, [c[48] ||= a("span", { class: "admin-livetv__label" }, "End date", -1), h(a("input", {
						"onUpdate:modelValue": c[9] ||= (e) => q.value = e,
						type: "date",
						class: "admin-livetv__input"
					}, null, 512), [[p, q.value]])]), a("label", ns, [c[49] ||= a("span", { class: "admin-livetv__label" }, "End time", -1), h(a("input", {
						"onUpdate:modelValue": c[10] ||= (e) => J.value = e,
						type: "time",
						class: "admin-livetv__input"
					}, null, 512), [[p, J.value]])])])
				], 32)]),
				_: 1
			}, 8, ["modelValue"]),
			s(y, {
				modelValue: od.value,
				"onUpdate:modelValue": c[16] ||= (e) => od.value = e,
				title: "Add series rule",
				onClose: ef
			}, {
				footer: m(() => [s(v, {
					variant: "ghost",
					size: "sm",
					onClick: ef
				}, {
					default: m(() => [...c[59] ||= [o("Cancel", -1)]]),
					_: 1
				}), s(v, {
					variant: "solid",
					size: "sm",
					loading: ld.value,
					onClick: tf
				}, {
					default: m(() => [...c[60] ||= [o("Add rule", -1)]]),
					_: 1
				}, 8, ["loading"])]),
				default: m(() => [a("form", {
					class: "admin-livetv__form",
					onSubmit: se(tf, ["prevent"])
				}, [
					a("label", rs, [
						c[52] ||= a("span", { class: "admin-livetv__label" }, "Title pattern", -1),
						h(a("input", {
							"onUpdate:modelValue": c[12] ||= (e) => Q.value = e,
							type: "text",
							class: "admin-livetv__input",
							placeholder: "e.g. News% or The Simpsons"
						}, null, 512), [[p, Q.value]]),
						c[53] ||= a("span", { class: "admin-livetv__hint" }, " Use % as a wildcard, e.g. “News%” matches all programs starting with News. ", -1)
					]),
					a("label", is, [
						c[55] ||= a("span", { class: "admin-livetv__label" }, "Channel", -1),
						s(nt, {
							modelValue: $.value,
							"onUpdate:modelValue": c[13] ||= (e) => $.value = e,
							options: ic.value,
							label: "Channel",
							placeholder: "Select a channel"
						}, null, 8, ["modelValue", "options"]),
						A.value ? (l(), i("span", as, [o(f(A.value) + " ", 1), s(v, {
							variant: "solid",
							size: "sm",
							"left-icon": "rewind",
							onClick: j
						}, {
							default: m(() => [...c[54] ||= [o("Retry", -1)]]),
							_: 1
						})])) : r("", !0)
					]),
					a("label", os, [
						c[56] ||= a("span", { class: "admin-livetv__label" }, "Priority (1–5)", -1),
						a("input", {
							value: cd.value,
							type: "number",
							class: "admin-livetv__input",
							min: "1",
							max: "5",
							onInput: c[14] ||= (e) => cd.value = Number(e.target.value)
						}, null, 40, ss),
						c[57] ||= a("span", { class: "admin-livetv__hint" }, "Higher priority recordings are scheduled first.", -1)
					]),
					a("label", cs, [c[58] ||= a("span", { class: "admin-livetv__label" }, "Keep until", -1), s(nt, {
						modelValue: sd.value,
						"onUpdate:modelValue": c[15] ||= (e) => sd.value = e,
						options: ud,
						label: "Keep until"
					}, null, 8, ["modelValue"])])
				], 32)]),
				_: 1
			}, 8, ["modelValue"]),
			s(y, {
				"model-value": P.value !== null,
				title: "Remove tuner",
				size: "sm",
				"onUpdate:modelValue": c[18] ||= (e) => P.value = null
			}, {
				footer: m(() => [s(v, {
					variant: "ghost",
					size: "sm",
					onClick: c[17] ||= (e) => P.value = null
				}, {
					default: m(() => [...c[63] ||= [o("Cancel", -1)]]),
					_: 1
				}), s(v, {
					variant: "danger",
					size: "sm",
					onClick: el
				}, {
					default: m(() => [...c[64] ||= [o("Remove", -1)]]),
					_: 1
				})]),
				default: m(() => [a("p", null, [
					c[61] ||= o("Remove tuner ", -1),
					a("strong", null, f(P.value?.name), 1),
					c[62] ||= o("? This cannot be undone.", -1)
				])]),
				_: 1
			}, 8, ["model-value"]),
			s(y, {
				"model-value": H.value !== null,
				title: "Delete recording",
				size: "sm",
				"onUpdate:modelValue": c[20] ||= (e) => H.value = null
			}, {
				footer: m(() => [s(v, {
					variant: "ghost",
					size: "sm",
					onClick: c[19] ||= (e) => H.value = null
				}, {
					default: m(() => [...c[67] ||= [o("Cancel", -1)]]),
					_: 1
				}), s(v, {
					variant: "danger",
					size: "sm",
					onClick: au
				}, {
					default: m(() => [...c[68] ||= [o("Delete", -1)]]),
					_: 1
				})]),
				default: m(() => [a("p", null, [
					c[65] ||= o(" Delete recording ", -1),
					a("strong", null, f(H.value?.program_title ?? H.value?.id), 1),
					c[66] ||= o("? ", -1)
				])]),
				_: 1
			}, 8, ["model-value"]),
			s(y, {
				"model-value": Z.value !== null,
				title: "Delete series rule",
				size: "sm",
				"onUpdate:modelValue": c[22] ||= (e) => Z.value = null
			}, {
				footer: m(() => [s(v, {
					variant: "ghost",
					size: "sm",
					onClick: c[21] ||= (e) => Z.value = null
				}, {
					default: m(() => [...c[71] ||= [o("Cancel", -1)]]),
					_: 1
				}), s(v, {
					variant: "danger",
					size: "sm",
					onClick: id
				}, {
					default: m(() => [...c[72] ||= [o("Delete", -1)]]),
					_: 1
				})]),
				default: m(() => [a("p", null, [
					c[69] ||= o("Delete series rule ", -1),
					a("strong", null, f(Z.value?.title_pattern), 1),
					c[70] ||= o("?", -1)
				])]),
				_: 1
			}, 8, ["model-value"])
		]));
	}
}), [["__scopeId", "data-v-88e1f398"]]);
export { tc as default };

//# sourceMappingURL=LiveTvPage-ejBPoIXd.js.map