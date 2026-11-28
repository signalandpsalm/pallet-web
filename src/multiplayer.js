// WebRTC PeerJS Co-op Multiplayer + Offline Virtual Friend Mode
// Zero-backend static-host friendly: lazy-loads PeerJS 1.5.4 only on createRoom/joinRoom.

const PEERJS_CDN_URL = 'https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js';
const PEER_ID_PREFIX = 'palletweb-pal-';
const ROOM_CHARSET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const MAX_REMOTE_PEERS = 8;
const MAX_CHAT_MESSAGES = 30;
const CHAT_BUBBLE_DURATION = 5.5;
const STATE_THROTTLE_MS = 65;

const VIRTUAL_BOT_CHATS = [
  'Exploring PalletWeb together!',
  'Catching cozy pixel vibes today ✨',
  'Have you tried the Pixel Beat Painter?',
  'Check out Starlight Harbor & the Arcade!',
  'PixelBuddy reporting for co-op duty!',
  'Let us go check the Sky Observatory 🌟',
  'Smooth frames and retro tunes ♪',
];

let peerJsLoadPromise = null;

function normalizeRoomCode(raw) {
  if (typeof raw !== 'string') return null;
  let cleaned = raw.trim().toUpperCase().replace(/[^A-Z0-9-]/g, '');
  if (cleaned.startsWith('PAL-')) {
    cleaned = cleaned.slice(4);
  } else if (cleaned.startsWith('PAL')) {
    cleaned = cleaned.slice(3);
  }
  cleaned = cleaned.replace(/-/g, '');
  if (!/^[A-Z0-9]{4}$/.test(cleaned)) return null;
  return `PAL-${cleaned}`;
}

function toPeerId(roomCode) {
  const normalized = normalizeRoomCode(roomCode);
  if (!normalized) return null;
  return `${PEER_ID_PREFIX}${normalized.slice(4).toLowerCase()}`;
}

function generateRoomCode() {
  let suffix = '';
  for (let i = 0; i < 4; i += 1) {
    suffix += ROOM_CHARSET[Math.floor(Math.random() * ROOM_CHARSET.length)];
  }
  return `PAL-${suffix}`;
}

export function getRoomCodeFromUrl(urlInput = null) {
  try {
    let search = '';
    if (typeof urlInput === 'string' && urlInput.length > 0) {
      const parsed = new URL(urlInput, 'https://palletweb.local');
      search = parsed.search;
    } else if (typeof window !== 'undefined' && window.location) {
      search = window.location.search || '';
    }
    if (!search) return null;
    const params = new URLSearchParams(search);
    const raw = params.get('room');
    return normalizeRoomCode(raw);
  } catch {
    return null;
  }
}

export function buildInviteUrl(roomCode) {
  const normalized = normalizeRoomCode(roomCode);
  if (!normalized) return '';
  try {
    if (typeof window !== 'undefined' && window.location) {
      const url = new URL(window.location.href);
      url.searchParams.set('room', normalized);
      return url.toString();
    }
  } catch {
    // Fallback for non-browser environments
  }
  return `?room=${encodeURIComponent(normalized)}`;
}

function loadPeerJs() {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return Promise.resolve(null);
  }
  if (typeof window.Peer === 'function') {
    return Promise.resolve(window.Peer);
  }
  if (peerJsLoadPromise) return peerJsLoadPromise;

  peerJsLoadPromise = new Promise((resolve) => {
    let settled = false;
    const finish = (PeerCtor) => {
      if (settled) return;
      settled = true;
      if (!PeerCtor) peerJsLoadPromise = null;
      resolve(PeerCtor || null);
    };

    const existing = document.querySelector(`script[src="${PEERJS_CDN_URL}"]`);
    const script = existing || document.createElement('script');

    const timer = setTimeout(() => {
      finish(typeof window.Peer === 'function' ? window.Peer : null);
    }, 10000);

    const onLoad = () => {
      clearTimeout(timer);
      finish(typeof window.Peer === 'function' ? window.Peer : null);
    };

    const onError = () => {
      clearTimeout(timer);
      finish(null);
    };

    script.addEventListener('load', onLoad, { once: true });
    script.addEventListener('error', onError, { once: true });

    if (!existing) {
      script.src = PEERJS_CDN_URL;
      script.async = true;
      script.crossOrigin = 'anonymous';
      (document.head || document.documentElement || document.body).appendChild(script);
    }
  });

  return peerJsLoadPromise;
}

