import { Fragment as e, computed as t, createBlock as n, createCommentVNode as r, createElementBlock as i, createElementVNode as a, createTextVNode as o, createVNode as s, defineComponent as c, inject as l, onMounted as ee, openBlock as u, ref as d, renderList as te, toDisplayString as f, unref as p, vModelText as m, withCtx as h, withDirectives as g, withModifiers as _ } from "vue";
import { t as ne } from "./client-C42mtboM.js";
import { t as re } from "./backup-CkgdJP9Y.js";
import { t as ie } from "./useToastStore-C-q9iRWV.js";
import { n as ae } from "./useNow-rr-491h2.js";
import { r as v } from "./wireErrors-Cr0wKtAT.js";
import { t as oe } from "./Badge-CU4oiu5A.js";
import { t as se } from "./PageHint-BNJy7G0I.js";
import { t as y } from "./helpLinks-CN9XVFOD.js";
import { t as b } from "./Button-CvISsL1K.js";
import { t as x } from "./Modal-DhIDMG22.js";
import { t as S } from "./Skeleton-BYvmo4Wh.js";
import { t as C } from "./EmptyState-C0b6xKuh.js";
import { t as w } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
// src/pages/admin/BackupPage.vue?vue&type=script&setup=true&lang.ts
var ce = { class: "admin-backup" }, le = {
	class: "admin-backup__section",
	"aria-labelledby": "backups-heading"
}, ue = { class: "admin-backup__head" }, de = {
	key: 0,
	class: "admin-backup__skel"
}, et = {
	key: 3,
	class: "admin__table-wrap"
}, tt = {
	class: "admin-backup__table",
	"aria-label": "Backups"
}, nt = { key: 0 }, rt = {
	key: 1,
	class: "admin-backup__muted"
}, it = { class: "admin-backup__num" }, at = { class: "admin-backup__date" }, ot = ["title"], st = { class: "admin-backup__actions" }, ct = {
	class: "admin-backup__section",
	"aria-labelledby": "schedule-heading"
}, lt = {
	key: 0,
	class: "admin-backup__skel"
}, ut = {
	key: 2,
	class: "admin-backup__card"
}, dt = { class: "admin-backup__next" }, en = ["title"], tn = {
	key: 0,
	class: "admin-backup__muted"
}, nn = {
	key: 1,
	class: "admin-backup__muted"
}, rn = { class: "admin-backup__form-row" }, an = { class: "admin-backup__field" }, on = { class: "admin-backup__field" }, sn = { class: "admin-backup__form-actions" }, cn = { class: "admin-backup__field" }, T = "Couldn’t load backups", E = "Couldn’t load schedule", D = /*#__PURE__*/ w(/* @__PURE__ */ c({
	__name: "BackupPage",
	props: { client: {} },
	setup(c) {
		let w = c, D = l("apiBase", ""), O = l("phlixConfig", null), ln = t(() => typeof D == "string" ? D : D?.value ?? ""), k = new re(w.client ?? new ne({ baseUrl: ln.value })), A = ie(), j = ae();
		function un(e) {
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
		function dn(e) {
			let t = new Date(e), n = j.value - t.getTime(), r = Math.floor(n / 1e3);
			if (r < 60) return "just now";
			let i = Math.floor(r / 60);
			if (i < 60) return `${i}m ago`;
			let a = Math.floor(i / 60);
			return a < 24 ? `${a}h ago` : `${Math.floor(a / 24)}d ago`;
		}
		function er(e) {
			if (e === null) return "Not scheduled";
			let t = e - Math.floor(j.value / 1e3);
			if (t < 0) return "Overdue";
			let n = Math.floor(t / 86400);
			return n === 0 ? "Today" : n === 1 ? "Tomorrow" : `in ${n} days`;
		}
		let M = d([]), N = d(!0), P = d(null), F = d(null);
		async function I() {
			N.value = !0, P.value = null;
			try {
				M.value = await k.list();
			} catch (e) {
				P.value = v(e, T, O?.locale), A.error(P.value);
			} finally {
				N.value = !1;
			}
		}
		let L = d(!1), R = d(""), z = d(!1);
		function tr() {
			R.value = "", L.value = !0;
		}
		function B() {
			L.value = !1, R.value = "";
		}
		async function nr() {
			z.value = !0;
			try {
				let e = R.value.trim(), t = await k.create(e ? { label: e } : {});
				A.success(t.message || "Backup created."), B(), await I();
			} catch (e) {
				A.error(v(e, "Couldn’t create backup.", O?.locale));
			} finally {
				z.value = !1;
			}
		}
		let V = d(null), H = d(!1);
		function U() {
			V.value = null, H.value = !1;
		}
		async function rr() {
			let e = V.value;
			if (e) {
				H.value = !0;
				try {
					let t = await k.restore(e.id);
					A.success(t.message || "Restore completed."), U();
				} catch (e) {
					A.error(v(e, "Restore failed.", O?.locale)), U();
				}
			}
		}
		let W = d(null), G = d(!1);
		function K() {
			W.value = null, G.value = !1;
		}
		async function ir() {
			let e = W.value;
			if (e) {
				G.value = !0;
				try {
					await k.delete(e.id), A.success("Backup deleted."), K(), await I();
				} catch (e) {
					A.error(v(e, "Couldn’t delete backup.", O?.locale)), K();
				}
			}
		}
		async function ar(e) {
			F.value = e.id;
			try {
				let t = await k.uploadToS3(e.id);
				A.success(t.message || "Uploaded to S3."), await I();
			} catch (e) {
				A.error(v(e, "S3 upload failed.", O?.locale));
			} finally {
				F.value = null;
			}
		}
		let q = d(null), J = d(!0), Y = d(null), X = d(""), Z = d(""), Q = d(!1);
		async function or() {
			J.value = !0, Y.value = null;
			try {
				let e = await k.getSchedule();
				q.value = e, X.value = String(e.auto_backup_interval_days), Z.value = String(e.retention_count);
			} catch (e) {
				Y.value = v(e, E, O?.locale), A.error(Y.value);
			} finally {
				J.value = !1;
			}
		}
		async function $() {
			let e = parseInt(X.value, 10), t = parseInt(Z.value, 10);
			if (isNaN(e) || e < 0) A.error("Backup interval must be a non-negative number.");
			else if (isNaN(t) || t < 1) A.error("Retention count must be at least 1.");
			else {
				Q.value = !0;
				try {
					let n = await k.updateSchedule({
						auto_backup_interval_days: e,
						retention_count: t
					});
					A.success("Schedule saved."), q.value &&= {
						...q.value,
						auto_backup_interval_days: n.auto_backup_interval_days,
						retention_count: n.retention_count
					};
				} catch (e) {
					A.error(v(e, "Couldn’t save schedule.", O?.locale));
				} finally {
					Q.value = !1;
				}
			}
		}
		return ee(() => {
			I(), or();
		}), (t, c) => (u(), i("div", ce, [
			a("section", le, [
				a("header", ue, [c[5] ||= a("h1", {
					id: "backups-heading",
					class: "admin-backup__title"
				}, "Backup", -1), s(b, {
					variant: "solid",
					size: "sm",
					"left-icon": "plus",
					onClick: tr
				}, {
					default: h(() => [...c[4] ||= [o("Create backup", -1)]]),
					_: 1
				})]),
				s(se, {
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
				N.value ? (u(), i("div", de, [s(S, {
					variant: "text",
					lines: 5
				})])) : P.value ? (u(), n(C, {
					key: 1,
					icon: "alert",
					title: T,
					description: P.value && P.value !== T ? P.value : void 0,
					role: "alert"
				}, {
					actions: h(() => [s(b, {
						variant: "solid",
						size: "sm",
						"left-icon": "rewind",
						onClick: I
					}, {
						default: h(() => [...c[7] ||= [o("Retry", -1)]]),
						_: 1
					})]),
					_: 1
				}, 8, ["description"])) : M.value.length === 0 ? (u(), n(C, {
					key: 2,
					icon: "film",
					title: "No backups yet",
					description: "Create one to get started."
				}, {
					actions: h(() => [s(b, {
						variant: "solid",
						size: "sm",
						"left-icon": "plus",
						onClick: tr
					}, {
						default: h(() => [...c[8] ||= [o("Create backup", -1)]]),
						_: 1
					})]),
					_: 1
				})) : (u(), i("div", et, [a("table", tt, [c[12] ||= a("thead", null, [a("tr", null, [
					a("th", { scope: "col" }, "Label"),
					a("th", { scope: "col" }, "Size"),
					a("th", { scope: "col" }, "Created"),
					a("th", { scope: "col" }, "Storage"),
					a("th", {
						scope: "col",
						class: "admin-backup__actions-col"
					}, "Actions")
				])], -1), a("tbody", null, [(u(!0), i(e, null, te(M.value, (e) => (u(), i("tr", { key: e.id }, [
					a("td", null, [e.label ? (u(), i("span", nt, f(e.label), 1)) : (u(), i("span", rt, "Unnamed"))]),
					a("td", it, f(un(e.size_bytes)), 1),
					a("td", at, [a("span", { title: e.created_at }, f(dn(e.created_at)), 9, ot)]),
					a("td", null, [s(oe, { tone: e.is_s3 ? "success" : "neutral" }, {
						default: h(() => [o(f(e.is_s3 ? "S3" : "Local"), 1)]),
						_: 2
					}, 1032, ["tone"])]),
					a("td", null, [a("div", st, [
						s(b, {
							variant: "ghost",
							size: "sm",
							"aria-label": `Restore ${e.label || e.id}`,
							onClick: (t) => V.value = e
						}, {
							default: h(() => [...c[9] ||= [o(" Restore ", -1)]]),
							_: 1
						}, 8, ["aria-label", "onClick"]),
						e.is_s3 ? r("", !0) : (u(), n(b, {
							key: 0,
							variant: "ghost",
							size: "sm",
							loading: F.value === e.id,
							"aria-label": `Upload ${e.label || e.id} to S3`,
							onClick: (t) => ar(e)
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
							onClick: (t) => W.value = e
						}, {
							default: h(() => [...c[11] ||= [o(" Delete ", -1)]]),
							_: 1
						}, 8, ["aria-label", "onClick"])
					])])
				]))), 128))])])]))
			]),
			a("section", ct, [c[18] ||= a("header", { class: "admin-backup__head" }, [a("h2", {
				id: "schedule-heading",
				class: "admin-backup__subtitle"
			}, "Scheduled backups")], -1), J.value ? (u(), i("div", lt, [s(S, {
				variant: "text",
				lines: 3
			})])) : Y.value ? (u(), n(C, {
				key: 1,
				icon: "alert",
				title: E,
				description: Y.value && Y.value !== E ? Y.value : void 0,
				role: "alert"
			}, {
				actions: h(() => [s(b, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: or
				}, {
					default: h(() => [...c[13] ||= [o("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : q.value ? (u(), i("div", ut, [a("p", dt, [c[14] ||= a("span", { class: "admin-backup__next-label" }, "Next scheduled backup:", -1), q.value.next_scheduled_backup === null ? (u(), i("span", nn, "Not scheduled")) : (u(), i(e, { key: 0 }, [a("span", { title: q.value.next_scheduled_backup_iso ?? "" }, f(er(q.value.next_scheduled_backup)), 9, en), q.value.next_scheduled_backup_iso ? (u(), i("span", tn, " (" + f(q.value.next_scheduled_backup_iso) + ") ", 1)) : r("", !0)], 64))]), a("form", {
				class: "admin-backup__form",
				onSubmit: _($, ["prevent"])
			}, [a("div", rn, [a("label", an, [c[15] ||= a("span", { class: "admin-backup__label" }, "Backup interval (days)", -1), g(a("input", {
				"onUpdate:modelValue": c[0] ||= (e) => X.value = e,
				type: "number",
				min: "0",
				class: "admin-backup__input",
				required: ""
			}, null, 512), [[m, X.value]])]), a("label", on, [c[16] ||= a("span", { class: "admin-backup__label" }, "Retention count", -1), g(a("input", {
				"onUpdate:modelValue": c[1] ||= (e) => Z.value = e,
				type: "number",
				min: "1",
				class: "admin-backup__input",
				required: ""
			}, null, 512), [[m, Z.value]])])]), a("div", sn, [s(b, {
				variant: "solid",
				size: "sm",
				loading: Q.value,
				onClick: $
			}, {
				default: h(() => [...c[17] ||= [o(" Save schedule ", -1)]]),
				_: 1
			}, 8, ["loading"])])], 32)])) : r("", !0)]),
			s(x, {
				modelValue: L.value,
				"onUpdate:modelValue": c[3] ||= (e) => L.value = e,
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
					loading: z.value,
					onClick: nr
				}, {
					default: h(() => [...c[21] ||= [o("Create", -1)]]),
					_: 1
				}, 8, ["loading"])]),
				default: h(() => [a("form", {
					class: "admin-backup__form",
					onSubmit: _(nr, ["prevent"])
				}, [a("label", cn, [c[19] ||= a("span", { class: "admin-backup__label" }, "Label (optional)", -1), g(a("input", {
					"onUpdate:modelValue": c[2] ||= (e) => R.value = e,
					type: "text",
					class: "admin-backup__input",
					autocomplete: "off",
					placeholder: "e.g. Weekly backup"
				}, null, 512), [[m, R.value]])])], 32)]),
				_: 1
			}, 8, ["modelValue"]),
			s(x, {
				"model-value": V.value !== null,
				title: "Restore backup",
				size: "sm",
				"onUpdate:modelValue": U
			}, {
				footer: h(() => [s(b, {
					variant: "ghost",
					size: "sm",
					onClick: U
				}, {
					default: h(() => [...c[22] ||= [o("Cancel", -1)]]),
					_: 1
				}), s(b, {
					variant: "danger",
					size: "sm",
					loading: H.value,
					onClick: rr
				}, {
					default: h(() => [...c[23] ||= [o(" Restore ", -1)]]),
					_: 1
				}, 8, ["loading"])]),
				default: h(() => [c[24] ||= a("p", null, [o("This will overwrite your current data. "), a("strong", null, "Continue?")], -1)]),
				_: 1
			}, 8, ["model-value"]),
			s(x, {
				"model-value": W.value !== null,
				title: "Delete backup",
				size: "sm",
				"onUpdate:modelValue": K
			}, {
				footer: h(() => [s(b, {
					variant: "ghost",
					size: "sm",
					onClick: K
				}, {
					default: h(() => [...c[27] ||= [o("Cancel", -1)]]),
					_: 1
				}), s(b, {
					variant: "danger",
					size: "sm",
					loading: G.value,
					onClick: ir
				}, {
					default: h(() => [...c[28] ||= [o(" Delete ", -1)]]),
					_: 1
				}, 8, ["loading"])]),
				default: h(() => [a("p", null, [
					c[25] ||= o(" Are you sure you want to delete backup ", -1),
					a("strong", null, f(W.value?.label || W.value?.id), 1),
					c[26] ||= o("? This cannot be undone. ", -1)
				])]),
				_: 1
			}, 8, ["model-value"])
		]));
	}
}), [["__scopeId", "data-v-a96d79c7"]]);
export { D as default };

//# sourceMappingURL=BackupPage-jkxOpWZV.js.map