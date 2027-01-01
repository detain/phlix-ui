import { Fragment as e, computed as t, createBlock as n, createCommentVNode as r, createElementBlock as i, createElementVNode as a, createTextVNode as o, createVNode as s, defineComponent as c, inject as ee, normalizeClass as te, onMounted as ne, openBlock as l, reactive as re, ref as u, renderList as d, toDisplayString as f, unref as ie, vModelText as p, watch as ae, withCtx as m, withDirectives as h, withKeys as oe, withModifiers as se } from "vue";
import { t as ce } from "./client-BX-_lJa2.js";
import { t as le } from "./liveTv-CY3mA5Cj.js";
import { t as ue } from "./useToastStore-C-q9iRWV.js";
import { r as g } from "./wireErrors-DwE17KLg.js";
import { t as de } from "./useSequencedFetch-CL2OpUsD.js";
import { t as _ } from "./Badge-CU4oiu5A.js";
import { t as et } from "./PageHint-CisNonli.js";
import { t as tt } from "./helpLinks-CN9XVFOD.js";
import { t as v } from "./Button-CvISsL1K.js";
import { t as y } from "./Modal-Ck847P2J.js";
import { t as nt } from "./Select-UjVKdRwh.js";
import { t as rt } from "./Switch-C_xtUQ25.js";
import { t as it } from "./Skeleton-BYvmo4Wh.js";
import { t as b } from "./EmptyState-C0b6xKuh.js";
import { t as x } from "./Icon-CW9FfPUX.js";
import { r as at } from "./listbox-CDmE1tAs.js";
import { c as S } from "./messages-BSikB7pl.js";
import { t as ot } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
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
}, os = { class: "admin-livetv__field" }, ss = ["value"], cs = { class: "admin-livetv__field" }, ls = "Couldn’t load tuners", us = "Couldn’t load guide", ds = "Couldn’t load recordings", ec = "Couldn’t load series rules", tc = /*#__PURE__*/ ot(/* @__PURE__ */ c({
	__name: "LiveTvPage",
	props: { client: {} },
	setup(c) {
		let ot = c, tc = ee("apiBase", ""), C = ee("phlixConfig", null), nc = t(() => typeof tc == "string" ? tc : tc?.value ?? ""), w = new le(ot.client ?? new ce({ baseUrl: nc.value })), T = ue();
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
		function ic(e) {
			D[e] = !D[e];
		}
		let O = u([]), k = u(null);
		async function A() {
			k.value = null;
			try {
				O.value = await w.listChannels();
			} catch (e) {
				k.value = g(e, "Couldn’t load channels.", C?.locale), T.error(k.value);
			}
		}
		let ac = t(() => O.value.map((e) => ({
			value: e.id,
			label: `${e.name} (${e.number})`
		}))), j = u([]), oc = u(!1), sc = u(!1), cc = u(!1), lc = re({}), M = u(null);
		async function uc() {
			oc.value = !0, M.value = null;
			try {
				j.value = await w.listTuners(), sc.value = !0;
			} catch (e) {
				M.value = g(e, ls, C?.locale), T.error(M.value);
			} finally {
				oc.value = !1;
			}
		}
		async function dc() {
			if (!cc.value) {
				cc.value = !0;
				try {
					let e = await w.scanTuners();
					j.value = e, sc.value = !0, T.success(`Scan complete. Found ${S(e.length, "tuner", "tuners")}.`);
				} catch (e) {
					T.error(g(e, "Tuner scan failed.", C?.locale));
				} finally {
					cc.value = !1;
				}
			}
		}
		async function el(e) {
			if (!lc[e.tuner_id]) {
				lc[e.tuner_id] = !0;
				try {
					let t = await w.updateTuner(e.tuner_id, { enabled: !e.enabled });
					j.value = j.value.map((n) => n.tuner_id === e.tuner_id ? {
						...n,
						...t
					} : n);
				} catch (e) {
					T.error(g(e, "Couldn’t update tuner.", C?.locale));
				} finally {
					lc[e.tuner_id] = !1;
				}
			}
		}
		let N = u(null), tl = u(!1);
		async function nl() {
			let e = N.value;
			if (e && !tl.value) {
				tl.value = !0;
				try {
					await w.deleteTuner(e.tuner_id), j.value = j.value.filter((t) => t.tuner_id !== e.tuner_id), T.success("Tuner removed."), N.value = null;
				} catch (e) {
					T.error(g(e, "Couldn’t delete tuner.", C?.locale)), N.value = null;
				} finally {
					tl.value = !1;
				}
			}
		}
		let rl = t(() => oc.value ? "Loading…" : j.value.length === 0 ? "No tuners found" : `${S(j.value.length, "tuner", "tuners")} configured`), P = u([]), il = u(!1), al = u(!1), F = u(0), I = u(null), ol = u(!1), sl = [
			"Today",
			"+1 Day",
			"+2 Days"
		], L = u(null), cl = de();
		async function ll(e) {
			il.value = !0, L.value = null;
			let t = Math.floor(Date.now() / 1e3) + e * 86400, n = t + 86400;
			await cl.run(() => w.listGuide({
				from: t,
				to: n
			}), {
				apply: (e) => {
					P.value = e, al.value = !0;
				},
				fail: (e) => {
					L.value = g(e, us, C?.locale), T.error(L.value);
				},
				settle: () => {
					il.value = !1;
				}
			});
		}
		function ul(e) {
			I.value = I.value === e.id ? null : e.id;
		}
		async function dl() {
			if (!ol.value) {
				ol.value = !0;
				try {
					let e = await w.refreshGuide();
					T.success(`Guide refreshed. ${S(e, "program", "programs")} imported.`), await ll(F.value);
				} catch (e) {
					T.error(g(e, "Guide refresh failed.", C?.locale));
				} finally {
					ol.value = !1;
				}
			}
		}
		let eu = t(() => il.value ? "Loading…" : P.value.length === 0 ? "No programs" : S(P.value.length, "program", "programs")), R = u([]), tu = u(!1), nu = u(!1), z = u("all"), B = [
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
		], ru = u(null);
		function iu(e) {
			let t = B.map((e) => ({
				value: e.value,
				label: e.label
			})), n = B.findIndex((e) => e.value === z.value), r;
			switch (e.key) {
				case "ArrowRight":
				case "ArrowDown":
					r = at(t, n, 1);
					break;
				case "ArrowLeft":
				case "ArrowUp":
					r = at(t, n, -1);
					break;
				case "Home":
					r = at(t, -1, 1);
					break;
				case "End":
					r = at(t, 0, -1);
					break;
				default: return;
			}
			r >= 0 && (e.preventDefault(), z.value = B[r].value, function(e) {
				ru.value?.querySelectorAll("[role=\"tab\"]")[e]?.focus();
			}(r));
		}
		let V = u(null);
		async function au() {
			tu.value = !0, V.value = null;
			try {
				R.value = await w.listRecordings(), nu.value = !0;
			} catch (e) {
				V.value = g(e, ds, C?.locale), T.error(V.value);
			} finally {
				tu.value = !1;
			}
		}
		let H = u(null), ou = u(!1);
		async function su() {
			let e = H.value;
			if (e && !ou.value) {
				ou.value = !0;
				try {
					await w.deleteRecording(e.id), R.value = R.value.filter((t) => t.id !== e.id), T.success("Recording deleted."), H.value = null;
				} catch (e) {
					T.error(g(e, "Couldn’t delete recording.", C?.locale)), H.value = null;
				} finally {
					ou.value = !1;
				}
			}
		}
		let cu = t(() => tu.value ? "Loading…" : S(R.value.length, "recording", "recordings")), lu = t(() => z.value === "upcoming" ? "No upcoming recordings." : z.value === "by-series" ? "No series recordings." : "No recordings yet."), uu = u(!1), U = u(""), W = u(""), G = u(""), K = u(""), q = u(""), J = u(""), du = u(!1);
		async function ed() {
			await A(), U.value = O.value[0]?.id ?? "", W.value = "", G.value = "", K.value = "", q.value = "", J.value = "", uu.value = !0;
		}
		function td() {
			uu.value = !1;
		}
		function nd(e, t) {
			let [n, r, i] = e.split("-").map(Number), [a, o, s = 0] = t.split(":").map(Number);
			return new Date(n, r - 1, i, a, o, s);
		}
		function rd(e) {
			let t = (e) => String(Math.abs(e)).padStart(2, "0"), n = -e.getTimezoneOffset(), r = new Date(e.getTime() + n * 6e4), i = n < 0 ? "-" : "+";
			return `${r.getUTCFullYear()}-${t(r.getUTCMonth() + 1)}-${t(r.getUTCDate())}T${t(r.getUTCHours())}:${t(r.getUTCMinutes())}:${t(r.getUTCSeconds())}${i}${t(Math.floor(Math.abs(n) / 60))}:${t(Math.abs(n) % 60)}`;
		}
		async function id() {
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
			let e = nd(G.value, K.value), t = nd(q.value, J.value), n = Math.floor(e.getTime() / 1e3), r = Math.floor(t.getTime() / 1e3);
			if (r <= n) T.error("End must be after start.");
			else {
				du.value = !0;
				try {
					let i = await w.createRecording({
						channel_id: U.value,
						start_time: n,
						end_time: r,
						start_time_iso: rd(e),
						end_time_iso: rd(t),
						title: W.value.trim()
					});
					R.value = [...R.value, i], T.success("Recording scheduled."), td();
				} catch (e) {
					T.error(g(e, "Couldn’t schedule recording.", C?.locale));
				} finally {
					du.value = !1;
				}
			}
		}
		let Y = u([]), ad = u(!1), od = u(!1), X = u(null);
		async function sd() {
			ad.value = !0, X.value = null;
			try {
				Y.value = await w.listSeriesRules(), od.value = !0;
			} catch (e) {
				X.value = g(e, ec, C?.locale), T.error(X.value);
			} finally {
				ad.value = !1;
			}
		}
		let Z = u(null), cd = u(!1);
		async function ld() {
			let e = Z.value;
			if (e && !cd.value) {
				cd.value = !0;
				try {
					await w.deleteSeriesRule(e.id), Y.value = Y.value.filter((t) => t.id !== e.id), T.success("Series rule deleted."), Z.value = null;
				} catch (e) {
					T.error(g(e, "Couldn’t delete rule.", C?.locale)), Z.value = null;
				} finally {
					cd.value = !1;
				}
			}
		}
		let ud = t(() => ad.value ? "Loading…" : S(Y.value.length, "rule", "rules")), dd = u(!1), Q = u(""), $ = u(""), ef = u("space"), tf = u(3), nf = u(!1), rf = [{
			value: "space",
			label: "Until space needed"
		}, {
			value: "forever",
			label: "Forever"
		}];
		async function af() {
			await A(), Q.value = "", $.value = O.value[0]?.id ?? "", ef.value = "space", tf.value = 3, dd.value = !0;
		}
		function of() {
			dd.value = !1;
		}
		async function sf() {
			if (!Q.value.trim()) T.error("Title pattern is required.");
			else if (!$.value) T.error("Channel is required.");
			else {
				nf.value = !0;
				try {
					let e = await w.createSeriesRule({
						series_id: crypto.randomUUID(),
						channel_id: $.value,
						title: Q.value.trim(),
						priority: tf.value,
						keep_until: ef.value
					});
					Y.value = [...Y.value, e], T.success("Series rule created."), of();
				} catch (e) {
					T.error(g(e, "Couldn’t create rule.", C?.locale));
				} finally {
					nf.value = !1;
				}
			}
		}
		return ae(() => D.tuners, (e) => {
			e && !sc.value && uc();
		}, { immediate: !0 }), ae(() => D.guide, (e) => {
			e && !al.value && ll(F.value);
		}), ae(() => D.recordings, (e) => {
			e && !nu.value && au();
		}), ae(() => D.seriesRules, (e) => {
			e && !od.value && (sd(), A());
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
				onClick: c[0] ||= (e) => ic("tuners")
			}, [a("span", ut, [
				s(x, {
					name: "tv",
					class: "admin-livetv__section-icon"
				}),
				c[24] ||= a("h2", {
					id: "livetv-tuners-heading",
					class: "admin-livetv__section-title"
				}, "Tuners", -1),
				s(x, {
					name: D.tuners ? "chevron-up" : "chevron-down",
					class: "admin-livetv__chevron"
				}, null, 8, ["name"])
			]), a("span", dt, f(rl.value), 1)], 8, lt), D.tuners ? (l(), i("div", en, [a("div", tn, [s(v, {
				variant: "solid",
				size: "sm",
				"left-icon": "monitor",
				loading: cc.value,
				onClick: dc
			}, {
				default: m(() => [...c[25] ||= [o(" Scan for tuners ", -1)]]),
				_: 1
			}, 8, ["loading"])]), oc.value ? (l(), i("div", nn, [s(it, {
				variant: "text",
				lines: 3
			})])) : M.value ? (l(), n(b, {
				key: 1,
				icon: "alert",
				title: ls,
				description: M.value && M.value !== ls ? M.value : void 0,
				role: "alert"
			}, {
				actions: m(() => [s(v, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: uc
				}, {
					default: m(() => [...c[26] ||= [o("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : j.value.length === 0 ? (l(), n(b, {
				key: 2,
				icon: "tv",
				title: "No tuners found",
				description: "Scan for tuners to discover HDHomeRun devices on your network."
			})) : (l(), i("div", rn, [(l(!0), i(e, null, d(j.value, (t) => (l(), i("article", {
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
					disabled: lc[t.tuner_id],
					label: t.enabled ? "Enabled" : "Disabled",
					"onUpdate:modelValue": (e) => el(t)
				}, null, 8, [
					"model-value",
					"disabled",
					"label",
					"onUpdate:modelValue"
				]), s(v, {
					variant: "ghost",
					size: "sm",
					"aria-label": `Remove tuner ${t.name}`,
					onClick: (e) => N.value = t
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
				onClick: c[1] ||= (e) => ic("guide")
			}, [a("span", er, [
				s(x, {
					name: "calendar",
					class: "admin-livetv__section-icon"
				}),
				c[32] ||= a("h2", {
					id: "livetv-guide-heading",
					class: "admin-livetv__section-title"
				}, "Guide / EPG", -1),
				s(x, {
					name: D.guide ? "chevron-up" : "chevron-down",
					class: "admin-livetv__chevron"
				}, null, 8, ["name"])
			]), a("span", tr, f(eu.value), 1)], 8, dn), D.guide ? (l(), i("div", nr, [a("div", rr, [a("div", ir, [(l(), i(e, null, d(sl, (e, t) => a("button", {
				key: e,
				type: "button",
				class: te(["admin-livetv__seg-btn", { "is-active": F.value === t }]),
				"aria-pressed": F.value === t,
				onClick: (e) => function(e) {
					F.value = e, ll(e);
				}(t)
			}, f(e), 11, ar)), 64))]), s(v, {
				variant: "outline",
				size: "sm",
				"left-icon": "rewind",
				loading: ol.value,
				onClick: dl
			}, {
				default: m(() => [...c[33] ||= [o(" Refresh guide ", -1)]]),
				_: 1
			}, 8, ["loading"])]), il.value ? (l(), i("div", or, [s(it, {
				variant: "text",
				lines: 4
			})])) : L.value ? (l(), n(b, {
				key: 1,
				icon: "alert",
				title: us,
				description: L.value && L.value !== us ? L.value : void 0,
				role: "alert"
			}, {
				actions: m(() => [s(v, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: c[2] ||= (e) => ll(F.value)
				}, {
					default: m(() => [...c[34] ||= [o("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : P.value.length === 0 ? (l(), n(b, {
				key: 2,
				icon: "calendar",
				title: "No programs",
				description: "No programs listed for this date. Try a different day or refresh the guide."
			})) : (l(), i("div", sr, [(l(!0), i(e, null, d(P.value, (e) => (l(), i("div", {
				key: e.id,
				class: te(["admin-livetv__program", { "is-selected": I.value === e.id }]),
				role: "button",
				tabindex: "0",
				"aria-pressed": I.value === e.id,
				"aria-label": `${e.title}, ${E(e.start_time)} to ${E(e.end_time)}`,
				onClick: (t) => ul(e),
				onKeydown: [oe(se((t) => ul(e), ["prevent"]), ["enter"]), oe(se((t) => ul(e), ["prevent"]), ["space"])]
			}, [
				a("div", lr, f(E(e.start_time)) + " – " + f(E(e.end_time)), 1),
				a("div", ur, f(e.title), 1),
				e.description && I.value !== e.id ? (l(), i("p", dr, f(e.description.slice(0, 100)) + f(e.description.length > 100 ? "…" : ""), 1)) : r("", !0),
				I.value === e.id ? (l(), i("div", ei, [e.description ? (l(), i("p", ti, f(e.description), 1)) : r("", !0), a("div", ni, [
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
				onClick: c[3] ||= (e) => ic("recordings")
			}, [a("span", ai, [
				s(x, {
					name: "film",
					class: "admin-livetv__section-icon"
				}),
				c[35] ||= a("h2", {
					id: "livetv-recordings-heading",
					class: "admin-livetv__section-title"
				}, "Recordings", -1),
				s(x, {
					name: D.recordings ? "chevron-up" : "chevron-down",
					class: "admin-livetv__chevron"
				}, null, 8, ["name"])
			]), a("span", oi, f(cu.value), 1)], 8, ii), D.recordings ? (l(), i("div", si, [a("div", ci, [a("div", {
				ref_key: "recTablistEl",
				ref: ru,
				class: "admin-livetv__segmented",
				role: "tablist",
				"aria-label": "Recording filter",
				onKeydown: iu
			}, [(l(), i(e, null, d(B, (e) => a("button", {
				id: `rec-tab-${e.value}`,
				key: e.value,
				type: "button",
				role: "tab",
				class: te(["admin-livetv__seg-btn", { "is-active": z.value === e.value }]),
				"aria-selected": z.value === e.value,
				"aria-controls": `rec-panel-${e.value}`,
				tabindex: z.value === e.value ? 0 : -1,
				onClick: (t) => z.value = e.value
			}, f(e.label), 11, li)), 64))], 544), s(v, {
				variant: "solid",
				size: "sm",
				"left-icon": "plus",
				onClick: ed
			}, {
				default: m(() => [...c[36] ||= [o(" Schedule recording ", -1)]]),
				_: 1
			})]), a("div", {
				id: `rec-panel-${z.value}`,
				role: "tabpanel",
				"aria-labelledby": `rec-tab-${z.value}`
			}, [tu.value ? (l(), i("div", di, [s(it, {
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
					onClick: au
				}, {
					default: m(() => [...c[37] ||= [o("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : R.value.length === 0 ? (l(), n(b, {
				key: 2,
				icon: "film",
				title: "No recordings",
				description: lu.value
			}, null, 8, ["description"])) : (l(), i("div", ea, [(l(!0), i(e, null, d(R.value, (e) => {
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
				onClick: c[4] ||= (e) => ic("seriesRules")
			}, [a("span", ca, [
				s(x, {
					name: "list",
					class: "admin-livetv__section-icon"
				}),
				c[39] ||= a("h2", {
					id: "livetv-rules-heading",
					class: "admin-livetv__section-title"
				}, "Series rules", -1),
				s(x, {
					name: D.seriesRules ? "chevron-up" : "chevron-down",
					class: "admin-livetv__chevron"
				}, null, 8, ["name"])
			]), a("span", la, f(ud.value), 1)], 8, sa), D.seriesRules ? (l(), i("div", ua, [a("div", da, [s(v, {
				variant: "solid",
				size: "sm",
				"left-icon": "plus",
				onClick: af
			}, {
				default: m(() => [...c[40] ||= [o("Add rule", -1)]]),
				_: 1
			})]), ad.value ? (l(), i("div", eo, [s(it, {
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
					onClick: sd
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
					let t = O.value.find((t) => t.id === e.channel_id);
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
				modelValue: uu.value,
				"onUpdate:modelValue": c[11] ||= (e) => uu.value = e,
				title: "Schedule recording",
				onClose: td
			}, {
				footer: m(() => [s(v, {
					variant: "ghost",
					size: "sm",
					onClick: td
				}, {
					default: m(() => [...c[50] ||= [o("Cancel", -1)]]),
					_: 1
				}), s(v, {
					variant: "solid",
					size: "sm",
					loading: du.value,
					onClick: id
				}, {
					default: m(() => [...c[51] ||= [o(" Schedule recording ", -1)]]),
					_: 1
				}, 8, ["loading"])]),
				default: m(() => [a("form", {
					class: "admin-livetv__form",
					onSubmit: se(id, ["prevent"])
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
							options: ac.value,
							label: "Channel",
							placeholder: "Select a channel"
						}, null, 8, ["modelValue", "options"]),
						k.value ? (l(), i("span", so, [o(f(k.value) + " ", 1), s(v, {
							variant: "solid",
							size: "sm",
							"left-icon": "rewind",
							onClick: A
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
				modelValue: dd.value,
				"onUpdate:modelValue": c[16] ||= (e) => dd.value = e,
				title: "Add series rule",
				onClose: of
			}, {
				footer: m(() => [s(v, {
					variant: "ghost",
					size: "sm",
					onClick: of
				}, {
					default: m(() => [...c[59] ||= [o("Cancel", -1)]]),
					_: 1
				}), s(v, {
					variant: "solid",
					size: "sm",
					loading: nf.value,
					onClick: sf
				}, {
					default: m(() => [...c[60] ||= [o("Add rule", -1)]]),
					_: 1
				}, 8, ["loading"])]),
				default: m(() => [a("form", {
					class: "admin-livetv__form",
					onSubmit: se(sf, ["prevent"])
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
							options: ac.value,
							label: "Channel",
							placeholder: "Select a channel"
						}, null, 8, ["modelValue", "options"]),
						k.value ? (l(), i("span", as, [o(f(k.value) + " ", 1), s(v, {
							variant: "solid",
							size: "sm",
							"left-icon": "rewind",
							onClick: A
						}, {
							default: m(() => [...c[54] ||= [o("Retry", -1)]]),
							_: 1
						})])) : r("", !0)
					]),
					a("label", os, [
						c[56] ||= a("span", { class: "admin-livetv__label" }, "Priority (1–5)", -1),
						a("input", {
							value: tf.value,
							type: "number",
							class: "admin-livetv__input",
							min: "1",
							max: "5",
							onInput: c[14] ||= (e) => tf.value = Number(e.target.value)
						}, null, 40, ss),
						c[57] ||= a("span", { class: "admin-livetv__hint" }, "Higher priority recordings are scheduled first.", -1)
					]),
					a("label", cs, [c[58] ||= a("span", { class: "admin-livetv__label" }, "Keep until", -1), s(nt, {
						modelValue: ef.value,
						"onUpdate:modelValue": c[15] ||= (e) => ef.value = e,
						options: rf,
						label: "Keep until"
					}, null, 8, ["modelValue"])])
				], 32)]),
				_: 1
			}, 8, ["modelValue"]),
			s(y, {
				"model-value": N.value !== null,
				title: "Remove tuner",
				size: "sm",
				"onUpdate:modelValue": c[18] ||= (e) => N.value = null
			}, {
				footer: m(() => [s(v, {
					variant: "ghost",
					size: "sm",
					onClick: c[17] ||= (e) => N.value = null
				}, {
					default: m(() => [...c[63] ||= [o("Cancel", -1)]]),
					_: 1
				}), s(v, {
					variant: "danger",
					size: "sm",
					loading: tl.value,
					onClick: nl
				}, {
					default: m(() => [...c[64] ||= [o("Remove", -1)]]),
					_: 1
				}, 8, ["loading"])]),
				default: m(() => [a("p", null, [
					c[61] ||= o("Remove tuner ", -1),
					a("strong", null, f(N.value?.name), 1),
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
					loading: ou.value,
					onClick: su
				}, {
					default: m(() => [...c[68] ||= [o("Delete", -1)]]),
					_: 1
				}, 8, ["loading"])]),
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
					loading: cd.value,
					onClick: ld
				}, {
					default: m(() => [...c[72] ||= [o("Delete", -1)]]),
					_: 1
				}, 8, ["loading"])]),
				default: m(() => [a("p", null, [
					c[69] ||= o("Delete the series rule with title pattern ", -1),
					a("strong", null, "“" + f(Z.value?.title_pattern) + "”", 1),
					c[70] ||= o("?", -1)
				])]),
				_: 1
			}, 8, ["model-value"])
		]));
	}
}), [["__scopeId", "data-v-185657c0"]]);
export { tc as default };

//# sourceMappingURL=LiveTvPage-DrKNRC46.js.map