function sanitizeName(name) {
  if (typeof name !== 'string') return 'Trainer';
  const trimmed = name.trim().slice(0, 18);
  return trimmed || 'Trainer';
}

function sanitizeText(text, maxLen = 140) {
  if (typeof text !== 'string') return '';
  return text.trim().slice(0, maxLen);
}

function clonePeer(peer) {
  return { ...peer };
}

export class MultiplayerManager {
  constructor(optionsOrCallback = {}) {
    const opts =
      typeof optionsOrCallback === 'function'
        ? { onUpdate: optionsOrCallback }
        : optionsOrCallback || {};

    this.onUpdate = typeof opts.onUpdate === 'function' ? opts.onUpdate : null;
    this.localName = sanitizeName(opts.name || 'Trainer');
    this.localId = `local-${Math.random().toString(36).slice(2, 8)}`;

    this.mode = 'offline'; // 'offline' | 'connecting' | 'host' | 'client' | 'error'
    this.statusText = 'Offline';
    this.lastError = null;
    this.roomCode = null;

    this._peer = null;
    this._hostConn = null;
    this._connections = new Map(); // host only: peerId -> DataConnection
    this._peers = new Map(); // peerId -> peer state
    this._chatLog = [];

    this._localState = {
      id: this.localId,
      name: this.localName,
      sceneId: 'town',
      x: 240,
      y: 240,
      facing: 'down',
      moving: false,
      walkFrame: 0,
      skin: 'classic',
      hat: 'none',
      pet: 'none',
    };

    this._lastSentAt = 0;
    this._throttleTimer = null;
    this._pendingStateBroadcast = false;

    this._virtualFriendActive = false;
    this._botWanderTimer = 0;
    this._botChatTimer = 8;
    this._botChatIndex = 0;
  }

  _emitUpdate() {
    if (!this.onUpdate) return;
    try {
      this.onUpdate({
        status: this.getStatus(),
        peers: this.getAllPeers(),
        chatLog: this.getChatLog(),
      });
    } catch {
      // Never break multiplayer loop from UI callback error
    }
  }

  _pushChat(entry) {
    this._chatLog.push({
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      senderId: entry.senderId || 'unknown',
      name: sanitizeName(entry.name),
      text: sanitizeText(entry.text, 140),
      timestamp: entry.timestamp || Date.now(),
      isSelf: Boolean(entry.isSelf),
      isVirtual: Boolean(entry.isVirtual),
      isEmote: Boolean(entry.isEmote),
    });
    if (this._chatLog.length > MAX_CHAT_MESSAGES) {
      this._chatLog.splice(0, this._chatLog.length - MAX_CHAT_MESSAGES);
    }
  }

