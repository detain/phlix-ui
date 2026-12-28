import { Fragment as e, computed as t, createBlock as n, createCommentVNode as r, createElementBlock as i, createElementVNode as a, createTextVNode as o, createVNode as s, defineComponent as c, inject as ee, normalizeClass as te, onMounted as ne, openBlock as l, ref as u, renderList as re, toDisplayString as d, unref as f, withCtx as p, withKeys as m, withModifiers as h } from "vue";
import { useRoute as ie } from "vue-router";
import { t as ae } from "./client-CVlQJ4D_.js";
import { p as oe, t as se } from "./users--N8-uwCV.js";
import { t as ce } from "./useToastStore-C-q9iRWV.js";
import { n as le } from "./useMessages-gSGco5Mf.js";
import { r as g } from "./wireErrors-CnDY58iz.js";
import { t as ue } from "./Tabs-1KPHUnpT.js";
import { t as _ } from "./Button-DvV4Mmu2.js";
import { t as v } from "./Modal-CMRW7iOx.js";
import { t as de } from "./Select-ChJ_WFfg.js";
import { t as y } from "./Input-EM7FAX73.js";
import { t as et } from "./Switch-CENtmMVl.js";
import { t as b } from "./Badge-CjoN3Rsx.js";
import { t as tt } from "./Skeleton-9n5Q4jGg.js";
import { t as x } from "./EmptyState-D76yAFAt.js";
import { t as nt } from "./Card-B1rRgLWA.js";
import { d as rt, f as it } from "./messages-CD7vkmYF.js";
// src/pages/ParentalControlsPage.vue?vue&type=script&setup=true&lang.ts
var at = { class: "parental-page" }, ot = { class: "parental-page__head" }, st = { class: "parental-page__title" }, ct = {
	key: 0,
	class: "parental-page__profile-badge"
}, lt = {
	key: 1,
	class: "parental-page__profile-badge parental-page__profile-badge--unknown",
	role: "status"
}, ut = {
	key: 0,
	class: "parental-page__no-profile"
}, dt = { class: "parental-section" }, en = { class: "parental-section__toolbar" }, tn = {
	key: 0,
	class: "parental-section__loading"
}, nn = {
	key: 3,
	class: "parental-section__list"
}, rn = [
	"aria-current",
	"onClick",
	"onKeydown"
], an = { class: "parental-section__item-main" }, on = { class: "parental-section__item-name" }, sn = { class: "parental-section__item-meta" }, cn = { class: "parental-section__item-actions" }, ln = { class: "parental-section" }, un = { class: "parental-section__toolbar" }, dn = {
	key: 0,
	class: "parental-section__loading"
}, er = {
	key: 3,
	class: "parental-section__list"
}, tr = [
	"aria-current",
	"onClick",
	"onKeydown"
], nr = { class: "parental-section__item-main" }, rr = { class: "parental-section__item-name" }, ir = { class: "parental-section__item-actions" }, ar = { class: "parental-section" }, or = { class: "parental-section__toolbar" }, sr = {
	key: 0,
	class: "parental-section__loading"
}, cr = { class: "parental-section__limits-row" }, lr = { class: "parental-section__limits-label" }, ur = { class: "parental-section__limits-value" }, dr = { class: "parental-section__limits-row" }, ei = { class: "parental-section__limits-label" }, ti = { class: "parental-section__limits-value" }, ni = {
	key: 0,
	class: "parental-form__error",
	role: "alert"
}, ri = { class: "parental-form__row" }, ii = { class: "parental-form__days" }, ai = { class: "parental-form__label" }, oi = { class: "parental-form__day-buttons" }, si = { class: "parental-form__actions" }, ci = {
	key: 0,
	class: "parental-form__error",
	role: "alert"
}, li = { class: "parental-form__actions" }, ui = {
	key: 0,
	class: "parental-form__error",
	role: "alert"
}, di = { class: "parental-form__actions" }, ea = { key: 0 }, ta = { class: "parental-form__actions" }, na = { key: 0 }, ra = { class: "parental-form__actions" }, S = /*#__PURE__*/ it(/* @__PURE__ */ c({
	__name: "ParentalControlsPage",
	props: { client: {} },
	setup(c) {
		let it = ie(), S = ce(), { t: C } = le(), ia = c, w = ee("apiBase", ""), T = ee("phlixConfig", null), aa = t(() => typeof w == "string" ? w : w?.value ?? ""), E = new se(ia.client ?? new ae({ baseUrl: aa.value })), D = u([]), O = u(null), k = u(!0), A = u(null), oa = t(() => D.value.find((e) => String(e.id) === String(O.value)) ?? null);
		async function sa() {
			let e = O.value;
			if (!e) D.value = [], A.value = null, k.value = !1;
			else {
				k.value = !0, A.value = null;
				try {
					D.value = [await E.getProfile(e)];
				} catch (e) {
					D.value = [], A.value = g(e, C("parental.profileLoadError"), T?.locale);
				} finally {
					k.value = !1;
				}
			}
		}
		ne(() => {
			let e = it.query.profile;
			typeof e == "string" && e.trim() !== "" && (O.value = e.trim()), sa(), O.value && as(j.value);
		});
		let ca = [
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
		], j = u("schedules"), la = [
			"mon",
			"tue",
			"wed",
			"thu",
			"fri",
			"sat",
			"sun"
		], M = u([]), ua = u(!1), N = u(null), P = u(0), F = u(!1), I = u(null), L = u({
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
		}), R = u(null), z = u(null), da = t({
			get: () => z.value !== null,
			set: (e) => {
				e || (z.value = null);
			}
		});
		async function B() {
			if (O.value) {
				ua.value = !0, N.value = null;
				try {
					M.value = await E.profileSchedules(O.value), P.value = Math.min(P.value, M.value.length - 1);
				} catch (e) {
					N.value = g(e, C("parental.loadErrorSchedules"), T?.locale);
				} finally {
					ua.value = !1;
				}
			}
		}
		function eo() {
			I.value = null, L.value = {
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
			}, R.value = null, F.value = !0;
		}
		function to(e) {
			I.value = e, L.value = {
				name: e.name,
				startTime: e.start_time.substring(0, 5),
				endTime: e.end_time.substring(0, 5),
				daysOfWeek: [...e.days_of_week],
				isActive: e.is_active
			}, R.value = null, F.value = !0;
		}
		function no() {
			return L.value.name.trim() ? L.value.name.length > 100 ? "Name must be 100 characters or less." : /^\d{1,2}:\d{2}(:\d{2})?$/.test(L.value.startTime) ? /^\d{1,2}:\d{2}(:\d{2})?$/.test(L.value.endTime) ? L.value.daysOfWeek.length === 0 ? "At least one day is required." : null : "Invalid end time. Use HH:MM or HH:MM:SS." : "Invalid start time. Use HH:MM or HH:MM:SS." : "Name is required.";
		}
		async function ro() {
			if (!O.value) return;
			let e = no();
			if (e) R.value = e;
			else try {
				I.value ? await E.updateProfileSchedule(O.value, I.value.id, L.value.name.trim(), L.value.startTime + ":00", L.value.endTime + ":00", L.value.daysOfWeek, L.value.isActive) : await E.createProfileSchedule(O.value, L.value.name.trim(), L.value.startTime + ":00", L.value.endTime + ":00", L.value.daysOfWeek, L.value.isActive), S.success(I.value ? C("parental.scheduleUpdated") : C("parental.scheduleCreated")), F.value = !1, await B();
			} catch (e) {
				R.value = g(e, C("parental.scheduleSaveError"), T?.locale);
			}
		}
		async function io(e) {
			if (O.value) try {
				await E.deleteProfileSchedule(O.value, e.id), S.success(C("parental.scheduleDeleted")), z.value = null, await B();
			} catch (e) {
				S.error(g(e, C("parental.scheduleDeleteError"), T?.locale)), z.value = null;
			}
		}
		let ao = [{
			value: "blocked",
			label: C("parental.tagBlocked")
		}, {
			value: "allowed",
			label: C("parental.tagAllowed")
		}], V = u([]), oo = u(!1), H = u(null), U = u(0), W = u(!1), G = u({
			tag: "",
			tagType: "blocked"
		}), K = u(null), q = u(null), so = t({
			get: () => q.value !== null,
			set: (e) => {
				e || (q.value = null);
			}
		});
		async function J() {
			if (O.value) {
				oo.value = !0, H.value = null;
				try {
					V.value = await E.profileTags(O.value), U.value = Math.min(U.value, V.value.length - 1);
				} catch (e) {
					H.value = g(e, C("parental.loadErrorTags"), T?.locale);
				} finally {
					oo.value = !1;
				}
			}
		}
		function co() {
			G.value = {
				tag: "",
				tagType: "blocked"
			}, K.value = null, W.value = !0;
		}
		async function lo() {
			if (!O.value) return;
			let e = G.value.tag.trim();
			if (!e) K.value = "Tag name is required.";
			else if (e.length > 100) K.value = "Tag must be 100 characters or less.";
			else try {
				await E.addProfileTag(O.value, e, G.value.tagType), S.success(C("parental.tagAdded")), W.value = !1, await J();
			} catch (e) {
				K.value = g(e, C("parental.tagAddError"), T?.locale);
			}
		}
		async function uo(e) {
			if (O.value) try {
				await E.deleteProfileTag(O.value, e.id), S.success(C("parental.tagRemoved")), q.value = null, await J();
			} catch (e) {
				S.error(g(e, C("parental.tagRemoveError"), T?.locale)), q.value = null;
			}
		}
		let Y = u(null), es = u(!1), X = u(null), Z = u(!1), Q = u({
			maxConcurrentStreams: 1,
			maxTotalBandwidthKbps: ""
		}), $ = u(null);
		function ts(e, t) {
			let n = typeof e == "number" ? e : parseInt(e.trim(), 10);
			return !Number.isFinite(n) || n < t ? null : Math.trunc(n);
		}
		async function ns() {
			if (O.value) {
				es.value = !0, X.value = null;
				try {
					Y.value = await E.profileStreamLimits(O.value);
				} catch (e) {
					X.value = g(e, C("parental.loadErrorStreamLimits"), T?.locale);
				} finally {
					es.value = !1;
				}
			}
		}
		function rs() {
			Q.value = {
				maxConcurrentStreams: Y.value?.max_concurrent_streams ?? 1,
				maxTotalBandwidthKbps: Y.value?.max_total_bandwidth_kbps?.toString() ?? ""
			}, $.value = null, Z.value = !0;
		}
		async function is() {
			if (O.value) try {
				let e = ts(Q.value.maxConcurrentStreams, 1);
				if (e === null) {
					$.value = "Max concurrent streams must be at least 1.";
					return;
				}
				let t = ts(Q.value.maxTotalBandwidthKbps, 1);
				await E.updateProfileStreamLimits(O.value, e, t), S.success(C("parental.streamLimitsUpdated")), Z.value = !1, await ns();
			} catch (e) {
				$.value = g(e, C("parental.streamLimitsSaveError"), T?.locale);
			}
		}
		async function as(e) {
			switch (e) {
				case "schedules":
					await B();
					break;
				case "tags":
					await J();
					break;
				case "streamLimits": await ns();
			}
		}
		function os(e) {
			[
				"schedules",
				"tags",
				"streamLimits"
			].includes(e) && (j.value = e, as(e));
		}
		return (t, c) => (l(), i("div", at, [
			a("header", ot, [a("div", null, [c[21] ||= a("p", { class: "parental-page__eyebrow" }, "Profile controls", -1), a("h1", st, d(f(C)("parental.title")), 1)]), oa.value ? (l(), i("div", ct, [
				s(rt, {
					name: "user",
					size: "sm"
				}),
				o(" " + d(oa.value.name) + " ", 1),
				s(b, { tone: "neutral" }, {
					default: p(() => [o(d(f(oe)(oa.value)), 1)]),
					_: 1
				})
			])) : O.value && !k.value ? (l(), i("div", lt, [
				s(rt, {
					name: "alert",
					size: "sm"
				}),
				o(" Unidentified profile #" + d(O.value) + " ", 1),
				s(b, { tone: "error" }, {
					default: p(() => [o(d(A.value ?? "Not found"), 1)]),
					_: 1
				})
			])) : r("", !0)]),
			O.value ? (l(), n(ue, {
				key: 1,
				modelValue: j.value,
				"onUpdate:modelValue": [c[0] ||= (e) => j.value = e, os],
				tabs: ca,
				label: "Parental control sections"
			}, {
				schedules: p(() => [a("div", dt, [a("div", en, [c[22] ||= a("p", { class: "parental-section__hint" }, [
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
					onClick: eo
				}, {
					default: p(() => [o(d(f(C)("parental.createSchedule")), 1)]),
					_: 1
				})]), ua.value ? (l(), i("div", tn, [s(tt, {
					variant: "text",
					lines: 6
				})])) : N.value ? (l(), n(x, {
					key: 1,
					icon: "alert",
					title: f(C)("parental.loadErrorSchedulesTitle"),
					description: N.value,
					role: "alert"
				}, {
					actions: p(() => [s(_, {
						variant: "ghost",
						size: "sm",
						"left-icon": "rewind",
						onClick: B
					}, {
						default: p(() => [o(d(f(C)("parental.retry")), 1)]),
						_: 1
					})]),
					_: 1
				}, 8, ["title", "description"])) : M.value.length === 0 ? (l(), n(x, {
					key: 2,
					icon: "calendar",
					title: f(C)("parental.noSchedules"),
					description: f(C)("parental.noSchedulesHint")
				}, null, 8, ["title", "description"])) : (l(), i("div", nn, [(l(!0), i(e, null, re(M.value, (e, t) => (l(), i("div", {
					key: e.id,
					class: te(["parental-section__item", { "is-selected": t === P.value }])
				}, [a("button", {
					type: "button",
					class: "parental-section__item-select",
					"aria-current": t === P.value ? "true" : void 0,
					onClick: (e) => P.value = t,
					onKeydown: [m(h((e) => P.value = t, ["prevent"]), ["enter"]), m(h((e) => P.value = t, ["prevent"]), ["space"])]
				}, [a("span", an, [a("span", on, d(e.name), 1), a("span", sn, d(e.start_time.substring(0, 5)) + " – " + d(e.end_time.substring(0, 5)) + " \xA0·\xA0 " + d(function(e) {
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
				}(e.days_of_week)), 1)])], 40, rn), a("div", cn, [
					s(b, { tone: e.is_active ? "success" : "neutral" }, {
						default: p(() => [o(d(e.is_active ? f(C)("parental.active") : f(C)("parental.inactive")), 1)]),
						_: 2
					}, 1032, ["tone"]),
					s(_, {
						variant: "ghost",
						size: "sm",
						onClick: (t) => to(e)
					}, {
						default: p(() => [...c[23] ||= [o("Edit", -1)]]),
						_: 1
					}, 8, ["onClick"]),
					s(_, {
						variant: "ghost",
						size: "sm",
						onClick: (t) => function(e) {
							z.value = e;
						}(e)
					}, {
						default: p(() => [...c[24] ||= [o("Delete", -1)]]),
						_: 1
					}, 8, ["onClick"])
				])], 2))), 128))]))])]),
				tags: p(() => [a("div", ln, [a("div", un, [c[25] ||= a("p", { class: "parental-section__hint" }, [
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
					onClick: co
				}, {
					default: p(() => [o(d(f(C)("parental.addTag")), 1)]),
					_: 1
				})]), oo.value ? (l(), i("div", dn, [s(tt, {
					variant: "text",
					lines: 4
				})])) : H.value ? (l(), n(x, {
					key: 1,
					icon: "alert",
					title: f(C)("parental.loadErrorTagsTitle"),
					description: H.value,
					role: "alert"
				}, {
					actions: p(() => [s(_, {
						variant: "ghost",
						size: "sm",
						"left-icon": "rewind",
						onClick: J
					}, {
						default: p(() => [o(d(f(C)("parental.retry")), 1)]),
						_: 1
					})]),
					_: 1
				}, 8, ["title", "description"])) : V.value.length === 0 ? (l(), n(x, {
					key: 2,
					icon: "bookmark",
					title: f(C)("parental.noTags"),
					description: f(C)("parental.noTagsHint")
				}, null, 8, ["title", "description"])) : (l(), i("div", er, [(l(!0), i(e, null, re(V.value, (e, t) => (l(), i("div", {
					key: e.id,
					class: te(["parental-section__item", { "is-selected": t === U.value }])
				}, [a("button", {
					type: "button",
					class: "parental-section__item-select",
					"aria-current": t === U.value ? "true" : void 0,
					onClick: (e) => U.value = t,
					onKeydown: [m(h((e) => U.value = t, ["prevent"]), ["enter"]), m(h((e) => U.value = t, ["prevent"]), ["space"])]
				}, [a("span", nr, [a("span", rr, d(e.tag), 1)])], 40, tr), a("div", ir, [s(b, { tone: e.tag_type === "blocked" ? "error" : "success" }, {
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
				streamLimits: p(() => [a("div", ar, [a("div", or, [c[27] ||= a("p", { class: "parental-section__hint" }, [
					a("kbd", null, "u"),
					o(" update limits \xA0 "),
					a("kbd", null, "r"),
					o(" refresh")
				], -1), s(_, {
					variant: "solid",
					size: "sm",
					"left-icon": "settings",
					onClick: rs
				}, {
					default: p(() => [o(d(f(C)("parental.updateLimits")), 1)]),
					_: 1
				})]), es.value ? (l(), i("div", sr, [s(tt, {
					variant: "text",
					lines: 4
				})])) : X.value ? (l(), n(x, {
					key: 1,
					icon: "alert",
					title: f(C)("parental.loadErrorStreamLimitsTitle"),
					description: X.value,
					role: "alert"
				}, {
					actions: p(() => [s(_, {
						variant: "ghost",
						size: "sm",
						"left-icon": "rewind",
						onClick: ns
					}, {
						default: p(() => [o(d(f(C)("parental.retry")), 1)]),
						_: 1
					})]),
					_: 1
				}, 8, ["title", "description"])) : (l(), n(nt, {
					key: 2,
					class: "parental-section__limits-card"
				}, {
					default: p(() => [a("div", cr, [a("span", lr, d(f(C)("parental.maxConcurrentStreams")), 1), a("span", ur, d(Y.value?.max_concurrent_streams ?? "Not set"), 1)]), a("div", dr, [a("span", ei, d(f(C)("parental.maxBandwidth")), 1), a("span", ti, d(Y.value?.max_total_bandwidth_kbps ?? "Not set"), 1)])]),
					_: 1
				}))])]),
				_: 1
			}, 8, ["modelValue"])) : (l(), i("div", ut, [s(x, {
				icon: "user",
				title: f(C)("parental.noProfileSelected"),
				description: f(C)("parental.noProfileSelectedHint")
			}, null, 8, ["title", "description"])])),
			s(v, {
				modelValue: F.value,
				"onUpdate:modelValue": c[6] ||= (e) => F.value = e,
				title: I.value ? f(C)("parental.editSchedule") : f(C)("parental.createSchedule"),
				size: "sm"
			}, {
				default: p(() => [a("form", {
					class: "parental-form",
					onSubmit: h(ro, ["prevent"])
				}, [
					R.value ? (l(), i("p", ni, d(R.value), 1)) : r("", !0),
					s(y, {
						modelValue: L.value.name,
						"onUpdate:modelValue": c[1] ||= (e) => L.value.name = e,
						label: f(C)("parental.scheduleName"),
						placeholder: f(C)("parental.scheduleNamePlaceholder")
					}, null, 8, [
						"modelValue",
						"label",
						"placeholder"
					]),
					a("div", ri, [s(y, {
						modelValue: L.value.startTime,
						"onUpdate:modelValue": c[2] ||= (e) => L.value.startTime = e,
						label: f(C)("parental.startTime"),
						placeholder: "08:00"
					}, null, 8, ["modelValue", "label"]), s(y, {
						modelValue: L.value.endTime,
						"onUpdate:modelValue": c[3] ||= (e) => L.value.endTime = e,
						label: f(C)("parental.endTime"),
						placeholder: "22:00"
					}, null, 8, ["modelValue", "label"])]),
					a("div", ii, [a("label", ai, d(f(C)("parental.days")), 1), a("div", oi, [(l(), i(e, null, re(la, (e) => s(_, {
						key: e,
						size: "sm",
						variant: L.value.daysOfWeek.includes(e) ? "solid" : "ghost",
						onClick: (t) => function(e) {
							let t = L.value.daysOfWeek.indexOf(e);
							t === -1 ? L.value.daysOfWeek.push(e) : L.value.daysOfWeek.splice(t, 1);
						}(e)
					}, {
						default: p(() => [o(d(e.charAt(0).toUpperCase() + e.slice(1, 3)), 1)]),
						_: 2
					}, 1032, ["variant", "onClick"])), 64))])]),
					s(et, {
						modelValue: L.value.isActive,
						"onUpdate:modelValue": c[4] ||= (e) => L.value.isActive = e,
						label: f(C)("parental.active")
					}, null, 8, ["modelValue", "label"]),
					a("div", si, [s(_, {
						variant: "ghost",
						type: "button",
						onClick: c[5] ||= (e) => F.value = !1
					}, {
						default: p(() => [...c[28] ||= [o("Cancel", -1)]]),
						_: 1
					}), s(_, {
						variant: "solid",
						type: "submit"
					}, {
						default: p(() => [o(d(I.value ? "Update" : "Create"), 1)]),
						_: 1
					})])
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
					onSubmit: h(lo, ["prevent"])
				}, [
					K.value ? (l(), i("p", ci, d(K.value), 1)) : r("", !0),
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
					s(de, {
						modelValue: G.value.tagType,
						"onUpdate:modelValue": c[8] ||= (e) => G.value.tagType = e,
						label: f(C)("parental.tagType"),
						options: ao
					}, null, 8, ["modelValue", "label"]),
					a("div", li, [s(_, {
						variant: "ghost",
						type: "button",
						onClick: c[9] ||= (e) => W.value = !1
					}, {
						default: p(() => [...c[29] ||= [o("Cancel", -1)]]),
						_: 1
					}), s(_, {
						variant: "solid",
						type: "submit"
					}, {
						default: p(() => [o(d(f(C)("parental.addTag")), 1)]),
						_: 1
					})])
				], 32)]),
				_: 1
			}, 8, ["modelValue", "title"]),
			s(v, {
				modelValue: Z.value,
				"onUpdate:modelValue": c[14] ||= (e) => Z.value = e,
				title: "Update stream limits",
				size: "sm"
			}, {
				default: p(() => [a("form", {
					class: "parental-form",
					onSubmit: h(is, ["prevent"])
				}, [
					$.value ? (l(), i("p", ui, d($.value), 1)) : r("", !0),
					s(y, {
						modelValue: Q.value.maxConcurrentStreams,
						"onUpdate:modelValue": c[11] ||= (e) => Q.value.maxConcurrentStreams = e,
						modelModifiers: { number: !0 },
						label: f(C)("parental.maxConcurrentStreams"),
						type: "number",
						min: "1"
					}, null, 8, ["modelValue", "label"]),
					s(y, {
						modelValue: Q.value.maxTotalBandwidthKbps,
						"onUpdate:modelValue": c[12] ||= (e) => Q.value.maxTotalBandwidthKbps = e,
						label: f(C)("parental.maxBandwidth"),
						type: "number",
						min: "0",
						placeholder: f(C)("parental.maxBandwidthPlaceholder")
					}, null, 8, [
						"modelValue",
						"label",
						"placeholder"
					]),
					a("div", di, [s(_, {
						variant: "ghost",
						type: "button",
						onClick: c[13] ||= (e) => Z.value = !1
					}, {
						default: p(() => [...c[30] ||= [o("Cancel", -1)]]),
						_: 1
					}), s(_, {
						variant: "solid",
						type: "submit"
					}, {
						default: p(() => [...c[31] ||= [o("Update", -1)]]),
						_: 1
					})])
				], 32)]),
				_: 1
			}, 8, ["modelValue"]),
			s(v, {
				modelValue: da.value,
				"onUpdate:modelValue": c[17] ||= (e) => da.value = e,
				title: "Delete schedule",
				size: "sm"
			}, {
				default: p(() => [z.value ? (l(), i("p", ea, d(f(C)("parental.deleteScheduleConfirm", { name: z.value.name })), 1)) : r("", !0), a("div", ta, [s(_, {
					variant: "ghost",
					onClick: c[15] ||= (e) => z.value = null
				}, {
					default: p(() => [...c[32] ||= [o("Cancel", -1)]]),
					_: 1
				}), s(_, {
					variant: "danger",
					onClick: c[16] ||= (e) => z.value && io(z.value)
				}, {
					default: p(() => [...c[33] ||= [o(" Delete ", -1)]]),
					_: 1
				})])]),
				_: 1
			}, 8, ["modelValue"]),
			s(v, {
				modelValue: so.value,
				"onUpdate:modelValue": c[20] ||= (e) => so.value = e,
				title: "Remove tag",
				size: "sm"
			}, {
				default: p(() => [q.value ? (l(), i("p", na, d(f(C)("parental.removeTagConfirm", { tag: q.value.tag })), 1)) : r("", !0), a("div", ra, [s(_, {
					variant: "ghost",
					onClick: c[18] ||= (e) => q.value = null
				}, {
					default: p(() => [...c[34] ||= [o("Cancel", -1)]]),
					_: 1
				}), s(_, {
					variant: "danger",
					onClick: c[19] ||= (e) => q.value && uo(q.value)
				}, {
					default: p(() => [...c[35] ||= [o(" Remove ", -1)]]),
					_: 1
				})])]),
				_: 1
			}, 8, ["modelValue"])
		]));
	}
}), [["__scopeId", "data-v-465fa553"]]);
export { S as default };

//# sourceMappingURL=ParentalControlsPage-Btbpy681.js.map