import { Fragment as e, computed as t, createBlock as n, createCommentVNode as r, createElementBlock as i, createElementVNode as a, createStaticVNode as ee, createTextVNode as o, createVNode as s, defineComponent as c, inject as te, normalizeClass as ne, normalizeStyle as re, onBeforeUnmount as ie, onMounted as ae, openBlock as l, ref as u, renderList as oe, toDisplayString as d, unref as se, vModelText as ce, watch as le, withCtx as f, withDirectives as ue, withModifiers as de } from "vue";
import { t as et } from "./client-atArSQuh.js";
import { n as p, t as tt } from "./libraries-DDHvzHo5.js";
import { c as nt } from "./messages-VHSQCpzA.js";
import { n as rt, t as it } from "./metadata-sources-DvJEP4EO.js";
import { t as at } from "./useToastStore-C-q9iRWV.js";
import { r as m } from "./wireErrors-C8rdHvcP.js";
import { t as ot } from "./useSequencedFetch-CL2OpUsD.js";
import { t as st } from "./Badge-CU4oiu5A.js";
import { t as h } from "./Button-CvISsL1K.js";
import { t as ct } from "./Menu-TNyjLNiE.js";
import { t as lt } from "./Modal-A9ByWEK8.js";
import { t as ut } from "./Select-Bfmbiw96.js";
import { t as dt } from "./Switch-CsEvKDsA.js";
import { t as en } from "./Skeleton-BYvmo4Wh.js";
import { t as tn } from "./EmptyState-C6OX1yXY.js";
import { t as nn } from "./PageHint-CmS4_z9e.js";
import { t as rn } from "./helpLinks-CN9XVFOD.js";
import { t as an } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
// src/pages/admin/LibrariesPage.vue?vue&type=script&setup=true&lang.ts
var on = {
	class: "admin-libraries",
	"aria-labelledby": "libraries-heading"
}, sn = { class: "admin-libraries__head" }, cn = {
	key: 0,
	class: "admin-libraries__skel"
}, ln = {
	key: 3,
	class: "admin-libraries__table",
	"aria-label": "Libraries"
}, un = ["data-stale", "data-testid"], dn = {
	key: 0,
	class: "admin-libraries__error"
}, er = ["data-testid"], tr = ["aria-valuenow", "aria-label"], nr = { class: "admin-libraries__progress-meta" }, rr = {
	key: 0,
	class: "admin-libraries__progress-file"
}, ir = ["data-testid"], ar = { class: "admin-libraries__actions" }, or = { class: "admin-libraries__field" }, sr = { class: "admin-libraries__field" }, cr = ["value"], lr = {
	key: 2,
	class: "admin-libraries__hint-text"
}, ur = { class: "admin-libraries__field" }, dr = {
	key: 0,
	class: "admin-libraries__field"
}, ei = {
	key: 1,
	class: "admin-libraries__field"
}, ti = { class: "admin-libraries__field" }, ni = {
	key: 2,
	class: "admin-libraries__field"
}, ri = {
	class: "admin-libraries__imagetypes",
	role: "group",
	"aria-label": "Artwork types"
}, ii = { class: "admin-libraries__checkbox" }, ai = [
	"checked",
	"aria-label",
	"onChange"
], oi = { class: "admin-libraries__checkbox-text" }, si = { class: "admin-libraries__checkbox-label" }, ci = {
	key: 0,
	class: "admin-libraries__checkbox-providers"
}, li = {
	key: 0,
	class: "admin-libraries__skel"
}, ui = {
	key: 2,
	class: "admin-libraries__table",
	"aria-label": "Scan history"
}, di = ["data-testid"], ea = ["data-testid"], ta = { class: "admin-libraries__date" }, na = { class: "admin-libraries__date" }, ra = 2e3, ia = "Couldn’t load libraries", aa = 3, oa = 1e4, sa = 5e3, ca = /*#__PURE__*/ an(/* @__PURE__ */ c({
	__name: "LibrariesPage",
	props: {
		client: {},
		pollIntervalMs: {}
	},
	setup(c) {
		let an = /* @__PURE__ */ new Set([
			"movie",
			"series",
			"video",
			"photo",
			"book",
			"audiobook"
		]), ca = c, la = te("apiBase", ""), g = te("phlixConfig", null), ua = t(() => typeof la == "string" ? la : la?.value ?? ""), da = ca.client ?? new et({ baseUrl: ua.value }), _ = new tt(da), eo = new it(da), v = at(), to = t(() => ca.pollIntervalMs ?? ra), no = t(() => p.map((e) => ({
			value: e,
			label: e
		})));
		function ro(e) {
			return e === "completed" || e === "failed";
		}
		function io(e, t) {
			if (e === t) return !0;
			if (e == null || t == null) return !1;
			let n = e, r = t, i = Object.keys(n), a = Object.keys(r);
			return i.length === a.length && i.every((e) => Object.hasOwn(r, e) && n[e] === r[e]);
		}
		function ao(e) {
			if (!e) return "Idle";
			switch (e.status) {
				case "queued": return "Queued";
				case "running": return "Running";
				case "completed": return "Completed";
				case "failed": return "Failed";
				default: return e.status;
			}
		}
		function oo(e) {
			if (!e) return "neutral";
			switch (e.status) {
				case "queued":
				case "running": return "info";
				case "completed": return "success";
				case "failed": return "error";
				default: return "neutral";
			}
		}
		let so = {
			scan: "Scan",
			rescan: "Rescan",
			metadata: "Metadata match",
			metadata_refresh: "Metadata refresh",
			prune: "Prune missing files",
			clear_metadata: "Clear metadata",
			clear_artwork: "Clear artwork",
			delete_all: "Delete all items",
			media_assets: "Media assets"
		};
		function co(e) {
			let t = String(e), n = p.find((e) => e === t);
			n && (I.value = n);
		}
		function y(e) {
			let t = e?.items_failed ?? 0;
			return !Number.isFinite(t) || t <= 0 ? "" : `${nt(t, "file", "files")} could not be indexed`;
		}
		function lo(e) {
			return !!e && e.status === "running" && (e.items_found ?? 0) > 0;
		}
		function uo(e) {
			if (!lo(e) || !e) return 0;
			let t = e.items_updated / e.items_found * 100;
			return Math.max(0, Math.min(100, Math.round(t)));
		}
		function es(e) {
			let t = e?.current_path;
			if (!t) return "";
			let n = t.split("/");
			return n[n.length - 1] || t;
		}
		let ts = u([]), ns = u(!0), b = u(null), x = u({}), S = {}, C = null, rs = 0, w = /* @__PURE__ */ new Set(), T = {}, E = {}, D = /* @__PURE__ */ new Set(), O = u({}), k = !1;
		function is(e, t) {
			!!O.value[e] !== t && (O.value = {
				...O.value,
				[e]: t
			});
		}
		function A(e) {
			let t = E[e];
			t !== void 0 && (clearTimeout(t), delete E[e]);
		}
		function as(e) {
			delete S[e], Object.keys(S).length === 0 && j();
		}
		function os() {
			k || C === null && Object.keys(S).length !== 0 && (C = setInterval(() => {
				let e = Object.keys(S);
				if (e.length === 0) {
					j();
					return;
				}
				let t = e[rs % e.length];
				rs = (rs + 1) % e.length, us(t);
			}, to.value));
		}
		function j() {
			C !== null && (clearInterval(C), C = null);
		}
		function ss(e) {
			as(e), A(e), w.delete(e), D.delete(e);
		}
		function cs(e) {
			k || E[e] === void 0 && (E[e] = setTimeout(() => {
				delete E[e], us(e);
			}, oa));
		}
		function ls(e) {
			let t = (T[e] ?? 0) + 1;
			T[e] = t, is(e, !0), as(e), t >= aa ? ss(e) : cs(e);
		}
		async function us(e) {
			if (!k) try {
				let t = await _.scanStatus(e);
				if (k) return;
				io(x.value[e], t) || (x.value = {
					...x.value,
					[e]: t
				}), T[e] = 0, is(e, !1), A(e), t === null || ro(t.status) ? ss(e) : M(e);
			} catch {
				if (k) return;
				ls(e);
			}
		}
		function M(e) {
			k || S[e] === void 0 && (S[e] = !0, os());
		}
		le(to, () => {
			C !== null && (j(), os());
		});
		function ds() {
			for (let e of Object.keys(S)) as(e), w.add(e);
			for (let e of Object.keys(E)) A(e), D.add(e);
		}
		function ec() {
			if (!k) {
				for (let e of w) M(e);
				w.clear();
				for (let e of D) cs(e);
				D.clear();
			}
		}
		function tc() {
			k || (document.hidden ? ds() : ec());
		}
		async function nc() {
			if (!k) {
				ns.value = !0, b.value = null;
				try {
					let e = await _.list();
					if (k) return;
					ts.value = e, tl(e), await Promise.all(e.map(async (e) => {
						try {
							let t = await _.scanStatus(e.id);
							if (k) return;
							io(x.value[e.id], t) || (x.value = {
								...x.value,
								[e.id]: t
							}), t !== null && !ro(t.status) && M(e.id);
						} catch {}
					}));
				} catch (e) {
					if (k) return;
					b.value = m(e, ia, g?.locale), v.error(b.value);
				} finally {
					k || (ns.value = !1);
				}
			}
		}
		let N = u(!1), P = u(null), F = u(""), I = u(p[0]), L = u(""), R = u(!1), z = u(!0), rc = u(!1), ic = u(!1), ac = t(() => P.value ? "Edit library" : "Add library"), oc = t(() => P.value ? String(P.value.type) : I.value), B = u([]), V = u([]), H = u(!1), sc = u({}), cc = t(() => P.value ? String(P.value.type) : I.value);
		function lc(e, t, n) {
			let r = { ...e };
			return n.length ? r[t] = n : delete r[t], Object.keys(r).length ? r : null;
		}
		let uc = u(!1), dc = !1, U = null, W = u([]), G = u({}), el = u(!1);
		function tl(e) {
			let t = e.find((e) => Array.isArray(e.image_types?.available) && e.image_types.available.length > 0);
			t?.image_types?.available && (W.value = t.image_types.available);
		}
		function nl(e) {
			let t = e?.image_types?.available ?? W.value;
			t.length && (W.value = t);
			let n = e?.image_types?.enabled ?? W.value.filter((e) => e.default).map((e) => e.type), r = {};
			for (let e of W.value) r[e.type] = n.includes(e.type);
			G.value = r, el.value = !1;
		}
		let rl = [
			"imdb",
			"tmdb",
			"tvdb"
		], il = t(() => I.value === "music" ? B.value.filter((e) => !rl.includes(e)) : B.value), al = t(() => V.value.filter((e) => il.value.includes(e)));
		async function ol() {
			if (!(uc.value || dc)) {
				dc = !0;
				try {
					let e = await eo.listSources();
					if (k) return;
					B.value = e, uc.value = !0;
				} catch {
					if (k) return;
					B.value = [], U === null && (U = setTimeout(() => {
						U = null, ol();
					}, sa));
				} finally {
					dc = !1;
				}
			}
		}
		function sl(e) {
			let t = e?.options?.metadata_priority, n = t && typeof t == "object" && !Array.isArray(t) ? t : {};
			sc.value = { ...n };
			let r = e ? String(e.type) : I.value, i = Array.isArray(n[r]) ? n[r].filter((e) => typeof e == "string") : [];
			V.value = i.length ? i : B.value.slice(), H.value = !1;
		}
		function cl(e) {
			V.value = e, H.value = !0;
		}
		le(B, () => {
			N.value && !H.value && V.value.length === 0 && (V.value = B.value.slice());
		});
		function ll(e) {
			return typeof e == "boolean" ? e : typeof e == "number" ? e === 1 : typeof e == "string" && [
				"1",
				"true",
				"yes",
				"on"
			].includes(e.trim().toLowerCase());
		}
		function ul(e) {
			z.value = !e?.auto_collections || ll(e.auto_collections.enabled), rc.value = !1;
		}
		function dl(e) {
			z.value = e, rc.value = !0;
		}
		function eu() {
			P.value = null, F.value = "", I.value = p[0], L.value = "", R.value = !1, sl(null), nl(null), ul(null), N.value = !0;
		}
		function tu(e) {
			P.value = e, F.value = e.name;
			let t = p.find((t) => t === e.type);
			I.value = t ?? p[0], L.value = e.paths?.join("\n") ?? "", R.value = ll(e.options?.series_per_directory), sl(e), nl(e), ul(e), N.value = !0;
		}
		function nu() {
			N.value = !1, P.value = null;
		}
		async function ru() {
			if (!F.value.trim()) {
				v.error("Name is required.");
				return;
			}
			let e = L.value.split("\n").map((e) => e.trim()).filter((e) => e.length > 0);
			if (e.length === 0) v.error("Select at least one path.");
			else {
				ic.value = !0;
				try {
					let t = P.value, n = I.value === "series", r = an.has(I.value);
					if (t) {
						let i = {
							name: F.value,
							paths: e
						};
						n && (i.series_per_directory = R.value), H.value && (i.metadata_priority = lc(sc.value, cc.value, V.value)), el.value && (i.image_types = { ...G.value }), r && rc.value && (i.autoCollections = z.value), await _.update(t.id, i), v.success("Library updated.");
					} else {
						let t = {
							name: F.value,
							type: I.value,
							paths: e
						};
						n && (t.series_per_directory = R.value), H.value && (t.metadata_priority = V.value.length ? { [I.value]: V.value } : null), el.value && (t.image_types = { ...G.value }), r && rc.value && (t.autoCollections = z.value);
						let i = await _.create(t);
						v.success(i.message || "Library created.");
					}
					nu(), await nc();
				} catch (e) {
					v.error(m(e, "Couldn’t save library.", g?.locale));
				} finally {
					ic.value = !1;
				}
			}
		}
		let K = u(null), iu = u(!1), au = t(() => {
			let e = K.value?.item_count;
			return typeof e == "number" && Number.isInteger(e) && e >= 0 ? e : null;
		});
		async function ou() {
			let e = K.value;
			if (e && !iu.value) {
				iu.value = !0;
				try {
					if (await _.remove(e.id), v.success("Library deleted."), K.value = null, ss(e.id), delete T[e.id], e.id in x.value) {
						let t = { ...x.value };
						delete t[e.id], x.value = t;
					}
					if (e.id in O.value) {
						let t = { ...O.value };
						delete t[e.id], O.value = t;
					}
					await nc();
				} catch (e) {
					v.error(m(e, "Couldn’t delete library.", g?.locale)), K.value = null;
				} finally {
					iu.value = !1;
				}
			}
		}
		function su(e, t) {
			switch (t) {
				case "scan": return _.scan(e.id);
				case "rescan": return _.rescan(e.id);
				case "metadata": return _.matchMetadata(e.id);
				case "refresh-metadata": return _.refreshMetadata(e.id);
				case "prune": return _.prune(e.id);
				case "clear-metadata": return _.clearMetadata(e.id);
				case "clear-artwork": return _.clearArtwork(e.id);
				case "delete-all": return _.deleteAll(e.id);
				case "regenerate-assets": return _.regenerateAssets(e.id);
			}
		}
		function cu(e, t) {
			switch (e) {
				case "metadata":
				case "refresh-metadata":
				case "clear-metadata": return `Metadata job queued (job ${t}).`;
				case "clear-artwork": return `Artwork job queued (job ${t}).`;
				case "prune":
				case "delete-all": return `Cleanup queued (job ${t}).`;
				case "regenerate-assets": return `Media-asset regeneration queued (job ${t}).`;
				default: return `Scan queued (job ${t}).`;
			}
		}
		let q = u(/* @__PURE__ */ new Set());
		function lu(e, t) {
			return `${e.id}:${t}`;
		}
		function J(e, t) {
			return q.value.has(lu(e, t));
		}
		async function Y(e, t) {
			let n = lu(e, t);
			if (!q.value.has(n)) {
				q.value = new Set(q.value).add(n);
				try {
					let n = await su(e, t);
					if (k) return;
					v.success(n.message || cu(t, n.job_id)), A(e.id), T[e.id] = 0, is(e.id, !1);
					let r = x.value[e.id];
					x.value = {
						...x.value,
						[e.id]: r ? {
							...r,
							status: "queued"
						} : null
					}, M(e.id), us(e.id);
				} catch (e) {
					if (k) return;
					v.error(m(e, "Couldn’t queue operation.", g?.locale));
				} finally {
					let e = new Set(q.value);
					e.delete(n), q.value = e;
				}
			}
		}
		let uu = {
			prune: {
				title: "Prune removed files",
				confirmLabel: "Prune removed",
				danger: !1,
				message: "Remove every item in “{name}” whose file no longer exists on disk? Their watch progress and metadata go with them. Items that are merely unreadable right now (unmounted drive, permissions) are removed too — re-add the files and rescan to bring them back."
			},
			"clear-metadata": {
				title: "Clear metadata",
				confirmLabel: "Clear metadata",
				danger: !1,
				message: "Reset every item in “{name}” to filesystem basics? The items and your watch progress / list entries are kept — run Match metadata afterwards to re-fetch details."
			},
			"clear-artwork": {
				title: "Clear cached artwork",
				confirmLabel: "Clear artwork",
				danger: !1,
				message: "Delete the locally cached images for “{name}” to free disk space? Artwork is re-downloaded on the next metadata match."
			},
			"delete-all": {
				title: "Delete all items",
				confirmLabel: "Delete all items",
				danger: !0,
				message: "Permanently remove EVERY item in “{name}”, including all watch progress, list entries and ratings? This cannot be undone."
			}
		}, X = u(null), Z = t(() => X.value ? uu[X.value.op] : null), du = t(() => X.value && Z.value ? Z.value.message.replace("{name}", X.value.lib.name) : "");
		function ed(e, t) {
			X.value = {
				lib: e,
				op: t
			};
		}
		async function td() {
			let e = X.value;
			e && (X.value = null, await Y(e.lib, e.op));
		}
		function nd(e) {
			return [
				{
					label: "Rescan",
					disabled: J(e, "rescan"),
					onClick: () => void Y(e, "rescan")
				},
				{
					label: "Recheck all metadata",
					disabled: J(e, "refresh-metadata"),
					onClick: () => void Y(e, "refresh-metadata")
				},
				{
					label: "Prune removed",
					onClick: () => ed(e, "prune")
				},
				{
					label: "Regenerate media assets",
					disabled: J(e, "regenerate-assets"),
					onClick: () => void Y(e, "regenerate-assets")
				},
				{
					label: "Clear metadata",
					onClick: () => ed(e, "clear-metadata")
				},
				{
					label: "Clear cached artwork",
					onClick: () => ed(e, "clear-artwork")
				},
				{
					label: "Delete all items",
					danger: !0,
					onClick: () => ed(e, "delete-all")
				},
				{
					label: "Delete",
					danger: !0,
					onClick: () => {
						K.value = e;
					}
				}
			];
		}
		let Q = u(null), $ = u([]), rd = u(!1), id = t(() => Q.value ? `Scan history — ${Q.value.name}` : "Scan history"), ad = t({
			get: () => Q.value !== null,
			set: (e) => {
				e || cd();
			}
		}), od = ot();
		async function sd(e) {
			Q.value = e, $.value = [], rd.value = !0, await od.run(() => _.scanHistory(e.id), {
				apply: (e) => {
					$.value = e;
				},
				fail: (e) => {
					v.error(m(e, "Couldn’t load history.", g?.locale));
				},
				settle: () => {
					rd.value = !1;
				}
			});
		}
		function cd() {
			Q.value = null, $.value = [];
		}
		return ae(() => {
			ol(), nc(), document.addEventListener("visibilitychange", tc);
		}), ie(() => {
			k = !0, j();
			for (let e of Object.keys(S)) delete S[e];
			for (let e of Object.keys(E)) clearTimeout(E[e]), delete E[e];
			U !== null && (clearTimeout(U), U = null), w.clear(), D.clear(), document.removeEventListener("visibilitychange", tc);
		}), (t, c) => (l(), i("section", on, [
			a("header", sn, [c[10] ||= a("h1", {
				id: "libraries-heading",
				class: "admin-libraries__title"
			}, "Libraries", -1), s(h, {
				variant: "solid",
				size: "sm",
				"left-icon": "plus",
				onClick: eu
			}, {
				default: f(() => [...c[9] ||= [o("Add library", -1)]]),
				_: 1
			})]),
			s(nn, {
				links: se(rn).libraries.links,
				details: se(rn).libraries.details
			}, {
				default: f(() => [...c[11] ||= [
					o(" Each library has a set of operations for keeping it in sync with disk and with online metadata. A live percentage is shown while any of them run. Expand ", -1),
					a("strong", null, "“What do these operations do?”", -1),
					o(" below for when to use each. ", -1)
				]]),
				_: 1
			}, 8, ["links", "details"]),
			c[38] ||= ee("<details class=\"admin-libraries__help\" open data-v-81f09d19><summary class=\"admin-libraries__help-summary\" data-v-81f09d19>What do these operations do?</summary><dl class=\"admin-libraries__help-list\" data-v-81f09d19><dt data-v-81f09d19>Scan</dt><dd data-v-81f09d19> Imports new and changed files from disk, keeping every existing item along with its posters, watch progress and list entries. Does <em data-v-81f09d19>not</em> contact TMDB/IMDB. Run it after you add, rename or remove media. </dd><dt data-v-81f09d19>Match metadata</dt><dd data-v-81f09d19> Fetches TMDB/IMDB details and artwork <em data-v-81f09d19>only</em> for items that don’t have metadata yet — already-matched items are skipped. Run it after a Scan to fill in the new items. </dd><dt data-v-81f09d19>Recheck all metadata</dt><dd data-v-81f09d19> Forces a fresh metadata fetch for <em data-v-81f09d19>every</em> item: updates existing entries and backfills newly-tracked fields (episode stills, trailers, logos, certifications). Use it after a metadata feature update or to refresh stale data. </dd><dt data-v-81f09d19>Rescan</dt><dd data-v-81f09d19> Rescans from disk and prunes only the items whose files are truly gone. <strong data-v-81f09d19>Non-destructive</strong> — surviving items keep their watch progress, list entries and metadata, and an unmounted drive won’t wipe the library. Use it to repair a library that has drifted out of sync. </dd><dt data-v-81f09d19>Prune removed</dt><dd data-v-81f09d19> Removes only the items whose files no longer exist, without a full rescan. </dd><dt data-v-81f09d19>Regenerate media assets</dt><dd data-v-81f09d19> Re-creates the file-based media assets (chapter thumbnails, trickplay sprite, Roku BIF) for the library’s existing items. <strong data-v-81f09d19>Idempotent</strong> — firing it while a regeneration is already queued is a no-op success, not an error. </dd><dt data-v-81f09d19>Clear metadata</dt><dd data-v-81f09d19> Resets items to filesystem basics (the items and your watch data are kept) so a later Match metadata can re-fetch cleanly. </dd><dt data-v-81f09d19>Clear cached artwork</dt><dd data-v-81f09d19> Deletes locally cached images to free disk space; they are re-downloaded on the next metadata match. </dd><dt class=\"admin-libraries__help-danger\" data-v-81f09d19>Delete all items</dt><dd data-v-81f09d19><strong data-v-81f09d19>Destructive.</strong> Removes every item in the library <em data-v-81f09d19>and</em> its watch progress, list entries and ratings. Only use this for a full reset. </dd></dl></details>", 1),
			ns.value ? (l(), i("div", cn, [s(en, {
				variant: "text",
				lines: 6
			})])) : b.value ? (l(), n(tn, {
				key: 1,
				icon: "alert",
				title: ia,
				description: b.value && b.value !== ia ? b.value : void 0,
				role: "alert"
			}, {
				actions: f(() => [s(h, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: nc
				}, {
					default: f(() => [...c[12] ||= [o("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : ts.value.length === 0 ? (l(), n(tn, {
				key: 2,
				icon: "film",
				title: "No libraries yet",
				description: "Add one to get started."
			}, {
				actions: f(() => [s(h, {
					variant: "solid",
					size: "sm",
					"left-icon": "plus",
					onClick: eu
				}, {
					default: f(() => [...c[13] ||= [o("Add library", -1)]]),
					_: 1
				})]),
				_: 1
			})) : (l(), i("table", ln, [c[19] ||= a("thead", null, [a("tr", null, [
				a("th", { scope: "col" }, "Name"),
				a("th", { scope: "col" }, "Type"),
				a("th", { scope: "col" }, "Paths"),
				a("th", { scope: "col" }, "Status"),
				a("th", {
					scope: "col",
					class: "admin-libraries__actions-col"
				}, "Actions")
			])], -1), a("tbody", null, [(l(!0), i(e, null, oe(ts.value, (e) => {
				var t;
				return l(), i("tr", { key: e.id }, [
					a("td", null, d(e.name), 1),
					a("td", null, d(e.type), 1),
					a("td", null, d(e.paths?.length ?? 0) + " paths", 1),
					a("td", null, [a("span", {
						class: ne(["admin-libraries__status", { "admin-libraries__status--stale": O.value[e.id] === !0 }]),
						"data-stale": O.value[e.id] === !0 ? "true" : "false",
						"data-testid": `status-${e.id}`
					}, [
						s(st, { tone: oo(x.value[e.id]) }, {
							default: f(() => [o(d(ao(x.value[e.id])), 1)]),
							_: 2
						}, 1032, ["tone"]),
						x.value[e.id]?.status === "failed" && x.value[e.id]?.error ? (l(), i("span", dn, d(x.value[e.id]?.error), 1)) : lo(x.value[e.id]) ? (l(), i("span", {
							key: 1,
							class: "admin-libraries__progress",
							"data-testid": `progress-${e.id}`
						}, [
							a("span", {
								class: "admin-libraries__progress-bar",
								role: "progressbar",
								"aria-valuenow": uo(x.value[e.id]),
								"aria-valuemin": "0",
								"aria-valuemax": "100",
								"aria-label": `Scan progress for ${e.name}`
							}, [a("span", {
								class: "admin-libraries__progress-fill",
								style: re({ width: uo(x.value[e.id]) + "%" })
							}, null, 4)], 8, tr),
							a("span", nr, d(uo(x.value[e.id])) + "% · " + d((t = x.value[e.id]) ? `${t.items_updated} / ${t.items_found}` : ""), 1),
							es(x.value[e.id]) ? (l(), i("span", rr, d(es(x.value[e.id])), 1)) : r("", !0)
						], 8, er)) : r("", !0),
						y(x.value[e.id]) ? (l(), i("span", {
							key: 2,
							class: "admin-libraries__failed",
							"data-testid": `failed-${e.id}`,
							role: "status"
						}, [s(st, { tone: "warning" }, {
							default: f(() => [o(d(y(x.value[e.id])), 1)]),
							_: 2
						}, 1024)], 8, ir)) : r("", !0)
					], 10, un)]),
					a("td", null, [a("div", ar, [
						s(h, {
							variant: "ghost",
							size: "sm",
							"aria-label": `Edit ${e.name}`,
							onClick: (t) => tu(e)
						}, {
							default: f(() => [...c[14] ||= [o(" Edit ", -1)]]),
							_: 1
						}, 8, ["aria-label", "onClick"]),
						s(h, {
							variant: "ghost",
							size: "sm",
							"aria-label": `Scan ${e.name}`,
							disabled: J(e, "scan"),
							onClick: (t) => Y(e, "scan")
						}, {
							default: f(() => [...c[15] ||= [o(" Scan ", -1)]]),
							_: 1
						}, 8, [
							"aria-label",
							"disabled",
							"onClick"
						]),
						s(h, {
							variant: "ghost",
							size: "sm",
							"aria-label": `Match metadata for ${e.name}`,
							disabled: J(e, "metadata"),
							onClick: (t) => Y(e, "metadata")
						}, {
							default: f(() => [...c[16] ||= [o(" Match metadata ", -1)]]),
							_: 1
						}, 8, [
							"aria-label",
							"disabled",
							"onClick"
						]),
						s(ct, { items: nd(e) }, {
							default: f(() => [s(h, {
								variant: "ghost",
								size: "sm",
								"right-icon": "chevron-down",
								"aria-label": `More actions for ${e.name}`
							}, {
								default: f(() => [...c[17] ||= [o(" More ", -1)]]),
								_: 1
							}, 8, ["aria-label"])]),
							_: 2
						}, 1032, ["items"]),
						s(h, {
							variant: "ghost",
							size: "sm",
							"aria-label": `History for ${e.name}`,
							onClick: (t) => sd(e)
						}, {
							default: f(() => [...c[18] ||= [o(" History ", -1)]]),
							_: 1
						}, 8, ["aria-label", "onClick"])
					])])
				]);
			}), 128))])])),
			s(lt, {
				modelValue: N.value,
				"onUpdate:modelValue": c[3] ||= (e) => N.value = e,
				title: ac.value,
				onClose: nu
			}, {
				footer: f(() => [s(h, {
					variant: "ghost",
					size: "sm",
					onClick: nu
				}, {
					default: f(() => [...c[29] ||= [o("Cancel", -1)]]),
					_: 1
				}), s(h, {
					variant: "solid",
					size: "sm",
					loading: ic.value,
					onClick: ru
				}, {
					default: f(() => [o(d(P.value ? "Save" : "Create"), 1)]),
					_: 1
				}, 8, ["loading"])]),
				default: f(() => [a("form", {
					class: "admin-libraries__form",
					onSubmit: de(ru, ["prevent"])
				}, [
					a("label", or, [c[20] ||= a("span", { class: "admin-libraries__label" }, "Name", -1), ue(a("input", {
						"onUpdate:modelValue": c[0] ||= (e) => F.value = e,
						type: "text",
						class: "admin-libraries__input",
						autocomplete: "off",
						required: ""
					}, null, 512), [[ce, F.value]])]),
					a("div", sr, [
						c[21] ||= a("span", { class: "admin-libraries__label" }, "Type", -1),
						P.value ? (l(), i("input", {
							key: 0,
							class: "admin-libraries__input",
							value: oc.value,
							readonly: "",
							"aria-readonly": "true",
							"aria-label": "Type"
						}, null, 8, cr)) : (l(), n(ut, {
							key: 1,
							"model-value": I.value,
							options: no.value,
							label: "Type",
							"onUpdate:modelValue": co
						}, null, 8, ["model-value", "options"])),
						P.value ? (l(), i("span", lr, "Type cannot be changed.")) : r("", !0)
					]),
					a("label", ur, [c[22] ||= a("span", { class: "admin-libraries__label" }, "Paths (one per line)", -1), ue(a("textarea", {
						"onUpdate:modelValue": c[1] ||= (e) => L.value = e,
						class: "admin-libraries__textarea",
						rows: "4",
						autocomplete: "off",
						placeholder: "/media/movies"
					}, null, 512), [[ce, L.value]])]),
					I.value === "series" ? (l(), i("div", dr, [s(dt, {
						modelValue: R.value,
						"onUpdate:modelValue": c[2] ||= (e) => R.value = e,
						label: "Each series is in its own folder"
					}, null, 8, ["modelValue"]), c[23] ||= a("span", { class: "admin-libraries__hint-text" }, " Use each top-level folder name as the series title to improve metadata matching. ", -1)])) : r("", !0),
					se(an).has(I.value) ? (l(), i("div", ei, [s(dt, {
						"model-value": z.value,
						label: "Automatically generate collections from TMDB box sets",
						"onUpdate:modelValue": dl
					}, null, 8, ["model-value"]), c[24] ||= a("span", { class: "admin-libraries__hint-text" }, " When on, items that match a TMDB box set (e.g. a trilogy) are grouped into a collection during scanning. Turn it off to skip collection generation for this library. ", -1)])) : r("", !0),
					a("div", ti, [
						c[25] ||= a("span", { class: "admin-libraries__label" }, "Metadata source priority", -1),
						c[26] ||= a("p", { class: "admin-libraries__hint-text" }, " The order metadata sources are tried for this library. The first source with a value for a field wins. Leave as the default to use the server-wide order, or reorder / remove sources to override it just for this library. ", -1),
						s(rt, {
							"model-value": al.value,
							available: il.value,
							label: `${I.value} sources`,
							"onUpdate:modelValue": cl
						}, null, 8, [
							"model-value",
							"available",
							"label"
						])
					]),
					W.value.length ? (l(), i("div", ni, [
						c[27] ||= a("span", { class: "admin-libraries__label" }, "Artwork types", -1),
						c[28] ||= a("p", { class: "admin-libraries__hint-text" }, " Which artwork types this library downloads and stores during scan and metadata matching. Unchecked types are skipped. Leave as-is to use the defaults. ", -1),
						a("ul", ri, [(l(!0), i(e, null, oe(W.value, (e) => (l(), i("li", {
							key: e.type,
							class: "admin-libraries__imagetype"
						}, [a("label", ii, [a("input", {
							type: "checkbox",
							class: "admin-libraries__checkbox-input",
							checked: G.value[e.type] ?? !1,
							"aria-label": e.label,
							onChange: (t) => function(e, t) {
								G.value = {
									...G.value,
									[e]: t
								}, el.value = !0;
							}(e.type, t.target.checked)
						}, null, 40, ai), a("span", oi, [a("span", si, d(e.label), 1), e.providers.length ? (l(), i("span", ci, d(e.providers.join(", ")), 1)) : r("", !0)])])]))), 128))])
					])) : r("", !0)
				], 32)]),
				_: 1
			}, 8, ["modelValue", "title"]),
			s(lt, {
				"model-value": K.value !== null,
				title: "Delete library",
				size: "sm",
				"onUpdate:modelValue": c[5] ||= (e) => K.value = null
			}, {
				footer: f(() => [s(h, {
					variant: "ghost",
					size: "sm",
					onClick: c[4] ||= (e) => K.value = null
				}, {
					default: f(() => [...c[33] ||= [o("Cancel", -1)]]),
					_: 1
				}), s(h, {
					variant: "danger",
					size: "sm",
					loading: iu.value,
					onClick: ou
				}, {
					default: f(() => [...c[34] ||= [o("Delete", -1)]]),
					_: 1
				}, 8, ["loading"])]),
				default: f(() => [a("p", null, [
					c[30] ||= o(" Delete library ", -1),
					a("strong", null, d(K.value?.name), 1),
					c[31] ||= o(),
					au.value === null ? (l(), i(e, { key: 1 }, [o("and every item it contains")], 64)) : (l(), i(e, { key: 0 }, [o("and all " + d(au.value?.toLocaleString()) + " of its items", 1)], 64)),
					c[32] ||= o(" — including all watch progress, list entries and ratings? This cannot be undone. ", -1)
				])]),
				_: 1
			}, 8, ["model-value"]),
			s(lt, {
				"model-value": X.value !== null,
				title: Z.value?.title ?? "",
				size: "sm",
				"onUpdate:modelValue": c[7] ||= (e) => X.value = null
			}, {
				footer: f(() => [s(h, {
					variant: "ghost",
					size: "sm",
					onClick: c[6] ||= (e) => X.value = null
				}, {
					default: f(() => [...c[35] ||= [o("Cancel", -1)]]),
					_: 1
				}), s(h, {
					variant: Z.value?.danger ? "danger" : "solid",
					size: "sm",
					onClick: td
				}, {
					default: f(() => [o(d(Z.value?.confirmLabel ?? "Confirm"), 1)]),
					_: 1
				}, 8, ["variant"])]),
				default: f(() => [a("p", null, d(du.value), 1)]),
				_: 1
			}, 8, ["model-value", "title"]),
			s(lt, {
				modelValue: ad.value,
				"onUpdate:modelValue": c[8] ||= (e) => ad.value = e,
				title: id.value,
				size: "lg"
			}, {
				footer: f(() => [s(h, {
					variant: "solid",
					size: "sm",
					onClick: cd
				}, {
					default: f(() => [...c[37] ||= [o("Close", -1)]]),
					_: 1
				})]),
				default: f(() => [rd.value ? (l(), i("div", li, [s(en, {
					variant: "text",
					lines: 4
				})])) : $.value.length === 0 ? (l(), n(tn, {
					key: 1,
					icon: "list",
					title: "No scans yet"
				})) : (l(), i("table", ui, [c[36] ||= a("thead", null, [a("tr", null, [
					a("th", { scope: "col" }, "Type"),
					a("th", { scope: "col" }, "Status"),
					a("th", { scope: "col" }, "Failed"),
					a("th", { scope: "col" }, "Queued"),
					a("th", { scope: "col" }, "Completed"),
					a("th", { scope: "col" }, "Error")
				])], -1), a("tbody", null, [(l(!0), i(e, null, oe($.value, (t) => {
					var r;
					return l(), i("tr", { key: t.id }, [
						a("td", { "data-testid": `history-type-${t.id}` }, d((r = t.type, function(e) {
							return Object.hasOwn(so, e);
						}(r) ? so[r] : r)), 9, di),
						a("td", null, [s(st, { tone: oo(t) }, {
							default: f(() => [o(d(ao(t)), 1)]),
							_: 2
						}, 1032, ["tone"])]),
						a("td", { "data-testid": `history-failed-${t.id}` }, [y(t) ? (l(), n(st, {
							key: 0,
							tone: "warning"
						}, {
							default: f(() => [o(d(y(t)), 1)]),
							_: 2
						}, 1024)) : (l(), i(e, { key: 1 }, [o("—")], 64))], 8, ea),
						a("td", ta, d(t.queued_at ?? ""), 1),
						a("td", na, d(t.completed_at ?? ""), 1),
						a("td", null, d(t.error ?? ""), 1)
					]);
				}), 128))])]))]),
				_: 1
			}, 8, ["modelValue", "title"])
		]));
	}
}), [["__scopeId", "data-v-81f09d19"]]);
export { ca as default };

//# sourceMappingURL=LibrariesPage-Dm0Z-F8C.js.map