  _upsertRemotePeer(data) {
    if (!data || !data.id || data.id === this.localId) return;
    const existing = this._peers.get(data.id);
    const nextX = Number.isFinite(data.x) ? data.x : existing?.targetX ?? 240;
    const nextY = Number.isFinite(data.y) ? data.y : existing?.targetY ?? 240;

    if (!existing) {
      this._peers.set(data.id, {
        id: data.id,
        name: sanitizeName(data.name),
        sceneId: data.sceneId || 'town',
        x: nextX,
        y: nextY,
        targetX: nextX,
        targetY: nextY,
        facing: data.facing || 'down',
        moving: Boolean(data.moving),
        walkFrame: Number(data.walkFrame) || 0,
        skin: data.skin || 'classic',
        hat: data.hat || 'none',
        pet: data.pet || 'none',
        chatBubble: null,
        chatBubbleTimer: 0,
        emote: null,
        emoteTimer: 0,
        isVirtual: Boolean(data.isVirtual),
      });
      return;
    }

    const sceneChanged = data.sceneId && data.sceneId !== existing.sceneId;
    existing.name = sanitizeName(data.name || existing.name);
    existing.sceneId = data.sceneId || existing.sceneId;
    existing.targetX = nextX;
    existing.targetY = nextY;
    if (sceneChanged) {
      existing.x = nextX;
      existing.y = nextY;
    }
    if (data.facing) existing.facing = data.facing;
    if (typeof data.moving === 'boolean') existing.moving = data.moving;
    if (Number.isFinite(data.walkFrame)) existing.walkFrame = data.walkFrame;
    if (data.skin) existing.skin = data.skin;
    if (data.hat !== undefined) existing.hat = data.hat;
    if (data.pet !== undefined) existing.pet = data.pet;
  }

  _broadcastAsHost(payload, excludePeerId = null) {
    for (const [peerId, conn] of this._connections.entries()) {
      if (peerId === excludePeerId) continue;
      if (conn && conn.open) {
        try {
          conn.send(payload);
        } catch {
          // Ignore broken peer socket; close handler will clean up
        }
      }
    }
  }

  _sendToNetwork(payload) {
    if (this.mode === 'host') {
      this._broadcastAsHost(payload);
    } else if (this.mode === 'client' && this._hostConn && this._hostConn.open) {
      try {
        this._hostConn.send(payload);
      } catch {
        // Ignore transient send error
      }
    }
  }

  _teardownNetwork(preserveVirtual = true) {
    if (this._throttleTimer) {
      clearTimeout(this._throttleTimer);
      this._throttleTimer = null;
    }
    this._pendingStateBroadcast = false;

    for (const conn of this._connections.values()) {
      try {
        conn.close();
      } catch {
        // Ignore
      }
    }
    this._connections.clear();

    if (this._hostConn) {
      try {
        this._hostConn.close();
      } catch {
        // Ignore
      }
      this._hostConn = null;
    }

    if (this._peer) {
      try {
        this._peer.destroy();
      } catch {
        // Ignore
      }
      this._peer = null;
    }

    const bot = preserveVirtual ? this._peers.get('virtual-bot') : null;
    this._peers.clear();
    if (bot) {
      this._peers.set('virtual-bot', bot);
    }
  }

  setName(name) {
    this.localName = sanitizeName(name);
    this._localState.name = this.localName;
    this._sendToNetwork({
      type: 'peer-state',
      peer: { ...this._localState, id: this.localId, name: this.localName },
    });
    this._emitUpdate();
    return this.localName;
  }

