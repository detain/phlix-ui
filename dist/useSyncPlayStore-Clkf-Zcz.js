import { defineStore as e } from "pinia";
import { computed as t, inject as n, ref as r } from "vue";
import { N as i, R as a, g as o, o as s, t as c } from "./client-56H697Xo.js";
import { n as l } from "./useMessages-DsjD9pAf.js";
import { t as u } from "./playerErrors-BQWfD8qt.js";
import { r as d } from "./useAuthStore-Be9TVDhE.js";
// src/api/socketHint.ts
var f = {
	wsUrl: null,
	wsPath: null
}, p = /^wss?:\/\/[^/?#@]+$/i, m = /^\/[^?#]*$/;
function h(e) {
	if (typeof e != "object" || !e) return f;
	let t = e;
	if (typeof t.wsUrl != "string" || !p.test(t.wsUrl)) return f;
	let n = typeof t.wsPath == "string" && m.test(t.wsPath) ? t.wsPath.replace(/\/+$/, "") : null;
	return {
		wsUrl: t.wsUrl,
		wsPath: n
	};
}
function g() {
	return typeof window > "u" ? f : h(window.__PHLIX__);
}
// node_modules/@phlix/syncplay/dist/phlix-syncplay.js
var _ = {
	GROUP_CREATE: "syncplay_group_create",
	GROUP_JOIN: "syncplay_group_join",
	GROUP_LEAVE: "syncplay_group_leave",
	GROUP_STATE: "syncplay_group_state",
	GROUP_LIST: "syncplay_group_list",
	PLAYBACK_PLAY: "syncplay_playback_play",
	PLAYBACK_PAUSE: "syncplay_playback_pause",
	PLAYBACK_SEEK: "syncplay_playback_seek",
	PLAYBACK_QUEUE: "syncplay_playback_queue",
	PLAYBACK_SYNC: "syncplay_playback_sync",
	CHAT: "syncplay_chat",
	TYPING: "syncplay_typing",
	HOST_TRANSFER: "syncplay_host_transfer",
	HOST_ELECT: "syncplay_host_elect",
	TIME_PING: "syncplay_time_ping",
	TIME_PONG: "syncplay_time_pong",
	TIME_SYNC: "syncplay_time_sync",
	ERROR: "syncplay_error",
	INFO: "syncplay_info"
}, v = Object.freeze([
	_.GROUP_CREATE,
	_.GROUP_JOIN,
	_.GROUP_LEAVE,
	_.GROUP_STATE,
	_.GROUP_LIST,
	_.PLAYBACK_PLAY,
	_.PLAYBACK_PAUSE,
	_.PLAYBACK_SEEK,
	_.PLAYBACK_QUEUE,
	_.PLAYBACK_SYNC,
	_.CHAT,
	_.TYPING,
	_.HOST_TRANSFER,
	_.HOST_ELECT,
	_.TIME_PING,
	_.TIME_PONG,
	_.TIME_SYNC,
	_.ERROR,
	_.INFO
]);
function y(e) {
	"@babel/helpers - typeof";
	return y = typeof Symbol == "function" && typeof Symbol.iterator == "symbol" ? function(e) {
		return typeof e;
	} : function(e) {
		return e && typeof Symbol == "function" && e.constructor === Symbol && e !== Symbol.prototype ? "symbol" : typeof e;
	}, y(e);
}
function b(e, t) {
	if (y(e) != "object" || !e) return e;
	var n;
	if (typeof Symbol < "u" && (n = e[Symbol.toPrimitive]) !== void 0) {
		var r = n.call(e, t || "default");
		if (y(r) != "object") return r;
		throw TypeError("@@toPrimitive must return a primitive value.");
	}
	return (t === "string" ? String : Number)(e);
}
function x(e, t, n) {
	return (t = function(e) {
		var t = b(e, "string");
		return y(t) == "symbol" ? t : t + "";
	}(t)) in e ? Object.defineProperty(e, t, {
		value: n,
		enumerable: !0,
		configurable: !0,
		writable: !0
	}) : e[t] = n, e;
}
function S(e, t) {
	var n = Object.keys(e);
	if (Object.getOwnPropertySymbols) {
		var r = Object.getOwnPropertySymbols(e);
		t && (r = r.filter(function(t) {
			return Object.getOwnPropertyDescriptor(e, t).enumerable;
		})), n.push.apply(n, r);
	}
	return n;
}
function C(e) {
	for (var t = 1; t < arguments.length; t++) {
		var n = arguments[t] == null ? {} : arguments[t];
		t % 2 ? S(Object(n), !0).forEach(function(t) {
			x(e, t, n[t]);
		}) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(n)) : S(Object(n)).forEach(function(t) {
			Object.defineProperty(e, t, Object.getOwnPropertyDescriptor(n, t));
		});
	}
	return e;
}
function w(e, t, n) {
	return C(C({}, t), {}, {
		type: e,
		protocol_version: 1,
		timestamp: n()
	});
}
function T(e) {
	let t = e;
	if (typeof e == "string") try {
		t = JSON.parse(e);
	} catch {
		return null;
	}
	if (typeof t != "object" || !t || Array.isArray(t)) return null;
	let n = t;
	if (typeof n.type != "string") return null;
	let r = n.data, i = !("protocol_version" in n) && typeof r == "object" && r && !Array.isArray(r) ? (() => {
		let e = {};
		for (let t of Object.keys(n)) t !== "data" && Object.defineProperty(e, t, {
			value: n[t],
			enumerable: !0,
			writable: !0,
			configurable: !0
		});
		return C(C({}, r), e);
	})() : n;
	return E(i), i;
}
function E(e) {
	return typeof e.type == "string" && function(e) {
		return v.includes(e);
	}(e.type);
}
var ee = .1, te = .99, ne = 1.01, re = class {
	constructor(e) {
		x(this, "samples", []), x(this, "driftRate", 1), x(this, "now", void 0), x(this, "samplesVersion", 0), x(this, "cacheVersion", -1), x(this, "cachedOffset", 0), x(this, "cachedLatency", 0), x(this, "cachedIsStable", !1), this.now = e;
	}
	addSample(e, t, n, r) {
		let i = r - e - (n - t);
		if (i < 0 || i > 1e3) return !1;
		let a = i / 2, o = t - e - Math.trunc(a);
		return this.samples.push({
			offset: o,
			rtt: i,
			timestamp: this.now() / 1e3
		}), this.samples.length > 10 && this.samples.shift(), this.samplesVersion++, this.updateDriftRate(), !0;
	}
	ensureWindowCache() {
		this.cacheVersion !== this.samplesVersion && (this.cachedOffset = this.computeOffset(), this.cachedLatency = this.computeLatency(), this.cachedIsStable = this.computeIsStable(), this.cacheVersion = this.samplesVersion);
	}
	getOffset() {
		return this.ensureWindowCache(), this.cachedOffset;
	}
	computeOffset() {
		if (this.samples.length === 0) return 0;
		let e = this.samples.slice(-5), t = 0, n = 0;
		for (let r of e) {
			let e = 1 / Math.max(1, r.rtt);
			t += r.offset * e, n += e;
		}
		return n === 0 ? 0 : Math.round(t / n);
	}
	getLatency() {
		return this.ensureWindowCache(), this.cachedLatency;
	}
	computeLatency() {
		if (this.samples.length === 0) return 0;
		let e = this.samples.slice(-5), t = 0;
		for (let n of e) t += n.rtt / 2;
		return Math.trunc(t / Math.max(1, e.length));
	}
	isStable() {
		return this.ensureWindowCache(), this.cachedIsStable;
	}
	computeIsStable() {
		if (this.samples.length < 5) return !1;
		let e = this.samples.slice(-5).map((e) => e.offset), t = e.reduce((e, t) => e + t, 0) / e.length, n = 0;
		for (let r of e) {
			let e = r - t;
			n += e * e;
		}
		return n / e.length < 50;
	}
	updateDriftRate() {
		if (this.samples.length < 2) return;
		let e = this.samples.slice(-5);
		if (e.length < 2) return;
		let t = e[0], n = e[e.length - 1], r = n.timestamp - t.timestamp;
		if (r <= 0) return;
		let i = (n.offset - t.offset) / r;
		this.driftRate = 1 + ee * i / 1e3, this.driftRate = Math.min(ne, Math.max(te, this.driftRate));
	}
	getDriftRate() {
		return this.driftRate;
	}
	getSampleCount() {
		return this.samples.length;
	}
	getSynchronizedTime(e) {
		return e + this.getOffset();
	}
	getAdjustedPosition(e, t, n) {
		let r = this.getSynchronizedTime(n);
		return e + Math.max(0, r - t) * this.driftRate;
	}
	reset() {
		this.samples = [], this.driftRate = 1, this.samplesVersion++;
	}
	getSampleAgeMs() {
		let e = this.samples[this.samples.length - 1];
		return e === void 0 ? null : Math.max(0, this.now() - e.timestamp * 1e3);
	}
	getStatus() {
		return {
			offset: this.getOffset(),
			latency: this.getLatency(),
			driftRate: this.driftRate,
			isStable: this.isStable(),
			sampleCount: this.samples.length
		};
	}
}, D = 3e4;
function O(e, t) {
	if (e === null) return !0;
	let n = t - e;
	return !(n >= 0 && n <= 1e3);
}
function ie(e) {
	let { schedule: t, cancel: n, ping: r, now: i } = e;
	if (typeof t != "function" || typeof n != "function" || typeof r != "function" || typeof i != "function") throw TypeError("startPinger requires schedule, cancel, ping and now functions");
	let a = e.intervalMs ?? D;
	if (!Number.isInteger(a) || a < 1) throw RangeError(`startPinger intervalMs must be an integer >= 1, got ${String(a)}`);
	let o = !1, s = null, c = null, l = () => {
		if (o) return;
		let e = Math.trunc(i());
		O(c, e) && (c = e, r()), o || (s = t(l, a));
	};
	return l(), { stop() {
		if (o) return;
		o = !0;
		let e = s;
		s = null, e !== null && n(e);
	} };
}
var ae = 250, oe = 2e3, se = class e {
	constructor(t) {
		x(this, "send", void 0), x(this, "now", void 0), x(this, "memberId", void 0), x(this, "memberName", void 0), x(this, "options", void 0), x(this, "timeSync", void 0), x(this, "seekThrottleMs", void 0), x(this, "seekWindowOpen", !1), x(this, "pendingSeek", null), x(this, "seekFlushTimer", null), x(this, "group", null), x(this, "stateFoldStamp", null), x(this, "intendsMembership", !0), x(this, "destroyed", !1), x(this, "lastPingSendTime", null), x(this, "connectionEpoch", 0), x(this, "pingEpoch", 0), x(this, "consecutiveSyncRejections", 0), this.options = t, this.send = t.send, this.now = t.now, this.memberId = t.memberId, this.memberName = t.memberName ?? "Host", this.timeSync = new re(t.now), this.seekThrottleMs = e.parseSeekThrottleMs(t.seekThrottleMs);
	}
	static parseSeekThrottleMs(e) {
		if (e === void 0) return ae;
		if (typeof e != "number" || !Number.isFinite(e) || e < 0 || e > 0x7fffffff) throw TypeError(`SyncPlayClient: seekThrottleMs must be a finite number in [0, 2147483647] (0 disables the seek coalescing throttle), got ${String(e)}`);
		return e;
	}
	static parsePasswordHash(e) {
		if (e !== void 0) {
			if (typeof e != "string" || !/^([0-9a-f]{64})$/.test(e)) throw TypeError(`SyncPlayClient: passwordHash must be undefined or 64 lowercase hex characters (unsalted SHA-256 hex; SPEC §4/§8.2, canonical form of the server gate SyncPlayManager::groupPasswordGate) — this library ships canonical form only: a present-but-malformed value is refused as a local fail-fast (stricter than the server, whose gate case-folds before matching) and is never shipped or coerced. Got a ${typeof e}.`);
			return e;
		}
	}
	static assertPosition(e, t) {
		if (typeof t != "number" || !Number.isFinite(t) || t < 0) throw TypeError(`SyncPlayClient: ${e} must be a finite number >= 0, got ${typeof t == "number" ? String(t) : typeof t}`);
	}
	getTimeSync() {
		return this.timeSync;
	}
	getGroup() {
		return this.group;
	}
	getMemberId() {
		return this.memberId;
	}
	isHost() {
		return this.group !== null && this.group.host_id === this.memberId;
	}
	adoptServerIdentity(e) {
		if (typeof e != "string" || e === "") throw TypeError("SyncPlayClient: adoptServerIdentity requires the server-stamped `your_id` as a non-empty string (SPEC §9.2 — it arrives via onState/onIdentityMismatch), got " + (typeof e == "string" ? "an empty string" : `a ${typeof e}`) + ".");
		return this.destroyed || e === this.memberId ? !1 : (this.memberId = e, !0);
	}
	getSynchronizedTime() {
		return this.timeSync.getSynchronizedTime(this.now());
	}
	isSyncReady() {
		return this.timeSync.getSampleCount() > 0;
	}
	createGroup(t, n) {
		let r = e.parsePasswordHash(n);
		if (this.destroyed) return;
		let i = {
			group_name: t,
			member_id: this.memberId,
			member_name: this.memberName
		};
		r !== void 0 && (i.password_hash = r), this.intendsMembership = !0, this.dispatch(_.GROUP_CREATE, i);
	}
	joinGroup(t, n) {
		let r = e.parsePasswordHash(n);
		if (this.destroyed) return;
		let i = {
			group_id: t,
			member_id: this.memberId,
			member_name: this.memberName
		};
		r !== void 0 && (i.password_hash = r), this.intendsMembership = !0, this.dispatch(_.GROUP_JOIN, i);
	}
	leaveGroup() {
		if (this.group === null) return !1;
		this.cancelSeekCoalescing();
		let e = this.group.group_id;
		return this.group = null, this.intendsMembership = !1, this.dispatch(_.GROUP_LEAVE, {
			group_id: e,
			member_id: this.memberId
		}), !0;
	}
	sendPlay(t) {
		return e.assertPosition("position", t), this.group !== null && (this.dispatch(_.PLAYBACK_PLAY, C({
			group_id: this.group.group_id,
			member_id: this.memberId,
			position: t
		}, this.isSyncReady() ? { server_time: this.getSynchronizedTime() } : {})), !0);
	}
	sendPause(t) {
		return e.assertPosition("position", t), this.group !== null && (this.dispatch(_.PLAYBACK_PAUSE, C({
			group_id: this.group.group_id,
			member_id: this.memberId,
			position: t
		}, this.isSyncReady() ? { server_time: this.getSynchronizedTime() } : {})), !0);
	}
	sendSeek(t, n) {
		return e.assertPosition("fromPosition", t), e.assertPosition("toPosition", n), this.group === null ? !1 : this.seekWindowOpen ? (this.pendingSeek = {
			from: t,
			to: n
		}, !0) : (this.dispatchSeek(t, n), this.seekThrottleMs > 0 && !this.seekWindowOpen && this.openSeekWindow(), !0);
	}
	seekTo(t) {
		if (e.assertPosition("toPosition", t), this.group === null) return !1;
		let n = this.group.playback_position;
		return !Number.isFinite(n) || n < 0 ? !1 : this.sendSeek(n, t);
	}
	dispatchSeek(e, t) {
		this.group !== null && this.dispatch(_.PLAYBACK_SEEK, C({
			group_id: this.group.group_id,
			member_id: this.memberId,
			from_position: e,
			to_position: t
		}, this.isSyncReady() ? { server_time: this.getSynchronizedTime() } : {}));
	}
	openSeekWindow() {
		this.seekWindowOpen = !0, this.seekFlushTimer = setTimeout(() => {
			try {
				this.closeSeekWindow();
			} catch {
				try {
					var e, t;
					(e = (t = this.options).onFrameDropped) == null || e.call(t, "send-failed", null);
				} catch {}
			}
		}, this.seekThrottleMs);
	}
	closeSeekWindow() {
		this.seekWindowOpen = !1, this.seekFlushTimer = null;
		let e = this.pendingSeek;
		e !== null && (this.pendingSeek = null, this.group !== null && (this.dispatchSeek(e.from, e.to), !this.destroyed && this.group !== null && this.seekThrottleMs > 0 && !this.seekWindowOpen && this.openSeekWindow()));
	}
	cancelSeekCoalescing() {
		this.pendingSeek = null, this.seekFlushTimer !== null && (clearTimeout(this.seekFlushTimer), this.seekFlushTimer = null), this.seekWindowOpen = !1;
	}
	reportPosition(t, n) {
		return e.assertPosition("position", t), this.group !== null && (this.dispatch(_.PLAYBACK_SYNC, C({
			group_id: this.group.group_id,
			member_id: this.memberId,
			position: t,
			is_playing: n
		}, this.isSyncReady() ? { server_time: this.getSynchronizedTime() } : {})), !0);
	}
	listGroups() {
		return !this.destroyed && (this.dispatch(_.GROUP_LIST, {}), !0);
	}
	sendQueue(e) {
		if (!Array.isArray(e)) throw TypeError("SyncPlayClient: queue must be an array");
		let t = [];
		for (let n of e) {
			if (typeof n != "object" || !n || typeof n.media_id != "string") throw TypeError("SyncPlayClient: every queue item needs a string media_id");
			let e = { media_id: n.media_id };
			n.media_info !== void 0 && (e.media_info = n.media_info), t.push(e);
		}
		return this.group !== null && (this.dispatch(_.PLAYBACK_QUEUE, {
			group_id: this.group.group_id,
			queue: t
		}), !0);
	}
	transferHost(e) {
		if (typeof e != "string" || e === "") throw TypeError("SyncPlayClient: newHostId must be a non-empty string");
		return this.group !== null && (this.dispatch(_.HOST_TRANSFER, {
			group_id: this.group.group_id,
			current_host_id: this.memberId,
			new_host_id: e
		}), !0);
	}
	sendChat(e) {
		return this.group !== null && (this.dispatch(_.CHAT, {
			group_id: this.group.group_id,
			member_id: this.memberId,
			message: e
		}), !0);
	}
	sendTyping(e) {
		return this.group !== null && (this.dispatch(_.TYPING, {
			group_id: this.group.group_id,
			member_id: this.memberId,
			is_typing: e
		}), !0);
	}
	pingTime() {
		if (this.destroyed) return;
		let e = Math.trunc(this.now());
		O(this.lastPingSendTime, e) && (this.lastPingSendTime = e, this.pingEpoch = this.connectionEpoch, this.dispatch(_.TIME_PING, { client_time: e }));
	}
	onDisconnect() {
		var e, t;
		this.destroyed || (this.cancelSeekCoalescing(), this.connectionEpoch += 1, this.timeSync.reset(), this.consecutiveSyncRejections = 0, this.group = null, this.lastPingSendTime = null, (e = (t = this.options).onDisconnect) == null || e.call(t));
	}
	destroy() {
		this.destroyed = !0, this.cancelSeekCoalescing(), this.timeSync.reset(), this.group = null, this.lastPingSendTime = null;
	}
	handleIncoming(e) {
		if (this.destroyed) return;
		let t = T(e);
		if (t === null) {
			var n, r;
			(n = (r = this.options).onFrameDropped) == null || n.call(r, "undecodable", e);
			return;
		}
		if (!E(t)) {
			var i, a;
			(i = (a = this.options).onUnknownFrame) == null || i.call(a, t);
			return;
		}
		let o = t;
		if ("protocol_version" in o) {
			let e = o.protocol_version;
			if (typeof e != "number" || !Number.isInteger(e) || e < 1 || e > 1) {
				var s, c;
				(s = (c = this.options).onFrameDropped) == null || s.call(c, "malformed", o);
				return;
			}
		}
		switch (o.type) {
			case _.TIME_PONG:
				this.handleTimePong(o);
				break;
			case _.GROUP_STATE:
				this.handleGroupState(o);
				break;
			case _.PLAYBACK_PLAY:
				this.handlePlayback("play", o);
				break;
			case _.PLAYBACK_PAUSE:
				this.handlePlayback("pause", o);
				break;
			case _.PLAYBACK_SEEK:
				this.handleSeek(o);
				break;
			case _.HOST_ELECT:
				this.handleHostElect(o);
				break;
			case _.INFO:
				this.handleInfo(o);
				break;
			case _.ERROR:
				this.handleError(o);
				break;
			case _.TYPING:
				this.handleTyping(o);
				break;
			case _.HOST_TRANSFER:
				this.handleHostTransfer(o);
				break;
			case _.PLAYBACK_SYNC:
				this.handlePlaybackSync(o);
				break;
			case _.TIME_SYNC:
				this.handleTimeSync(o);
				break;
			case _.GROUP_LIST:
				this.handleGroupList(o);
				break;
			case _.CHAT:
				this.handleChat(o);
				break;
			case _.PLAYBACK_QUEUE:
				this.handlePlaybackQueueBroadcast(o);
				break;
			default:
				var l, u;
				(l = (u = this.options).onUnknownFrame) == null || l.call(u, o);
		}
	}
	handleTimePong(t) {
		let n = this.lastPingSendTime;
		if (n === null) return;
		let r = t, i = typeof r.client_time == "number" && Number.isFinite(r.client_time) ? r.client_time : null;
		if (i !== null && i !== n || this.pingEpoch !== this.connectionEpoch) return;
		let a = Math.trunc(this.now()), o = i ?? n;
		this.lastPingSendTime = null;
		let s = typeof r.server_time == "number" && Number.isFinite(r.server_time) ? e.pongServerTimeOrReject(o, r.server_time) : null;
		if (s === null) {
			var c, l;
			this.consecutiveSyncRejections += 1, (c = (l = this.options).onSyncDegraded) == null || c.call(l, this.consecutiveSyncRejections);
		} else if (this.timeSync.addSample(o, s, s, a)) {
			var u, d;
			this.consecutiveSyncRejections = 0, (u = (d = this.options).onSync) == null || u.call(d, {
				offset: this.timeSync.getOffset(),
				latency: this.timeSync.getLatency(),
				isStable: this.timeSync.isStable()
			});
		} else {
			var f, p;
			this.consecutiveSyncRejections += 1, (f = (p = this.options).onSyncDegraded) == null || f.call(p, this.consecutiveSyncRejections);
		}
	}
	static normalizeMembers(e, t) {
		return (Array.isArray(e) ? e.filter((e) => typeof e == "object" && !!e) : e && typeof e == "object" ? Object.entries(e).filter(([, e]) => typeof e == "object" && !!e).map(([e, t]) => C(C({}, t), {}, { id: e })) : []).map((e) => ({
			id: typeof e.id == "string" ? e.id : "",
			name: typeof e.name == "string" ? e.name : "",
			is_host: e.id === t,
			joined_at: typeof e.joined_at == "number" && Number.isFinite(e.joined_at) ? e.joined_at : 0
		}));
	}
	static freezeGroup(e) {
		for (let t of e.members) Object.freeze(t);
		if (Object.freeze(e.members), e.queue !== void 0) {
			for (let t of e.queue) Object.freeze(t);
			Object.freeze(e.queue);
		}
		return Object.freeze(e);
	}
	static foldHostId(t, n) {
		return e.freezeGroup(C(C({}, t), {}, {
			host_id: n,
			members: t.members.map((e) => C(C({}, e), {}, { is_host: e.id === n }))
		}));
	}
	static serverTimeToMs(e) {
		return e < 1e12 ? e * 1e3 : e;
	}
	static saneServerStamp(t) {
		if (!(typeof t != "number" || !Number.isFinite(t) || t < 1e3)) return t >= 1e12 || t >= 1e9 && t < 4e9 ? e.serverTimeToMs(t) : void 0;
	}
	static serverTimeOrNow(t, n) {
		return e.saneServerStamp(t) ?? n();
	}
	static pongServerTimeOrReject(t, n) {
		if (t >= 1e12 || t >= 1e9 && t < 4e9) {
			let t = e.serverTimeOrNow(n, () => NaN);
			return Number.isNaN(t) ? null : t;
		}
		return n;
	}
	static normalizeQueue(e) {
		if (Array.isArray(e)) return e.filter((e) => typeof e == "object" && !!e).map((e) => ({
			media_id: typeof e.media_id == "string" ? e.media_id : "",
			media_info: typeof e.media_info == "object" && e.media_info !== null ? e.media_info : void 0,
			added_at: typeof e.added_at == "number" && Number.isFinite(e.added_at) ? e.added_at : void 0,
			added_by: typeof e.added_by == "string" || e.added_by === null ? e.added_by : void 0
		}));
	}
	static normalizeNudge(t) {
		if (typeof t != "object" || !t) return;
		let n = t;
		return {
			drift_ms: e.finiteOrUndefined(n.drift_ms),
			direction: n.direction === "behind" || n.direction === "ahead" ? n.direction : void 0,
			suggested_rate: e.nudgeRateOrUndefined(n.suggested_rate),
			tolerance_ms: e.nonnegOrUndefined(n.tolerance_ms),
			cooldown_ms: e.nonnegOrUndefined(n.cooldown_ms)
		};
	}
	static strOr(e, t) {
		return typeof e == "string" ? e : t;
	}
	static strOrNull(e) {
		return typeof e == "string" ? e : null;
	}
	static finiteOr(e, t) {
		return typeof e == "number" && Number.isFinite(e) ? e : t;
	}
	static finiteOrUndefined(e) {
		return typeof e == "number" && Number.isFinite(e) ? e : void 0;
	}
	static nudgeRateOrUndefined(e) {
		if (!(typeof e != "number" || !Number.isFinite(e) || e < .9 || e > 1.1)) return e;
	}
	static nonnegOrUndefined(e) {
		if (!(typeof e != "number" || !Number.isFinite(e) || e < 0)) return e;
	}
	static nonnegOrNull(e) {
		return typeof e != "number" || !Number.isFinite(e) || e < 0 ? null : e;
	}
	positionOrDrop(e) {
		if (typeof e != "number" || !Number.isFinite(e) || e < 0) return null;
		let t = this.group?.current_media_duration;
		return typeof t == "number" && Number.isFinite(t) && t > 0 && e > t ? t : e;
	}
	static clampedPosition(t, n) {
		let r = e.finiteOr(t, 0);
		return r < 0 ? 0 : n !== null && n > 0 && r > n ? n : r;
	}
	static playbackState(e) {
		return e === "playing" || e === "paused" || e === "buffering" || e === "stopped" ? e : "stopped";
	}
	handleGroupState(t) {
		var n, r;
		if (!this.intendsMembership) {
			var i, a;
			(i = (a = this.options).onFrameDropped) == null || i.call(a, "malformed", t);
			return;
		}
		let o = t, s = o.group;
		if (typeof s != "object" || !s) {
			var c, l;
			(c = (l = this.options).onFrameDropped) == null || c.call(l, "malformed", t);
			return;
		}
		if (typeof s.group_id != "string") {
			var u, d;
			(u = (d = this.options).onFrameDropped) == null || u.call(d, "malformed", t);
			return;
		}
		if (s.members === void 0) {
			var f, p;
			(f = (p = this.options).onFrameDropped) == null || f.call(p, "malformed", t);
			return;
		}
		let m = s.group_id, h = e.strOrNull(s.host_id), g = e.saneServerStamp(t.timestamp);
		if (g !== void 0 && this.stateFoldStamp !== null && this.stateFoldStamp.groupId === m && this.stateFoldStamp.stampMs - g > oe) {
			var _, v;
			(_ = (v = this.options).onFrameDropped) == null || _.call(v, "malformed", t);
			return;
		}
		this.group !== null && this.group.group_id !== m && this.cancelSeekCoalescing();
		let y = this.group, b = e.normalizeMembers(s.members, h), x = e.nonnegOrNull(s.current_media_duration);
		if (this.group = e.freezeGroup({
			group_id: m,
			group_name: e.strOr(s.group_name, ""),
			members: b,
			member_count: e.finiteOrUndefined(s.member_count),
			host_id: h,
			current_media_id: e.strOrNull(s.current_media_id),
			current_media_duration: x,
			playback_position: e.clampedPosition(s.playback_position, x),
			playback_state: e.playbackState(s.playback_state),
			queue: e.normalizeQueue(s.queue),
			created_at: e.finiteOrUndefined(s.created_at),
			last_activity_at: e.finiteOrUndefined(s.last_activity_at)
		}), g === void 0 ? this.stateFoldStamp !== null && this.stateFoldStamp.groupId !== m && (this.stateFoldStamp = null) : this.stateFoldStamp = {
			groupId: m,
			stampMs: g
		}, y !== null && y.group_id === m) {
			let e = new Set(b.map((e) => e.id));
			for (let t of y.members) if (!e.has(t.id)) {
				var S, C;
				(S = (C = this.options).onMemberLeft) == null || S.call(C, {
					id: t.id,
					name: t.name
				});
			}
		}
		(n = (r = this.options).onState) == null || n.call(r, this.group, typeof o.your_id == "string" ? o.your_id : void 0);
		let w = o.your_id;
		if (typeof w == "string" && w !== this.memberId) {
			var T, E;
			(T = (E = this.options).onIdentityMismatch) == null || T.call(E, w, this.memberId);
		}
	}
	handlePlayback(t, n) {
		var r, i;
		if (this.group === null) {
			var a, o;
			(a = (o = this.options).onFrameDropped) == null || a.call(o, "malformed", n);
			return;
		}
		if ((typeof n.member_id == "string" ? n.member_id : void 0) === this.memberId) return;
		let s = this.positionOrDrop(n.position);
		if (s === null) {
			var c, l;
			(c = (l = this.options).onFrameDropped) == null || c.call(l, "malformed", n);
			return;
		}
		let u = e.serverTimeOrNow(n.server_time, () => this.getSynchronizedTime());
		(r = (i = this.options).onPlaybackCommand) == null || r.call(i, {
			type: t,
			position: s,
			serverTime: u
		});
	}
	handleSeek(t) {
		var n, r;
		if (this.group === null) {
			var i, a;
			(i = (a = this.options).onFrameDropped) == null || i.call(a, "malformed", t);
			return;
		}
		if ((typeof t.member_id == "string" ? t.member_id : void 0) === this.memberId) return;
		let o = this.positionOrDrop(t.to_position);
		if (o === null) {
			var s, c;
			(s = (c = this.options).onFrameDropped) == null || s.call(c, "malformed", t);
			return;
		}
		let l = e.serverTimeOrNow(t.server_time, () => this.getSynchronizedTime());
		(n = (r = this.options).onPlaybackCommand) == null || n.call(r, {
			type: "seek",
			position: o,
			serverTime: l
		});
	}
	handleHostElect(t) {
		var n, r;
		let i = t, a = e.strOrNull(i.elected_id);
		if (this.group !== null) {
			let t = typeof i.elected_by == "string" && i.elected_by !== "" ? i.elected_by : null, n = this.group, r = t !== null && t !== this.memberId ? n.members.filter((e) => e.id !== t) : n.members;
			if (r.length !== n.members.length) {
				var o, s;
				let i = n.members.find((e) => e.id === t);
				if (n = C(C({}, n), {}, { members: r }), this.group = e.foldHostId(n, a), i !== void 0) {
					var c, l;
					(c = (l = this.options).onMemberLeft) == null || c.call(l, {
						id: i.id,
						name: i.name
					});
				}
				(o = (s = this.options).onHostChanged) == null || o.call(s, a);
				return;
			}
			if (a === n.host_id) return;
			this.group = e.foldHostId(n, a);
		}
		(n = (r = this.options).onHostChanged) == null || n.call(r, a);
	}
	handleInfo(e) {
		let t = e;
		if (this.group !== null && typeof t.member_id == "string" && typeof t.member_name == "string") {
			var n, r;
			(n = (r = this.options).onMemberJoined) == null || n.call(r, {
				id: t.member_id,
				name: t.member_name
			});
		}
		if (typeof t.message == "string") {
			var i, a;
			(i = (a = this.options).onInfo) == null || i.call(a, t.message);
		}
	}
	handleError(e) {
		var t, n;
		let r = e, i = typeof r.error_code == "string" ? r.error_code : typeof r.code == "string" ? r.code : "UNKNOWN", a = typeof r.message == "string" ? r.message : "Unknown error", o = typeof r.details == "object" && r.details !== null && !Array.isArray(r.details) ? r.details : void 0;
		(t = (n = this.options).onError) == null || t.call(n, i, a, o);
	}
	handleTyping(e) {
		var t, n;
		let r = e;
		if (typeof r.member_id != "string") {
			var i, a;
			(i = (a = this.options).onFrameDropped) == null || i.call(a, "malformed", e);
			return;
		}
		let o = typeof r.is_typing == "boolean" && r.is_typing;
		(t = (n = this.options).onMemberTyping) == null || t.call(n, r.member_id, o);
	}
	handleChat(t) {
		var n, r;
		let i = t;
		if (typeof i.member_id != "string" || typeof i.message != "string") {
			var a, o;
			(a = (o = this.options).onFrameDropped) == null || a.call(o, "malformed", t);
			return;
		}
		let s = typeof i.member_name == "string" ? i.member_name : "", c = e.saneServerStamp(t.timestamp);
		(n = (r = this.options).onChat) == null || n.call(r, i.member_id, s, i.message, c);
	}
	handlePlaybackQueueBroadcast(t) {
		var n, r;
		let i = this.group;
		if (i === null) {
			var a, o;
			(a = (o = this.options).onFrameDropped) == null || a.call(o, "malformed", t);
			return;
		}
		let s = t, c = e.normalizeQueue(s.queue);
		if (c === void 0) {
			var l, u;
			(l = (u = this.options).onFrameDropped) == null || l.call(u, "malformed", t);
		} else this.group = e.freezeGroup(C(C({}, i), {}, { queue: c })), (n = (r = this.options).onQueueChanged) == null || n.call(r, c);
	}
	handleHostTransfer(t) {
		var n, r;
		let i = t;
		if (typeof i.current_host_id != "string" || typeof i.new_host_id != "string") {
			var a, o;
			(a = (o = this.options).onFrameDropped) == null || a.call(o, "malformed", t);
		} else this.group !== null && (this.group = e.foldHostId(this.group, i.new_host_id)), (n = (r = this.options).onHostTransfer) == null || n.call(r, i.current_host_id, i.new_host_id);
	}
	handlePlaybackSync(t) {
		var n, r;
		if (this.group === null) {
			var i, a;
			(i = (a = this.options).onFrameDropped) == null || i.call(a, "malformed", t);
			return;
		}
		if (typeof t.member_id != "string") {
			var o, s;
			(o = (s = this.options).onFrameDropped) == null || o.call(s, "malformed", t);
			return;
		}
		let c = t.member_id, l = this.positionOrDrop(t.position);
		if (l === null) {
			var u, d;
			(u = (d = this.options).onFrameDropped) == null || u.call(d, "malformed", t);
			return;
		}
		let f = typeof t.is_playing == "boolean" && t.is_playing, p = e.serverTimeOrNow(t.server_time, () => this.getSynchronizedTime()), m = e.normalizeNudge(t.nudge);
		if ((n = (r = this.options).onPlaybackSync) == null || n.call(r, c, l, f, p, m), m !== void 0) {
			var h, g;
			(h = (g = this.options).onNudge) == null || h.call(g, c, m);
		}
	}
	handleTimeSync(e) {
		var t, n;
		let r = e;
		if (typeof r.member_id != "string" || typeof r.group_id != "string" || !(typeof r.server_time == "number" && Number.isFinite(r.server_time)) || !(typeof r.offset_ms == "number" && Number.isFinite(r.offset_ms)) || !(typeof r.latency_ms == "number" && Number.isFinite(r.latency_ms)) || !(typeof r.drift_rate == "number" && Number.isFinite(r.drift_rate)) || typeof r.is_stable != "boolean") {
			var i, a;
			(i = (a = this.options).onFrameDropped) == null || i.call(a, "malformed", e);
		} else (t = (n = this.options).onTimeSync) == null || t.call(n, {
			memberId: r.member_id,
			groupId: r.group_id,
			serverTimeSec: r.server_time,
			offsetMs: r.offset_ms,
			latencyMs: r.latency_ms,
			driftRate: r.drift_rate,
			isStable: r.is_stable
		});
	}
	handleGroupList(t) {
		var n, r;
		let i = t.groups;
		if (!Array.isArray(i)) {
			var a, o;
			(a = (o = this.options).onFrameDropped) == null || a.call(o, "malformed", t);
			return;
		}
		let s = i.filter((e) => typeof e == "object" && !!e && typeof e.id == "string").map((t) => ({
			id: t.id,
			name: typeof t.name == "string" ? t.name : "",
			member_count: e.finiteOr(t.member_count, 0),
			has_password: typeof t.has_password == "boolean" && t.has_password,
			current_media: typeof t.current_media == "string" ? t.current_media : null,
			is_playing: typeof t.is_playing == "boolean" && t.is_playing
		}));
		(n = (r = this.options).onGroupList) == null || n.call(r, s);
	}
	dispatch(e, t) {
		this.send(w(e, t, this.now));
	}
};
// src/api/syncplay.ts
function k(e, t = 0) {
	return typeof e == "number" && Number.isFinite(e) ? e : typeof e == "string" && e.trim() !== "" && Number.isFinite(Number(e)) ? Number(e) : t;
}
function ce(e) {
	return e / 1e3;
}
function A(e) {
	let t = k(e, 0);
	return (/* @__PURE__ */ new Date((t > 0 ? t : Date.now() / 1e3) * 1e3)).toISOString();
}
function le(e) {
	return e.group_id ?? e.id ?? "";
}
function j(e) {
	let t = e?.members;
	return t ? (Array.isArray(t) ? t : Object.entries(t).map(([e, t]) => ({
		id: e,
		...t
	}))).map((e) => ({
		id: e.id ?? "",
		name: typeof e.name == "string" && e.name !== "" ? e.name : null,
		role: e.is_host === !0 ? "owner" : "contributor",
		isOnline: !0,
		lastSeen: A(e.joined_at)
	})) : [];
}
function ue(e) {
	switch (e.playback_state) {
		case "playing": return "playing";
		case "paused": return "paused";
		default: return e.is_playing === !0 ? "playing" : "waiting";
	}
}
function de(e) {
	let t = e ?? {}, n = le(t);
	return {
		id: n,
		name: t.group_name ?? t.name ?? "",
		isPublic: t.has_password !== !0,
		memberCount: k(t.member_count, j(t).length),
		roomId: n,
		hostUserId: t.host_id ?? void 0,
		createdAt: A(t.created_at)
	};
}
function et(e) {
	let t = e ?? {}, n = le(t), r = ue(t);
	return {
		id: n,
		roomId: n,
		createdBy: t.host_id ?? "",
		createdAt: A(t.created_at),
		state: r,
		currentMediaId: t.current_media_id ?? null,
		playbackPosition: ce(k(t.playback_position)),
		playbackRate: +(r === "playing"),
		serverTime: k(t.last_activity_at, Math.floor(Date.now() / 1e3)),
		lastSync: A(t.last_activity_at),
		activeUsers: j(t),
		roles: Object.fromEntries(j(t).map((e) => [e.id, e.role]))
	};
}
var tt = class {
	constructor(e) {
		a(this, "client", void 0), this.client = new c({ baseUrl: e });
	}
	async createRoom(e) {
		return de((await this.client.post("/api/v1/syncplay/groups", e)).group);
	}
	async joinRoom(e, t, n) {
		let r = {};
		t !== void 0 && t !== "" && (r.memberName = t), n !== void 0 && n !== "" && (r.password = n);
		let i = await this.client.post(`/api/v1/syncplay/groups/${encodeURIComponent(e)}/join`, Object.keys(r).length > 0 ? r : void 0);
		return {
			room: de(i.group),
			session: et(i.group)
		};
	}
	async leaveRoom(e) {
		await this.client.post(`/api/v1/syncplay/groups/${encodeURIComponent(e)}/leave`);
	}
	async getState(e) {
		return et((await this.client.get(`/api/v1/syncplay/groups/${encodeURIComponent(e)}`)).group);
	}
	async getMembers(e) {
		return j((await this.client.get(`/api/v1/syncplay/groups/${encodeURIComponent(e)}`)).group);
	}
	async listGroups() {
		let e = await this.client.get("/api/v1/syncplay/groups");
		return Array.isArray(e.groups) ? e.groups.map(de) : [];
	}
	async listPublicRooms() {
		return (await this.listGroups()).filter((e) => e.isPublic);
	}
};
function nt(e) {
	if (!(e instanceof i) || e.status !== 400) return !1;
	let t = e.body;
	if (typeof t != "object" || !t) return !1;
	let n = t;
	return n.error_code === "syncplay.invalid_password" || n.error === "Invalid password";
}
var rt = null, it = null;
function M(e) {
	return rt && it === e || (rt = new tt(e), it = e), rt;
}
var N = {
	log: () => {},
	warn: () => {},
	error: () => {}
}, at = /* @__PURE__ */ new Set();
function ot(e) {
	let t = { listener: e };
	return at.add(t), () => {
		at.delete(t);
	};
}
var st = null;
function ct(e) {
	st = e;
}
var P = null, F = null, I = 0, lt = 5, ut = 1e3, L = null;
function dt() {
	L !== null && (clearTimeout(L), L = null);
}
var R = 0, en = !1, tn = null, z = !1, nn = null, rn = null, B = !1;
function an(e) {
	e !== B && (B = e, e && console.error("[phlix-ui] SyncPlay: watch group unavailable under cookie custody — the bearer subprotocol carrier can never exist while the session lives only in an HttpOnly cookie, so the :8097 dial goes out credential-free and a secret-configured server refuses it pre-101. Follow-on (needs server + contracts work): a short-lived WS ticket mint."), rn?.(e));
}
var on = () => {
	z && (N.log("[SyncPlay] online wake — retrying the remembered room with a fresh budget"), un());
}, sn = () => {
	typeof document < "u" && document.visibilityState === "visible" && on();
}, cn = !1;
function ln(e) {
	cn !== e && (typeof window < "u" && (e ? (window.addEventListener("online", on), document.addEventListener("visibilitychange", sn)) : (window.removeEventListener("online", on), document.removeEventListener("visibilitychange", sn))), cn = e);
}
function V(e) {
	z !== e && (z = e, ln(e), nn?.(e));
}
function un() {
	if (!z || !F) return !1;
	V(!1), I = 0;
	try {
		lr(F);
	} catch (e) {
		return N.error("[SyncPlay] Wake retry refused by enforceSecureSockets — staying parked", e), V(!0), !1;
	}
	return !0;
}
var H = null, dn = null, er = null, tr = null, nr = null;
function U() {
	nr?.stop(), nr = null;
}
var W = null;
function rr(e) {
	let t = g();
	if (t.wsUrl !== null) return `${t.wsUrl}${t.wsPath ?? ""}?room=${encodeURIComponent(e)}`;
	let n = typeof window < "u" ? window.location : null, r = n?.hostname ?? "localhost";
	return `${n?.protocol === "https:" ? "wss:" : "ws:"}//${r}:8097?room=${encodeURIComponent(e)}`;
}
function ir() {
	let e = function() {
		try {
			return s().getAccessToken();
		} catch {
			return null;
		}
	}();
	return e ? ["bearer", e] : void 0;
}
var ar = class extends Error {
	constructor(e, t) {
		super(e, t), this.name = "InsecureSocketError";
	}
};
function or(e, t) {
	if (/^ws:/i.test(e) && typeof window < "u" && window.__PHLIX__?.enforceSecureSockets === !0) throw new ar(`[phlix-ui] ${t}: refusing the plaintext ws:// dial to ${e} — enforceSecureSockets is ON. To keep the guard AND the socket: serve the page over https: (the same-origin derivation then dials wss://), or pin a TLS endpoint with __PHLIX__.wsUrl='wss://host[:port]' (the R12-02 operator seam). To allow plaintext LAN dials again, set enforceSecureSockets: false (the default).`);
}
function sr(e) {
	if (H) try {
		let t = JSON.parse(e.data);
		H.handleIncoming(t);
	} catch {
		R++, tn?.(R), en || (en = !0, N.warn("[SyncPlay] Dropping malformed WebSocket frame (JSON parse failed); further parse failures this session are counted silently"));
	}
}
function cr(e) {
	if (!(e && e.target !== P) && !z) {
		if (P = null, U(), H && H.onDisconnect(), F && L === null && I < lt) {
			let e = ut * 2 ** I;
			I++;
			let t = F;
			N.log(`[SyncPlay] WebSocket closed, reconnecting in ${e}ms (attempt ${I})`), L = setTimeout(() => {
				if (L = null, !z && F === t) try {
					lr(t);
				} catch (e) {
					N.error("[SyncPlay] Reconnect dial refused by enforceSecureSockets — parking the ladder", e), I = 0, H = null, V(!0);
				}
			}, e);
		} else I >= lt && (N.warn("[SyncPlay] Max reconnect attempts reached, giving up"), I = 0, H = null, dt(), V(!0));
	}
}
function lr(e, t, n, r) {
	let i = rr(e);
	if (or(i, "SyncPlay :8097 dial"), t && (W = t), P && F !== e) {
		let e = P;
		e.onopen = null, e.onmessage = null, e.onclose = null, e.onerror = null, e.close(), H = F = P = null, U();
	}
	if (P && F === e) return;
	F = e;
	let a = n ?? dn ?? `member_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`, c = r ?? er ?? "Anonymous";
	dn = a, er = c, H = new se({
		send: (e) => {
			P && P.readyState === WebSocket.OPEN && P.send(function(e) {
				return JSON.stringify(e);
			}(e));
		},
		now: () => Date.now(),
		memberId: a,
		memberName: c,
		onPlaybackCommand: (e) => {
			W && W({
				type: e.type,
				position: ce(e.position),
				roomId: F ?? void 0
			});
		},
		onPlaybackSync: (e, t, n, r, i) => {
			W && W({
				type: n ? "play" : "pause",
				position: ce(t),
				roomId: F ?? void 0,
				serverTimeMs: r,
				...i?.suggested_rate === void 0 ? {} : { rate: i.suggested_rate }
			});
		},
		onNudge: (e, t) => {
			N.log(`[SyncPlay] Server nudge for ${e}: rate=${t.suggested_rate ?? "n/a"} drift=${t.drift_ms ?? "n/a"}ms direction=${t.direction ?? "n/a"}`);
		},
		onDisconnect: () => {},
		onError: (e, t) => {
			N.error(`[SyncPlay] Error: ${e} - ${t}`);
			for (let n of [...at]) try {
				n.listener(e, t);
			} catch (e) {
				N.error(`[SyncPlay] wire-error listener threw: ${String(e)}`);
			}
			st?.(e, t);
		},
		onInfo: (e) => {
			N.log(`[SyncPlay] Info: ${e}`);
		}
	}), N.log(`[SyncPlay] Opening WebSocket to ${i}`);
	let l = ir(), u;
	!l && o(s()) === "cookie" ? an(!0) : B && an(!1);
	try {
		u = new WebSocket(i, l);
	} catch (e) {
		N.error("[SyncPlay] WebSocket constructor refused the handshake", e), cr();
		return;
	}
	P = u, u.onopen = () => {
		N.log("[SyncPlay] WebSocket connected"), I = 0, H && F && (H.joinGroup(F, tr ?? void 0), function(e) {
			U(), nr = ie({
				ping: () => e.pingTime(),
				now: () => Date.now(),
				schedule: (e, t) => setTimeout(e, t),
				cancel: (e) => clearTimeout(e),
				intervalMs: D
			});
		}(H));
	}, u.onmessage = sr, u.onclose = cr, u.onerror = (e) => {
		N.error("[SyncPlay] WebSocket error", e);
	};
}
function ur() {
	if (H) {
		try {
			H.leaveGroup();
		} catch {}
		H.onDisconnect(), H = null;
	}
	if (U(), P) {
		let e = P;
		e.onopen = null, e.onmessage = null, e.onclose = null, e.onerror = null, e.close(), P = null;
	}
	F = null, I = 0, dt(), V(!1), an(!1), tr = null;
}
function dr(e) {
	if (!H || !P || P.readyState !== WebSocket.OPEN) return !1;
	switch (e.type) {
		case "play": return H.sendPlay(e.position ?? 0), !0;
		case "pause": return H.sendPause(e.position ?? 0), !0;
		case "seek":
			if (e.position !== void 0) {
				let t = H.getGroup()?.playback_position;
				return typeof t != "number" || !Number.isFinite(t) || t < 0 ? !1 : H.sendSeek(t, e.position);
			}
			return !1;
		case "sync":
			if (e.position !== void 0) {
				let t = e.rate === void 0 ? H.getGroup()?.playback_state === "playing" : e.rate > 0;
				return H.reportPosition(e.position, t);
			}
			return !1;
	}
}
// src/api/hubRelay.ts
var ei = 8804, ti = class extends Error {
	constructor(e, t) {
		super(e, t), this.name = "HubRelayConfigError";
	}
};
function ni(e) {
	try {
		return new URL(e);
	} catch (t) {
		throw new ti(`buildHubRelayUrl: hubBaseUrl ${JSON.stringify(e)} is not a valid absolute URL (a scheme is required, e.g. 'https://hub.example.com')`, { cause: t });
	}
}
var ri = 5, ii = 1e3;
function ai(e) {
	if (typeof e != "object" || !e) return null;
	let t = e;
	if (t.type !== "pending_command" || t.command !== "play_media" || typeof t.server_id != "string" || t.server_id === "" || typeof t.media_id != "string" || t.media_id === "" || typeof t.title != "string" || t.title === "") return null;
	let n = typeof t.issued_at == "number" && Number.isFinite(t.issued_at) ? t.issued_at : Math.floor(Date.now() / 1e3);
	return {
		type: "pending_command",
		command: "play_media",
		serverId: t.server_id,
		mediaId: t.media_id,
		title: t.title,
		issuedAt: n,
		source: typeof t.source == "string" ? t.source : "unknown"
	};
}
function oi(e, t) {
	let n = g();
	if (n.wsUrl !== null) {
		let e = n.wsPath ?? "/syncplay";
		return `${n.wsUrl}${e}/${encodeURIComponent(t)}`;
	}
	let r = e ? ni(e) : null, i = r ? r.hostname : typeof window < "u" && typeof window.location?.hostname == "string" ? window.location.hostname : "localhost", a = typeof window < "u" ? window.location : null;
	return `${r?.protocol === "https:" || a?.protocol === "https:" ? "wss:" : "ws:"}//${i}:${ei}/syncplay/${encodeURIComponent(t)}`;
}
var G = null, K = null, q = 0, J = null, Y = null;
function X(e) {
	K?.onStatusChange?.(e);
}
var si = 5e3, ci = {
	malformedFrame: 0,
	consumerThrow: 0
};
function li(e, t, n) {
	let r = Date.now();
	r - ci[e] < si || (ci[e] = r, console.warn(`[phlix-ui] hubRelay: ${t} (this class warns at most once per ${si}ms).`, n));
}
function ui(e) {
	return typeof e == "string" ? {
		typeof: "string",
		length: e.length
	} : e === null ? { typeof: "null" } : typeof e == "object" ? {
		typeof: "object",
		keys: Object.keys(e).length
	} : { typeof: typeof e };
}
var di = null, ea = !1;
function ta(e) {
	di = e;
}
function na() {
	return ea;
}
function Z(e) {
	e !== ea && (ea = e, e && console.error("[phlix-ui] hubRelay: the hub relay is unavailable under cookie custody — the bearer subprotocol carrier can never exist while the session lives only in an HttpOnly cookie, so the token seam supplies nothing permanently and the :8804 socket stays closed. Follow-on (needs server + contracts work): a short-lived WS ticket mint."), di?.(e));
}
function ra(e) {
	if (e.hubBaseUrl !== void 0) try {
		ni(e.hubBaseUrl);
	} catch (t) {
		console.warn(`[phlix-ui] hubRelay: hubBaseUrl ${JSON.stringify(e.hubBaseUrl)} is not a valid absolute URL (a scheme is required, e.g. 'https://hub.example.com') — relay disabled, app boot continues.`, t);
		return;
	}
	if (G && K?.serverId === e.serverId && K?.hubBaseUrl === e.hubBaseUrl) K = e;
	else {
		if (G) {
			let e = G;
			e.onclose = null, e.onmessage = null, e.onerror = null, e.close(), G = null;
		}
		K = e, J !== null && (clearTimeout(J), J = null), q = 0, Q(), ia();
	}
}
function ia() {
	if (!K) return;
	let e = K.tokenProvider();
	if (!e) {
		o(s()) === "cookie" ? Z(!0) : Z(!1), X("closed");
		return;
	}
	Z(!1);
	let t = oi(K.hubBaseUrl, K.serverId);
	or(t, "hub relay :8804 dial"), X(q > 0 ? "reconnecting" : "connecting");
	let n;
	try {
		n = new WebSocket(t, ["bearer", e]);
	} catch {
		oa();
		return;
	}
	G = n, n.onopen = () => {
		Q(), q = 0, X("open");
	}, n.onmessage = (e) => {
		if (!K) return;
		let t;
		try {
			t = JSON.parse(e.data);
		} catch {
			li("malformedFrame", "dropped a relay frame that failed JSON.parse", { data: ui(e.data) });
			return;
		}
		let n = ai(t);
		if (n) try {
			K.onPendingCommand(n);
		} catch (e) {
			li("consumerThrow", "onPendingCommand consumer threw on a delivered command", {
				error: e instanceof Error ? { name: e.name } : { typeof: typeof e },
				command: ui(n)
			});
		}
	}, n.onclose = () => {
		G === n && (G = null, oa());
	}, n.onerror = () => {};
}
function aa() {
	if (Y !== null || typeof window > "u" || typeof window.addEventListener != "function") return;
	let e = () => {
		if (Q(), K && G === null) try {
			ia();
		} catch (e) {
			console.warn("[phlix-ui] hub relay online-rearm dial threw — status demoted to closed; the hook re-arms for the next online event.", e), q = 0, X("closed"), K && G === null && aa();
		}
	};
	Y = e, window.addEventListener("online", e);
}
function Q() {
	Y !== null && (typeof window < "u" && typeof window.removeEventListener == "function" && window.removeEventListener("online", Y), Y = null);
}
function oa() {
	if (!K || G !== null) return;
	if (q >= ri) {
		X("closed"), q = 0, aa();
		return;
	}
	let e = ii * 2 ** q;
	q++, X("reconnecting"), J = setTimeout(() => {
		J = null;
		try {
			ia();
		} catch (e) {
			console.warn("[phlix-ui] hub relay reconnect attempt threw — status demoted to closed.", e), q = 0, X("closed");
		}
	}, e);
}
function sa() {
	Q(), J !== null && (clearTimeout(J), J = null), G &&= (G.onclose = null, G.close(), null), q = 0, Z(!1);
	let e = K;
	K = null, e?.onStatusChange?.("closed");
}
function ca() {
	return G;
}
// src/utils/syncplaySha256.ts
var la = [
	0x428a2f98,
	0x71374491,
	0xb5c0fbcf,
	0xe9b5dba5,
	961987163,
	0x59f111f1,
	0x923f82a4,
	0xab1c5ed5,
	0xd807aa98,
	310598401,
	607225278,
	0x550c7dc3,
	0x72be5d74,
	0x80deb1fe,
	0x9bdc06a7,
	0xc19bf174,
	0xe49b69c1,
	0xefbe4786,
	0xfc19dc6,
	604807628,
	770255983,
	0x4a7484aa,
	0x5cb0a9dc,
	0x76f988da,
	0x983e5152,
	0xa831c66d,
	0xb00327c8,
	0xbf597fc7,
	0xc6e00bf3,
	0xd5a79147,
	0x6ca6351,
	338241895,
	666307205,
	773529912,
	0x4d2c6dfc,
	0x53380d13,
	0x650a7354,
	0x766a0abb,
	0x81c2c92e,
	0x92722c85,
	0xa2bfe8a1,
	0xa81a664b,
	0xc24b8b70,
	0xc76c51a3,
	0xd192e819,
	0xd6990624,
	0xf40e3585,
	275423344,
	430227734,
	506948616,
	659060556,
	883997877,
	958139571,
	0x4ed8aa4a,
	0x5b9cca4f,
	0x682e6ff3,
	0x748f82ee,
	0x78a5636f,
	0x84c87814,
	0x8cc70208,
	0x90befffa,
	0xa4506ceb,
	0xbef9a3f7,
	0xc67178f2
];
function $(e, t) {
	return (e >>> t | e << 32 - t) >>> 0;
}
function ua(e) {
	let t = [];
	for (let n = 0; n < e.length; n += 1) {
		let r = e.codePointAt(n);
		r > 65535 && (n += 1), r < 128 ? t.push(r) : r < 2048 ? t.push(192 | r >>> 6, 128 | r & 63) : r < 65536 ? t.push(224 | r >>> 12, 128 | r >>> 6 & 63, 128 | r & 63) : t.push(240 | r >>> 18, 128 | r >>> 12 & 63, 128 | r >>> 6 & 63, 128 | r & 63);
	}
	return t;
}
function da(e) {
	let t = ua(e), n = t.length * 8;
	for (t.push(128); t.length % 64 != 56;) t.push(0);
	let r = Math.floor(n / 4294967296), i = n % 4294967296;
	t.push(r >>> 24 & 255, r >>> 16 & 255, r >>> 8 & 255, r & 255, i >>> 24 & 255, i >>> 16 & 255, i >>> 8 & 255, i & 255);
	let a = 0x6a09e667, o = 0xbb67ae85, s = 0x3c6ef372, c = 0xa54ff53a, l = 0x510e527f, u = 0x9b05688c, d = 528734635, f = 0x5be0cd19, p = /* @__PURE__ */ new Int32Array(64);
	for (let e = 0; e < t.length; e += 64) {
		for (let n = 0; n < 16; n += 1) {
			let r = e + n * 4;
			p[n] = (t[r] << 24 | t[r + 1] << 16 | t[r + 2] << 8 | t[r + 3]) >>> 0;
		}
		for (let e = 16; e < 64; e += 1) {
			let t = ($(p[e - 15], 7) ^ $(p[e - 15], 18) ^ p[e - 15] >>> 3) >>> 0, n = ($(p[e - 2], 17) ^ $(p[e - 2], 19) ^ p[e - 2] >>> 10) >>> 0;
			p[e] = p[e - 16] + t + p[e - 7] + n >>> 0;
		}
		let n = a, r = o, i = s, m = c, h = l, g = u, _ = d, v = f;
		for (let e = 0; e < 64; e += 1) {
			let t = ($(h, 6) ^ $(h, 11) ^ $(h, 25)) >>> 0, a = (h & g ^ ~h & _) >>> 0, o = v + t + a + la[e] + p[e] >>> 0, s = (($(n, 2) ^ $(n, 13) ^ $(n, 22)) >>> 0) + ((n & r ^ n & i ^ r & i) >>> 0) >>> 0;
			v = _, _ = g, g = h, h = m + o >>> 0, m = i, i = r, r = n, n = o + s >>> 0;
		}
		a = a + n >>> 0, o = o + r >>> 0, s = s + i >>> 0, c = c + m >>> 0, l = l + h >>> 0, u = u + g >>> 0, d = d + _ >>> 0, f = f + v >>> 0;
	}
	return [
		a,
		o,
		s,
		c,
		l,
		u,
		d,
		f
	].map((e) => (e >>> 0).toString(16).padStart(8, "0")).join("");
}
function eo(e) {
	if (e === "") throw Error("hashGroupPassword: refusing to hash an empty password — omit the password_hash field instead");
	return da(e);
}
var to = .25;
function no(e, t) {
	let n = t.position === void 0 ? {} : { playbackPosition: t.position };
	switch (t.type) {
		case "play": return {
			session: {
				...e,
				...n,
				state: "playing",
				playbackRate: t.rate ?? 1
			},
			reanchor: t.position !== void 0
		};
		case "pause": return {
			session: {
				...e,
				...n,
				state: "paused"
			},
			reanchor: t.position !== void 0
		};
		case "seek": return {
			session: {
				...e,
				...n
			},
			reanchor: t.position !== void 0
		};
		case "sync": return {
			session: {
				...e,
				...n,
				...t.rate === void 0 ? {} : { playbackRate: t.rate }
			},
			reanchor: t.position !== void 0
		};
		default: return {
			session: e,
			reanchor: !1
		};
	}
}
var ro = .5;
function io(e, t, n) {
	if (!e) return !0;
	switch (t) {
		case "play": return e.state !== "playing";
		case "pause": return e.state !== "paused";
		case "seek": return n === void 0 || Math.abs(e.playbackPosition - n) > ro;
		default: return !1;
	}
}
var ao = 5e3;
function oo() {
	let e = d().user;
	if (e) {
		for (let t of [
			e.name,
			e.username,
			e.email
		]) if (typeof t == "string" && t.trim() !== "") return t.trim();
	}
}
var so = class extends Error {
	constructor(e) {
		super(`SyncPlay '${e}' command was not delivered to the group`), a(this, "commandType", void 0), this.commandType = e, this.name = "SyncPlayCommandNotDeliveredError";
	}
}, co = e("phlix-syncplay", () => {
	let { t: e } = l(), i = n("phlixConfig", null), a = r(null), o = r(null), s = r(null), c = r([]), d = r(null), f = r(!1), p = r(!1);
	(function(e) {
		nn = e;
	})((e) => {
		p.value = e;
	});
	let m = r(B);
	(function(e) {
		rn = e;
	})((e) => {
		m.value = e;
	});
	let h = r(na());
	ta((e) => {
		h.value = e;
	});
	let g = r(R);
	(function(e) {
		tn = e;
	})((e) => {
		g.value = e;
	});
	let _ = r(0), v = 0, y = r(0), b = r(null), x = null, S = null;
	function C() {
		return Date.now() + (b.value ?? 0);
	}
	function w() {
		v = C(), y.value = v;
	}
	function T(e) {
		if (e === void 0 || !Number.isFinite(e)) return;
		let t = e - Date.now(), n = b.value;
		if (n === null) {
			b.value = t;
			return;
		}
		let r = t - n;
		Math.abs(r) <= 500 ? b.value = n + r * to : b.value = t;
	}
	let E = t(() => o.value !== null), ee = t(() => o.value ? o.value.state === "playing" || o.value.state === "paused" : !1), te = t(() => c.value.filter((e) => e.isOnline)), ne = t(() => {
		let e = o.value;
		if (!e || e.state === "paused" || e.state === "waiting") return 0;
		y.value;
		let t = (C() - v) / 1e3, n = e.playbackPosition + t * e.playbackRate;
		return _.value - n;
	});
	function re() {
		D(), x = setInterval(() => {
			y.value = C(), function() {
				let e = o.value;
				e ? e.state === "playing" && function(e) {
					H && P && P.readyState === WebSocket.OPEN && H.reportPosition(e.playbackPosition, e.playbackRate > 0);
				}({
					sessionId: e.id,
					playbackPosition: _.value * 1e3,
					playbackRate: e.playbackRate > 0 ? e.playbackRate : 1,
					serverTime: e.serverTime,
					timestamp: (/* @__PURE__ */ new Date()).toISOString()
				}) : D();
			}();
		}, ao);
	}
	function D() {
		x !== null && (clearInterval(x), x = null);
	}
	function O(e, t, n, r, i) {
		let { room: s, session: l } = n;
		o.value = l, b.value = null, w(), a.value = {
			...a.value ?? {},
			...s,
			currentSession: l
		}, c.value = l.activeUsers, function(e, t, n, r, i) {
			I = 0, V(!1), tr = i ?? null, dt(), R = 0, en = !1, tn?.(0), lr(e, t, n, r);
		}(t, (e) => {
			ie(e);
		}, void 0, r, i), S = e, ct(() => function() {
			let e = S;
			o.value && e && oe(e).catch(() => {});
		}()), re();
	}
	function ie(e) {
		if (!o.value) return;
		T("serverTimeMs" in e ? e.serverTimeMs : void 0);
		let t = no(o.value, e);
		t.reanchor && w(), o.value = t.session;
	}
	function ae(t, n) {
		if (o.value) {
			if (!dr({
				type: t,
				position: n?.position === void 0 ? void 0 : n.position * 1e3,
				rate: n?.rate,
				issuedBy: o.value.createdBy,
				issuedAt: (/* @__PURE__ */ new Date()).toISOString()
			})) throw d.value = e("syncplay.commandNotDelivered"), new so(t);
			if (o.value) {
				let e = no(o.value, {
					type: t,
					position: n?.position,
					rate: n?.rate
				});
				e.reanchor && w(), o.value = e.session;
			}
		}
	}
	async function oe(t) {
		if (o.value) try {
			let e = await M(t).getState(o.value.id);
			o.value = e, w();
		} catch (t) {
			throw d.value = u(t, i?.locale, e("syncplay.errorRefreshState")), t;
		}
	}
	return {
		currentRoom: a,
		currentSession: o,
		members: c,
		error: d,
		isLoading: f,
		reconnectExhausted: p,
		syncPlayCustodyStarved: m,
		hubRelayCustodyStarved: h,
		syncPlayParseErrors: g,
		localPlaybackPosition: _,
		pendingPlayMedia: s,
		isInRoom: E,
		isSynced: ee,
		onlineMembers: te,
		syncStatus: t(() => o.value ? o.value.state === "waiting" ? "re-syncing" : Math.abs(ne.value) > 2 ? "outOfSync" : "synced" : "outOfSync"),
		driftAmount: ne,
		serverClockOffsetMs: b,
		createAndJoinRoom: async function(t, n) {
			f.value = !0, d.value = null;
			let r = null;
			try {
				let e = M(t), i = oo(), o = n.password !== void 0 && n.password.trim() !== "" ? n.password : void 0, s = o === void 0 ? void 0 : eo(o), c = await e.createRoom({
					name: n.name,
					...o === void 0 ? {} : { password: o },
					memberName: i
				});
				r = c.id;
				let l = await e.joinRoom(c.id, i, o);
				a.value = c, O(t, c.id, l, i, s);
			} catch (n) {
				if (d.value = u(n, i?.locale, e("syncplay.errorCreate")), r !== null) try {
					await M(t).leaveRoom(r);
				} catch {}
				throw n;
			} finally {
				f.value = !1;
			}
		},
		joinRoom: async function(t, n, r) {
			f.value = !0, d.value = null;
			try {
				let e = M(t), i = oo(), a = r !== void 0 && r !== "" ? r : void 0, o = a === void 0 ? void 0 : eo(a);
				O(t, n, await e.joinRoom(n, i, a), i, o);
			} catch (t) {
				throw d.value = u(t, i?.locale, e("syncplay.errorJoin")), t;
			} finally {
				f.value = !1;
			}
		},
		leaveRoom: async function(t) {
			if (a.value) {
				f.value = !0, d.value = null;
				try {
					let n = M(t);
					try {
						await n.leaveRoom(a.value.id);
					} catch (t) {
						d.value = u(t, i?.locale, e("syncplay.errorLeave"));
					}
				} finally {
					D(), ur(), a.value = null, o.value = null, c.value = [], _.value = 0, b.value = null, ct(null), S = null, s.value = null, f.value = !1;
				}
			}
		},
		onRemoteStateUpdate: ie,
		sendCommand: ae,
		notifyTransportCommand: function(e, t) {
			let n = o.value;
			if (n && io(n, e, t?.position)) try {
				ae(e, t);
			} catch {}
		},
		refreshState: oe,
		refreshMembers: async function(t) {
			if (a.value) try {
				let e = await M(t).getMembers(a.value.id);
				c.value = e;
			} catch (t) {
				throw d.value = u(t, i?.locale, e("syncplay.errorRefreshMembers")), t;
			}
		},
		clearError: function() {
			d.value = null;
		},
		retryRealtimeConnection: function() {
			return un();
		},
		updateLocalPosition: function(e) {
			Object.is(_.value, e) || (_.value = e);
		},
		applyPendingPlayMedia: function(e) {
			s.value = e, o.value &&= {
				...o.value,
				currentMediaId: e.mediaId
			};
		},
		consumePendingPlayMedia: function() {
			s.value = null;
		}
	};
});
export { ca as a, ai as c, ot as d, nt as f, sa as i, ta as l, ei as n, na as o, oi as r, ra as s, co as t, tt as u };

//# sourceMappingURL=useSyncPlayStore-Clkf-Zcz.js.map