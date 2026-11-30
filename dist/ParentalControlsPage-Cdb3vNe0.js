import { E as e, t } from "./client-CYiLOVY3.js";
import { a as n, t as ee } from "./users-BIPIBwr7.js";
import { t as te } from "./useToastStore-C4gUSEOn.js";
import { n as ne } from "./useMessages-Qs_FZ56k.js";
import { t as re } from "./Tabs-ClJ1l-G5.js";
import { t as r } from "./Button-BQPTR6UK.js";
import { t as i } from "./Modal-C5eM_Lpt.js";
import { t as ie } from "./Select-DraY4ODu.js";
import { t as a } from "./Input-DUSkplC0.js";
import { t as ae } from "./Switch-Bxk4M4c1.js";
import { t as o } from "./Badge-D7vacFbh.js";
import { t as oe } from "./Skeleton-GS8NHLEh.js";
import { t as s } from "./EmptyState-DjfWh3kt.js";
import { t as se } from "./Card-DRKUpszT.js";
import { n as ce, t as le } from "./Icon-55iG1rR7.js";
import { Fragment as ue, computed as c, createBlock as l, createCommentVNode as u, createElementBlock as d, createElementVNode as f, createTextVNode as p, createVNode as m, defineComponent as de, inject as fe, normalizeClass as pe, onMounted as me, openBlock as h, ref as g, renderList as he, toDisplayString as _, unref as v, withCtx as y, withKeys as b, withModifiers as x } from "vue";
import { useRoute as ge } from "vue-router";
// src/pages/ParentalControlsPage.vue?vue&type=script&setup=true&lang.ts
var _e = { class: "parental-page" }, ve = { class: "parental-page__head" }, ye = { class: "parental-page__title" }, be = {
	key: 0,
	class: "parental-page__profile-badge"
}, xe = {
	key: 1,
	class: "parental-page__profile-badge parental-page__profile-badge--unknown",
	role: "status"
}, Se = {
	key: 0,
	class: "parental-page__no-profile"
}, Ce = { class: "parental-section" }, we = { class: "parental-section__toolbar" }, Te = {
	key: 0,
	class: "parental-section__loading"
}, Ee = {
	key: 3,
	class: "parental-section__list"
}, De = [
	"aria-current",
	"onClick",
	"onKeydown"
], Oe = { class: "parental-section__item-main" }, ke = { class: "parental-section__item-name" }, Ae = { class: "parental-section__item-meta" }, je = { class: "parental-section__item-actions" }, Me = { class: "parental-section" }, Ne = { class: "parental-section__toolbar" }, Pe = {
	key: 0,
	class: "parental-section__loading"
}, Fe = {
	key: 3,
	class: "parental-section__list"
}, Ie = [
	"aria-current",
	"onClick",
	"onKeydown"
], Le = { class: "parental-section__item-main" }, Re = { class: "parental-section__item-name" }, ze = { class: "parental-section__item-actions" }, Be = { class: "parental-section" }, Ve = { class: "parental-section__toolbar" }, He = {
	key: 0,
	class: "parental-section__loading"
}, Ue = { class: "parental-section__limits-row" }, We = { class: "parental-section__limits-label" }, Ge = { class: "parental-section__limits-value" }, Ke = { class: "parental-section__limits-row" }, qe = { class: "parental-section__limits-label" }, Je = { class: "parental-section__limits-value" }, Ye = {
	key: 0,
	class: "parental-form__error",
	role: "alert"
}, Xe = { class: "parental-form__row" }, Ze = { class: "parental-form__days" }, Qe = { class: "parental-form__label" }, $e = { class: "parental-form__day-buttons" }, et = { class: "parental-form__actions" }, tt = {
	key: 0,
	class: "parental-form__error",
	role: "alert"
}, nt = { class: "parental-form__actions" }, rt = {
	key: 0,
	class: "parental-form__error",
	role: "alert"
}, it = { class: "parental-form__actions" }, at = { key: 0 }, ot = { class: "parental-form__actions" }, st = { key: 0 }, ct = { class: "parental-form__actions" }, S = /*#__PURE__*/ ce(/* @__PURE__ */ de({
	__name: "ParentalControlsPage",
	props: { client: {} },
	setup(ce) {
		let de = ge(), S = te(), { t: C } = ne(), lt = ce, w = fe("apiBase", ""), ut = c(() => typeof w == "string" ? w : w?.value ?? ""), T = new ee(lt.client ?? new t({ baseUrl: ut.value })), E = g([]), D = g(null), O = g(!0), k = g(null), A = c(() => E.value.find((e) => String(e.id) === String(D.value)) ?? null);
		async function dt() {
			let t = D.value;
			if (!t) E.value = [], k.value = null, O.value = !1;
			else {
				O.value = !0, k.value = null;
				try {
					E.value = [await T.getProfile(t)];
				} catch (t) {
					E.value = [], k.value = e(t, C("parental.profileLoadError"));
				} finally {
					O.value = !1;
				}
			}
		}
		me(() => {
			let e = de.query.profile;
			typeof e == "string" && e.trim() !== "" && (D.value = e.trim()), dt(), D.value && Pt(j.value);
		});
		let ft = [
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
		], j = g("schedules"), pt = [
			"mon",
			"tue",
			"wed",
			"thu",
			"fri",
			"sat",
			"sun"
		], M = g([]), mt = g(!1), N = g(null), P = g(0), F = g(!1), I = g(null), L = g({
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
		}), R = g(null), z = g(null), ht = c({
			get: () => z.value !== null,
			set: (e) => {
				e || (z.value = null);
			}
		});
		async function B() {
			if (D.value) {
				mt.value = !0, N.value = null;
				try {
					M.value = await T.profileSchedules(D.value), P.value = Math.min(P.value, M.value.length - 1);
				} catch (t) {
					N.value = e(t, C("parental.loadErrorSchedules"));
				} finally {
					mt.value = !1;
				}
			}
		}
		function gt() {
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
		function _t(e) {
			I.value = e, L.value = {
				name: e.name,
				startTime: e.start_time.substring(0, 5),
				endTime: e.end_time.substring(0, 5),
				daysOfWeek: [...e.days_of_week],
				isActive: e.is_active
			}, R.value = null, F.value = !0;
		}
		function vt() {
			return L.value.name.trim() ? L.value.name.length > 100 ? "Name must be 100 characters or less." : /^\d{1,2}:\d{2}(:\d{2})?$/.test(L.value.startTime) ? /^\d{1,2}:\d{2}(:\d{2})?$/.test(L.value.endTime) ? L.value.daysOfWeek.length === 0 ? "At least one day is required." : null : "Invalid end time. Use HH:MM or HH:MM:SS." : "Invalid start time. Use HH:MM or HH:MM:SS." : "Name is required.";
		}
		async function yt() {
			if (!D.value) return;
			let t = vt();
			if (t) R.value = t;
			else try {
				I.value ? await T.updateProfileSchedule(D.value, I.value.id, L.value.name.trim(), L.value.startTime + ":00", L.value.endTime + ":00", L.value.daysOfWeek, L.value.isActive) : await T.createProfileSchedule(D.value, L.value.name.trim(), L.value.startTime + ":00", L.value.endTime + ":00", L.value.daysOfWeek, L.value.isActive), S.success(I.value ? C("parental.scheduleUpdated") : C("parental.scheduleCreated")), F.value = !1, await B();
			} catch (t) {
				R.value = e(t, C("parental.scheduleSaveError"));
			}
		}
		async function bt(t) {
			if (D.value) try {
				await T.deleteProfileSchedule(D.value, t.id), S.success(C("parental.scheduleDeleted")), z.value = null, await B();
			} catch (t) {
				S.error(e(t, C("parental.scheduleDeleteError"))), z.value = null;
			}
		}
		function xt(e) {
			let t = L.value.daysOfWeek.indexOf(e);
			t === -1 ? L.value.daysOfWeek.push(e) : L.value.daysOfWeek.splice(t, 1);
		}
		function St(e) {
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
		}
		let Ct = [{
			value: "blocked",
			label: C("parental.tagBlocked")
		}, {
			value: "allowed",
			label: C("parental.tagAllowed")
		}], V = g([]), wt = g(!1), H = g(null), U = g(0), W = g(!1), G = g({
			tag: "",
			tagType: "blocked"
		}), K = g(null), q = g(null), Tt = c({
			get: () => q.value !== null,
			set: (e) => {
				e || (q.value = null);
			}
		});
		async function J() {
			if (D.value) {
				wt.value = !0, H.value = null;
				try {
					V.value = await T.profileTags(D.value), U.value = Math.min(U.value, V.value.length - 1);
				} catch (t) {
					H.value = e(t, C("parental.loadErrorTags"));
				} finally {
					wt.value = !1;
				}
			}
		}
		function Et() {
			G.value = {
				tag: "",
				tagType: "blocked"
			}, K.value = null, W.value = !0;
		}
		async function Dt() {
			if (!D.value) return;
			let t = G.value.tag.trim();
			if (!t) K.value = "Tag name is required.";
			else if (t.length > 100) K.value = "Tag must be 100 characters or less.";
			else try {
				await T.addProfileTag(D.value, t, G.value.tagType), S.success(C("parental.tagAdded")), W.value = !1, await J();
			} catch (t) {
				K.value = e(t, C("parental.tagAddError"));
			}
		}
		async function Ot(t) {
			if (D.value) try {
				await T.deleteProfileTag(D.value, t.id), S.success(C("parental.tagRemoved")), q.value = null, await J();
			} catch (t) {
				S.error(e(t, C("parental.tagRemoveError"))), q.value = null;
			}
		}
		let Y = g(null), kt = g(!1), X = g(null), Z = g(!1), Q = g({
			maxConcurrentStreams: 1,
			maxTotalBandwidthKbps: ""
		}), $ = g(null);
		function At(e, t) {
			let n = typeof e == "number" ? e : parseInt(e.trim(), 10);
			return !Number.isFinite(n) || n < t ? null : Math.trunc(n);
		}
		async function jt() {
			if (D.value) {
				kt.value = !0, X.value = null;
				try {
					Y.value = await T.profileStreamLimits(D.value);
				} catch (t) {
					X.value = e(t, C("parental.loadErrorStreamLimits"));
				} finally {
					kt.value = !1;
				}
			}
		}
		function Mt() {
			Q.value = {
				maxConcurrentStreams: Y.value?.max_concurrent_streams ?? 1,
				maxTotalBandwidthKbps: Y.value?.max_total_bandwidth_kbps?.toString() ?? ""
			}, $.value = null, Z.value = !0;
		}
		async function Nt() {
			if (D.value) try {
				let e = At(Q.value.maxConcurrentStreams, 1);
				if (e === null) {
					$.value = "Max concurrent streams must be at least 1.";
					return;
				}
				let t = At(Q.value.maxTotalBandwidthKbps, 1);
				await T.updateProfileStreamLimits(D.value, e, t), S.success(C("parental.streamLimitsUpdated")), Z.value = !1, await jt();
			} catch (t) {
				$.value = e(t, C("parental.streamLimitsSaveError"));
			}
		}
		async function Pt(e) {
			switch (e) {
				case "schedules":
					await B();
					break;
				case "tags":
					await J();
					break;
				case "streamLimits": await jt();
			}
		}
		function Ft(e) {
			[
				"schedules",
				"tags",
				"streamLimits"
			].includes(e) && (j.value = e, Pt(e));
		}
		function It(e) {
			z.value = e;
		}
		function Lt(e) {
			q.value = e;
		}
		return (e, t) => (h(), d("div", _e, [
			f("header", ve, [f("div", null, [t[21] ||= f("p", { class: "parental-page__eyebrow" }, "Profile Controls", -1), f("h1", ye, _(v(C)("parental.title")), 1)]), A.value ? (h(), d("div", be, [
				m(le, {
					name: "user",
					size: "sm"
				}),
				p(" " + _(A.value.name) + " ", 1),
				m(o, { tone: "neutral" }, {
					default: y(() => [p(_(v(n)[A.value.rating] ?? "Unknown"), 1)]),
					_: 1
				})
			])) : D.value && !O.value ? (h(), d("div", xe, [
				m(le, {
					name: "alert",
					size: "sm"
				}),
				p(" Unidentified profile #" + _(D.value) + " ", 1),
				m(o, { tone: "error" }, {
					default: y(() => [p(_(k.value ?? "Not found"), 1)]),
					_: 1
				})
			])) : u("", !0)]),
			D.value ? (h(), l(re, {
				key: 1,
				modelValue: j.value,
				"onUpdate:modelValue": [t[0] ||= (e) => j.value = e, Ft],
				tabs: ft,
				label: "Parental control sections"
			}, {
				schedules: y(() => [f("div", Ce, [f("div", we, [t[22] ||= f("p", { class: "parental-section__hint" }, [
					f("kbd", null, "c"),
					p(" create \xA0 "),
					f("kbd", null, "E"),
					p(" edit \xA0 "),
					f("kbd", null, "x"),
					p(" delete \xA0 "),
					f("kbd", null, "r"),
					p(" refresh ")
				], -1), m(r, {
					variant: "solid",
					size: "sm",
					"left-icon": "plus",
					onClick: gt
				}, {
					default: y(() => [p(_(v(C)("parental.createSchedule")), 1)]),
					_: 1
				})]), mt.value ? (h(), d("div", Te, [m(oe, {
					variant: "text",
					lines: 6
				})])) : N.value ? (h(), l(s, {
					key: 1,
					icon: "alert",
					title: v(C)("parental.loadErrorSchedulesTitle"),
					description: N.value
				}, {
					actions: y(() => [m(r, {
						variant: "ghost",
						size: "sm",
						"left-icon": "rewind",
						onClick: B
					}, {
						default: y(() => [p(_(v(C)("parental.retry")), 1)]),
						_: 1
					})]),
					_: 1
				}, 8, ["title", "description"])) : M.value.length === 0 ? (h(), l(s, {
					key: 2,
					icon: "calendar",
					title: v(C)("parental.noSchedules"),
					description: v(C)("parental.noSchedulesHint")
				}, null, 8, ["title", "description"])) : (h(), d("div", Ee, [(h(!0), d(ue, null, he(M.value, (e, n) => (h(), d("div", {
					key: e.id,
					class: pe(["parental-section__item", { "is-selected": n === P.value }])
				}, [f("button", {
					type: "button",
					class: "parental-section__item-select",
					"aria-current": n === P.value ? "true" : void 0,
					onClick: (e) => P.value = n,
					onKeydown: [b(x((e) => P.value = n, ["prevent"]), ["enter"]), b(x((e) => P.value = n, ["prevent"]), ["space"])]
				}, [f("span", Oe, [f("span", ke, _(e.name), 1), f("span", Ae, _(e.start_time.substring(0, 5)) + " – " + _(e.end_time.substring(0, 5)) + " \xA0·\xA0 " + _(St(e.days_of_week)), 1)])], 40, De), f("div", je, [
					m(o, { tone: e.is_active ? "success" : "neutral" }, {
						default: y(() => [p(_(e.is_active ? v(C)("parental.active") : v(C)("parental.inactive")), 1)]),
						_: 2
					}, 1032, ["tone"]),
					m(r, {
						variant: "ghost",
						size: "sm",
						onClick: (t) => _t(e)
					}, {
						default: y(() => [...t[23] ||= [p("Edit", -1)]]),
						_: 1
					}, 8, ["onClick"]),
					m(r, {
						variant: "ghost",
						size: "sm",
						onClick: (t) => It(e)
					}, {
						default: y(() => [...t[24] ||= [p("Delete", -1)]]),
						_: 1
					}, 8, ["onClick"])
				])], 2))), 128))]))])]),
				tags: y(() => [f("div", Me, [f("div", Ne, [t[25] ||= f("p", { class: "parental-section__hint" }, [
					f("kbd", null, "c"),
					p(" create \xA0 "),
					f("kbd", null, "x"),
					p(" delete \xA0 "),
					f("kbd", null, "r"),
					p(" refresh")
				], -1), m(r, {
					variant: "solid",
					size: "sm",
					"left-icon": "plus",
					onClick: Et
				}, {
					default: y(() => [p(_(v(C)("parental.addTag")), 1)]),
					_: 1
				})]), wt.value ? (h(), d("div", Pe, [m(oe, {
					variant: "text",
					lines: 4
				})])) : H.value ? (h(), l(s, {
					key: 1,
					icon: "alert",
					title: v(C)("parental.loadErrorTagsTitle"),
					description: H.value
				}, {
					actions: y(() => [m(r, {
						variant: "ghost",
						size: "sm",
						"left-icon": "rewind",
						onClick: J
					}, {
						default: y(() => [p(_(v(C)("parental.retry")), 1)]),
						_: 1
					})]),
					_: 1
				}, 8, ["title", "description"])) : V.value.length === 0 ? (h(), l(s, {
					key: 2,
					icon: "bookmark",
					title: v(C)("parental.noTags"),
					description: v(C)("parental.noTagsHint")
				}, null, 8, ["title", "description"])) : (h(), d("div", Fe, [(h(!0), d(ue, null, he(V.value, (e, n) => (h(), d("div", {
					key: e.id,
					class: pe(["parental-section__item", { "is-selected": n === U.value }])
				}, [f("button", {
					type: "button",
					class: "parental-section__item-select",
					"aria-current": n === U.value ? "true" : void 0,
					onClick: (e) => U.value = n,
					onKeydown: [b(x((e) => U.value = n, ["prevent"]), ["enter"]), b(x((e) => U.value = n, ["prevent"]), ["space"])]
				}, [f("span", Le, [f("span", Re, _(e.tag), 1)])], 40, Ie), f("div", ze, [m(o, { tone: e.tag_type === "blocked" ? "error" : "success" }, {
					default: y(() => [p(_(e.tag_type), 1)]),
					_: 2
				}, 1032, ["tone"]), m(r, {
					variant: "ghost",
					size: "sm",
					onClick: (t) => Lt(e)
				}, {
					default: y(() => [...t[26] ||= [p("Remove", -1)]]),
					_: 1
				}, 8, ["onClick"])])], 2))), 128))]))])]),
				streamLimits: y(() => [f("div", Be, [f("div", Ve, [t[27] ||= f("p", { class: "parental-section__hint" }, [
					f("kbd", null, "u"),
					p(" update limits \xA0 "),
					f("kbd", null, "r"),
					p(" refresh")
				], -1), m(r, {
					variant: "solid",
					size: "sm",
					"left-icon": "settings",
					onClick: Mt
				}, {
					default: y(() => [p(_(v(C)("parental.updateLimits")), 1)]),
					_: 1
				})]), kt.value ? (h(), d("div", He, [m(oe, {
					variant: "text",
					lines: 4
				})])) : X.value ? (h(), l(s, {
					key: 1,
					icon: "alert",
					title: v(C)("parental.loadErrorStreamLimitsTitle"),
					description: X.value
				}, {
					actions: y(() => [m(r, {
						variant: "ghost",
						size: "sm",
						"left-icon": "rewind",
						onClick: jt
					}, {
						default: y(() => [p(_(v(C)("parental.retry")), 1)]),
						_: 1
					})]),
					_: 1
				}, 8, ["title", "description"])) : (h(), l(se, {
					key: 2,
					class: "parental-section__limits-card"
				}, {
					default: y(() => [f("div", Ue, [f("span", We, _(v(C)("parental.maxConcurrentStreams")), 1), f("span", Ge, _(Y.value?.max_concurrent_streams ?? "Not set"), 1)]), f("div", Ke, [f("span", qe, _(v(C)("parental.maxBandwidth")), 1), f("span", Je, _(Y.value?.max_total_bandwidth_kbps ?? "Not set"), 1)])]),
					_: 1
				}))])]),
				_: 1
			}, 8, ["modelValue"])) : (h(), d("div", Se, [m(s, {
				icon: "user",
				title: v(C)("parental.noProfileSelected"),
				description: v(C)("parental.noProfileSelectedHint")
			}, null, 8, ["title", "description"])])),
			m(i, {
				modelValue: F.value,
				"onUpdate:modelValue": t[6] ||= (e) => F.value = e,
				title: I.value ? v(C)("parental.editSchedule") : v(C)("parental.createSchedule"),
				size: "sm"
			}, {
				default: y(() => [f("form", {
					class: "parental-form",
					onSubmit: x(yt, ["prevent"])
				}, [
					R.value ? (h(), d("p", Ye, _(R.value), 1)) : u("", !0),
					m(a, {
						modelValue: L.value.name,
						"onUpdate:modelValue": t[1] ||= (e) => L.value.name = e,
						label: v(C)("parental.scheduleName"),
						placeholder: v(C)("parental.scheduleNamePlaceholder")
					}, null, 8, [
						"modelValue",
						"label",
						"placeholder"
					]),
					f("div", Xe, [m(a, {
						modelValue: L.value.startTime,
						"onUpdate:modelValue": t[2] ||= (e) => L.value.startTime = e,
						label: v(C)("parental.startTime"),
						placeholder: "08:00"
					}, null, 8, ["modelValue", "label"]), m(a, {
						modelValue: L.value.endTime,
						"onUpdate:modelValue": t[3] ||= (e) => L.value.endTime = e,
						label: v(C)("parental.endTime"),
						placeholder: "22:00"
					}, null, 8, ["modelValue", "label"])]),
					f("div", Ze, [f("label", Qe, _(v(C)("parental.days")), 1), f("div", $e, [(h(), d(ue, null, he(pt, (e) => m(r, {
						key: e,
						size: "sm",
						variant: L.value.daysOfWeek.includes(e) ? "solid" : "ghost",
						onClick: (t) => xt(e)
					}, {
						default: y(() => [p(_(e.charAt(0).toUpperCase() + e.slice(1, 3)), 1)]),
						_: 2
					}, 1032, ["variant", "onClick"])), 64))])]),
					m(ae, {
						modelValue: L.value.isActive,
						"onUpdate:modelValue": t[4] ||= (e) => L.value.isActive = e,
						label: v(C)("parental.active")
					}, null, 8, ["modelValue", "label"]),
					f("div", et, [m(r, {
						variant: "ghost",
						type: "button",
						onClick: t[5] ||= (e) => F.value = !1
					}, {
						default: y(() => [...t[28] ||= [p("Cancel", -1)]]),
						_: 1
					}), m(r, {
						variant: "solid",
						type: "submit"
					}, {
						default: y(() => [p(_(I.value ? "Update" : "Create"), 1)]),
						_: 1
					})])
				], 32)]),
				_: 1
			}, 8, ["modelValue", "title"]),
			m(i, {
				modelValue: W.value,
				"onUpdate:modelValue": t[10] ||= (e) => W.value = e,
				title: v(C)("parental.addTag"),
				size: "sm"
			}, {
				default: y(() => [f("form", {
					class: "parental-form",
					onSubmit: x(Dt, ["prevent"])
				}, [
					K.value ? (h(), d("p", tt, _(K.value), 1)) : u("", !0),
					m(a, {
						modelValue: G.value.tag,
						"onUpdate:modelValue": t[7] ||= (e) => G.value.tag = e,
						label: v(C)("parental.tagName"),
						placeholder: v(C)("parental.tagNamePlaceholder")
					}, null, 8, [
						"modelValue",
						"label",
						"placeholder"
					]),
					m(ie, {
						modelValue: G.value.tagType,
						"onUpdate:modelValue": t[8] ||= (e) => G.value.tagType = e,
						label: v(C)("parental.tagType"),
						options: Ct
					}, null, 8, ["modelValue", "label"]),
					f("div", nt, [m(r, {
						variant: "ghost",
						type: "button",
						onClick: t[9] ||= (e) => W.value = !1
					}, {
						default: y(() => [...t[29] ||= [p("Cancel", -1)]]),
						_: 1
					}), m(r, {
						variant: "solid",
						type: "submit"
					}, {
						default: y(() => [p(_(v(C)("parental.addTag")), 1)]),
						_: 1
					})])
				], 32)]),
				_: 1
			}, 8, ["modelValue", "title"]),
			m(i, {
				modelValue: Z.value,
				"onUpdate:modelValue": t[14] ||= (e) => Z.value = e,
				title: "Update stream limits",
				size: "sm"
			}, {
				default: y(() => [f("form", {
					class: "parental-form",
					onSubmit: x(Nt, ["prevent"])
				}, [
					$.value ? (h(), d("p", rt, _($.value), 1)) : u("", !0),
					m(a, {
						modelValue: Q.value.maxConcurrentStreams,
						"onUpdate:modelValue": t[11] ||= (e) => Q.value.maxConcurrentStreams = e,
						modelModifiers: { number: !0 },
						label: v(C)("parental.maxConcurrentStreams"),
						type: "number",
						min: "1"
					}, null, 8, ["modelValue", "label"]),
					m(a, {
						modelValue: Q.value.maxTotalBandwidthKbps,
						"onUpdate:modelValue": t[12] ||= (e) => Q.value.maxTotalBandwidthKbps = e,
						label: v(C)("parental.maxBandwidth"),
						type: "number",
						min: "0",
						placeholder: v(C)("parental.maxBandwidthPlaceholder")
					}, null, 8, [
						"modelValue",
						"label",
						"placeholder"
					]),
					f("div", it, [m(r, {
						variant: "ghost",
						type: "button",
						onClick: t[13] ||= (e) => Z.value = !1
					}, {
						default: y(() => [...t[30] ||= [p("Cancel", -1)]]),
						_: 1
					}), m(r, {
						variant: "solid",
						type: "submit"
					}, {
						default: y(() => [...t[31] ||= [p("Update", -1)]]),
						_: 1
					})])
				], 32)]),
				_: 1
			}, 8, ["modelValue"]),
			m(i, {
				modelValue: ht.value,
				"onUpdate:modelValue": t[17] ||= (e) => ht.value = e,
				title: "Delete schedule",
				size: "sm"
			}, {
				default: y(() => [z.value ? (h(), d("p", at, _(v(C)("parental.deleteScheduleConfirm", { name: z.value.name })), 1)) : u("", !0), f("div", ot, [m(r, {
					variant: "ghost",
					onClick: t[15] ||= (e) => z.value = null
				}, {
					default: y(() => [...t[32] ||= [p("Cancel", -1)]]),
					_: 1
				}), m(r, {
					variant: "danger",
					onClick: t[16] ||= (e) => z.value && bt(z.value)
				}, {
					default: y(() => [...t[33] ||= [p(" Delete ", -1)]]),
					_: 1
				})])]),
				_: 1
			}, 8, ["modelValue"]),
			m(i, {
				modelValue: Tt.value,
				"onUpdate:modelValue": t[20] ||= (e) => Tt.value = e,
				title: "Remove tag",
				size: "sm"
			}, {
				default: y(() => [q.value ? (h(), d("p", st, _(v(C)("parental.removeTagConfirm", { tag: q.value.tag })), 1)) : u("", !0), f("div", ct, [m(r, {
					variant: "ghost",
					onClick: t[18] ||= (e) => q.value = null
				}, {
					default: y(() => [...t[34] ||= [p("Cancel", -1)]]),
					_: 1
				}), m(r, {
					variant: "danger",
					onClick: t[19] ||= (e) => q.value && Ot(q.value)
				}, {
					default: y(() => [...t[35] ||= [p(" Remove ", -1)]]),
					_: 1
				})])]),
				_: 1
			}, 8, ["modelValue"])
		]));
	}
}), [["__scopeId", "data-v-1e3773c9"]]);
export { S as default };

//# sourceMappingURL=ParentalControlsPage-Cdb3vNe0.js.map