  async createRoom() {
    this._teardownNetwork(true);
    this.mode = 'connecting';
    this.statusText = 'Loading P2P...';
    this.lastError = null;
    this._emitUpdate();

    try {
      const PeerCtor = await loadPeerJs();
      if (!PeerCtor) {
        this.mode = 'error';
        this.statusText = 'P2P unavailable (offline or blocked)';
        this.lastError = 'Failed to load PeerJS';
        this._emitUpdate();
        return { ok: false, error: this.lastError };
      }

      const roomCode = generateRoomCode();
      const peerId = toPeerId(roomCode);

      return await new Promise((resolve) => {
        let settled = false;
        const finish = (result) => {
          if (settled) return;
          settled = true;
          resolve(result);
        };

        let peer;
        try {
          peer = new PeerCtor(peerId, { debug: 0 });
        } catch (err) {
          this.mode = 'error';
          this.statusText = 'Failed to initialize P2P';
          this.lastError = err?.message || 'Peer init failed';
          this._emitUpdate();
          finish({ ok: false, error: this.lastError });
          return;
        }

        this._peer = peer;

        const connectTimeout = setTimeout(() => {
          if (!settled) {
            this._teardownNetwork(true);
            this.mode = 'error';
            this.statusText = 'Room creation timed out';
            this.lastError = 'Connection timeout';
            this._emitUpdate();
            finish({ ok: false, error: this.lastError });
          }
        }, 12000);

        peer.on('open', (id) => {
          clearTimeout(connectTimeout);
          this.localId = id;
          this._localState.id = id;
          this.roomCode = roomCode;
          this.mode = 'host';
          this.statusText = `Hosting ${roomCode}`;
          this.lastError = null;
          this._emitUpdate();
          finish({ ok: true, roomCode });
        });

        peer.on('connection', (conn) => {
          this._handleHostIncomingConnection(conn);
        });

        peer.on('error', (err) => {
          clearTimeout(connectTimeout);
          const msg = err?.message || err?.type || 'Peer error';
          if (!settled) {
            this._teardownNetwork(true);
            this.mode = 'error';
            this.statusText = `Error: ${msg}`;
            this.lastError = msg;
            this._emitUpdate();
            finish({ ok: false, error: msg });
          } else {
            this.lastError = msg;
            this.statusText = `Connection warning: ${msg}`;
            this._emitUpdate();
          }
        });

        peer.on('disconnected', () => {
          if (this.mode === 'host') {
            this.statusText = 'Signaling disconnected';
            this._emitUpdate();
          }
        });
      });
    } catch (err) {
      this.mode = 'error';
      this.statusText = 'Could not create room';
      this.lastError = err?.message || 'Unexpected error';
      this._emitUpdate();
      return { ok: false, error: this.lastError };
    }
  }

  _handleHostIncomingConnection(conn) {
    if (!conn) return;

    const remoteCount = this._connections.size;
    if (remoteCount >= MAX_REMOTE_PEERS) {
      conn.on('open', () => {
        try {
          conn.send({ type: 'room-full', maxPeers: MAX_REMOTE_PEERS });
        } catch {
          // Ignore
        }
        setTimeout(() => {
          try {
            conn.close();
          } catch {
            // Ignore
          }
        }, 50);
      });
      return;
    }

    const remoteId = conn.peer;
    this._connections.set(remoteId, conn);

    conn.on('open', () => {
      const existingPeers = [];
      existingPeers.push({ ...this._localState, id: this.localId, name: this.localName });
      for (const peer of this._peers.values()) {
        if (!peer.isVirtual && peer.id !== remoteId) {
          existingPeers.push(clonePeer(peer));
        }
      }
      try {
        conn.send({
          type: 'welcome',
          roomCode: this.roomCode,
          peers: existingPeers,
        });
      } catch {
        // Ignore
      }
      this._emitUpdate();
    });

    conn.on('data', (msg) => {
      if (!msg || typeof msg !== 'object') return;
      if (msg.type === 'peer-state' && msg.peer) {
        const peerData = { ...msg.peer, id: remoteId, isVirtual: false };
        this._upsertRemotePeer(peerData);
        this._broadcastAsHost({ type: 'peer-state', peer: peerData }, remoteId);
        this._emitUpdate();
      } else if (msg.type === 'chat') {
        const text = sanitizeText(msg.text, 140);
        if (!text) return;
        const sender = this._peers.get(remoteId);
        const name = sanitizeName(msg.name || sender?.name || 'Friend');
        if (sender) {
          sender.chatBubble = text;
          sender.chatBubbleTimer = CHAT_BUBBLE_DURATION;
        }
        const chatPayload = {
          type: 'chat',
          senderId: remoteId,
          name,
          text,
          timestamp: Date.now(),
        };
        this._pushChat(chatPayload);
        this._broadcastAsHost(chatPayload, remoteId);
        this._emitUpdate();
      } else if (msg.type === 'emote') {
        const emoji = sanitizeText(msg.emoji, 12);
        if (!emoji) return;
        const sender = this._peers.get(remoteId);
        const name = sanitizeName(msg.name || sender?.name || 'Friend');
        if (sender) {
          sender.emote = emoji;
          sender.emoteTimer = CHAT_BUBBLE_DURATION;
          sender.chatBubble = emoji;
          sender.chatBubbleTimer = CHAT_BUBBLE_DURATION;
        }
        this._broadcastAsHost(
          { type: 'emote', senderId: remoteId, name, emoji },
          remoteId
        );
        this._emitUpdate();
      }
    });

    const cleanup = () => {
      this._connections.delete(remoteId);
      if (this._peers.delete(remoteId)) {
        this._broadcastAsHost({ type: 'peer-leave', peerId: remoteId });
        this._emitUpdate();
      }
    };

    conn.on('close', cleanup);
    conn.on('error', cleanup);
  }

