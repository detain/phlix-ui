import { t as e } from "./client-CK5-Gw7N.js";
import { d as t, h as n, n as r, p as ee, s as te, t as ne } from "./users-C5G8FOxP.js";
import { t as re } from "./useToastStore-C4gUSEOn.js";
import { r as i } from "./wireErrors-DheLYjp4.js";
import { t as ie } from "./Badge-WI8cqfTf.js";
import { t as ae } from "./PageHint-DW6JDPyw.js";
import { t as oe } from "./helpLinks-BiOTyPos.js";
import { t as a } from "./Button-vXcAhJq4.js";
import { t as o } from "./Modal-B8-acZLs.js";
import { t as se } from "./Select-DVYWeYbz.js";
import { t as ce } from "./Switch-Fjrzr4Hv.js";
import { t as le } from "./Skeleton-hadcC6aV.js";
import { t as ue } from "./EmptyState-BkTKUlNZ.js";
import { f as de } from "./messages-CJrHtZON.js";
import { Fragment as fe, computed as s, createBlock as c, createCommentVNode as l, createElementBlock as u, createElementVNode as d, createTextVNode as f, createVNode as p, defineComponent as pe, inject as me, onMounted as he, openBlock as m, ref as h, renderList as ge, toDisplayString as g, unref as _e, vModelText as _, watch as ve, withCtx as v, withDirectives as y, withModifiers as ye } from "vue";
import { useRouter as be } from "vue-router";
// src/pages/admin/UsersPage.vue?vue&type=script&setup=true&lang.ts
var xe = {
	class: "admin-users",
	"aria-labelledby": "users-heading"
}, Se = { class: "admin-users__head" }, Ce = {
	key: 0,
	class: "admin-users__skel"
}, we = {
	key: 0,
	class: "admin-users__pending",
	"aria-labelledby": "pending-heading"
}, Te = {
	id: "pending-heading",
	class: "admin-users__pending-title"
}, Ee = { class: "admin__table-wrap" }, De = {
	class: "admin-users__table",
	"aria-label": "Pending users"
}, Oe = { class: "admin-users__date" }, ke = { class: "admin-users__actions" }, Ae = { class: "admin__table-wrap" }, je = {
	class: "admin-users__table",
	"aria-label": "Users"
}, Me = { class: "admin-users__date" }, Ne = { class: "admin-users__actions" }, Pe = {
	key: 1,
	class: "admin-users__pagination",
	"aria-label": "Users pages"
}, Fe = {
	class: "admin-users__page-info",
	"aria-live": "polite"
}, Ie = { class: "admin-users__field" }, Le = ["aria-invalid"], Re = {
	key: 0,
	class: "admin-users__field-error",
	role: "alert"
}, ze = { class: "admin-users__field" }, Be = ["aria-invalid"], Ve = {
	key: 0,
	class: "admin-users__field-error",
	role: "alert"
}, He = { class: "admin-users__field" }, Ue = { class: "admin-users__label" }, We = ["placeholder", "aria-invalid"], Ge = {
	key: 0,
	class: "admin-users__field-error",
	role: "alert"
}, Ke = { key: 0 }, qe = { class: "admin-users__field" }, Je = { class: "admin-users__password-row" }, Ye = ["value"], Xe = {
	key: 1,
	role: "status",
	"aria-live": "polite"
}, Ze = {
	key: 0,
	class: "admin-users__skel"
}, Qe = { class: "admin-users__profiles-toolbar" }, $e = {
	key: 1,
	class: "admin__table-wrap"
}, et = {
	class: "admin-users__table",
	"aria-label": "Profiles"
}, tt = { class: "admin-users__actions" }, nt = {
	key: 2,
	class: "admin-users__subform"
}, rt = { class: "admin-users__subform-title" }, it = { class: "admin-users__field" }, at = ["aria-invalid"], ot = {
	key: 0,
	class: "admin-users__field-error",
	role: "alert"
}, st = { class: "admin-users__field" }, ct = { class: "admin-users__subform-actions" }, lt = {
	key: 3,
	class: "admin-users__subform"
}, ut = { class: "admin-users__subform-actions" }, dt = {
	key: 4,
	class: "admin-users__subform"
}, ft = { class: "admin-users__subform-title" }, pt = { class: "admin-users__field" }, mt = ["aria-invalid"], ht = {
	key: 0,
	class: "admin-users__field-error",
	role: "alert"
}, gt = { class: "admin-users__subform-actions" }, _t = {
	key: 0,
	class: "admin-users__skel"
}, vt = { class: "admin-users__relay-section" }, yt = { class: "admin-users__field" }, bt = { class: "admin-users__relay-section" }, xt = { class: "admin-users__relay-note" }, St = { class: "admin-users__field" }, Ct = ["aria-invalid"], wt = {
	key: 0,
	class: "admin-users__field-error",
	role: "alert"
}, Tt = { class: "admin-users__field" }, Et = ["aria-invalid"], Dt = {
	key: 0,
	class: "admin-users__field-error",
	role: "alert"
}, Ot = { class: "admin-users__field" }, kt = ["aria-invalid"], At = {
	key: 0,
	class: "admin-users__field-error",
	role: "alert"
}, jt = 5, Mt = "Couldn’t load users", Nt = 50, Pt = 1024 ** 3, Ft = 0x4000000000000, It = 1e3, Lt = /*#__PURE__*/ de(/* @__PURE__ */ pe({
	__name: "UsersPage",
	props: { client: {} },
	setup(de) {
		let pe = de, Lt = me("apiBase", ""), Rt = s(() => typeof Lt == "string" ? Lt : Lt?.value ?? ""), b = new ne(pe.client ?? new e({ baseUrl: Rt.value })), x = re(), S = me("phlixConfig", null), zt = s(() => S?.app === "hub"), Bt = be(), Vt = s(() => S?.routerBase ?? "/app");
		function Ht(e) {
			Bt && Bt.push(`${Vt.value}/parental?profile=${e.id}`);
		}
		let Ut = s(() => te.map((e) => ({
			value: e.value,
			label: e.label
		}))), Wt = h([]), Gt = h(!0), C = h(null), w = h(1), T = h(1), Kt = h([]);
		async function qt(e) {
			Gt.value = !0, C.value = null;
			try {
				let t = Math.max(0, (e - 1) * Nt), [n, r] = await Promise.all([b.listPage({
					limit: Nt,
					offset: t
				}), b.list({ status: "pending" })]);
				Wt.value = n.users, Kt.value = r;
				let ee = n.pagination.limit > 0 ? n.pagination.limit : Nt;
				w.value = e, T.value = Math.max(1, Math.ceil(n.pagination.total / ee)), n.users.length === 0 && e > T.value && await qt(T.value);
			} catch (e) {
				C.value = i(e, Mt, S?.locale), x.error(C.value);
			} finally {
				Gt.value = !1;
			}
		}
		async function E() {
			await qt(w.value);
		}
		function Jt(e) {
			e < 1 || e > T.value || e === w.value || qt(e);
		}
		function Yt(e) {
			return e.status ?? "active";
		}
		let Xt = {
			pending: "Pending",
			active: "Active",
			disabled: "Disabled"
		}, Zt = {
			pending: "warning",
			active: "success",
			disabled: "neutral"
		};
		function Qt(e) {
			return Xt[Yt(e)];
		}
		function $t(e) {
			return Zt[Yt(e)];
		}
		async function en(e) {
			try {
				await b.approve(e.id), x.success(`${e.username} approved.`), await E();
			} catch (e) {
				x.error(i(e, "Couldn’t approve user.", S?.locale));
			}
		}
		let D = h(null);
		async function tn() {
			let e = D.value;
			if (e) try {
				await b.disable(e.id), x.success(`${e.username} disabled.`), D.value = null, await E();
			} catch (e) {
				x.error(i(e, "Couldn’t disable user.", S?.locale)), D.value = null;
			}
		}
		let O = h(null);
		async function nn() {
			let e = O.value;
			if (e) try {
				await b.reject(e.id), x.success(`${e.username}'s signup rejected.`), O.value = null, await E();
			} catch (e) {
				x.error(i(e, "Couldn’t reject user.", S?.locale)), O.value = null;
			}
		}
		let rn = h(!1), k = h(null), A = h(""), j = h(""), M = h(""), N = h(!1), an = h(!1), P = h(null), F = h(null), I = h(null), on = /^[^\s@]+@[^\s@]+$/;
		function sn() {
			P.value = null, F.value = null, I.value = null;
		}
		ve(A, () => {
			P.value = null;
		}), ve(j, () => {
			F.value = null;
		}), ve(M, () => {
			I.value = null;
		});
		function cn() {
			sn();
			let e = k.value, t = !0;
			return A.value.trim() || (P.value = "Username is required.", t = !1), j.value.trim() ? on.test(j.value.trim()) || (F.value = "Enter a valid email address.", t = !1) : (F.value = "Email is required.", t = !1), e || (M.value ? M.value.length < 8 && (I.value = "Password must be at least 8 characters.", t = !1) : (I.value = "Password is required for new users.", t = !1)), t;
		}
		let ln = s(() => k.value ? `Edit user — ${k.value.username}` : "Add user");
		function un() {
			k.value = null, A.value = "", j.value = "", M.value = "", N.value = !1, sn(), rn.value = !0;
		}
		function dn(e) {
			k.value = e, A.value = e.username, j.value = e.email, M.value = "", N.value = e.is_admin, sn(), rn.value = !0;
		}
		function fn() {
			rn.value = !1, k.value = null, sn();
		}
		async function pn() {
			if (!cn()) {
				x.error("Fix the highlighted values before saving.");
				return;
			}
			let e = k.value;
			an.value = !0;
			try {
				if (e) {
					let t = {
						username: A.value,
						email: j.value
					};
					if (M.value && (t.password = M.value), await b.update(e.id, t), e.is_admin !== N.value) try {
						await b.setAdmin(e.id, N.value);
					} catch (e) {
						x.error(i(e, "Profile saved, but the admin flag change failed.", S?.locale)), fn(), await E();
						return;
					}
					x.success("User updated.");
				} else {
					let e = {
						username: A.value,
						email: j.value,
						password: M.value,
						is_admin: N.value
					};
					await b.create(e), x.success("User created.");
				}
				fn(), await E();
			} catch (e) {
				x.error(i(e, "Couldn’t save user.", S?.locale));
			} finally {
				an.value = !1;
			}
		}
		let L = h(null), mn = h(!1);
		async function hn() {
			let e = L.value;
			if (e && !mn.value) {
				mn.value = !0;
				try {
					await b.remove(e.id), x.success("User deleted."), L.value = null, await E();
				} catch (e) {
					x.error(i(e, "Couldn’t delete user.", S?.locale)), L.value = null;
				} finally {
					mn.value = !1;
				}
			}
		}
		async function gn(e, t) {
			try {
				await b.setAdmin(e.id, t), x.success(t ? "User promoted to admin." : "Admin status removed."), await E();
			} catch (e) {
				x.error(i(e, "Couldn’t update admin status.", S?.locale));
			}
		}
		let R = h(null), z = h(null);
		async function _n(e) {
			R.value = e, z.value = null;
			try {
				z.value = await b.resetPassword(e.id);
			} catch (e) {
				x.error(i(e, "Couldn’t reset password.", S?.locale)), R.value = null;
			}
		}
		function vn() {
			R.value = null, z.value = null;
		}
		async function yn() {
			let e = z.value;
			if (e) try {
				await navigator.clipboard.writeText(e.new_password), x.success("Password copied to clipboard.");
			} catch {
				x.error("Couldn’t copy to clipboard.");
			}
		}
		let B = h(null), bn = h([]), xn = h(!1), Sn = s(() => B.value ? `Profiles — ${B.value.username}` : "Profiles"), Cn = s({
			get: () => B.value !== null,
			set: (e) => {
				e || Dn();
			}
		}), wn = s(() => bn.value.length >= jt);
		async function Tn(e) {
			xn.value = !0;
			try {
				bn.value = await b.listProfiles(e);
			} catch (e) {
				x.error(i(e, "Couldn’t load profiles.", S?.locale));
			} finally {
				xn.value = !1;
			}
		}
		async function En(e) {
			B.value = e, await Tn(e.id);
		}
		function Dn() {
			B.value = null, bn.value = [], Mn(), G.value = null, Rn();
		}
		let On = h(!1), V = h(null), H = h(""), U = h("G"), kn = h(!1), W = h(null);
		function An() {
			V.value = null, H.value = "", U.value = "G", W.value = null, On.value = !0;
		}
		function jn(e) {
			V.value = e, H.value = e.name, U.value = n(e) ?? "G", W.value = null, On.value = !0;
		}
		function Mn() {
			On.value = !1, V.value = null, H.value = "", U.value = "G", W.value = null;
		}
		async function Nn() {
			let e = B.value;
			if (e) {
				if (W.value = null, !H.value.trim()) W.value = "Profile name is required.", x.error("Fix the highlighted values before saving.");
				else {
					kn.value = !0;
					try {
						if (V.value) {
							let e = {
								name: H.value,
								rating: U.value
							};
							await b.updateProfile(V.value.id, e), x.success("Profile updated.");
						} else {
							if (wn.value) {
								x.error("A maximum of 5 profiles is allowed.");
								return;
							}
							let t = {
								name: H.value,
								rating: U.value
							};
							await b.createProfile(e.id, t), x.success("Profile created.");
						}
						Mn(), await Tn(e.id);
					} catch (e) {
						x.error(i(e, "Couldn’t save profile.", S?.locale));
					} finally {
						kn.value = !1;
					}
				}
			}
		}
		let G = h(null);
		async function Pn() {
			let e = B.value, t = G.value;
			if (e && t) try {
				await b.removeProfile(t.id), x.success("Profile deleted."), G.value = null, await Tn(e.id);
			} catch (e) {
				x.error(i(e, "Couldn’t delete profile.", S?.locale)), G.value = null;
			}
		}
		let Fn = h(null), K = h(""), In = h(!1), q = h(null);
		function Ln(e) {
			Fn.value = e, K.value = "", q.value = null;
		}
		function Rn() {
			Fn.value = null, K.value = "", q.value = null;
		}
		async function zn() {
			let e = B.value, t = Fn.value;
			if (e && t) {
				if (q.value = null, !/^\d{4}$/.test(K.value) && !/^\d{6}$/.test(K.value)) q.value = "PIN must be 4 or 6 digits.", x.error("Fix the highlighted values before saving.");
				else {
					In.value = !0;
					try {
						await b.setPin(t.id, K.value), x.success("PIN set."), Rn(), await Tn(e.id);
					} catch (e) {
						x.error(i(e, "Couldn’t set PIN.", S?.locale));
					} finally {
						In.value = !1;
					}
				}
			}
		}
		async function Bn(e) {
			let t = B.value;
			if (t) try {
				await b.clearPin(e.id), x.success("PIN cleared."), await Tn(t.id);
			} catch (e) {
				x.error(i(e, "Couldn’t clear PIN.", S?.locale));
			}
		}
		let Vn = s(() => t.map((e) => ({
			value: e.value,
			label: e.label
		}))), J = h(null), Hn = h(!1), Un = h(!1), Y = h(null), X = h(r), Z = h("0"), Q = h("0"), $ = h("0"), Wn = h(null), Gn = h(null), Kn = h(null), qn = h({
			quotaInGiB: "0",
			quotaOutGiB: "0",
			maxStreams: "0"
		}), Jn = s(() => J.value ? `Relay limits — ${J.value.username}` : "Relay limits"), Yn = s({
			get: () => J.value !== null,
			set: (e) => {
				e || tr();
			}
		});
		function Xn(e) {
			return e ? String(Number((e / Pt).toFixed(6))) : "0";
		}
		function Zn(e) {
			let t = typeof e == "number" ? e : Number(e);
			if (!Number.isFinite(t) || t < 0) return null;
			let n = Math.round(t * Pt);
			return n > Ft ? null : n;
		}
		function Qn(e) {
			let t = typeof e == "number" ? e : Number(e);
			return !Number.isInteger(t) || t < 0 || t > It ? null : t;
		}
		function $n(e) {
			if (e <= 0) return "0 B";
			let t = [
				"B",
				"KiB",
				"MiB",
				"GiB",
				"TiB",
				"PiB"
			], n = Math.min(t.length - 1, Math.floor(Math.log(e) / Math.log(1024))), r = e / 1024 ** n;
			return `${n === 0 ? r : Number(r.toFixed(2))} ${t[n]}`;
		}
		async function er(e) {
			J.value = e, Y.value = null, Wn.value = null, Gn.value = null, Kn.value = null, Hn.value = !0;
			try {
				let t = await b.getBandwidth(e.id);
				Y.value = t, X.value = t.throttle_bps, Z.value = Xn(t.quota_bytes_in), Q.value = Xn(t.quota_bytes_out), $.value = String(t.max_concurrent_streams), qn.value = {
					quotaInGiB: String(Z.value),
					quotaOutGiB: String(Q.value),
					maxStreams: String($.value)
				};
			} catch (e) {
				x.error(i(e, "Couldn’t load relay limits.", S?.locale)), J.value = null;
			} finally {
				Hn.value = !1;
			}
		}
		function tr() {
			J.value = null, Y.value = null;
		}
		async function nr() {
			let e = J.value, t = Y.value;
			if (!e || !t) return;
			let n = Zn(Z.value), r = Zn(Q.value), ee = Qn($.value);
			if (Wn.value = n === null ? "Non-negative GiB, ≤ 1 PiB (0 = unlimited)." : null, Gn.value = r === null ? "Non-negative GiB, ≤ 1 PiB (0 = unlimited)." : null, Kn.value = ee === null ? "A whole number 0–1000 (0 = unlimited)." : null, n === null || r === null || ee === null) {
				x.error("Fix the highlighted values before saving.");
				return;
			}
			let te = qn.value, ne = X.value !== t.throttle_bps, re = String(Z.value) !== te.quotaInGiB || String(Q.value) !== te.quotaOutGiB || String($.value) !== te.maxStreams;
			if (!ne && !re) x.error("No changes to save.");
			else {
				Un.value = !0;
				try {
					if (ne && await b.setThrottle(e.id, X.value), re) {
						let t = {
							quota_bytes_in: n,
							quota_bytes_out: r,
							max_concurrent_streams: ee
						};
						await b.setQuota(e.id, t);
					}
					x.success("Relay limits saved."), tr();
				} catch (e) {
					x.error(i(e, "Couldn’t save relay limits.", S?.locale));
				} finally {
					Un.value = !1;
				}
			}
		}
		return he(E), (e, t) => (m(), u("section", xe, [
			d("header", Se, [t[24] ||= d("h1", {
				id: "users-heading",
				class: "admin-users__title"
			}, "Users", -1), p(a, {
				variant: "solid",
				size: "sm",
				"left-icon": "plus",
				onClick: un
			}, {
				default: v(() => [...t[23] ||= [f("Add user", -1)]]),
				_: 1
			})]),
			p(ae, {
				links: _e(oe).users.links,
				details: _e(oe).users.details
			}, {
				default: v(() => [...t[25] ||= [
					f(" Manage everyone who can sign in. ", -1),
					d("strong", null, "Add user", -1),
					f(" creates an account; ", -1),
					d("strong", null, "Edit", -1),
					f(" changes a name, email, or password. ", -1),
					d("strong", null, "Approve", -1),
					f(" / ", -1),
					d("strong", null, "Reject", -1),
					f(" handle pending sign-up requests, and ", -1),
					d("strong", null, "Disable", -1),
					f(" / ", -1),
					d("strong", null, "Enable", -1),
					f(" block or restore access. ", -1),
					d("strong", null, "Set admin", -1),
					f(" / ", -1),
					d("strong", null, "Demote", -1),
					f(" toggles admin rights, ", -1),
					d("strong", null, "Reset password", -1),
					f(" issues a new one, and ", -1),
					d("strong", null, "Profiles", -1),
					f(" manages a user’s watch profiles and their optional PINs. ", -1)
				]]),
				_: 1
			}, 8, ["links", "details"]),
			Gt.value ? (m(), u("div", Ce, [p(le, {
				variant: "text",
				lines: 6
			})])) : C.value ? (m(), c(ue, {
				key: 1,
				icon: "alert",
				title: Mt,
				description: C.value && C.value !== Mt ? C.value : void 0
			}, {
				actions: v(() => [p(a, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: E
				}, {
					default: v(() => [...t[26] ||= [f("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : Wt.value.length === 0 ? (m(), c(ue, {
				key: 2,
				icon: "user",
				title: "No users yet"
			}, {
				actions: v(() => [p(a, {
					variant: "solid",
					size: "sm",
					"left-icon": "plus",
					onClick: un
				}, {
					default: v(() => [...t[27] ||= [f("Add user", -1)]]),
					_: 1
				})]),
				_: 1
			})) : (m(), u(fe, { key: 3 }, [
				Kt.value.length > 0 ? (m(), u("section", we, [d("h2", Te, [t[28] ||= f(" Pending approval ", -1), p(ie, { tone: "warning" }, {
					default: v(() => [f(g(Kt.value.length), 1)]),
					_: 1
				})]), d("div", Ee, [d("table", De, [t[31] ||= d("thead", null, [d("tr", null, [
					d("th", { scope: "col" }, "Username"),
					d("th", { scope: "col" }, "Email"),
					d("th", { scope: "col" }, "Requested"),
					d("th", {
						scope: "col",
						class: "admin-users__actions-col"
					}, "Actions")
				])], -1), d("tbody", null, [(m(!0), u(fe, null, ge(Kt.value, (e) => (m(), u("tr", { key: e.id }, [
					d("td", null, g(e.username), 1),
					d("td", null, g(e.email), 1),
					d("td", Oe, g(e.created_at.slice(0, 10)), 1),
					d("td", null, [d("div", ke, [p(a, {
						variant: "solid",
						size: "sm",
						"aria-label": `Approve ${e.username}`,
						onClick: (t) => en(e)
					}, {
						default: v(() => [...t[29] ||= [f(" Approve ", -1)]]),
						_: 1
					}, 8, ["aria-label", "onClick"]), p(a, {
						variant: "ghost",
						size: "sm",
						"aria-label": `Reject ${e.username}`,
						onClick: (t) => O.value = e
					}, {
						default: v(() => [...t[30] ||= [f(" Reject ", -1)]]),
						_: 1
					}, 8, ["aria-label", "onClick"])])])
				]))), 128))])])])])) : l("", !0),
				d("div", Ae, [d("table", je, [t[41] ||= d("thead", null, [d("tr", null, [
					d("th", { scope: "col" }, "Username"),
					d("th", { scope: "col" }, "Email"),
					d("th", { scope: "col" }, "Role"),
					d("th", { scope: "col" }, "Status"),
					d("th", { scope: "col" }, "Created"),
					d("th", {
						scope: "col",
						class: "admin-users__actions-col"
					}, "Actions")
				])], -1), d("tbody", null, [(m(!0), u(fe, null, ge(Wt.value, (e) => (m(), u("tr", { key: e.id }, [
					d("td", null, g(e.username), 1),
					d("td", null, g(e.email), 1),
					d("td", null, [p(ie, { tone: e.is_admin ? "accent" : "neutral" }, {
						default: v(() => [f(g(e.is_admin ? "Admin" : "User"), 1)]),
						_: 2
					}, 1032, ["tone"])]),
					d("td", null, [p(ie, { tone: $t(e) }, {
						default: v(() => [f(g(Qt(e)), 1)]),
						_: 2
					}, 1032, ["tone"])]),
					d("td", Me, g(e.created_at.slice(0, 10)), 1),
					d("td", null, [d("div", Ne, [
						Yt(e) === "pending" ? (m(), c(a, {
							key: 0,
							variant: "solid",
							size: "sm",
							"aria-label": `Approve ${e.username}`,
							onClick: (t) => en(e)
						}, {
							default: v(() => [...t[32] ||= [f(" Approve ", -1)]]),
							_: 1
						}, 8, ["aria-label", "onClick"])) : Yt(e) === "disabled" ? (m(), c(a, {
							key: 1,
							variant: "ghost",
							size: "sm",
							"aria-label": `Enable ${e.username}`,
							onClick: (t) => en(e)
						}, {
							default: v(() => [...t[33] ||= [f(" Enable ", -1)]]),
							_: 1
						}, 8, ["aria-label", "onClick"])) : (m(), c(a, {
							key: 2,
							variant: "ghost",
							size: "sm",
							"aria-label": `Disable ${e.username}`,
							onClick: (t) => D.value = e
						}, {
							default: v(() => [...t[34] ||= [f(" Disable ", -1)]]),
							_: 1
						}, 8, ["aria-label", "onClick"])),
						Yt(e) === "pending" ? (m(), c(a, {
							key: 3,
							variant: "ghost",
							size: "sm",
							"aria-label": `Reject ${e.username}`,
							onClick: (t) => O.value = e
						}, {
							default: v(() => [...t[35] ||= [f(" Reject ", -1)]]),
							_: 1
						}, 8, ["aria-label", "onClick"])) : l("", !0),
						p(a, {
							variant: "ghost",
							size: "sm",
							"aria-label": `Edit ${e.username}`,
							onClick: (t) => dn(e)
						}, {
							default: v(() => [...t[36] ||= [f(" Edit ", -1)]]),
							_: 1
						}, 8, ["aria-label", "onClick"]),
						p(a, {
							variant: "ghost",
							size: "sm",
							"aria-label": `${e.is_admin ? "Demote" : "Promote"} ${e.username}`,
							onClick: (t) => gn(e, !e.is_admin)
						}, {
							default: v(() => [f(g(e.is_admin ? "Demote" : "Set admin"), 1)]),
							_: 2
						}, 1032, ["aria-label", "onClick"]),
						p(a, {
							variant: "ghost",
							size: "sm",
							"aria-label": `Reset password for ${e.username}`,
							onClick: (t) => _n(e)
						}, {
							default: v(() => [...t[37] ||= [f(" Reset password ", -1)]]),
							_: 1
						}, 8, ["aria-label", "onClick"]),
						p(a, {
							variant: "ghost",
							size: "sm",
							"aria-label": `Manage profiles for ${e.username}`,
							onClick: (t) => En(e)
						}, {
							default: v(() => [...t[38] ||= [f(" Profiles ", -1)]]),
							_: 1
						}, 8, ["aria-label", "onClick"]),
						zt.value ? (m(), c(a, {
							key: 4,
							variant: "ghost",
							size: "sm",
							"aria-label": `Relay limits for ${e.username}`,
							onClick: (t) => er(e)
						}, {
							default: v(() => [...t[39] ||= [f(" Relay ", -1)]]),
							_: 1
						}, 8, ["aria-label", "onClick"])) : l("", !0),
						p(a, {
							variant: "ghost",
							size: "sm",
							"aria-label": `Delete ${e.username}`,
							onClick: (t) => L.value = e
						}, {
							default: v(() => [...t[40] ||= [f(" Delete ", -1)]]),
							_: 1
						}, 8, ["aria-label", "onClick"])
					])])
				]))), 128))])])]),
				T.value > 1 ? (m(), u("nav", Pe, [
					p(a, {
						variant: "ghost",
						size: "sm",
						"left-icon": "chevron-left",
						disabled: w.value <= 1,
						onClick: t[0] ||= (e) => Jt(w.value - 1)
					}, {
						default: v(() => [...t[42] ||= [f(" Previous ", -1)]]),
						_: 1
					}, 8, ["disabled"]),
					d("span", Fe, " Page " + g(w.value) + " of " + g(T.value), 1),
					p(a, {
						variant: "ghost",
						size: "sm",
						"right-icon": "chevron-right",
						disabled: w.value >= T.value,
						onClick: t[1] ||= (e) => Jt(w.value + 1)
					}, {
						default: v(() => [...t[43] ||= [f(" Next ", -1)]]),
						_: 1
					}, 8, ["disabled"])
				])) : l("", !0)
			], 64)),
			p(o, {
				modelValue: rn.value,
				"onUpdate:modelValue": t[6] ||= (e) => rn.value = e,
				title: ln.value,
				onClose: fn
			}, {
				footer: v(() => [p(a, {
					variant: "ghost",
					size: "sm",
					onClick: fn
				}, {
					default: v(() => [...t[46] ||= [f("Cancel", -1)]]),
					_: 1
				}), p(a, {
					type: "submit",
					form: "admin-user-form",
					variant: "solid",
					size: "sm",
					loading: an.value
				}, {
					default: v(() => [f(g(k.value ? "Save" : "Create"), 1)]),
					_: 1
				}, 8, ["loading"])]),
				default: v(() => [d("form", {
					id: "admin-user-form",
					class: "admin-users__form",
					onSubmit: ye(pn, ["prevent"])
				}, [
					d("label", Ie, [
						t[44] ||= d("span", { class: "admin-users__label" }, "Username", -1),
						y(d("input", {
							"onUpdate:modelValue": t[2] ||= (e) => A.value = e,
							type: "text",
							class: "admin-users__input",
							autocomplete: "off",
							"aria-invalid": P.value ? "true" : void 0
						}, null, 8, Le), [[_, A.value]]),
						P.value ? (m(), u("span", Re, g(P.value), 1)) : l("", !0)
					]),
					d("label", ze, [
						t[45] ||= d("span", { class: "admin-users__label" }, "Email", -1),
						y(d("input", {
							"onUpdate:modelValue": t[3] ||= (e) => j.value = e,
							type: "text",
							inputmode: "email",
							class: "admin-users__input",
							autocomplete: "off",
							"aria-invalid": F.value ? "true" : void 0
						}, null, 8, Be), [[_, j.value]]),
						F.value ? (m(), u("span", Ve, g(F.value), 1)) : l("", !0)
					]),
					d("label", He, [
						d("span", Ue, g(k.value ? "Password (leave blank to keep current)" : "Password"), 1),
						y(d("input", {
							"onUpdate:modelValue": t[4] ||= (e) => M.value = e,
							type: "password",
							class: "admin-users__input",
							autocomplete: "new-password",
							"data-lpignore": "true",
							"data-1p-ignore": "",
							"data-bwignore": "",
							"data-form-type": "other",
							placeholder: k.value ? "(unchanged)" : void 0,
							"aria-invalid": I.value ? "true" : void 0
						}, null, 8, We), [[_, M.value]]),
						I.value ? (m(), u("span", Ge, g(I.value), 1)) : l("", !0)
					]),
					p(ce, {
						modelValue: N.value,
						"onUpdate:modelValue": t[5] ||= (e) => N.value = e,
						label: "Admin"
					}, null, 8, ["modelValue"])
				], 32)]),
				_: 1
			}, 8, ["modelValue", "title"]),
			p(o, {
				"model-value": L.value !== null,
				title: "Delete user",
				size: "sm",
				"onUpdate:modelValue": t[8] ||= (e) => L.value = null
			}, {
				footer: v(() => [p(a, {
					variant: "ghost",
					size: "sm",
					onClick: t[7] ||= (e) => L.value = null
				}, {
					default: v(() => [...t[49] ||= [f("Cancel", -1)]]),
					_: 1
				}), p(a, {
					variant: "danger",
					size: "sm",
					loading: mn.value,
					onClick: hn
				}, {
					default: v(() => [...t[50] ||= [f("Delete", -1)]]),
					_: 1
				}, 8, ["loading"])]),
				default: v(() => [d("p", null, [
					t[47] ||= f(" Delete user ", -1),
					d("strong", null, g(L.value?.username), 1),
					t[48] ||= f("? This cannot be undone. ", -1)
				])]),
				_: 1
			}, 8, ["model-value"]),
			p(o, {
				"model-value": D.value !== null,
				title: "Disable user",
				size: "sm",
				"onUpdate:modelValue": t[10] ||= (e) => D.value = null
			}, {
				footer: v(() => [p(a, {
					variant: "ghost",
					size: "sm",
					onClick: t[9] ||= (e) => D.value = null
				}, {
					default: v(() => [...t[53] ||= [f("Cancel", -1)]]),
					_: 1
				}), p(a, {
					variant: "solid",
					size: "sm",
					onClick: tn
				}, {
					default: v(() => [...t[54] ||= [f("Disable", -1)]]),
					_: 1
				})]),
				default: v(() => [d("p", null, [
					t[51] ||= f(" Disable ", -1),
					d("strong", null, g(D.value?.username), 1),
					t[52] ||= f("? They will be signed out and blocked from signing in until re-enabled. ", -1)
				])]),
				_: 1
			}, 8, ["model-value"]),
			p(o, {
				"model-value": O.value !== null,
				title: "Reject signup",
				size: "sm",
				"onUpdate:modelValue": t[12] ||= (e) => O.value = null
			}, {
				footer: v(() => [p(a, {
					variant: "ghost",
					size: "sm",
					onClick: t[11] ||= (e) => O.value = null
				}, {
					default: v(() => [...t[57] ||= [f("Cancel", -1)]]),
					_: 1
				}), p(a, {
					variant: "solid",
					size: "sm",
					onClick: nn
				}, {
					default: v(() => [...t[58] ||= [f("Reject", -1)]]),
					_: 1
				})]),
				default: v(() => [d("p", null, [
					t[55] ||= f(" Reject ", -1),
					d("strong", null, g(O.value?.username), 1),
					t[56] ||= f("'s signup request? This removes the pending account. ", -1)
				])]),
				_: 1
			}, 8, ["model-value"]),
			p(o, {
				"model-value": R.value !== null,
				title: R.value ? `Reset password — ${R.value.username}` : "Reset password",
				"onUpdate:modelValue": vn
			}, {
				footer: v(() => [p(a, {
					variant: "solid",
					size: "sm",
					onClick: vn
				}, {
					default: v(() => [...t[63] ||= [f("Close", -1)]]),
					_: 1
				})]),
				default: v(() => [z.value ? (m(), u("div", Ke, [d("p", null, g(z.value.message), 1), d("label", qe, [t[60] ||= d("span", { class: "admin-users__label" }, "New password", -1), d("div", Je, [d("input", {
					value: z.value.new_password,
					type: "text",
					class: "admin-users__input",
					readonly: "",
					"aria-readonly": "true"
				}, null, 8, Ye), p(a, {
					variant: "outline",
					size: "sm",
					onClick: yn
				}, {
					default: v(() => [...t[59] ||= [f("Copy", -1)]]),
					_: 1
				})])])])) : (m(), u("p", Xe, [
					t[61] ||= f(" Resetting password for ", -1),
					d("strong", null, g(R.value?.username), 1),
					t[62] ||= f("… ", -1)
				]))]),
				_: 1
			}, 8, ["model-value", "title"]),
			p(o, {
				modelValue: Cn.value,
				"onUpdate:modelValue": t[17] ||= (e) => Cn.value = e,
				title: Sn.value,
				size: "lg"
			}, {
				default: v(() => [xn.value ? (m(), u("div", Ze, [p(le, {
					variant: "text",
					lines: 4
				})])) : (m(), u(fe, { key: 1 }, [
					d("div", Qe, [p(a, {
						variant: "outline",
						size: "sm",
						"left-icon": "plus",
						disabled: wn.value,
						"aria-label": "Add profile",
						onClick: An
					}, {
						default: v(() => [f(" Add profile" + g(wn.value ? " (max 5)" : ""), 1)]),
						_: 1
					}, 8, ["disabled"])]),
					bn.value.length === 0 ? (m(), c(ue, {
						key: 0,
						icon: "user",
						title: "No profiles yet"
					})) : (m(), u("div", $e, [d("table", et, [t[69] ||= d("thead", null, [d("tr", null, [
						d("th", { scope: "col" }, "Name"),
						d("th", { scope: "col" }, "Rating"),
						d("th", { scope: "col" }, "PIN"),
						d("th", {
							scope: "col",
							class: "admin-users__actions-col"
						}, "Actions")
					])], -1), d("tbody", null, [(m(!0), u(fe, null, ge(bn.value, (e) => (m(), u("tr", { key: e.id }, [
						d("td", null, g(e.name), 1),
						d("td", null, [p(ie, { tone: "info" }, {
							default: v(() => [f(g(_e(ee)(e)), 1)]),
							_: 2
						}, 1024)]),
						d("td", null, [p(ie, { tone: e.pin_hash === null ? "neutral" : "success" }, {
							default: v(() => [f(g(e.pin_hash === null ? "No PIN" : "Has PIN"), 1)]),
							_: 2
						}, 1032, ["tone"])]),
						d("td", null, [d("div", tt, [
							p(a, {
								variant: "ghost",
								size: "sm",
								"aria-label": `Edit profile ${e.name}`,
								onClick: (t) => jn(e)
							}, {
								default: v(() => [...t[64] ||= [f(" Edit ", -1)]]),
								_: 1
							}, 8, ["aria-label", "onClick"]),
							p(a, {
								variant: "ghost",
								size: "sm",
								"aria-label": `Set PIN for ${e.name}`,
								onClick: (t) => Ln(e)
							}, {
								default: v(() => [...t[65] ||= [f(" Set PIN ", -1)]]),
								_: 1
							}, 8, ["aria-label", "onClick"]),
							e.pin_hash === null ? l("", !0) : (m(), c(a, {
								key: 0,
								variant: "ghost",
								size: "sm",
								"aria-label": `Clear PIN for ${e.name}`,
								onClick: (t) => Bn(e)
							}, {
								default: v(() => [...t[66] ||= [f(" Clear PIN ", -1)]]),
								_: 1
							}, 8, ["aria-label", "onClick"])),
							p(a, {
								variant: "ghost",
								size: "sm",
								"data-testid": "users-parental",
								"aria-label": `Parental controls for ${e.name}`,
								onClick: (t) => Ht(e)
							}, {
								default: v(() => [...t[67] ||= [f(" Controls ", -1)]]),
								_: 1
							}, 8, ["aria-label", "onClick"]),
							p(a, {
								variant: "ghost",
								size: "sm",
								"aria-label": `Delete profile ${e.name}`,
								onClick: (t) => G.value = e
							}, {
								default: v(() => [...t[68] ||= [f(" Delete ", -1)]]),
								_: 1
							}, 8, ["aria-label", "onClick"])
						])])
					]))), 128))])])])),
					On.value ? (m(), u("div", nt, [d("h3", rt, g(V.value ? "Edit profile" : "Add profile"), 1), d("form", {
						class: "admin-users__form",
						onSubmit: ye(Nn, ["prevent"])
					}, [
						d("label", it, [
							t[70] ||= d("span", { class: "admin-users__label" }, "Name", -1),
							y(d("input", {
								"onUpdate:modelValue": t[13] ||= (e) => H.value = e,
								type: "text",
								class: "admin-users__input",
								autocomplete: "off",
								"aria-invalid": W.value ? "true" : void 0
							}, null, 8, at), [[_, H.value]]),
							W.value ? (m(), u("span", ot, g(W.value), 1)) : l("", !0)
						]),
						d("label", st, [t[71] ||= d("span", { class: "admin-users__label" }, "Rating", -1), p(se, {
							"model-value": U.value,
							options: Ut.value,
							label: "Rating",
							"onUpdate:modelValue": t[14] ||= (e) => U.value = String(e)
						}, null, 8, ["model-value", "options"])]),
						d("div", ct, [p(a, {
							variant: "ghost",
							size: "sm",
							onClick: Mn
						}, {
							default: v(() => [...t[72] ||= [f("Cancel", -1)]]),
							_: 1
						}), p(a, {
							type: "submit",
							variant: "solid",
							size: "sm",
							loading: kn.value
						}, {
							default: v(() => [f(g(V.value ? "Save" : "Create"), 1)]),
							_: 1
						}, 8, ["loading"])])
					], 32)])) : l("", !0),
					G.value ? (m(), u("div", lt, [d("p", null, [
						t[73] ||= f(" Delete profile ", -1),
						d("strong", null, g(G.value.name), 1),
						t[74] ||= f("? This cannot be undone. ", -1)
					]), d("div", ut, [p(a, {
						variant: "ghost",
						size: "sm",
						onClick: t[15] ||= (e) => G.value = null
					}, {
						default: v(() => [...t[75] ||= [f("Cancel", -1)]]),
						_: 1
					}), p(a, {
						variant: "danger",
						size: "sm",
						onClick: Pn
					}, {
						default: v(() => [...t[76] ||= [f("Delete", -1)]]),
						_: 1
					})])])) : l("", !0),
					Fn.value ? (m(), u("div", dt, [d("h3", ft, "Set PIN — " + g(Fn.value.name), 1), d("form", {
						class: "admin-users__form",
						onSubmit: ye(zn, ["prevent"])
					}, [d("label", pt, [
						t[77] ||= d("span", { class: "admin-users__label" }, "PIN (4 or 6 digits)", -1),
						y(d("input", {
							"onUpdate:modelValue": t[16] ||= (e) => K.value = e,
							type: "password",
							class: "admin-users__input",
							inputmode: "numeric",
							autocomplete: "new-password",
							"data-lpignore": "true",
							"data-1p-ignore": "",
							"data-bwignore": "",
							"data-form-type": "other",
							placeholder: "1234 or 123456",
							"aria-invalid": q.value ? "true" : void 0
						}, null, 8, mt), [[_, K.value]]),
						q.value ? (m(), u("span", ht, g(q.value), 1)) : l("", !0)
					]), d("div", gt, [p(a, {
						variant: "ghost",
						size: "sm",
						onClick: Rn
					}, {
						default: v(() => [...t[78] ||= [f("Cancel", -1)]]),
						_: 1
					}), p(a, {
						type: "submit",
						variant: "solid",
						size: "sm",
						loading: In.value
					}, {
						default: v(() => [...t[79] ||= [f("Set PIN", -1)]]),
						_: 1
					}, 8, ["loading"])])], 32)])) : l("", !0)
				], 64))]),
				_: 1
			}, 8, ["modelValue", "title"]),
			p(o, {
				modelValue: Yn.value,
				"onUpdate:modelValue": t[22] ||= (e) => Yn.value = e,
				title: Jn.value
			}, {
				footer: v(() => [p(a, {
					variant: "ghost",
					size: "sm",
					onClick: tr
				}, {
					default: v(() => [...t[92] ||= [f("Cancel", -1)]]),
					_: 1
				}), p(a, {
					type: "submit",
					form: "admin-relay-form",
					variant: "solid",
					size: "sm",
					loading: Un.value,
					disabled: !Y.value
				}, {
					default: v(() => [...t[93] ||= [f(" Save ", -1)]]),
					_: 1
				}, 8, ["loading", "disabled"])]),
				default: v(() => [Hn.value ? (m(), u("div", _t, [p(le, {
					variant: "text",
					lines: 4
				})])) : Y.value ? (m(), u("form", {
					key: 1,
					id: "admin-relay-form",
					class: "admin-users__relay",
					onSubmit: ye(nr, ["prevent"])
				}, [d("div", vt, [
					t[81] ||= d("h3", { class: "admin-users__subform-title" }, "Bandwidth throttle", -1),
					t[82] ||= d("p", { class: "admin-users__relay-note" }, [
						f(" A hard cap on the relay stream rate (not a monthly total). The default is 3 Mbps; "),
						d("strong", null, "Unlimited"),
						f(" turns the throttle off for this user. ")
					], -1),
					d("label", yt, [t[80] ||= d("span", { class: "admin-users__label" }, "Throttle", -1), p(se, {
						"model-value": X.value,
						options: Vn.value,
						label: "Throttle",
						"onUpdate:modelValue": t[18] ||= (e) => X.value = Number(e)
					}, null, 8, ["model-value", "options"])])
				]), d("div", bt, [
					t[91] ||= d("h3", { class: "admin-users__subform-title" }, "Monthly quota", -1),
					d("p", xt, [
						t[83] ||= f(" Per-calendar-month byte caps and a concurrent-stream cap. Enter ", -1),
						t[84] ||= d("strong", null, "0", -1),
						t[85] ||= f(" for unlimited. Used this period: ", -1),
						d("strong", null, g($n(Y.value.bytes_in)), 1),
						t[86] ||= f(" down / ", -1),
						d("strong", null, g($n(Y.value.bytes_out)), 1),
						t[87] ||= f(" up. ", -1)
					]),
					d("label", St, [
						t[88] ||= d("span", { class: "admin-users__label" }, "Download cap (GiB, 0 = unlimited)", -1),
						y(d("input", {
							"onUpdate:modelValue": t[19] ||= (e) => Z.value = e,
							type: "number",
							min: "0",
							step: "0.1",
							class: "admin-users__input",
							inputmode: "decimal",
							"aria-invalid": Wn.value ? "true" : void 0
						}, null, 8, Ct), [[_, Z.value]]),
						Wn.value ? (m(), u("span", wt, g(Wn.value), 1)) : l("", !0)
					]),
					d("label", Tt, [
						t[89] ||= d("span", { class: "admin-users__label" }, "Upload cap (GiB, 0 = unlimited)", -1),
						y(d("input", {
							"onUpdate:modelValue": t[20] ||= (e) => Q.value = e,
							type: "number",
							min: "0",
							step: "0.1",
							class: "admin-users__input",
							inputmode: "decimal",
							"aria-invalid": Gn.value ? "true" : void 0
						}, null, 8, Et), [[_, Q.value]]),
						Gn.value ? (m(), u("span", Dt, g(Gn.value), 1)) : l("", !0)
					]),
					d("label", Ot, [
						t[90] ||= d("span", { class: "admin-users__label" }, "Max concurrent streams (0 = unlimited)", -1),
						y(d("input", {
							"onUpdate:modelValue": t[21] ||= (e) => $.value = e,
							type: "number",
							min: "0",
							max: "1000",
							step: "1",
							class: "admin-users__input",
							inputmode: "numeric",
							"aria-invalid": Kn.value ? "true" : void 0
						}, null, 8, kt), [[_, $.value]]),
						Kn.value ? (m(), u("span", At, g(Kn.value), 1)) : l("", !0)
					])
				])], 32)) : l("", !0)]),
				_: 1
			}, 8, ["modelValue", "title"])
		]));
	}
}), [["__scopeId", "data-v-7e200c2c"]]);
export { Lt as default };

//# sourceMappingURL=UsersPage-DObKcvIO.js.map