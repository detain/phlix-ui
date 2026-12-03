import { F as e, t } from "./client-BWfrGOLT.js";
import { t as n } from "./liveTv-BA48Nn3M.js";
import { t as r } from "./useToastStore-C4gUSEOn.js";
import { t as ee } from "./useSequencedFetch-0ec7MUMi.js";
import { t as i } from "./Badge-DFbUExY4.js";
import { t as te } from "./PageHint-7S_d7nxC.js";
import { t as ne } from "./helpLinks-3xhEuW25.js";
import { t as a } from "./Button-Cw7aBDq5.js";
import { t as o } from "./Modal-DLTjSKBY.js";
import { t as re } from "./Select-DOecifi6.js";
import { t as ie } from "./Switch-BfBVqF_w.js";
import { t as ae } from "./Skeleton-D_aTkTGr.js";
import { t as s } from "./EmptyState-Cz57Fqfn.js";
import { c, d as l, f as oe } from "./messages-Ca6dwCDv.js";
import { n as se } from "./listbox-Dr6NFVBJ.js";
import { Fragment as u, computed as d, createBlock as f, createCommentVNode as p, createElementBlock as m, createElementVNode as h, createTextVNode as g, createVNode as _, defineComponent as ce, inject as le, normalizeClass as ue, onMounted as de, openBlock as v, reactive as fe, ref as y, renderList as b, toDisplayString as x, unref as pe, vModelText as S, watch as me, withCtx as C, withDirectives as w, withKeys as he, withModifiers as ge } from "vue";
// src/pages/admin/LiveTvPage.vue?vue&type=script&setup=true&lang.ts
var _e = {
	class: "admin-livetv",
	"aria-labelledby": "livetv-heading"
}, ve = {
	class: "admin-livetv__section",
	"aria-labelledby": "livetv-tuners-heading"
}, ye = ["aria-expanded"], be = { class: "admin-livetv__section-title-row" }, xe = { class: "admin-livetv__section-summary" }, Se = {
	key: 0,
	id: "livetv-tuners-body",
	class: "admin-livetv__section-body"
}, Ce = { class: "admin-livetv__toolbar" }, we = {
	key: 0,
	class: "admin-livetv__skel"
}, Te = {
	key: 3,
	class: "admin-livetv__card-grid"
}, Ee = { class: "admin-livetv__card-head" }, De = { class: "admin-livetv__card-title-row" }, Oe = { class: "admin-livetv__card-name" }, ke = { class: "admin-livetv__dl" }, Ae = { class: "admin-livetv__card-actions" }, je = {
	class: "admin-livetv__section",
	"aria-labelledby": "livetv-guide-heading"
}, Me = ["aria-expanded"], Ne = { class: "admin-livetv__section-title-row" }, Pe = { class: "admin-livetv__section-summary" }, Fe = {
	key: 0,
	id: "livetv-guide-body",
	class: "admin-livetv__section-body"
}, Ie = { class: "admin-livetv__toolbar" }, Le = {
	class: "admin-livetv__segmented",
	role: "group",
	"aria-label": "Guide date"
}, Re = ["aria-pressed", "onClick"], ze = {
	key: 0,
	class: "admin-livetv__skel"
}, Be = {
	key: 3,
	class: "admin-livetv__guide-grid"
}, Ve = [
	"aria-pressed",
	"aria-label",
	"onClick",
	"onKeydown"
], He = { class: "admin-livetv__program-time" }, Ue = { class: "admin-livetv__program-title" }, We = {
	key: 0,
	class: "admin-livetv__program-desc"
}, Ge = {
	key: 1,
	class: "admin-livetv__program-expanded"
}, Ke = {
	key: 0,
	class: "admin-livetv__program-full-desc"
}, qe = { class: "admin-livetv__program-meta" }, Je = {
	class: "admin-livetv__section",
	"aria-labelledby": "livetv-recordings-heading"
}, Ye = ["aria-expanded"], Xe = { class: "admin-livetv__section-title-row" }, Ze = { class: "admin-livetv__section-summary" }, Qe = {
	key: 0,
	id: "livetv-recordings-body",
	class: "admin-livetv__section-body"
}, $e = { class: "admin-livetv__toolbar" }, et = [
	"id",
	"aria-selected",
	"aria-controls",
	"tabindex",
	"onClick"
], tt = ["id", "aria-labelledby"], nt = {
	key: 0,
	class: "admin-livetv__skel"
}, rt = {
	key: 3,
	class: "admin-livetv__rec-list"
}, it = { class: "admin-livetv__card-head" }, at = { class: "admin-livetv__card-name" }, ot = { class: "admin-livetv__rec-meta" }, st = { key: 0 }, ct = { class: "admin-livetv__card-actions" }, lt = {
	class: "admin-livetv__section",
	"aria-labelledby": "livetv-rules-heading"
}, ut = ["aria-expanded"], dt = { class: "admin-livetv__section-title-row" }, ft = { class: "admin-livetv__section-summary" }, pt = {
	key: 0,
	id: "livetv-rules-body",
	class: "admin-livetv__section-body"
}, mt = { class: "admin-livetv__toolbar" }, ht = {
	key: 0,
	class: "admin-livetv__skel"
}, gt = {
	key: 3,
	class: "admin-livetv__rule-list"
}, _t = { class: "admin-livetv__rule-info" }, vt = { class: "admin-livetv__rule-title" }, yt = { class: "admin-livetv__rule-meta" }, bt = { class: "admin-livetv__field" }, xt = { class: "admin-livetv__field" }, St = {
	key: 0,
	class: "admin-livetv__field-error",
	role: "alert"
}, Ct = { class: "admin-livetv__field-row" }, wt = { class: "admin-livetv__field" }, Tt = { class: "admin-livetv__field" }, Et = { class: "admin-livetv__field-row" }, Dt = { class: "admin-livetv__field" }, Ot = { class: "admin-livetv__field" }, kt = { class: "admin-livetv__field" }, At = { class: "admin-livetv__field" }, jt = {
	key: 0,
	class: "admin-livetv__field-error",
	role: "alert"
}, Mt = { class: "admin-livetv__field" }, Nt = ["value"], Pt = { class: "admin-livetv__field" }, Ft = /*#__PURE__*/ oe(/* @__PURE__ */ ce({
	__name: "LiveTvPage",
	props: { client: {} },
	setup(oe) {
		let ce = oe, Ft = le("apiBase", ""), It = d(() => typeof Ft == "string" ? Ft : Ft?.value ?? ""), T = new n(ce.client ?? new t({ baseUrl: It.value })), E = r();
		function Lt(e, t) {
			let n = Math.round((t - e) / 60);
			if (n < 60) return `${n}m`;
			let r = Math.floor(n / 60), ee = n % 60;
			return ee > 0 ? `${r}h ${ee}m` : `${r}h`;
		}
		function Rt(e) {
			return (/* @__PURE__ */ new Date(e * 1e3)).toLocaleDateString();
		}
		function D(e) {
			return (/* @__PURE__ */ new Date(e * 1e3)).toLocaleTimeString([], {
				hour: "2-digit",
				minute: "2-digit"
			});
		}
		function zt(e) {
			return `${(e / 1024 / 1024).toFixed(1)} MB`;
		}
		function Bt(e, t) {
			return `S${String(e ?? 0).padStart(2, "0")}E${String(t ?? 0).padStart(2, "0")}`;
		}
		let O = fe({
			tuners: !0,
			guide: !1,
			recordings: !1,
			seriesRules: !1
		});
		function Vt(e) {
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
		let Ht = d(() => k.value.map((e) => ({
			value: e.id,
			label: `${e.name} (${e.number})`
		})));
		function Ut(e) {
			let t = k.value.find((t) => t.id === e.channel_id);
			return t ? `${t.name} (${t.number})` : e.channel_id ?? "Any channel";
		}
		let M = y([]), Wt = y(!1), Gt = y(!1), Kt = y(!1), qt = fe({}), N = y(null);
		async function Jt() {
			Wt.value = !0, N.value = null;
			try {
				M.value = await T.listTuners(), Gt.value = !0;
			} catch (t) {
				N.value = e(t, "Failed to load tuners."), E.error(N.value);
			} finally {
				Wt.value = !1;
			}
		}
		async function Yt() {
			if (!Kt.value) {
				Kt.value = !0;
				try {
					let e = await T.scanTuners();
					M.value = e, Gt.value = !0, E.success(`Scan complete. Found ${c(e.length, "tuner", "tuners")}.`);
				} catch (t) {
					E.error(e(t, "Tuner scan failed."));
				} finally {
					Kt.value = !1;
				}
			}
		}
		async function Xt(t) {
			if (!qt[t.tuner_id]) {
				qt[t.tuner_id] = !0;
				try {
					let e = await T.updateTuner(t.tuner_id, { enabled: !t.enabled });
					M.value = M.value.map((n) => n.tuner_id === t.tuner_id ? {
						...n,
						...e
					} : n);
				} catch (t) {
					E.error(e(t, "Failed to update tuner."));
				} finally {
					qt[t.tuner_id] = !1;
				}
			}
		}
		let P = y(null);
		async function Zt() {
			let t = P.value;
			if (t) try {
				await T.deleteTuner(t.tuner_id), M.value = M.value.filter((e) => e.tuner_id !== t.tuner_id), E.success("Tuner removed."), P.value = null;
			} catch (t) {
				E.error(e(t, "Failed to delete tuner.")), P.value = null;
			}
		}
		let Qt = d(() => Wt.value ? "Loading…" : M.value.length === 0 ? "No tuners found" : `${c(M.value.length, "tuner", "tuners")} configured`), F = y([]), $t = y(!1), en = y(!1), I = y(0), L = y(null), tn = y(!1), nn = [
			"Today",
			"+1 Day",
			"+2 Days"
		], R = y(null), rn = ee();
		async function an(t) {
			$t.value = !0, R.value = null;
			let n = Math.floor(Date.now() / 1e3) + t * 86400, r = n + 86400;
			await rn.run(() => T.listGuide({
				from: n,
				to: r
			}), {
				apply: (e) => {
					F.value = e, en.value = !0;
				},
				fail: (t) => {
					R.value = e(t, "Failed to load guide."), E.error(R.value);
				},
				settle: () => {
					$t.value = !1;
				}
			});
		}
		function on(e) {
			I.value = e, an(e);
		}
		function sn(e) {
			L.value = L.value === e.id ? null : e.id;
		}
		async function cn() {
			if (!tn.value) {
				tn.value = !0;
				try {
					let e = await T.refreshGuide();
					E.success(`Guide refreshed. ${c(e, "programme", "programmes")} imported.`), await an(I.value);
				} catch (t) {
					E.error(e(t, "Guide refresh failed."));
				} finally {
					tn.value = !1;
				}
			}
		}
		let ln = d(() => $t.value ? "Loading…" : F.value.length === 0 ? "No programmes" : c(F.value.length, "programme", "programmes")), z = y([]), un = y(!1), dn = y(!1), B = y("all"), fn = [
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
		], pn = y(null);
		function mn(e) {
			pn.value?.querySelectorAll("[role=\"tab\"]")[e]?.focus();
		}
		function hn(e) {
			let t = fn.map((e) => ({
				value: e.value,
				label: e.label
			})), n = fn.findIndex((e) => e.value === B.value), r;
			switch (e.key) {
				case "ArrowRight":
				case "ArrowDown":
					r = se(t, n, 1);
					break;
				case "ArrowLeft":
				case "ArrowUp":
					r = se(t, n, -1);
					break;
				case "Home":
					r = se(t, -1, 1);
					break;
				case "End":
					r = se(t, 0, -1);
					break;
				default: return;
			}
			r >= 0 && (e.preventDefault(), B.value = fn[r].value, mn(r));
		}
		let V = y(null);
		async function gn() {
			un.value = !0, V.value = null;
			try {
				z.value = await T.listRecordings(), dn.value = !0;
			} catch (t) {
				V.value = e(t, "Failed to load recordings."), E.error(V.value);
			} finally {
				un.value = !1;
			}
		}
		let H = y(null);
		async function _n() {
			let t = H.value;
			if (t) try {
				await T.deleteRecording(t.id), z.value = z.value.filter((e) => e.id !== t.id), E.success("Recording deleted."), H.value = null;
			} catch (t) {
				E.error(e(t, "Failed to delete recording.")), H.value = null;
			}
		}
		function vn(e) {
			return e === "completed" ? "success" : e === "failed" ? "warning" : "neutral";
		}
		let yn = d(() => un.value ? "Loading…" : c(z.value.length, "recording", "recordings")), bn = d(() => B.value === "upcoming" ? "No upcoming recordings." : B.value === "by-series" ? "No series recordings." : "No recordings yet."), xn = y(!1), U = y(""), W = y(""), G = y(""), K = y(""), q = y(""), J = y(""), Sn = y(!1);
		async function Cn() {
			await j(), U.value = k.value[0]?.id ?? "", W.value = "", G.value = "", K.value = "", q.value = "", J.value = "", xn.value = !0;
		}
		function wn() {
			xn.value = !1;
		}
		async function Tn() {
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
				Sn.value = !0;
				try {
					let e = await T.createRecording({
						channel_id: U.value,
						start_time: t,
						end_time: n,
						title: W.value.trim()
					});
					z.value = [...z.value, e], E.success("Recording scheduled."), wn();
				} catch (t) {
					E.error(e(t, "Failed to schedule recording."));
				} finally {
					Sn.value = !1;
				}
			}
		}
		let Y = y([]), En = y(!1), Dn = y(!1), X = y(null);
		async function On() {
			En.value = !0, X.value = null;
			try {
				Y.value = await T.listSeriesRules(), Dn.value = !0;
			} catch (t) {
				X.value = e(t, "Failed to load series rules."), E.error(X.value);
			} finally {
				En.value = !1;
			}
		}
		let Z = y(null);
		async function kn() {
			let t = Z.value;
			if (t) try {
				await T.deleteSeriesRule(t.id), Y.value = Y.value.filter((e) => e.id !== t.id), E.success("Series rule deleted."), Z.value = null;
			} catch (t) {
				E.error(e(t, "Failed to delete rule.")), Z.value = null;
			}
		}
		let An = d(() => En.value ? "Loading…" : c(Y.value.length, "rule", "rules")), jn = y(!1), Q = y(""), $ = y(""), Mn = y("space"), Nn = y(3), Pn = y(!1), Fn = [{
			value: "space",
			label: "Until space needed"
		}, {
			value: "forever",
			label: "Forever"
		}];
		async function In() {
			await j(), Q.value = "", $.value = k.value[0]?.id ?? "", Mn.value = "space", Nn.value = 3, jn.value = !0;
		}
		function Ln() {
			jn.value = !1;
		}
		async function Rn() {
			if (!Q.value.trim()) E.error("Title pattern is required.");
			else if (!$.value) E.error("Channel is required.");
			else {
				Pn.value = !0;
				try {
					let e = await T.createSeriesRule({
						series_id: `local-${Date.now()}`,
						channel_id: $.value,
						title: Q.value.trim(),
						priority: Nn.value,
						keep_until: Mn.value
					});
					Y.value = [...Y.value, e], E.success("Series rule created."), Ln();
				} catch (t) {
					E.error(e(t, "Failed to create rule."));
				} finally {
					Pn.value = !1;
				}
			}
		}
		return me(() => O.tuners, (e) => {
			e && !Gt.value && Jt();
		}, { immediate: !0 }), me(() => O.guide, (e) => {
			e && !en.value && an(I.value);
		}), me(() => O.recordings, (e) => {
			e && !dn.value && gn();
		}), me(() => O.seriesRules, (e) => {
			e && !Dn.value && (On(), j());
		}), de(() => {}), (e, t) => (v(), m("section", _e, [
			t[73] ||= h("header", { class: "admin-livetv__head" }, [h("h1", {
				id: "livetv-heading",
				class: "admin-livetv__title"
			}, "Live TV / DVR")], -1),
			_(te, {
				links: pe(ne).livetv.links,
				details: pe(ne).livetv.details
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
			h("section", ve, [h("button", {
				type: "button",
				class: "admin-livetv__section-header",
				"aria-expanded": O.tuners,
				"aria-controls": "livetv-tuners-body",
				onClick: t[0] ||= (e) => Vt("tuners")
			}, [h("span", be, [
				_(l, {
					name: "tv",
					class: "admin-livetv__section-icon"
				}),
				t[24] ||= h("h2", {
					id: "livetv-tuners-heading",
					class: "admin-livetv__section-title"
				}, "Tuners", -1),
				_(l, {
					name: O.tuners ? "chevron-up" : "chevron-down",
					class: "admin-livetv__chevron"
				}, null, 8, ["name"])
			]), h("span", xe, x(Qt.value), 1)], 8, ye), O.tuners ? (v(), m("div", Se, [h("div", Ce, [_(a, {
				variant: "solid",
				size: "sm",
				"left-icon": "monitor",
				loading: Kt.value,
				onClick: Yt
			}, {
				default: C(() => [...t[25] ||= [g(" Scan for Tuners ", -1)]]),
				_: 1
			}, 8, ["loading"])]), Wt.value ? (v(), m("div", we, [_(ae, {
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
					onClick: Jt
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
			})) : (v(), m("div", Te, [(v(!0), m(u, null, b(M.value, (e) => (v(), m("article", {
				key: e.tuner_id,
				class: "admin-livetv__card"
			}, [
				h("div", Ee, [h("span", De, [_(i, { tone: e.type === "HDHomeRun" ? "accent" : "info" }, {
					default: C(() => [g(x(e.type), 1)]),
					_: 2
				}, 1032, ["tone"]), h("span", Oe, x(e.name), 1)]), _(i, { tone: e.enabled ? "success" : "neutral" }, {
					default: C(() => [g(x(e.enabled ? "Enabled" : "Disabled"), 1)]),
					_: 2
				}, 1032, ["tone"])]),
				h("dl", ke, [
					t[30] ||= h("dt", null, "Host", -1),
					h("dd", null, x(e.host) + ":" + x(e.port), 1),
					e.device_id ? (v(), m(u, { key: 0 }, [t[27] ||= h("dt", null, "Device ID", -1), h("dd", null, x(e.device_id), 1)], 64)) : p("", !0),
					e.last_seen ? (v(), m(u, { key: 1 }, [t[28] ||= h("dt", null, "Last Seen", -1), h("dd", null, x(new Date(e.last_seen).toLocaleString()), 1)], 64)) : p("", !0),
					e.status ? (v(), m(u, { key: 2 }, [t[29] ||= h("dt", null, "Status", -1), h("dd", null, x(e.status), 1)], 64)) : p("", !0)
				]),
				h("div", Ae, [_(ie, {
					"model-value": !!e.enabled,
					disabled: qt[e.tuner_id],
					label: e.enabled ? "Enabled" : "Disabled",
					"onUpdate:modelValue": (t) => Xt(e)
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
			h("section", je, [h("button", {
				type: "button",
				class: "admin-livetv__section-header",
				"aria-expanded": O.guide,
				"aria-controls": "livetv-guide-body",
				onClick: t[1] ||= (e) => Vt("guide")
			}, [h("span", Ne, [
				_(l, {
					name: "calendar",
					class: "admin-livetv__section-icon"
				}),
				t[32] ||= h("h2", {
					id: "livetv-guide-heading",
					class: "admin-livetv__section-title"
				}, "Guide / EPG", -1),
				_(l, {
					name: O.guide ? "chevron-up" : "chevron-down",
					class: "admin-livetv__chevron"
				}, null, 8, ["name"])
			]), h("span", Pe, x(ln.value), 1)], 8, Me), O.guide ? (v(), m("div", Fe, [h("div", Ie, [h("div", Le, [(v(), m(u, null, b(nn, (e, t) => h("button", {
				key: e,
				type: "button",
				class: ue(["admin-livetv__seg-btn", { "is-active": I.value === t }]),
				"aria-pressed": I.value === t,
				onClick: (e) => on(t)
			}, x(e), 11, Re)), 64))]), _(a, {
				variant: "outline",
				size: "sm",
				"left-icon": "rewind",
				loading: tn.value,
				onClick: cn
			}, {
				default: C(() => [...t[33] ||= [g(" Refresh Guide ", -1)]]),
				_: 1
			}, 8, ["loading"])]), $t.value ? (v(), m("div", ze, [_(ae, {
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
					onClick: t[2] ||= (e) => an(I.value)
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
			})) : (v(), m("div", Be, [(v(!0), m(u, null, b(F.value, (e) => (v(), m("div", {
				key: e.id,
				class: ue(["admin-livetv__program", { "is-selected": L.value === e.id }]),
				role: "button",
				tabindex: "0",
				"aria-pressed": L.value === e.id,
				"aria-label": `${e.title}, ${D(e.start_time)} to ${D(e.end_time)}`,
				onClick: (t) => sn(e),
				onKeydown: [he(ge((t) => sn(e), ["prevent"]), ["enter"]), he(ge((t) => sn(e), ["prevent"]), ["space"])]
			}, [
				h("div", He, x(D(e.start_time)) + " – " + x(D(e.end_time)), 1),
				h("div", Ue, x(e.title), 1),
				e.description && L.value !== e.id ? (v(), m("p", We, x(e.description.slice(0, 100)) + x(e.description.length > 100 ? "…" : ""), 1)) : p("", !0),
				L.value === e.id ? (v(), m("div", Ge, [e.description ? (v(), m("p", Ke, x(e.description), 1)) : p("", !0), h("div", qe, [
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
						default: C(() => [g(x(Bt(e.season, e.episode)), 1)]),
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
			], 42, Ve))), 128))]))])) : p("", !0)]),
			h("section", Je, [h("button", {
				type: "button",
				class: "admin-livetv__section-header",
				"aria-expanded": O.recordings,
				"aria-controls": "livetv-recordings-body",
				onClick: t[3] ||= (e) => Vt("recordings")
			}, [h("span", Xe, [
				_(l, {
					name: "film",
					class: "admin-livetv__section-icon"
				}),
				t[35] ||= h("h2", {
					id: "livetv-recordings-heading",
					class: "admin-livetv__section-title"
				}, "Recordings", -1),
				_(l, {
					name: O.recordings ? "chevron-up" : "chevron-down",
					class: "admin-livetv__chevron"
				}, null, 8, ["name"])
			]), h("span", Ze, x(yn.value), 1)], 8, Ye), O.recordings ? (v(), m("div", Qe, [h("div", $e, [h("div", {
				ref_key: "recTablistEl",
				ref: pn,
				class: "admin-livetv__segmented",
				role: "tablist",
				"aria-label": "Recording filter",
				onKeydown: hn
			}, [(v(), m(u, null, b(fn, (e) => h("button", {
				id: `rec-tab-${e.value}`,
				key: e.value,
				type: "button",
				role: "tab",
				class: ue(["admin-livetv__seg-btn", { "is-active": B.value === e.value }]),
				"aria-selected": B.value === e.value,
				"aria-controls": `rec-panel-${e.value}`,
				tabindex: B.value === e.value ? 0 : -1,
				onClick: (t) => B.value = e.value
			}, x(e.label), 11, et)), 64))], 544), _(a, {
				variant: "solid",
				size: "sm",
				"left-icon": "plus",
				onClick: Cn
			}, {
				default: C(() => [...t[36] ||= [g(" Schedule recording ", -1)]]),
				_: 1
			})]), h("div", {
				id: `rec-panel-${B.value}`,
				role: "tabpanel",
				"aria-labelledby": `rec-tab-${B.value}`
			}, [un.value ? (v(), m("div", nt, [_(ae, {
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
					onClick: gn
				}, {
					default: C(() => [...t[37] ||= [g("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : z.value.length === 0 ? (v(), f(s, {
				key: 2,
				icon: "film",
				title: "No recordings",
				description: bn.value
			}, null, 8, ["description"])) : (v(), m("div", rt, [(v(!0), m(u, null, b(z.value, (e) => (v(), m("article", {
				key: e.id,
				class: "admin-livetv__card"
			}, [
				h("div", it, [h("span", at, x(e.program_title ?? "Untitled"), 1), e.status ? (v(), f(i, {
					key: 0,
					tone: vn(e.status)
				}, {
					default: C(() => [g(x(e.status), 1)]),
					_: 2
				}, 1032, ["tone"])) : p("", !0)]),
				h("div", ot, [
					h("span", null, x(e.channel_name ?? e.channel_id), 1),
					h("span", null, x(Rt(e.start_time)) + " · " + x(D(e.start_time)) + " – " + x(D(e.end_time)), 1),
					h("span", null, x(Lt(e.start_time, e.end_time)), 1),
					e.size ? (v(), m("span", st, x(zt(e.size)), 1)) : p("", !0)
				]),
				h("div", ct, [_(a, {
					variant: "ghost",
					size: "sm",
					"aria-label": `Delete recording ${e.program_title ?? e.id}`,
					onClick: (t) => H.value = e
				}, {
					default: C(() => [...t[38] ||= [g(" Delete ", -1)]]),
					_: 1
				}, 8, ["aria-label", "onClick"])])
			]))), 128))]))], 8, tt)])) : p("", !0)]),
			h("section", lt, [h("button", {
				type: "button",
				class: "admin-livetv__section-header",
				"aria-expanded": O.seriesRules,
				"aria-controls": "livetv-rules-body",
				onClick: t[4] ||= (e) => Vt("seriesRules")
			}, [h("span", dt, [
				_(l, {
					name: "list",
					class: "admin-livetv__section-icon"
				}),
				t[39] ||= h("h2", {
					id: "livetv-rules-heading",
					class: "admin-livetv__section-title"
				}, "Series Rules", -1),
				_(l, {
					name: O.seriesRules ? "chevron-up" : "chevron-down",
					class: "admin-livetv__chevron"
				}, null, 8, ["name"])
			]), h("span", ft, x(An.value), 1)], 8, ut), O.seriesRules ? (v(), m("div", pt, [h("div", mt, [_(a, {
				variant: "solid",
				size: "sm",
				"left-icon": "plus",
				onClick: In
			}, {
				default: C(() => [...t[40] ||= [g("Add Rule", -1)]]),
				_: 1
			})]), En.value ? (v(), m("div", ht, [_(ae, {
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
					onClick: On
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
			})) : (v(), m("div", gt, [(v(!0), m(u, null, b(Y.value, (e) => (v(), m("article", {
				key: e.id,
				class: "admin-livetv__rule"
			}, [h("div", _t, [h("span", vt, x(e.title_pattern), 1), h("div", yt, [
				h("span", null, x(Ut(e)), 1),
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
				modelValue: xn.value,
				"onUpdate:modelValue": t[11] ||= (e) => xn.value = e,
				title: "Schedule recording",
				onClose: wn
			}, {
				footer: C(() => [_(a, {
					variant: "ghost",
					size: "sm",
					onClick: wn
				}, {
					default: C(() => [...t[50] ||= [g("Cancel", -1)]]),
					_: 1
				}), _(a, {
					variant: "solid",
					size: "sm",
					loading: Sn.value,
					onClick: Tn
				}, {
					default: C(() => [...t[51] ||= [g(" Schedule recording ", -1)]]),
					_: 1
				}, 8, ["loading"])]),
				default: C(() => [h("form", {
					class: "admin-livetv__form",
					onSubmit: ge(Tn, ["prevent"])
				}, [
					h("label", bt, [t[43] ||= h("span", { class: "admin-livetv__label" }, "Title", -1), w(h("input", {
						"onUpdate:modelValue": t[5] ||= (e) => W.value = e,
						type: "text",
						class: "admin-livetv__input",
						placeholder: "e.g. News at Six"
					}, null, 512), [[S, W.value]])]),
					h("label", xt, [
						t[45] ||= h("span", { class: "admin-livetv__label" }, "Channel", -1),
						_(re, {
							modelValue: U.value,
							"onUpdate:modelValue": t[6] ||= (e) => U.value = e,
							options: Ht.value,
							label: "Channel",
							placeholder: "Select a channel"
						}, null, 8, ["modelValue", "options"]),
						A.value ? (v(), m("span", St, [g(x(A.value) + " ", 1), _(a, {
							variant: "solid",
							size: "sm",
							"left-icon": "rewind",
							onClick: j
						}, {
							default: C(() => [...t[44] ||= [g("Retry", -1)]]),
							_: 1
						})])) : p("", !0)
					]),
					h("div", Ct, [h("label", wt, [t[46] ||= h("span", { class: "admin-livetv__label" }, "Start Date", -1), w(h("input", {
						"onUpdate:modelValue": t[7] ||= (e) => G.value = e,
						type: "date",
						class: "admin-livetv__input"
					}, null, 512), [[S, G.value]])]), h("label", Tt, [t[47] ||= h("span", { class: "admin-livetv__label" }, "Start Time", -1), w(h("input", {
						"onUpdate:modelValue": t[8] ||= (e) => K.value = e,
						type: "time",
						class: "admin-livetv__input"
					}, null, 512), [[S, K.value]])])]),
					h("div", Et, [h("label", Dt, [t[48] ||= h("span", { class: "admin-livetv__label" }, "End Date", -1), w(h("input", {
						"onUpdate:modelValue": t[9] ||= (e) => q.value = e,
						type: "date",
						class: "admin-livetv__input"
					}, null, 512), [[S, q.value]])]), h("label", Ot, [t[49] ||= h("span", { class: "admin-livetv__label" }, "End Time", -1), w(h("input", {
						"onUpdate:modelValue": t[10] ||= (e) => J.value = e,
						type: "time",
						class: "admin-livetv__input"
					}, null, 512), [[S, J.value]])])])
				], 32)]),
				_: 1
			}, 8, ["modelValue"]),
			_(o, {
				modelValue: jn.value,
				"onUpdate:modelValue": t[16] ||= (e) => jn.value = e,
				title: "Add series rule",
				onClose: Ln
			}, {
				footer: C(() => [_(a, {
					variant: "ghost",
					size: "sm",
					onClick: Ln
				}, {
					default: C(() => [...t[59] ||= [g("Cancel", -1)]]),
					_: 1
				}), _(a, {
					variant: "solid",
					size: "sm",
					loading: Pn.value,
					onClick: Rn
				}, {
					default: C(() => [...t[60] ||= [g("Add Rule", -1)]]),
					_: 1
				}, 8, ["loading"])]),
				default: C(() => [h("form", {
					class: "admin-livetv__form",
					onSubmit: ge(Rn, ["prevent"])
				}, [
					h("label", kt, [
						t[52] ||= h("span", { class: "admin-livetv__label" }, "Title Pattern", -1),
						w(h("input", {
							"onUpdate:modelValue": t[12] ||= (e) => Q.value = e,
							type: "text",
							class: "admin-livetv__input",
							placeholder: "e.g. News% or The Simpsons"
						}, null, 512), [[S, Q.value]]),
						t[53] ||= h("span", { class: "admin-livetv__hint" }, " Use % as a wildcard, e.g. \"News%\" matches all programmes starting with News. ", -1)
					]),
					h("label", At, [
						t[55] ||= h("span", { class: "admin-livetv__label" }, "Channel", -1),
						_(re, {
							modelValue: $.value,
							"onUpdate:modelValue": t[13] ||= (e) => $.value = e,
							options: Ht.value,
							label: "Channel",
							placeholder: "Select a channel"
						}, null, 8, ["modelValue", "options"]),
						A.value ? (v(), m("span", jt, [g(x(A.value) + " ", 1), _(a, {
							variant: "solid",
							size: "sm",
							"left-icon": "rewind",
							onClick: j
						}, {
							default: C(() => [...t[54] ||= [g("Retry", -1)]]),
							_: 1
						})])) : p("", !0)
					]),
					h("label", Mt, [
						t[56] ||= h("span", { class: "admin-livetv__label" }, "Priority (1–5)", -1),
						h("input", {
							value: Nn.value,
							type: "number",
							class: "admin-livetv__input",
							min: "1",
							max: "5",
							onInput: t[14] ||= (e) => Nn.value = Number(e.target.value)
						}, null, 40, Nt),
						t[57] ||= h("span", { class: "admin-livetv__hint" }, "Higher priority recordings are scheduled first.", -1)
					]),
					h("label", Pt, [t[58] ||= h("span", { class: "admin-livetv__label" }, "Keep Until", -1), _(re, {
						modelValue: Mn.value,
						"onUpdate:modelValue": t[15] ||= (e) => Mn.value = e,
						options: Fn,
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
					onClick: Zt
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
					onClick: _n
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
					onClick: kn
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
}), [["__scopeId", "data-v-55692c55"]]);
export { Ft as default };

//# sourceMappingURL=LiveTvPage-QlPuWEfS.js.map