  async joinRoom(code) {
    const normalized = normalizeRoomCode(code);
    if (!normalized) {
      this.mode = 'error';
      this.statusText = 'Invalid room code (use PAL-XXXX)';
      this.lastError = 'Invalid room code';
      this._emitUpdate();
      return { ok: false, error: this.lastError };
    }

    this._teardownNetwork(true);
    this.mode = 'connecting';
    this.statusText = `Joining ${normalized}...`;
    this.lastError = null;
    this._emitUpdate();

    try {
      const PeerCtor = await loadPeerJs();
      if (!PeerCtor) {
        this.mode = 'error';
        this.statusText = 'P2P unavailable (offline or blocked)';
        this.lastError = 'Failed to load PeerJS';
        this._emitUpdate();
        return { ok: false, error: this.lastError };
      }

      const hostPeerId = toPeerId(normalized);

      return await new Promise((resolve) => {
        let settled = false;
        const finish = (result) => {
          if (settled) return;
          settled = true;
          resolve(result);
        };

        let peer;
        try {
          peer = new PeerCtor(undefined, { debug: 0 });
        } catch (err) {
          this.mode = 'error';
          this.statusText = 'Failed to initialize P2P';
          this.lastError = err?.message || 'Peer init failed';
          this._emitUpdate();
          finish({ ok: false, error: this.lastError });
          return;
        }

        this._peer = peer;

        const connectTimeout = setTimeout(() => {
          if (!settled) {
            this._teardownNetwork(true);
            this.mode = 'error';
            this.statusText = `Could not reach ${normalized}`;
            this.lastError = 'Connection timeout';
            this._emitUpdate();
            finish({ ok: false, error: this.lastError });
          }
        }, 12000);

        peer.on('open', (myId) => {
          this.localId = myId;
          this._localState.id = myId;
          const conn = peer.connect(hostPeerId, { reliable: true });
          this._hostConn = conn;

          conn.on('open', () => {
            clearTimeout(connectTimeout);
            this.roomCode = normalized;
            this.mode = 'client';
            this.statusText = `Connected to ${normalized}`;
            this.lastError = null;
            try {
              conn.send({
                type: 'peer-state',
                peer: { ...this._localState, id: this.localId, name: this.localName },
              });
            } catch {
              // Ignore
            }
            this._emitUpdate();
            finish({ ok: true, roomCode: normalized });
          });

          conn.on('data', (msg) => {
            this._handleClientMessage(msg);
          });

          conn.on('close', () => {
            clearTimeout(connectTimeout);
            if (!settled) {
              this.mode = 'error';
              this.statusText = 'Connection closed by host';
              this.lastError = 'Connection closed';
              this._emitUpdate();
              finish({ ok: false, error: this.lastError });
            } else if (this.mode === 'client') {
              this.leaveRoom();
            }
          });

          conn.on('error', (err) => {
            clearTimeout(connectTimeout);
            const msg = err?.message || 'Connection error';
            if (!settled) {
              this._teardownNetwork(true);
              this.mode = 'error';
              this.statusText = `Error: ${msg}`;
              this.lastError = msg;
              this._emitUpdate();
              finish({ ok: false, error: msg });
            }
          });
        });

        peer.on('error', (err) => {
          clearTimeout(connectTimeout);
          const msg = err?.message || err?.type || 'Peer error';
          if (!settled) {
            this._teardownNetwork(true);
            this.mode = 'error';
            this.statusText = `Error: ${msg}`;
            this.lastError = msg;
            this._emitUpdate();
            finish({ ok: false, error: msg });
          } else {
            this.lastError = msg;
            this._emitUpdate();
          }
        });
      });
    } catch (err) {
      this.mode = 'error';
      this.statusText = 'Could not join room';
      this.lastError = err?.message || 'Unexpected error';
      this._emitUpdate();
      return { ok: false, error: this.lastError };
    }
  }

