import { t as e } from "./client-CK5-Gw7N.js";
import { t } from "./backup-CIwjacqr.js";
import { t as n } from "./useToastStore-C4gUSEOn.js";
import { r } from "./wireErrors-DheLYjp4.js";
import { t as i } from "./Badge-WI8cqfTf.js";
import { t as a } from "./PageHint-DW6JDPyw.js";
import { t as ee } from "./helpLinks-BiOTyPos.js";
import { t as o } from "./Button-vXcAhJq4.js";
import { t as s } from "./Modal-CP5qi8zg.js";
import { t as c } from "./Skeleton-hadcC6aV.js";
import { t as l } from "./EmptyState-BkTKUlNZ.js";
import { f as u } from "./messages-CJrHtZON.js";
import { Fragment as d, computed as te, createBlock as f, createCommentVNode as p, createElementBlock as m, createElementVNode as h, createTextVNode as g, createVNode as _, defineComponent as ne, inject as re, onMounted as ie, openBlock as v, ref as y, renderList as ae, toDisplayString as b, unref as x, vModelText as S, withCtx as C, withDirectives as w, withModifiers as T } from "vue";
// src/pages/admin/BackupPage.vue?vue&type=script&setup=true&lang.ts
var oe = { class: "admin-backup" }, se = {
	class: "admin-backup__section",
	"aria-labelledby": "backups-heading"
}, ce = { class: "admin-backup__head" }, le = {
	key: 0,
	class: "admin-backup__skel"
}, ue = {
	key: 3,
	class: "admin__table-wrap"
}, de = {
	class: "admin-backup__table",
	"aria-label": "Backups"
}, fe = { key: 0 }, pe = {
	key: 1,
	class: "admin-backup__muted"
}, me = { class: "admin-backup__num" }, he = { class: "admin-backup__date" }, ge = ["title"], _e = { class: "admin-backup__actions" }, ve = {
	class: "admin-backup__section",
	"aria-labelledby": "schedule-heading"
}, ye = {
	key: 0,
	class: "admin-backup__skel"
}, be = {
	key: 2,
	class: "admin-backup__card"
}, xe = { class: "admin-backup__next" }, Se = ["title"], Ce = {
	key: 0,
	class: "admin-backup__muted"
}, we = {
	key: 1,
	class: "admin-backup__muted"
}, Te = { class: "admin-backup__form-row" }, Ee = { class: "admin-backup__field" }, De = { class: "admin-backup__field" }, Oe = { class: "admin-backup__form-actions" }, ke = { class: "admin-backup__field" }, E = "Couldn’t load backups", D = "Couldn’t load schedule", O = /*#__PURE__*/ u(/* @__PURE__ */ ne({
	__name: "BackupPage",
	props: { client: {} },
	setup(u) {
		let ne = u, O = re("apiBase", ""), k = re("phlixConfig", null), Ae = te(() => typeof O == "string" ? O : O?.value ?? ""), A = new t(ne.client ?? new e({ baseUrl: Ae.value })), j = n();
		function je(e) {
			if (e === 0) return "0 B";
			let t = 1024, n = [
				"B",
				"KB",
				"MB",
				"GB",
				"TB"
			], r = Math.floor(Math.log(e) / Math.log(t));
			return `${parseFloat((e / t ** r).toFixed(1))} ${n[r]}`;
		}
		function Me(e) {
			let t = new Date(e), n = (/* @__PURE__ */ new Date()).getTime() - t.getTime(), r = Math.floor(n / 1e3);
			if (r < 60) return "just now";
			let i = Math.floor(r / 60);
			if (i < 60) return `${i}m ago`;
			let a = Math.floor(i / 60);
			return a < 24 ? `${a}h ago` : `${Math.floor(a / 24)}d ago`;
		}
		function Ne(e) {
			if (e === null) return "Not scheduled";
			let t = e - Math.floor(Date.now() / 1e3);
			if (t < 0) return "Overdue";
			let n = Math.floor(t / 86400);
			return n === 0 ? "Today" : n === 1 ? "Tomorrow" : `in ${n} days`;
		}
		let M = y([]), N = y(!0), P = y(null), F = y(null);
		async function I() {
			N.value = !0, P.value = null;
			try {
				M.value = await A.list();
			} catch (e) {
				P.value = r(e, E, k?.locale), j.error(P.value);
			} finally {
				N.value = !1;
			}
		}
		let L = y(!1), R = y(""), z = y(!1);
		function Pe() {
			R.value = "", L.value = !0;
		}
		function B() {
			L.value = !1, R.value = "";
		}
		async function Fe() {
			z.value = !0;
			try {
				let e = R.value.trim(), t = await A.create(e ? { label: e } : {});
				j.success(t.message || "Backup created."), B(), await I();
			} catch (e) {
				j.error(r(e, "Couldn’t create backup.", k?.locale));
			} finally {
				z.value = !1;
			}
		}
		let V = y(null), H = y(!1);
		function U() {
			V.value = null, H.value = !1;
		}
		async function Ie() {
			let e = V.value;
			if (e) {
				H.value = !0;
				try {
					let t = await A.restore(e.id);
					j.success(t.message || "Restore completed."), U();
				} catch (e) {
					j.error(r(e, "Restore failed.", k?.locale)), U();
				}
			}
		}
		let W = y(null), G = y(!1);
		function K() {
			W.value = null, G.value = !1;
		}
		async function Le() {
			let e = W.value;
			if (e) {
				G.value = !0;
				try {
					await A.delete(e.id), j.success("Backup deleted."), K(), await I();
				} catch (e) {
					j.error(r(e, "Couldn’t delete backup.", k?.locale)), K();
				}
			}
		}
		async function Re(e) {
			F.value = e.id;
			try {
				let t = await A.uploadToS3(e.id);
				j.success(t.message || "Uploaded to S3."), await I();
			} catch (e) {
				j.error(r(e, "S3 upload failed.", k?.locale));
			} finally {
				F.value = null;
			}
		}
		let q = y(null), J = y(!0), Y = y(null), X = y(""), Z = y(""), Q = y(!1);
		async function ze() {
			J.value = !0, Y.value = null;
			try {
				let e = await A.getSchedule();
				q.value = e, X.value = String(e.auto_backup_interval_days), Z.value = String(e.retention_count);
			} catch (e) {
				Y.value = r(e, D, k?.locale), j.error(Y.value);
			} finally {
				J.value = !1;
			}
		}
		async function $() {
			let e = parseInt(X.value, 10), t = parseInt(Z.value, 10);
			if (isNaN(e) || e < 0) j.error("Backup interval must be a non-negative number.");
			else if (isNaN(t) || t < 1) j.error("Retention count must be at least 1.");
			else {
				Q.value = !0;
				try {
					let n = await A.updateSchedule({
						auto_backup_interval_days: e,
						retention_count: t
					});
					j.success("Schedule saved."), q.value &&= {
						...q.value,
						auto_backup_interval_days: n.auto_backup_interval_days,
						retention_count: n.retention_count
					};
				} catch (e) {
					j.error(r(e, "Couldn’t save schedule.", k?.locale));
				} finally {
					Q.value = !1;
				}
			}
		}
		return ie(() => {
			I(), ze();
		}), (e, t) => (v(), m("div", oe, [
			h("section", se, [
				h("header", ce, [t[5] ||= h("h1", {
					id: "backups-heading",
					class: "admin-backup__title"
				}, "Backups", -1), _(o, {
					variant: "solid",
					size: "sm",
					"left-icon": "plus",
					onClick: Pe
				}, {
					default: C(() => [...t[4] ||= [g("Create backup", -1)]]),
					_: 1
				})]),
				_(a, {
					links: x(ee).backup.links,
					details: x(ee).backup.details
				}, {
					default: C(() => [...t[6] ||= [
						g(" Save and restore snapshots of your server's database and settings. ", -1),
						h("strong", null, "Create backup", -1),
						g(" makes a new snapshot (with an optional label); ", -1),
						h("strong", null, "Restore", -1),
						g(" rolls the server back to a chosen one, and ", -1),
						h("strong", null, "Delete", -1),
						g(" removes it. ", -1),
						h("strong", null, "Upload to S3", -1),
						g(" copies a local backup to cloud storage. Under ", -1),
						h("strong", null, "Scheduled backups", -1),
						g(", set the ", -1),
						h("strong", null, "interval", -1),
						g(" (days between automatic backups) and ", -1),
						h("strong", null, "retention count", -1),
						g(" (how many to keep), then ", -1),
						h("strong", null, "Save schedule", -1),
						g(". ", -1)
					]]),
					_: 1
				}, 8, ["links", "details"]),
				N.value ? (v(), m("div", le, [_(c, {
					variant: "text",
					lines: 5
				})])) : P.value ? (v(), f(l, {
					key: 1,
					icon: "alert",
					title: E,
					description: P.value && P.value !== E ? P.value : void 0
				}, {
					actions: C(() => [_(o, {
						variant: "solid",
						size: "sm",
						"left-icon": "rewind",
						onClick: I
					}, {
						default: C(() => [...t[7] ||= [g("Retry", -1)]]),
						_: 1
					})]),
					_: 1
				}, 8, ["description"])) : M.value.length === 0 ? (v(), f(l, {
					key: 2,
					icon: "film",
					title: "No backups yet",
					description: "Create one to get started."
				}, {
					actions: C(() => [_(o, {
						variant: "solid",
						size: "sm",
						"left-icon": "plus",
						onClick: Pe
					}, {
						default: C(() => [...t[8] ||= [g("Create backup", -1)]]),
						_: 1
					})]),
					_: 1
				})) : (v(), m("div", ue, [h("table", de, [t[12] ||= h("thead", null, [h("tr", null, [
					h("th", { scope: "col" }, "Label"),
					h("th", { scope: "col" }, "Size"),
					h("th", { scope: "col" }, "Created"),
					h("th", { scope: "col" }, "Storage"),
					h("th", {
						scope: "col",
						class: "admin-backup__actions-col"
					}, "Actions")
				])], -1), h("tbody", null, [(v(!0), m(d, null, ae(M.value, (e) => (v(), m("tr", { key: e.id }, [
					h("td", null, [e.label ? (v(), m("span", fe, b(e.label), 1)) : (v(), m("span", pe, "Unnamed"))]),
					h("td", me, b(je(e.size_bytes)), 1),
					h("td", he, [h("span", { title: e.created_at }, b(Me(e.created_at)), 9, ge)]),
					h("td", null, [_(i, { tone: e.is_s3 ? "success" : "neutral" }, {
						default: C(() => [g(b(e.is_s3 ? "S3" : "Local"), 1)]),
						_: 2
					}, 1032, ["tone"])]),
					h("td", null, [h("div", _e, [
						_(o, {
							variant: "ghost",
							size: "sm",
							"aria-label": `Restore ${e.label || e.id}`,
							onClick: (t) => V.value = e
						}, {
							default: C(() => [...t[9] ||= [g(" Restore ", -1)]]),
							_: 1
						}, 8, ["aria-label", "onClick"]),
						e.is_s3 ? p("", !0) : (v(), f(o, {
							key: 0,
							variant: "ghost",
							size: "sm",
							loading: F.value === e.id,
							"aria-label": `Upload ${e.label || e.id} to S3`,
							onClick: (t) => Re(e)
						}, {
							default: C(() => [...t[10] ||= [g(" Upload to S3 ", -1)]]),
							_: 1
						}, 8, [
							"loading",
							"aria-label",
							"onClick"
						])),
						_(o, {
							variant: "ghost",
							size: "sm",
							"aria-label": `Delete ${e.label || e.id}`,
							onClick: (t) => W.value = e
						}, {
							default: C(() => [...t[11] ||= [g(" Delete ", -1)]]),
							_: 1
						}, 8, ["aria-label", "onClick"])
					])])
				]))), 128))])])]))
			]),
			h("section", ve, [t[18] ||= h("header", { class: "admin-backup__head" }, [h("h2", {
				id: "schedule-heading",
				class: "admin-backup__subtitle"
			}, "Scheduled backups")], -1), J.value ? (v(), m("div", ye, [_(c, {
				variant: "text",
				lines: 3
			})])) : Y.value ? (v(), f(l, {
				key: 1,
				icon: "alert",
				title: D,
				description: Y.value && Y.value !== D ? Y.value : void 0
			}, {
				actions: C(() => [_(o, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: ze
				}, {
					default: C(() => [...t[13] ||= [g("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : q.value ? (v(), m("div", be, [h("p", xe, [t[14] ||= h("span", { class: "admin-backup__next-label" }, "Next scheduled backup:", -1), q.value.next_scheduled_backup === null ? (v(), m("span", we, "Not scheduled")) : (v(), m(d, { key: 0 }, [h("span", { title: q.value.next_scheduled_backup_iso ?? "" }, b(Ne(q.value.next_scheduled_backup)), 9, Se), q.value.next_scheduled_backup_iso ? (v(), m("span", Ce, " (" + b(q.value.next_scheduled_backup_iso) + ") ", 1)) : p("", !0)], 64))]), h("form", {
				class: "admin-backup__form",
				onSubmit: T($, ["prevent"])
			}, [h("div", Te, [h("label", Ee, [t[15] ||= h("span", { class: "admin-backup__label" }, "Backup interval (days)", -1), w(h("input", {
				"onUpdate:modelValue": t[0] ||= (e) => X.value = e,
				type: "number",
				min: "0",
				class: "admin-backup__input",
				required: ""
			}, null, 512), [[S, X.value]])]), h("label", De, [t[16] ||= h("span", { class: "admin-backup__label" }, "Retention count", -1), w(h("input", {
				"onUpdate:modelValue": t[1] ||= (e) => Z.value = e,
				type: "number",
				min: "1",
				class: "admin-backup__input",
				required: ""
			}, null, 512), [[S, Z.value]])])]), h("div", Oe, [_(o, {
				variant: "solid",
				size: "sm",
				loading: Q.value,
				onClick: $
			}, {
				default: C(() => [...t[17] ||= [g(" Save schedule ", -1)]]),
				_: 1
			}, 8, ["loading"])])], 32)])) : p("", !0)]),
			_(s, {
				modelValue: L.value,
				"onUpdate:modelValue": t[3] ||= (e) => L.value = e,
				title: "Create backup",
				onClose: B
			}, {
				footer: C(() => [_(o, {
					variant: "ghost",
					size: "sm",
					onClick: B
				}, {
					default: C(() => [...t[20] ||= [g("Cancel", -1)]]),
					_: 1
				}), _(o, {
					variant: "solid",
					size: "sm",
					loading: z.value,
					onClick: Fe
				}, {
					default: C(() => [...t[21] ||= [g("Create", -1)]]),
					_: 1
				}, 8, ["loading"])]),
				default: C(() => [h("form", {
					class: "admin-backup__form",
					onSubmit: T(Fe, ["prevent"])
				}, [h("label", ke, [t[19] ||= h("span", { class: "admin-backup__label" }, "Label (optional)", -1), w(h("input", {
					"onUpdate:modelValue": t[2] ||= (e) => R.value = e,
					type: "text",
					class: "admin-backup__input",
					autocomplete: "off",
					placeholder: "e.g. Weekly backup"
				}, null, 512), [[S, R.value]])])], 32)]),
				_: 1
			}, 8, ["modelValue"]),
			_(s, {
				"model-value": V.value !== null,
				title: "Restore backup",
				size: "sm",
				"onUpdate:modelValue": U
			}, {
				footer: C(() => [_(o, {
					variant: "ghost",
					size: "sm",
					onClick: U
				}, {
					default: C(() => [...t[22] ||= [g("Cancel", -1)]]),
					_: 1
				}), _(o, {
					variant: "danger",
					size: "sm",
					loading: H.value,
					onClick: Ie
				}, {
					default: C(() => [...t[23] ||= [g(" Restore ", -1)]]),
					_: 1
				}, 8, ["loading"])]),
				default: C(() => [t[24] ||= h("p", null, [g("This will overwrite your current data. "), h("strong", null, "Continue?")], -1)]),
				_: 1
			}, 8, ["model-value"]),
			_(s, {
				"model-value": W.value !== null,
				title: "Delete backup",
				size: "sm",
				"onUpdate:modelValue": K
			}, {
				footer: C(() => [_(o, {
					variant: "ghost",
					size: "sm",
					onClick: K
				}, {
					default: C(() => [...t[27] ||= [g("Cancel", -1)]]),
					_: 1
				}), _(o, {
					variant: "danger",
					size: "sm",
					loading: G.value,
					onClick: Le
				}, {
					default: C(() => [...t[28] ||= [g(" Delete ", -1)]]),
					_: 1
				}, 8, ["loading"])]),
				default: C(() => [h("p", null, [
					t[25] ||= g(" Are you sure you want to delete backup ", -1),
					h("strong", null, b(W.value?.label || W.value?.id), 1),
					t[26] ||= g("? This cannot be undone. ", -1)
				])]),
				_: 1
			}, 8, ["model-value"])
		]));
	}
}), [["__scopeId", "data-v-c38fafc9"]]);
export { O as default };

//# sourceMappingURL=BackupPage-DIIyBtC0.js.map