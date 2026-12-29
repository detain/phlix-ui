import { Fragment as e, computed as t, createBlock as n, createCommentVNode as r, createElementBlock as i, createElementVNode as a, createTextVNode as o, createVNode as s, defineComponent as c, inject as ee, normalizeClass as te, onBeforeUnmount as ne, onMounted as re, openBlock as l, ref as u, renderList as ie, toDisplayString as d, unref as f, watch as ae, withCtx as p, withKeys as m, withModifiers as h } from "vue";
import { useRoute as oe } from "vue-router";
import { t as se } from "./client-BLN7bmAX.js";
import { p as ce, t as le } from "./users-CyUrls-s.js";
import { t as ue } from "./useToastStore-C-q9iRWV.js";
import { n as de } from "./useMessages-Io0kI8ve.js";
import { r as g } from "./wireErrors-Bbm1OYuH.js";
import { t as et } from "./Tabs-CwGOSVlk.js";
import { t as _ } from "./Button-QQDb-ndZ.js";
import { t as v } from "./Modal-Djzb0abX.js";
import { t as tt } from "./Select-BAhdpval.js";
import { t as y } from "./Input-BM1XPzej.js";
import { t as nt } from "./Switch-1uIzLPnQ.js";
import { t as rt } from "./Badge-FwbmCPFd.js";
import { t as it } from "./Skeleton-DCfE7n-J.js";
import { t as b } from "./EmptyState-BBZbW_A-.js";
import { t as at } from "./Card-C25Eg7jX.js";
import { d as ot, f as st } from "./messages-DK5SZmXa.js";
// src/pages/ParentalControlsPage.vue?vue&type=script&setup=true&lang.ts
var ct = { class: "parental-page" }, lt = { class: "parental-page__head" }, ut = { class: "parental-page__title" }, dt = {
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
}, na = { class: "parental-form__actions" }, ra = { key: 0 }, ia = { class: "parental-form__actions" }, aa = { key: 0 }, oa = { class: "parental-form__actions" }, x = /*#__PURE__*/ st(/* @__PURE__ */ c({
	__name: "ParentalControlsPage",
	props: { client: {} },
	setup(c) {
		let st = oe(), x = ue(), { t: S } = de(), sa = c, ca = ee("apiBase", ""), C = ee("phlixConfig", null), la = t(() => typeof ca == "string" ? ca : ca?.value ?? ""), w = new le(sa.client ?? new se({ baseUrl: la.value })), T = u([]), E = u(null), D = u(!0), O = u(null), ua = t(() => T.value.find((e) => String(e.id) === String(E.value)) ?? null), k = 0;
		async function da() {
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
		function eo(e) {
			if (typeof e != "string") return null;
			let t = e.trim();
			return t === "" ? null : t;
		}
		re(() => {
			E.value = eo(st.query.profile), da(), E.value && cc(A.value);
		}), ae(() => eo(st.query.profile), (e) => {
			to(), E.value = e, da(), e && cc(A.value);
		});
		function to() {
			k += 1, V += 1, J += 1, $ += 1;
		}
		ne(() => {
			to();
		});
		let no = [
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
		], A = u("schedules"), ro = [
			"mon",
			"tue",
			"wed",
			"thu",
			"fri",
			"sat",
			"sun"
		], j = u([]), io = u(!1), M = u(null), N = u(0), P = u(!1), F = u(null), I = u({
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
		}), L = u(null), R = u(!1), z = u(!1), B = u(null), ao = t({
			get: () => B.value !== null,
			set: (e) => {
				e || (B.value = null);
			}
		}), V = 0;
		async function H() {
			if (!E.value) return;
			let e = ++V;
			io.value = !0, M.value = null;
			try {
				let t = await w.profileSchedules(E.value);
				if (e !== V) return;
				j.value = t, N.value = Math.min(N.value, j.value.length - 1);
			} catch (t) {
				if (e !== V) return;
				M.value = g(t, S("parental.loadErrorSchedules"), C?.locale);
			} finally {
				e === V && (io.value = !1);
			}
		}
		function oo() {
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
		function so(e) {
			F.value = e, I.value = {
				name: e.name,
				startTime: e.start_time.substring(0, 5),
				endTime: e.end_time.substring(0, 5),
				daysOfWeek: [...e.days_of_week],
				isActive: e.is_active
			}, L.value = null, P.value = !0;
		}
		let co = /^([01]\d|2[0-3]):[0-5]\d$/;
		function lo(e) {
			return e.length === 5 ? `${e}:00` : e;
		}
		function uo() {
			return I.value.name.trim() ? I.value.name.length > 100 ? "Name must be 100 characters or less." : co.test(I.value.startTime) ? co.test(I.value.endTime) ? I.value.daysOfWeek.length === 0 ? "At least one day is required." : null : "Invalid end time. Use HH:MM (24-hour)." : "Invalid start time. Use HH:MM (24-hour)." : "Name is required.";
		}
		async function es() {
			if (!E.value || R.value) return;
			let e = uo();
			if (e) L.value = e;
			else {
				R.value = !0;
				try {
					F.value ? await w.updateProfileSchedule(E.value, F.value.id, I.value.name.trim(), lo(I.value.startTime), lo(I.value.endTime), I.value.daysOfWeek, I.value.isActive) : await w.createProfileSchedule(E.value, I.value.name.trim(), lo(I.value.startTime), lo(I.value.endTime), I.value.daysOfWeek, I.value.isActive), x.success(F.value ? S("parental.scheduleUpdated") : S("parental.scheduleCreated")), P.value = !1, await H();
				} catch (e) {
					L.value = g(e, S("parental.scheduleSaveError"), C?.locale);
				} finally {
					R.value = !1;
				}
			}
		}
		async function ts(e) {
			if (E.value && !z.value) {
				z.value = !0;
				try {
					await w.deleteProfileSchedule(E.value, e.id), x.success(S("parental.scheduleDeleted")), B.value = null, await H();
				} catch (e) {
					x.error(g(e, S("parental.scheduleDeleteError"), C?.locale)), B.value = null;
				} finally {
					z.value = !1;
				}
			}
		}
		let ns = [{
			value: "blocked",
			label: S("parental.tagBlocked")
		}, {
			value: "allowed",
			label: S("parental.tagAllowed")
		}], rs = u([]), is = u(!1), as = u(null), U = u(0), W = u(!1), G = u({
			tag: "",
			tagType: "blocked"
		}), K = u(null), os = u(!1), ss = u(!1), q = u(null), cs = t({
			get: () => q.value !== null,
			set: (e) => {
				e || (q.value = null);
			}
		}), J = 0;
		async function ls() {
			if (!E.value) return;
			let e = ++J;
			is.value = !0, as.value = null;
			try {
				let t = await w.profileTags(E.value);
				if (e !== J) return;
				rs.value = t, U.value = Math.min(U.value, rs.value.length - 1);
			} catch (t) {
				if (e !== J) return;
				as.value = g(t, S("parental.loadErrorTags"), C?.locale);
			} finally {
				e === J && (is.value = !1);
			}
		}
		function us() {
			G.value = {
				tag: "",
				tagType: "blocked"
			}, K.value = null, W.value = !0;
		}
		async function ds() {
			if (!E.value || os.value) return;
			let e = G.value.tag.trim();
			if (!e) K.value = "Tag name is required.";
			else if (e.length > 100) K.value = "Tag must be 100 characters or less.";
			else {
				os.value = !0;
				try {
					await w.addProfileTag(E.value, e, G.value.tagType), x.success(S("parental.tagAdded")), W.value = !1, await ls();
				} catch (e) {
					K.value = g(e, S("parental.tagAddError"), C?.locale);
				} finally {
					os.value = !1;
				}
			}
		}
		async function ec(e) {
			if (E.value && !ss.value) {
				ss.value = !0;
				try {
					await w.deleteProfileTag(E.value, e.id), x.success(S("parental.tagRemoved")), q.value = null, await ls();
				} catch (e) {
					x.error(g(e, S("parental.tagRemoveError"), C?.locale)), q.value = null;
				} finally {
					ss.value = !1;
				}
			}
		}
		let Y = u(null), tc = u(!1), nc = u(null), X = u(!1), Z = u({
			maxConcurrentStreams: 1,
			maxTotalBandwidthKbps: ""
		}), Q = u(null), rc = u(!1);
		function ic(e, t) {
			let n = typeof e == "number" ? e : parseInt(e.trim(), 10);
			return !Number.isFinite(n) || n < t ? null : Math.trunc(n);
		}
		let $ = 0;
		async function ac() {
			if (!E.value) return;
			let e = ++$;
			tc.value = !0, nc.value = null;
			try {
				let t = await w.profileStreamLimits(E.value);
				if (e !== $) return;
				Y.value = t;
			} catch (t) {
				if (e !== $) return;
				nc.value = g(t, S("parental.loadErrorStreamLimits"), C?.locale);
			} finally {
				e === $ && (tc.value = !1);
			}
		}
		function oc() {
			Z.value = {
				maxConcurrentStreams: Y.value?.max_concurrent_streams ?? 1,
				maxTotalBandwidthKbps: Y.value?.max_total_bandwidth_kbps?.toString() ?? ""
			}, Q.value = null, X.value = !0;
		}
		async function sc() {
			if (E.value && !rc.value) {
				rc.value = !0;
				try {
					let e = ic(Z.value.maxConcurrentStreams, 1);
					if (e === null) {
						Q.value = "Max concurrent streams must be at least 1.";
						return;
					}
					let t = ic(Z.value.maxTotalBandwidthKbps, 1);
					await w.updateProfileStreamLimits(E.value, e, t), x.success(S("parental.streamLimitsUpdated")), X.value = !1, await ac();
				} catch (e) {
					Q.value = g(e, S("parental.streamLimitsSaveError"), C?.locale);
				} finally {
					rc.value = !1;
				}
			}
		}
		async function cc(e) {
			switch (e) {
				case "schedules":
					await H();
					break;
				case "tags":
					await ls();
					break;
				case "streamLimits": await ac();
			}
		}
		function lc(e) {
			[
				"schedules",
				"tags",
				"streamLimits"
			].includes(e) && (A.value = e, cc(e));
		}
		return (t, c) => (l(), i("div", ct, [
			a("header", lt, [a("div", null, [c[21] ||= a("p", { class: "parental-page__eyebrow" }, "Profile controls", -1), a("h1", ut, d(f(S)("parental.title")), 1)]), ua.value ? (l(), i("div", dt, [
				s(ot, {
					name: "user",
					size: "sm"
				}),
				o(" " + d(ua.value.name) + " ", 1),
				s(rt, { tone: "neutral" }, {
					default: p(() => [o(d(f(ce)(ua.value)), 1)]),
					_: 1
				})
			])) : E.value && !D.value ? (l(), i("div", en, [
				s(ot, {
					name: "alert",
					size: "sm"
				}),
				o(" Unidentified profile #" + d(E.value) + " ", 1),
				s(rt, { tone: "error" }, {
					default: p(() => [o(d(O.value ?? "Not found"), 1)]),
					_: 1
				})
			])) : r("", !0)]),
			E.value ? (l(), n(et, {
				key: 1,
				modelValue: A.value,
				"onUpdate:modelValue": [c[0] ||= (e) => A.value = e, lc],
				tabs: no,
				label: "Parental control sections"
			}, {
				schedules: p(() => [a("div", nn, [a("div", rn, [c[22] ||= a("p", { class: "parental-section__hint" }, [
					a("kbd", null, "c"),
					o(" create \xA0 "),
					a("kbd", null, "E"),
					o(" edit \xA0 "),
					a("kbd", null, "x"),
					o(" delete \xA0 "),
					a("kbd", null, "r"),
					o(" refresh ")
				], -1), s(_, {
					variant: "solid",
					size: "sm",
					"left-icon": "plus",
					onClick: oo
				}, {
					default: p(() => [o(d(f(S)("parental.createSchedule")), 1)]),
					_: 1
				})]), io.value ? (l(), i("div", an, [s(it, {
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
						onClick: H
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
				}, null, 8, ["title", "description"])) : (l(), i("div", on, [(l(!0), i(e, null, ie(j.value, (e, t) => (l(), i("div", {
					key: e.id,
					class: te(["parental-section__item", { "is-selected": t === N.value }])
				}, [a("button", {
					type: "button",
					class: "parental-section__item-select",
					"aria-current": t === N.value ? "true" : void 0,
					onClick: (e) => N.value = t,
					onKeydown: [m(h((e) => N.value = t, ["prevent"]), ["enter"]), m(h((e) => N.value = t, ["prevent"]), ["space"])]
				}, [a("span", cn, [a("span", ln, d(e.name), 1), a("span", un, d(e.start_time.substring(0, 5)) + " – " + d(e.end_time.substring(0, 5)) + " \xA0·\xA0 " + d(function(e) {
					let t = {
						mon: "Mon",
						tue: "Tue",
						wed: "Wed",
						thu: "Thu",
						fri: "Fri",
						sat: "Sat",
						sun: "Sun"
					};
					return e.map((e) => t[e] ?? e).join(", ");
				}(e.days_of_week)), 1)])], 40, sn), a("div", dn, [
					s(rt, { tone: e.is_active ? "success" : "neutral" }, {
						default: p(() => [o(d(e.is_active ? f(S)("parental.active") : f(S)("parental.inactive")), 1)]),
						_: 2
					}, 1032, ["tone"]),
					s(_, {
						variant: "ghost",
						size: "sm",
						onClick: (t) => so(e)
					}, {
						default: p(() => [...c[23] ||= [o("Edit", -1)]]),
						_: 1
					}, 8, ["onClick"]),
					s(_, {
						variant: "ghost",
						size: "sm",
						onClick: (t) => function(e) {
							B.value = e;
						}(e)
					}, {
						default: p(() => [...c[24] ||= [o("Delete", -1)]]),
						_: 1
					}, 8, ["onClick"])
				])], 2))), 128))]))])]),
				tags: p(() => [a("div", er, [a("div", tr, [c[25] ||= a("p", { class: "parental-section__hint" }, [
					a("kbd", null, "c"),
					o(" create \xA0 "),
					a("kbd", null, "x"),
					o(" delete \xA0 "),
					a("kbd", null, "r"),
					o(" refresh")
				], -1), s(_, {
					variant: "solid",
					size: "sm",
					"left-icon": "plus",
					onClick: us
				}, {
					default: p(() => [o(d(f(S)("parental.addTag")), 1)]),
					_: 1
				})]), is.value ? (l(), i("div", nr, [s(it, {
					variant: "text",
					lines: 4
				})])) : as.value ? (l(), n(b, {
					key: 1,
					icon: "alert",
					title: f(S)("parental.loadErrorTagsTitle"),
					description: as.value,
					role: "alert"
				}, {
					actions: p(() => [s(_, {
						variant: "ghost",
						size: "sm",
						"left-icon": "rewind",
						onClick: ls
					}, {
						default: p(() => [o(d(f(S)("parental.retry")), 1)]),
						_: 1
					})]),
					_: 1
				}, 8, ["title", "description"])) : rs.value.length === 0 ? (l(), n(b, {
					key: 2,
					icon: "bookmark",
					title: f(S)("parental.noTags"),
					description: f(S)("parental.noTagsHint")
				}, null, 8, ["title", "description"])) : (l(), i("div", rr, [(l(!0), i(e, null, ie(rs.value, (e, t) => (l(), i("div", {
					key: e.id,
					class: te(["parental-section__item", { "is-selected": t === U.value }])
				}, [a("button", {
					type: "button",
					class: "parental-section__item-select",
					"aria-current": t === U.value ? "true" : void 0,
					onClick: (e) => U.value = t,
					onKeydown: [m(h((e) => U.value = t, ["prevent"]), ["enter"]), m(h((e) => U.value = t, ["prevent"]), ["space"])]
				}, [a("span", ar, [a("span", or, d(e.tag), 1)])], 40, ir), a("div", sr, [s(rt, { tone: e.tag_type === "blocked" ? "error" : "success" }, {
					default: p(() => [o(d(e.tag_type), 1)]),
					_: 2
				}, 1032, ["tone"]), s(_, {
					variant: "ghost",
					size: "sm",
					onClick: (t) => function(e) {
						q.value = e;
					}(e)
				}, {
					default: p(() => [...c[26] ||= [o("Remove", -1)]]),
					_: 1
				}, 8, ["onClick"])])], 2))), 128))]))])]),
				streamLimits: p(() => [a("div", cr, [a("div", lr, [c[27] ||= a("p", { class: "parental-section__hint" }, [
					a("kbd", null, "u"),
					o(" update limits \xA0 "),
					a("kbd", null, "r"),
					o(" refresh")
				], -1), s(_, {
					variant: "solid",
					size: "sm",
					"left-icon": "settings",
					onClick: oc
				}, {
					default: p(() => [o(d(f(S)("parental.updateLimits")), 1)]),
					_: 1
				})]), tc.value ? (l(), i("div", ur, [s(it, {
					variant: "text",
					lines: 4
				})])) : nc.value ? (l(), n(b, {
					key: 1,
					icon: "alert",
					title: f(S)("parental.loadErrorStreamLimitsTitle"),
					description: nc.value,
					role: "alert"
				}, {
					actions: p(() => [s(_, {
						variant: "ghost",
						size: "sm",
						"left-icon": "rewind",
						onClick: ac
					}, {
						default: p(() => [o(d(f(S)("parental.retry")), 1)]),
						_: 1
					})]),
					_: 1
				}, 8, ["title", "description"])) : (l(), n(at, {
					key: 2,
					class: "parental-section__limits-card"
				}, {
					default: p(() => [a("div", dr, [a("span", ei, d(f(S)("parental.maxConcurrentStreams")), 1), a("span", ti, d(Y.value?.max_concurrent_streams ?? "Not set"), 1)]), a("div", ni, [a("span", ri, d(f(S)("parental.maxBandwidth")), 1), a("span", ii, d(Y.value?.max_total_bandwidth_kbps ?? "Not set"), 1)])]),
					_: 1
				}))])]),
				_: 1
			}, 8, ["modelValue"])) : (l(), i("div", tn, [s(b, {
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
					onSubmit: h(es, ["prevent"])
				}, [
					L.value ? (l(), i("p", ai, d(L.value), 1)) : r("", !0),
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
					a("div", oi, [s(y, {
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
					a("div", si, [a("label", ci, d(f(S)("parental.days")), 1), a("div", li, [(l(), i(e, null, ie(ro, (e) => s(_, {
						key: e,
						size: "sm",
						variant: I.value.daysOfWeek.includes(e) ? "solid" : "ghost",
						onClick: (t) => function(e) {
							let t = I.value.daysOfWeek.indexOf(e);
							t === -1 ? I.value.daysOfWeek.push(e) : I.value.daysOfWeek.splice(t, 1);
						}(e)
					}, {
						default: p(() => [o(d(e.charAt(0).toUpperCase() + e.slice(1, 3)), 1)]),
						_: 2
					}, 1032, ["variant", "onClick"])), 64))])]),
					s(nt, {
						modelValue: I.value.isActive,
						"onUpdate:modelValue": c[4] ||= (e) => I.value.isActive = e,
						label: f(S)("parental.active")
					}, null, 8, ["modelValue", "label"]),
					a("div", ui, [s(_, {
						variant: "ghost",
						type: "button",
						onClick: c[5] ||= (e) => P.value = !1
					}, {
						default: p(() => [...c[28] ||= [o("Cancel", -1)]]),
						_: 1
					}), s(_, {
						variant: "solid",
						type: "submit",
						loading: R.value
					}, {
						default: p(() => [o(d(F.value ? "Update" : "Create"), 1)]),
						_: 1
					}, 8, ["loading"])])
				], 32)]),
				_: 1
			}, 8, ["modelValue", "title"]),
			s(v, {
				modelValue: W.value,
				"onUpdate:modelValue": c[10] ||= (e) => W.value = e,
				title: f(S)("parental.addTag"),
				size: "sm"
			}, {
				default: p(() => [a("form", {
					class: "parental-form",
					onSubmit: h(ds, ["prevent"])
				}, [
					K.value ? (l(), i("p", di, d(K.value), 1)) : r("", !0),
					s(y, {
						modelValue: G.value.tag,
						"onUpdate:modelValue": c[7] ||= (e) => G.value.tag = e,
						label: f(S)("parental.tagName"),
						placeholder: f(S)("parental.tagNamePlaceholder")
					}, null, 8, [
						"modelValue",
						"label",
						"placeholder"
					]),
					s(tt, {
						modelValue: G.value.tagType,
						"onUpdate:modelValue": c[8] ||= (e) => G.value.tagType = e,
						label: f(S)("parental.tagType"),
						options: ns
					}, null, 8, ["modelValue", "label"]),
					a("div", ea, [s(_, {
						variant: "ghost",
						type: "button",
						onClick: c[9] ||= (e) => W.value = !1
					}, {
						default: p(() => [...c[29] ||= [o("Cancel", -1)]]),
						_: 1
					}), s(_, {
						variant: "solid",
						type: "submit",
						loading: os.value
					}, {
						default: p(() => [o(d(f(S)("parental.addTag")), 1)]),
						_: 1
					}, 8, ["loading"])])
				], 32)]),
				_: 1
			}, 8, ["modelValue", "title"]),
			s(v, {
				modelValue: X.value,
				"onUpdate:modelValue": c[14] ||= (e) => X.value = e,
				title: "Update stream limits",
				size: "sm"
			}, {
				default: p(() => [a("form", {
					class: "parental-form",
					onSubmit: h(sc, ["prevent"])
				}, [
					Q.value ? (l(), i("p", ta, d(Q.value), 1)) : r("", !0),
					s(y, {
						modelValue: Z.value.maxConcurrentStreams,
						"onUpdate:modelValue": c[11] ||= (e) => Z.value.maxConcurrentStreams = e,
						modelModifiers: { number: !0 },
						label: f(S)("parental.maxConcurrentStreams"),
						type: "number",
						min: "1"
					}, null, 8, ["modelValue", "label"]),
					s(y, {
						modelValue: Z.value.maxTotalBandwidthKbps,
						"onUpdate:modelValue": c[12] ||= (e) => Z.value.maxTotalBandwidthKbps = e,
						label: f(S)("parental.maxBandwidth"),
						type: "number",
						min: "0",
						placeholder: f(S)("parental.maxBandwidthPlaceholder")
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
						default: p(() => [...c[30] ||= [o("Cancel", -1)]]),
						_: 1
					}), s(_, {
						variant: "solid",
						type: "submit",
						loading: rc.value
					}, {
						default: p(() => [...c[31] ||= [o("Update", -1)]]),
						_: 1
					}, 8, ["loading"])])
				], 32)]),
				_: 1
			}, 8, ["modelValue"]),
			s(v, {
				modelValue: ao.value,
				"onUpdate:modelValue": c[17] ||= (e) => ao.value = e,
				title: "Delete schedule",
				size: "sm"
			}, {
				default: p(() => [B.value ? (l(), i("p", ra, d(f(S)("parental.deleteScheduleConfirm", { name: B.value.name })), 1)) : r("", !0), a("div", ia, [s(_, {
					variant: "ghost",
					onClick: c[15] ||= (e) => B.value = null
				}, {
					default: p(() => [...c[32] ||= [o("Cancel", -1)]]),
					_: 1
				}), s(_, {
					variant: "danger",
					loading: z.value,
					onClick: c[16] ||= (e) => B.value && ts(B.value)
				}, {
					default: p(() => [...c[33] ||= [o(" Delete ", -1)]]),
					_: 1
				}, 8, ["loading"])])]),
				_: 1
			}, 8, ["modelValue"]),
			s(v, {
				modelValue: cs.value,
				"onUpdate:modelValue": c[20] ||= (e) => cs.value = e,
				title: "Remove tag",
				size: "sm"
			}, {
				default: p(() => [q.value ? (l(), i("p", aa, d(f(S)("parental.removeTagConfirm", { tag: q.value.tag })), 1)) : r("", !0), a("div", oa, [s(_, {
					variant: "ghost",
					onClick: c[18] ||= (e) => q.value = null
				}, {
					default: p(() => [...c[34] ||= [o("Cancel", -1)]]),
					_: 1
				}), s(_, {
					variant: "danger",
					loading: ss.value,
					onClick: c[19] ||= (e) => q.value && ec(q.value)
				}, {
					default: p(() => [...c[35] ||= [o(" Remove ", -1)]]),
					_: 1
				}, 8, ["loading"])])]),
				_: 1
			}, 8, ["modelValue"])
		]));
	}
}), [["__scopeId", "data-v-3f8d3d11"]]);
export { x as default };

//# sourceMappingURL=ParentalControlsPage-BnZ19jR-.js.map