  _handleClientMessage(msg) {
    if (!msg || typeof msg !== 'object') return;
    if (msg.type === 'room-full') {
      this.lastError = `Room is full (max ${msg.maxPeers || MAX_REMOTE_PEERS})`;
      this.statusText = this.lastError;
      this._teardownNetwork(true);
      this.mode = 'error';
      this.roomCode = null;
      this._emitUpdate();
      return;
    }

    if (msg.type === 'welcome' && Array.isArray(msg.peers)) {
      for (const peer of msg.peers) {
        this._upsertRemotePeer({ ...peer, isVirtual: false });
      }
      this._emitUpdate();
      return;
    }

    if (msg.type === 'peer-state' && msg.peer) {
      this._upsertRemotePeer({ ...msg.peer, isVirtual: false });
      this._emitUpdate();
      return;
    }

    if (msg.type === 'peer-leave' && msg.peerId) {
      if (this._peers.delete(msg.peerId)) {
        this._emitUpdate();
      }
      return;
    }

    if (msg.type === 'chat') {
      const text = sanitizeText(msg.text, 140);
      if (!text) return;
      const peer = this._peers.get(msg.senderId);
      if (peer) {
        peer.chatBubble = text;
        peer.chatBubbleTimer = CHAT_BUBBLE_DURATION;
      }
      this._pushChat({
        senderId: msg.senderId,
        name: msg.name || peer?.name || 'Friend',
        text,
        timestamp: msg.timestamp || Date.now(),
        isSelf: msg.senderId === this.localId,
      });
      this._emitUpdate();
      return;
    }

    if (msg.type === 'emote') {
      const emoji = sanitizeText(msg.emoji, 12);
      if (!emoji) return;
      const peer = this._peers.get(msg.senderId);
      if (peer) {
        peer.emote = emoji;
        peer.emoteTimer = CHAT_BUBBLE_DURATION;
        peer.chatBubble = emoji;
        peer.chatBubbleTimer = CHAT_BUBBLE_DURATION;
      }
      this._emitUpdate();
    }
  }

  leaveRoom() {
    this._teardownNetwork(true);
    this.mode = 'offline';
    this.roomCode = null;
    this.lastError = null;
    this.statusText = this._virtualFriendActive ? 'Offline (Virtual Friend)' : 'Offline';
    this._emitUpdate();
  }

