import { t as e } from "./client-DL2E_ucP.js";
import { p as t, t as n } from "./users-BmIOJAk8.js";
import { t as ee } from "./useToastStore-C4gUSEOn.js";
import { n as te } from "./useMessages--3m1KR6Q.js";
import { r } from "./wireErrors-D0_rwBI2.js";
import { t as ne } from "./Tabs-DuABdzub.js";
import { t as i } from "./Button-DMfACk-K.js";
import { t as a } from "./Modal-CE1cABoW.js";
import { t as re } from "./Select-Bw_IABQ5.js";
import { t as o } from "./Input-CvGkZVr6.js";
import { t as ie } from "./Switch-B6rP4IoU.js";
import { t as s } from "./Badge-DRRm3QkH.js";
import { t as ae } from "./Skeleton-BPq_27c4.js";
import { t as c } from "./EmptyState-CIhLkd7d.js";
import { t as oe } from "./Card-CEu7bzE4.js";
import { d as se, f as ce } from "./messages-BXx_KK2R.js";
import { Fragment as le, computed as l, createBlock as u, createCommentVNode as d, createElementBlock as f, createElementVNode as p, createTextVNode as m, createVNode as h, defineComponent as ue, inject as de, normalizeClass as fe, onMounted as pe, openBlock as g, ref as _, renderList as me, toDisplayString as v, unref as y, withCtx as b, withKeys as x, withModifiers as S } from "vue";
import { useRoute as he } from "vue-router";
// src/pages/ParentalControlsPage.vue?vue&type=script&setup=true&lang.ts
var ge = { class: "parental-page" }, _e = { class: "parental-page__head" }, ve = { class: "parental-page__title" }, ye = {
	key: 0,
	class: "parental-page__profile-badge"
}, be = {
	key: 1,
	class: "parental-page__profile-badge parental-page__profile-badge--unknown",
	role: "status"
}, xe = {
	key: 0,
	class: "parental-page__no-profile"
}, Se = { class: "parental-section" }, Ce = { class: "parental-section__toolbar" }, we = {
	key: 0,
	class: "parental-section__loading"
}, Te = {
	key: 3,
	class: "parental-section__list"
}, Ee = [
	"aria-current",
	"onClick",
	"onKeydown"
], De = { class: "parental-section__item-main" }, Oe = { class: "parental-section__item-name" }, ke = { class: "parental-section__item-meta" }, Ae = { class: "parental-section__item-actions" }, je = { class: "parental-section" }, Me = { class: "parental-section__toolbar" }, Ne = {
	key: 0,
	class: "parental-section__loading"
}, Pe = {
	key: 3,
	class: "parental-section__list"
}, Fe = [
	"aria-current",
	"onClick",
	"onKeydown"
], Ie = { class: "parental-section__item-main" }, Le = { class: "parental-section__item-name" }, Re = { class: "parental-section__item-actions" }, ze = { class: "parental-section" }, Be = { class: "parental-section__toolbar" }, Ve = {
	key: 0,
	class: "parental-section__loading"
}, He = { class: "parental-section__limits-row" }, Ue = { class: "parental-section__limits-label" }, We = { class: "parental-section__limits-value" }, Ge = { class: "parental-section__limits-row" }, Ke = { class: "parental-section__limits-label" }, qe = { class: "parental-section__limits-value" }, Je = {
	key: 0,
	class: "parental-form__error",
	role: "alert"
}, Ye = { class: "parental-form__row" }, Xe = { class: "parental-form__days" }, Ze = { class: "parental-form__label" }, Qe = { class: "parental-form__day-buttons" }, $e = { class: "parental-form__actions" }, et = {
	key: 0,
	class: "parental-form__error",
	role: "alert"
}, tt = { class: "parental-form__actions" }, nt = {
	key: 0,
	class: "parental-form__error",
	role: "alert"
}, rt = { class: "parental-form__actions" }, it = { key: 0 }, at = { class: "parental-form__actions" }, ot = { key: 0 }, st = { class: "parental-form__actions" }, C = /*#__PURE__*/ ce(/* @__PURE__ */ ue({
	__name: "ParentalControlsPage",
	props: { client: {} },
	setup(ce) {
		let ue = he(), C = ee(), { t: w } = te(), ct = ce, lt = de("apiBase", ""), T = de("phlixConfig", null), ut = l(() => typeof lt == "string" ? lt : lt?.value ?? ""), E = new n(ct.client ?? new e({ baseUrl: ut.value })), D = _([]), O = _(null), k = _(!0), A = _(null), dt = l(() => D.value.find((e) => String(e.id) === String(O.value)) ?? null);
		async function ft() {
			let e = O.value;
			if (!e) D.value = [], A.value = null, k.value = !1;
			else {
				k.value = !0, A.value = null;
				try {
					D.value = [await E.getProfile(e)];
				} catch (e) {
					D.value = [], A.value = r(e, w("parental.profileLoadError"), T?.locale);
				} finally {
					k.value = !1;
				}
			}
		}
		pe(() => {
			let e = ue.query.profile;
			typeof e == "string" && e.trim() !== "" && (O.value = e.trim()), ft(), O.value && Ft(j.value);
		});
		let pt = [
			{
				value: "schedules",
				label: w("parental.schedules"),
				icon: "calendar"
			},
			{
				value: "tags",
				label: w("parental.tags"),
				icon: "bookmark"
			},
			{
				value: "streamLimits",
				label: w("parental.streamLimits"),
				icon: "play"
			}
		], j = _("schedules"), mt = [
			"mon",
			"tue",
			"wed",
			"thu",
			"fri",
			"sat",
			"sun"
		], M = _([]), ht = _(!1), N = _(null), P = _(0), F = _(!1), I = _(null), L = _({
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
		}), R = _(null), z = _(null), gt = l({
			get: () => z.value !== null,
			set: (e) => {
				e || (z.value = null);
			}
		});
		async function B() {
			if (O.value) {
				ht.value = !0, N.value = null;
				try {
					M.value = await E.profileSchedules(O.value), P.value = Math.min(P.value, M.value.length - 1);
				} catch (e) {
					N.value = r(e, w("parental.loadErrorSchedules"), T?.locale);
				} finally {
					ht.value = !1;
				}
			}
		}
		function _t() {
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
		function vt(e) {
			I.value = e, L.value = {
				name: e.name,
				startTime: e.start_time.substring(0, 5),
				endTime: e.end_time.substring(0, 5),
				daysOfWeek: [...e.days_of_week],
				isActive: e.is_active
			}, R.value = null, F.value = !0;
		}
		function yt() {
			return L.value.name.trim() ? L.value.name.length > 100 ? "Name must be 100 characters or less." : /^\d{1,2}:\d{2}(:\d{2})?$/.test(L.value.startTime) ? /^\d{1,2}:\d{2}(:\d{2})?$/.test(L.value.endTime) ? L.value.daysOfWeek.length === 0 ? "At least one day is required." : null : "Invalid end time. Use HH:MM or HH:MM:SS." : "Invalid start time. Use HH:MM or HH:MM:SS." : "Name is required.";
		}
		async function bt() {
			if (!O.value) return;
			let e = yt();
			if (e) R.value = e;
			else try {
				I.value ? await E.updateProfileSchedule(O.value, I.value.id, L.value.name.trim(), L.value.startTime + ":00", L.value.endTime + ":00", L.value.daysOfWeek, L.value.isActive) : await E.createProfileSchedule(O.value, L.value.name.trim(), L.value.startTime + ":00", L.value.endTime + ":00", L.value.daysOfWeek, L.value.isActive), C.success(I.value ? w("parental.scheduleUpdated") : w("parental.scheduleCreated")), F.value = !1, await B();
			} catch (e) {
				R.value = r(e, w("parental.scheduleSaveError"), T?.locale);
			}
		}
		async function xt(e) {
			if (O.value) try {
				await E.deleteProfileSchedule(O.value, e.id), C.success(w("parental.scheduleDeleted")), z.value = null, await B();
			} catch (e) {
				C.error(r(e, w("parental.scheduleDeleteError"), T?.locale)), z.value = null;
			}
		}
		function St(e) {
			let t = L.value.daysOfWeek.indexOf(e);
			t === -1 ? L.value.daysOfWeek.push(e) : L.value.daysOfWeek.splice(t, 1);
		}
		function Ct(e) {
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
		let wt = [{
			value: "blocked",
			label: w("parental.tagBlocked")
		}, {
			value: "allowed",
			label: w("parental.tagAllowed")
		}], V = _([]), Tt = _(!1), H = _(null), U = _(0), W = _(!1), G = _({
			tag: "",
			tagType: "blocked"
		}), K = _(null), q = _(null), Et = l({
			get: () => q.value !== null,
			set: (e) => {
				e || (q.value = null);
			}
		});
		async function J() {
			if (O.value) {
				Tt.value = !0, H.value = null;
				try {
					V.value = await E.profileTags(O.value), U.value = Math.min(U.value, V.value.length - 1);
				} catch (e) {
					H.value = r(e, w("parental.loadErrorTags"), T?.locale);
				} finally {
					Tt.value = !1;
				}
			}
		}
		function Dt() {
			G.value = {
				tag: "",
				tagType: "blocked"
			}, K.value = null, W.value = !0;
		}
		async function Ot() {
			if (!O.value) return;
			let e = G.value.tag.trim();
			if (!e) K.value = "Tag name is required.";
			else if (e.length > 100) K.value = "Tag must be 100 characters or less.";
			else try {
				await E.addProfileTag(O.value, e, G.value.tagType), C.success(w("parental.tagAdded")), W.value = !1, await J();
			} catch (e) {
				K.value = r(e, w("parental.tagAddError"), T?.locale);
			}
		}
		async function kt(e) {
			if (O.value) try {
				await E.deleteProfileTag(O.value, e.id), C.success(w("parental.tagRemoved")), q.value = null, await J();
			} catch (e) {
				C.error(r(e, w("parental.tagRemoveError"), T?.locale)), q.value = null;
			}
		}
		let Y = _(null), At = _(!1), X = _(null), Z = _(!1), Q = _({
			maxConcurrentStreams: 1,
			maxTotalBandwidthKbps: ""
		}), $ = _(null);
		function jt(e, t) {
			let n = typeof e == "number" ? e : parseInt(e.trim(), 10);
			return !Number.isFinite(n) || n < t ? null : Math.trunc(n);
		}
		async function Mt() {
			if (O.value) {
				At.value = !0, X.value = null;
				try {
					Y.value = await E.profileStreamLimits(O.value);
				} catch (e) {
					X.value = r(e, w("parental.loadErrorStreamLimits"), T?.locale);
				} finally {
					At.value = !1;
				}
			}
		}
		function Nt() {
			Q.value = {
				maxConcurrentStreams: Y.value?.max_concurrent_streams ?? 1,
				maxTotalBandwidthKbps: Y.value?.max_total_bandwidth_kbps?.toString() ?? ""
			}, $.value = null, Z.value = !0;
		}
		async function Pt() {
			if (O.value) try {
				let e = jt(Q.value.maxConcurrentStreams, 1);
				if (e === null) {
					$.value = "Max concurrent streams must be at least 1.";
					return;
				}
				let t = jt(Q.value.maxTotalBandwidthKbps, 1);
				await E.updateProfileStreamLimits(O.value, e, t), C.success(w("parental.streamLimitsUpdated")), Z.value = !1, await Mt();
			} catch (e) {
				$.value = r(e, w("parental.streamLimitsSaveError"), T?.locale);
			}
		}
		async function Ft(e) {
			switch (e) {
				case "schedules":
					await B();
					break;
				case "tags":
					await J();
					break;
				case "streamLimits": await Mt();
			}
		}
		function It(e) {
			[
				"schedules",
				"tags",
				"streamLimits"
			].includes(e) && (j.value = e, Ft(e));
		}
		function Lt(e) {
			z.value = e;
		}
		function Rt(e) {
			q.value = e;
		}
		return (e, n) => (g(), f("div", ge, [
			p("header", _e, [p("div", null, [n[21] ||= p("p", { class: "parental-page__eyebrow" }, "Profile Controls", -1), p("h1", ve, v(y(w)("parental.title")), 1)]), dt.value ? (g(), f("div", ye, [
				h(se, {
					name: "user",
					size: "sm"
				}),
				m(" " + v(dt.value.name) + " ", 1),
				h(s, { tone: "neutral" }, {
					default: b(() => [m(v(y(t)(dt.value)), 1)]),
					_: 1
				})
			])) : O.value && !k.value ? (g(), f("div", be, [
				h(se, {
					name: "alert",
					size: "sm"
				}),
				m(" Unidentified profile #" + v(O.value) + " ", 1),
				h(s, { tone: "error" }, {
					default: b(() => [m(v(A.value ?? "Not found"), 1)]),
					_: 1
				})
			])) : d("", !0)]),
			O.value ? (g(), u(ne, {
				key: 1,
				modelValue: j.value,
				"onUpdate:modelValue": [n[0] ||= (e) => j.value = e, It],
				tabs: pt,
				label: "Parental control sections"
			}, {
				schedules: b(() => [p("div", Se, [p("div", Ce, [n[22] ||= p("p", { class: "parental-section__hint" }, [
					p("kbd", null, "c"),
					m(" create \xA0 "),
					p("kbd", null, "E"),
					m(" edit \xA0 "),
					p("kbd", null, "x"),
					m(" delete \xA0 "),
					p("kbd", null, "r"),
					m(" refresh ")
				], -1), h(i, {
					variant: "solid",
					size: "sm",
					"left-icon": "plus",
					onClick: _t
				}, {
					default: b(() => [m(v(y(w)("parental.createSchedule")), 1)]),
					_: 1
				})]), ht.value ? (g(), f("div", we, [h(ae, {
					variant: "text",
					lines: 6
				})])) : N.value ? (g(), u(c, {
					key: 1,
					icon: "alert",
					title: y(w)("parental.loadErrorSchedulesTitle"),
					description: N.value
				}, {
					actions: b(() => [h(i, {
						variant: "ghost",
						size: "sm",
						"left-icon": "rewind",
						onClick: B
					}, {
						default: b(() => [m(v(y(w)("parental.retry")), 1)]),
						_: 1
					})]),
					_: 1
				}, 8, ["title", "description"])) : M.value.length === 0 ? (g(), u(c, {
					key: 2,
					icon: "calendar",
					title: y(w)("parental.noSchedules"),
					description: y(w)("parental.noSchedulesHint")
				}, null, 8, ["title", "description"])) : (g(), f("div", Te, [(g(!0), f(le, null, me(M.value, (e, t) => (g(), f("div", {
					key: e.id,
					class: fe(["parental-section__item", { "is-selected": t === P.value }])
				}, [p("button", {
					type: "button",
					class: "parental-section__item-select",
					"aria-current": t === P.value ? "true" : void 0,
					onClick: (e) => P.value = t,
					onKeydown: [x(S((e) => P.value = t, ["prevent"]), ["enter"]), x(S((e) => P.value = t, ["prevent"]), ["space"])]
				}, [p("span", De, [p("span", Oe, v(e.name), 1), p("span", ke, v(e.start_time.substring(0, 5)) + " – " + v(e.end_time.substring(0, 5)) + " \xA0·\xA0 " + v(Ct(e.days_of_week)), 1)])], 40, Ee), p("div", Ae, [
					h(s, { tone: e.is_active ? "success" : "neutral" }, {
						default: b(() => [m(v(e.is_active ? y(w)("parental.active") : y(w)("parental.inactive")), 1)]),
						_: 2
					}, 1032, ["tone"]),
					h(i, {
						variant: "ghost",
						size: "sm",
						onClick: (t) => vt(e)
					}, {
						default: b(() => [...n[23] ||= [m("Edit", -1)]]),
						_: 1
					}, 8, ["onClick"]),
					h(i, {
						variant: "ghost",
						size: "sm",
						onClick: (t) => Lt(e)
					}, {
						default: b(() => [...n[24] ||= [m("Delete", -1)]]),
						_: 1
					}, 8, ["onClick"])
				])], 2))), 128))]))])]),
				tags: b(() => [p("div", je, [p("div", Me, [n[25] ||= p("p", { class: "parental-section__hint" }, [
					p("kbd", null, "c"),
					m(" create \xA0 "),
					p("kbd", null, "x"),
					m(" delete \xA0 "),
					p("kbd", null, "r"),
					m(" refresh")
				], -1), h(i, {
					variant: "solid",
					size: "sm",
					"left-icon": "plus",
					onClick: Dt
				}, {
					default: b(() => [m(v(y(w)("parental.addTag")), 1)]),
					_: 1
				})]), Tt.value ? (g(), f("div", Ne, [h(ae, {
					variant: "text",
					lines: 4
				})])) : H.value ? (g(), u(c, {
					key: 1,
					icon: "alert",
					title: y(w)("parental.loadErrorTagsTitle"),
					description: H.value
				}, {
					actions: b(() => [h(i, {
						variant: "ghost",
						size: "sm",
						"left-icon": "rewind",
						onClick: J
					}, {
						default: b(() => [m(v(y(w)("parental.retry")), 1)]),
						_: 1
					})]),
					_: 1
				}, 8, ["title", "description"])) : V.value.length === 0 ? (g(), u(c, {
					key: 2,
					icon: "bookmark",
					title: y(w)("parental.noTags"),
					description: y(w)("parental.noTagsHint")
				}, null, 8, ["title", "description"])) : (g(), f("div", Pe, [(g(!0), f(le, null, me(V.value, (e, t) => (g(), f("div", {
					key: e.id,
					class: fe(["parental-section__item", { "is-selected": t === U.value }])
				}, [p("button", {
					type: "button",
					class: "parental-section__item-select",
					"aria-current": t === U.value ? "true" : void 0,
					onClick: (e) => U.value = t,
					onKeydown: [x(S((e) => U.value = t, ["prevent"]), ["enter"]), x(S((e) => U.value = t, ["prevent"]), ["space"])]
				}, [p("span", Ie, [p("span", Le, v(e.tag), 1)])], 40, Fe), p("div", Re, [h(s, { tone: e.tag_type === "blocked" ? "error" : "success" }, {
					default: b(() => [m(v(e.tag_type), 1)]),
					_: 2
				}, 1032, ["tone"]), h(i, {
					variant: "ghost",
					size: "sm",
					onClick: (t) => Rt(e)
				}, {
					default: b(() => [...n[26] ||= [m("Remove", -1)]]),
					_: 1
				}, 8, ["onClick"])])], 2))), 128))]))])]),
				streamLimits: b(() => [p("div", ze, [p("div", Be, [n[27] ||= p("p", { class: "parental-section__hint" }, [
					p("kbd", null, "u"),
					m(" update limits \xA0 "),
					p("kbd", null, "r"),
					m(" refresh")
				], -1), h(i, {
					variant: "solid",
					size: "sm",
					"left-icon": "settings",
					onClick: Nt
				}, {
					default: b(() => [m(v(y(w)("parental.updateLimits")), 1)]),
					_: 1
				})]), At.value ? (g(), f("div", Ve, [h(ae, {
					variant: "text",
					lines: 4
				})])) : X.value ? (g(), u(c, {
					key: 1,
					icon: "alert",
					title: y(w)("parental.loadErrorStreamLimitsTitle"),
					description: X.value
				}, {
					actions: b(() => [h(i, {
						variant: "ghost",
						size: "sm",
						"left-icon": "rewind",
						onClick: Mt
					}, {
						default: b(() => [m(v(y(w)("parental.retry")), 1)]),
						_: 1
					})]),
					_: 1
				}, 8, ["title", "description"])) : (g(), u(oe, {
					key: 2,
					class: "parental-section__limits-card"
				}, {
					default: b(() => [p("div", He, [p("span", Ue, v(y(w)("parental.maxConcurrentStreams")), 1), p("span", We, v(Y.value?.max_concurrent_streams ?? "Not set"), 1)]), p("div", Ge, [p("span", Ke, v(y(w)("parental.maxBandwidth")), 1), p("span", qe, v(Y.value?.max_total_bandwidth_kbps ?? "Not set"), 1)])]),
					_: 1
				}))])]),
				_: 1
			}, 8, ["modelValue"])) : (g(), f("div", xe, [h(c, {
				icon: "user",
				title: y(w)("parental.noProfileSelected"),
				description: y(w)("parental.noProfileSelectedHint")
			}, null, 8, ["title", "description"])])),
			h(a, {
				modelValue: F.value,
				"onUpdate:modelValue": n[6] ||= (e) => F.value = e,
				title: I.value ? y(w)("parental.editSchedule") : y(w)("parental.createSchedule"),
				size: "sm"
			}, {
				default: b(() => [p("form", {
					class: "parental-form",
					onSubmit: S(bt, ["prevent"])
				}, [
					R.value ? (g(), f("p", Je, v(R.value), 1)) : d("", !0),
					h(o, {
						modelValue: L.value.name,
						"onUpdate:modelValue": n[1] ||= (e) => L.value.name = e,
						label: y(w)("parental.scheduleName"),
						placeholder: y(w)("parental.scheduleNamePlaceholder")
					}, null, 8, [
						"modelValue",
						"label",
						"placeholder"
					]),
					p("div", Ye, [h(o, {
						modelValue: L.value.startTime,
						"onUpdate:modelValue": n[2] ||= (e) => L.value.startTime = e,
						label: y(w)("parental.startTime"),
						placeholder: "08:00"
					}, null, 8, ["modelValue", "label"]), h(o, {
						modelValue: L.value.endTime,
						"onUpdate:modelValue": n[3] ||= (e) => L.value.endTime = e,
						label: y(w)("parental.endTime"),
						placeholder: "22:00"
					}, null, 8, ["modelValue", "label"])]),
					p("div", Xe, [p("label", Ze, v(y(w)("parental.days")), 1), p("div", Qe, [(g(), f(le, null, me(mt, (e) => h(i, {
						key: e,
						size: "sm",
						variant: L.value.daysOfWeek.includes(e) ? "solid" : "ghost",
						onClick: (t) => St(e)
					}, {
						default: b(() => [m(v(e.charAt(0).toUpperCase() + e.slice(1, 3)), 1)]),
						_: 2
					}, 1032, ["variant", "onClick"])), 64))])]),
					h(ie, {
						modelValue: L.value.isActive,
						"onUpdate:modelValue": n[4] ||= (e) => L.value.isActive = e,
						label: y(w)("parental.active")
					}, null, 8, ["modelValue", "label"]),
					p("div", $e, [h(i, {
						variant: "ghost",
						type: "button",
						onClick: n[5] ||= (e) => F.value = !1
					}, {
						default: b(() => [...n[28] ||= [m("Cancel", -1)]]),
						_: 1
					}), h(i, {
						variant: "solid",
						type: "submit"
					}, {
						default: b(() => [m(v(I.value ? "Update" : "Create"), 1)]),
						_: 1
					})])
				], 32)]),
				_: 1
			}, 8, ["modelValue", "title"]),
			h(a, {
				modelValue: W.value,
				"onUpdate:modelValue": n[10] ||= (e) => W.value = e,
				title: y(w)("parental.addTag"),
				size: "sm"
			}, {
				default: b(() => [p("form", {
					class: "parental-form",
					onSubmit: S(Ot, ["prevent"])
				}, [
					K.value ? (g(), f("p", et, v(K.value), 1)) : d("", !0),
					h(o, {
						modelValue: G.value.tag,
						"onUpdate:modelValue": n[7] ||= (e) => G.value.tag = e,
						label: y(w)("parental.tagName"),
						placeholder: y(w)("parental.tagNamePlaceholder")
					}, null, 8, [
						"modelValue",
						"label",
						"placeholder"
					]),
					h(re, {
						modelValue: G.value.tagType,
						"onUpdate:modelValue": n[8] ||= (e) => G.value.tagType = e,
						label: y(w)("parental.tagType"),
						options: wt
					}, null, 8, ["modelValue", "label"]),
					p("div", tt, [h(i, {
						variant: "ghost",
						type: "button",
						onClick: n[9] ||= (e) => W.value = !1
					}, {
						default: b(() => [...n[29] ||= [m("Cancel", -1)]]),
						_: 1
					}), h(i, {
						variant: "solid",
						type: "submit"
					}, {
						default: b(() => [m(v(y(w)("parental.addTag")), 1)]),
						_: 1
					})])
				], 32)]),
				_: 1
			}, 8, ["modelValue", "title"]),
			h(a, {
				modelValue: Z.value,
				"onUpdate:modelValue": n[14] ||= (e) => Z.value = e,
				title: "Update stream limits",
				size: "sm"
			}, {
				default: b(() => [p("form", {
					class: "parental-form",
					onSubmit: S(Pt, ["prevent"])
				}, [
					$.value ? (g(), f("p", nt, v($.value), 1)) : d("", !0),
					h(o, {
						modelValue: Q.value.maxConcurrentStreams,
						"onUpdate:modelValue": n[11] ||= (e) => Q.value.maxConcurrentStreams = e,
						modelModifiers: { number: !0 },
						label: y(w)("parental.maxConcurrentStreams"),
						type: "number",
						min: "1"
					}, null, 8, ["modelValue", "label"]),
					h(o, {
						modelValue: Q.value.maxTotalBandwidthKbps,
						"onUpdate:modelValue": n[12] ||= (e) => Q.value.maxTotalBandwidthKbps = e,
						label: y(w)("parental.maxBandwidth"),
						type: "number",
						min: "0",
						placeholder: y(w)("parental.maxBandwidthPlaceholder")
					}, null, 8, [
						"modelValue",
						"label",
						"placeholder"
					]),
					p("div", rt, [h(i, {
						variant: "ghost",
						type: "button",
						onClick: n[13] ||= (e) => Z.value = !1
					}, {
						default: b(() => [...n[30] ||= [m("Cancel", -1)]]),
						_: 1
					}), h(i, {
						variant: "solid",
						type: "submit"
					}, {
						default: b(() => [...n[31] ||= [m("Update", -1)]]),
						_: 1
					})])
				], 32)]),
				_: 1
			}, 8, ["modelValue"]),
			h(a, {
				modelValue: gt.value,
				"onUpdate:modelValue": n[17] ||= (e) => gt.value = e,
				title: "Delete schedule",
				size: "sm"
			}, {
				default: b(() => [z.value ? (g(), f("p", it, v(y(w)("parental.deleteScheduleConfirm", { name: z.value.name })), 1)) : d("", !0), p("div", at, [h(i, {
					variant: "ghost",
					onClick: n[15] ||= (e) => z.value = null
				}, {
					default: b(() => [...n[32] ||= [m("Cancel", -1)]]),
					_: 1
				}), h(i, {
					variant: "danger",
					onClick: n[16] ||= (e) => z.value && xt(z.value)
				}, {
					default: b(() => [...n[33] ||= [m(" Delete ", -1)]]),
					_: 1
				})])]),
				_: 1
			}, 8, ["modelValue"]),
			h(a, {
				modelValue: Et.value,
				"onUpdate:modelValue": n[20] ||= (e) => Et.value = e,
				title: "Remove tag",
				size: "sm"
			}, {
				default: b(() => [q.value ? (g(), f("p", ot, v(y(w)("parental.removeTagConfirm", { tag: q.value.tag })), 1)) : d("", !0), p("div", st, [h(i, {
					variant: "ghost",
					onClick: n[18] ||= (e) => q.value = null
				}, {
					default: b(() => [...n[34] ||= [m("Cancel", -1)]]),
					_: 1
				}), h(i, {
					variant: "danger",
					onClick: n[19] ||= (e) => q.value && kt(q.value)
				}, {
					default: b(() => [...n[35] ||= [m(" Remove ", -1)]]),
					_: 1
				})])]),
				_: 1
			}, 8, ["modelValue"])
		]));
	}
}), [["__scopeId", "data-v-c75e1668"]]);
export { C as default };

//# sourceMappingURL=ParentalControlsPage-C49v7rzL.js.map