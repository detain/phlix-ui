import { t as e } from "./client-WlRfSKmL.js";
import { t } from "./backup-B5hOd5Tq.js";
import { t as n } from "./useToastStore-C4gUSEOn.js";
import { r } from "./wireErrors-IWJvig7q.js";
import { t as i } from "./Badge-Ig175Oq8.js";
import { t as a } from "./PageHint-C5JRxIfZ.js";
import { t as o } from "./helpLinks-3xhEuW25.js";
import { t as s } from "./Button-BL2R8l_1.js";
import { t as c } from "./Modal-riQDi8kI.js";
import { t as ee } from "./Skeleton-DZ88oZf2.js";
import { t as l } from "./EmptyState-Bb6NljWZ.js";
import { f as u } from "./messages-DJWXoUr6.js";
import { Fragment as d, computed as te, createBlock as f, createCommentVNode as p, createElementBlock as m, createElementVNode as h, createTextVNode as g, createVNode as _, defineComponent as v, inject as ne, onMounted as re, openBlock as y, ref as b, renderList as ie, toDisplayString as x, unref as S, vModelText as C, withCtx as w, withDirectives as T, withModifiers as E } from "vue";
// src/pages/admin/BackupPage.vue?vue&type=script&setup=true&lang.ts
var ae = { class: "admin-backup" }, oe = {
	class: "admin-backup__section",
	"aria-labelledby": "backups-heading"
}, se = { class: "admin-backup__head" }, ce = {
	key: 0,
	class: "admin-backup__skel"
}, le = {
	key: 3,
	class: "admin__table-wrap"
}, ue = {
	class: "admin-backup__table",
	"aria-label": "Backups"
}, de = { key: 0 }, fe = {
	key: 1,
	class: "admin-backup__muted"
}, pe = { class: "admin-backup__num" }, me = { class: "admin-backup__date" }, he = ["title"], ge = { class: "admin-backup__actions" }, _e = {
	class: "admin-backup__section",
	"aria-labelledby": "schedule-heading"
}, ve = {
	key: 0,
	class: "admin-backup__skel"
}, ye = {
	key: 2,
	class: "admin-backup__card"
}, be = { class: "admin-backup__next" }, xe = ["title"], Se = {
	key: 0,
	class: "admin-backup__muted"
}, Ce = {
	key: 1,
	class: "admin-backup__muted"
}, we = { class: "admin-backup__form-row" }, Te = { class: "admin-backup__field" }, Ee = { class: "admin-backup__field" }, De = { class: "admin-backup__form-actions" }, Oe = { class: "admin-backup__field" }, D = /*#__PURE__*/ u(/* @__PURE__ */ v({
	__name: "BackupPage",
	props: { client: {} },
	setup(u) {
		let v = u, D = ne("apiBase", ""), O = ne("phlixConfig", null), ke = te(() => typeof D == "string" ? D : D?.value ?? ""), k = new t(v.client ?? new e({ baseUrl: ke.value })), A = n();
		function Ae(e) {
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
		function je(e) {
			let t = new Date(e), n = (/* @__PURE__ */ new Date()).getTime() - t.getTime(), r = Math.floor(n / 1e3);
			if (r < 60) return "just now";
			let i = Math.floor(r / 60);
			if (i < 60) return `${i}m ago`;
			let a = Math.floor(i / 60);
			return a < 24 ? `${a}h ago` : `${Math.floor(a / 24)}d ago`;
		}
		function Me(e) {
			if (e === null) return "Not scheduled";
			let t = e - Math.floor(Date.now() / 1e3);
			if (t < 0) return "Overdue";
			let n = Math.floor(t / 86400);
			return n === 0 ? "Today" : n === 1 ? "Tomorrow" : `in ${n} days`;
		}
		let j = b([]), M = b(!0), N = b(null), P = b(null);
		async function F() {
			M.value = !0, N.value = null;
			try {
				j.value = await k.list();
			} catch (e) {
				N.value = r(e, "Failed to load backups.", O?.locale), A.error(N.value);
			} finally {
				M.value = !1;
			}
		}
		let I = b(!1), L = b(""), R = b(!1);
		function z() {
			L.value = "", I.value = !0;
		}
		function B() {
			I.value = !1, L.value = "";
		}
		async function V() {
			R.value = !0;
			try {
				let e = L.value.trim(), t = await k.create(e ? { label: e } : {});
				A.success(t.message || "Backup created."), B(), await F();
			} catch (e) {
				A.error(r(e, "Failed to create backup.", O?.locale));
			} finally {
				R.value = !1;
			}
		}
		let H = b(null), U = b(!1);
		function W() {
			H.value = null, U.value = !1;
		}
		async function Ne() {
			let e = H.value;
			if (e) {
				U.value = !0;
				try {
					let t = await k.restore(e.id);
					A.success(t.message || "Restore completed."), W();
				} catch (e) {
					A.error(r(e, "Restore failed.", O?.locale)), W();
				}
			}
		}
		let G = b(null), K = b(!1);
		function q() {
			G.value = null, K.value = !1;
		}
		async function Pe() {
			let e = G.value;
			if (e) {
				K.value = !0;
				try {
					await k.delete(e.id), A.success("Backup deleted."), q(), await F();
				} catch (e) {
					A.error(r(e, "Failed to delete backup.", O?.locale)), q();
				}
			}
		}
		async function Fe(e) {
			P.value = e.id;
			try {
				let t = await k.uploadToS3(e.id);
				A.success(t.message || "Uploaded to S3."), await F();
			} catch (e) {
				A.error(r(e, "S3 upload failed.", O?.locale));
			} finally {
				P.value = null;
			}
		}
		let J = b(null), Y = b(!0), X = b(null), Z = b(""), Q = b(""), $ = b(!1);
		async function Ie() {
			Y.value = !0, X.value = null;
			try {
				let e = await k.getSchedule();
				J.value = e, Z.value = String(e.auto_backup_interval_days), Q.value = String(e.retention_count);
			} catch (e) {
				X.value = r(e, "Failed to load schedule.", O?.locale), A.error(X.value);
			} finally {
				Y.value = !1;
			}
		}
		async function Le() {
			let e = parseInt(Z.value, 10), t = parseInt(Q.value, 10);
			if (isNaN(e) || e < 0) A.error("Backup interval must be a non-negative number.");
			else if (isNaN(t) || t < 1) A.error("Retention count must be at least 1.");
			else {
				$.value = !0;
				try {
					let n = await k.updateSchedule({
						auto_backup_interval_days: e,
						retention_count: t
					});
					A.success("Schedule saved."), J.value &&= {
						...J.value,
						auto_backup_interval_days: n.auto_backup_interval_days,
						retention_count: n.retention_count
					};
				} catch (e) {
					A.error(r(e, "Failed to save schedule.", O?.locale));
				} finally {
					$.value = !1;
				}
			}
		}
		return re(() => {
			F(), Ie();
		}), (e, t) => (y(), m("div", ae, [
			h("section", oe, [
				h("header", se, [t[5] ||= h("h1", {
					id: "backups-heading",
					class: "admin-backup__title"
				}, "Backups", -1), _(s, {
					variant: "solid",
					size: "sm",
					"left-icon": "plus",
					onClick: z
				}, {
					default: w(() => [...t[4] ||= [g("Create backup", -1)]]),
					_: 1
				})]),
				_(a, {
					links: S(o).backup.links,
					details: S(o).backup.details
				}, {
					default: w(() => [...t[6] ||= [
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
				M.value ? (y(), m("div", ce, [_(ee, {
					variant: "text",
					lines: 5
				})])) : N.value ? (y(), f(l, {
					key: 1,
					icon: "alert",
					title: "Couldn’t load backups",
					description: N.value
				}, {
					actions: w(() => [_(s, {
						variant: "solid",
						size: "sm",
						"left-icon": "rewind",
						onClick: F
					}, {
						default: w(() => [...t[7] ||= [g("Retry", -1)]]),
						_: 1
					})]),
					_: 1
				}, 8, ["description"])) : j.value.length === 0 ? (y(), f(l, {
					key: 2,
					icon: "film",
					title: "No backups yet",
					description: "Create one to get started."
				}, {
					actions: w(() => [_(s, {
						variant: "solid",
						size: "sm",
						"left-icon": "plus",
						onClick: z
					}, {
						default: w(() => [...t[8] ||= [g("Create backup", -1)]]),
						_: 1
					})]),
					_: 1
				})) : (y(), m("div", le, [h("table", ue, [t[12] ||= h("thead", null, [h("tr", null, [
					h("th", { scope: "col" }, "Label"),
					h("th", { scope: "col" }, "Size"),
					h("th", { scope: "col" }, "Created"),
					h("th", { scope: "col" }, "Storage"),
					h("th", {
						scope: "col",
						class: "admin-backup__actions-col"
					}, "Actions")
				])], -1), h("tbody", null, [(y(!0), m(d, null, ie(j.value, (e) => (y(), m("tr", { key: e.id }, [
					h("td", null, [e.label ? (y(), m("span", de, x(e.label), 1)) : (y(), m("span", fe, "Unnamed"))]),
					h("td", pe, x(Ae(e.size_bytes)), 1),
					h("td", me, [h("span", { title: e.created_at }, x(je(e.created_at)), 9, he)]),
					h("td", null, [_(i, { tone: e.is_s3 ? "success" : "neutral" }, {
						default: w(() => [g(x(e.is_s3 ? "S3" : "Local"), 1)]),
						_: 2
					}, 1032, ["tone"])]),
					h("td", null, [h("div", ge, [
						_(s, {
							variant: "ghost",
							size: "sm",
							"aria-label": `Restore ${e.label || e.id}`,
							onClick: (t) => H.value = e
						}, {
							default: w(() => [...t[9] ||= [g(" Restore ", -1)]]),
							_: 1
						}, 8, ["aria-label", "onClick"]),
						e.is_s3 ? p("", !0) : (y(), f(s, {
							key: 0,
							variant: "ghost",
							size: "sm",
							loading: P.value === e.id,
							"aria-label": `Upload ${e.label || e.id} to S3`,
							onClick: (t) => Fe(e)
						}, {
							default: w(() => [...t[10] ||= [g(" Upload to S3 ", -1)]]),
							_: 1
						}, 8, [
							"loading",
							"aria-label",
							"onClick"
						])),
						_(s, {
							variant: "ghost",
							size: "sm",
							"aria-label": `Delete ${e.label || e.id}`,
							onClick: (t) => G.value = e
						}, {
							default: w(() => [...t[11] ||= [g(" Delete ", -1)]]),
							_: 1
						}, 8, ["aria-label", "onClick"])
					])])
				]))), 128))])])]))
			]),
			h("section", _e, [t[18] ||= h("header", { class: "admin-backup__head" }, [h("h2", {
				id: "schedule-heading",
				class: "admin-backup__subtitle"
			}, "Scheduled backups")], -1), Y.value ? (y(), m("div", ve, [_(ee, {
				variant: "text",
				lines: 3
			})])) : X.value ? (y(), f(l, {
				key: 1,
				icon: "alert",
				title: "Couldn’t load schedule",
				description: X.value
			}, {
				actions: w(() => [_(s, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: Ie
				}, {
					default: w(() => [...t[13] ||= [g("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : J.value ? (y(), m("div", ye, [h("p", be, [t[14] ||= h("span", { class: "admin-backup__next-label" }, "Next scheduled backup:", -1), J.value.next_scheduled_backup === null ? (y(), m("span", Ce, "Not scheduled")) : (y(), m(d, { key: 0 }, [h("span", { title: J.value.next_scheduled_backup_iso ?? "" }, x(Me(J.value.next_scheduled_backup)), 9, xe), J.value.next_scheduled_backup_iso ? (y(), m("span", Se, " (" + x(J.value.next_scheduled_backup_iso) + ") ", 1)) : p("", !0)], 64))]), h("form", {
				class: "admin-backup__form",
				onSubmit: E(Le, ["prevent"])
			}, [h("div", we, [h("label", Te, [t[15] ||= h("span", { class: "admin-backup__label" }, "Backup interval (days)", -1), T(h("input", {
				"onUpdate:modelValue": t[0] ||= (e) => Z.value = e,
				type: "number",
				min: "0",
				class: "admin-backup__input",
				required: ""
			}, null, 512), [[C, Z.value]])]), h("label", Ee, [t[16] ||= h("span", { class: "admin-backup__label" }, "Retention count", -1), T(h("input", {
				"onUpdate:modelValue": t[1] ||= (e) => Q.value = e,
				type: "number",
				min: "1",
				class: "admin-backup__input",
				required: ""
			}, null, 512), [[C, Q.value]])])]), h("div", De, [_(s, {
				variant: "solid",
				size: "sm",
				loading: $.value,
				onClick: Le
			}, {
				default: w(() => [...t[17] ||= [g(" Save schedule ", -1)]]),
				_: 1
			}, 8, ["loading"])])], 32)])) : p("", !0)]),
			_(c, {
				modelValue: I.value,
				"onUpdate:modelValue": t[3] ||= (e) => I.value = e,
				title: "Create backup",
				onClose: B
			}, {
				footer: w(() => [_(s, {
					variant: "ghost",
					size: "sm",
					onClick: B
				}, {
					default: w(() => [...t[20] ||= [g("Cancel", -1)]]),
					_: 1
				}), _(s, {
					variant: "solid",
					size: "sm",
					loading: R.value,
					onClick: V
				}, {
					default: w(() => [...t[21] ||= [g("Create", -1)]]),
					_: 1
				}, 8, ["loading"])]),
				default: w(() => [h("form", {
					class: "admin-backup__form",
					onSubmit: E(V, ["prevent"])
				}, [h("label", Oe, [t[19] ||= h("span", { class: "admin-backup__label" }, "Label (optional)", -1), T(h("input", {
					"onUpdate:modelValue": t[2] ||= (e) => L.value = e,
					type: "text",
					class: "admin-backup__input",
					autocomplete: "off",
					placeholder: "e.g. Weekly backup"
				}, null, 512), [[C, L.value]])])], 32)]),
				_: 1
			}, 8, ["modelValue"]),
			_(c, {
				"model-value": H.value !== null,
				title: "Restore backup",
				size: "sm",
				"onUpdate:modelValue": W
			}, {
				footer: w(() => [_(s, {
					variant: "ghost",
					size: "sm",
					onClick: W
				}, {
					default: w(() => [...t[22] ||= [g("Cancel", -1)]]),
					_: 1
				}), _(s, {
					variant: "danger",
					size: "sm",
					loading: U.value,
					onClick: Ne
				}, {
					default: w(() => [...t[23] ||= [g(" Restore ", -1)]]),
					_: 1
				}, 8, ["loading"])]),
				default: w(() => [t[24] ||= h("p", null, [g("This will overwrite your current data. "), h("strong", null, "Continue?")], -1)]),
				_: 1
			}, 8, ["model-value"]),
			_(c, {
				"model-value": G.value !== null,
				title: "Delete backup",
				size: "sm",
				"onUpdate:modelValue": q
			}, {
				footer: w(() => [_(s, {
					variant: "ghost",
					size: "sm",
					onClick: q
				}, {
					default: w(() => [...t[27] ||= [g("Cancel", -1)]]),
					_: 1
				}), _(s, {
					variant: "danger",
					size: "sm",
					loading: K.value,
					onClick: Pe
				}, {
					default: w(() => [...t[28] ||= [g(" Delete ", -1)]]),
					_: 1
				}, 8, ["loading"])]),
				default: w(() => [h("p", null, [
					t[25] ||= g(" Are you sure you want to delete backup ", -1),
					h("strong", null, x(G.value?.label || G.value?.id), 1),
					t[26] ||= g("? This cannot be undone. ", -1)
				])]),
				_: 1
			}, 8, ["model-value"])
		]));
	}
}), [["__scopeId", "data-v-8561545d"]]);
export { D as default };

//# sourceMappingURL=BackupPage-bu19Kbw6.js.map