  sendLocalState(stateObj = {}) {
    if (!stateObj || typeof stateObj !== 'object') return;
    this._localState = {
      ...this._localState,
      ...stateObj,
      id: this.localId,
      name: this.localName,
    };

    if (this.mode !== 'host' && this.mode !== 'client') return;

    const now = Date.now();
    const elapsed = now - this._lastSentAt;

    const flush = () => {
      this._lastSentAt = Date.now();
      this._pendingStateBroadcast = false;
      this._sendToNetwork({
        type: 'peer-state',
        peer: { ...this._localState, id: this.localId, name: this.localName },
      });
    };

    if (elapsed >= STATE_THROTTLE_MS) {
      if (this._throttleTimer) {
        clearTimeout(this._throttleTimer);
        this._throttleTimer = null;
      }
      flush();
    } else if (!this._throttleTimer) {
      this._pendingStateBroadcast = true;
      this._throttleTimer = setTimeout(() => {
        this._throttleTimer = null;
        if (this._pendingStateBroadcast) flush();
      }, STATE_THROTTLE_MS - elapsed);
    }
  }

  sendChat(text) {
    const clean = sanitizeText(text, 140);
    if (!clean) return false;

    const entry = {
      senderId: this.localId,
      name: this.localName,
      text: clean,
      timestamp: Date.now(),
      isSelf: true,
    };
    this._pushChat(entry);

    this._sendToNetwork({
      type: 'chat',
      senderId: this.localId,
      name: this.localName,
      text: clean,
      timestamp: entry.timestamp,
    });

    this._emitUpdate();
    return true;
  }

  sendEmote(emoji) {
    const clean = sanitizeText(emoji, 12);
    if (!clean) return false;

    this._sendToNetwork({
      type: 'emote',
      senderId: this.localId,
      name: this.localName,
      emoji: clean,
    });

    this._emitUpdate();
    return true;
  }

  toggleVirtualFriend(sceneId = 'town', nearX = 240, nearY = 240) {
    if (this._virtualFriendActive || this._peers.has('virtual-bot')) {
      this._virtualFriendActive = false;
      this._peers.delete('virtual-bot');
      if (this.mode === 'offline') {
        this.statusText = 'Offline';
      }
      this._emitUpdate();
      return false;
    }

    const baseX = Number.isFinite(nearX) ? nearX : this._localState.x;
    const baseY = Number.isFinite(nearY) ? nearY : this._localState.y;
    const spawnX = baseX + 34;
    const spawnY = baseY + 10;
    const greeting = 'Hey! PixelBuddy is here to hang out! ✨';

    const bot = {
      id: 'virtual-bot',
      name: 'PixelBuddy',
      sceneId: sceneId || this._localState.sceneId || 'town',
      x: spawnX,
      y: spawnY,
      targetX: spawnX,
      targetY: spawnY,
      facing: 'left',
      moving: false,
      walkFrame: 0,
      skin: 'cyber',
      hat: 'catears',
      pet: 'clawd',
      chatBubble: greeting,
      chatBubbleTimer: CHAT_BUBBLE_DURATION,
      emote: '✨',
      emoteTimer: CHAT_BUBBLE_DURATION,
      isVirtual: true,
    };

    this._virtualFriendActive = true;
    this._botWanderTimer = 2.0;
    this._botChatTimer = 10.0;
    this._peers.set('virtual-bot', bot);
    this._pushChat({
      senderId: 'virtual-bot',
      name: 'PixelBuddy',
      text: greeting,
      isVirtual: true,
    });

    if (this.mode === 'offline') {
      this.statusText = 'Offline (Virtual Friend)';
    }

    this._emitUpdate();
    return true;
  }

