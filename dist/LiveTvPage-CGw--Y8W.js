import { E as e, t } from "./client-Uq9jxPhg.js";
import { t as n } from "./liveTv-GETH7BJ7.js";
import { t as r } from "./useToastStore-C4gUSEOn.js";
import { t as i } from "./Badge-D7vacFbh.js";
import { t as ee } from "./PageHint-DkzkM1Sg.js";
import { t as te } from "./helpLinks-3xhEuW25.js";
import { t as a } from "./Button-BQPTR6UK.js";
import { t as o } from "./Modal-V4nm75XE.js";
import { t as ne } from "./Select-DtOOijxN.js";
import { t as re } from "./Switch-BP67cjGZ.js";
import { t as ie } from "./Skeleton-GS8NHLEh.js";
import { t as s } from "./EmptyState-DjfWh3kt.js";
import { n as ae, t as c } from "./Icon-55iG1rR7.js";
import { n as oe } from "./listbox-Dr6NFVBJ.js";
import { u as l } from "./useMessages-BPp5BAkV.js";
import { Fragment as u, computed as d, createBlock as f, createCommentVNode as p, createElementBlock as m, createElementVNode as h, createTextVNode as g, createVNode as _, defineComponent as se, inject as ce, normalizeClass as le, onMounted as ue, openBlock as v, reactive as de, ref as y, renderList as b, toDisplayString as x, unref as fe, vModelText as S, watch as pe, withCtx as C, withDirectives as w, withKeys as me, withModifiers as he } from "vue";
// src/pages/admin/LiveTvPage.vue?vue&type=script&setup=true&lang.ts
var ge = {
	class: "admin-livetv",
	"aria-labelledby": "livetv-heading"
}, _e = {
	class: "admin-livetv__section",
	"aria-labelledby": "livetv-tuners-heading"
}, ve = ["aria-expanded"], ye = { class: "admin-livetv__section-title-row" }, be = { class: "admin-livetv__section-summary" }, xe = {
	key: 0,
	id: "livetv-tuners-body",
	class: "admin-livetv__section-body"
}, Se = { class: "admin-livetv__toolbar" }, Ce = {
	key: 0,
	class: "admin-livetv__skel"
}, we = {
	key: 3,
	class: "admin-livetv__card-grid"
}, Te = { class: "admin-livetv__card-head" }, Ee = { class: "admin-livetv__card-title-row" }, De = { class: "admin-livetv__card-name" }, Oe = { class: "admin-livetv__dl" }, ke = { class: "admin-livetv__card-actions" }, Ae = {
	class: "admin-livetv__section",
	"aria-labelledby": "livetv-guide-heading"
}, je = ["aria-expanded"], Me = { class: "admin-livetv__section-title-row" }, Ne = { class: "admin-livetv__section-summary" }, Pe = {
	key: 0,
	id: "livetv-guide-body",
	class: "admin-livetv__section-body"
}, Fe = { class: "admin-livetv__toolbar" }, Ie = {
	class: "admin-livetv__segmented",
	role: "group",
	"aria-label": "Guide date"
}, Le = ["aria-pressed", "onClick"], Re = {
	key: 0,
	class: "admin-livetv__skel"
}, ze = {
	key: 3,
	class: "admin-livetv__guide-grid"
}, Be = [
	"aria-pressed",
	"aria-label",
	"onClick",
	"onKeydown"
], Ve = { class: "admin-livetv__program-time" }, He = { class: "admin-livetv__program-title" }, Ue = {
	key: 0,
	class: "admin-livetv__program-desc"
}, We = {
	key: 1,
	class: "admin-livetv__program-expanded"
}, Ge = {
	key: 0,
	class: "admin-livetv__program-full-desc"
}, Ke = { class: "admin-livetv__program-meta" }, qe = {
	class: "admin-livetv__section",
	"aria-labelledby": "livetv-recordings-heading"
}, Je = ["aria-expanded"], Ye = { class: "admin-livetv__section-title-row" }, Xe = { class: "admin-livetv__section-summary" }, Ze = {
	key: 0,
	id: "livetv-recordings-body",
	class: "admin-livetv__section-body"
}, Qe = { class: "admin-livetv__toolbar" }, $e = [
	"id",
	"aria-selected",
	"aria-controls",
	"tabindex",
	"onClick"
], et = ["id", "aria-labelledby"], tt = {
	key: 0,
	class: "admin-livetv__skel"
}, nt = {
	key: 3,
	class: "admin-livetv__rec-list"
}, rt = { class: "admin-livetv__card-head" }, it = { class: "admin-livetv__card-name" }, at = { class: "admin-livetv__rec-meta" }, ot = { key: 0 }, st = { class: "admin-livetv__card-actions" }, ct = {
	class: "admin-livetv__section",
	"aria-labelledby": "livetv-rules-heading"
}, lt = ["aria-expanded"], ut = { class: "admin-livetv__section-title-row" }, dt = { class: "admin-livetv__section-summary" }, ft = {
	key: 0,
	id: "livetv-rules-body",
	class: "admin-livetv__section-body"
}, pt = { class: "admin-livetv__toolbar" }, mt = {
	key: 0,
	class: "admin-livetv__skel"
}, ht = {
	key: 3,
	class: "admin-livetv__rule-list"
}, gt = { class: "admin-livetv__rule-info" }, _t = { class: "admin-livetv__rule-title" }, vt = { class: "admin-livetv__rule-meta" }, yt = { class: "admin-livetv__field" }, bt = { class: "admin-livetv__field" }, xt = {
	key: 0,
	class: "admin-livetv__field-error",
	role: "alert"
}, St = { class: "admin-livetv__field-row" }, Ct = { class: "admin-livetv__field" }, wt = { class: "admin-livetv__field" }, Tt = { class: "admin-livetv__field-row" }, Et = { class: "admin-livetv__field" }, Dt = { class: "admin-livetv__field" }, Ot = { class: "admin-livetv__field" }, kt = { class: "admin-livetv__field" }, At = {
	key: 0,
	class: "admin-livetv__field-error",
	role: "alert"
}, jt = { class: "admin-livetv__field" }, Mt = ["value"], Nt = { class: "admin-livetv__field" }, Pt = /*#__PURE__*/ ae(/* @__PURE__ */ se({
	__name: "LiveTvPage",
	props: { client: {} },
	setup(ae) {
		let se = ae, Pt = ce("apiBase", ""), Ft = d(() => typeof Pt == "string" ? Pt : Pt?.value ?? ""), T = new n(se.client ?? new t({ baseUrl: Ft.value })), E = r();
		function It(e, t) {
			let n = Math.round((t - e) / 60);
			if (n < 60) return `${n}m`;
			let r = Math.floor(n / 60), i = n % 60;
			return i > 0 ? `${r}h ${i}m` : `${r}h`;
		}
		function Lt(e) {
			return (/* @__PURE__ */ new Date(e * 1e3)).toLocaleDateString();
		}
		function D(e) {
			return (/* @__PURE__ */ new Date(e * 1e3)).toLocaleTimeString([], {
				hour: "2-digit",
				minute: "2-digit"
			});
		}
		function Rt(e) {
			return `${(e / 1024 / 1024).toFixed(1)} MB`;
		}
		function zt(e, t) {
			return `S${String(e ?? 0).padStart(2, "0")}E${String(t ?? 0).padStart(2, "0")}`;
		}
		let O = de({
			tuners: !0,
			guide: !1,
			recordings: !1,
			seriesRules: !1
		});
		function Bt(e) {
			O[e] = !O[e];
		}
		let k = y([]), A = y(null);
		async function j() {
			A.value = null;
			try {
				k.value = await T.listChannels();
			} catch (t) {
				A.value = e(t, "Failed to load channels."), E.error(A.value);
			}
		}
		let Vt = d(() => k.value.map((e) => ({
			value: e.id,
			label: `${e.name} (${e.number})`
		})));
		function Ht(e) {
			let t = k.value.find((t) => t.id === e.channel_id);
			return t ? `${t.name} (${t.number})` : e.channel_id ?? "Any channel";
		}
		let M = y([]), Ut = y(!1), Wt = y(!1), Gt = y(!1), Kt = de({}), N = y(null);
		async function qt() {
			Ut.value = !0, N.value = null;
			try {
				M.value = await T.listTuners(), Wt.value = !0;
			} catch (t) {
				N.value = e(t, "Failed to load tuners."), E.error(N.value);
			} finally {
				Ut.value = !1;
			}
		}
		async function Jt() {
			if (!Gt.value) {
				Gt.value = !0;
				try {
					let e = await T.scanTuners();
					M.value = e, Wt.value = !0, E.success(`Scan complete. Found ${l(e.length, "tuner", "tuners")}.`);
				} catch (t) {
					E.error(e(t, "Tuner scan failed."));
				} finally {
					Gt.value = !1;
				}
			}
		}
		async function Yt(t) {
			if (!Kt[t.tuner_id]) {
				Kt[t.tuner_id] = !0;
				try {
					let e = await T.updateTuner(t.tuner_id, { enabled: !t.enabled });
					M.value = M.value.map((n) => n.tuner_id === t.tuner_id ? {
						...n,
						...e
					} : n);
				} catch (t) {
					E.error(e(t, "Failed to update tuner."));
				} finally {
					Kt[t.tuner_id] = !1;
				}
			}
		}
		let P = y(null);
		async function Xt() {
			let t = P.value;
			if (t) try {
				await T.deleteTuner(t.tuner_id), M.value = M.value.filter((e) => e.tuner_id !== t.tuner_id), E.success("Tuner removed."), P.value = null;
			} catch (t) {
				E.error(e(t, "Failed to delete tuner.")), P.value = null;
			}
		}
		let Zt = d(() => Ut.value ? "Loading…" : M.value.length === 0 ? "No tuners found" : `${l(M.value.length, "tuner", "tuners")} configured`), F = y([]), Qt = y(!1), $t = y(!1), I = y(0), L = y(null), en = y(!1), tn = [
			"Today",
			"+1 Day",
			"+2 Days"
		], R = y(null);
		async function nn(t) {
			Qt.value = !0, R.value = null;
			try {
				let e = Math.floor(Date.now() / 1e3) + t * 86400, n = e + 86400;
				F.value = await T.listGuide({
					from: e,
					to: n
				}), $t.value = !0;
			} catch (t) {
				R.value = e(t, "Failed to load guide."), E.error(R.value);
			} finally {
				Qt.value = !1;
			}
		}
		function rn(e) {
			I.value = e, nn(e);
		}
		function an(e) {
			L.value = L.value === e.id ? null : e.id;
		}
		async function on() {
			if (!en.value) {
				en.value = !0;
				try {
					let e = await T.refreshGuide();
					E.success(`Guide refreshed. ${l(e, "programme", "programmes")} imported.`), await nn(I.value);
				} catch (t) {
					E.error(e(t, "Guide refresh failed."));
				} finally {
					en.value = !1;
				}
			}
		}
		let sn = d(() => Qt.value ? "Loading…" : F.value.length === 0 ? "No programmes" : l(F.value.length, "programme", "programmes")), z = y([]), cn = y(!1), ln = y(!1), B = y("all"), un = [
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
		], dn = y(null);
		function fn(e) {
			dn.value?.querySelectorAll("[role=\"tab\"]")[e]?.focus();
		}
		function pn(e) {
			let t = un.map((e) => ({
				value: e.value,
				label: e.label
			})), n = un.findIndex((e) => e.value === B.value), r;
			switch (e.key) {
				case "ArrowRight":
				case "ArrowDown":
					r = oe(t, n, 1);
					break;
				case "ArrowLeft":
				case "ArrowUp":
					r = oe(t, n, -1);
					break;
				case "Home":
					r = oe(t, -1, 1);
					break;
				case "End":
					r = oe(t, 0, -1);
					break;
				default: return;
			}
			r >= 0 && (e.preventDefault(), B.value = un[r].value, fn(r));
		}
		let V = y(null);
		async function mn() {
			cn.value = !0, V.value = null;
			try {
				z.value = await T.listRecordings(), ln.value = !0;
			} catch (t) {
				V.value = e(t, "Failed to load recordings."), E.error(V.value);
			} finally {
				cn.value = !1;
			}
		}
		let H = y(null);
		async function hn() {
			let t = H.value;
			if (t) try {
				await T.deleteRecording(t.id), z.value = z.value.filter((e) => e.id !== t.id), E.success("Recording deleted."), H.value = null;
			} catch (t) {
				E.error(e(t, "Failed to delete recording.")), H.value = null;
			}
		}
		function gn(e) {
			return e === "completed" ? "success" : e === "failed" ? "warning" : "neutral";
		}
		let _n = d(() => cn.value ? "Loading…" : l(z.value.length, "recording", "recordings")), vn = d(() => B.value === "upcoming" ? "No upcoming recordings." : B.value === "by-series" ? "No series recordings." : "No recordings yet."), yn = y(!1), U = y(""), W = y(""), G = y(""), K = y(""), q = y(""), J = y(""), bn = y(!1);
		async function xn() {
			await j(), U.value = k.value[0]?.id ?? "", W.value = "", G.value = "", K.value = "", q.value = "", J.value = "", yn.value = !0;
		}
		function Sn() {
			yn.value = !1;
		}
		async function Cn() {
			if (!U.value) {
				E.error("Channel is required.");
				return;
			}
			if (!W.value.trim()) {
				E.error("Title is required.");
				return;
			}
			if (!G.value || !K.value || !q.value || !J.value) {
				E.error("Start and end date/time are required.");
				return;
			}
			let t = Math.floor((/* @__PURE__ */ new Date(`${G.value}T${K.value}`)).getTime() / 1e3), n = Math.floor((/* @__PURE__ */ new Date(`${q.value}T${J.value}`)).getTime() / 1e3);
			if (n <= t) E.error("End must be after start.");
			else {
				bn.value = !0;
				try {
					let e = await T.createRecording({
						channel_id: U.value,
						start_time: t,
						end_time: n,
						title: W.value.trim()
					});
					z.value = [...z.value, e], E.success("Recording scheduled."), Sn();
				} catch (t) {
					E.error(e(t, "Failed to schedule recording."));
				} finally {
					bn.value = !1;
				}
			}
		}
		let Y = y([]), wn = y(!1), Tn = y(!1), X = y(null);
		async function En() {
			wn.value = !0, X.value = null;
			try {
				Y.value = await T.listSeriesRules(), Tn.value = !0;
			} catch (t) {
				X.value = e(t, "Failed to load series rules."), E.error(X.value);
			} finally {
				wn.value = !1;
			}
		}
		let Z = y(null);
		async function Dn() {
			let t = Z.value;
			if (t) try {
				await T.deleteSeriesRule(t.id), Y.value = Y.value.filter((e) => e.id !== t.id), E.success("Series rule deleted."), Z.value = null;
			} catch (t) {
				E.error(e(t, "Failed to delete rule.")), Z.value = null;
			}
		}
		let On = d(() => wn.value ? "Loading…" : l(Y.value.length, "rule", "rules")), kn = y(!1), Q = y(""), $ = y(""), An = y("space"), jn = y(3), Mn = y(!1), Nn = [{
			value: "space",
			label: "Until space needed"
		}, {
			value: "forever",
			label: "Forever"
		}];
		async function Pn() {
			await j(), Q.value = "", $.value = k.value[0]?.id ?? "", An.value = "space", jn.value = 3, kn.value = !0;
		}
		function Fn() {
			kn.value = !1;
		}
		async function In() {
			if (!Q.value.trim()) E.error("Title pattern is required.");
			else if (!$.value) E.error("Channel is required.");
			else {
				Mn.value = !0;
				try {
					let e = await T.createSeriesRule({
						series_id: `local-${Date.now()}`,
						channel_id: $.value,
						title: Q.value.trim(),
						priority: jn.value,
						keep_until: An.value
					});
					Y.value = [...Y.value, e], E.success("Series rule created."), Fn();
				} catch (t) {
					E.error(e(t, "Failed to create rule."));
				} finally {
					Mn.value = !1;
				}
			}
		}
		return pe(() => O.tuners, (e) => {
			e && !Wt.value && qt();
		}, { immediate: !0 }), pe(() => O.guide, (e) => {
			e && !$t.value && nn(I.value);
		}), pe(() => O.recordings, (e) => {
			e && !ln.value && mn();
		}), pe(() => O.seriesRules, (e) => {
			e && !Tn.value && (En(), j());
		}), ue(() => {}), (e, t) => (v(), m("section", ge, [
			t[73] ||= h("header", { class: "admin-livetv__head" }, [h("h1", {
				id: "livetv-heading",
				class: "admin-livetv__title"
			}, "Live TV / DVR")], -1),
			_(ee, {
				links: fe(te).livetv.links,
				details: fe(te).livetv.details
			}, {
				default: C(() => [...t[23] ||= [
					g(" Set up over-the-air or IPTV channels and record them. In ", -1),
					h("strong", null, "Tuners", -1),
					g(", ", -1),
					h("strong", null, "Scan for Tuners", -1),
					g(" finds devices on your network, which you can then enable or remove. The ", -1),
					h("strong", null, "Guide", -1),
					g(" shows what’s on — pick a day and ", -1),
					h("strong", null, "Refresh Guide", -1),
					g(" to update listings. ", -1),
					h("strong", null, "Recordings", -1),
					g(" lists what’s scheduled or captured (", -1),
					h("strong", null, "Schedule recording", -1),
					g(" adds one manually), and ", -1),
					h("strong", null, "Series Rules", -1),
					g(" stores a per-show rule — see below before relying on it. ", -1)
				]]),
				_: 1
			}, 8, ["links", "details"]),
			h("section", _e, [h("button", {
				type: "button",
				class: "admin-livetv__section-header",
				"aria-expanded": O.tuners,
				"aria-controls": "livetv-tuners-body",
				onClick: t[0] ||= (e) => Bt("tuners")
			}, [h("span", ye, [
				_(c, {
					name: "tv",
					class: "admin-livetv__section-icon"
				}),
				t[24] ||= h("h2", {
					id: "livetv-tuners-heading",
					class: "admin-livetv__section-title"
				}, "Tuners", -1),
				_(c, {
					name: O.tuners ? "chevron-up" : "chevron-down",
					class: "admin-livetv__chevron"
				}, null, 8, ["name"])
			]), h("span", be, x(Zt.value), 1)], 8, ve), O.tuners ? (v(), m("div", xe, [h("div", Se, [_(a, {
				variant: "solid",
				size: "sm",
				"left-icon": "monitor",
				loading: Gt.value,
				onClick: Jt
			}, {
				default: C(() => [...t[25] ||= [g(" Scan for Tuners ", -1)]]),
				_: 1
			}, 8, ["loading"])]), Ut.value ? (v(), m("div", Ce, [_(ie, {
				variant: "text",
				lines: 3
			})])) : N.value ? (v(), f(s, {
				key: 1,
				icon: "alert",
				title: "Couldn’t load tuners",
				description: N.value
			}, {
				actions: C(() => [_(a, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: qt
				}, {
					default: C(() => [...t[26] ||= [g("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : M.value.length === 0 ? (v(), f(s, {
				key: 2,
				icon: "tv",
				title: "No tuners found",
				description: "Scan for Tuners to discover HDHomeRun devices on your network."
			})) : (v(), m("div", we, [(v(!0), m(u, null, b(M.value, (e) => (v(), m("article", {
				key: e.tuner_id,
				class: "admin-livetv__card"
			}, [
				h("div", Te, [h("span", Ee, [_(i, { tone: e.type === "HDHomeRun" ? "accent" : "info" }, {
					default: C(() => [g(x(e.type), 1)]),
					_: 2
				}, 1032, ["tone"]), h("span", De, x(e.name), 1)]), _(i, { tone: e.enabled ? "success" : "neutral" }, {
					default: C(() => [g(x(e.enabled ? "Enabled" : "Disabled"), 1)]),
					_: 2
				}, 1032, ["tone"])]),
				h("dl", Oe, [
					t[30] ||= h("dt", null, "Host", -1),
					h("dd", null, x(e.host) + ":" + x(e.port), 1),
					e.device_id ? (v(), m(u, { key: 0 }, [t[27] ||= h("dt", null, "Device ID", -1), h("dd", null, x(e.device_id), 1)], 64)) : p("", !0),
					e.last_seen ? (v(), m(u, { key: 1 }, [t[28] ||= h("dt", null, "Last Seen", -1), h("dd", null, x(new Date(e.last_seen).toLocaleString()), 1)], 64)) : p("", !0),
					e.status ? (v(), m(u, { key: 2 }, [t[29] ||= h("dt", null, "Status", -1), h("dd", null, x(e.status), 1)], 64)) : p("", !0)
				]),
				h("div", ke, [_(re, {
					"model-value": !!e.enabled,
					disabled: Kt[e.tuner_id],
					label: e.enabled ? "Enabled" : "Disabled",
					"onUpdate:modelValue": (t) => Yt(e)
				}, null, 8, [
					"model-value",
					"disabled",
					"label",
					"onUpdate:modelValue"
				]), _(a, {
					variant: "ghost",
					size: "sm",
					"aria-label": `Remove tuner ${e.name}`,
					onClick: (t) => P.value = e
				}, {
					default: C(() => [...t[31] ||= [g(" Remove ", -1)]]),
					_: 1
				}, 8, ["aria-label", "onClick"])])
			]))), 128))]))])) : p("", !0)]),
			h("section", Ae, [h("button", {
				type: "button",
				class: "admin-livetv__section-header",
				"aria-expanded": O.guide,
				"aria-controls": "livetv-guide-body",
				onClick: t[1] ||= (e) => Bt("guide")
			}, [h("span", Me, [
				_(c, {
					name: "calendar",
					class: "admin-livetv__section-icon"
				}),
				t[32] ||= h("h2", {
					id: "livetv-guide-heading",
					class: "admin-livetv__section-title"
				}, "Guide / EPG", -1),
				_(c, {
					name: O.guide ? "chevron-up" : "chevron-down",
					class: "admin-livetv__chevron"
				}, null, 8, ["name"])
			]), h("span", Ne, x(sn.value), 1)], 8, je), O.guide ? (v(), m("div", Pe, [h("div", Fe, [h("div", Ie, [(v(), m(u, null, b(tn, (e, t) => h("button", {
				key: e,
				type: "button",
				class: le(["admin-livetv__seg-btn", { "is-active": I.value === t }]),
				"aria-pressed": I.value === t,
				onClick: (e) => rn(t)
			}, x(e), 11, Le)), 64))]), _(a, {
				variant: "outline",
				size: "sm",
				"left-icon": "rewind",
				loading: en.value,
				onClick: on
			}, {
				default: C(() => [...t[33] ||= [g(" Refresh Guide ", -1)]]),
				_: 1
			}, 8, ["loading"])]), Qt.value ? (v(), m("div", Re, [_(ie, {
				variant: "text",
				lines: 4
			})])) : R.value ? (v(), f(s, {
				key: 1,
				icon: "alert",
				title: "Couldn’t load guide",
				description: R.value
			}, {
				actions: C(() => [_(a, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: t[2] ||= (e) => nn(I.value)
				}, {
					default: C(() => [...t[34] ||= [g("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : F.value.length === 0 ? (v(), f(s, {
				key: 2,
				icon: "calendar",
				title: "No programmes",
				description: "No programmes listed for this date. Try a different day or refresh the guide."
			})) : (v(), m("div", ze, [(v(!0), m(u, null, b(F.value, (e) => (v(), m("div", {
				key: e.id,
				class: le(["admin-livetv__program", { "is-selected": L.value === e.id }]),
				role: "button",
				tabindex: "0",
				"aria-pressed": L.value === e.id,
				"aria-label": `${e.title}, ${D(e.start_time)} to ${D(e.end_time)}`,
				onClick: (t) => an(e),
				onKeydown: [me(he((t) => an(e), ["prevent"]), ["enter"]), me(he((t) => an(e), ["prevent"]), ["space"])]
			}, [
				h("div", Ve, x(D(e.start_time)) + " – " + x(D(e.end_time)), 1),
				h("div", He, x(e.title), 1),
				e.description && L.value !== e.id ? (v(), m("p", Ue, x(e.description.slice(0, 100)) + x(e.description.length > 100 ? "…" : ""), 1)) : p("", !0),
				L.value === e.id ? (v(), m("div", We, [e.description ? (v(), m("p", Ge, x(e.description), 1)) : p("", !0), h("div", Ke, [
					e.rating ? (v(), f(i, {
						key: 0,
						tone: "neutral"
					}, {
						default: C(() => [g("Rating: " + x(e.rating), 1)]),
						_: 2
					}, 1024)) : p("", !0),
					e.season ? (v(), f(i, {
						key: 1,
						tone: "info"
					}, {
						default: C(() => [g(x(zt(e.season, e.episode)), 1)]),
						_: 2
					}, 1024)) : p("", !0),
					e.year ? (v(), f(i, {
						key: 2,
						tone: "neutral"
					}, {
						default: C(() => [g(x(e.year), 1)]),
						_: 2
					}, 1024)) : p("", !0)
				])])) : p("", !0)
			], 42, Be))), 128))]))])) : p("", !0)]),
			h("section", qe, [h("button", {
				type: "button",
				class: "admin-livetv__section-header",
				"aria-expanded": O.recordings,
				"aria-controls": "livetv-recordings-body",
				onClick: t[3] ||= (e) => Bt("recordings")
			}, [h("span", Ye, [
				_(c, {
					name: "film",
					class: "admin-livetv__section-icon"
				}),
				t[35] ||= h("h2", {
					id: "livetv-recordings-heading",
					class: "admin-livetv__section-title"
				}, "Recordings", -1),
				_(c, {
					name: O.recordings ? "chevron-up" : "chevron-down",
					class: "admin-livetv__chevron"
				}, null, 8, ["name"])
			]), h("span", Xe, x(_n.value), 1)], 8, Je), O.recordings ? (v(), m("div", Ze, [h("div", Qe, [h("div", {
				ref_key: "recTablistEl",
				ref: dn,
				class: "admin-livetv__segmented",
				role: "tablist",
				"aria-label": "Recording filter",
				onKeydown: pn
			}, [(v(), m(u, null, b(un, (e) => h("button", {
				id: `rec-tab-${e.value}`,
				key: e.value,
				type: "button",
				role: "tab",
				class: le(["admin-livetv__seg-btn", { "is-active": B.value === e.value }]),
				"aria-selected": B.value === e.value,
				"aria-controls": `rec-panel-${e.value}`,
				tabindex: B.value === e.value ? 0 : -1,
				onClick: (t) => B.value = e.value
			}, x(e.label), 11, $e)), 64))], 544), _(a, {
				variant: "solid",
				size: "sm",
				"left-icon": "plus",
				onClick: xn
			}, {
				default: C(() => [...t[36] ||= [g(" Schedule recording ", -1)]]),
				_: 1
			})]), h("div", {
				id: `rec-panel-${B.value}`,
				role: "tabpanel",
				"aria-labelledby": `rec-tab-${B.value}`
			}, [cn.value ? (v(), m("div", tt, [_(ie, {
				variant: "text",
				lines: 3
			})])) : V.value ? (v(), f(s, {
				key: 1,
				icon: "alert",
				title: "Couldn’t load recordings",
				description: V.value
			}, {
				actions: C(() => [_(a, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: mn
				}, {
					default: C(() => [...t[37] ||= [g("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : z.value.length === 0 ? (v(), f(s, {
				key: 2,
				icon: "film",
				title: "No recordings",
				description: vn.value
			}, null, 8, ["description"])) : (v(), m("div", nt, [(v(!0), m(u, null, b(z.value, (e) => (v(), m("article", {
				key: e.id,
				class: "admin-livetv__card"
			}, [
				h("div", rt, [h("span", it, x(e.program_title ?? "Untitled"), 1), e.status ? (v(), f(i, {
					key: 0,
					tone: gn(e.status)
				}, {
					default: C(() => [g(x(e.status), 1)]),
					_: 2
				}, 1032, ["tone"])) : p("", !0)]),
				h("div", at, [
					h("span", null, x(e.channel_name ?? e.channel_id), 1),
					h("span", null, x(Lt(e.start_time)) + " · " + x(D(e.start_time)) + " – " + x(D(e.end_time)), 1),
					h("span", null, x(It(e.start_time, e.end_time)), 1),
					e.size ? (v(), m("span", ot, x(Rt(e.size)), 1)) : p("", !0)
				]),
				h("div", st, [_(a, {
					variant: "ghost",
					size: "sm",
					"aria-label": `Delete recording ${e.program_title ?? e.id}`,
					onClick: (t) => H.value = e
				}, {
					default: C(() => [...t[38] ||= [g(" Delete ", -1)]]),
					_: 1
				}, 8, ["aria-label", "onClick"])])
			]))), 128))]))], 8, et)])) : p("", !0)]),
			h("section", ct, [h("button", {
				type: "button",
				class: "admin-livetv__section-header",
				"aria-expanded": O.seriesRules,
				"aria-controls": "livetv-rules-body",
				onClick: t[4] ||= (e) => Bt("seriesRules")
			}, [h("span", ut, [
				_(c, {
					name: "list",
					class: "admin-livetv__section-icon"
				}),
				t[39] ||= h("h2", {
					id: "livetv-rules-heading",
					class: "admin-livetv__section-title"
				}, "Series Rules", -1),
				_(c, {
					name: O.seriesRules ? "chevron-up" : "chevron-down",
					class: "admin-livetv__chevron"
				}, null, 8, ["name"])
			]), h("span", dt, x(On.value), 1)], 8, lt), O.seriesRules ? (v(), m("div", ft, [h("div", pt, [_(a, {
				variant: "solid",
				size: "sm",
				"left-icon": "plus",
				onClick: Pn
			}, {
				default: C(() => [...t[40] ||= [g("Add Rule", -1)]]),
				_: 1
			})]), wn.value ? (v(), m("div", mt, [_(ie, {
				variant: "text",
				lines: 3
			})])) : X.value ? (v(), f(s, {
				key: 1,
				icon: "alert",
				title: "Couldn’t load series rules",
				description: X.value
			}, {
				actions: C(() => [_(a, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: En
				}, {
					default: C(() => [...t[41] ||= [g("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : Y.value.length === 0 ? (v(), f(s, {
				key: 2,
				icon: "list",
				title: "No series rules",
				description: "Add a rule to automatically record programmes by title pattern."
			})) : (v(), m("div", ht, [(v(!0), m(u, null, b(Y.value, (e) => (v(), m("article", {
				key: e.id,
				class: "admin-livetv__rule"
			}, [h("div", gt, [h("span", _t, x(e.title_pattern), 1), h("div", vt, [
				h("span", null, x(Ht(e)), 1),
				e.priority ? (v(), f(i, {
					key: 0,
					tone: "info"
				}, {
					default: C(() => [g("Priority " + x(e.priority), 1)]),
					_: 2
				}, 1024)) : p("", !0),
				e.keep_until ? (v(), f(i, {
					key: 1,
					tone: "neutral"
				}, {
					default: C(() => [g("Keep: " + x(e.keep_until), 1)]),
					_: 2
				}, 1024)) : p("", !0)
			])]), _(a, {
				variant: "ghost",
				size: "sm",
				"aria-label": `Delete series rule ${e.title_pattern}`,
				onClick: (t) => Z.value = e
			}, {
				default: C(() => [...t[42] ||= [g(" Delete ", -1)]]),
				_: 1
			}, 8, ["aria-label", "onClick"])]))), 128))]))])) : p("", !0)]),
			_(o, {
				modelValue: yn.value,
				"onUpdate:modelValue": t[11] ||= (e) => yn.value = e,
				title: "Schedule recording",
				onClose: Sn
			}, {
				footer: C(() => [_(a, {
					variant: "ghost",
					size: "sm",
					onClick: Sn
				}, {
					default: C(() => [...t[50] ||= [g("Cancel", -1)]]),
					_: 1
				}), _(a, {
					variant: "solid",
					size: "sm",
					loading: bn.value,
					onClick: Cn
				}, {
					default: C(() => [...t[51] ||= [g(" Schedule recording ", -1)]]),
					_: 1
				}, 8, ["loading"])]),
				default: C(() => [h("form", {
					class: "admin-livetv__form",
					onSubmit: he(Cn, ["prevent"])
				}, [
					h("label", yt, [t[43] ||= h("span", { class: "admin-livetv__label" }, "Title", -1), w(h("input", {
						"onUpdate:modelValue": t[5] ||= (e) => W.value = e,
						type: "text",
						class: "admin-livetv__input",
						placeholder: "e.g. News at Six"
					}, null, 512), [[S, W.value]])]),
					h("label", bt, [
						t[45] ||= h("span", { class: "admin-livetv__label" }, "Channel", -1),
						_(ne, {
							modelValue: U.value,
							"onUpdate:modelValue": t[6] ||= (e) => U.value = e,
							options: Vt.value,
							label: "Channel",
							placeholder: "Select a channel"
						}, null, 8, ["modelValue", "options"]),
						A.value ? (v(), m("span", xt, [g(x(A.value) + " ", 1), _(a, {
							variant: "solid",
							size: "sm",
							"left-icon": "rewind",
							onClick: j
						}, {
							default: C(() => [...t[44] ||= [g("Retry", -1)]]),
							_: 1
						})])) : p("", !0)
					]),
					h("div", St, [h("label", Ct, [t[46] ||= h("span", { class: "admin-livetv__label" }, "Start Date", -1), w(h("input", {
						"onUpdate:modelValue": t[7] ||= (e) => G.value = e,
						type: "date",
						class: "admin-livetv__input"
					}, null, 512), [[S, G.value]])]), h("label", wt, [t[47] ||= h("span", { class: "admin-livetv__label" }, "Start Time", -1), w(h("input", {
						"onUpdate:modelValue": t[8] ||= (e) => K.value = e,
						type: "time",
						class: "admin-livetv__input"
					}, null, 512), [[S, K.value]])])]),
					h("div", Tt, [h("label", Et, [t[48] ||= h("span", { class: "admin-livetv__label" }, "End Date", -1), w(h("input", {
						"onUpdate:modelValue": t[9] ||= (e) => q.value = e,
						type: "date",
						class: "admin-livetv__input"
					}, null, 512), [[S, q.value]])]), h("label", Dt, [t[49] ||= h("span", { class: "admin-livetv__label" }, "End Time", -1), w(h("input", {
						"onUpdate:modelValue": t[10] ||= (e) => J.value = e,
						type: "time",
						class: "admin-livetv__input"
					}, null, 512), [[S, J.value]])])])
				], 32)]),
				_: 1
			}, 8, ["modelValue"]),
			_(o, {
				modelValue: kn.value,
				"onUpdate:modelValue": t[16] ||= (e) => kn.value = e,
				title: "Add series rule",
				onClose: Fn
			}, {
				footer: C(() => [_(a, {
					variant: "ghost",
					size: "sm",
					onClick: Fn
				}, {
					default: C(() => [...t[59] ||= [g("Cancel", -1)]]),
					_: 1
				}), _(a, {
					variant: "solid",
					size: "sm",
					loading: Mn.value,
					onClick: In
				}, {
					default: C(() => [...t[60] ||= [g("Add Rule", -1)]]),
					_: 1
				}, 8, ["loading"])]),
				default: C(() => [h("form", {
					class: "admin-livetv__form",
					onSubmit: he(In, ["prevent"])
				}, [
					h("label", Ot, [
						t[52] ||= h("span", { class: "admin-livetv__label" }, "Title Pattern", -1),
						w(h("input", {
							"onUpdate:modelValue": t[12] ||= (e) => Q.value = e,
							type: "text",
							class: "admin-livetv__input",
							placeholder: "e.g. News% or The Simpsons"
						}, null, 512), [[S, Q.value]]),
						t[53] ||= h("span", { class: "admin-livetv__hint" }, " Use % as a wildcard, e.g. \"News%\" matches all programmes starting with News. ", -1)
					]),
					h("label", kt, [
						t[55] ||= h("span", { class: "admin-livetv__label" }, "Channel", -1),
						_(ne, {
							modelValue: $.value,
							"onUpdate:modelValue": t[13] ||= (e) => $.value = e,
							options: Vt.value,
							label: "Channel",
							placeholder: "Select a channel"
						}, null, 8, ["modelValue", "options"]),
						A.value ? (v(), m("span", At, [g(x(A.value) + " ", 1), _(a, {
							variant: "solid",
							size: "sm",
							"left-icon": "rewind",
							onClick: j
						}, {
							default: C(() => [...t[54] ||= [g("Retry", -1)]]),
							_: 1
						})])) : p("", !0)
					]),
					h("label", jt, [
						t[56] ||= h("span", { class: "admin-livetv__label" }, "Priority (1–5)", -1),
						h("input", {
							value: jn.value,
							type: "number",
							class: "admin-livetv__input",
							min: "1",
							max: "5",
							onInput: t[14] ||= (e) => jn.value = Number(e.target.value)
						}, null, 40, Mt),
						t[57] ||= h("span", { class: "admin-livetv__hint" }, "Higher priority recordings are scheduled first.", -1)
					]),
					h("label", Nt, [t[58] ||= h("span", { class: "admin-livetv__label" }, "Keep Until", -1), _(ne, {
						modelValue: An.value,
						"onUpdate:modelValue": t[15] ||= (e) => An.value = e,
						options: Nn,
						label: "Keep until"
					}, null, 8, ["modelValue"])])
				], 32)]),
				_: 1
			}, 8, ["modelValue"]),
			_(o, {
				"model-value": P.value !== null,
				title: "Remove tuner",
				size: "sm",
				"onUpdate:modelValue": t[18] ||= (e) => P.value = null
			}, {
				footer: C(() => [_(a, {
					variant: "ghost",
					size: "sm",
					onClick: t[17] ||= (e) => P.value = null
				}, {
					default: C(() => [...t[63] ||= [g("Cancel", -1)]]),
					_: 1
				}), _(a, {
					variant: "danger",
					size: "sm",
					onClick: Xt
				}, {
					default: C(() => [...t[64] ||= [g("Remove", -1)]]),
					_: 1
				})]),
				default: C(() => [h("p", null, [
					t[61] ||= g("Remove tuner ", -1),
					h("strong", null, x(P.value?.name), 1),
					t[62] ||= g("? This cannot be undone.", -1)
				])]),
				_: 1
			}, 8, ["model-value"]),
			_(o, {
				"model-value": H.value !== null,
				title: "Delete recording",
				size: "sm",
				"onUpdate:modelValue": t[20] ||= (e) => H.value = null
			}, {
				footer: C(() => [_(a, {
					variant: "ghost",
					size: "sm",
					onClick: t[19] ||= (e) => H.value = null
				}, {
					default: C(() => [...t[67] ||= [g("Cancel", -1)]]),
					_: 1
				}), _(a, {
					variant: "danger",
					size: "sm",
					onClick: hn
				}, {
					default: C(() => [...t[68] ||= [g("Delete", -1)]]),
					_: 1
				})]),
				default: C(() => [h("p", null, [
					t[65] ||= g(" Delete recording ", -1),
					h("strong", null, x(H.value?.program_title ?? H.value?.id), 1),
					t[66] ||= g("? ", -1)
				])]),
				_: 1
			}, 8, ["model-value"]),
			_(o, {
				"model-value": Z.value !== null,
				title: "Delete series rule",
				size: "sm",
				"onUpdate:modelValue": t[22] ||= (e) => Z.value = null
			}, {
				footer: C(() => [_(a, {
					variant: "ghost",
					size: "sm",
					onClick: t[21] ||= (e) => Z.value = null
				}, {
					default: C(() => [...t[71] ||= [g("Cancel", -1)]]),
					_: 1
				}), _(a, {
					variant: "danger",
					size: "sm",
					onClick: Dn
				}, {
					default: C(() => [...t[72] ||= [g("Delete", -1)]]),
					_: 1
				})]),
				default: C(() => [h("p", null, [
					t[69] ||= g("Delete series rule ", -1),
					h("strong", null, x(Z.value?.title_pattern), 1),
					t[70] ||= g("?", -1)
				])]),
				_: 1
			}, 8, ["model-value"])
		]));
	}
}), [["__scopeId", "data-v-83b46fc6"]]);
export { Pt as default };

//# sourceMappingURL=LiveTvPage-CGw--Y8W.js.map