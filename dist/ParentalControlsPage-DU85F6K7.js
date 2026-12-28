import { Fragment as e, computed as t, createBlock as n, createCommentVNode as r, createElementBlock as i, createElementVNode as a, createTextVNode as o, createVNode as s, defineComponent as c, inject as ee, normalizeClass as te, onMounted as ne, openBlock as l, ref as u, renderList as re, toDisplayString as d, unref as f, withCtx as p, withKeys as ie, withModifiers as m } from "vue";
import { useRoute as ae } from "vue-router";
import { t as oe } from "./client-rwzPLkyt.js";
import { p as se, t as ce } from "./users-ClNjOoj0.js";
import { t as le } from "./useToastStore-C-q9iRWV.js";
import { n as ue } from "./useMessages-BHClAd26.js";
import { r as h } from "./wireErrors-45dNZS2d.js";
import { t as de } from "./Tabs-89Ro_6S_.js";
import { t as g } from "./Button-n-RtX8oL.js";
import { t as _ } from "./Modal-SGE3zlRf.js";
import { t as et } from "./Select-DY47mgM7.js";
import { t as v } from "./Input-Dc0C1E8F.js";
import { t as tt } from "./Switch-Bgy2FZNh.js";
import { t as nt } from "./Badge-u0QdzKlo.js";
import { t as rt } from "./Skeleton-C0omMph1.js";
import { t as y } from "./EmptyState-DV5LJXhi.js";
import { t as it } from "./Card-B06ZPJtq.js";
import { d as at, f as ot } from "./messages-CGC3Uf5_.js";
// src/pages/ParentalControlsPage.vue?vue&type=script&setup=true&lang.ts
var st = { class: "parental-page" }, ct = { class: "parental-page__head" }, lt = { class: "parental-page__title" }, ut = {
	key: 0,
	class: "parental-page__profile-badge"
}, dt = {
	key: 1,
	class: "parental-page__profile-badge parental-page__profile-badge--unknown",
	role: "status"
}, en = {
	key: 0,
	class: "parental-page__no-profile"
}, tn = { class: "parental-section" }, nn = { class: "parental-section__toolbar" }, rn = {
	key: 0,
	class: "parental-section__loading"
}, an = {
	key: 3,
	class: "parental-section__list"
}, on = [
	"aria-current",
	"onClick",
	"onKeydown"
], sn = { class: "parental-section__item-main" }, cn = { class: "parental-section__item-name" }, ln = { class: "parental-section__item-meta" }, un = { class: "parental-section__item-actions" }, dn = { class: "parental-section" }, er = { class: "parental-section__toolbar" }, tr = {
	key: 0,
	class: "parental-section__loading"
}, nr = {
	key: 3,
	class: "parental-section__list"
}, rr = [
	"aria-current",
	"onClick",
	"onKeydown"
], ir = { class: "parental-section__item-main" }, ar = { class: "parental-section__item-name" }, or = { class: "parental-section__item-actions" }, sr = { class: "parental-section" }, cr = { class: "parental-section__toolbar" }, lr = {
	key: 0,
	class: "parental-section__loading"
}, ur = { class: "parental-section__limits-row" }, dr = { class: "parental-section__limits-label" }, ei = { class: "parental-section__limits-value" }, ti = { class: "parental-section__limits-row" }, ni = { class: "parental-section__limits-label" }, ri = { class: "parental-section__limits-value" }, ii = {
	key: 0,
	class: "parental-form__error",
	role: "alert"
}, ai = { class: "parental-form__row" }, oi = { class: "parental-form__days" }, si = { class: "parental-form__label" }, ci = { class: "parental-form__day-buttons" }, li = { class: "parental-form__actions" }, ui = {
	key: 0,
	class: "parental-form__error",
	role: "alert"
}, di = { class: "parental-form__actions" }, ea = {
	key: 0,
	class: "parental-form__error",
	role: "alert"
}, ta = { class: "parental-form__actions" }, na = { key: 0 }, ra = { class: "parental-form__actions" }, ia = { key: 0 }, aa = { class: "parental-form__actions" }, b = /*#__PURE__*/ ot(/* @__PURE__ */ c({
	__name: "ParentalControlsPage",
	props: { client: {} },
	setup(c) {
		let ot = ae(), b = le(), { t: x } = ue(), oa = c, sa = ee("apiBase", ""), S = ee("phlixConfig", null), ca = t(() => typeof sa == "string" ? sa : sa?.value ?? ""), C = new ce(oa.client ?? new oe({ baseUrl: ca.value })), w = u([]), T = u(null), E = u(!0), D = u(null), la = t(() => w.value.find((e) => String(e.id) === String(T.value)) ?? null);
		async function ua() {
			let e = T.value;
			if (!e) w.value = [], D.value = null, E.value = !1;
			else {
				E.value = !0, D.value = null;
				try {
					w.value = [await C.getProfile(e)];
				} catch (e) {
					w.value = [], D.value = h(e, x("parental.profileLoadError"), S?.locale);
				} finally {
					E.value = !1;
				}
			}
		}
		ne(() => {
			let e = ot.query.profile;
			typeof e == "string" && e.trim() !== "" && (T.value = e.trim()), ua(), T.value && us(O.value);
		});
		let da = [
			{
				value: "schedules",
				label: x("parental.schedules"),
				icon: "calendar"
			},
			{
				value: "tags",
				label: x("parental.tags"),
				icon: "bookmark"
			},
			{
				value: "streamLimits",
				label: x("parental.streamLimits"),
				icon: "play"
			}
		], O = u("schedules"), eo = [
			"mon",
			"tue",
			"wed",
			"thu",
			"fri",
			"sat",
			"sun"
		], k = u([]), to = u(!1), A = u(null), j = u(0), M = u(!1), N = u(null), P = u({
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
		}), F = u(null), I = u(!1), L = u(!1), R = u(null), no = t({
			get: () => R.value !== null,
			set: (e) => {
				e || (R.value = null);
			}
		});
		async function z() {
			if (T.value) {
				to.value = !0, A.value = null;
				try {
					k.value = await C.profileSchedules(T.value), j.value = Math.min(j.value, k.value.length - 1);
				} catch (e) {
					A.value = h(e, x("parental.loadErrorSchedules"), S?.locale);
				} finally {
					to.value = !1;
				}
			}
		}
		function ro() {
			N.value = null, P.value = {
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
			}, F.value = null, M.value = !0;
		}
		function io(e) {
			N.value = e, P.value = {
				name: e.name,
				startTime: e.start_time.substring(0, 5),
				endTime: e.end_time.substring(0, 5),
				daysOfWeek: [...e.days_of_week],
				isActive: e.is_active
			}, F.value = null, M.value = !0;
		}
		function ao() {
			return P.value.name.trim() ? P.value.name.length > 100 ? "Name must be 100 characters or less." : /^\d{1,2}:\d{2}(:\d{2})?$/.test(P.value.startTime) ? /^\d{1,2}:\d{2}(:\d{2})?$/.test(P.value.endTime) ? P.value.daysOfWeek.length === 0 ? "At least one day is required." : null : "Invalid end time. Use HH:MM or HH:MM:SS." : "Invalid start time. Use HH:MM or HH:MM:SS." : "Name is required.";
		}
		async function oo() {
			if (!T.value || I.value) return;
			let e = ao();
			if (e) F.value = e;
			else {
				I.value = !0;
				try {
					N.value ? await C.updateProfileSchedule(T.value, N.value.id, P.value.name.trim(), P.value.startTime + ":00", P.value.endTime + ":00", P.value.daysOfWeek, P.value.isActive) : await C.createProfileSchedule(T.value, P.value.name.trim(), P.value.startTime + ":00", P.value.endTime + ":00", P.value.daysOfWeek, P.value.isActive), b.success(N.value ? x("parental.scheduleUpdated") : x("parental.scheduleCreated")), M.value = !1, await z();
				} catch (e) {
					F.value = h(e, x("parental.scheduleSaveError"), S?.locale);
				} finally {
					I.value = !1;
				}
			}
		}
		async function so(e) {
			if (T.value && !L.value) {
				L.value = !0;
				try {
					await C.deleteProfileSchedule(T.value, e.id), b.success(x("parental.scheduleDeleted")), R.value = null, await z();
				} catch (e) {
					b.error(h(e, x("parental.scheduleDeleteError"), S?.locale)), R.value = null;
				} finally {
					L.value = !1;
				}
			}
		}
		let co = [{
			value: "blocked",
			label: x("parental.tagBlocked")
		}, {
			value: "allowed",
			label: x("parental.tagAllowed")
		}], B = u([]), lo = u(!1), V = u(null), H = u(0), U = u(!1), W = u({
			tag: "",
			tagType: "blocked"
		}), G = u(null), K = u(!1), q = u(!1), J = u(null), uo = t({
			get: () => J.value !== null,
			set: (e) => {
				e || (J.value = null);
			}
		});
		async function es() {
			if (T.value) {
				lo.value = !0, V.value = null;
				try {
					B.value = await C.profileTags(T.value), H.value = Math.min(H.value, B.value.length - 1);
				} catch (e) {
					V.value = h(e, x("parental.loadErrorTags"), S?.locale);
				} finally {
					lo.value = !1;
				}
			}
		}
		function ts() {
			W.value = {
				tag: "",
				tagType: "blocked"
			}, G.value = null, U.value = !0;
		}
		async function ns() {
			if (!T.value || K.value) return;
			let e = W.value.tag.trim();
			if (!e) G.value = "Tag name is required.";
			else if (e.length > 100) G.value = "Tag must be 100 characters or less.";
			else {
				K.value = !0;
				try {
					await C.addProfileTag(T.value, e, W.value.tagType), b.success(x("parental.tagAdded")), U.value = !1, await es();
				} catch (e) {
					G.value = h(e, x("parental.tagAddError"), S?.locale);
				} finally {
					K.value = !1;
				}
			}
		}
		async function rs(e) {
			if (T.value && !q.value) {
				q.value = !0;
				try {
					await C.deleteProfileTag(T.value, e.id), b.success(x("parental.tagRemoved")), J.value = null, await es();
				} catch (e) {
					b.error(h(e, x("parental.tagRemoveError"), S?.locale)), J.value = null;
				} finally {
					q.value = !1;
				}
			}
		}
		let Y = u(null), is = u(!1), as = u(null), X = u(!1), Z = u({
			maxConcurrentStreams: 1,
			maxTotalBandwidthKbps: ""
		}), Q = u(null), $ = u(!1);
		function os(e, t) {
			let n = typeof e == "number" ? e : parseInt(e.trim(), 10);
			return !Number.isFinite(n) || n < t ? null : Math.trunc(n);
		}
		async function ss() {
			if (T.value) {
				is.value = !0, as.value = null;
				try {
					Y.value = await C.profileStreamLimits(T.value);
				} catch (e) {
					as.value = h(e, x("parental.loadErrorStreamLimits"), S?.locale);
				} finally {
					is.value = !1;
				}
			}
		}
		function cs() {
			Z.value = {
				maxConcurrentStreams: Y.value?.max_concurrent_streams ?? 1,
				maxTotalBandwidthKbps: Y.value?.max_total_bandwidth_kbps?.toString() ?? ""
			}, Q.value = null, X.value = !0;
		}
		async function ls() {
			if (T.value && !$.value) {
				$.value = !0;
				try {
					let e = os(Z.value.maxConcurrentStreams, 1);
					if (e === null) {
						Q.value = "Max concurrent streams must be at least 1.";
						return;
					}
					let t = os(Z.value.maxTotalBandwidthKbps, 1);
					await C.updateProfileStreamLimits(T.value, e, t), b.success(x("parental.streamLimitsUpdated")), X.value = !1, await ss();
				} catch (e) {
					Q.value = h(e, x("parental.streamLimitsSaveError"), S?.locale);
				} finally {
					$.value = !1;
				}
			}
		}
		async function us(e) {
			switch (e) {
				case "schedules":
					await z();
					break;
				case "tags":
					await es();
					break;
				case "streamLimits": await ss();
			}
		}
		function ds(e) {
			[
				"schedules",
				"tags",
				"streamLimits"
			].includes(e) && (O.value = e, us(e));
		}
		return (t, c) => (l(), i("div", st, [
			a("header", ct, [a("div", null, [c[21] ||= a("p", { class: "parental-page__eyebrow" }, "Profile controls", -1), a("h1", lt, d(f(x)("parental.title")), 1)]), la.value ? (l(), i("div", ut, [
				s(at, {
					name: "user",
					size: "sm"
				}),
				o(" " + d(la.value.name) + " ", 1),
				s(nt, { tone: "neutral" }, {
					default: p(() => [o(d(f(se)(la.value)), 1)]),
					_: 1
				})
			])) : T.value && !E.value ? (l(), i("div", dt, [
				s(at, {
					name: "alert",
					size: "sm"
				}),
				o(" Unidentified profile #" + d(T.value) + " ", 1),
				s(nt, { tone: "error" }, {
					default: p(() => [o(d(D.value ?? "Not found"), 1)]),
					_: 1
				})
			])) : r("", !0)]),
			T.value ? (l(), n(de, {
				key: 1,
				modelValue: O.value,
				"onUpdate:modelValue": [c[0] ||= (e) => O.value = e, ds],
				tabs: da,
				label: "Parental control sections"
			}, {
				schedules: p(() => [a("div", tn, [a("div", nn, [c[22] ||= a("p", { class: "parental-section__hint" }, [
					a("kbd", null, "c"),
					o(" create \xA0 "),
					a("kbd", null, "E"),
					o(" edit \xA0 "),
					a("kbd", null, "x"),
					o(" delete \xA0 "),
					a("kbd", null, "r"),
					o(" refresh ")
				], -1), s(g, {
					variant: "solid",
					size: "sm",
					"left-icon": "plus",
					onClick: ro
				}, {
					default: p(() => [o(d(f(x)("parental.createSchedule")), 1)]),
					_: 1
				})]), to.value ? (l(), i("div", rn, [s(rt, {
					variant: "text",
					lines: 6
				})])) : A.value ? (l(), n(y, {
					key: 1,
					icon: "alert",
					title: f(x)("parental.loadErrorSchedulesTitle"),
					description: A.value,
					role: "alert"
				}, {
					actions: p(() => [s(g, {
						variant: "ghost",
						size: "sm",
						"left-icon": "rewind",
						onClick: z
					}, {
						default: p(() => [o(d(f(x)("parental.retry")), 1)]),
						_: 1
					})]),
					_: 1
				}, 8, ["title", "description"])) : k.value.length === 0 ? (l(), n(y, {
					key: 2,
					icon: "calendar",
					title: f(x)("parental.noSchedules"),
					description: f(x)("parental.noSchedulesHint")
				}, null, 8, ["title", "description"])) : (l(), i("div", an, [(l(!0), i(e, null, re(k.value, (e, t) => (l(), i("div", {
					key: e.id,
					class: te(["parental-section__item", { "is-selected": t === j.value }])
				}, [a("button", {
					type: "button",
					class: "parental-section__item-select",
					"aria-current": t === j.value ? "true" : void 0,
					onClick: (e) => j.value = t,
					onKeydown: [ie(m((e) => j.value = t, ["prevent"]), ["enter"]), ie(m((e) => j.value = t, ["prevent"]), ["space"])]
				}, [a("span", sn, [a("span", cn, d(e.name), 1), a("span", ln, d(e.start_time.substring(0, 5)) + " – " + d(e.end_time.substring(0, 5)) + " \xA0·\xA0 " + d(function(e) {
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
				}(e.days_of_week)), 1)])], 40, on), a("div", un, [
					s(nt, { tone: e.is_active ? "success" : "neutral" }, {
						default: p(() => [o(d(e.is_active ? f(x)("parental.active") : f(x)("parental.inactive")), 1)]),
						_: 2
					}, 1032, ["tone"]),
					s(g, {
						variant: "ghost",
						size: "sm",
						onClick: (t) => io(e)
					}, {
						default: p(() => [...c[23] ||= [o("Edit", -1)]]),
						_: 1
					}, 8, ["onClick"]),
					s(g, {
						variant: "ghost",
						size: "sm",
						onClick: (t) => function(e) {
							R.value = e;
						}(e)
					}, {
						default: p(() => [...c[24] ||= [o("Delete", -1)]]),
						_: 1
					}, 8, ["onClick"])
				])], 2))), 128))]))])]),
				tags: p(() => [a("div", dn, [a("div", er, [c[25] ||= a("p", { class: "parental-section__hint" }, [
					a("kbd", null, "c"),
					o(" create \xA0 "),
					a("kbd", null, "x"),
					o(" delete \xA0 "),
					a("kbd", null, "r"),
					o(" refresh")
				], -1), s(g, {
					variant: "solid",
					size: "sm",
					"left-icon": "plus",
					onClick: ts
				}, {
					default: p(() => [o(d(f(x)("parental.addTag")), 1)]),
					_: 1
				})]), lo.value ? (l(), i("div", tr, [s(rt, {
					variant: "text",
					lines: 4
				})])) : V.value ? (l(), n(y, {
					key: 1,
					icon: "alert",
					title: f(x)("parental.loadErrorTagsTitle"),
					description: V.value,
					role: "alert"
				}, {
					actions: p(() => [s(g, {
						variant: "ghost",
						size: "sm",
						"left-icon": "rewind",
						onClick: es
					}, {
						default: p(() => [o(d(f(x)("parental.retry")), 1)]),
						_: 1
					})]),
					_: 1
				}, 8, ["title", "description"])) : B.value.length === 0 ? (l(), n(y, {
					key: 2,
					icon: "bookmark",
					title: f(x)("parental.noTags"),
					description: f(x)("parental.noTagsHint")
				}, null, 8, ["title", "description"])) : (l(), i("div", nr, [(l(!0), i(e, null, re(B.value, (e, t) => (l(), i("div", {
					key: e.id,
					class: te(["parental-section__item", { "is-selected": t === H.value }])
				}, [a("button", {
					type: "button",
					class: "parental-section__item-select",
					"aria-current": t === H.value ? "true" : void 0,
					onClick: (e) => H.value = t,
					onKeydown: [ie(m((e) => H.value = t, ["prevent"]), ["enter"]), ie(m((e) => H.value = t, ["prevent"]), ["space"])]
				}, [a("span", ir, [a("span", ar, d(e.tag), 1)])], 40, rr), a("div", or, [s(nt, { tone: e.tag_type === "blocked" ? "error" : "success" }, {
					default: p(() => [o(d(e.tag_type), 1)]),
					_: 2
				}, 1032, ["tone"]), s(g, {
					variant: "ghost",
					size: "sm",
					onClick: (t) => function(e) {
						J.value = e;
					}(e)
				}, {
					default: p(() => [...c[26] ||= [o("Remove", -1)]]),
					_: 1
				}, 8, ["onClick"])])], 2))), 128))]))])]),
				streamLimits: p(() => [a("div", sr, [a("div", cr, [c[27] ||= a("p", { class: "parental-section__hint" }, [
					a("kbd", null, "u"),
					o(" update limits \xA0 "),
					a("kbd", null, "r"),
					o(" refresh")
				], -1), s(g, {
					variant: "solid",
					size: "sm",
					"left-icon": "settings",
					onClick: cs
				}, {
					default: p(() => [o(d(f(x)("parental.updateLimits")), 1)]),
					_: 1
				})]), is.value ? (l(), i("div", lr, [s(rt, {
					variant: "text",
					lines: 4
				})])) : as.value ? (l(), n(y, {
					key: 1,
					icon: "alert",
					title: f(x)("parental.loadErrorStreamLimitsTitle"),
					description: as.value,
					role: "alert"
				}, {
					actions: p(() => [s(g, {
						variant: "ghost",
						size: "sm",
						"left-icon": "rewind",
						onClick: ss
					}, {
						default: p(() => [o(d(f(x)("parental.retry")), 1)]),
						_: 1
					})]),
					_: 1
				}, 8, ["title", "description"])) : (l(), n(it, {
					key: 2,
					class: "parental-section__limits-card"
				}, {
					default: p(() => [a("div", ur, [a("span", dr, d(f(x)("parental.maxConcurrentStreams")), 1), a("span", ei, d(Y.value?.max_concurrent_streams ?? "Not set"), 1)]), a("div", ti, [a("span", ni, d(f(x)("parental.maxBandwidth")), 1), a("span", ri, d(Y.value?.max_total_bandwidth_kbps ?? "Not set"), 1)])]),
					_: 1
				}))])]),
				_: 1
			}, 8, ["modelValue"])) : (l(), i("div", en, [s(y, {
				icon: "user",
				title: f(x)("parental.noProfileSelected"),
				description: f(x)("parental.noProfileSelectedHint")
			}, null, 8, ["title", "description"])])),
			s(_, {
				modelValue: M.value,
				"onUpdate:modelValue": c[6] ||= (e) => M.value = e,
				title: N.value ? f(x)("parental.editSchedule") : f(x)("parental.createSchedule"),
				size: "sm"
			}, {
				default: p(() => [a("form", {
					class: "parental-form",
					onSubmit: m(oo, ["prevent"])
				}, [
					F.value ? (l(), i("p", ii, d(F.value), 1)) : r("", !0),
					s(v, {
						modelValue: P.value.name,
						"onUpdate:modelValue": c[1] ||= (e) => P.value.name = e,
						label: f(x)("parental.scheduleName"),
						placeholder: f(x)("parental.scheduleNamePlaceholder")
					}, null, 8, [
						"modelValue",
						"label",
						"placeholder"
					]),
					a("div", ai, [s(v, {
						modelValue: P.value.startTime,
						"onUpdate:modelValue": c[2] ||= (e) => P.value.startTime = e,
						label: f(x)("parental.startTime"),
						placeholder: "08:00"
					}, null, 8, ["modelValue", "label"]), s(v, {
						modelValue: P.value.endTime,
						"onUpdate:modelValue": c[3] ||= (e) => P.value.endTime = e,
						label: f(x)("parental.endTime"),
						placeholder: "22:00"
					}, null, 8, ["modelValue", "label"])]),
					a("div", oi, [a("label", si, d(f(x)("parental.days")), 1), a("div", ci, [(l(), i(e, null, re(eo, (e) => s(g, {
						key: e,
						size: "sm",
						variant: P.value.daysOfWeek.includes(e) ? "solid" : "ghost",
						onClick: (t) => function(e) {
							let t = P.value.daysOfWeek.indexOf(e);
							t === -1 ? P.value.daysOfWeek.push(e) : P.value.daysOfWeek.splice(t, 1);
						}(e)
					}, {
						default: p(() => [o(d(e.charAt(0).toUpperCase() + e.slice(1, 3)), 1)]),
						_: 2
					}, 1032, ["variant", "onClick"])), 64))])]),
					s(tt, {
						modelValue: P.value.isActive,
						"onUpdate:modelValue": c[4] ||= (e) => P.value.isActive = e,
						label: f(x)("parental.active")
					}, null, 8, ["modelValue", "label"]),
					a("div", li, [s(g, {
						variant: "ghost",
						type: "button",
						onClick: c[5] ||= (e) => M.value = !1
					}, {
						default: p(() => [...c[28] ||= [o("Cancel", -1)]]),
						_: 1
					}), s(g, {
						variant: "solid",
						type: "submit",
						loading: I.value
					}, {
						default: p(() => [o(d(N.value ? "Update" : "Create"), 1)]),
						_: 1
					}, 8, ["loading"])])
				], 32)]),
				_: 1
			}, 8, ["modelValue", "title"]),
			s(_, {
				modelValue: U.value,
				"onUpdate:modelValue": c[10] ||= (e) => U.value = e,
				title: f(x)("parental.addTag"),
				size: "sm"
			}, {
				default: p(() => [a("form", {
					class: "parental-form",
					onSubmit: m(ns, ["prevent"])
				}, [
					G.value ? (l(), i("p", ui, d(G.value), 1)) : r("", !0),
					s(v, {
						modelValue: W.value.tag,
						"onUpdate:modelValue": c[7] ||= (e) => W.value.tag = e,
						label: f(x)("parental.tagName"),
						placeholder: f(x)("parental.tagNamePlaceholder")
					}, null, 8, [
						"modelValue",
						"label",
						"placeholder"
					]),
					s(et, {
						modelValue: W.value.tagType,
						"onUpdate:modelValue": c[8] ||= (e) => W.value.tagType = e,
						label: f(x)("parental.tagType"),
						options: co
					}, null, 8, ["modelValue", "label"]),
					a("div", di, [s(g, {
						variant: "ghost",
						type: "button",
						onClick: c[9] ||= (e) => U.value = !1
					}, {
						default: p(() => [...c[29] ||= [o("Cancel", -1)]]),
						_: 1
					}), s(g, {
						variant: "solid",
						type: "submit",
						loading: K.value
					}, {
						default: p(() => [o(d(f(x)("parental.addTag")), 1)]),
						_: 1
					}, 8, ["loading"])])
				], 32)]),
				_: 1
			}, 8, ["modelValue", "title"]),
			s(_, {
				modelValue: X.value,
				"onUpdate:modelValue": c[14] ||= (e) => X.value = e,
				title: "Update stream limits",
				size: "sm"
			}, {
				default: p(() => [a("form", {
					class: "parental-form",
					onSubmit: m(ls, ["prevent"])
				}, [
					Q.value ? (l(), i("p", ea, d(Q.value), 1)) : r("", !0),
					s(v, {
						modelValue: Z.value.maxConcurrentStreams,
						"onUpdate:modelValue": c[11] ||= (e) => Z.value.maxConcurrentStreams = e,
						modelModifiers: { number: !0 },
						label: f(x)("parental.maxConcurrentStreams"),
						type: "number",
						min: "1"
					}, null, 8, ["modelValue", "label"]),
					s(v, {
						modelValue: Z.value.maxTotalBandwidthKbps,
						"onUpdate:modelValue": c[12] ||= (e) => Z.value.maxTotalBandwidthKbps = e,
						label: f(x)("parental.maxBandwidth"),
						type: "number",
						min: "0",
						placeholder: f(x)("parental.maxBandwidthPlaceholder")
					}, null, 8, [
						"modelValue",
						"label",
						"placeholder"
					]),
					a("div", ta, [s(g, {
						variant: "ghost",
						type: "button",
						onClick: c[13] ||= (e) => X.value = !1
					}, {
						default: p(() => [...c[30] ||= [o("Cancel", -1)]]),
						_: 1
					}), s(g, {
						variant: "solid",
						type: "submit",
						loading: $.value
					}, {
						default: p(() => [...c[31] ||= [o("Update", -1)]]),
						_: 1
					}, 8, ["loading"])])
				], 32)]),
				_: 1
			}, 8, ["modelValue"]),
			s(_, {
				modelValue: no.value,
				"onUpdate:modelValue": c[17] ||= (e) => no.value = e,
				title: "Delete schedule",
				size: "sm"
			}, {
				default: p(() => [R.value ? (l(), i("p", na, d(f(x)("parental.deleteScheduleConfirm", { name: R.value.name })), 1)) : r("", !0), a("div", ra, [s(g, {
					variant: "ghost",
					onClick: c[15] ||= (e) => R.value = null
				}, {
					default: p(() => [...c[32] ||= [o("Cancel", -1)]]),
					_: 1
				}), s(g, {
					variant: "danger",
					loading: L.value,
					onClick: c[16] ||= (e) => R.value && so(R.value)
				}, {
					default: p(() => [...c[33] ||= [o(" Delete ", -1)]]),
					_: 1
				}, 8, ["loading"])])]),
				_: 1
			}, 8, ["modelValue"]),
			s(_, {
				modelValue: uo.value,
				"onUpdate:modelValue": c[20] ||= (e) => uo.value = e,
				title: "Remove tag",
				size: "sm"
			}, {
				default: p(() => [J.value ? (l(), i("p", ia, d(f(x)("parental.removeTagConfirm", { tag: J.value.tag })), 1)) : r("", !0), a("div", aa, [s(g, {
					variant: "ghost",
					onClick: c[18] ||= (e) => J.value = null
				}, {
					default: p(() => [...c[34] ||= [o("Cancel", -1)]]),
					_: 1
				}), s(g, {
					variant: "danger",
					loading: q.value,
					onClick: c[19] ||= (e) => J.value && rs(J.value)
				}, {
					default: p(() => [...c[35] ||= [o(" Remove ", -1)]]),
					_: 1
				}, 8, ["loading"])])]),
				_: 1
			}, 8, ["modelValue"])
		]));
	}
}), [["__scopeId", "data-v-7291306f"]]);
export { b as default };

//# sourceMappingURL=ParentalControlsPage-DU85F6K7.js.map