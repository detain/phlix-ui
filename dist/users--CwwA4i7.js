import { R as e, u as t } from "./client-xVUBlPak.js";
import { i as n, o as r, s as i, t as a } from "./boundaries-Cu77OdsC.js";
// src/api/admin/users.ts
function o(e) {
	return i(e) ? {
		...e,
		is_admin: t(e.is_admin)
	} : null;
}
var s = 3e6, c = [
	{
		value: 0,
		label: "Unlimited"
	},
	{
		value: 1e6,
		label: "1 Mbps"
	},
	{
		value: 3e6,
		label: "3 Mbps"
	},
	{
		value: 5e6,
		label: "5 Mbps"
	},
	{
		value: 1e7,
		label: "10 Mbps"
	},
	{
		value: 2e7,
		label: "20 Mbps"
	},
	{
		value: 5e7,
		label: "50 Mbps"
	}
], l = c.map((e) => e.value);
function u(e) {
	return typeof e == "number" && Number.isFinite(e) ? e : typeof e == "string" && e.trim() !== "" && Number.isFinite(Number(e)) ? Number(e) : 0;
}
function d(e) {
	return {
		user_id: typeof e.user_id == "string" ? e.user_id : String(e.user_id ?? ""),
		bytes_in: u(e.bytes_in),
		bytes_out: u(e.bytes_out),
		quota_bytes_in: u(e.quota_bytes_in),
		quota_bytes_out: u(e.quota_bytes_out),
		max_concurrent_streams: u(e.max_concurrent_streams),
		throttle_bps: u(e.throttle_bps)
	};
}
function f(e) {
	if (!i(e)) return null;
	let t = { ...e };
	if (!Object.hasOwn(e, "settings")) return t;
	let a = n(e.settings), o = a.content_rating;
	if (typeof o != "string" || o === "") return delete t.settings, t;
	let s = {
		...a,
		content_rating: o,
		pin_required_for_admin: a.pin_required_for_admin === !0,
		max_daily_watch_time: p(a.max_daily_watch_time),
		allow_unrated: a.allow_unrated === !0
	};
	for (let e of ["allowed_genres", "blocked_genres"]) Object.hasOwn(a, e) && (s[e] = r(a[e]));
	return t.settings = s, t;
}
function p(e) {
	return typeof e == "number" && Number.isFinite(e) ? e : typeof e == "string" && e.trim() !== "" && Number.isFinite(Number(e)) ? Number(e) : 0;
}
var m = [
	"G",
	"PG",
	"PG-13",
	"R",
	"NC-17",
	"X",
	"UNRATED",
	"TV-Y",
	"TV-G",
	"TV-Y7",
	"TV-PG",
	"TV-14",
	"TV-MA"
], h = {
	G: "G — General Audiences (Movies)",
	PG: "PG — Parental Guidance (Movies)",
	"PG-13": "PG-13 — Parents Strongly Cautioned (Movies)",
	R: "R — Restricted (Movies)",
	"NC-17": "NC-17 — No One 17 & Under (Movies)",
	X: "X — Adult (Movies)",
	UNRATED: "UNRATED — Unrated Content",
	"TV-Y": "TV-Y — All Children (TV)",
	"TV-G": "TV-G — General Audience (TV)",
	"TV-Y7": "TV-Y7 — Older Children (TV)",
	"TV-PG": "TV-PG — Parental Guidance (TV)",
	"TV-14": "TV-14 — Parents Strongly Cautioned (TV)",
	"TV-MA": "TV-MA — Mature Audience (TV)"
}, g = {
	G: 0,
	"TV-Y": 0,
	"TV-G": 0,
	"TV-Y7": 1,
	PG: 2,
	"TV-PG": 2,
	"PG-13": 3,
	"TV-14": 3,
	R: 4,
	"TV-MA": 4,
	"NC-17": 5,
	X: 6,
	UNRATED: 7
}, _ = m.length - 1, v = m.map((e) => ({
	value: e,
	label: h[e]
}));
function y(e) {
	let t = m.indexOf(e);
	if (t === -1) throw Error(`Unknown content rating "${String(e)}" — expected one of: ${m.join(", ")}`);
	return t;
}
var b = {
	NR: "UNRATED",
	"NOT RATED": "UNRATED",
	UR: "UNRATED",
	"TV-Y7-FV": "TV-Y7"
};
function x(e) {
	if (typeof e != "string") return null;
	let t = e.trim().toUpperCase();
	if (t === "") return null;
	let n = Object.prototype.hasOwnProperty.call(b, t) ? b[t] : t;
	return Object.prototype.hasOwnProperty.call(h, n) ? n : null;
}
function S(e) {
	return x(e.settings?.content_rating);
}
function C(e) {
	let t = S(e);
	return t ? h[t] : "Unknown";
}
function w(e) {
	return i(e) ? {
		...e,
		is_active: t(e.is_active),
		is_admin: t(e.is_admin)
	} : null;
}
var T = "profile.last_profile", E = "This is your last profile, so it cannot be deleted", D = {
	blocked: !0,
	allowed: !0
};
function O(e) {
	if (!i(e)) return null;
	let n = p(e.id);
	if (n === 0 && !Object.hasOwn(e, "id")) return null;
	let a = { ...e };
	a.id = n, a.days_of_week = r(e.days_of_week), a.is_active = t(e.is_active), Object.hasOwn(e, "profile_id") && (a.profile_id = typeof e.profile_id == "string" ? e.profile_id : String(e.profile_id));
	for (let t of [
		"name",
		"start_time",
		"end_time"
	]) typeof e[t] != "string" && (a[t] = "");
	return a;
}
function k(e) {
	if (!i(e)) return null;
	let t = e.tag_type;
	if (typeof t != "string" || !Object.prototype.hasOwnProperty.call(D, t)) return null;
	let n = p(e.id);
	if (n === 0 && !Object.hasOwn(e, "id")) return null;
	let r = { ...e };
	return r.id = n, r.tag = typeof e.tag == "string" ? e.tag : "", r.tag_type = t, Object.hasOwn(e, "profile_id") && (r.profile_id = typeof e.profile_id == "string" ? e.profile_id : String(e.profile_id)), r;
}
function A(e) {
	if (typeof e != "object" || !e || Array.isArray(e)) return null;
	let t = e.stream_limits;
	return typeof t != "object" || !t || Array.isArray(t) ? null : t;
}
function j(e, t) {
	if (typeof e == "number") return Number.isFinite(e) && e >= 0 ? Math.floor(e) : t;
	if (typeof e == "string" && e.trim() !== "") {
		let n = Number(e);
		return Number.isFinite(n) && n >= 0 ? Math.floor(n) : t;
	}
	return t;
}
var M = class {
	constructor(t) {
		e(this, "client", void 0), this.client = t;
	}
	async list(e) {
		let t = e?.status ? `?status=${encodeURIComponent(e.status)}` : "", { users: n } = await this.client.get(`/api/v1/admin/users${t}`);
		return a(n).map(o).filter((e) => e !== null);
	}
	async listPage(e) {
		let t = [];
		e.status && t.push(`status=${encodeURIComponent(e.status)}`), t.push(`limit=${e.limit}`, `offset=${e.offset}`);
		let n = await this.client.get(`/api/v1/admin/users?${t.join("&")}`), r = a(n.users).map(o).filter((e) => e !== null);
		return {
			users: r,
			pagination: {
				limit: j(n.pagination?.limit, e.limit),
				offset: j(n.pagination?.offset, e.offset),
				total: j(n.pagination?.total, e.offset + r.length),
				count: j(n.pagination?.count, r.length)
			}
		};
	}
	approve(e) {
		return this.client.post(`/api/v1/admin/users/${encodeURIComponent(e)}/approve`);
	}
	disable(e) {
		return this.client.post(`/api/v1/admin/users/${encodeURIComponent(e)}/disable`);
	}
	reject(e) {
		return this.client.post(`/api/v1/admin/users/${encodeURIComponent(e)}/reject`);
	}
	async get(e) {
		let { user: t } = await this.client.get(`/api/v1/admin/users/${encodeURIComponent(e)}`);
		return o(t) ?? {
			id: String(e),
			username: "",
			email: "",
			is_admin: !1,
			created_at: "",
			updated_at: ""
		};
	}
	create(e) {
		return this.client.post("/api/v1/admin/users", e);
	}
	update(e, t) {
		return this.client.put(`/api/v1/admin/users/${encodeURIComponent(e)}`, t);
	}
	remove(e) {
		return this.client.delete(`/api/v1/admin/users/${encodeURIComponent(e)}`);
	}
	setAdmin(e, t) {
		return this.client.post(`/api/v1/admin/users/${encodeURIComponent(e)}/set-admin`, { is_admin: t });
	}
	resetPassword(e) {
		return this.client.post(`/api/v1/admin/users/${encodeURIComponent(e)}/reset-password`);
	}
	async getBandwidth(e) {
		return d(await this.client.get(`/api/v1/admin/users/${encodeURIComponent(e)}/bandwidth`) ?? {});
	}
	async setThrottle(e, t) {
		return d(await this.client.put(`/api/v1/admin/users/${encodeURIComponent(e)}/throttle`, { throttle_bps: t }) ?? {});
	}
	async setQuota(e, t) {
		return d(await this.client.put(`/api/v1/admin/users/${encodeURIComponent(e)}/quota`, t) ?? {});
	}
	async listProfiles(e) {
		let { profiles: t } = await this.client.get(`/api/v1/admin/users/${encodeURIComponent(e)}/profiles`);
		return a(t).map(f).filter((e) => e !== null);
	}
	createProfile(e, t) {
		return this.client.post(`/api/v1/admin/users/${encodeURIComponent(e)}/profiles`, {
			name: t.name,
			rating: y(t.rating)
		});
	}
	async getProfile(e) {
		let { profile: t } = await this.client.get(`/api/v1/admin/profiles/${encodeURIComponent(e)}`);
		return f(t) ?? {
			id: "",
			user_id: "",
			name: "",
			pin_hash: null,
			created_at: ""
		};
	}
	updateProfile(e, t) {
		let n = {};
		return t.name !== void 0 && (n.name = t.name), t.rating !== void 0 && (n.rating = y(t.rating)), this.client.put(`/api/v1/admin/profiles/${encodeURIComponent(e)}`, n);
	}
	removeProfile(e) {
		return this.client.delete(`/api/v1/admin/profiles/${encodeURIComponent(e)}`);
	}
	setPin(e, t) {
		return this.client.post(`/api/v1/admin/profiles/${encodeURIComponent(e)}/pin`, { pin: t });
	}
	clearPin(e) {
		return this.client.delete(`/api/v1/admin/profiles/${encodeURIComponent(e)}/pin`);
	}
	async listOwnProfiles() {
		let { profiles: e } = await this.client.get("/api/v1/profiles");
		return a(e).map(w).filter((e) => e !== null);
	}
	switchProfile(e) {
		return this.client.post(`/api/v1/profiles/${encodeURIComponent(e)}/switch`);
	}
	createOwnProfile(e) {
		return this.client.post("/api/v1/profiles", e);
	}
	updateOwnProfile(e, t) {
		return this.client.put(`/api/v1/profiles/${encodeURIComponent(e)}`, t);
	}
	removeOwnProfile(e) {
		return this.client.delete(`/api/v1/profiles/${encodeURIComponent(e)}`);
	}
	async profileSchedules(e) {
		let { schedules: t } = await this.client.get(`/api/v1/admin/profiles/${encodeURIComponent(e)}/schedules`);
		return a(t).map(O).filter((e) => e !== null);
	}
	createProfileSchedule(e, t, n, r, i, a) {
		return this.client.post(`/api/v1/admin/profiles/${encodeURIComponent(e)}/schedules`, {
			name: t,
			start_time: n,
			end_time: r,
			days_of_week: i,
			is_active: a
		});
	}
	updateProfileSchedule(e, t, n, r, i, a, o) {
		return this.client.put(`/api/v1/admin/profiles/${encodeURIComponent(e)}/schedules/${encodeURIComponent(t)}`, {
			name: n,
			start_time: r,
			end_time: i,
			days_of_week: a,
			is_active: o
		});
	}
	deleteProfileSchedule(e, t) {
		return this.client.delete(`/api/v1/admin/profiles/${encodeURIComponent(e)}/schedules/${encodeURIComponent(t)}`);
	}
	async profileTags(e) {
		let { tags: t } = await this.client.get(`/api/v1/admin/profiles/${encodeURIComponent(e)}/tags`);
		return a(t).map(k).filter((e) => e !== null);
	}
	addProfileTag(e, t, n) {
		return this.client.post(`/api/v1/admin/profiles/${encodeURIComponent(e)}/tags`, {
			tag: t,
			tag_type: n
		});
	}
	deleteProfileTag(e, t) {
		return this.client.delete(`/api/v1/admin/profiles/${encodeURIComponent(e)}/tags/${encodeURIComponent(t)}`);
	}
	async profileStreamLimits(e) {
		return A(await this.client.get(`/api/v1/admin/profiles/${encodeURIComponent(e)}/stream-limits`));
	}
	async updateProfileStreamLimits(e, t, n) {
		let r = await this.client.put(`/api/v1/admin/profiles/${encodeURIComponent(e)}/stream-limits`, {
			max_concurrent_streams: t,
			max_total_bandwidth_kbps: n
		}), i = typeof r == "object" && r && typeof r.message == "string" ? r.message : "";
		return {
			stream_limits: A(r),
			message: i
		};
	}
};
export { h as a, g as c, c as d, x as f, S as h, E as i, m as l, y as m, s as n, _ as o, C as p, T as r, v as s, M as t, l as u };

//# sourceMappingURL=users--CwwA4i7.js.map