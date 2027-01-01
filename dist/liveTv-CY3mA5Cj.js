import { R as e, u as t } from "./client-BX-_lJa2.js";
import { i as n, s as r, t as i } from "./boundaries-Cu77OdsC.js";
// src/api/admin/liveTv.ts
function a(e, t = 0) {
	return typeof e == "number" && Number.isFinite(e) ? e : typeof e == "string" && e.trim() !== "" && Number.isFinite(Number(e)) ? Number(e) : t;
}
function o(e) {
	return typeof e == "string" ? e : void 0;
}
function s(e) {
	if (!r(e)) return null;
	let n = e.capabilities, i = a(e.port), s = {
		tuner_id: typeof e.tuner_id == "string" ? e.tuner_id : String(e.id ?? ""),
		type: typeof e.type == "string" ? e.type : "",
		name: typeof e.name == "string" ? e.name : "",
		host: typeof e.host == "string" ? e.host : "",
		port: i,
		enabled: t(e.enabled)
	}, c = e.id;
	(typeof c == "string" || typeof c == "number") && (s.id = c);
	let l = o(e.device_id);
	l !== void 0 && (s.device_id = l);
	let u = o(e.last_seen);
	u !== void 0 && (s.last_seen = u);
	let d = o(e.status);
	d !== void 0 && (s.status = d), Array.isArray(n) && (s.capabilities = n.filter((e) => typeof e == "string"));
	let f = o(e.discovered_at);
	return f !== void 0 && (s.discovered_at = f), s;
}
function c(e) {
	if (!r(e)) return null;
	let n = {
		id: typeof e.id == "string" ? e.id : String(e.id ?? ""),
		name: typeof e.name == "string" ? e.name : "",
		number: typeof e.number == "string" ? e.number : String(e.number ?? ""),
		enabled: t(e.enabled)
	}, i = o(e.tuner_id);
	i !== void 0 && (n.tuner_id = i);
	let s = o(e.callsign);
	s !== void 0 && (n.callsign = s);
	let c = o(e.transport);
	c !== void 0 && (n.transport = c), e.frequency !== void 0 && (n.frequency = a(e.frequency));
	let l = o(e.modulation);
	l !== void 0 && (n.modulation = l);
	let u = o(e.created_at);
	return u !== void 0 && (n.created_at = u), n;
}
function l(e) {
	if (!r(e)) return null;
	let t = {
		id: typeof e.id == "string" ? e.id : String(e.id ?? ""),
		title: typeof e.title == "string" ? e.title : "",
		start_time: a(e.start_time),
		end_time: a(e.end_time)
	}, n = o(e.channel_id);
	n !== void 0 && (t.channel_id = n);
	let i = o(e.description);
	i !== void 0 && (t.description = i), e.season !== void 0 && (t.season = a(e.season)), e.episode !== void 0 && (t.episode = a(e.episode)), e.year !== void 0 && (t.year = a(e.year));
	let s = o(e.rating);
	s !== void 0 && (t.rating = s);
	let c = o(e.poster);
	return c !== void 0 && (t.poster = c), t;
}
function u(e) {
	if (!r(e)) return null;
	let t = {
		id: typeof e.id == "string" ? e.id : String(e.id ?? ""),
		channel_id: typeof e.channel_id == "string" ? e.channel_id : "",
		start_time: a(e.start_time),
		end_time: a(e.end_time)
	}, n = o(e.channel_name);
	n !== void 0 && (t.channel_name = n);
	let i = o(e.program_title);
	i !== void 0 && (t.program_title = i);
	let s = o(e.status);
	s !== void 0 && (t.status = s);
	let c = o(e.file_path);
	c !== void 0 && (t.file_path = c), e.size !== void 0 && (t.size = a(e.size));
	let l = o(e.series_rule_id);
	return l !== void 0 && (t.series_rule_id = l), t;
}
function d(e) {
	if (!r(e)) return null;
	let n = {
		id: typeof e.id == "string" ? e.id : String(e.id ?? ""),
		title_pattern: typeof e.title_pattern == "string" ? e.title_pattern : "",
		enabled: t(e.enabled)
	}, i = o(e.channel_id);
	i !== void 0 && (n.channel_id = i);
	let s = o(e.keep_until);
	s !== void 0 && (n.keep_until = s), e.priority !== void 0 && (n.priority = a(e.priority));
	let c = o(e.created_at);
	return c !== void 0 && (n.created_at = c), n;
}
function f(e, t) {
	return i(e).map(t).filter((e) => e !== null);
}
function p(e, t, r) {
	return t(n(e)) ?? r;
}
var m = {
	tuner_id: "",
	type: "",
	name: "",
	host: "",
	port: 0,
	enabled: !1
}, h = {
	id: "",
	name: "",
	number: "",
	enabled: !1
}, g = {
	id: "",
	title: "",
	start_time: 0,
	end_time: 0
}, _ = {
	id: "",
	channel_id: "",
	start_time: 0,
	end_time: 0
}, v = {
	id: "",
	title_pattern: "",
	enabled: !1
}, y = class {
	constructor(t) {
		e(this, "client", void 0), this.client = t;
	}
	async listTuners() {
		let { tuners: e } = await this.client.get("/api/v1/admin/livetv/tuners");
		return f(e, s);
	}
	async getTuner(e) {
		let { tuner: t } = await this.client.get(`/api/v1/admin/livetv/tuners/${encodeURIComponent(e)}`);
		return p(t, s, m);
	}
	async scanTuners() {
		let { tuners: e } = await this.client.get("/api/v1/admin/livetv/tuners/scan");
		return f(e, s);
	}
	async updateTuner(e, t) {
		let { tuner: n } = await this.client.put(`/api/v1/admin/livetv/tuners/${encodeURIComponent(e)}`, t);
		return p(n, s, m);
	}
	deleteTuner(e) {
		return this.client.delete(`/api/v1/admin/livetv/tuners/${encodeURIComponent(e)}`);
	}
	async listChannels() {
		let { channels: e } = await this.client.get("/api/v1/admin/livetv/channels");
		return f(e, c);
	}
	async getChannel(e) {
		let { channel: t } = await this.client.get(`/api/v1/admin/livetv/channels/${encodeURIComponent(e)}`);
		return p(t, c, h);
	}
	async listGuide(e) {
		let t = {};
		e?.channel_id && (t.channel_id = e.channel_id), e?.from !== void 0 && (t.from = String(e.from)), e?.to !== void 0 && (t.to = String(e.to));
		let { programs: n } = await this.client.get("/api/v1/admin/livetv/guide", t);
		return f(n, l);
	}
	async getProgram(e) {
		let { program: t } = await this.client.get(`/api/v1/admin/livetv/guide/programs/${encodeURIComponent(e)}`);
		return p(t, l, g);
	}
	async refreshGuide(e) {
		let { programs: t } = await this.client.post("/api/v1/admin/livetv/guide/refresh", e === void 0 ? void 0 : { days_ahead: e });
		return typeof t == "number" ? t : 0;
	}
	async listRecordings(e) {
		let t = {};
		e?.status && (t.status = e.status);
		let { recordings: n } = await this.client.get("/api/v1/admin/livetv/recordings", t);
		return f(n, u);
	}
	async getRecording(e) {
		let { recording: t } = await this.client.get(`/api/v1/admin/livetv/recordings/${encodeURIComponent(e)}`);
		return p(t, u, _);
	}
	async createRecording(e) {
		let { recording: t } = await this.client.post("/api/v1/admin/livetv/recordings", e);
		return p(t, u, _);
	}
	deleteRecording(e) {
		return this.client.delete(`/api/v1/admin/livetv/recordings/${encodeURIComponent(e)}`);
	}
	async listUpcoming(e = 10) {
		let { recordings: t } = await this.client.get("/api/v1/admin/livetv/recordings/upcoming", { limit: String(e) });
		return f(t, u);
	}
	async listBySeries(e) {
		let { recordings: t } = await this.client.get(`/api/v1/admin/livetv/recordings/series/${encodeURIComponent(e)}`);
		return f(t, u);
	}
	async listSeriesRules() {
		let { rules: e } = await this.client.get("/api/v1/admin/livetv/series-rules");
		return f(e, d);
	}
	async getSeriesRule(e) {
		let { rule: t } = await this.client.get(`/api/v1/admin/livetv/series-rules/${encodeURIComponent(e)}`);
		return p(t, d, v);
	}
	async createSeriesRule(e) {
		let { rule: t } = await this.client.post("/api/v1/admin/livetv/series-rules", e);
		return p(t, d, v);
	}
	async updateSeriesRule(e, t) {
		let { rule: n } = await this.client.put(`/api/v1/admin/livetv/series-rules/${encodeURIComponent(e)}`, t);
		return p(n, d, v);
	}
	deleteSeriesRule(e) {
		return this.client.delete(`/api/v1/admin/livetv/series-rules/${encodeURIComponent(e)}`);
	}
};
export { y as t };

//# sourceMappingURL=liveTv-CY3mA5Cj.js.map