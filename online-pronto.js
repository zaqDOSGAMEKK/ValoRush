/* Tactic Rush — online via WebSocket.
   Substitui window.claude.use('room'), então o código do jogo não muda. */
(function () {
  'use strict';

  // >>> TROQUE pelo endereço do seu servidor (use wss:// em produção)
  var SERVER_URL = 'wss://valorush.onrender.com';

  var SEND_MS = 33, PING_MS = 25000, WAKE_MS = 4000, DEADLINE_MS = 75000, RETRY_MS = 2500;

  function bad(k) { return k === '__proto__' || k === 'constructor' || k === 'prototype'; }
  function merge(t, s) {
    if (s && typeof s === 'object')
      for (var k in s) if (Object.prototype.hasOwnProperty.call(s, k) && !bad(k)) t[k] = s[k];
    return t;
  }

  function join(code) {
    return new Promise(function (resolve, reject) {
      if (!SERVER_URL || SERVER_URL.indexOf('SEU-SERVIDOR') > -1) {
        console.warn('[online] configure SERVER_URL em online.js');
        reject(new Error('SERVER_URL não configurado'));
        return;
      }
      var ws = null, myId = null, peers = {}, cbs = [], pend = null;
      var sendT = null, nT = null, pingT = null, wakeT = null, retryT = null;
      var done = false, closed = false, t0 = Date.now();

      function notify() {
        if (nT) return;
        nT = setTimeout(function () {
          nT = null;
          cbs.slice().forEach(function (f) { try { f(); } catch (e) { console.error(e); } });
        }, 0);
      }
      function fail(e) {
        if (done) return;
        done = true; clearTimeout(wakeT); clearTimeout(retryT);
        console.warn('[online]', e && e.message);
        try { ws && ws.close(); } catch (_) {}
        reject(e);
      }
      function flush() {
        sendT = null;
        if (!pend || !ws || ws.readyState !== 1) return;
        var d = pend; pend = null;
        try { ws.send(JSON.stringify({ t: 'p', d: d })); } catch (_) {}
      }

      var room = {
        presence: function (p) {
          if (closed || !myId || !p) return;
          var q = merge({}, p); delete q.jt;           // ordem de entrada vem do servidor
          merge(peers[myId], q);
          pend = merge(pend || {}, q);
          if (!sendT) sendT = setTimeout(flush, SEND_MS);
          notify();
        },
        peers: function () {
          if (closed) return [];
          return Object.keys(peers).map(function (id) {
            return { peer: id, presence: peers[id], isMe: id === myId, sameTab: id === myId };
          });
        },
        onPeers: function (f) { cbs.push(f); },
        leave: function () { try { ws.close(); } catch (_) {} }
      };

      function connect() {
        var s;
        try { s = new WebSocket(SERVER_URL); } catch (e) { fail(e); return; }
        ws = s;
        s.onopen = function () { s.send(JSON.stringify({ t: 'join', room: code })); };
        s.onmessage = function (ev) {
          var m; try { m = JSON.parse(ev.data); } catch (_) { return; }
          if (m.t === 'welcome') {
            myId = m.id; peers = {};
            for (var id in m.peers) if (!bad(id)) peers[id] = merge({}, m.peers[id]);
            if (!peers[myId]) peers[myId] = {};
            done = true; clearTimeout(wakeT);
            pingT = setInterval(function () { if (s.readyState === 1) s.send('{"t":"k"}'); }, PING_MS);
            resolve(room); notify();
          } else if (m.t === 'join') {
            if (!bad(m.id)) { peers[m.id] = merge({}, m.d); notify(); }
          } else if (m.t === 'p') {
            if (!bad(m.id)) { peers[m.id] = merge(peers[m.id] || {}, m.d); notify(); }
          } else if (m.t === 'leave') {
            delete peers[m.id]; notify();
          } else if (m.t === 'full') {
            fail(new Error('sala cheia'));
          }
        };
        s.onerror = function () {};                      // o onclose vem logo depois
        s.onclose = function () {
          if (s !== ws) return;
          clearInterval(pingT);
          if (!done) {                                   // servidor dormindo/offline: tenta de novo
            if (Date.now() - t0 < DEADLINE_MS) retryT = setTimeout(connect, RETRY_MS);
            else fail(new Error('tempo esgotado'));
            return;
          }
          closed = true; peers = {}; notify();           // caiu no meio da partida
        };
      }

      wakeT = setTimeout(function () {
        var el = document.getElementById('ms');
        if (el && !done) el.textContent = 'Acordando o servidor (pode levar até 1 min)...';
      }, WAKE_MS);
      connect();
    });
  }

  window.claude = window.claude || {};
  window.claude.use = function (name) {
    return Promise.resolve(name === 'room' ? { join: join } : null);
  };
})();
