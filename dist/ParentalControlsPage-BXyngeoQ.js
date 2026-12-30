import { Fragment as e, computed as t, createBlock as n, createCommentVNode as r, createElementBlock as i, createElementVNode as a, createTextVNode as o, createVNode as s, defineComponent as c, inject as ee, normalizeClass as te, onBeforeUnmount as ne, onMounted as re, openBlock as l, ref as u, renderList as ie, toDisplayString as d, unref as f, watch as ae, withCtx as p, withKeys as m, withModifiers as h } from "vue";
import { useRoute as oe } from "vue-router";
import { t as se } from "./client-DlPEoRga.js";
import { p as ce, t as le } from "./users-Dq-41RXu.js";
import { t as ue } from "./useToastStore-C-q9iRWV.js";
import { n as de } from "./useMessages-DlSv0oiA.js";
import { r as g } from "./wireErrors-BPJrp8Hi.js";
import { t as et } from "./Tabs-CRySBvEv.js";
import { t as _ } from "./Button-CuF_qgrT.js";
import { t as v } from "./Modal-27didfsW.js";
import { t as tt } from "./Select-BYDp3BI8.js";
import { t as y } from "./Input-BHyVgND6.js";
import { t as nt } from "./Switch-BeGr2qQG.js";
import { t as rt } from "./Badge-D8IkWnLr.js";
import { t as it } from "./Skeleton-C0xAhLqP.js";
import { t as b } from "./EmptyState-CWbF6ybR.js";
import { t as at } from "./Card-BtgoThuz.js";
import { n as ot, t as st } from "./Icon-CkPyiVbe.js";
// src/pages/ParentalControlsPage.vue?vue&type=script&setup=true&lang.ts
var ct = { class: "parental-page" }, lt = { class: "parental-page__head" }, ut = { class: "parental-page__eyebrow" }, dt = { class: "parental-page__title" }, en = {
	key: 0,
	class: "parental-page__profile-badge"
}, tn = {
	key: 1,
	class: "parental-page__profile-badge parental-page__profile-badge--unknown",
	role: "status"
}, nn = {
	key: 0,
	class: "parental-page__no-profile"
}, rn = { class: "parental-section" }, an = { class: "parental-section__toolbar" }, on = {
	key: 0,
	class: "parental-section__loading"
}, sn = {
	key: 3,
	class: "parental-section__list"
}, cn = [
	"aria-current",
	"onClick",
	"onKeydown"
], ln = { class: "parental-section__item-main" }, un = { class: "parental-section__item-name" }, dn = { class: "parental-section__item-meta" }, er = { class: "parental-section__item-actions" }, tr = { class: "parental-section" }, nr = { class: "parental-section__toolbar" }, rr = {
	key: 0,
	class: "parental-section__loading"
}, ir = {
	key: 3,
	class: "parental-section__list"
}, ar = [
	"aria-current",
	"onClick",
	"onKeydown"
], or = { class: "parental-section__item-main" }, sr = { class: "parental-section__item-name" }, cr = { class: "parental-section__item-actions" }, lr = { class: "parental-section" }, ur = { class: "parental-section__toolbar" }, dr = {
	key: 0,
	class: "parental-section__loading"
}, ei = { class: "parental-section__limits-row" }, ti = { class: "parental-section__limits-label" }, ni = { class: "parental-section__limits-value" }, ri = { class: "parental-section__limits-row" }, ii = { class: "parental-section__limits-label" }, ai = { class: "parental-section__limits-value" }, oi = {
	key: 0,
	class: "parental-form__error",
	role: "alert"
}, si = { class: "parental-form__row" }, ci = { class: "parental-form__days" }, li = { class: "parental-form__label" }, ui = { class: "parental-form__day-buttons" }, di = { class: "parental-form__actions" }, ea = {
	key: 0,
	class: "parental-form__error",
	role: "alert"
}, ta = { class: "parental-form__actions" }, na = {
	key: 0,
	class: "parental-form__error",
	role: "alert"
}, ra = { class: "parental-form__actions" }, ia = { key: 0 }, aa = { class: "parental-form__actions" }, oa = { key: 0 }, sa = { class: "parental-form__actions" }, x = /*#__PURE__*/ ot(/* @__PURE__ */ c({
	__name: "ParentalControlsPage",
	props: { client: {} },
	setup(c) {
		let ot = oe(), x = ue(), { t: S } = de(), ca = c, la = ee("apiBase", ""), C = ee("phlixConfig", null), ua = t(() => typeof la == "string" ? la : la?.value ?? ""), w = new le(ca.client ?? new se({ baseUrl: ua.value })), T = u([]), E = u(null), D = u(!0), O = u(null), da = t(() => T.value.find((e) => String(e.id) === String(E.value)) ?? null), k = 0;
		async function eo() {
			let e = E.value;
			if (!e) {
				k += 1, T.value = [], O.value = null, D.value = !1;
				return;
			}
			let t = ++k;
			D.value = !0, O.value = null;
			try {
				let n = await w.getProfile(e);
				if (t !== k) return;
				T.value = [n];
			} catch (e) {
				if (t !== k) return;
				T.value = [], O.value = g(e, S("parental.profileLoadError"), C?.locale);
			} finally {
				t === k && (D.value = !1);
			}
		}
		function to(e) {
			if (typeof e != "string") return null;
			let t = e.trim();
			return t === "" ? null : t;
		}
		re(() => {
			E.value = to(ot.query.profile), eo(), E.value && el(A.value);
		}), ae(() => to(ot.query.profile), (e) => {
			no(), E.value = e, eo(), e && el(A.value);
		});
		function no() {
			k += 1, B += 1, K += 1, $ += 1;
		}
		ne(() => {
			no();
		});
		let ro = [
			{
				value: "schedules",
				label: S("parental.schedules"),
				icon: "calendar"
			},
			{
				value: "tags",
				label: S("parental.tags"),
				icon: "bookmark"
			},
			{
				value: "streamLimits",
				label: S("parental.streamLimits"),
				icon: "play"
			}
		], A = u("schedules"), io = [
			"mon",
			"tue",
			"wed",
			"thu",
			"fri",
			"sat",
			"sun"
		], j = u([]), ao = u(!1), M = u(null), N = u(0), P = u(!1), F = u(null), I = u({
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
		}), L = u(null), R = u(!1), oo = u(!1), z = u(null), so = t({
			get: () => z.value !== null,
			set: (e) => {
				e || (z.value = null);
			}
		}), B = 0;
		async function co() {
			if (!E.value) return;
			let e = ++B;
			ao.value = !0, M.value = null;
			try {
				let t = await w.profileSchedules(E.value);
				if (e !== B) return;
				j.value = t, N.value = Math.min(N.value, j.value.length - 1);
			} catch (t) {
				if (e !== B) return;
				M.value = g(t, S("parental.loadErrorSchedules"), C?.locale);
			} finally {
				e === B && (ao.value = !1);
			}
		}
		function lo() {
			F.value = null, I.value = {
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
			}, L.value = null, P.value = !0;
		}
		function uo(e) {
			F.value = e, I.value = {
				name: e.name,
				startTime: e.start_time.substring(0, 5),
				endTime: e.end_time.substring(0, 5),
				daysOfWeek: [...e.days_of_week],
				isActive: e.is_active
			}, L.value = null, P.value = !0;
		}
		let es = /^([01]\d|2[0-3]):[0-5]\d$/;
		function ts(e) {
			return e.length === 5 ? `${e}:00` : e;
		}
		function ns() {
			return I.value.name.trim() ? I.value.name.length > 100 ? S("parental.nameTooLong") : es.test(I.value.startTime) ? es.test(I.value.endTime) ? I.value.daysOfWeek.length === 0 ? S("parental.daysRequired") : null : S("parental.endTimeInvalid") : S("parental.startTimeInvalid") : S("parental.nameRequired");
		}
		async function rs() {
			if (!E.value || R.value) return;
			let e = ns();
			if (e) L.value = e;
			else {
				R.value = !0;
				try {
					F.value ? await w.updateProfileSchedule(E.value, F.value.id, I.value.name.trim(), ts(I.value.startTime), ts(I.value.endTime), I.value.daysOfWeek, I.value.isActive) : await w.createProfileSchedule(E.value, I.value.name.trim(), ts(I.value.startTime), ts(I.value.endTime), I.value.daysOfWeek, I.value.isActive), x.success(F.value ? S("parental.scheduleUpdated") : S("parental.scheduleCreated")), P.value = !1, await co();
				} catch (e) {
					L.value = g(e, S("parental.scheduleSaveError"), C?.locale);
				} finally {
					R.value = !1;
				}
			}
		}
		async function is(e) {
			if (E.value && !oo.value) {
				oo.value = !0;
				try {
					await w.deleteProfileSchedule(E.value, e.id), x.success(S("parental.scheduleDeleted")), z.value = null, await co();
				} catch (e) {
					x.error(g(e, S("parental.scheduleDeleteError"), C?.locale)), z.value = null;
				} finally {
					oo.value = !1;
				}
			}
		}
		let as = [
			"sun",
			"mon",
			"tue",
			"wed",
			"thu",
			"fri",
			"sat"
		], os = Date.UTC(2026, 0, 4), ss = t(() => {
			let e = (C?.locale ?? "en").replace(/_/g, "-"), t = new Intl.DateTimeFormat(e, {
				weekday: "short",
				timeZone: "UTC"
			}), n = {};
			return as.forEach((e, r) => {
				n[e] = t.format(new Date(os + r * 864e5));
			}), n;
		}), cs = [{
			value: "blocked",
			label: S("parental.tagBlocked")
		}, {
			value: "allowed",
			label: S("parental.tagAllowed")
		}], ls = u([]), us = u(!1), ds = u(null), V = u(0), H = u(!1), U = u({
			tag: "",
			tagType: "blocked"
		}), W = u(null), ec = u(!1), tc = u(!1), G = u(null), nc = t({
			get: () => G.value !== null,
			set: (e) => {
				e || (G.value = null);
			}
		}), K = 0;
		async function rc() {
			if (!E.value) return;
			let e = ++K;
			us.value = !0, ds.value = null;
			try {
				let t = await w.profileTags(E.value);
				if (e !== K) return;
				ls.value = t, V.value = Math.min(V.value, ls.value.length - 1);
			} catch (t) {
				if (e !== K) return;
				ds.value = g(t, S("parental.loadErrorTags"), C?.locale);
			} finally {
				e === K && (us.value = !1);
			}
		}
		function ic() {
			U.value = {
				tag: "",
				tagType: "blocked"
			}, W.value = null, H.value = !0;
		}
		async function ac() {
			if (!E.value || ec.value) return;
			let e = U.value.tag.trim();
			if (!e) W.value = S("parental.tagNameRequired");
			else if (e.length > 100) W.value = S("parental.tagTooLong");
			else {
				ec.value = !0;
				try {
					await w.addProfileTag(E.value, e, U.value.tagType), x.success(S("parental.tagAdded")), H.value = !1, await rc();
				} catch (e) {
					W.value = g(e, S("parental.tagAddError"), C?.locale);
				} finally {
					ec.value = !1;
				}
			}
		}
		async function oc(e) {
			if (E.value && !tc.value) {
				tc.value = !0;
				try {
					await w.deleteProfileTag(E.value, e.id), x.success(S("parental.tagRemoved")), G.value = null, await rc();
				} catch (e) {
					x.error(g(e, S("parental.tagRemoveError"), C?.locale)), G.value = null;
				} finally {
					tc.value = !1;
				}
			}
		}
		let q = u(null), sc = u(!1), J = u(null), Y = u(!1), X = u({
			maxConcurrentStreams: 1,
			maxTotalBandwidthKbps: ""
		}), Z = u(null), Q = u(!1);
		function cc(e, t) {
			let n = typeof e == "number" ? e : parseInt(e.trim(), 10);
			return !Number.isFinite(n) || n < t ? null : Math.trunc(n);
		}
		let $ = 0;
		async function lc() {
			if (!E.value) return;
			let e = ++$;
			sc.value = !0, J.value = null;
			try {
				let t = await w.profileStreamLimits(E.value);
				if (e !== $) return;
				q.value = t;
			} catch (t) {
				if (e !== $) return;
				J.value = g(t, S("parental.loadErrorStreamLimits"), C?.locale);
			} finally {
				e === $ && (sc.value = !1);
			}
		}
		function uc() {
			X.value = {
				maxConcurrentStreams: q.value?.max_concurrent_streams ?? 1,
				maxTotalBandwidthKbps: q.value?.max_total_bandwidth_kbps?.toString() ?? ""
			}, Z.value = null, Y.value = !0;
		}
		async function dc() {
			if (E.value && !Q.value) {
				Q.value = !0;
				try {
					let e = cc(X.value.maxConcurrentStreams, 1);
					if (e === null) {
						Z.value = S("parental.maxStreamsMin");
						return;
					}
					let t = cc(X.value.maxTotalBandwidthKbps, 1);
					await w.updateProfileStreamLimits(E.value, e, t), x.success(S("parental.streamLimitsUpdated")), Y.value = !1, await lc();
				} catch (e) {
					Z.value = g(e, S("parental.streamLimitsSaveError"), C?.locale);
				} finally {
					Q.value = !1;
				}
			}
		}
		async function el(e) {
			switch (e) {
				case "schedules":
					await co();
					break;
				case "tags":
					await rc();
					break;
				case "streamLimits": await lc();
			}
		}
		function tl(e) {
			[
				"schedules",
				"tags",
				"streamLimits"
			].includes(e) && (A.value = e, el(e));
		}
		return (t, c) => (l(), i("div", ct, [
			a("header", lt, [a("div", null, [a("p", ut, d(f(S)("parental.eyebrow")), 1), a("h1", dt, d(f(S)("parental.title")), 1)]), da.value ? (l(), i("div", en, [
				s(st, {
					name: "user",
					size: "sm"
				}),
				o(" " + d(da.value.name) + " ", 1),
				s(rt, { tone: "neutral" }, {
					default: p(() => [o(d(f(ce)(da.value)), 1)]),
					_: 1
				})
			])) : E.value && !D.value ? (l(), i("div", tn, [
				s(st, {
					name: "alert",
					size: "sm"
				}),
				o(" " + d(f(S)("parental.unidentifiedProfile", { id: E.value })) + " ", 1),
				s(rt, { tone: "error" }, {
					default: p(() => [o(d(O.value ?? f(S)("common.notFound")), 1)]),
					_: 1
				})
			])) : r("", !0)]),
			E.value ? (l(), n(et, {
				key: 1,
				modelValue: A.value,
				"onUpdate:modelValue": [c[0] ||= (e) => A.value = e, tl],
				tabs: ro,
				label: f(S)("parental.sectionsAriaLabel")
			}, {
				schedules: p(() => [a("div", rn, [a("div", an, [s(_, {
					variant: "solid",
					size: "sm",
					"left-icon": "plus",
					onClick: lo
				}, {
					default: p(() => [o(d(f(S)("parental.createSchedule")), 1)]),
					_: 1
				})]), ao.value ? (l(), i("div", on, [s(it, {
					variant: "text",
					lines: 6
				})])) : M.value ? (l(), n(b, {
					key: 1,
					icon: "alert",
					title: f(S)("parental.loadErrorSchedulesTitle"),
					description: M.value,
					role: "alert"
				}, {
					actions: p(() => [s(_, {
						variant: "ghost",
						size: "sm",
						"left-icon": "rewind",
						onClick: co
					}, {
						default: p(() => [o(d(f(S)("parental.retry")), 1)]),
						_: 1
					})]),
					_: 1
				}, 8, ["title", "description"])) : j.value.length === 0 ? (l(), n(b, {
					key: 2,
					icon: "calendar",
					title: f(S)("parental.noSchedules"),
					description: f(S)("parental.noSchedulesHint")
				}, null, 8, ["title", "description"])) : (l(), i("div", sn, [(l(!0), i(e, null, ie(j.value, (e, t) => (l(), i("div", {
					key: e.id,
					class: te(["parental-section__item", { "is-selected": t === N.value }])
				}, [a("button", {
					type: "button",
					class: "parental-section__item-select",
					"aria-current": t === N.value ? "true" : void 0,
					onClick: (e) => N.value = t,
					onKeydown: [m(h((e) => N.value = t, ["prevent"]), ["enter"]), m(h((e) => N.value = t, ["prevent"]), ["space"])]
				}, [a("span", ln, [a("span", un, d(e.name), 1), a("span", dn, d(e.start_time.substring(0, 5)) + " – " + d(e.end_time.substring(0, 5)) + " \xA0·\xA0 " + d(e.days_of_week.map((e) => ss.value[e] ?? e).join(", ")), 1)])], 40, cn), a("div", er, [
					s(rt, { tone: e.is_active ? "success" : "neutral" }, {
						default: p(() => [o(d(e.is_active ? f(S)("parental.active") : f(S)("parental.inactive")), 1)]),
						_: 2
					}, 1032, ["tone"]),
					s(_, {
						variant: "ghost",
						size: "sm",
						onClick: (t) => uo(e)
					}, {
						default: p(() => [o(d(f(S)("common.edit")), 1)]),
						_: 1
					}, 8, ["onClick"]),
					s(_, {
						variant: "ghost",
						size: "sm",
						onClick: (t) => function(e) {
							z.value = e;
						}(e)
					}, {
						default: p(() => [o(d(f(S)("common.delete")), 1)]),
						_: 1
					}, 8, ["onClick"])
				])], 2))), 128))]))])]),
				tags: p(() => [a("div", tr, [a("div", nr, [s(_, {
					variant: "solid",
					size: "sm",
					"left-icon": "plus",
					onClick: ic
				}, {
					default: p(() => [o(d(f(S)("parental.addTag")), 1)]),
					_: 1
				})]), us.value ? (l(), i("div", rr, [s(it, {
					variant: "text",
					lines: 4
				})])) : ds.value ? (l(), n(b, {
					key: 1,
					icon: "alert",
					title: f(S)("parental.loadErrorTagsTitle"),
					description: ds.value,
					role: "alert"
				}, {
					actions: p(() => [s(_, {
						variant: "ghost",
						size: "sm",
						"left-icon": "rewind",
						onClick: rc
					}, {
						default: p(() => [o(d(f(S)("parental.retry")), 1)]),
						_: 1
					})]),
					_: 1
				}, 8, ["title", "description"])) : ls.value.length === 0 ? (l(), n(b, {
					key: 2,
					icon: "bookmark",
					title: f(S)("parental.noTags"),
					description: f(S)("parental.noTagsHint")
				}, null, 8, ["title", "description"])) : (l(), i("div", ir, [(l(!0), i(e, null, ie(ls.value, (e, t) => (l(), i("div", {
					key: e.id,
					class: te(["parental-section__item", { "is-selected": t === V.value }])
				}, [a("button", {
					type: "button",
					class: "parental-section__item-select",
					"aria-current": t === V.value ? "true" : void 0,
					onClick: (e) => V.value = t,
					onKeydown: [m(h((e) => V.value = t, ["prevent"]), ["enter"]), m(h((e) => V.value = t, ["prevent"]), ["space"])]
				}, [a("span", or, [a("span", sr, d(e.tag), 1)])], 40, ar), a("div", cr, [s(rt, { tone: e.tag_type === "blocked" ? "error" : "success" }, {
					default: p(() => [o(d(e.tag_type === "blocked" ? f(S)("parental.tagBlocked") : f(S)("parental.tagAllowed")), 1)]),
					_: 2
				}, 1032, ["tone"]), s(_, {
					variant: "ghost",
					size: "sm",
					onClick: (t) => function(e) {
						G.value = e;
					}(e)
				}, {
					default: p(() => [o(d(f(S)("common.remove")), 1)]),
					_: 1
				}, 8, ["onClick"])])], 2))), 128))]))])]),
				streamLimits: p(() => [a("div", lr, [a("div", ur, [s(_, {
					variant: "solid",
					size: "sm",
					"left-icon": "settings",
					onClick: uc
				}, {
					default: p(() => [o(d(f(S)("parental.updateLimits")), 1)]),
					_: 1
				})]), sc.value ? (l(), i("div", dr, [s(it, {
					variant: "text",
					lines: 4
				})])) : J.value ? (l(), n(b, {
					key: 1,
					icon: "alert",
					title: f(S)("parental.loadErrorStreamLimitsTitle"),
					description: J.value,
					role: "alert"
				}, {
					actions: p(() => [s(_, {
						variant: "ghost",
						size: "sm",
						"left-icon": "rewind",
						onClick: lc
					}, {
						default: p(() => [o(d(f(S)("parental.retry")), 1)]),
						_: 1
					})]),
					_: 1
				}, 8, ["title", "description"])) : (l(), n(at, {
					key: 2,
					class: "parental-section__limits-card"
				}, {
					default: p(() => [a("div", ei, [a("span", ti, d(f(S)("parental.maxConcurrentStreams")), 1), a("span", ni, d(q.value?.max_concurrent_streams ?? f(S)("common.notSet")), 1)]), a("div", ri, [a("span", ii, d(f(S)("parental.maxBandwidth")), 1), a("span", ai, d(q.value?.max_total_bandwidth_kbps ?? f(S)("common.notSet")), 1)])]),
					_: 1
				}))])]),
				_: 1
			}, 8, ["modelValue", "label"])) : (l(), i("div", nn, [s(b, {
				icon: "user",
				title: f(S)("parental.noProfileSelected"),
				description: f(S)("parental.noProfileSelectedHint")
			}, null, 8, ["title", "description"])])),
			s(v, {
				modelValue: P.value,
				"onUpdate:modelValue": c[6] ||= (e) => P.value = e,
				title: F.value ? f(S)("parental.editSchedule") : f(S)("parental.createSchedule"),
				size: "sm"
			}, {
				default: p(() => [a("form", {
					class: "parental-form",
					onSubmit: h(rs, ["prevent"])
				}, [
					L.value ? (l(), i("p", oi, d(L.value), 1)) : r("", !0),
					s(y, {
						modelValue: I.value.name,
						"onUpdate:modelValue": c[1] ||= (e) => I.value.name = e,
						label: f(S)("parental.scheduleName"),
						placeholder: f(S)("parental.scheduleNamePlaceholder")
					}, null, 8, [
						"modelValue",
						"label",
						"placeholder"
					]),
					a("div", si, [s(y, {
						modelValue: I.value.startTime,
						"onUpdate:modelValue": c[2] ||= (e) => I.value.startTime = e,
						label: f(S)("parental.startTime"),
						placeholder: "08:00"
					}, null, 8, ["modelValue", "label"]), s(y, {
						modelValue: I.value.endTime,
						"onUpdate:modelValue": c[3] ||= (e) => I.value.endTime = e,
						label: f(S)("parental.endTime"),
						placeholder: "22:00"
					}, null, 8, ["modelValue", "label"])]),
					a("div", ci, [a("label", li, d(f(S)("parental.days")), 1), a("div", ui, [(l(), i(e, null, ie(io, (e) => s(_, {
						key: e,
						size: "sm",
						variant: I.value.daysOfWeek.includes(e) ? "solid" : "ghost",
						onClick: (t) => function(e) {
							let t = I.value.daysOfWeek.indexOf(e);
							t === -1 ? I.value.daysOfWeek.push(e) : I.value.daysOfWeek.splice(t, 1);
						}(e)
					}, {
						default: p(() => [o(d(ss.value[e] ?? e), 1)]),
						_: 2
					}, 1032, ["variant", "onClick"])), 64))])]),
					s(nt, {
						modelValue: I.value.isActive,
						"onUpdate:modelValue": c[4] ||= (e) => I.value.isActive = e,
						label: f(S)("parental.active")
					}, null, 8, ["modelValue", "label"]),
					a("div", di, [s(_, {
						variant: "ghost",
						type: "button",
						onClick: c[5] ||= (e) => P.value = !1
					}, {
						default: p(() => [o(d(f(S)("common.cancel")), 1)]),
						_: 1
					}), s(_, {
						variant: "solid",
						type: "submit",
						loading: R.value
					}, {
						default: p(() => [o(d(F.value ? f(S)("common.update") : f(S)("common.create")), 1)]),
						_: 1
					}, 8, ["loading"])])
				], 32)]),
				_: 1
			}, 8, ["modelValue", "title"]),
			s(v, {
				modelValue: H.value,
				"onUpdate:modelValue": c[10] ||= (e) => H.value = e,
				title: f(S)("parental.addTag"),
				size: "sm"
			}, {
				default: p(() => [a("form", {
					class: "parental-form",
					onSubmit: h(ac, ["prevent"])
				}, [
					W.value ? (l(), i("p", ea, d(W.value), 1)) : r("", !0),
					s(y, {
						modelValue: U.value.tag,
						"onUpdate:modelValue": c[7] ||= (e) => U.value.tag = e,
						label: f(S)("parental.tagName"),
						placeholder: f(S)("parental.tagNamePlaceholder")
					}, null, 8, [
						"modelValue",
						"label",
						"placeholder"
					]),
					s(tt, {
						modelValue: U.value.tagType,
						"onUpdate:modelValue": c[8] ||= (e) => U.value.tagType = e,
						label: f(S)("parental.tagType"),
						options: cs
					}, null, 8, ["modelValue", "label"]),
					a("div", ta, [s(_, {
						variant: "ghost",
						type: "button",
						onClick: c[9] ||= (e) => H.value = !1
					}, {
						default: p(() => [o(d(f(S)("common.cancel")), 1)]),
						_: 1
					}), s(_, {
						variant: "solid",
						type: "submit",
						loading: ec.value
					}, {
						default: p(() => [o(d(f(S)("parental.addTag")), 1)]),
						_: 1
					}, 8, ["loading"])])
				], 32)]),
				_: 1
			}, 8, ["modelValue", "title"]),
			s(v, {
				modelValue: Y.value,
				"onUpdate:modelValue": c[14] ||= (e) => Y.value = e,
				title: f(S)("parental.updateStreamLimits"),
				size: "sm"
			}, {
				default: p(() => [a("form", {
					class: "parental-form",
					onSubmit: h(dc, ["prevent"])
				}, [
					Z.value ? (l(), i("p", na, d(Z.value), 1)) : r("", !0),
					s(y, {
						modelValue: X.value.maxConcurrentStreams,
						"onUpdate:modelValue": c[11] ||= (e) => X.value.maxConcurrentStreams = e,
						modelModifiers: { number: !0 },
						label: f(S)("parental.maxConcurrentStreams"),
						type: "number",
						min: "1"
					}, null, 8, ["modelValue", "label"]),
					s(y, {
						modelValue: X.value.maxTotalBandwidthKbps,
						"onUpdate:modelValue": c[12] ||= (e) => X.value.maxTotalBandwidthKbps = e,
						label: f(S)("parental.maxBandwidth"),
						type: "number",
						min: "0",
						placeholder: f(S)("parental.maxBandwidthPlaceholder")
					}, null, 8, [
						"modelValue",
						"label",
						"placeholder"
					]),
					a("div", ra, [s(_, {
						variant: "ghost",
						type: "button",
						onClick: c[13] ||= (e) => Y.value = !1
					}, {
						default: p(() => [o(d(f(S)("common.cancel")), 1)]),
						_: 1
					}), s(_, {
						variant: "solid",
						type: "submit",
						loading: Q.value
					}, {
						default: p(() => [o(d(f(S)("common.update")), 1)]),
						_: 1
					}, 8, ["loading"])])
				], 32)]),
				_: 1
			}, 8, ["modelValue", "title"]),
			s(v, {
				modelValue: so.value,
				"onUpdate:modelValue": c[17] ||= (e) => so.value = e,
				title: f(S)("parental.deleteSchedule"),
				size: "sm"
			}, {
				default: p(() => [z.value ? (l(), i("p", ia, d(f(S)("parental.deleteScheduleConfirm", { name: z.value.name })), 1)) : r("", !0), a("div", aa, [s(_, {
					variant: "ghost",
					onClick: c[15] ||= (e) => z.value = null
				}, {
					default: p(() => [o(d(f(S)("common.cancel")), 1)]),
					_: 1
				}), s(_, {
					variant: "danger",
					loading: oo.value,
					onClick: c[16] ||= (e) => z.value && is(z.value)
				}, {
					default: p(() => [o(d(f(S)("common.delete")), 1)]),
					_: 1
				}, 8, ["loading"])])]),
				_: 1
			}, 8, ["modelValue", "title"]),
			s(v, {
				modelValue: nc.value,
				"onUpdate:modelValue": c[20] ||= (e) => nc.value = e,
				title: f(S)("parental.removeTag"),
				size: "sm"
			}, {
				default: p(() => [G.value ? (l(), i("p", oa, d(f(S)("parental.removeTagConfirm", { tag: G.value.tag })), 1)) : r("", !0), a("div", sa, [s(_, {
					variant: "ghost",
					onClick: c[18] ||= (e) => G.value = null
				}, {
					default: p(() => [o(d(f(S)("common.cancel")), 1)]),
					_: 1
				}), s(_, {
					variant: "danger",
					loading: tc.value,
					onClick: c[19] ||= (e) => G.value && oc(G.value)
				}, {
					default: p(() => [o(d(f(S)("common.remove")), 1)]),
					_: 1
				}, 8, ["loading"])])]),
				_: 1
			}, 8, ["modelValue", "title"])
		]));
	}
}), [["__scopeId", "data-v-c7429ede"]]);
export { x as default };

//# sourceMappingURL=ParentalControlsPage-BXyngeoQ.js.map