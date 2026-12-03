import { t as e } from "./client-CeOWigCl.js";
import { d as t, h as n, n as r, p as ee, s as te, t as ne } from "./users-BEqqPVbr.js";
import { t as re } from "./useToastStore-C4gUSEOn.js";
import { r as i } from "./wireErrors-D3U4fL0a.js";
import { t as ie } from "./Badge-Ig175Oq8.js";
import { t as ae } from "./PageHint-C5JRxIfZ.js";
import { t as oe } from "./helpLinks-Bdocw1Yg.js";
import { t as a } from "./Button-BL2R8l_1.js";
import { t as o } from "./Modal-riQDi8kI.js";
import { t as se } from "./Select-BGUgQWBn.js";
import { t as ce } from "./Switch-xzyOIQ1p.js";
import { t as le } from "./Skeleton-DZ88oZf2.js";
import { t as ue } from "./EmptyState-Bb6NljWZ.js";
import { f as de } from "./messages-DJWXoUr6.js";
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
}, Me = { class: "admin-users__date" }, Ne = { class: "admin-users__actions" }, Pe = { class: "admin-users__field" }, Fe = ["aria-invalid"], Ie = {
	key: 0,
	class: "admin-users__field-error",
	role: "alert"
}, Le = { class: "admin-users__field" }, Re = ["aria-invalid"], ze = {
	key: 0,
	class: "admin-users__field-error",
	role: "alert"
}, Be = { class: "admin-users__field" }, Ve = { class: "admin-users__label" }, He = ["placeholder", "aria-invalid"], Ue = {
	key: 0,
	class: "admin-users__field-error",
	role: "alert"
}, We = { key: 0 }, Ge = { class: "admin-users__field" }, Ke = { class: "admin-users__password-row" }, qe = ["value"], Je = {
	key: 1,
	role: "status",
	"aria-live": "polite"
}, Ye = {
	key: 0,
	class: "admin-users__skel"
}, Xe = { class: "admin-users__profiles-toolbar" }, Ze = {
	key: 1,
	class: "admin__table-wrap"
}, Qe = {
	class: "admin-users__table",
	"aria-label": "Profiles"
}, $e = { class: "admin-users__actions" }, et = {
	key: 2,
	class: "admin-users__subform"
}, tt = { class: "admin-users__subform-title" }, nt = { class: "admin-users__field" }, rt = ["aria-invalid"], it = {
	key: 0,
	class: "admin-users__field-error",
	role: "alert"
}, at = { class: "admin-users__field" }, ot = { class: "admin-users__subform-actions" }, st = {
	key: 3,
	class: "admin-users__subform"
}, ct = { class: "admin-users__subform-actions" }, lt = {
	key: 4,
	class: "admin-users__subform"
}, ut = { class: "admin-users__subform-title" }, dt = { class: "admin-users__field" }, ft = ["aria-invalid"], pt = {
	key: 0,
	class: "admin-users__field-error",
	role: "alert"
}, mt = { class: "admin-users__subform-actions" }, ht = {
	key: 0,
	class: "admin-users__skel"
}, gt = { class: "admin-users__relay-section" }, _t = { class: "admin-users__field" }, vt = { class: "admin-users__relay-section" }, yt = { class: "admin-users__relay-note" }, bt = { class: "admin-users__field" }, xt = ["aria-invalid"], St = {
	key: 0,
	class: "admin-users__field-error",
	role: "alert"
}, Ct = { class: "admin-users__field" }, wt = ["aria-invalid"], Tt = {
	key: 0,
	class: "admin-users__field-error",
	role: "alert"
}, Et = { class: "admin-users__field" }, Dt = ["aria-invalid"], Ot = {
	key: 0,
	class: "admin-users__field-error",
	role: "alert"
}, kt = 5, At = 1024 ** 3, jt = 0x4000000000000, Mt = 1e3, Nt = /*#__PURE__*/ de(/* @__PURE__ */ pe({
	__name: "UsersPage",
	props: { client: {} },
	setup(de) {
		let pe = de, Nt = me("apiBase", ""), Pt = s(() => typeof Nt == "string" ? Nt : Nt?.value ?? ""), b = new ne(pe.client ?? new e({ baseUrl: Pt.value })), x = re(), S = me("phlixConfig", null), Ft = s(() => S?.app === "hub"), It = be(), Lt = s(() => S?.routerBase ?? "/app");
		function Rt(e) {
			It && It.push(`${Lt.value}/parental?profile=${e.id}`);
		}
		let zt = s(() => te.map((e) => ({
			value: e.value,
			label: e.label
		}))), Bt = h([]), Vt = h(!0), C = h(null);
		async function w() {
			Vt.value = !0, C.value = null;
			try {
				Bt.value = await b.list();
			} catch (e) {
				C.value = i(e, "Failed to load users.", S?.locale), x.error(C.value);
			} finally {
				Vt.value = !1;
			}
		}
		function T(e) {
			return e.status ?? "active";
		}
		let Ht = s(() => Bt.value.filter((e) => T(e) === "pending")), Ut = {
			pending: "Pending",
			active: "Active",
			disabled: "Disabled"
		}, Wt = {
			pending: "warning",
			active: "success",
			disabled: "neutral"
		};
		function Gt(e) {
			return Ut[T(e)];
		}
		function Kt(e) {
			return Wt[T(e)];
		}
		async function qt(e) {
			try {
				await b.approve(e.id), x.success(`${e.username} approved.`), await w();
			} catch (e) {
				x.error(i(e, "Failed to approve user.", S?.locale));
			}
		}
		let E = h(null);
		async function Jt() {
			let e = E.value;
			if (e) try {
				await b.disable(e.id), x.success(`${e.username} disabled.`), E.value = null, await w();
			} catch (e) {
				x.error(i(e, "Failed to disable user.", S?.locale)), E.value = null;
			}
		}
		let D = h(null);
		async function Yt() {
			let e = D.value;
			if (e) try {
				await b.reject(e.id), x.success(`${e.username}'s signup rejected.`), D.value = null, await w();
			} catch (e) {
				x.error(i(e, "Failed to reject user.", S?.locale)), D.value = null;
			}
		}
		let O = h(!1), k = h(null), A = h(""), j = h(""), M = h(""), N = h(!1), Xt = h(!1), P = h(null), F = h(null), I = h(null), Zt = /^[^\s@]+@[^\s@]+$/;
		function Qt() {
			P.value = null, F.value = null, I.value = null;
		}
		ve(A, () => {
			P.value = null;
		}), ve(j, () => {
			F.value = null;
		}), ve(M, () => {
			I.value = null;
		});
		function $t() {
			Qt();
			let e = k.value, t = !0;
			return A.value.trim() || (P.value = "Username is required.", t = !1), j.value.trim() ? Zt.test(j.value.trim()) || (F.value = "Enter a valid email address.", t = !1) : (F.value = "Email is required.", t = !1), e || (M.value ? M.value.length < 8 && (I.value = "Password must be at least 8 characters.", t = !1) : (I.value = "Password is required for new users.", t = !1)), t;
		}
		let en = s(() => k.value ? `Edit user — ${k.value.username}` : "Add user");
		function tn() {
			k.value = null, A.value = "", j.value = "", M.value = "", N.value = !1, Qt(), O.value = !0;
		}
		function nn(e) {
			k.value = e, A.value = e.username, j.value = e.email, M.value = "", N.value = e.is_admin, Qt(), O.value = !0;
		}
		function rn() {
			O.value = !1, k.value = null, Qt();
		}
		async function an() {
			if (!$t()) {
				x.error("Fix the highlighted values before saving.");
				return;
			}
			let e = k.value;
			Xt.value = !0;
			try {
				if (e) {
					let t = {
						username: A.value,
						email: j.value
					};
					if (M.value && (t.password = M.value), await b.update(e.id, t), e.is_admin !== N.value) try {
						await b.setAdmin(e.id, N.value);
					} catch (e) {
						x.error(i(e, "Profile saved, but the admin flag change failed.", S?.locale)), rn(), await w();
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
				rn(), await w();
			} catch (e) {
				x.error(i(e, "Failed to save user.", S?.locale));
			} finally {
				Xt.value = !1;
			}
		}
		let L = h(null), on = h(!1);
		async function sn() {
			let e = L.value;
			if (e && !on.value) {
				on.value = !0;
				try {
					await b.remove(e.id), x.success("User deleted."), L.value = null, await w();
				} catch (e) {
					x.error(i(e, "Failed to delete user.", S?.locale)), L.value = null;
				} finally {
					on.value = !1;
				}
			}
		}
		async function cn(e, t) {
			try {
				await b.setAdmin(e.id, t), x.success(t ? "User promoted to admin." : "Admin status removed."), await w();
			} catch (e) {
				x.error(i(e, "Failed to update admin status.", S?.locale));
			}
		}
		let R = h(null), z = h(null);
		async function ln(e) {
			R.value = e, z.value = null;
			try {
				z.value = await b.resetPassword(e.id);
			} catch (e) {
				x.error(i(e, "Failed to reset password.", S?.locale)), R.value = null;
			}
		}
		function un() {
			R.value = null, z.value = null;
		}
		async function dn() {
			let e = z.value;
			if (e) try {
				await navigator.clipboard.writeText(e.new_password), x.success("Password copied to clipboard.");
			} catch {
				x.error("Couldn’t copy to clipboard.");
			}
		}
		let B = h(null), V = h([]), fn = h(!1), pn = s(() => B.value ? `Profiles — ${B.value.username}` : "Profiles"), mn = s({
			get: () => B.value !== null,
			set: (e) => {
				e || vn();
			}
		}), hn = s(() => V.value.length >= kt);
		async function gn(e) {
			fn.value = !0;
			try {
				V.value = await b.listProfiles(e);
			} catch (e) {
				x.error(i(e, "Failed to load profiles.", S?.locale));
			} finally {
				fn.value = !1;
			}
		}
		async function _n(e) {
			B.value = e, await gn(e.id);
		}
		function vn() {
			B.value = null, V.value = [], Cn(), K.value = null, kn();
		}
		let yn = h(!1), H = h(null), U = h(""), W = h("G"), bn = h(!1), G = h(null);
		function xn() {
			H.value = null, U.value = "", W.value = "G", G.value = null, yn.value = !0;
		}
		function Sn(e) {
			H.value = e, U.value = e.name, W.value = n(e) ?? "G", G.value = null, yn.value = !0;
		}
		function Cn() {
			yn.value = !1, H.value = null, U.value = "", W.value = "G", G.value = null;
		}
		async function wn() {
			let e = B.value;
			if (e) {
				if (G.value = null, !U.value.trim()) G.value = "Profile name is required.", x.error("Fix the highlighted values before saving.");
				else {
					bn.value = !0;
					try {
						if (H.value) {
							let e = {
								name: U.value,
								rating: W.value
							};
							await b.updateProfile(H.value.id, e), x.success("Profile updated.");
						} else {
							if (hn.value) {
								x.error("A maximum of 5 profiles is allowed.");
								return;
							}
							let t = {
								name: U.value,
								rating: W.value
							};
							await b.createProfile(e.id, t), x.success("Profile created.");
						}
						Cn(), await gn(e.id);
					} catch (e) {
						x.error(i(e, "Failed to save profile.", S?.locale));
					} finally {
						bn.value = !1;
					}
				}
			}
		}
		let K = h(null);
		async function Tn() {
			let e = B.value, t = K.value;
			if (e && t) try {
				await b.removeProfile(t.id), x.success("Profile deleted."), K.value = null, await gn(e.id);
			} catch (e) {
				x.error(i(e, "Failed to delete profile.", S?.locale)), K.value = null;
			}
		}
		let En = h(null), q = h(""), Dn = h(!1), J = h(null);
		function On(e) {
			En.value = e, q.value = "", J.value = null;
		}
		function kn() {
			En.value = null, q.value = "", J.value = null;
		}
		async function An() {
			let e = B.value, t = En.value;
			if (e && t) {
				if (J.value = null, !/^\d{4}$/.test(q.value) && !/^\d{6}$/.test(q.value)) J.value = "PIN must be 4 or 6 digits.", x.error("Fix the highlighted values before saving.");
				else {
					Dn.value = !0;
					try {
						await b.setPin(t.id, q.value), x.success("PIN set."), kn(), await gn(e.id);
					} catch (e) {
						x.error(i(e, "Failed to set PIN.", S?.locale));
					} finally {
						Dn.value = !1;
					}
				}
			}
		}
		async function jn(e) {
			let t = B.value;
			if (t) try {
				await b.clearPin(e.id), x.success("PIN cleared."), await gn(t.id);
			} catch (e) {
				x.error(i(e, "Failed to clear PIN.", S?.locale));
			}
		}
		let Mn = s(() => t.map((e) => ({
			value: e.value,
			label: e.label
		}))), Y = h(null), Nn = h(!1), Pn = h(!1), X = h(null), Fn = h(r), Z = h("0"), Q = h("0"), $ = h("0"), In = h(null), Ln = h(null), Rn = h(null), zn = h({
			quotaInGiB: "0",
			quotaOutGiB: "0",
			maxStreams: "0"
		}), Bn = s(() => Y.value ? `Relay limits — ${Y.value.username}` : "Relay limits"), Vn = s({
			get: () => Y.value !== null,
			set: (e) => {
				e || qn();
			}
		});
		function Hn(e) {
			return e ? String(Number((e / At).toFixed(6))) : "0";
		}
		function Un(e) {
			let t = typeof e == "number" ? e : Number(e);
			if (!Number.isFinite(t) || t < 0) return null;
			let n = Math.round(t * At);
			return n > jt ? null : n;
		}
		function Wn(e) {
			let t = typeof e == "number" ? e : Number(e);
			return !Number.isInteger(t) || t < 0 || t > Mt ? null : t;
		}
		function Gn(e) {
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
		async function Kn(e) {
			Y.value = e, X.value = null, In.value = null, Ln.value = null, Rn.value = null, Nn.value = !0;
			try {
				let t = await b.getBandwidth(e.id);
				X.value = t, Fn.value = t.throttle_bps, Z.value = Hn(t.quota_bytes_in), Q.value = Hn(t.quota_bytes_out), $.value = String(t.max_concurrent_streams), zn.value = {
					quotaInGiB: String(Z.value),
					quotaOutGiB: String(Q.value),
					maxStreams: String($.value)
				};
			} catch (e) {
				x.error(i(e, "Failed to load relay limits.", S?.locale)), Y.value = null;
			} finally {
				Nn.value = !1;
			}
		}
		function qn() {
			Y.value = null, X.value = null;
		}
		async function Jn() {
			let e = Y.value, t = X.value;
			if (!e || !t) return;
			let n = Un(Z.value), r = Un(Q.value), ee = Wn($.value);
			if (In.value = n === null ? "Non-negative GiB, ≤ 1 PiB (0 = unlimited)." : null, Ln.value = r === null ? "Non-negative GiB, ≤ 1 PiB (0 = unlimited)." : null, Rn.value = ee === null ? "A whole number 0–1000 (0 = unlimited)." : null, n === null || r === null || ee === null) {
				x.error("Fix the highlighted values before saving.");
				return;
			}
			let te = zn.value, ne = Fn.value !== t.throttle_bps, re = String(Z.value) !== te.quotaInGiB || String(Q.value) !== te.quotaOutGiB || String($.value) !== te.maxStreams;
			if (!ne && !re) x.error("No changes to save.");
			else {
				Pn.value = !0;
				try {
					if (ne && await b.setThrottle(e.id, Fn.value), re) {
						let t = {
							quota_bytes_in: n,
							quota_bytes_out: r,
							max_concurrent_streams: ee
						};
						await b.setQuota(e.id, t);
					}
					x.success("Relay limits saved."), qn();
				} catch (e) {
					x.error(i(e, "Failed to save relay limits.", S?.locale));
				} finally {
					Pn.value = !1;
				}
			}
		}
		return he(w), (e, t) => (m(), u("section", xe, [
			d("header", Se, [t[22] ||= d("h1", {
				id: "users-heading",
				class: "admin-users__title"
			}, "Users", -1), p(a, {
				variant: "solid",
				size: "sm",
				"left-icon": "plus",
				onClick: tn
			}, {
				default: v(() => [...t[21] ||= [f("Add user", -1)]]),
				_: 1
			})]),
			p(ae, {
				links: _e(oe).users.links,
				details: _e(oe).users.details
			}, {
				default: v(() => [...t[23] ||= [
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
			Vt.value ? (m(), u("div", Ce, [p(le, {
				variant: "text",
				lines: 6
			})])) : C.value ? (m(), c(ue, {
				key: 1,
				icon: "alert",
				title: "Couldn’t load users",
				description: C.value
			}, {
				actions: v(() => [p(a, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: w
				}, {
					default: v(() => [...t[24] ||= [f("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : Bt.value.length === 0 ? (m(), c(ue, {
				key: 2,
				icon: "user",
				title: "No users yet"
			}, {
				actions: v(() => [p(a, {
					variant: "solid",
					size: "sm",
					"left-icon": "plus",
					onClick: tn
				}, {
					default: v(() => [...t[25] ||= [f("Add user", -1)]]),
					_: 1
				})]),
				_: 1
			})) : (m(), u(fe, { key: 3 }, [Ht.value.length > 0 ? (m(), u("section", we, [d("h2", Te, [t[26] ||= f(" Pending approval ", -1), p(ie, { tone: "warning" }, {
				default: v(() => [f(g(Ht.value.length), 1)]),
				_: 1
			})]), d("div", Ee, [d("table", De, [t[29] ||= d("thead", null, [d("tr", null, [
				d("th", { scope: "col" }, "Username"),
				d("th", { scope: "col" }, "Email"),
				d("th", { scope: "col" }, "Requested"),
				d("th", {
					scope: "col",
					class: "admin-users__actions-col"
				}, "Actions")
			])], -1), d("tbody", null, [(m(!0), u(fe, null, ge(Ht.value, (e) => (m(), u("tr", { key: e.id }, [
				d("td", null, g(e.username), 1),
				d("td", null, g(e.email), 1),
				d("td", Oe, g(e.created_at.slice(0, 10)), 1),
				d("td", null, [d("div", ke, [p(a, {
					variant: "solid",
					size: "sm",
					"aria-label": `Approve ${e.username}`,
					onClick: (t) => qt(e)
				}, {
					default: v(() => [...t[27] ||= [f(" Approve ", -1)]]),
					_: 1
				}, 8, ["aria-label", "onClick"]), p(a, {
					variant: "ghost",
					size: "sm",
					"aria-label": `Reject ${e.username}`,
					onClick: (t) => D.value = e
				}, {
					default: v(() => [...t[28] ||= [f(" Reject ", -1)]]),
					_: 1
				}, 8, ["aria-label", "onClick"])])])
			]))), 128))])])])])) : l("", !0), d("div", Ae, [d("table", je, [t[39] ||= d("thead", null, [d("tr", null, [
				d("th", { scope: "col" }, "Username"),
				d("th", { scope: "col" }, "Email"),
				d("th", { scope: "col" }, "Role"),
				d("th", { scope: "col" }, "Status"),
				d("th", { scope: "col" }, "Created"),
				d("th", {
					scope: "col",
					class: "admin-users__actions-col"
				}, "Actions")
			])], -1), d("tbody", null, [(m(!0), u(fe, null, ge(Bt.value, (e) => (m(), u("tr", { key: e.id }, [
				d("td", null, g(e.username), 1),
				d("td", null, g(e.email), 1),
				d("td", null, [p(ie, { tone: e.is_admin ? "accent" : "neutral" }, {
					default: v(() => [f(g(e.is_admin ? "Admin" : "User"), 1)]),
					_: 2
				}, 1032, ["tone"])]),
				d("td", null, [p(ie, { tone: Kt(e) }, {
					default: v(() => [f(g(Gt(e)), 1)]),
					_: 2
				}, 1032, ["tone"])]),
				d("td", Me, g(e.created_at.slice(0, 10)), 1),
				d("td", null, [d("div", Ne, [
					T(e) === "pending" ? (m(), c(a, {
						key: 0,
						variant: "solid",
						size: "sm",
						"aria-label": `Approve ${e.username}`,
						onClick: (t) => qt(e)
					}, {
						default: v(() => [...t[30] ||= [f(" Approve ", -1)]]),
						_: 1
					}, 8, ["aria-label", "onClick"])) : T(e) === "disabled" ? (m(), c(a, {
						key: 1,
						variant: "ghost",
						size: "sm",
						"aria-label": `Enable ${e.username}`,
						onClick: (t) => qt(e)
					}, {
						default: v(() => [...t[31] ||= [f(" Enable ", -1)]]),
						_: 1
					}, 8, ["aria-label", "onClick"])) : (m(), c(a, {
						key: 2,
						variant: "ghost",
						size: "sm",
						"aria-label": `Disable ${e.username}`,
						onClick: (t) => E.value = e
					}, {
						default: v(() => [...t[32] ||= [f(" Disable ", -1)]]),
						_: 1
					}, 8, ["aria-label", "onClick"])),
					T(e) === "pending" ? (m(), c(a, {
						key: 3,
						variant: "ghost",
						size: "sm",
						"aria-label": `Reject ${e.username}`,
						onClick: (t) => D.value = e
					}, {
						default: v(() => [...t[33] ||= [f(" Reject ", -1)]]),
						_: 1
					}, 8, ["aria-label", "onClick"])) : l("", !0),
					p(a, {
						variant: "ghost",
						size: "sm",
						"aria-label": `Edit ${e.username}`,
						onClick: (t) => nn(e)
					}, {
						default: v(() => [...t[34] ||= [f(" Edit ", -1)]]),
						_: 1
					}, 8, ["aria-label", "onClick"]),
					p(a, {
						variant: "ghost",
						size: "sm",
						"aria-label": `${e.is_admin ? "Demote" : "Promote"} ${e.username}`,
						onClick: (t) => cn(e, !e.is_admin)
					}, {
						default: v(() => [f(g(e.is_admin ? "Demote" : "Set admin"), 1)]),
						_: 2
					}, 1032, ["aria-label", "onClick"]),
					p(a, {
						variant: "ghost",
						size: "sm",
						"aria-label": `Reset password for ${e.username}`,
						onClick: (t) => ln(e)
					}, {
						default: v(() => [...t[35] ||= [f(" Reset password ", -1)]]),
						_: 1
					}, 8, ["aria-label", "onClick"]),
					p(a, {
						variant: "ghost",
						size: "sm",
						"aria-label": `Manage profiles for ${e.username}`,
						onClick: (t) => _n(e)
					}, {
						default: v(() => [...t[36] ||= [f(" Profiles ", -1)]]),
						_: 1
					}, 8, ["aria-label", "onClick"]),
					Ft.value ? (m(), c(a, {
						key: 4,
						variant: "ghost",
						size: "sm",
						"aria-label": `Relay limits for ${e.username}`,
						onClick: (t) => Kn(e)
					}, {
						default: v(() => [...t[37] ||= [f(" Relay ", -1)]]),
						_: 1
					}, 8, ["aria-label", "onClick"])) : l("", !0),
					p(a, {
						variant: "ghost",
						size: "sm",
						"aria-label": `Delete ${e.username}`,
						onClick: (t) => L.value = e
					}, {
						default: v(() => [...t[38] ||= [f(" Delete ", -1)]]),
						_: 1
					}, 8, ["aria-label", "onClick"])
				])])
			]))), 128))])])])], 64)),
			p(o, {
				modelValue: O.value,
				"onUpdate:modelValue": t[4] ||= (e) => O.value = e,
				title: en.value,
				onClose: rn
			}, {
				footer: v(() => [p(a, {
					variant: "ghost",
					size: "sm",
					onClick: rn
				}, {
					default: v(() => [...t[42] ||= [f("Cancel", -1)]]),
					_: 1
				}), p(a, {
					type: "submit",
					form: "admin-user-form",
					variant: "solid",
					size: "sm",
					loading: Xt.value
				}, {
					default: v(() => [f(g(k.value ? "Save" : "Create"), 1)]),
					_: 1
				}, 8, ["loading"])]),
				default: v(() => [d("form", {
					id: "admin-user-form",
					class: "admin-users__form",
					onSubmit: ye(an, ["prevent"])
				}, [
					d("label", Pe, [
						t[40] ||= d("span", { class: "admin-users__label" }, "Username", -1),
						y(d("input", {
							"onUpdate:modelValue": t[0] ||= (e) => A.value = e,
							type: "text",
							class: "admin-users__input",
							autocomplete: "off",
							"aria-invalid": P.value ? "true" : void 0
						}, null, 8, Fe), [[_, A.value]]),
						P.value ? (m(), u("span", Ie, g(P.value), 1)) : l("", !0)
					]),
					d("label", Le, [
						t[41] ||= d("span", { class: "admin-users__label" }, "Email", -1),
						y(d("input", {
							"onUpdate:modelValue": t[1] ||= (e) => j.value = e,
							type: "text",
							inputmode: "email",
							class: "admin-users__input",
							autocomplete: "off",
							"aria-invalid": F.value ? "true" : void 0
						}, null, 8, Re), [[_, j.value]]),
						F.value ? (m(), u("span", ze, g(F.value), 1)) : l("", !0)
					]),
					d("label", Be, [
						d("span", Ve, g(k.value ? "Password (leave blank to keep current)" : "Password"), 1),
						y(d("input", {
							"onUpdate:modelValue": t[2] ||= (e) => M.value = e,
							type: "password",
							class: "admin-users__input",
							autocomplete: "new-password",
							"data-lpignore": "true",
							"data-1p-ignore": "",
							"data-bwignore": "",
							"data-form-type": "other",
							placeholder: k.value ? "(unchanged)" : void 0,
							"aria-invalid": I.value ? "true" : void 0
						}, null, 8, He), [[_, M.value]]),
						I.value ? (m(), u("span", Ue, g(I.value), 1)) : l("", !0)
					]),
					p(ce, {
						modelValue: N.value,
						"onUpdate:modelValue": t[3] ||= (e) => N.value = e,
						label: "Admin"
					}, null, 8, ["modelValue"])
				], 32)]),
				_: 1
			}, 8, ["modelValue", "title"]),
			p(o, {
				"model-value": L.value !== null,
				title: "Delete user",
				size: "sm",
				"onUpdate:modelValue": t[6] ||= (e) => L.value = null
			}, {
				footer: v(() => [p(a, {
					variant: "ghost",
					size: "sm",
					onClick: t[5] ||= (e) => L.value = null
				}, {
					default: v(() => [...t[45] ||= [f("Cancel", -1)]]),
					_: 1
				}), p(a, {
					variant: "danger",
					size: "sm",
					loading: on.value,
					onClick: sn
				}, {
					default: v(() => [...t[46] ||= [f("Delete", -1)]]),
					_: 1
				}, 8, ["loading"])]),
				default: v(() => [d("p", null, [
					t[43] ||= f(" Delete user ", -1),
					d("strong", null, g(L.value?.username), 1),
					t[44] ||= f("? This cannot be undone. ", -1)
				])]),
				_: 1
			}, 8, ["model-value"]),
			p(o, {
				"model-value": E.value !== null,
				title: "Disable user",
				size: "sm",
				"onUpdate:modelValue": t[8] ||= (e) => E.value = null
			}, {
				footer: v(() => [p(a, {
					variant: "ghost",
					size: "sm",
					onClick: t[7] ||= (e) => E.value = null
				}, {
					default: v(() => [...t[49] ||= [f("Cancel", -1)]]),
					_: 1
				}), p(a, {
					variant: "solid",
					size: "sm",
					onClick: Jt
				}, {
					default: v(() => [...t[50] ||= [f("Disable", -1)]]),
					_: 1
				})]),
				default: v(() => [d("p", null, [
					t[47] ||= f(" Disable ", -1),
					d("strong", null, g(E.value?.username), 1),
					t[48] ||= f("? They will be signed out and blocked from signing in until re-enabled. ", -1)
				])]),
				_: 1
			}, 8, ["model-value"]),
			p(o, {
				"model-value": D.value !== null,
				title: "Reject signup",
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
					onClick: Yt
				}, {
					default: v(() => [...t[54] ||= [f("Reject", -1)]]),
					_: 1
				})]),
				default: v(() => [d("p", null, [
					t[51] ||= f(" Reject ", -1),
					d("strong", null, g(D.value?.username), 1),
					t[52] ||= f("'s signup request? This removes the pending account. ", -1)
				])]),
				_: 1
			}, 8, ["model-value"]),
			p(o, {
				"model-value": R.value !== null,
				title: R.value ? `Reset password — ${R.value.username}` : "Reset password",
				"onUpdate:modelValue": un
			}, {
				footer: v(() => [p(a, {
					variant: "solid",
					size: "sm",
					onClick: un
				}, {
					default: v(() => [...t[59] ||= [f("Close", -1)]]),
					_: 1
				})]),
				default: v(() => [z.value ? (m(), u("div", We, [d("p", null, g(z.value.message), 1), d("label", Ge, [t[56] ||= d("span", { class: "admin-users__label" }, "New password", -1), d("div", Ke, [d("input", {
					value: z.value.new_password,
					type: "text",
					class: "admin-users__input",
					readonly: "",
					"aria-readonly": "true"
				}, null, 8, qe), p(a, {
					variant: "outline",
					size: "sm",
					onClick: dn
				}, {
					default: v(() => [...t[55] ||= [f("Copy", -1)]]),
					_: 1
				})])])])) : (m(), u("p", Je, [
					t[57] ||= f(" Resetting password for ", -1),
					d("strong", null, g(R.value?.username), 1),
					t[58] ||= f("… ", -1)
				]))]),
				_: 1
			}, 8, ["model-value", "title"]),
			p(o, {
				modelValue: mn.value,
				"onUpdate:modelValue": t[15] ||= (e) => mn.value = e,
				title: pn.value,
				size: "lg"
			}, {
				default: v(() => [fn.value ? (m(), u("div", Ye, [p(le, {
					variant: "text",
					lines: 4
				})])) : (m(), u(fe, { key: 1 }, [
					d("div", Xe, [p(a, {
						variant: "outline",
						size: "sm",
						"left-icon": "plus",
						disabled: hn.value,
						"aria-label": "Add profile",
						onClick: xn
					}, {
						default: v(() => [f(" Add profile" + g(hn.value ? " (max 5)" : ""), 1)]),
						_: 1
					}, 8, ["disabled"])]),
					V.value.length === 0 ? (m(), c(ue, {
						key: 0,
						icon: "user",
						title: "No profiles yet"
					})) : (m(), u("div", Ze, [d("table", Qe, [t[65] ||= d("thead", null, [d("tr", null, [
						d("th", { scope: "col" }, "Name"),
						d("th", { scope: "col" }, "Rating"),
						d("th", { scope: "col" }, "PIN"),
						d("th", {
							scope: "col",
							class: "admin-users__actions-col"
						}, "Actions")
					])], -1), d("tbody", null, [(m(!0), u(fe, null, ge(V.value, (e) => (m(), u("tr", { key: e.id }, [
						d("td", null, g(e.name), 1),
						d("td", null, [p(ie, { tone: "info" }, {
							default: v(() => [f(g(_e(ee)(e)), 1)]),
							_: 2
						}, 1024)]),
						d("td", null, [p(ie, { tone: e.pin_hash === null ? "neutral" : "success" }, {
							default: v(() => [f(g(e.pin_hash === null ? "No PIN" : "Has PIN"), 1)]),
							_: 2
						}, 1032, ["tone"])]),
						d("td", null, [d("div", $e, [
							p(a, {
								variant: "ghost",
								size: "sm",
								"aria-label": `Edit profile ${e.name}`,
								onClick: (t) => Sn(e)
							}, {
								default: v(() => [...t[60] ||= [f(" Edit ", -1)]]),
								_: 1
							}, 8, ["aria-label", "onClick"]),
							p(a, {
								variant: "ghost",
								size: "sm",
								"aria-label": `Set PIN for ${e.name}`,
								onClick: (t) => On(e)
							}, {
								default: v(() => [...t[61] ||= [f(" Set PIN ", -1)]]),
								_: 1
							}, 8, ["aria-label", "onClick"]),
							e.pin_hash === null ? l("", !0) : (m(), c(a, {
								key: 0,
								variant: "ghost",
								size: "sm",
								"aria-label": `Clear PIN for ${e.name}`,
								onClick: (t) => jn(e)
							}, {
								default: v(() => [...t[62] ||= [f(" Clear PIN ", -1)]]),
								_: 1
							}, 8, ["aria-label", "onClick"])),
							p(a, {
								variant: "ghost",
								size: "sm",
								"data-testid": "users-parental",
								"aria-label": `Parental controls for ${e.name}`,
								onClick: (t) => Rt(e)
							}, {
								default: v(() => [...t[63] ||= [f(" Controls ", -1)]]),
								_: 1
							}, 8, ["aria-label", "onClick"]),
							p(a, {
								variant: "ghost",
								size: "sm",
								"aria-label": `Delete profile ${e.name}`,
								onClick: (t) => K.value = e
							}, {
								default: v(() => [...t[64] ||= [f(" Delete ", -1)]]),
								_: 1
							}, 8, ["aria-label", "onClick"])
						])])
					]))), 128))])])])),
					yn.value ? (m(), u("div", et, [d("h3", tt, g(H.value ? "Edit profile" : "Add profile"), 1), d("form", {
						class: "admin-users__form",
						onSubmit: ye(wn, ["prevent"])
					}, [
						d("label", nt, [
							t[66] ||= d("span", { class: "admin-users__label" }, "Name", -1),
							y(d("input", {
								"onUpdate:modelValue": t[11] ||= (e) => U.value = e,
								type: "text",
								class: "admin-users__input",
								autocomplete: "off",
								"aria-invalid": G.value ? "true" : void 0
							}, null, 8, rt), [[_, U.value]]),
							G.value ? (m(), u("span", it, g(G.value), 1)) : l("", !0)
						]),
						d("label", at, [t[67] ||= d("span", { class: "admin-users__label" }, "Rating", -1), p(se, {
							"model-value": W.value,
							options: zt.value,
							label: "Rating",
							"onUpdate:modelValue": t[12] ||= (e) => W.value = String(e)
						}, null, 8, ["model-value", "options"])]),
						d("div", ot, [p(a, {
							variant: "ghost",
							size: "sm",
							onClick: Cn
						}, {
							default: v(() => [...t[68] ||= [f("Cancel", -1)]]),
							_: 1
						}), p(a, {
							type: "submit",
							variant: "solid",
							size: "sm",
							loading: bn.value
						}, {
							default: v(() => [f(g(H.value ? "Save" : "Create"), 1)]),
							_: 1
						}, 8, ["loading"])])
					], 32)])) : l("", !0),
					K.value ? (m(), u("div", st, [d("p", null, [
						t[69] ||= f(" Delete profile ", -1),
						d("strong", null, g(K.value.name), 1),
						t[70] ||= f("? This cannot be undone. ", -1)
					]), d("div", ct, [p(a, {
						variant: "ghost",
						size: "sm",
						onClick: t[13] ||= (e) => K.value = null
					}, {
						default: v(() => [...t[71] ||= [f("Cancel", -1)]]),
						_: 1
					}), p(a, {
						variant: "danger",
						size: "sm",
						onClick: Tn
					}, {
						default: v(() => [...t[72] ||= [f("Delete", -1)]]),
						_: 1
					})])])) : l("", !0),
					En.value ? (m(), u("div", lt, [d("h3", ut, "Set PIN — " + g(En.value.name), 1), d("form", {
						class: "admin-users__form",
						onSubmit: ye(An, ["prevent"])
					}, [d("label", dt, [
						t[73] ||= d("span", { class: "admin-users__label" }, "PIN (4 or 6 digits)", -1),
						y(d("input", {
							"onUpdate:modelValue": t[14] ||= (e) => q.value = e,
							type: "password",
							class: "admin-users__input",
							inputmode: "numeric",
							autocomplete: "new-password",
							"data-lpignore": "true",
							"data-1p-ignore": "",
							"data-bwignore": "",
							"data-form-type": "other",
							placeholder: "1234 or 123456",
							"aria-invalid": J.value ? "true" : void 0
						}, null, 8, ft), [[_, q.value]]),
						J.value ? (m(), u("span", pt, g(J.value), 1)) : l("", !0)
					]), d("div", mt, [p(a, {
						variant: "ghost",
						size: "sm",
						onClick: kn
					}, {
						default: v(() => [...t[74] ||= [f("Cancel", -1)]]),
						_: 1
					}), p(a, {
						type: "submit",
						variant: "solid",
						size: "sm",
						loading: Dn.value
					}, {
						default: v(() => [...t[75] ||= [f("Set PIN", -1)]]),
						_: 1
					}, 8, ["loading"])])], 32)])) : l("", !0)
				], 64))]),
				_: 1
			}, 8, ["modelValue", "title"]),
			p(o, {
				modelValue: Vn.value,
				"onUpdate:modelValue": t[20] ||= (e) => Vn.value = e,
				title: Bn.value
			}, {
				footer: v(() => [p(a, {
					variant: "ghost",
					size: "sm",
					onClick: qn
				}, {
					default: v(() => [...t[88] ||= [f("Cancel", -1)]]),
					_: 1
				}), p(a, {
					type: "submit",
					form: "admin-relay-form",
					variant: "solid",
					size: "sm",
					loading: Pn.value,
					disabled: !X.value
				}, {
					default: v(() => [...t[89] ||= [f(" Save ", -1)]]),
					_: 1
				}, 8, ["loading", "disabled"])]),
				default: v(() => [Nn.value ? (m(), u("div", ht, [p(le, {
					variant: "text",
					lines: 4
				})])) : X.value ? (m(), u("form", {
					key: 1,
					id: "admin-relay-form",
					class: "admin-users__relay",
					onSubmit: ye(Jn, ["prevent"])
				}, [d("div", gt, [
					t[77] ||= d("h3", { class: "admin-users__subform-title" }, "Bandwidth throttle", -1),
					t[78] ||= d("p", { class: "admin-users__relay-note" }, [
						f(" A hard cap on the relay stream rate (not a monthly total). The default is 3 Mbps; "),
						d("strong", null, "Unlimited"),
						f(" turns the throttle off for this user. ")
					], -1),
					d("label", _t, [t[76] ||= d("span", { class: "admin-users__label" }, "Throttle", -1), p(se, {
						"model-value": Fn.value,
						options: Mn.value,
						label: "Throttle",
						"onUpdate:modelValue": t[16] ||= (e) => Fn.value = Number(e)
					}, null, 8, ["model-value", "options"])])
				]), d("div", vt, [
					t[87] ||= d("h3", { class: "admin-users__subform-title" }, "Monthly quota", -1),
					d("p", yt, [
						t[79] ||= f(" Per-calendar-month byte caps and a concurrent-stream cap. Enter ", -1),
						t[80] ||= d("strong", null, "0", -1),
						t[81] ||= f(" for unlimited. Used this period: ", -1),
						d("strong", null, g(Gn(X.value.bytes_in)), 1),
						t[82] ||= f(" down / ", -1),
						d("strong", null, g(Gn(X.value.bytes_out)), 1),
						t[83] ||= f(" up. ", -1)
					]),
					d("label", bt, [
						t[84] ||= d("span", { class: "admin-users__label" }, "Download cap (GiB, 0 = unlimited)", -1),
						y(d("input", {
							"onUpdate:modelValue": t[17] ||= (e) => Z.value = e,
							type: "number",
							min: "0",
							step: "0.1",
							class: "admin-users__input",
							inputmode: "decimal",
							"aria-invalid": In.value ? "true" : void 0
						}, null, 8, xt), [[_, Z.value]]),
						In.value ? (m(), u("span", St, g(In.value), 1)) : l("", !0)
					]),
					d("label", Ct, [
						t[85] ||= d("span", { class: "admin-users__label" }, "Upload cap (GiB, 0 = unlimited)", -1),
						y(d("input", {
							"onUpdate:modelValue": t[18] ||= (e) => Q.value = e,
							type: "number",
							min: "0",
							step: "0.1",
							class: "admin-users__input",
							inputmode: "decimal",
							"aria-invalid": Ln.value ? "true" : void 0
						}, null, 8, wt), [[_, Q.value]]),
						Ln.value ? (m(), u("span", Tt, g(Ln.value), 1)) : l("", !0)
					]),
					d("label", Et, [
						t[86] ||= d("span", { class: "admin-users__label" }, "Max concurrent streams (0 = unlimited)", -1),
						y(d("input", {
							"onUpdate:modelValue": t[19] ||= (e) => $.value = e,
							type: "number",
							min: "0",
							max: "1000",
							step: "1",
							class: "admin-users__input",
							inputmode: "numeric",
							"aria-invalid": Rn.value ? "true" : void 0
						}, null, 8, Dt), [[_, $.value]]),
						Rn.value ? (m(), u("span", Ot, g(Rn.value), 1)) : l("", !0)
					])
				])], 32)) : l("", !0)]),
				_: 1
			}, 8, ["modelValue", "title"])
		]));
	}
}), [["__scopeId", "data-v-0890cfe4"]]);
export { Nt as default };

//# sourceMappingURL=UsersPage-MmXO3gSJ.js.map