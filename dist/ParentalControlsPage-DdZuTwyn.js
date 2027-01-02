import { Fragment as e, computed as t, createBlock as n, createCommentVNode as r, createElementBlock as i, createElementVNode as a, createTextVNode as o, createVNode as s, defineComponent as c, inject as ee, normalizeClass as te, onBeforeUnmount as ne, onMounted as re, openBlock as l, ref as u, renderList as ie, toDisplayString as d, unref as f, watch as ae, withCtx as p, withKeys as m, withModifiers as h } from "vue";
import { useRoute as oe } from "vue-router";
import { t as se } from "./client-56H697Xo.js";
import { p as ce, t as le } from "./users-CYTG84-r.js";
import { t as ue } from "./useToastStore-C-q9iRWV.js";
import { n as de } from "./useMessages-DsjD9pAf.js";
import { r as g } from "./wireErrors-spflSUqr.js";
import { t as et } from "./Tabs-CRhBx6Bb.js";
import { t as _ } from "./Button-CvISsL1K.js";
import { t as v } from "./Modal-DC1pWQ7U.js";
import { t as tt } from "./Select-CCCPy7Dv.js";
import { t as y } from "./Input-CyO2BmwZ.js";
import { t as nt } from "./Switch-BajyKOuj.js";
import { t as b } from "./Badge-CU4oiu5A.js";
import { t as rt } from "./Skeleton-BYvmo4Wh.js";
import { t as x } from "./EmptyState-C6OX1yXY.js";
import { t as it } from "./Card-oOVf7Pm-.js";
import { t as at } from "./Icon-CW9FfPUX.js";
import { t as ot } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
// src/pages/ParentalControlsPage.vue?vue&type=script&setup=true&lang.ts
var st = { class: "parental-page" }, ct = { class: "parental-page__head" }, lt = { class: "parental-page__eyebrow" }, ut = { class: "parental-page__title" }, dt = {
	key: 0,
	class: "parental-page__profile-badge"
}, en = {
	key: 1,
	class: "parental-page__profile-badge parental-page__profile-badge--unknown",
	role: "status"
}, tn = {
	key: 0,
	class: "parental-page__no-profile"
}, nn = { class: "parental-section" }, rn = { class: "parental-section__toolbar" }, an = {
	key: 0,
	class: "parental-section__loading"
}, on = {
	key: 3,
	class: "parental-section__list"
}, sn = [
	"aria-current",
	"onClick",
	"onKeydown"
], cn = { class: "parental-section__item-main" }, ln = { class: "parental-section__item-name" }, un = { class: "parental-section__item-meta" }, dn = { class: "parental-section__item-actions" }, er = { class: "parental-section" }, tr = { class: "parental-section__toolbar" }, nr = {
	key: 0,
	class: "parental-section__loading"
}, rr = {
	key: 3,
	class: "parental-section__list"
}, ir = [
	"aria-current",
	"onClick",
	"onKeydown"
], ar = { class: "parental-section__item-main" }, or = { class: "parental-section__item-name" }, sr = { class: "parental-section__item-actions" }, cr = { class: "parental-section" }, lr = { class: "parental-section__toolbar" }, ur = {
	key: 0,
	class: "parental-section__loading"
}, dr = { class: "parental-section__limits-row" }, ei = { class: "parental-section__limits-label" }, ti = { class: "parental-section__limits-value" }, ni = { class: "parental-section__limits-row" }, ri = { class: "parental-section__limits-label" }, ii = { class: "parental-section__limits-value" }, ai = {
	key: 0,
	class: "parental-form__error",
	role: "alert"
}, oi = { class: "parental-form__row" }, si = { class: "parental-form__days" }, ci = { class: "parental-form__label" }, li = { class: "parental-form__day-buttons" }, ui = { class: "parental-form__actions" }, di = {
	key: 0,
	class: "parental-form__error",
	role: "alert"
}, ea = { class: "parental-form__actions" }, ta = {
	key: 0,
	class: "parental-form__error",
	role: "alert"
}, na = { class: "parental-form__actions" }, ra = { key: 0 }, ia = { class: "parental-form__actions" }, aa = { key: 0 }, oa = { class: "parental-form__actions" }, S = /*#__PURE__*/ ot(/* @__PURE__ */ c({
	__name: "ParentalControlsPage",
	props: { client: {} },
	setup(c) {
		let ot = oe(), S = ue(), { t: C } = de(), sa = c, ca = ee("apiBase", ""), w = ee("phlixConfig", null), la = t(() => typeof ca == "string" ? ca : ca?.value ?? ""), T = new le(sa.client ?? new se({ baseUrl: la.value })), E = u([]), D = u(null), O = u(!0), k = u(null), ua = t(() => E.value.find((e) => String(e.id) === String(D.value)) ?? null), A = 0;
		async function da() {
			let e = D.value;
			if (!e) {
				A += 1, E.value = [], k.value = null, O.value = !1;
				return;
			}
			let t = ++A;
			O.value = !0, k.value = null;
			try {
				let n = await T.getProfile(e);
				if (t !== A) return;
				E.value = [n];
			} catch (e) {
				if (t !== A) return;
				E.value = [], k.value = g(e, C("parental.profileLoadError"), w?.locale);
			} finally {
				t === A && (O.value = !1);
			}
		}
		function eo(e) {
			if (typeof e != "string") return null;
			let t = e.trim();
			return t === "" ? null : t;
		}
		re(() => {
			D.value = eo(ot.query.profile), da(), D.value && tl(j.value);
		}), ae(() => eo(ot.query.profile), (e) => {
			to(), D.value = e, da(), e && tl(j.value);
		});
		function to() {
			A += 1, B += 1, J += 1, $ += 1;
		}
		ne(() => {
			to();
		});
		let no = [
			"schedules",
			"tags",
			"streamLimits"
		], ro = [
			{
				value: "schedules",
				label: C("parental.schedules"),
				icon: "calendar"
			},
			{
				value: "tags",
				label: C("parental.tags"),
				icon: "bookmark"
			},
			{
				value: "streamLimits",
				label: C("parental.streamLimits"),
				icon: "play"
			}
		], j = u("schedules"), io = [
			"mon",
			"tue",
			"wed",
			"thu",
			"fri",
			"sat",
			"sun"
		], ao = u([]), oo = u(!1), so = u(null), M = u(0), N = u(!1), P = u(null), F = u({
			name: "",
			startTime: "08:00",
			endTime: "22:00",
			daysOfWeek: [
				"mon",
				"tue",
				"wed",
				"thu",
				"fri"
			],
			isActive: !0
		}), I = u(null), L = u(!1), R = u(!1), z = u(null), co = t({
			get: () => z.value !== null,
			set: (e) => {
				e || (z.value = null);
			}
		}), B = 0;
		async function V() {
			if (!D.value) return;
			let e = ++B;
			oo.value = !0, so.value = null;
			try {
				let t = await T.profileSchedules(D.value);
				if (e !== B) return;
				ao.value = t, M.value = Math.min(M.value, ao.value.length - 1);
			} catch (t) {
				if (e !== B) return;
				so.value = g(t, C("parental.loadErrorSchedules"), w?.locale);
			} finally {
				e === B && (oo.value = !1);
			}
		}
		function lo() {
			P.value = null, F.value = {
				name: "",
				startTime: "08:00",
				endTime: "22:00",
				daysOfWeek: [
					"mon",
					"tue",
					"wed",
					"thu",
					"fri"
				],
				isActive: !0
			}, I.value = null, N.value = !0;
		}
		function uo(e) {
			P.value = e, F.value = {
				name: e.name,
				startTime: e.start_time.substring(0, 5),
				endTime: e.end_time.substring(0, 5),
				daysOfWeek: [...e.days_of_week],
				isActive: e.is_active
			}, I.value = null, N.value = !0;
		}
		let es = /^([01]\d|2[0-3]):[0-5]\d$/;
		function H(e) {
			return e.length === 5 ? `${e}:00` : e;
		}
		function ts() {
			return F.value.name.trim() ? F.value.name.length > 100 ? C("parental.nameTooLong") : es.test(F.value.startTime) ? es.test(F.value.endTime) ? F.value.daysOfWeek.length === 0 ? C("parental.daysRequired") : null : C("parental.endTimeInvalid") : C("parental.startTimeInvalid") : C("parental.nameRequired");
		}
		async function ns() {
			if (!D.value || L.value) return;
			let e = ts();
			if (e) I.value = e;
			else {
				L.value = !0;
				try {
					P.value ? await T.updateProfileSchedule(D.value, P.value.id, F.value.name.trim(), H(F.value.startTime), H(F.value.endTime), F.value.daysOfWeek, F.value.isActive) : await T.createProfileSchedule(D.value, F.value.name.trim(), H(F.value.startTime), H(F.value.endTime), F.value.daysOfWeek, F.value.isActive), S.success(P.value ? C("parental.scheduleUpdated") : C("parental.scheduleCreated")), N.value = !1, await V();
				} catch (e) {
					I.value = g(e, C("parental.scheduleSaveError"), w?.locale);
				} finally {
					L.value = !1;
				}
			}
		}
		async function rs(e) {
			if (D.value && !R.value) {
				R.value = !0;
				try {
					await T.deleteProfileSchedule(D.value, e.id), S.success(C("parental.scheduleDeleted")), z.value = null, await V();
				} catch (e) {
					S.error(g(e, C("parental.scheduleDeleteError"), w?.locale)), z.value = null;
				} finally {
					R.value = !1;
				}
			}
		}
		let is = [
			"sun",
			"mon",
			"tue",
			"wed",
			"thu",
			"fri",
			"sat"
		], as = Date.UTC(2026, 0, 4), os = t(() => {
			let e = (w?.locale ?? "en").replace(/_/g, "-"), t = new Intl.DateTimeFormat(e, {
				weekday: "short",
				timeZone: "UTC"
			}), n = {};
			return is.forEach((e, r) => {
				n[e] = t.format(new Date(as + r * 864e5));
			}), n;
		}), ss = [{
			value: "blocked",
			label: C("parental.tagBlocked")
		}, {
			value: "allowed",
			label: C("parental.tagAllowed")
		}], cs = u([]), ls = u(!1), us = u(null), U = u(0), W = u(!1), G = u({
			tag: "",
			tagType: "blocked"
		}), K = u(null), ds = u(!1), ec = u(!1), q = u(null), tc = t({
			get: () => q.value !== null,
			set: (e) => {
				e || (q.value = null);
			}
		}), J = 0;
		async function nc() {
			if (!D.value) return;
			let e = ++J;
			ls.value = !0, us.value = null;
			try {
				let t = await T.profileTags(D.value);
				if (e !== J) return;
				cs.value = t, U.value = Math.min(U.value, cs.value.length - 1);
			} catch (t) {
				if (e !== J) return;
				us.value = g(t, C("parental.loadErrorTags"), w?.locale);
			} finally {
				e === J && (ls.value = !1);
			}
		}
		function rc() {
			G.value = {
				tag: "",
				tagType: "blocked"
			}, K.value = null, W.value = !0;
		}
		async function ic() {
			if (!D.value || ds.value) return;
			let e = G.value.tag.trim();
			if (!e) K.value = C("parental.tagNameRequired");
			else if (e.length > 100) K.value = C("parental.tagTooLong");
			else {
				ds.value = !0;
				try {
					await T.addProfileTag(D.value, e, G.value.tagType), S.success(C("parental.tagAdded")), W.value = !1, await nc();
				} catch (e) {
					K.value = g(e, C("parental.tagAddError"), w?.locale);
				} finally {
					ds.value = !1;
				}
			}
		}
		async function ac(e) {
			if (D.value && !ec.value) {
				ec.value = !0;
				try {
					await T.deleteProfileTag(D.value, e.id), S.success(C("parental.tagRemoved")), q.value = null, await nc();
				} catch (e) {
					S.error(g(e, C("parental.tagRemoveError"), w?.locale)), q.value = null;
				} finally {
					ec.value = !1;
				}
			}
		}
		let Y = u(null), oc = u(!1), sc = u(null), X = u(!1), Z = u({
			maxConcurrentStreams: 1,
			maxTotalBandwidthKbps: ""
		}), Q = u(null), cc = u(!1);
		function lc(e, t) {
			let n = typeof e == "number" ? e : parseInt(e.trim(), 10);
			return !Number.isFinite(n) || n < t ? null : Math.trunc(n);
		}
		let $ = 0;
		async function uc() {
			if (!D.value) return;
			let e = ++$;
			oc.value = !0, sc.value = null;
			try {
				let t = await T.profileStreamLimits(D.value);
				if (e !== $) return;
				Y.value = t;
			} catch (t) {
				if (e !== $) return;
				sc.value = g(t, C("parental.loadErrorStreamLimits"), w?.locale);
			} finally {
				e === $ && (oc.value = !1);
			}
		}
		function dc() {
			Z.value = {
				maxConcurrentStreams: Y.value?.max_concurrent_streams ?? 1,
				maxTotalBandwidthKbps: Y.value?.max_total_bandwidth_kbps?.toString() ?? ""
			}, Q.value = null, X.value = !0;
		}
		async function el() {
			if (D.value && !cc.value) {
				cc.value = !0;
				try {
					let e = lc(Z.value.maxConcurrentStreams, 1);
					if (e === null) {
						Q.value = C("parental.maxStreamsMin");
						return;
					}
					let t = lc(Z.value.maxTotalBandwidthKbps, 1);
					await T.updateProfileStreamLimits(D.value, e, t), S.success(C("parental.streamLimitsUpdated")), X.value = !1, await uc();
				} catch (e) {
					Q.value = g(e, C("parental.streamLimitsSaveError"), w?.locale);
				} finally {
					cc.value = !1;
				}
			}
		}
		async function tl(e) {
			switch (e) {
				case "schedules":
					await V();
					break;
				case "tags":
					await nc();
					break;
				case "streamLimits": await uc();
			}
		}
		function nl(e) {
			(function(e) {
				return no.some((t) => t === e);
			})(e) && (j.value = e, tl(e));
		}
		return (t, c) => (l(), i("div", st, [
			a("header", ct, [a("div", null, [a("p", lt, d(f(C)("parental.eyebrow")), 1), a("h1", ut, d(f(C)("parental.title")), 1)]), ua.value ? (l(), i("div", dt, [
				s(at, {
					name: "user",
					size: "sm"
				}),
				o(" " + d(ua.value.name) + " ", 1),
				s(b, { tone: "neutral" }, {
					default: p(() => [o(d(f(ce)(ua.value)), 1)]),
					_: 1
				})
			])) : D.value && !O.value ? (l(), i("div", en, [
				s(at, {
					name: "alert",
					size: "sm"
				}),
				o(" " + d(f(C)("parental.unidentifiedProfile", { id: D.value })) + " ", 1),
				s(b, { tone: "error" }, {
					default: p(() => [o(d(k.value ?? f(C)("common.notFound")), 1)]),
					_: 1
				})
			])) : r("", !0)]),
			D.value ? (l(), n(et, {
				key: 1,
				modelValue: j.value,
				"onUpdate:modelValue": [c[0] ||= (e) => j.value = e, nl],
				tabs: ro,
				label: f(C)("parental.sectionsAriaLabel")
			}, {
				schedules: p(() => [a("div", nn, [a("div", rn, [s(_, {
					variant: "solid",
					size: "sm",
					"left-icon": "plus",
					onClick: lo
				}, {
					default: p(() => [o(d(f(C)("parental.createSchedule")), 1)]),
					_: 1
				})]), oo.value ? (l(), i("div", an, [s(rt, {
					variant: "text",
					lines: 6
				})])) : so.value ? (l(), n(x, {
					key: 1,
					icon: "alert",
					title: f(C)("parental.loadErrorSchedulesTitle"),
					description: so.value,
					role: "alert"
				}, {
					actions: p(() => [s(_, {
						variant: "ghost",
						size: "sm",
						"left-icon": "rewind",
						onClick: V
					}, {
						default: p(() => [o(d(f(C)("parental.retry")), 1)]),
						_: 1
					})]),
					_: 1
				}, 8, ["title", "description"])) : ao.value.length === 0 ? (l(), n(x, {
					key: 2,
					icon: "calendar",
					title: f(C)("parental.noSchedules"),
					description: f(C)("parental.noSchedulesHint")
				}, null, 8, ["title", "description"])) : (l(), i("div", on, [(l(!0), i(e, null, ie(ao.value, (e, t) => (l(), i("div", {
					key: e.id,
					class: te(["parental-section__item", { "is-selected": t === M.value }])
				}, [a("button", {
					type: "button",
					class: "parental-section__item-select",
					"aria-current": t === M.value ? "true" : void 0,
					onClick: (e) => M.value = t,
					onKeydown: [m(h((e) => M.value = t, ["prevent"]), ["enter"]), m(h((e) => M.value = t, ["prevent"]), ["space"])]
				}, [a("span", cn, [a("span", ln, d(e.name), 1), a("span", un, d(e.start_time.substring(0, 5)) + " – " + d(e.end_time.substring(0, 5)) + " \xA0·\xA0 " + d(e.days_of_week.map((e) => os.value[e] ?? e).join(", ")), 1)])], 40, sn), a("div", dn, [
					s(b, { tone: e.is_active ? "success" : "neutral" }, {
						default: p(() => [o(d(e.is_active ? f(C)("parental.active") : f(C)("parental.inactive")), 1)]),
						_: 2
					}, 1032, ["tone"]),
					s(_, {
						variant: "ghost",
						size: "sm",
						onClick: (t) => uo(e)
					}, {
						default: p(() => [o(d(f(C)("common.edit")), 1)]),
						_: 1
					}, 8, ["onClick"]),
					s(_, {
						variant: "ghost",
						size: "sm",
						onClick: (t) => function(e) {
							z.value = e;
						}(e)
					}, {
						default: p(() => [o(d(f(C)("common.delete")), 1)]),
						_: 1
					}, 8, ["onClick"])
				])], 2))), 128))]))])]),
				tags: p(() => [a("div", er, [a("div", tr, [s(_, {
					variant: "solid",
					size: "sm",
					"left-icon": "plus",
					onClick: rc
				}, {
					default: p(() => [o(d(f(C)("parental.addTag")), 1)]),
					_: 1
				})]), ls.value ? (l(), i("div", nr, [s(rt, {
					variant: "text",
					lines: 4
				})])) : us.value ? (l(), n(x, {
					key: 1,
					icon: "alert",
					title: f(C)("parental.loadErrorTagsTitle"),
					description: us.value,
					role: "alert"
				}, {
					actions: p(() => [s(_, {
						variant: "ghost",
						size: "sm",
						"left-icon": "rewind",
						onClick: nc
					}, {
						default: p(() => [o(d(f(C)("parental.retry")), 1)]),
						_: 1
					})]),
					_: 1
				}, 8, ["title", "description"])) : cs.value.length === 0 ? (l(), n(x, {
					key: 2,
					icon: "bookmark",
					title: f(C)("parental.noTags"),
					description: f(C)("parental.noTagsHint")
				}, null, 8, ["title", "description"])) : (l(), i("div", rr, [(l(!0), i(e, null, ie(cs.value, (e, t) => (l(), i("div", {
					key: e.id,
					class: te(["parental-section__item", { "is-selected": t === U.value }])
				}, [a("button", {
					type: "button",
					class: "parental-section__item-select",
					"aria-current": t === U.value ? "true" : void 0,
					onClick: (e) => U.value = t,
					onKeydown: [m(h((e) => U.value = t, ["prevent"]), ["enter"]), m(h((e) => U.value = t, ["prevent"]), ["space"])]
				}, [a("span", ar, [a("span", or, d(e.tag), 1)])], 40, ir), a("div", sr, [s(b, { tone: e.tag_type === "blocked" ? "error" : "success" }, {
					default: p(() => [o(d(e.tag_type === "blocked" ? f(C)("parental.tagBlocked") : f(C)("parental.tagAllowed")), 1)]),
					_: 2
				}, 1032, ["tone"]), s(_, {
					variant: "ghost",
					size: "sm",
					onClick: (t) => function(e) {
						q.value = e;
					}(e)
				}, {
					default: p(() => [o(d(f(C)("common.remove")), 1)]),
					_: 1
				}, 8, ["onClick"])])], 2))), 128))]))])]),
				streamLimits: p(() => [a("div", cr, [a("div", lr, [s(_, {
					variant: "solid",
					size: "sm",
					"left-icon": "settings",
					onClick: dc
				}, {
					default: p(() => [o(d(f(C)("parental.updateLimits")), 1)]),
					_: 1
				})]), oc.value ? (l(), i("div", ur, [s(rt, {
					variant: "text",
					lines: 4
				})])) : sc.value ? (l(), n(x, {
					key: 1,
					icon: "alert",
					title: f(C)("parental.loadErrorStreamLimitsTitle"),
					description: sc.value,
					role: "alert"
				}, {
					actions: p(() => [s(_, {
						variant: "ghost",
						size: "sm",
						"left-icon": "rewind",
						onClick: uc
					}, {
						default: p(() => [o(d(f(C)("parental.retry")), 1)]),
						_: 1
					})]),
					_: 1
				}, 8, ["title", "description"])) : (l(), n(it, {
					key: 2,
					class: "parental-section__limits-card"
				}, {
					default: p(() => [a("div", dr, [a("span", ei, d(f(C)("parental.maxConcurrentStreams")), 1), a("span", ti, d(Y.value?.max_concurrent_streams ?? f(C)("common.notSet")), 1)]), a("div", ni, [a("span", ri, d(f(C)("parental.maxBandwidth")), 1), a("span", ii, d(Y.value?.max_total_bandwidth_kbps ?? f(C)("common.notSet")), 1)])]),
					_: 1
				}))])]),
				_: 1
			}, 8, ["modelValue", "label"])) : (l(), i("div", tn, [s(x, {
				icon: "user",
				title: f(C)("parental.noProfileSelected"),
				description: f(C)("parental.noProfileSelectedHint")
			}, null, 8, ["title", "description"])])),
			s(v, {
				modelValue: N.value,
				"onUpdate:modelValue": c[6] ||= (e) => N.value = e,
				title: P.value ? f(C)("parental.editSchedule") : f(C)("parental.createSchedule"),
				size: "sm"
			}, {
				default: p(() => [a("form", {
					class: "parental-form",
					onSubmit: h(ns, ["prevent"])
				}, [
					I.value ? (l(), i("p", ai, d(I.value), 1)) : r("", !0),
					s(y, {
						modelValue: F.value.name,
						"onUpdate:modelValue": c[1] ||= (e) => F.value.name = e,
						label: f(C)("parental.scheduleName"),
						placeholder: f(C)("parental.scheduleNamePlaceholder")
					}, null, 8, [
						"modelValue",
						"label",
						"placeholder"
					]),
					a("div", oi, [s(y, {
						modelValue: F.value.startTime,
						"onUpdate:modelValue": c[2] ||= (e) => F.value.startTime = e,
						label: f(C)("parental.startTime"),
						placeholder: "08:00"
					}, null, 8, ["modelValue", "label"]), s(y, {
						modelValue: F.value.endTime,
						"onUpdate:modelValue": c[3] ||= (e) => F.value.endTime = e,
						label: f(C)("parental.endTime"),
						placeholder: "22:00"
					}, null, 8, ["modelValue", "label"])]),
					a("div", si, [a("label", ci, d(f(C)("parental.days")), 1), a("div", li, [(l(), i(e, null, ie(io, (e) => s(_, {
						key: e,
						size: "sm",
						variant: F.value.daysOfWeek.includes(e) ? "solid" : "ghost",
						onClick: (t) => function(e) {
							let t = F.value.daysOfWeek.indexOf(e);
							t === -1 ? F.value.daysOfWeek.push(e) : F.value.daysOfWeek.splice(t, 1);
						}(e)
					}, {
						default: p(() => [o(d(os.value[e] ?? e), 1)]),
						_: 2
					}, 1032, ["variant", "onClick"])), 64))])]),
					s(nt, {
						modelValue: F.value.isActive,
						"onUpdate:modelValue": c[4] ||= (e) => F.value.isActive = e,
						label: f(C)("parental.active")
					}, null, 8, ["modelValue", "label"]),
					a("div", ui, [s(_, {
						variant: "ghost",
						type: "button",
						onClick: c[5] ||= (e) => N.value = !1
					}, {
						default: p(() => [o(d(f(C)("common.cancel")), 1)]),
						_: 1
					}), s(_, {
						variant: "solid",
						type: "submit",
						loading: L.value
					}, {
						default: p(() => [o(d(P.value ? f(C)("common.update") : f(C)("common.create")), 1)]),
						_: 1
					}, 8, ["loading"])])
				], 32)]),
				_: 1
			}, 8, ["modelValue", "title"]),
			s(v, {
				modelValue: W.value,
				"onUpdate:modelValue": c[10] ||= (e) => W.value = e,
				title: f(C)("parental.addTag"),
				size: "sm"
			}, {
				default: p(() => [a("form", {
					class: "parental-form",
					onSubmit: h(ic, ["prevent"])
				}, [
					K.value ? (l(), i("p", di, d(K.value), 1)) : r("", !0),
					s(y, {
						modelValue: G.value.tag,
						"onUpdate:modelValue": c[7] ||= (e) => G.value.tag = e,
						label: f(C)("parental.tagName"),
						placeholder: f(C)("parental.tagNamePlaceholder")
					}, null, 8, [
						"modelValue",
						"label",
						"placeholder"
					]),
					s(tt, {
						modelValue: G.value.tagType,
						"onUpdate:modelValue": c[8] ||= (e) => G.value.tagType = e,
						label: f(C)("parental.tagType"),
						options: ss
					}, null, 8, ["modelValue", "label"]),
					a("div", ea, [s(_, {
						variant: "ghost",
						type: "button",
						onClick: c[9] ||= (e) => W.value = !1
					}, {
						default: p(() => [o(d(f(C)("common.cancel")), 1)]),
						_: 1
					}), s(_, {
						variant: "solid",
						type: "submit",
						loading: ds.value
					}, {
						default: p(() => [o(d(f(C)("parental.addTag")), 1)]),
						_: 1
					}, 8, ["loading"])])
				], 32)]),
				_: 1
			}, 8, ["modelValue", "title"]),
			s(v, {
				modelValue: X.value,
				"onUpdate:modelValue": c[14] ||= (e) => X.value = e,
				title: f(C)("parental.updateStreamLimits"),
				size: "sm"
			}, {
				default: p(() => [a("form", {
					class: "parental-form",
					onSubmit: h(el, ["prevent"])
				}, [
					Q.value ? (l(), i("p", ta, d(Q.value), 1)) : r("", !0),
					s(y, {
						modelValue: Z.value.maxConcurrentStreams,
						"onUpdate:modelValue": c[11] ||= (e) => Z.value.maxConcurrentStreams = e,
						modelModifiers: { number: !0 },
						label: f(C)("parental.maxConcurrentStreams"),
						type: "number",
						min: "1"
					}, null, 8, ["modelValue", "label"]),
					s(y, {
						modelValue: Z.value.maxTotalBandwidthKbps,
						"onUpdate:modelValue": c[12] ||= (e) => Z.value.maxTotalBandwidthKbps = e,
						label: f(C)("parental.maxBandwidth"),
						type: "number",
						min: "0",
						placeholder: f(C)("parental.maxBandwidthPlaceholder")
					}, null, 8, [
						"modelValue",
						"label",
						"placeholder"
					]),
					a("div", na, [s(_, {
						variant: "ghost",
						type: "button",
						onClick: c[13] ||= (e) => X.value = !1
					}, {
						default: p(() => [o(d(f(C)("common.cancel")), 1)]),
						_: 1
					}), s(_, {
						variant: "solid",
						type: "submit",
						loading: cc.value
					}, {
						default: p(() => [o(d(f(C)("common.update")), 1)]),
						_: 1
					}, 8, ["loading"])])
				], 32)]),
				_: 1
			}, 8, ["modelValue", "title"]),
			s(v, {
				modelValue: co.value,
				"onUpdate:modelValue": c[17] ||= (e) => co.value = e,
				title: f(C)("parental.deleteSchedule"),
				size: "sm"
			}, {
				default: p(() => [z.value ? (l(), i("p", ra, d(f(C)("parental.deleteScheduleConfirm", { name: z.value.name })), 1)) : r("", !0), a("div", ia, [s(_, {
					variant: "ghost",
					onClick: c[15] ||= (e) => z.value = null
				}, {
					default: p(() => [o(d(f(C)("common.cancel")), 1)]),
					_: 1
				}), s(_, {
					variant: "danger",
					loading: R.value,
					onClick: c[16] ||= (e) => z.value && rs(z.value)
				}, {
					default: p(() => [o(d(f(C)("common.delete")), 1)]),
					_: 1
				}, 8, ["loading"])])]),
				_: 1
			}, 8, ["modelValue", "title"]),
			s(v, {
				modelValue: tc.value,
				"onUpdate:modelValue": c[20] ||= (e) => tc.value = e,
				title: f(C)("parental.removeTag"),
				size: "sm"
			}, {
				default: p(() => [q.value ? (l(), i("p", aa, d(f(C)("parental.removeTagConfirm", { tag: q.value.tag })), 1)) : r("", !0), a("div", oa, [s(_, {
					variant: "ghost",
					onClick: c[18] ||= (e) => q.value = null
				}, {
					default: p(() => [o(d(f(C)("common.cancel")), 1)]),
					_: 1
				}), s(_, {
					variant: "danger",
					loading: ec.value,
					onClick: c[19] ||= (e) => q.value && ac(q.value)
				}, {
					default: p(() => [o(d(f(C)("common.remove")), 1)]),
					_: 1
				}, 8, ["loading"])])]),
				_: 1
			}, 8, ["modelValue", "title"])
		]));
	}
}), [["__scopeId", "data-v-17860ead"]]);
export { S as default };

//# sourceMappingURL=ParentalControlsPage-DdZuTwyn.js.map