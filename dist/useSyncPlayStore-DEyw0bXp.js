import { C as e, O as t, S as n, b as r, o as i, t as a } from "./client-DSrX78E5.js";
import { n as o } from "./useMessages-Qs_FZ56k.js";
import { t as s } from "./useAuthStore-CfdXKA8K.js";
import { computed as c, inject as l, ref as u } from "vue";
import { defineStore as d } from "pinia";
// src/utils/syncplaySha256.ts
var f = [
	1116352408,
	1899447441,
	3049323471,
	3921009573,
	961987163,
	1508970993,
	2453635748,
	2870763221,
	3624381080,
	310598401,
	607225278,
	1426881987,
	1925078388,
	2162078206,
	2614888103,
	3248222580,
	3835390401,
	4022224774,
	264347078,
	604807628,
	770255983,
	1249150122,
	1555081692,
	1996064986,
	2554220882,
	2821834349,
	2952996808,
	3210313671,
	3336571891,
	3584528711,
	113926993,
	338241895,
	666307205,
	773529912,
	1294757372,
	1396182291,
	1695183700,
	1986661051,
	2177026350,
	2456956037,
	2730485921,
	2820302411,
	3259730800,
	3345764771,
	3516065817,
	3600352804,
	4094571909,
	275423344,
	430227734,
	506948616,
	659060556,
	883997877,
	958139571,
	1322822218,
	1537002063,
	1747873779,
	1955562222,
	2024104815,
	2227730452,
	2361852424,
	2428436474,
	2756734187,
	3204031479,
	3329325298
];
function p(e, t) {
	return (e >>> t | e << 32 - t) >>> 0;
}
function m(e) {
	let t = [];
	for (let n = 0; n < e.length; n += 1) {
		let r = e.codePointAt(n);
		r > 65535 && (n += 1), r < 128 ? t.push(r) : r < 2048 ? t.push(192 | r >>> 6, 128 | r & 63) : r < 65536 ? t.push(224 | r >>> 12, 128 | r >>> 6 & 63, 128 | r & 63) : t.push(240 | r >>> 18, 128 | r >>> 12 & 63, 128 | r >>> 6 & 63, 128 | r & 63);
	}
	return t;
}
function h(e) {
	let t = m(e), n = t.length * 8;
	for (t.push(128); t.length % 64 != 56;) t.push(0);
	let r = Math.floor(n / 4294967296), i = n % 4294967296;
	t.push(r >>> 24 & 255, r >>> 16 & 255, r >>> 8 & 255, r & 255, i >>> 24 & 255, i >>> 16 & 255, i >>> 8 & 255, i & 255);
	let a = 1779033703, o = 3144134277, s = 1013904242, c = 2773480762, l = 1359893119, u = 2600822924, d = 528734635, h = 1541459225, g = /* @__PURE__ */ new Int32Array(64);
	for (let e = 0; e < t.length; e += 64) {
		for (let n = 0; n < 16; n += 1) {
			let r = e + n * 4;
			g[n] = (t[r] << 24 | t[r + 1] << 16 | t[r + 2] << 8 | t[r + 3]) >>> 0;
		}
		for (let e = 16; e < 64; e += 1) {
			let t = (p(g[e - 15], 7) ^ p(g[e - 15], 18) ^ g[e - 15] >>> 3) >>> 0, n = (p(g[e - 2], 17) ^ p(g[e - 2], 19) ^ g[e - 2] >>> 10) >>> 0;
			g[e] = g[e - 16] + t + g[e - 7] + n >>> 0;
		}
		let n = a, r = o, i = s, m = c, _ = l, v = u, y = d, b = h;
		for (let e = 0; e < 64; e += 1) {
			let t = (p(_, 6) ^ p(_, 11) ^ p(_, 25)) >>> 0, a = (_ & v ^ ~_ & y) >>> 0, o = b + t + a + f[e] + g[e] >>> 0, s = ((p(n, 2) ^ p(n, 13) ^ p(n, 22)) >>> 0) + ((n & r ^ n & i ^ r & i) >>> 0) >>> 0;
			b = y, y = v, v = _, _ = m + o >>> 0, m = i, i = r, r = n, n = o + s >>> 0;
		}
		a = a + n >>> 0, o = o + r >>> 0, s = s + i >>> 0, c = c + m >>> 0, l = l + _ >>> 0, u = u + v >>> 0, d = d + y >>> 0, h = h + b >>> 0;
	}
	return [
		a,
		o,
		s,
		c,
		l,
		u,
		d,
		h
	].map((e) => (e >>> 0).toString(16).padStart(8, "0")).join("");
}
function g(e) {
	if (e === "") throw Error("hashGroupPassword: refusing to hash an empty password — omit the password_hash field instead");
	return h(e);
}
// src/api/socketHint.ts
var _ = {
	wsUrl: null,
	wsPath: null
}, v = /^wss?:\/\/[^/?#@]+$/i, y = /^\/[^?#]*$/;
function b(e) {
	if (typeof e != "object" || !e) return _;
	let t = e;
	if (typeof t.wsUrl != "string" || !v.test(t.wsUrl)) return _;
	let n = typeof t.wsPath == "string" && y.test(t.wsPath) ? t.wsPath.replace(/\/+$/, "") : null;
	return {
		wsUrl: t.wsUrl,
		wsPath: n
	};
}
function x() {
	return typeof window > "u" ? _ : b(window.__PHLIX__);
}
// node_modules/@phlix/syncplay/dist/phlix-syncplay.js
var S = {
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
}, C = Object.freeze([
	S.GROUP_CREATE,
	S.GROUP_JOIN,
	S.GROUP_LEAVE,
	S.GROUP_STATE,
	S.GROUP_LIST,
	S.PLAYBACK_PLAY,
	S.PLAYBACK_PAUSE,
	S.PLAYBACK_SEEK,
	S.PLAYBACK_QUEUE,
	S.PLAYBACK_SYNC,
	S.CHAT,
	S.TYPING,
	S.HOST_TRANSFER,
	S.HOST_ELECT,
	S.TIME_PING,
	S.TIME_PONG,
	S.TIME_SYNC,
	S.ERROR,
	S.INFO
]);
function w(e) {
	return C.includes(e);
}
function T(e) {
	"@babel/helpers - typeof";
	return T = typeof Symbol == "function" && typeof Symbol.iterator == "symbol" ? function(e) {
		return typeof e;
	} : function(e) {
		return e && typeof Symbol == "function" && e.constructor === Symbol && e !== Symbol.prototype ? "symbol" : typeof e;
	}, T(e);
}
function E(e, t) {
	if (T(e) != "object" || !e) return e;
	var n = e[Symbol.toPrimitive];
	if (n !== void 0) {
		var r = n.call(e, t || "default");
		if (T(r) != "object") return r;
		throw TypeError("@@toPrimitive must return a primitive value.");
	}
	return (t === "string" ? String : Number)(e);
}
function ee(e) {
	var t = E(e, "string");
	return T(t) == "symbol" ? t : t + "";
}
function D(e, t, n) {
	return (t = ee(t)) in e ? Object.defineProperty(e, t, {
		value: n,
		enumerable: !0,
		configurable: !0,
		writable: !0
	}) : e[t] = n, e;
}
function O(e, t) {
	var n = Object.keys(e);
	if (Object.getOwnPropertySymbols) {
		var r = Object.getOwnPropertySymbols(e);
		t && (r = r.filter(function(t) {
			return Object.getOwnPropertyDescriptor(e, t).enumerable;
		})), n.push.apply(n, r);
	}
	return n;
}
function k(e) {
	for (var t = 1; t < arguments.length; t++) {
		var n = arguments[t] == null ? {} : arguments[t];
		t % 2 ? O(Object(n), !0).forEach(function(t) {
			D(e, t, n[t]);
		}) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(n)) : O(Object(n)).forEach(function(t) {
			Object.defineProperty(e, t, Object.getOwnPropertyDescriptor(n, t));
		});
	}
	return e;
}
function te(e, t, n) {
	return k(k({}, t), {}, {
		type: e,
		protocol_version: 1,
		timestamp: n()
	});
}
function A(e) {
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
		return k(k({}, r), e);
	})() : n;
	return j(i), i;
}
function j(e) {
	return typeof e.type == "string" && w(e.type);
}
function ne(e) {
	return JSON.stringify(e);
}
var re = .1, M = .99, N = 1.01, ie = class {
	constructor(e) {
		D(this, "samples", []), D(this, "driftRate", 1), D(this, "now", void 0), D(this, "samplesVersion", 0), D(this, "cacheVersion", -1), D(this, "cachedOffset", 0), D(this, "cachedLatency", 0), D(this, "cachedIsStable", !1), this.now = e;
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
		this.driftRate = 1 + re * i / 1e3, this.driftRate = Math.min(N, Math.max(M, this.driftRate));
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
};
function P(e, t) {
	if (e === null) return !0;
	let n = t - e;
	return !(n >= 0 && n <= 1e3);
}
var ae = 250, oe = 2e3, se = class e {
	constructor(t) {
		D(this, "send", void 0), D(this, "now", void 0), D(this, "memberId", void 0), D(this, "memberName", void 0), D(this, "options", void 0), D(this, "timeSync", void 0), D(this, "seekThrottleMs", void 0), D(this, "seekWindowOpen", !1), D(this, "pendingSeek", null), D(this, "seekFlushTimer", null), D(this, "group", null), D(this, "stateFoldStamp", null), D(this, "intendsMembership", !0), D(this, "destroyed", !1), D(this, "lastPingSendTime", null), D(this, "connectionEpoch", 0), D(this, "pingEpoch", 0), D(this, "consecutiveSyncRejections", 0), this.options = t, this.send = t.send, this.now = t.now, this.memberId = t.memberId, this.memberName = t.memberName ?? "Host", this.timeSync = new ie(t.now), this.seekThrottleMs = e.parseSeekThrottleMs(t.seekThrottleMs);
	}
	static parseSeekThrottleMs(e) {
		if (e === void 0) return ae;
		if (typeof e != "number" || !Number.isFinite(e) || e < 0 || e > 2147483647) throw TypeError(`SyncPlayClient: seekThrottleMs must be a finite number in [0, 2147483647] (0 disables the seek coalescing throttle), got ${String(e)}`);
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
		r !== void 0 && (i.password_hash = r), this.intendsMembership = !0, this.dispatch(S.GROUP_CREATE, i);
	}
	joinGroup(t, n) {
		let r = e.parsePasswordHash(n);
		if (this.destroyed) return;
		let i = {
			group_id: t,
			member_id: this.memberId,
			member_name: this.memberName
		};
		r !== void 0 && (i.password_hash = r), this.intendsMembership = !0, this.dispatch(S.GROUP_JOIN, i);
	}
	leaveGroup() {
		if (this.group === null) return !1;
		this.cancelSeekCoalescing();
		let e = this.group.group_id;
		return this.group = null, this.intendsMembership = !1, this.dispatch(S.GROUP_LEAVE, {
			group_id: e,
			member_id: this.memberId
		}), !0;
	}
	sendPlay(t) {
		return e.assertPosition("position", t), this.group !== null && (this.dispatch(S.PLAYBACK_PLAY, k({
			group_id: this.group.group_id,
			member_id: this.memberId,
			position: t
		}, this.isSyncReady() ? { server_time: this.getSynchronizedTime() } : {})), !0);
	}
	sendPause(t) {
		return e.assertPosition("position", t), this.group !== null && (this.dispatch(S.PLAYBACK_PAUSE, k({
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
		this.group !== null && this.dispatch(S.PLAYBACK_SEEK, k({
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
		return e.assertPosition("position", t), this.group !== null && (this.dispatch(S.PLAYBACK_SYNC, k({
			group_id: this.group.group_id,
			member_id: this.memberId,
			position: t,
			is_playing: n
		}, this.isSyncReady() ? { server_time: this.getSynchronizedTime() } : {})), !0);
	}
	listGroups() {
		return !this.destroyed && (this.dispatch(S.GROUP_LIST, {}), !0);
	}
	sendQueue(e) {
		if (!Array.isArray(e)) throw TypeError("SyncPlayClient: queue must be an array");
		let t = [];
		for (let n of e) {
			if (typeof n != "object" || !n || typeof n.media_id != "string") throw TypeError("SyncPlayClient: every queue item needs a string media_id");
			let e = { media_id: n.media_id };
			n.media_info !== void 0 && (e.media_info = n.media_info), t.push(e);
		}
		return this.group !== null && (this.dispatch(S.PLAYBACK_QUEUE, {
			group_id: this.group.group_id,
			queue: t
		}), !0);
	}
	transferHost(e) {
		if (typeof e != "string" || e === "") throw TypeError("SyncPlayClient: newHostId must be a non-empty string");
		return this.group !== null && (this.dispatch(S.HOST_TRANSFER, {
			group_id: this.group.group_id,
			current_host_id: this.memberId,
			new_host_id: e
		}), !0);
	}
	sendChat(e) {
		return this.group !== null && (this.dispatch(S.CHAT, {
			group_id: this.group.group_id,
			member_id: this.memberId,
			message: e
		}), !0);
	}
	sendTyping(e) {
		return this.group !== null && (this.dispatch(S.TYPING, {
			group_id: this.group.group_id,
			member_id: this.memberId,
			is_typing: e
		}), !0);
	}
	pingTime() {
		if (this.destroyed) return;
		let e = Math.trunc(this.now());
		P(this.lastPingSendTime, e) && (this.lastPingSendTime = e, this.pingEpoch = this.connectionEpoch, this.dispatch(S.TIME_PING, { client_time: e }));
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
		let t = A(e);
		if (t === null) {
			var n, r;
			(n = (r = this.options).onFrameDropped) == null || n.call(r, "undecodable", e);
			return;
		}
		if (!j(t)) {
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
			case S.TIME_PONG:
				this.handleTimePong(o);
				break;
			case S.GROUP_STATE:
				this.handleGroupState(o);
				break;
			case S.PLAYBACK_PLAY:
				this.handlePlayback("play", o);
				break;
			case S.PLAYBACK_PAUSE:
				this.handlePlayback("pause", o);
				break;
			case S.PLAYBACK_SEEK:
				this.handleSeek(o);
				break;
			case S.HOST_ELECT:
				this.handleHostElect(o);
				break;
			case S.INFO:
				this.handleInfo(o);
				break;
			case S.ERROR:
				this.handleError(o);
				break;
			case S.TYPING:
				this.handleTyping(o);
				break;
			case S.HOST_TRANSFER:
				this.handleHostTransfer(o);
				break;
			case S.PLAYBACK_SYNC:
				this.handlePlaybackSync(o);
				break;
			case S.TIME_SYNC:
				this.handleTimeSync(o);
				break;
			case S.GROUP_LIST:
				this.handleGroupList(o);
				break;
			case S.CHAT:
				this.handleChat(o);
				break;
			case S.PLAYBACK_QUEUE:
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
		let n;
		return n = Array.isArray(e) ? e.filter((e) => typeof e == "object" && !!e) : e && typeof e == "object" ? Object.entries(e).filter(([, e]) => typeof e == "object" && !!e).map(([e, t]) => k(k({}, t), {}, { id: e })) : [], n.map((e) => ({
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
		return e.freezeGroup(k(k({}, t), {}, {
			host_id: n,
			members: t.members.map((e) => k(k({}, e), {}, { is_host: e.id === n }))
		}));
	}
	static serverTimeToMs(e) {
		return e < 0xe8d4a51000 ? e * 1e3 : e;
	}
	static saneServerStamp(t) {
		if (!(typeof t != "number" || !Number.isFinite(t) || t < 1e3)) return t >= 0xe8d4a51000 || t >= 1e9 && t < 4e9 ? e.serverTimeToMs(t) : void 0;
	}
	static serverTimeOrNow(t, n) {
		return e.saneServerStamp(t) ?? n();
	}
	static pongServerTimeOrReject(t, n) {
		if (t >= 0xe8d4a51000 || t >= 1e9 && t < 4e9) {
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
				if (n = k(k({}, n), {}, { members: r }), this.group = e.foldHostId(n, a), i !== void 0) {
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
		} else this.group = e.freezeGroup(k(k({}, i), {}, { queue: c })), (n = (r = this.options).onQueueChanged) == null || n.call(r, c);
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
		this.send(te(e, t, this.now));
	}
};
// src/api/syncplay.ts
function F(e, t = 0) {
	return typeof e == "number" && Number.isFinite(e) ? e : typeof e == "string" && e.trim() !== "" && Number.isFinite(Number(e)) ? Number(e) : t;
}
function I(e) {
	return e / 1e3;
}
function L(e) {
	let t = F(e, 0);
	return (/* @__PURE__ */ new Date((t > 0 ? t : Date.now() / 1e3) * 1e3)).toISOString();
}
function ce(e) {
	return e.group_id ?? e.id ?? "";
}
function R(e) {
	let t = e?.members;
	return t ? (Array.isArray(t) ? t : Object.entries(t).map(([e, t]) => ({
		id: e,
		...t
	}))).map((e) => ({
		id: e.id ?? "",
		name: e.name ?? "Unknown",
		role: e.is_host === !0 ? "owner" : "contributor",
		isOnline: !0,
		lastSeen: L(e.joined_at)
	})) : [];
}
function le(e) {
	switch (e.playback_state) {
		case "playing": return "playing";
		case "paused": return "paused";
		default: return e.is_playing === !0 ? "playing" : "waiting";
	}
}
function ue(e) {
	let t = e ?? {}, n = ce(t);
	return {
		id: n,
		name: t.group_name ?? t.name ?? "",
		isPublic: t.has_password !== !0,
		memberCount: F(t.member_count, R(t).length),
		roomId: n,
		hostUserId: t.host_id ?? void 0,
		createdAt: L(t.created_at)
	};
}
function de(e) {
	let t = e ?? {}, n = ce(t), r = le(t);
	return {
		id: n,
		roomId: n,
		createdBy: t.host_id ?? "",
		createdAt: L(t.created_at),
		state: r,
		currentMediaId: t.current_media_id ?? null,
		playbackPosition: I(F(t.playback_position)),
		playbackRate: +(r === "playing"),
		serverTime: F(t.last_activity_at, Math.floor(Date.now() / 1e3)),
		lastSync: L(t.last_activity_at),
		activeUsers: R(t),
		roles: Object.fromEntries(R(t).map((e) => [e.id, e.role]))
	};
}
var fe = class {
	constructor(e) {
		t(this, "client", void 0), this.client = new a({ baseUrl: e });
	}
	async createRoom(e) {
		return ue((await this.client.post("/api/v1/syncplay/groups", e)).group);
	}
	async joinRoom(e, t, n) {
		let r = {};
		t !== void 0 && t !== "" && (r.memberName = t), n !== void 0 && n !== "" && (r.password = n);
		let i = await this.client.post(`/api/v1/syncplay/groups/${encodeURIComponent(e)}/join`, Object.keys(r).length > 0 ? r : void 0);
		return {
			room: ue(i.group),
			session: de(i.group)
		};
	}
	async leaveRoom(e) {
		await this.client.post(`/api/v1/syncplay/groups/${encodeURIComponent(e)}/leave`);
	}
	async getState(e) {
		return de((await this.client.get(`/api/v1/syncplay/groups/${encodeURIComponent(e)}`)).group);
	}
	async getMembers(e) {
		return R((await this.client.get(`/api/v1/syncplay/groups/${encodeURIComponent(e)}`)).group);
	}
	async listGroups() {
		let e = await this.client.get("/api/v1/syncplay/groups");
		return Array.isArray(e.groups) ? e.groups.map(ue) : [];
	}
	async listPublicRooms() {
		return (await this.listGroups()).filter((e) => e.isPublic);
	}
};
function pe(t) {
	if (!(t instanceof e) || t.status !== 400) return !1;
	let n = t.body;
	return typeof n == "object" && !!n && n.error === "Invalid password";
}
var me = null, he = null;
function z(e) {
	return me && he === e || (me = new fe(e), he = e), me;
}
var B = {
	log: () => {},
	warn: () => {},
	error: () => {}
}, ge = null;
function _e(e) {
	ge = e;
}
var ve = null;
function ye(e) {
	ve = e;
}
var V = null, H = null, U = 0, be = 5, xe = 1e3, W = null;
function G() {
	W !== null && (clearTimeout(W), W = null);
}
var Se = 0, K = !1, q = !1, Ce = null;
function we(e) {
	Ce = e;
}
var J = () => {
	q && (B.log("[SyncPlay] online wake — retrying the remembered room with a fresh budget"), Oe());
}, Te = () => {
	typeof document < "u" && document.visibilityState === "visible" && J();
}, Ee = !1;
function De(e) {
	Ee !== e && (typeof window < "u" && (e ? (window.addEventListener("online", J), document.addEventListener("visibilitychange", Te)) : (window.removeEventListener("online", J), document.removeEventListener("visibilitychange", Te))), Ee = e);
}
function Y(e) {
	q !== e && (q = e, De(e), Ce?.(e));
}
function Oe() {
	return !q || !H ? !1 : (Y(!1), U = 0, Le(H), !0);
}
var X = null, ke = null, Ae = null, Z = null, Q = null;
function je() {
	try {
		return i().getAccessToken();
	} catch {
		return null;
	}
}
function Me(e) {
	let t = x();
	if (t.wsUrl !== null) return `${t.wsUrl}${t.wsPath ?? ""}?room=${encodeURIComponent(e)}`;
	let n = typeof window < "u" ? window.location : null, r = n?.hostname ?? "localhost";
	return `${n?.protocol === "https:" ? "wss:" : "ws:"}//${r}:8097?room=${encodeURIComponent(e)}`;
}
function Ne() {
	let e = je();
	return e ? ["bearer", e] : void 0;
}
function Pe(e) {
	if (X) try {
		let t = JSON.parse(e.data);
		X.handleIncoming(t);
	} catch {
		Se++, K || (K = !0, B.warn("[SyncPlay] Dropping malformed WebSocket frame (JSON parse failed); further parse failures this session are counted silently"));
	}
}
function Fe(e) {
	if (!(e && e.target !== V) && !q) {
		if (V = null, X && X.onDisconnect(), H && W === null && U < be) {
			let e = xe * 2 ** U;
			U++;
			let t = H;
			B.log(`[SyncPlay] WebSocket closed, reconnecting in ${e}ms (attempt ${U})`), W = setTimeout(() => {
				W = null, q || H === t && Le(t);
			}, e);
		} else U >= be && (B.warn("[SyncPlay] Max reconnect attempts reached, giving up"), U = 0, X = null, G(), Y(!0));
	}
}
function Ie(e, t, n, r, i) {
	U = 0, Y(!1), Z = i ?? null, G(), Se = 0, K = !1, Le(e, t, n, r);
}
function Le(e, t, n, r) {
	if (t && (Q = t), V && H !== e) {
		let e = V;
		e.onopen = null, e.onmessage = null, e.onclose = null, e.onerror = null, e.close(), V = null, H = null, X = null;
	}
	if (V && H === e) return;
	H = e;
	let i = n ?? ke ?? `member_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`, a = r ?? Ae ?? "Anonymous";
	ke = i, Ae = a, X = new se({
		send: (e) => {
			V && V.readyState === WebSocket.OPEN && V.send(ne(e));
		},
		now: () => Date.now(),
		memberId: i,
		memberName: a,
		onPlaybackCommand: (e) => {
			Q && Q({
				type: e.type,
				position: I(e.position),
				roomId: H ?? void 0
			});
		},
		onPlaybackSync: (e, t, n, r) => {
			Q && Q({
				type: n ? "play" : "pause",
				position: I(t),
				roomId: H ?? void 0,
				serverTimeMs: r
			});
		},
		onDisconnect: () => {},
		onError: (e, t) => {
			B.error(`[SyncPlay] Error: ${e} - ${t}`), ge?.(e, t), ve?.(e, t);
		},
		onInfo: (e) => {
			B.log(`[SyncPlay] Info: ${e}`);
		}
	});
	let o = Me(e);
	B.log(`[SyncPlay] Opening WebSocket to ${o}`);
	let s;
	try {
		s = new WebSocket(o, Ne());
	} catch (e) {
		B.error("[SyncPlay] WebSocket constructor refused the handshake", e), Fe();
		return;
	}
	V = s, s.onopen = () => {
		B.log("[SyncPlay] WebSocket connected"), U = 0, X && H && X.joinGroup(H, Z ?? void 0);
	}, s.onmessage = Pe, s.onclose = Fe, s.onerror = (e) => {
		B.error("[SyncPlay] WebSocket error", e);
	};
}
function Re() {
	if (X) {
		try {
			X.leaveGroup();
		} catch {}
		X.onDisconnect(), X = null;
	}
	if (V) {
		let e = V;
		e.onopen = null, e.onmessage = null, e.onclose = null, e.onerror = null, e.close(), V = null;
	}
	H = null, U = 0, G(), Y(!1), Z = null;
}
function ze(e) {
	X && V && V.readyState === WebSocket.OPEN && X.reportPosition(e.playbackPosition, e.playbackRate > 0);
}
function Be(e) {
	if (!X || !V || V.readyState !== WebSocket.OPEN) return !1;
	switch (e.type) {
		case "play": return X.sendPlay(e.position ?? 0), !0;
		case "pause": return X.sendPause(e.position ?? 0), !0;
		case "seek":
			if (e.position !== void 0) {
				let t = X.getGroup()?.playback_position;
				return typeof t != "number" || !Number.isFinite(t) || t < 0 ? !1 : X.sendSeek(t, e.position);
			}
			return !1;
		case "sync":
			if (e.position !== void 0) {
				let t = e.rate === void 0 ? X.getGroup()?.playback_state === "playing" : e.rate > 0;
				return X.reportPosition(e.position, t);
			}
			return !1;
	}
}
function Ve(e) {
	return typeof e == "object" && !!e && !Array.isArray(e);
}
function He(e, t) {
	if (!Ve(e)) return null;
	let n = e[t];
	return typeof n == "string" && n !== "" ? n : null;
}
function Ue(e, t) {
	let i = He(e, "code");
	if (i !== null && n(i)) return r(i, t);
	let a = He(e, "error");
	return a === "AccessScheduled" ? r("access.scheduled", t) : a === "StreamLimitExceeded" ? r("stream.limit_exceeded", t) : null;
}
function $(t, i, a) {
	if (t instanceof e) {
		let e = He(t.body, "code");
		if (e !== null && n(e)) return r(e, i);
	}
	return t instanceof Error && t.message !== "" && console.error("[phlix-ui] unlocalized error detail:", t.message), a;
}
function We(e, t) {
	return $(e, t, r(null, t));
}
var Ge = .25;
function Ke(e, t) {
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
var qe = .5;
function Je(e, t, n) {
	if (!e) return !0;
	switch (t) {
		case "play": return e.state !== "playing";
		case "pause": return e.state !== "paused";
		case "seek": return n === void 0 || Math.abs(e.playbackPosition - n) > qe;
		default: return !1;
	}
}
var Ye = 5e3;
function Xe() {
	let e = s().user;
	if (e) {
		for (let t of [
			e.name,
			e.username,
			e.email
		]) if (typeof t == "string" && t.trim() !== "") return t.trim();
	}
}
var Ze = class extends Error {
	constructor(e) {
		super(`SyncPlay '${e}' command was not delivered to the group`), t(this, "commandType", void 0), this.commandType = e, this.name = "SyncPlayCommandNotDeliveredError";
	}
}, Qe = d("phlix-syncplay", () => {
	let { t: e } = o(), t = l("phlixConfig", null), n = u(null), r = u(null), i = u(null), a = u([]), s = u(null), d = u(!1), f = u(!1);
	we((e) => {
		f.value = e;
	});
	let p = u(0), m = 0, h = u(null), _ = null, v = null;
	function y() {
		return Date.now() + (h.value ?? 0);
	}
	function b() {
		m = y();
	}
	function x(e) {
		if (e === void 0 || !Number.isFinite(e)) return;
		let t = e - Date.now(), n = h.value;
		if (n === null) {
			h.value = t;
			return;
		}
		let r = t - n;
		Math.abs(r) <= 500 ? h.value = n + r * Ge : h.value = t;
	}
	let S = c(() => r.value !== null), C = c(() => r.value ? r.value.state === "playing" || r.value.state === "paused" : !1), w = c(() => a.value.filter((e) => e.isOnline)), T = c(() => {
		let e = r.value;
		if (!e || e.state === "paused" || e.state === "waiting") return 0;
		let t = (y() - m) / 1e3, n = e.playbackPosition + t * e.playbackRate;
		return p.value - n;
	}), E = c(() => r.value ? r.value.state === "waiting" ? "re-syncing" : Math.abs(T.value) > 2 ? "outOfSync" : "synced" : "outOfSync");
	function ee() {
		let e = r.value;
		e ? e.state === "playing" && ze({
			sessionId: e.id,
			playbackPosition: p.value * 1e3,
			playbackRate: e.playbackRate > 0 ? e.playbackRate : 1,
			serverTime: e.serverTime,
			timestamp: (/* @__PURE__ */ new Date()).toISOString()
		}) : O();
	}
	function D() {
		O(), _ = setInterval(ee, Ye);
	}
	function O() {
		_ !== null && (clearInterval(_), _ = null);
	}
	function k(e) {
		i.value = e, r.value &&= {
			...r.value,
			currentMediaId: e.mediaId
		};
	}
	function te() {
		i.value = null;
	}
	function A(e, t, i, o, s) {
		let { room: c, session: l } = i;
		r.value = l, h.value = null, b(), n.value = {
			...n.value ?? {},
			...c,
			currentSession: l
		}, a.value = l.activeUsers, Ie(t, (e) => {
			M(e);
		}, void 0, o, s), v = e, ye(() => ae()), D();
	}
	async function j(r, i) {
		d.value = !0, s.value = null;
		let a = null;
		try {
			let e = z(r), t = Xe(), o = i.password !== void 0 && i.password.trim() !== "" ? i.password : void 0, s = o === void 0 ? void 0 : g(o), c = await e.createRoom({
				name: i.name,
				...o === void 0 ? {} : { password: o },
				memberName: t
			});
			n.value = c, a = c.id, A(r, c.id, await e.joinRoom(c.id, t, o), t, s);
		} catch (n) {
			if (s.value = $(n, t?.locale, e("syncplay.errorCreate")), a !== null) try {
				await z(r).leaveRoom(a);
			} catch {}
			throw n;
		} finally {
			d.value = !1;
		}
	}
	async function ne(n, r, i) {
		d.value = !0, s.value = null;
		try {
			let e = z(n), t = Xe(), a = i !== void 0 && i !== "" ? i : void 0, o = a === void 0 ? void 0 : g(a);
			A(n, r, await e.joinRoom(r, t, a), t, o);
		} catch (n) {
			throw s.value = $(n, t?.locale, e("syncplay.errorJoin")), n;
		} finally {
			d.value = !1;
		}
	}
	async function re(o) {
		if (n.value) {
			d.value = !0, s.value = null;
			try {
				let r = z(o);
				try {
					await r.leaveRoom(n.value.id);
				} catch (n) {
					s.value = $(n, t?.locale, e("syncplay.errorLeave"));
				}
			} finally {
				O(), Re(), n.value = null, r.value = null, a.value = [], p.value = 0, h.value = null, ye(null), v = null, i.value = null, d.value = !1;
			}
		}
	}
	function M(e) {
		if (!r.value) return;
		x("serverTimeMs" in e ? e.serverTimeMs : void 0);
		let t = Ke(r.value, e);
		t.reanchor && b(), r.value = t.session;
	}
	function N(t, n, i) {
		if (r.value) {
			if (!Be({
				type: n,
				position: i?.position === void 0 ? void 0 : i.position * 1e3,
				rate: i?.rate,
				issuedBy: r.value.createdBy,
				issuedAt: (/* @__PURE__ */ new Date()).toISOString()
			})) throw s.value = e("syncplay.commandNotDelivered"), new Ze(n);
			if (r.value) {
				let e = Ke(r.value, {
					type: n,
					position: i?.position,
					rate: i?.rate
				});
				e.reanchor && b(), r.value = e.session;
			}
		}
	}
	function ie(e, t, n) {
		let i = r.value;
		if (i && Je(i, t, n?.position)) try {
			N(e, t, n);
		} catch {}
	}
	async function P(n) {
		if (r.value) try {
			let e = await z(n).getState(r.value.id);
			r.value = e, b();
		} catch (n) {
			throw s.value = $(n, t?.locale, e("syncplay.errorRefreshState")), n;
		}
	}
	function ae() {
		let e = v;
		r.value && e && P(e).catch(() => {});
	}
	async function oe(r) {
		if (n.value) try {
			let e = await z(r).getMembers(n.value.id);
			a.value = e;
		} catch (n) {
			throw s.value = $(n, t?.locale, e("syncplay.errorRefreshMembers")), n;
		}
	}
	function se() {
		s.value = null;
	}
	function F() {
		return Oe();
	}
	function I(e) {
		Object.is(p.value, e) || (p.value = e);
	}
	return {
		currentRoom: n,
		currentSession: r,
		members: a,
		error: s,
		isLoading: d,
		reconnectExhausted: f,
		localPlaybackPosition: p,
		pendingPlayMedia: i,
		isInRoom: S,
		isSynced: C,
		onlineMembers: w,
		syncStatus: E,
		driftAmount: T,
		serverClockOffsetMs: h,
		createAndJoinRoom: j,
		joinRoom: ne,
		leaveRoom: re,
		onRemoteStateUpdate: M,
		sendCommand: N,
		notifyTransportCommand: ie,
		refreshState: P,
		refreshMembers: oe,
		clearError: se,
		retryRealtimeConnection: F,
		updateLocalPosition: I,
		applyPendingPlayMedia: k,
		consumePendingPlayMedia: te
	};
});
export { fe as a, x as c, Ue as i, $ as n, pe as o, We as r, _e as s, Qe as t };

//# sourceMappingURL=useSyncPlayStore-DEyw0bXp.js.map