  update(dt, localSceneId, localX, localY) {
    const safeDt = Math.max(0, Number(dt) || 0);
    if (localSceneId) this._localState.sceneId = localSceneId;
    if (Number.isFinite(localX)) this._localState.x = localX;
    if (Number.isFinite(localY)) this._localState.y = localY;

    let changed = false;

    // Smooth interpolation & bubble decay for all peers
    const lerpAlpha = Math.min(1, safeDt * 10);
    for (const peer of this._peers.values()) {
      const dx = peer.targetX - peer.x;
      const dy = peer.targetY - peer.y;
      const distSq = dx * dx + dy * dy;
      if (distSq > 0.25) {
        peer.x += dx * lerpAlpha;
        peer.y += dy * lerpAlpha;
        peer.moving = distSq > 4;
        if (peer.moving) {
          peer.walkFrame = (peer.walkFrame + safeDt * 7) % 4;
        }
      } else {
        peer.x = peer.targetX;
        peer.y = peer.targetY;
        peer.moving = false;
      }

      if (peer.chatBubbleTimer > 0) {
        peer.chatBubbleTimer = Math.max(0, peer.chatBubbleTimer - safeDt);
        if (peer.chatBubbleTimer === 0 && peer.chatBubble !== null) {
          peer.chatBubble = null;
          changed = true;
        }
      }

      if (peer.emoteTimer > 0) {
        peer.emoteTimer = Math.max(0, peer.emoteTimer - safeDt);
        if (peer.emoteTimer === 0 && peer.emote !== null) {
          peer.emote = null;
          changed = true;
        }
      }
    }

    // Virtual friend wandering + periodic chat bubbles
    const bot = this._peers.get('virtual-bot');
    if (bot && this._virtualFriendActive) {
      const anchorX = Number.isFinite(localX) ? localX : bot.x;
      const anchorY = Number.isFinite(localY) ? localY : bot.y;

      if (localSceneId && bot.sceneId !== localSceneId) {
        bot.sceneId = localSceneId;
        bot.x = anchorX + 32;
        bot.y = anchorY + 8;
        bot.targetX = bot.x;
        bot.targetY = bot.y;
        changed = true;
      }

      this._botWanderTimer -= safeDt;
      if (this._botWanderTimer <= 0) {
        this._botWanderTimer = 2.2 + Math.random() * 2.2;
        const angle = Math.random() * Math.PI * 2;
        const dist = 28 + Math.random() * 44;
        bot.targetX = Math.round(anchorX + Math.cos(angle) * dist);
        bot.targetY = Math.round(anchorY + Math.sin(angle) * dist);
        const dx = bot.targetX - bot.x;
        const dy = bot.targetY - bot.y;
        if (Math.abs(dx) > Math.abs(dy)) {
          bot.facing = dx >= 0 ? 'right' : 'left';
        } else {
          bot.facing = dy >= 0 ? 'down' : 'up';
        }
      }

      this._botChatTimer -= safeDt;
      if (this._botChatTimer <= 0) {
        this._botChatTimer = 11 + Math.random() * 6;
        const line = VIRTUAL_BOT_CHATS[this._botChatIndex % VIRTUAL_BOT_CHATS.length];
        this._botChatIndex += 1;
        bot.chatBubble = line;
        bot.chatBubbleTimer = CHAT_BUBBLE_DURATION;
        this._pushChat({
          senderId: 'virtual-bot',
          name: 'PixelBuddy',
          text: line,
          isVirtual: true,
        });
        changed = true;
      }
    }

    if (changed) {
      this._emitUpdate();
    }
  }

  getPeersInScene(sceneId) {
    const result = [];
    for (const peer of this._peers.values()) {
      if (peer.sceneId === sceneId) {
        result.push(clonePeer(peer));
      }
    }
    return result;
  }

  getAllPeers() {
    return Array.from(this._peers.values(), clonePeer);
  }

  getChatLog() {
    return this._chatLog.map((item) => ({ ...item }));
  }

  getStatus() {
    const remoteCount = Array.from(this._peers.values()).filter((p) => !p.isVirtual).length;
    return {
      mode: this.mode,
      statusText: this.statusText,
      roomCode: this.roomCode,
      peerId: this.localId,
      name: this.localName,
      peerCount: this._peers.size,
      remotePeerCount: remoteCount,
      maxPeers: MAX_REMOTE_PEERS,
      virtualFriend: this._virtualFriendActive,
      inviteUrl: this.roomCode ? buildInviteUrl(this.roomCode) : null,
      error: this.lastError,
    };
  }
}
