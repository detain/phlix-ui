import { Fragment as e, computed as t, createBlock as n, createCommentVNode as r, createElementBlock as i, createElementVNode as a, createTextVNode as o, createVNode as s, defineComponent as c, inject as l, onMounted as ee, openBlock as u, ref as d, renderList as te, toDisplayString as f, unref as p, vModelText as m, withCtx as h, withDirectives as g, withModifiers as _ } from "vue";
import { t as ne } from "./client-BG7cRzUF.js";
import { t as re } from "./backup-DxfWgSR9.js";
import { t as ie } from "./useToastStore-C-q9iRWV.js";
import { r as v } from "./wireErrors-C6wuD2F7.js";
import { t as ae } from "./Badge-CS9ZZWvN.js";
import { t as oe } from "./PageHint-C96kUqbP.js";
import { t as y } from "./helpLinks-CN9XVFOD.js";
import { t as b } from "./Button-NYKBtkzu.js";
import { t as x } from "./Modal-DnWhqiEY.js";
import { t as S } from "./Skeleton-BVcWFcX5.js";
import { t as C } from "./EmptyState-CJL3Q2sF.js";
import { f as w } from "./messages-1Ug7UduQ.js";
// src/pages/admin/BackupPage.vue?vue&type=script&setup=true&lang.ts
var se = { class: "admin-backup" }, ce = {
	class: "admin-backup__section",
	"aria-labelledby": "backups-heading"
}, le = { class: "admin-backup__head" }, ue = {
	key: 0,
	class: "admin-backup__skel"
}, de = {
	key: 3,
	class: "admin__table-wrap"
}, et = {
	class: "admin-backup__table",
	"aria-label": "Backups"
}, tt = { key: 0 }, nt = {
	key: 1,
	class: "admin-backup__muted"
}, rt = { class: "admin-backup__num" }, it = { class: "admin-backup__date" }, at = ["title"], ot = { class: "admin-backup__actions" }, st = {
	class: "admin-backup__section",
	"aria-labelledby": "schedule-heading"
}, ct = {
	key: 0,
	class: "admin-backup__skel"
}, lt = {
	key: 2,
	class: "admin-backup__card"
}, ut = { class: "admin-backup__next" }, dt = ["title"], en = {
	key: 0,
	class: "admin-backup__muted"
}, tn = {
	key: 1,
	class: "admin-backup__muted"
}, nn = { class: "admin-backup__form-row" }, rn = { class: "admin-backup__field" }, an = { class: "admin-backup__field" }, on = { class: "admin-backup__form-actions" }, sn = { class: "admin-backup__field" }, T = "Couldn’t load backups", E = "Couldn’t load schedule", D = /*#__PURE__*/ w(/* @__PURE__ */ c({
	__name: "BackupPage",
	props: { client: {} },
	setup(c) {
		let w = c, D = l("apiBase", ""), O = l("phlixConfig", null), cn = t(() => typeof D == "string" ? D : D?.value ?? ""), k = new re(w.client ?? new ne({ baseUrl: cn.value })), A = ie();
		function ln(e) {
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
		function un(e) {
			let t = new Date(e), n = (/* @__PURE__ */ new Date()).getTime() - t.getTime(), r = Math.floor(n / 1e3);
			if (r < 60) return "just now";
			let i = Math.floor(r / 60);
			if (i < 60) return `${i}m ago`;
			let a = Math.floor(i / 60);
			return a < 24 ? `${a}h ago` : `${Math.floor(a / 24)}d ago`;
		}
		function dn(e) {
			if (e === null) return "Not scheduled";
			let t = e - Math.floor(Date.now() / 1e3);
			if (t < 0) return "Overdue";
			let n = Math.floor(t / 86400);
			return n === 0 ? "Today" : n === 1 ? "Tomorrow" : `in ${n} days`;
		}
		let j = d([]), M = d(!0), N = d(null), P = d(null);
		async function F() {
			M.value = !0, N.value = null;
			try {
				j.value = await k.list();
			} catch (e) {
				N.value = v(e, T, O?.locale), A.error(N.value);
			} finally {
				M.value = !1;
			}
		}
		let I = d(!1), L = d(""), R = d(!1);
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
				A.error(v(e, "Couldn’t create backup.", O?.locale));
			} finally {
				R.value = !1;
			}
		}
		let H = d(null), U = d(!1);
		function W() {
			H.value = null, U.value = !1;
		}
		async function er() {
			let e = H.value;
			if (e) {
				U.value = !0;
				try {
					let t = await k.restore(e.id);
					A.success(t.message || "Restore completed."), W();
				} catch (e) {
					A.error(v(e, "Restore failed.", O?.locale)), W();
				}
			}
		}
		let G = d(null), K = d(!1);
		function q() {
			G.value = null, K.value = !1;
		}
		async function tr() {
			let e = G.value;
			if (e) {
				K.value = !0;
				try {
					await k.delete(e.id), A.success("Backup deleted."), q(), await F();
				} catch (e) {
					A.error(v(e, "Couldn’t delete backup.", O?.locale)), q();
				}
			}
		}
		async function nr(e) {
			P.value = e.id;
			try {
				let t = await k.uploadToS3(e.id);
				A.success(t.message || "Uploaded to S3."), await F();
			} catch (e) {
				A.error(v(e, "S3 upload failed.", O?.locale));
			} finally {
				P.value = null;
			}
		}
		let J = d(null), Y = d(!0), X = d(null), Z = d(""), Q = d(""), $ = d(!1);
		async function rr() {
			Y.value = !0, X.value = null;
			try {
				let e = await k.getSchedule();
				J.value = e, Z.value = String(e.auto_backup_interval_days), Q.value = String(e.retention_count);
			} catch (e) {
				X.value = v(e, E, O?.locale), A.error(X.value);
			} finally {
				Y.value = !1;
			}
		}
		async function ir() {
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
					A.error(v(e, "Couldn’t save schedule.", O?.locale));
				} finally {
					$.value = !1;
				}
			}
		}
		return ee(() => {
			F(), rr();
		}), (t, c) => (u(), i("div", se, [
			a("section", ce, [
				a("header", le, [c[5] ||= a("h1", {
					id: "backups-heading",
					class: "admin-backup__title"
				}, "Backups", -1), s(b, {
					variant: "solid",
					size: "sm",
					"left-icon": "plus",
					onClick: z
				}, {
					default: h(() => [...c[4] ||= [o("Create backup", -1)]]),
					_: 1
				})]),
				s(oe, {
					links: p(y).backup.links,
					details: p(y).backup.details
				}, {
					default: h(() => [...c[6] ||= [
						o(" Save and restore snapshots of your server’s database and settings. ", -1),
						a("strong", null, "Create backup", -1),
						o(" makes a new snapshot (with an optional label); ", -1),
						a("strong", null, "Restore", -1),
						o(" rolls the server back to a chosen one, and ", -1),
						a("strong", null, "Delete", -1),
						o(" removes it. ", -1),
						a("strong", null, "Upload to S3", -1),
						o(" copies a local backup to cloud storage. Under ", -1),
						a("strong", null, "Scheduled backups", -1),
						o(", set the ", -1),
						a("strong", null, "interval", -1),
						o(" (days between automatic backups) and ", -1),
						a("strong", null, "retention count", -1),
						o(" (how many to keep), then ", -1),
						a("strong", null, "Save schedule", -1),
						o(". ", -1)
					]]),
					_: 1
				}, 8, ["links", "details"]),
				M.value ? (u(), i("div", ue, [s(S, {
					variant: "text",
					lines: 5
				})])) : N.value ? (u(), n(C, {
					key: 1,
					icon: "alert",
					title: T,
					description: N.value && N.value !== T ? N.value : void 0,
					role: "alert"
				}, {
					actions: h(() => [s(b, {
						variant: "solid",
						size: "sm",
						"left-icon": "rewind",
						onClick: F
					}, {
						default: h(() => [...c[7] ||= [o("Retry", -1)]]),
						_: 1
					})]),
					_: 1
				}, 8, ["description"])) : j.value.length === 0 ? (u(), n(C, {
					key: 2,
					icon: "film",
					title: "No backups yet",
					description: "Create one to get started."
				}, {
					actions: h(() => [s(b, {
						variant: "solid",
						size: "sm",
						"left-icon": "plus",
						onClick: z
					}, {
						default: h(() => [...c[8] ||= [o("Create backup", -1)]]),
						_: 1
					})]),
					_: 1
				})) : (u(), i("div", de, [a("table", et, [c[12] ||= a("thead", null, [a("tr", null, [
					a("th", { scope: "col" }, "Label"),
					a("th", { scope: "col" }, "Size"),
					a("th", { scope: "col" }, "Created"),
					a("th", { scope: "col" }, "Storage"),
					a("th", {
						scope: "col",
						class: "admin-backup__actions-col"
					}, "Actions")
				])], -1), a("tbody", null, [(u(!0), i(e, null, te(j.value, (e) => (u(), i("tr", { key: e.id }, [
					a("td", null, [e.label ? (u(), i("span", tt, f(e.label), 1)) : (u(), i("span", nt, "Unnamed"))]),
					a("td", rt, f(ln(e.size_bytes)), 1),
					a("td", it, [a("span", { title: e.created_at }, f(un(e.created_at)), 9, at)]),
					a("td", null, [s(ae, { tone: e.is_s3 ? "success" : "neutral" }, {
						default: h(() => [o(f(e.is_s3 ? "S3" : "Local"), 1)]),
						_: 2
					}, 1032, ["tone"])]),
					a("td", null, [a("div", ot, [
						s(b, {
							variant: "ghost",
							size: "sm",
							"aria-label": `Restore ${e.label || e.id}`,
							onClick: (t) => H.value = e
						}, {
							default: h(() => [...c[9] ||= [o(" Restore ", -1)]]),
							_: 1
						}, 8, ["aria-label", "onClick"]),
						e.is_s3 ? r("", !0) : (u(), n(b, {
							key: 0,
							variant: "ghost",
							size: "sm",
							loading: P.value === e.id,
							"aria-label": `Upload ${e.label || e.id} to S3`,
							onClick: (t) => nr(e)
						}, {
							default: h(() => [...c[10] ||= [o(" Upload to S3 ", -1)]]),
							_: 1
						}, 8, [
							"loading",
							"aria-label",
							"onClick"
						])),
						s(b, {
							variant: "ghost",
							size: "sm",
							"aria-label": `Delete ${e.label || e.id}`,
							onClick: (t) => G.value = e
						}, {
							default: h(() => [...c[11] ||= [o(" Delete ", -1)]]),
							_: 1
						}, 8, ["aria-label", "onClick"])
					])])
				]))), 128))])])]))
			]),
			a("section", st, [c[18] ||= a("header", { class: "admin-backup__head" }, [a("h2", {
				id: "schedule-heading",
				class: "admin-backup__subtitle"
			}, "Scheduled backups")], -1), Y.value ? (u(), i("div", ct, [s(S, {
				variant: "text",
				lines: 3
			})])) : X.value ? (u(), n(C, {
				key: 1,
				icon: "alert",
				title: E,
				description: X.value && X.value !== E ? X.value : void 0,
				role: "alert"
			}, {
				actions: h(() => [s(b, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: rr
				}, {
					default: h(() => [...c[13] ||= [o("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : J.value ? (u(), i("div", lt, [a("p", ut, [c[14] ||= a("span", { class: "admin-backup__next-label" }, "Next scheduled backup:", -1), J.value.next_scheduled_backup === null ? (u(), i("span", tn, "Not scheduled")) : (u(), i(e, { key: 0 }, [a("span", { title: J.value.next_scheduled_backup_iso ?? "" }, f(dn(J.value.next_scheduled_backup)), 9, dt), J.value.next_scheduled_backup_iso ? (u(), i("span", en, " (" + f(J.value.next_scheduled_backup_iso) + ") ", 1)) : r("", !0)], 64))]), a("form", {
				class: "admin-backup__form",
				onSubmit: _(ir, ["prevent"])
			}, [a("div", nn, [a("label", rn, [c[15] ||= a("span", { class: "admin-backup__label" }, "Backup interval (days)", -1), g(a("input", {
				"onUpdate:modelValue": c[0] ||= (e) => Z.value = e,
				type: "number",
				min: "0",
				class: "admin-backup__input",
				required: ""
			}, null, 512), [[m, Z.value]])]), a("label", an, [c[16] ||= a("span", { class: "admin-backup__label" }, "Retention count", -1), g(a("input", {
				"onUpdate:modelValue": c[1] ||= (e) => Q.value = e,
				type: "number",
				min: "1",
				class: "admin-backup__input",
				required: ""
			}, null, 512), [[m, Q.value]])])]), a("div", on, [s(b, {
				variant: "solid",
				size: "sm",
				loading: $.value,
				onClick: ir
			}, {
				default: h(() => [...c[17] ||= [o(" Save schedule ", -1)]]),
				_: 1
			}, 8, ["loading"])])], 32)])) : r("", !0)]),
			s(x, {
				modelValue: I.value,
				"onUpdate:modelValue": c[3] ||= (e) => I.value = e,
				title: "Create backup",
				onClose: B
			}, {
				footer: h(() => [s(b, {
					variant: "ghost",
					size: "sm",
					onClick: B
				}, {
					default: h(() => [...c[20] ||= [o("Cancel", -1)]]),
					_: 1
				}), s(b, {
					variant: "solid",
					size: "sm",
					loading: R.value,
					onClick: V
				}, {
					default: h(() => [...c[21] ||= [o("Create", -1)]]),
					_: 1
				}, 8, ["loading"])]),
				default: h(() => [a("form", {
					class: "admin-backup__form",
					onSubmit: _(V, ["prevent"])
				}, [a("label", sn, [c[19] ||= a("span", { class: "admin-backup__label" }, "Label (optional)", -1), g(a("input", {
					"onUpdate:modelValue": c[2] ||= (e) => L.value = e,
					type: "text",
					class: "admin-backup__input",
					autocomplete: "off",
					placeholder: "e.g. Weekly backup"
				}, null, 512), [[m, L.value]])])], 32)]),
				_: 1
			}, 8, ["modelValue"]),
			s(x, {
				"model-value": H.value !== null,
				title: "Restore backup",
				size: "sm",
				"onUpdate:modelValue": W
			}, {
				footer: h(() => [s(b, {
					variant: "ghost",
					size: "sm",
					onClick: W
				}, {
					default: h(() => [...c[22] ||= [o("Cancel", -1)]]),
					_: 1
				}), s(b, {
					variant: "danger",
					size: "sm",
					loading: U.value,
					onClick: er
				}, {
					default: h(() => [...c[23] ||= [o(" Restore ", -1)]]),
					_: 1
				}, 8, ["loading"])]),
				default: h(() => [c[24] ||= a("p", null, [o("This will overwrite your current data. "), a("strong", null, "Continue?")], -1)]),
				_: 1
			}, 8, ["model-value"]),
			s(x, {
				"model-value": G.value !== null,
				title: "Delete backup",
				size: "sm",
				"onUpdate:modelValue": q
			}, {
				footer: h(() => [s(b, {
					variant: "ghost",
					size: "sm",
					onClick: q
				}, {
					default: h(() => [...c[27] ||= [o("Cancel", -1)]]),
					_: 1
				}), s(b, {
					variant: "danger",
					size: "sm",
					loading: K.value,
					onClick: tr
				}, {
					default: h(() => [...c[28] ||= [o(" Delete ", -1)]]),
					_: 1
				}, 8, ["loading"])]),
				default: h(() => [a("p", null, [
					c[25] ||= o(" Are you sure you want to delete backup ", -1),
					a("strong", null, f(G.value?.label || G.value?.id), 1),
					c[26] ||= o("? This cannot be undone. ", -1)
				])]),
				_: 1
			}, 8, ["model-value"])
		]));
	}
}), [["__scopeId", "data-v-ebab4b21"]]);
export { D as default };

//# sourceMappingURL=BackupPage-BZ2JbI-H.js.map