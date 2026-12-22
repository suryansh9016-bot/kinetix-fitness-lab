(() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  function __accessProp(key) {
    return this[key];
  }
  var __toCommonJS = (from) => {
    var entry = (__moduleCache ??= new WeakMap).get(from), desc;
    if (entry)
      return entry;
    entry = __defProp({}, "__esModule", { value: true });
    if (from && typeof from === "object" || typeof from === "function") {
      for (var key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(entry, key))
          __defProp(entry, key, {
            get: __accessProp.bind(from, key),
            enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable
          });
    }
    __moduleCache.set(from, entry);
    return entry;
  };
  var __moduleCache;

  // src/prelude.ts
  var exports_prelude = {};

  // src/tunnel-url.ts
  var B64_CHUNK = 32768;
  function computeSelfBaseDir(selfHref) {
    if (!selfHref)
      return "";
    let h = selfHref;
    const hash = h.indexOf("#");
    if (hash >= 0)
      h = h.slice(0, hash);
    const q = h.indexOf("?");
    if (q >= 0)
      h = h.slice(0, q);
    const slash = h.lastIndexOf("/");
    return slash >= 0 ? h.slice(0, slash + 1) : "";
  }
  function isSelfOriginUrl(u, selfBaseDir, selfHref, objectUrls) {
    if (!selfBaseDir || !u.startsWith(selfBaseDir))
      return false;
    if (u === selfHref)
      return false;
    return !objectUrls.has(u);
  }
  function isExternalUrl(u, selfBaseDir, selfHref, objectUrls) {
    if (!u)
      return false;
    if (u.startsWith("#"))
      return true;
    if (isSelfOriginUrl(u, selfBaseDir, selfHref, objectUrls))
      return false;
    if (u.startsWith("data:") || u.startsWith("blob:"))
      return true;
    if (u.startsWith("about:") || u.startsWith("javascript:"))
      return true;
    if (u.startsWith("//"))
      return true;
    if (/^[a-z][a-z0-9+.-]*:/i.test(u)) {
      return true;
    }
    return false;
  }
  function ownObjectUrl(scriptUrl, objectUrls) {
    const href = typeof scriptUrl === "string" ? scriptUrl : scriptUrl instanceof URL ? scriptUrl.href : null;
    return href !== null && href.startsWith("blob:") && objectUrls.has(href) ? href : null;
  }
  var WORKER_TUNNEL_SHIM = [
    "self.__tunnel=self.__tunnel||{",
    "fetch:function(){return self.fetch.apply(self,arguments)},",
    "XHR:self.XMLHttpRequest,WebSocket:self.WebSocket,EventSource:self.EventSource,",
    "Worker:self.Worker,import:function(s){return import(s)},",
    "Image:function(w,h){return new Image(w,h)},",
    "sendBeacon:function(){return false},",
    "getStyle:function(x){if(x==null)return x;try{return x.style}catch(e){return undefined}},",
    "setStyle:function(x,n,v){x.style[n]=v},",
    "setUrlProp:function(x,n,v){x[n]=v;return v},",
    "setAttr:function(x){return x.setAttribute.apply(x,[].slice.call(arguments,1))},",
    "setAttrNS:function(x){return x.setAttributeNS.apply(x,[].slice.call(arguments,1))},",
    "setInnerHTML:function(x,v,w){x[w||'innerHTML']=v},",
    "setStyleText:function(x,v){x.textContent=v},",
    "insertAdjacentHTML:function(x,p,v){return x.insertAdjacentHTML(p,v)},",
    `_importMeta:{url:self.location.href}};
`
  ].join("");
  function isWorkerScriptBlob(obj) {
    return obj instanceof Blob && (obj.type === "" || /javascript|ecmascript/i.test(obj.type));
  }
  function workerScriptBlob(script) {
    return new Blob([WORKER_TUNNEL_SHIM, script], { type: "text/javascript" });
  }
  function normalizeToRelPath(u, selfBaseDir) {
    let s = u;
    if (selfBaseDir && s.startsWith(selfBaseDir)) {
      s = s.slice(selfBaseDir.length);
    }
    s = s.replace(/^\.\//, "");
    s = s.replace(/^\/+/, "");
    return s;
  }
  function blobRequestPath(cacheKey) {
    if (!cacheKey.startsWith("blobs/"))
      return cacheKey;
    const query = cacheKey.indexOf("?");
    return query < 0 ? cacheKey : cacheKey.slice(0, query);
  }
  function blobInner(base, NativeURL) {
    if (base == null)
      return null;
    const s = typeof base === "string" ? base : base instanceof NativeURL ? base.href : String(base);
    return s.startsWith("blob:") ? s.slice("blob:".length) : null;
  }
  var OPAQUE_BLOB_ORIGIN = "https://hatch-cvm-opaque.invalid";
  function isAbsoluteUrlString(s, NativeURL) {
    try {
      new NativeURL(s);
      return true;
    } catch {
      return false;
    }
  }
  function resolveAgainstBlobBase(u, base, NativeURL) {
    const inner = blobInner(base, NativeURL);
    if (inner === null)
      return null;
    if (isAbsoluteUrlString(inner, NativeURL)) {
      return new NativeURL("blob:" + new NativeURL(u, inner).href);
    }
    const slash = inner.indexOf("/");
    const token = slash >= 0 ? inner.slice(0, slash) : inner;
    const path = slash >= 0 ? inner.slice(slash) : "/";
    const resolved = new NativeURL(u, OPAQUE_BLOB_ORIGIN + path);
    return new NativeURL("blob:" + token + resolved.pathname + resolved.search + resolved.hash);
  }
  function resolveTunnelUrl(url, base, selfHref, NativeURL) {
    const u = url == null ? "" : typeof url === "string" ? url : url instanceof NativeURL ? url.href : String(url);
    const uAbsolute = /^[a-z][a-z0-9+.-]*:/i.test(u) || u.startsWith("//");
    if (base !== undefined && base !== null && !uAbsolute) {
      const viaBlob = resolveAgainstBlobBase(u, base, NativeURL);
      if (viaBlob !== null)
        return viaBlob;
      return new NativeURL(u, base);
    }
    if (!uAbsolute && selfHref) {
      const viaBlob = resolveAgainstBlobBase(u, selfHref, NativeURL);
      if (viaBlob !== null)
        return viaBlob;
    }
    return base === undefined ? new NativeURL(u) : new NativeURL(u, base);
  }
  function bytesToBase64(bytes) {
    const u8 = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
    let s = "";
    for (let i = 0;i < u8.length; i += B64_CHUNK) {
      s += String.fromCharCode.apply(null, Array.from(u8.subarray(i, i + B64_CHUNK)));
    }
    return btoa(s);
  }
  function base64ToBytes(b64) {
    const bin = atob(b64);
    const out = new Uint8Array(bin.length);
    for (let i = 0;i < bin.length; i++)
      out[i] = bin.charCodeAt(i);
    return out;
  }
  function importMetaUrl(selfHref, selfBaseDir) {
    return selfBaseDir ? `${selfBaseDir}assets/cvm-bundle.js` : selfHref;
  }

  // src/download-links.ts
  function installDownloadLinks(fetchAsset, isExternalUrl, revokeDelayMs) {
    document.addEventListener("click", (event) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
        return;
      const anchor = event.composedPath().find((node) => node instanceof HTMLAnchorElement);
      if (!anchor?.hasAttribute("download"))
        return;
      const href = anchor.getAttribute("href");
      if (!href || isExternalUrl(href))
        return;
      event.preventDefault();
      const filename = anchor.download || resourceFilename(href);
      (async () => {
        const response = await fetchAsset(href);
        if (!response.ok) {
          throw new Error(`Artifact download failed: HTTP ${response.status}`);
        }
        const url = URL.createObjectURL(await response.blob());
        const link = document.createElement("a");
        link.href = url;
        link.download = filename;
        link.hidden = true;
        document.body.appendChild(link);
        try {
          link.click();
        } finally {
          link.remove();
          setTimeout(() => URL.revokeObjectURL(url), revokeDelayMs);
        }
      })().catch((error) => reportError(error));
    });
  }
  function resourceFilename(href) {
    const path = new URL(href, document.baseURI).pathname;
    const name = path.slice(path.lastIndexOf("/") + 1);
    try {
      return decodeURIComponent(name);
    } catch {
      return name;
    }
  }

  // src/fragment-links.ts
  function installFragmentLinks() {
    if (!location.href.startsWith("blob:null/"))
      return;
    const NativeURL = URL;
    const pushState = history.pushState.bind(history);
    const replaceState = history.replaceState.bind(history);
    window.addEventListener("click", (event) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
        return;
      const anchor = event.composedPath().find((node) => node instanceof HTMLAnchorElement);
      if (!anchor || anchor.hasAttribute("download"))
        return;
      const targetName = anchor.getAttribute("target") ?? document.querySelector("base[target]")?.getAttribute("target") ?? "";
      if (targetName !== "" && targetName.toLowerCase() !== "_self")
        return;
      const href = anchor.getAttribute("href");
      if (!href?.startsWith("#"))
        return;
      const oldURL = location.href;
      const nextURL = new NativeURL(href, oldURL);
      event.preventDefault();
      const changed = nextURL.href !== oldURL;
      if (changed) {
        pushState(null, "", nextURL.href);
      } else {
        replaceState(null, "", nextURL.href);
      }
      window.dispatchEvent(new PopStateEvent("popstate", { state: null }));
      const target = fragmentTarget(nextURL.hash);
      if (target) {
        target.scrollIntoView();
        if (target !== document.documentElement && (target instanceof HTMLElement || target instanceof SVGElement)) {
          const hadTabIndex = target.hasAttribute("tabindex");
          if (!hadTabIndex)
            target.setAttribute("tabindex", "-1");
          target.focus({ preventScroll: true });
          if (!hadTabIndex)
            target.removeAttribute("tabindex");
        }
      }
      if (changed) {
        queueMicrotask(() => window.dispatchEvent(new HashChangeEvent("hashchange", {
          oldURL,
          newURL: nextURL.href
        })));
      }
    });
  }
  function fragmentTarget(hash) {
    const bytes = hash.slice(1).replace(/%([0-9a-f]{2})/gi, (_match, hex) => String.fromCharCode(parseInt(hex, 16)));
    const fragment = new TextDecoder().decode(Uint8Array.from(bytes, (byte) => byte.charCodeAt(0)));
    if (fragment === "")
      return document.documentElement;
    const idTarget = document.getElementById(fragment);
    if (idTarget)
      return idTarget;
    const namedTarget = Array.from(document.getElementsByName(fragment)).find((node) => node instanceof HTMLAnchorElement);
    return namedTarget ?? (fragment.toLowerCase() === "top" ? document.documentElement : null);
  }

  // src/prelude.ts
  (function installTunnel() {
    installFragmentLinks();
    let port = null;
    let portReadyResolve = null;
    const portReady = new Promise((res) => {
      portReadyResolve = res;
    });
    const pending = new Map;
    const openWs = new Map;
    function newId() {
      return Math.random().toString(36).slice(2) + "-" + Date.now().toString(36);
    }
    function bytesToB64(bytes) {
      return bytesToBase64(bytes);
    }
    function b64ToBytes(b64) {
      return base64ToBytes(b64);
    }
    async function httpReq(method, path, body, headers) {
      const p = port ?? await portReady;
      const id = newId();
      const headerArr = [];
      if (headers) {
        const h = new Headers(headers);
        h.forEach((v, k) => headerArr.push([k, v]));
      }
      let bodyB64 = "";
      if (body != null && body !== "") {
        let bytes;
        if (typeof body === "string") {
          bytes = new TextEncoder().encode(body);
        } else if (body instanceof ArrayBuffer) {
          bytes = new Uint8Array(body);
        } else if (body instanceof Uint8Array) {
          bytes = body;
        } else if (body instanceof Blob) {
          bytes = new Uint8Array(await body.arrayBuffer());
        } else if (body instanceof FormData) {
          const boundary = "----HatchBoundary" + Math.random().toString(36).slice(2);
          let s = "";
          for (const [k, v] of body.entries()) {
            s += `--${boundary}\r
Content-Disposition: form-data; name="${k}"`;
            if (v instanceof File) {
              s += `; filename="${v.name}"\r
Content-Type: ${v.type || "application/octet-stream"}\r
\r
`;
              const fb = new Uint8Array(await v.arrayBuffer());
              s += new TextDecoder("latin1").decode(fb);
            } else {
              s += `\r
\r
${v}`;
            }
            s += `\r
`;
          }
          s += `--${boundary}--\r
`;
          bytes = new TextEncoder().encode(s);
          headerArr.push([
            "content-type",
            `multipart/form-data; boundary=${boundary}`
          ]);
        } else {
          bytes = new TextEncoder().encode(String(body));
        }
        bodyB64 = bytesToB64(bytes);
      }
      return new Promise((resolve, reject) => {
        pending.set(id, {
          resolve: (msg) => {
            if (msg.error) {
              reject(new Error(msg.error.message ?? "tunnel error"));
              return;
            }
            resolve({
              status: msg.status,
              headers: msg.headers,
              bytes: msg.bodyB64 ? b64ToBytes(msg.bodyB64) : new Uint8Array(0)
            });
          },
          reject
        });
        p.postMessage({
          type: "http.req",
          id,
          method,
          path,
          headers: headerArr,
          bodyB64
        });
      });
    }
    async function tunnelFetch(input, init) {
      let urlStr;
      let method = init?.method ?? "GET";
      let headers = init?.headers;
      let body = init?.body;
      if (input instanceof Request) {
        urlStr = input.url;
        method = init?.method ?? input.method;
        headers = init?.headers ?? input.headers;
        if (body == null && input.body) {
          body = await input.arrayBuffer();
        }
      } else {
        urlStr = String(input);
      }
      if (isExternalUrl2(urlStr)) {
        return originalFetch(input, init);
      }
      const relPath = normalizeToRelPath2(urlStr);
      const r = await httpReq(method, relPath, body ?? null, headers);
      const respHeaders = new Headers;
      for (const [k, v] of r.headers ?? [])
        respHeaders.set(k, v);
      return new Response(r.bytes, {
        status: r.status,
        headers: respHeaders
      });
    }

    class TunnelWebSocket extends EventTarget {
      readyState = 0;
      static CONNECTING = 0;
      static OPEN = 1;
      static CLOSING = 2;
      static CLOSED = 3;
      CONNECTING = 0;
      OPEN = 1;
      CLOSING = 2;
      CLOSED = 3;
      url;
      binaryType = "blob";
      bufferedAmount = 0;
      protocol = "";
      extensions = "";
      onopen = null;
      onmessage = null;
      onclose = null;
      onerror = null;
      _id;
      constructor(urlIn, _protocols) {
        super();
        const urlStr = String(urlIn);
        this.url = urlStr;
        this._id = newId();
        openWs.set(this._id, this);
        const path = normalizeToRelPath2(urlStr);
        (async () => {
          const p = port ?? await portReady;
          p.postMessage({ type: "ws.open", id: this._id, path });
        })();
      }
      _handle(msg) {
        if (msg.type === "ws.opened") {
          this.readyState = 1;
          const ev = new Event("open");
          this.onopen?.(ev);
          this.dispatchEvent(ev);
        } else if (msg.type === "ws.message") {
          const bytes = msg.dataB64 ? b64ToBytes(msg.dataB64) : new Uint8Array(0);
          let data;
          if (msg.binary) {
            data = this.binaryType === "arraybuffer" ? bytes.buffer : new Blob([bytes]);
          } else {
            data = new TextDecoder().decode(bytes);
          }
          const ev = new MessageEvent("message", { data });
          this.onmessage?.(ev);
          this.dispatchEvent(ev);
        } else if (msg.type === "ws.closed") {
          this.readyState = 3;
          const ev = new CloseEvent("close", {
            code: msg.code ?? 1000,
            reason: msg.reason ?? ""
          });
          this.onclose?.(ev);
          this.dispatchEvent(ev);
          openWs.delete(this._id);
        } else if (msg.type === "ws.error") {
          const ev = new Event("error");
          this.onerror?.(ev);
          this.dispatchEvent(ev);
        }
      }
      send(data) {
        (async () => {
          const p = port ?? await portReady;
          let bytes;
          let binary = false;
          if (typeof data === "string") {
            bytes = new TextEncoder().encode(data);
          } else if (data instanceof Blob) {
            bytes = new Uint8Array(await data.arrayBuffer());
            binary = true;
          } else if (data instanceof ArrayBuffer) {
            bytes = new Uint8Array(data);
            binary = true;
          } else if (ArrayBuffer.isView(data)) {
            bytes = new Uint8Array(data.buffer, data.byteOffset, data.byteLength);
            binary = true;
          } else {
            bytes = new TextEncoder().encode(String(data));
          }
          p.postMessage({
            type: "ws.send",
            id: this._id,
            dataB64: bytesToB64(bytes),
            binary
          });
        })();
      }
      close(code, reason) {
        (async () => {
          const p = port ?? await portReady;
          p.postMessage({ type: "ws.close", id: this._id, code, reason });
        })();
      }
      addEventListener(type, listener, options) {
        super.addEventListener(type, listener, options);
      }
    }

    class TunnelXHR extends EventTarget {
      static UNSENT = 0;
      static OPENED = 1;
      static HEADERS_RECEIVED = 2;
      static LOADING = 3;
      static DONE = 4;
      UNSENT = 0;
      OPENED = 1;
      HEADERS_RECEIVED = 2;
      LOADING = 3;
      DONE = 4;
      readyState = 0;
      status = 0;
      statusText = "";
      responseText = "";
      response = null;
      responseType = "";
      responseURL = "";
      withCredentials = false;
      timeout = 0;
      upload = new EventTarget;
      onreadystatechange = null;
      onload = null;
      onerror = null;
      onloadend = null;
      onabort = null;
      onprogress = null;
      ontimeout = null;
      _method = "GET";
      _url = "";
      _reqHeaders = [];
      _respHeaders = [];
      _aborted = false;
      open(method, url) {
        this._method = method;
        this._url = url;
        this.readyState = 1;
        this.onreadystatechange?.();
      }
      setRequestHeader(name, value) {
        this._reqHeaders.push([name, value]);
      }
      getAllResponseHeaders() {
        return this._respHeaders.map(([k, v]) => `${k}: ${v}`).join(`\r
`);
      }
      getResponseHeader(name) {
        const lc = name.toLowerCase();
        const hit = this._respHeaders.find(([k]) => k.toLowerCase() === lc);
        return hit ? hit[1] : null;
      }
      abort() {
        this._aborted = true;
        this.readyState = 0;
      }
      send(body) {
        if (isExternalUrl2(this._url)) {
          const real = new originalXHR;
          real.open(this._method, this._url);
          for (const [k, v] of this._reqHeaders)
            real.setRequestHeader(k, v);
          real.onload = () => {
            this.status = real.status;
            this.responseText = real.responseText;
            this.response = real.response;
            this.readyState = 4;
            this.onreadystatechange?.();
            this.onload?.();
            this.onloadend?.();
            this.dispatchEvent(new Event("load"));
          };
          real.onerror = () => {
            this.onerror?.();
            this.dispatchEvent(new Event("error"));
          };
          real.send(body);
          return;
        }
        const relPath = normalizeToRelPath2(this._url);
        httpReq(this._method, relPath, body ?? null, this._reqHeaders).then((r) => {
          if (this._aborted)
            return;
          this.status = r.status;
          this._respHeaders = r.headers ?? [];
          this.responseText = new TextDecoder().decode(r.bytes);
          if (this.responseType === "arraybuffer") {
            this.response = r.bytes.buffer;
          } else if (this.responseType === "blob") {
            this.response = new Blob([r.bytes]);
          } else if (this.responseType === "json") {
            try {
              this.response = JSON.parse(this.responseText);
            } catch {
              this.response = null;
            }
          } else {
            this.response = this.responseText;
          }
          this.readyState = 4;
          this.onreadystatechange?.();
          this.onload?.();
          this.onloadend?.();
          this.dispatchEvent(new Event("load"));
        }, () => {
          if (this._aborted)
            return;
          this.onerror?.();
          this.dispatchEvent(new Event("error"));
        });
      }
    }

    class TunnelEventSource extends EventTarget {
      static CONNECTING = 0;
      static OPEN = 1;
      static CLOSED = 2;
      readyState = 0;
      url;
      withCredentials = false;
      onopen = null;
      onmessage = null;
      onerror = null;
      constructor(url) {
        super();
        this.url = String(url);
        (async () => {
          try {
            const relPath = normalizeToRelPath2(this.url);
            const r = await httpReq("GET", relPath, null, [
              ["accept", "text/event-stream"]
            ]);
            this.readyState = 1;
            this.onopen?.(new Event("open"));
            const text = new TextDecoder().decode(r.bytes);
            for (const block of text.split(/\n\n/)) {
              const data = block.split(`
`).filter((l) => l.startsWith("data:")).map((l) => l.slice(5).trim()).join(`
`);
              if (data) {
                const ev = new MessageEvent("message", { data });
                this.onmessage?.(ev);
                this.dispatchEvent(ev);
              }
            }
            this.readyState = 2;
          } catch {
            this.onerror?.(new Event("error"));
          }
        })();
      }
      close() {
        this.readyState = 2;
      }
    }
    const SELF_HREF = (() => {
      try {
        return globalThis.location?.href ?? "";
      } catch {
        return "";
      }
    })();
    const SELF_BASE_DIR = computeSelfBaseDir(SELF_HREF);
    const objectUrls = new Set;
    const objectUrlScripts = new Map;
    function isSelfOriginUrl2(u) {
      return isSelfOriginUrl(u, SELF_BASE_DIR, SELF_HREF, objectUrls);
    }
    function isExternalUrl2(u) {
      return isExternalUrl(u, SELF_BASE_DIR, SELF_HREF, objectUrls);
    }
    function normalizeToRelPath2(u) {
      return normalizeToRelPath(u, SELF_BASE_DIR);
    }
    const URL_ATTRS = new Set([
      "src",
      "srcset",
      "href",
      "poster",
      "action",
      "formaction",
      "data",
      "background",
      "cite",
      "longdesc",
      "usemap",
      "manifest"
    ]);
    const URL_STYLE_PROPS = new Set([
      "background",
      "backgroundImage",
      "background-image",
      "borderImage",
      "border-image",
      "borderImageSource",
      "border-image-source",
      "listStyle",
      "list-style",
      "listStyleImage",
      "list-style-image",
      "cursor",
      "mask",
      "maskImage",
      "mask-image",
      "webkitMask",
      "-webkit-mask",
      "webkitMaskImage",
      "-webkit-mask-image",
      "content",
      "src"
    ]);
    const __BLOB_CACHE_MAX = 256;
    const __BLOB_REVOKE_DELAY_MS = 30000;
    const blobCache = new Map;
    const blobStats = {
      created: 0,
      revoked: 0,
      hits: 0,
      misses: 0,
      inFlightRevokes: 0
    };
    function __evictIfOverCap() {
      while (blobCache.size > __BLOB_CACHE_MAX) {
        const oldestKey = blobCache.keys().next().value;
        if (oldestKey === undefined)
          break;
        const ent = blobCache.get(oldestKey);
        blobCache.delete(oldestKey);
        blobStats.inFlightRevokes++;
        const t = setTimeout(() => {
          ent.url.then((u) => {
            if (typeof u === "string" && u.startsWith("blob:")) {
              try {
                URL.revokeObjectURL(u);
                blobStats.revoked++;
              } catch {}
            }
          }).catch(() => {}).finally(() => {
            blobStats.inFlightRevokes--;
          });
        }, __BLOB_REVOKE_DELAY_MS);
        ent.pendingRevoke = t;
      }
    }
    function resolveToBlobUrl(rel) {
      if (isExternalUrl2(rel))
        return Promise.resolve(rel);
      const hashIdx = rel.indexOf("#");
      const pathPart = hashIdx >= 0 ? rel.slice(0, hashIdx) : rel;
      const frag = hashIdx >= 0 ? rel.slice(hashIdx) : "";
      const key = normalizeToRelPath2(pathPart);
      let ent = blobCache.get(key);
      if (ent) {
        if (ent.pendingRevoke != null) {
          clearTimeout(ent.pendingRevoke);
          ent.pendingRevoke = undefined;
          blobStats.inFlightRevokes--;
        }
        blobCache.delete(key);
        blobCache.set(key, ent);
        blobStats.hits++;
      } else {
        blobStats.misses++;
        const url = httpReq("GET", blobRequestPath(key), null).then((r) => {
          if (r.status < 200 || r.status >= 300) {
            throw new Error(`Space resource returned HTTP ${r.status}`);
          }
          const ctHeader = r.headers.find(([k]) => k.toLowerCase() === "content-type");
          const ct = ctHeader?.[1] ?? "application/octet-stream";
          const blob = new Blob([r.bytes], { type: ct });
          blobStats.created++;
          return URL.createObjectURL(blob);
        }).catch((error) => {
          if (blobCache.get(key) === ent)
            blobCache.delete(key);
          throw error;
        });
        ent = { url };
        blobCache.set(key, ent);
        __evictIfOverCap();
      }
      return frag ? ent.url.then((b) => b + frag) : ent.url;
    }
    const HATCH_PIXEL_PREFIX = "data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==";
    const HATCH_FRAG = "#hatch=";
    function isHatchPlaceholder(url) {
      return url.indexOf(HATCH_PIXEL_PREFIX + HATCH_FRAG) === 0;
    }
    function unwrapHatchPlaceholder(url) {
      if (!isHatchPlaceholder(url))
        return null;
      return decodeURIComponent(url.slice((HATCH_PIXEL_PREFIX + HATCH_FRAG).length));
    }
    async function rewriteCssTextAsync(text) {
      const re = /url\(\s*(['"]?)([^'")]+)\1\s*\)/g;
      const tasks = [];
      let m;
      while ((m = re.exec(text)) !== null) {
        tasks.push({ match: m[0], index: m.index, url: m[2].trim() });
      }
      if (tasks.length === 0)
        return text;
      const resolved = await Promise.all(tasks.map(async (t) => {
        if (t.url.startsWith("blob:"))
          return t.url;
        const unwrapped = unwrapHatchPlaceholder(t.url);
        if (unwrapped != null) {
          try {
            return await resolveToBlobUrl(unwrapped);
          } catch {
            return t.url;
          }
        }
        if (isExternalUrl2(t.url))
          return t.url;
        try {
          return await resolveToBlobUrl(t.url);
        } catch {
          return t.url;
        }
      }));
      let out = "";
      let last = 0;
      tasks.forEach((t, i) => {
        out += text.slice(last, t.index);
        out += `url("${resolved[i]}")`;
        last = t.index + t.match.length;
      });
      out += text.slice(last);
      return out;
    }
    function rewriteCssText(text) {
      return rewriteCssTextAsync(text);
    }
    const mediaSourceLoads = new WeakMap;
    window.addEventListener("error", (event) => {
      const source = event.target;
      if (!event.isTrusted || !(source instanceof HTMLSourceElement) || !(source.parentElement instanceof HTMLMediaElement) || source.hasAttribute("src"))
        return;
      const state = mediaSourceLoads.get(source);
      if (state === "pending" || state === undefined && source.hasAttribute("data-hatch-src")) {
        event.stopImmediatePropagation();
      }
    }, true);
    function isElement(el) {
      if (el instanceof Element)
        return true;
      const ownerWindow = el?.ownerDocument?.defaultView;
      return ownerWindow != null && el instanceof ownerWindow.Element;
    }
    function setAttr(el, name, value, ...rest) {
      if (!isElement(el)) {
        return el.setAttribute(name, value, ...rest);
      }
      name = String(name);
      if (value == null) {
        if (name.toLowerCase() === "src" && el instanceof HTMLSourceElement) {
          mediaSourceLoads.set(el, "settled");
        }
        try {
          el.removeAttribute(name);
        } catch {}
        return;
      }
      const v = String(value);
      const lcName = name.toLowerCase();
      const tag = el.tagName?.toUpperCase();
      if ((tag === "A" || tag === "BASE" || tag === "AREA") && lcName === "href") {
        el.setAttribute(name, v);
        return;
      }
      if (!URL_ATTRS.has(lcName) && lcName !== "style" && lcName !== "srcset") {
        el.setAttribute(name, v);
        return;
      }
      if (lcName === "srcset") {
        const parts = v.split(",").map((s) => s.trim()).filter(Boolean);
        Promise.all(parts.map(async (p) => {
          const segs = p.split(/\s+/);
          const url = segs[0];
          const rest = segs.slice(1).join(" ");
          if (isExternalUrl2(url))
            return p;
          const resolved = await resolveToBlobUrl(url);
          return rest ? `${resolved} ${rest}` : resolved;
        })).then((rebuilt) => {
          try {
            el.setAttribute("srcset", rebuilt.join(", "));
          } catch {}
        }, () => {
          try {
            el.dispatchEvent(new Event("error"));
          } catch {}
        });
        return;
      }
      if (URL_ATTRS.has(lcName)) {
        const isMediaSource = tag === "SOURCE" && lcName === "src";
        if (isExternalUrl2(v)) {
          if (isMediaSource)
            mediaSourceLoads.set(el, "settled");
          el.setAttribute(name, v);
          return;
        }
        if (isMediaSource)
          mediaSourceLoads.set(el, "pending");
        if (tag === "IMG" || tag === "VIDEO" && lcName === "poster") {
          el.setAttribute(name, TRANSPARENT_PIXEL);
        }
        resolveToBlobUrl(v).then((blobUrl) => {
          if (isMediaSource)
            mediaSourceLoads.set(el, "settled");
          try {
            el.setAttribute(name, blobUrl);
            if (isMediaSource) {
              const media = el.parentElement;
              if (media instanceof HTMLMediaElement && media.networkState === HTMLMediaElement.NETWORK_NO_SOURCE) {
                const nextSibling = el.nextSibling;
                el.remove();
                media.insertBefore(el, nextSibling);
              }
            }
          } catch {}
        }, () => {
          if (isMediaSource)
            mediaSourceLoads.set(el, "settled");
          if (isMediaSource || tag === "IMG") {
            el.dispatchEvent(new Event("error"));
          }
        });
        return;
      }
      if (lcName === "style") {
        setStyleAttr(el, v);
        return;
      }
      el.setAttribute(name, v);
    }
    function setAttrNS(el, ns, name, value, ...rest) {
      if (!isElement(el)) {
        return el.setAttributeNS(ns, name, value, ...rest);
      }
      name = String(name);
      if (value == null) {
        try {
          el.removeAttributeNS(ns ?? null, name);
        } catch {}
        return;
      }
      const v = String(value);
      const lcName = name.split(":").pop().toLowerCase();
      if (lcName === "href" && URL_ATTRS.has("href")) {
        if (isExternalUrl2(v)) {
          el.setAttributeNS(ns ?? null, name, v);
          return;
        }
        resolveToBlobUrl(v).then((blobUrl) => {
          try {
            el.setAttributeNS(ns ?? null, name, blobUrl);
          } catch {}
        }, () => {});
        return;
      }
      try {
        el.setAttributeNS(ns ?? null, name, v);
      } catch {}
    }
    function setUrlProp(el, name, value) {
      if (isElement(el)) {
        setAttr(el, name.toLowerCase(), value);
      } else {
        el[name] = value;
      }
      return value;
    }
    const TRANSPARENT_PIXEL = "data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==";
    const HTML_TAG_ATTRS = {
      img: ["src", "srcset", "poster"],
      image: ["href"],
      video: ["src", "poster"],
      audio: ["src"],
      source: ["src", "srcset"],
      script: ["src"],
      link: ["href"],
      iframe: ["src"],
      embed: ["src"],
      object: ["data"],
      track: ["src"],
      input: ["src"],
      form: ["action"],
      button: ["formaction"],
      use: ["href"]
    };
    function rewriteHtmlString(html) {
      return html.replace(/<([a-zA-Z][a-zA-Z0-9-]*)\b([^>]*)>/g, (m, tag, attrs) => {
        const lc = String(tag).toLowerCase();
        const candidates = HTML_TAG_ATTRS[lc];
        if (!candidates)
          return m;
        let out = attrs;
        for (const a of candidates) {
          const re = new RegExp(`\\b${a}\\s*=\\s*("([^"]*)"|'([^']*)'|([^\\s>]+))`, "i");
          const matched = out.match(re);
          if (!matched)
            continue;
          const value = matched[2] ?? matched[3] ?? matched[4] ?? "";
          if (isExternalUrl2(value))
            continue;
          out = out.replace(re, `data-hatch-${a}="${value.replace(/"/g, "&quot;")}"`);
        }
        const styleRe = /\bstyle\s*=\s*("([^"]*)"|'([^']*)')/i;
        const sm = out.match(styleRe);
        if (sm) {
          const value = sm[2] ?? sm[3] ?? "";
          if (value.includes("url(")) {
            out = out.replace(styleRe, `data-hatch-style="${value.replace(/"/g, "&quot;")}"`);
          }
        }
        return `<${tag}${out}>`;
      });
    }
    const HTML_URL_ATTRS_BY_TAG = {
      IMG: ["src", "srcset", "poster"],
      IMAGE: ["href"],
      VIDEO: ["src", "poster"],
      AUDIO: ["src"],
      SOURCE: ["src", "srcset"],
      SCRIPT: ["src"],
      LINK: ["href"],
      IFRAME: ["src"],
      EMBED: ["src"],
      OBJECT: ["data"],
      TRACK: ["src"],
      INPUT: ["src"],
      FORM: ["action"],
      BUTTON: ["formaction"],
      USE: ["href", "xlink:href"]
    };
    function rewriteSubtreeForTunnel(root) {
      if (!root)
        return;
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT);
      let n = walker.currentNode;
      if (root.nodeType === 1)
        processOne(root);
      while (n = walker.nextNode()) {
        processOne(n);
      }
    }
    function processOne(el) {
      const tag = (el.tagName ?? "").toUpperCase();
      const attrs = HTML_URL_ATTRS_BY_TAG[tag];
      if (attrs) {
        for (const a of attrs) {
          const v = el.getAttribute(a);
          if (v == null)
            continue;
          if (isExternalUrl2(v))
            continue;
          el.setAttribute("data-hatch-" + a, v);
          el.removeAttribute(a);
        }
      }
      const style = el.getAttribute("style");
      if (style && style.includes("url(")) {
        el.setAttribute("data-hatch-style", style);
        el.removeAttribute("style");
      }
    }
    function parseAndCleanHtml(html) {
      const tpl = document.createElement("template");
      tpl.innerHTML = html;
      rewriteSubtreeForTunnel(tpl.content);
      return tpl.content;
    }
    function setInnerHTML(el, html, which = "innerHTML") {
      const s = html == null ? "" : String(html);
      if (which === "innerHTML" && typeof el.tagName === "string" && el.tagName.toUpperCase() === "TEMPLATE") {
        try {
          el.innerHTML = s;
        } catch {}
        return;
      }
      if (which === "outerHTML") {
        const frag = parseAndCleanHtml(s);
        const wrap = document.createElement("div");
        wrap.appendChild(frag);
        try {
          el.outerHTML = wrap.innerHTML;
        } catch {}
        queueMicrotask(() => processDataHatchAttrs(document.body));
        return;
      }
      const frag = parseAndCleanHtml(s);
      try {
        while (el.firstChild)
          el.removeChild(el.firstChild);
        el.appendChild(frag);
      } catch {}
      queueMicrotask(() => processDataHatchAttrs(el));
    }
    function insertAdjacentHTMLT(el, position, html) {
      const s = html == null ? "" : String(html);
      const frag = parseAndCleanHtml(s);
      const wrap = document.createElement("template");
      wrap.content.appendChild(frag);
      try {
        el.insertAdjacentHTML(position, wrap.innerHTML);
      } catch {}
      queueMicrotask(() => processDataHatchAttrs(document.body));
    }
    function processDataHatchAttrs(root) {
      const SELECTORS = "[data-hatch-src], [data-hatch-href], [data-hatch-srcset], [data-hatch-poster], [data-hatch-action], [data-hatch-data], [data-hatch-style]";
      root.querySelectorAll(SELECTORS).forEach((el) => {
        const attrs = el.getAttributeNames();
        for (const a of attrs) {
          if (!a.startsWith("data-hatch-"))
            continue;
          const real = a.slice("data-hatch-".length);
          const value = el.getAttribute(a) ?? "";
          el.removeAttribute(a);
          if (real === "style")
            setStyleAttr(el, value);
          else
            setAttr(el, real, value);
        }
      });
    }
    const styleProxyCache = new WeakMap;
    function getStyle(el) {
      if (el == null)
        return el;
      let real;
      try {
        real = el.style;
      } catch {
        return;
      }
      if (real == null || typeof real !== "object" && typeof real !== "function") {
        return real;
      }
      let proxy = styleProxyCache.get(real);
      if (proxy)
        return proxy;
      proxy = new Proxy(real, {
        get(target, prop, _receiver) {
          const v = Reflect.get(target, prop, target);
          if (typeof v === "function")
            return v.bind(target);
          return v;
        },
        set(target, prop, value) {
          if (typeof prop === "string") {
            setStyle(el, prop, value);
            return true;
          }
          return Reflect.set(target, prop, value, target);
        }
      });
      styleProxyCache.set(real, proxy);
      return proxy;
    }
    function setStyle(el, propName, value) {
      const v = value == null ? "" : String(value);
      if (propName.startsWith("--")) {
        rewriteCssText(v).then((rewritten) => {
          try {
            el.style.setProperty(propName, rewritten);
          } catch {}
        });
        return;
      }
      if (URL_STYLE_PROPS.has(propName) && v.includes("url(")) {
        rewriteCssText(v).then((rewritten) => {
          try {
            el.style[propName] = rewritten;
          } catch {}
        });
        return;
      }
      try {
        el.style[propName] = v;
      } catch {}
    }
    function setStyleAttr(el, attrValue) {
      if (!attrValue.includes("url(")) {
        el.setAttribute("style", attrValue);
        return;
      }
      rewriteCssText(attrValue).then((rewritten) => {
        try {
          el.setAttribute("style", rewritten);
        } catch {}
      });
    }
    function setStyleText(styleEl, text) {
      if (!(styleEl instanceof HTMLStyleElement)) {
        try {
          styleEl.textContent = text;
        } catch {}
        return;
      }
      if (!text.includes("url(")) {
        styleEl.textContent = text;
        return;
      }
      rewriteCssText(text).then((rewritten) => {
        try {
          styleEl.textContent = rewritten;
        } catch {}
      });
    }
    function tunnelImage(_w, _h) {
      const img = new originalImage;
      const desc = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, "src");
      if (desc?.set) {
        const origSet = desc.set;
        const origGet = desc.get;
        Object.defineProperty(img, "src", {
          configurable: true,
          get() {
            return origGet.call(img);
          },
          set(v) {
            if (v == null)
              return origSet.call(img, "");
            const s = String(v);
            if (isExternalUrl2(s))
              return origSet.call(img, s);
            resolveToBlobUrl(s).then((b) => origSet.call(img, b), () => origSet.call(img, s));
          }
        });
      }
      return img;
    }
    function tunnelSendBeacon(url, data) {
      tunnelFetch(url, { method: "POST", body: data, keepalive: true }).catch(() => {});
      return true;
    }
    function tunnelWorker(url, options) {
      const own = ownObjectUrl(url, objectUrls);
      if (own === null || typeof originalWorker !== "function") {
        throw new Error("[__tunnel] new Worker() is not supported in Muse Spaces.");
      }
      const script = objectUrlScripts.get(own);
      return new originalWorker(script === undefined ? own : originalCreateObjectURL(workerScriptBlob(script)), options);
    }
    function tunnelImport(spec) {
      throw new Error("[__tunnel] dynamic import() of '" + String(spec) + "' is not supported in Muse Spaces.");
    }
    function installCssObserver() {
      try {
        const proto = window.CSSStyleSheet?.prototype;
        if (proto) {
          const origInsertRule = proto.insertRule;
          proto.insertRule = function(rule, index) {
            if (typeof rule === "string" && rule.includes("url(")) {
              const idx = origInsertRule.call(this, rule, index);
              rewriteCssText(rule).then((rewritten) => {
                if (rewritten !== rule) {
                  try {
                    this.deleteRule(idx);
                    origInsertRule.call(this, rewritten, idx);
                  } catch {}
                }
              });
              return idx;
            }
            return origInsertRule.call(this, rule, index);
          };
          const origReplace = proto.replace;
          if (origReplace) {
            proto.replace = function(text) {
              if (typeof text === "string" && text.includes("url(")) {
                return rewriteCssText(text).then((rewritten) => origReplace.call(this, rewritten));
              }
              return origReplace.call(this, text);
            };
          }
          const origReplaceSync = proto.replaceSync;
          if (origReplaceSync) {
            proto.replaceSync = function(text) {
              if (typeof text === "string" && text.includes("url(")) {
                const ret = origReplaceSync.call(this, text);
                rewriteCssText(text).then((rewritten) => {
                  try {
                    origReplaceSync.call(this, rewritten);
                  } catch {}
                });
                return ret;
              }
              return origReplaceSync.call(this, text);
            };
          }
        }
      } catch (e) {}
      function sweepSheet(sheet) {
        try {
          const rules = sheet.cssRules;
          for (let i = 0;i < rules.length; i++) {
            const rule = rules[i];
            const txt = rule.cssText;
            if (txt && (txt.includes(HATCH_FRAG) || txt.includes("url(") && !/url\(\s*["']?(blob:|https?:|data:image\/gif;base64,R0)/.test(txt))) {
              rewriteCssText(txt).then((rewritten) => {
                if (rewritten !== txt) {
                  try {
                    sheet.deleteRule(i);
                    sheet.insertRule(rewritten, i);
                  } catch {}
                }
              });
            }
          }
        } catch {}
      }
      function sweepAll() {
        for (const sheet of Array.from(document.styleSheets)) {
          sweepSheet(sheet);
        }
      }
      const mo = new MutationObserver((mutations) => {
        for (const m of mutations) {
          for (const node of Array.from(m.addedNodes)) {
            if (node instanceof HTMLStyleElement) {
              const txt = node.textContent ?? "";
              if (txt.includes("url(")) {
                rewriteCssText(txt).then((rewritten) => {
                  if (rewritten !== txt) {
                    try {
                      node.textContent = rewritten;
                    } catch {}
                  }
                });
              }
            } else if (node instanceof HTMLLinkElement && node.rel === "stylesheet") {
              node.addEventListener("load", () => sweepSheet(node.sheet), { once: true });
            }
          }
        }
      });
      mo.observe(document, { subtree: true, childList: true });
      Promise.resolve().then(sweepAll);
      setTimeout(sweepAll, 0);
      setTimeout(sweepAll, 50);
      setTimeout(sweepAll, 250);
    }
    function rewriteAuthoredHtml() {
      const SELECTORS = "[data-hatch-src], [data-hatch-href], [data-hatch-srcset]";
      document.querySelectorAll(SELECTORS).forEach((el) => {
        const src = el.getAttribute("data-hatch-src");
        const href = el.getAttribute("data-hatch-href");
        const srcset = el.getAttribute("data-hatch-srcset");
        if (src)
          setAttr(el, "src", src);
        if (href)
          setAttr(el, "href", href);
        if (srcset)
          setAttr(el, "srcset", srcset);
      });
    }
    let historyUrlWarned = false;
    function warnHistoryUrlDropped(method, url) {
      if (url === undefined || url === null)
        return;
      if (historyUrlWarned)
        return;
      historyUrlWarned = true;
      try {
        console.warn("[__tunnel] history." + method + "() was called with a URL; the URL was ignored. A Muse web artifact " + "renders in an opaque origin with no navigable URL of its own, so " + "the browser rejects any URL change. State kept in the URL will not " + "persist or survive a reload — keep it in component state, or in " + "the artifact's database through a server action.");
      } catch {}
    }
    const originalFetch = globalThis.fetch?.bind(globalThis) ?? (() => {
      throw new Error("no native fetch");
    });
    const originalXHR = globalThis.XMLHttpRequest;
    const originalWorker = globalThis.Worker;
    const originalCreateObjectURL = URL.createObjectURL.bind(URL);
    const originalImage = globalThis.Image;
    const tunnel = {
      fetch: tunnelFetch,
      XHR: TunnelXHR,
      WebSocket: TunnelWebSocket,
      EventSource: TunnelEventSource,
      Image: tunnelImage,
      Worker: tunnelWorker,
      import: tunnelImport,
      sendBeacon: tunnelSendBeacon,
      setAttr,
      setAttrNS,
      setUrlProp,
      setStyle,
      getStyle,
      setStyleAttr,
      setStyleText,
      setInnerHTML,
      insertAdjacentHTML: insertAdjacentHTMLT,
      rewriteCssText,
      resolveToBlobUrl,
      processDataHatchAttrs,
      rewriteHtmlString,
      _resolveUrlString: (v) => v,
      _resolveCssValue: (v) => v,
      _resolveCssText: (v) => v,
      _resolveStyleProp: (v) => v,
      _importMeta: {
        get url() {
          return importMetaUrl(SELF_HREF, SELF_BASE_DIR);
        }
      },
      _state: {
        get port() {
          return port;
        },
        get inFlight() {
          return pending.size;
        },
        get blobCacheSize() {
          return blobCache.size;
        },
        get blobStats() {
          return { ...blobStats };
        }
      }
    };
    globalThis.__tunnel = tunnel;
    window.__tunnel = tunnel;
    try {
      globalThis.fetch = tunnelFetch;
      window.fetch = tunnelFetch;
      globalThis.XMLHttpRequest = TunnelXHR;
      window.XMLHttpRequest = TunnelXHR;
      globalThis.WebSocket = TunnelWebSocket;
      window.WebSocket = TunnelWebSocket;
      globalThis.EventSource = TunnelEventSource;
      window.EventSource = TunnelEventSource;
      const nav = globalThis.navigator;
      if (nav && typeof nav.sendBeacon === "function") {
        nav.sendBeacon = (url, data) => tunnelSendBeacon(url, data);
      }
      const NativeURL = globalThis.URL;
      const TunnelURL = function(url, base) {
        return resolveTunnelUrl(url, base, SELF_HREF, NativeURL);
      };
      TunnelURL.prototype = NativeURL.prototype;
      for (const k of Object.getOwnPropertyNames(NativeURL)) {
        if (k === "prototype" || k === "length" || k === "name")
          continue;
        try {
          TunnelURL[k] = NativeURL[k];
        } catch {}
      }
      globalThis.URL = TunnelURL;
      window.URL = TunnelURL;
    } catch {}
    try {
      const hist = globalThis.history;
      if (hist && typeof hist.pushState === "function" && typeof hist.replaceState === "function") {
        const nativePushState = hist.pushState.bind(hist);
        const nativeReplaceState = hist.replaceState.bind(hist);
        hist.pushState = function(state, title, url) {
          warnHistoryUrlDropped("pushState", url);
          return nativePushState(state, title ?? "");
        };
        hist.replaceState = function(state, title, url) {
          warnHistoryUrlDropped("replaceState", url);
          return nativeReplaceState(state, title ?? "");
        };
      }
    } catch {}
    try {
      const nativeCreateObjectURL = URL.createObjectURL.bind(URL);
      const nativeRevokeObjectURL = URL.revokeObjectURL.bind(URL);
      URL.createObjectURL = function(obj) {
        const created = nativeCreateObjectURL(obj);
        try {
          objectUrls.add(created);
          if (isWorkerScriptBlob(obj))
            objectUrlScripts.set(created, obj);
        } catch {}
        return created;
      };
      URL.revokeObjectURL = function(objectUrl) {
        try {
          objectUrls.delete(objectUrl);
          objectUrlScripts.delete(objectUrl);
        } catch {}
        nativeRevokeObjectURL(objectUrl);
      };
    } catch {}
    const announceEpoch = Math.random().toString(36).slice(2) + "-" + Date.now().toString(36);
    let announceTimer = null;
    function announce() {
      try {
        window.parent.postMessage({ type: "bundle:ready", epoch: announceEpoch }, "*");
      } catch {}
    }
    function startAnnouncing() {
      announce();
      announceTimer = setInterval(() => {
        if (port != null) {
          if (announceTimer != null)
            clearInterval(announceTimer);
          announceTimer = null;
          return;
        }
        announce();
      }, 120);
    }
    function onParentMessage(ev) {
      const data = ev.data;
      if (!data || typeof data !== "object")
        return;
      if (data.type === "bundle:init-port" && ev.ports && ev.ports[0]) {
        if (port != null)
          return;
        if (announceTimer != null) {
          clearInterval(announceTimer);
          announceTimer = null;
        }
        port = ev.ports[0];
        port.onmessage = (pe) => {
          const msg = pe.data;
          if (!msg || typeof msg !== "object")
            return;
          if (msg.type === "http.res") {
            const ent = pending.get(msg.id);
            if (ent) {
              pending.delete(msg.id);
              ent.resolve(msg);
            }
          } else if (msg.type === "ws.opened" || msg.type === "ws.message" || msg.type === "ws.closed" || msg.type === "ws.error") {
            openWs.get(msg.id)?._handle(msg);
          }
        };
        port.start?.();
        portReadyResolve?.(port);
        installCssObserver();
        rewriteAuthoredHtml();
        try {
          window.parent.postMessage({ type: "bundle:port-attached" }, "*");
        } catch {}
      }
    }
    window.addEventListener("message", onParentMessage);
    installDownloadLinks(tunnelFetch, isExternalUrl2, __BLOB_REVOKE_DELAY_MS);
    if (document.readyState === "complete" || document.readyState === "interactive") {
      startAnnouncing();
    } else {
      document.addEventListener("DOMContentLoaded", startAnnouncing);
    }
  })();
})();

;(function () {

var Ib = Object.defineProperty;
var zb = (e, t, a) => {
  for (var l in t) Ib(e, l, {
    get: t[l],
    set: a[l],
    enumerable: !0,
    configurable: !0
  });
};
var ia = {};
zb(ia, {
  unstable_now: () => _e,
  unstable_IdlePriority: () => sc,
  unstable_ImmediatePriority: () => fc,
  unstable_LowPriority: () => uc,
  unstable_NormalPriority: () => sa,
  unstable_Profiling: () => xo,
  unstable_UserBlockingPriority: () => oc,
  unstable_cancelCallback: () => dc,
  unstable_forceFrameRate: () => Yo,
  unstable_getCurrentPriorityLevel: () => bc,
  unstable_next: () => Do,
  unstable_requestPaint: () => pc,
  unstable_runWithPriority: () => Jo,
  unstable_scheduleCallback: () => fa,
  unstable_shouldYield: () => hc,
  unstable_wrapCallback: () => Lo
}, {
  unstable_now: cm => _e = cm,
  unstable_IdlePriority: cm => sc = cm,
  unstable_ImmediatePriority: cm => fc = cm,
  unstable_LowPriority: cm => uc = cm,
  unstable_NormalPriority: cm => sa = cm,
  unstable_Profiling: cm => xo = cm,
  unstable_UserBlockingPriority: cm => oc = cm,
  unstable_cancelCallback: cm => dc = cm,
  unstable_forceFrameRate: cm => Yo = cm,
  unstable_getCurrentPriorityLevel: cm => bc = cm,
  unstable_next: cm => Do = cm,
  unstable_requestPaint: cm => pc = cm,
  unstable_runWithPriority: cm => Jo = cm,
  unstable_scheduleCallback: cm => fa = cm,
  unstable_shouldYield: cm => hc = cm,
  unstable_wrapCallback: cm => Lo = cm
});
var tt = class {
  constructor() {
    this.listeners = new Set(), this.subscribe = this.subscribe.bind(this);
  }
  subscribe(e) {
    return this.listeners.add(e), this.onSubscribe(), () => {
      this.listeners.delete(e), this.onUnsubscribe();
    };
  }
  hasListeners() {
    return this.listeners.size > 0;
  }
  onSubscribe() {}
  onUnsubscribe() {}
};
var e2 = class extends tt {
    #e;
    #t;
    #a;
    constructor() {
      super();
      this.#a = e => {
        if (typeof window < "u" && window.addEventListener) {
          let t = () => e();
          return window.addEventListener("visibilitychange", t, !1), () => {
            window.removeEventListener("visibilitychange", t);
          };
        }
        return;
      };
    }
    onSubscribe() {
      if (!this.#t) this.setEventListener(this.#a);
    }
    onUnsubscribe() {
      if (!this.hasListeners()) this.#t?.(), this.#t = void 0;
    }
    setEventListener(e) {
      this.#a = e, this.#t?.(), this.#t = e(t => {
        if (typeof t === "boolean") this.setFocused(t);else this.onFocus();
      });
    }
    setFocused(e) {
      if (this.#e !== e) this.#e = e, this.onFocus();
    }
    onFocus() {
      let e = this.isFocused();
      this.listeners.forEach(t => {
        t(e);
      });
    }
    isFocused() {
      if (typeof this.#e === "boolean") return this.#e;
      return globalThis.document?.visibilityState !== "hidden";
    }
  },
  $n = new e2();
var t2 = {
    setTimeout: (e, t) => setTimeout(e, t),
    clearTimeout: e => clearTimeout(e),
    setInterval: (e, t) => setInterval(e, t),
    clearInterval: e => clearInterval(e)
  },
  a2 = class {
    #e = t2;
    #t = !1;
    setTimeoutProvider(e) {
      this.#e = e;
    }
    setTimeout(e, t) {
      return this.#e.setTimeout(e, t);
    }
    clearTimeout(e) {
      this.#e.clearTimeout(e);
    }
    setInterval(e, t) {
      return this.#e.setInterval(e, t);
    }
    clearInterval(e) {
      this.#e.clearInterval(e);
    }
  },
  Rl = new a2();
function iu(e) {
  setTimeout(e, 0);
}
var Nr = typeof window > "u" || "Deno" in globalThis;
function oe() {}
function uu(e, t) {
  return typeof e === "function" ? e(t) : e;
}
function ou(e) {
  return typeof e === "number" && e >= 0 && e !== 1 / 0;
}
function du(e, t) {
  return Math.max(e + (t || 0) - Date.now(), 0);
}
function Bl(e, t) {
  return typeof e === "function" ? e(t) : e;
}
function bu(e, t) {
  return typeof e === "function" ? e(t) : e;
}
function Mn(e, t) {
  let {
    type: a = "all",
    exact: l,
    fetchStatus: n,
    predicate: c,
    queryKey: r,
    stale: i
  } = e;
  if (r) {
    if (l) {
      if (t.queryHash !== Cl(r, t.options)) return !1;
    } else if (!ca(t.queryKey, r)) return !1;
  }
  if (a !== "all") {
    let s = t.isActive();
    if (a === "active" && !s) return !1;
    if (a === "inactive" && s) return !1;
  }
  if (typeof i === "boolean" && t.isStale() !== i) return !1;
  if (n && n !== t.state.fetchStatus) return !1;
  if (c && !c(t)) return !1;
  return !0;
}
function Vn(e, t) {
  let {
    exact: a,
    status: l,
    predicate: n,
    mutationKey: c
  } = e;
  if (c) {
    if (!t.options.mutationKey) return !1;
    if (a) {
      if (at(t.options.mutationKey) !== at(c)) return !1;
    } else if (!ca(t.options.mutationKey, c)) return !1;
  }
  if (l && t.state.status !== l) return !1;
  if (n && !n(t)) return !1;
  return !0;
}
function Cl(e, t) {
  return (t?.queryKeyHashFn || at)(e);
}
function at(e) {
  return JSON.stringify(e, (t, a) => vr(a) ? Object.keys(a).sort().reduce((l, n) => (l[n] = a[n], l), {}) : a);
}
function ca(e, t) {
  if (e === t) return !0;
  if (typeof e !== typeof t) return !1;
  if (e && t && typeof e === "object" && typeof t === "object") return Object.keys(t).every(a => ca(e[a], t[a]));
  return !1;
}
var l2 = Object.prototype.hasOwnProperty;
function $r(e, t, a = 0) {
  if (e === t) return e;
  if (a > 500) return t;
  let l = su(e) && su(t);
  if (!l && !(vr(e) && vr(t))) return t;
  let c = (l ? e : Object.keys(e)).length,
    r = l ? t : Object.keys(t),
    i = r.length,
    s = l ? Array(i) : {},
    o = 0;
  for (let p = 0; p < i; p++) {
    let y = l ? p : r[p],
      b = e[y],
      q = t[y];
    if (b === q) {
      if (s[y] = b, l ? p < c : l2.call(e, y)) o++;
      continue;
    }
    if (b === null || q === null || typeof b !== "object" || typeof q !== "object") {
      s[y] = q;
      continue;
    }
    let Y = $r(b, q, a + 1);
    if (s[y] = Y, Y === b) o++;
  }
  return c === i && o === c ? e : s;
}
function pu(e, t) {
  if (!t || Object.keys(e).length !== Object.keys(t).length) return !1;
  for (let a in e) if (e[a] !== t[a]) return !1;
  return !0;
}
function su(e) {
  return Array.isArray(e) && e.length === Object.keys(e).length;
}
function vr(e) {
  if (!fu(e)) return !1;
  let t = e.constructor;
  if (t === void 0) return !0;
  let a = t.prototype;
  if (!fu(a)) return !1;
  if (!a.hasOwnProperty("isPrototypeOf")) return !1;
  if (Object.getPrototypeOf(e) !== Object.prototype) return !1;
  return !0;
}
function fu(e) {
  return Object.prototype.toString.call(e) === "[object Object]";
}
function hu(e) {
  return new Promise(t => {
    Rl.setTimeout(t, e);
  });
}
function qu(e, t, a) {
  if (typeof a.structuralSharing === "function") return a.structuralSharing(e, t);else if (a.structuralSharing !== !1) return $r(e, t);
  return t;
}
function yu(e, t, a = 0) {
  let l = [...e, t];
  return a && l.length > a ? l.slice(1) : l;
}
function gu(e, t, a = 0) {
  let l = [t, ...e];
  return a && l.length > a ? l.slice(0, -1) : l;
}
var Ua = Symbol();
function jn(e, t) {
  if (!e.queryFn && t?.initialPromise) return () => t.initialPromise;
  if (!e.queryFn || e.queryFn === Ua) return () => Promise.reject(Error(`Missing queryFn: '${e.queryHash}'`));
  return e.queryFn;
}
function Mr(e, t) {
  if (typeof e === "function") return e(...t);
  return !!e;
}
function mu(e, t, a) {
  let l = !1,
    n;
  return Object.defineProperty(e, "signal", {
    enumerable: !0,
    get: () => {
      if (n ??= t(), l) return n;
      if (l = !0, n.aborted) a();else n.addEventListener("abort", a, {
        once: !0
      });
      return n;
    }
  }), e;
}
var kn = (() => {
  let e = () => Nr;
  return {
    isServer() {
      return e();
    },
    setIsServer(t) {
      e = t;
    }
  };
})();
function Qu() {
  let e,
    t,
    a = new Promise((n, c) => {
      e = n, t = c;
    });
  a.status = "pending", a.catch(() => {});
  function l(n) {
    Object.assign(a, n), delete a.resolve, delete a.reject;
  }
  return a.resolve = n => {
    l({
      status: "fulfilled",
      value: n
    }), e(n);
  }, a.reject = n => {
    l({
      status: "rejected",
      reason: n
    }), t(n);
  }, a;
}
var Eu = iu;
function n2() {
  let e = [],
    t = 0,
    a = i => {
      i();
    },
    l = i => {
      i();
    },
    n = Eu,
    c = i => {
      if (t) e.push(i);else n(() => {
        a(i);
      });
    },
    r = () => {
      let i = e;
      if (e = [], i.length) n(() => {
        l(() => {
          i.forEach(s => {
            a(s);
          });
        });
      });
    };
  return {
    batch: i => {
      let s;
      t++;
      try {
        s = i();
      } finally {
        if (t--, !t) r();
      }
      return s;
    },
    batchCalls: i => (...s) => {
      c(() => {
        i(...s);
      });
    },
    schedule: c,
    setNotifyFunction: i => {
      a = i;
    },
    setBatchNotifyFunction: i => {
      l = i;
    },
    setScheduler: i => {
      n = i;
    }
  };
}
var W = n2();
var c2 = class extends tt {
    #e = !0;
    #t;
    #a;
    constructor() {
      super();
      this.#a = e => {
        if (typeof window < "u" && window.addEventListener) {
          let t = () => e(!0),
            a = () => e(!1);
          return window.addEventListener("online", t, !1), window.addEventListener("offline", a, !1), () => {
            window.removeEventListener("online", t), window.removeEventListener("offline", a);
          };
        }
        return;
      };
    }
    onSubscribe() {
      if (!this.#t) this.setEventListener(this.#a);
    }
    onUnsubscribe() {
      if (!this.hasListeners()) this.#t?.(), this.#t = void 0;
    }
    setEventListener(e) {
      this.#a = e, this.#t?.(), this.#t = e(this.setOnline.bind(this));
    }
    setOnline(e) {
      if (this.#e !== e) this.#e = e, this.listeners.forEach(a => {
        a(e);
      });
    }
    isOnline() {
      return this.#e;
    }
  },
  Ta = new c2();
function r2(e) {
  return Math.min(1000 * 2 ** e, 30000);
}
function Vr(e) {
  return (e ?? "online") === "online" ? Ta.isOnline() : !0;
}
var An = class extends Error {
  constructor(e) {
    super("CancelledError");
    this.revert = e?.revert, this.silent = e?.silent;
  }
};
function Hn(e) {
  let t = !1,
    a = 0,
    l,
    n = Qu(),
    c = () => n.status !== "pending",
    r = g => {
      if (!c()) {
        let J = new An(g);
        b(J), e.onCancel?.(J);
      }
    },
    i = () => {
      t = !0;
    },
    s = () => {
      t = !1;
    },
    o = () => $n.isFocused() && (e.networkMode === "always" || Ta.isOnline()) && e.canRun(),
    p = () => Vr(e.networkMode) && e.canRun(),
    y = g => {
      if (!c()) l?.(), n.resolve(g);
    },
    b = g => {
      if (!c()) l?.(), n.reject(g);
    },
    q = () => new Promise(g => {
      l = J => {
        if (c() || o()) g(J);
      }, e.onPause?.();
    }).then(() => {
      if (l = void 0, !c()) e.onContinue?.();
    }),
    Y = () => {
      if (c()) return;
      let g,
        J = a === 0 ? e.initialPromise : void 0;
      try {
        g = J ?? e.fn();
      } catch (f) {
        g = Promise.reject(f);
      }
      Promise.resolve(g).then(y).catch(f => {
        if (c()) return;
        let u = e.retry ?? (kn.isServer() ? 0 : 3),
          d = e.retryDelay ?? r2,
          h = typeof d === "function" ? d(a, f) : d,
          D = u === !0 || typeof u === "number" && a < u || typeof u === "function" && u(a, f);
        if (t || !D) {
          b(f);
          return;
        }
        a++, e.onFail?.(a, f), hu(h).then(() => o() ? void 0 : q()).then(() => {
          if (t) b(f);else Y();
        });
      });
    };
  return {
    promise: n,
    status: () => n.status,
    cancel: r,
    continue: () => (l?.(), n),
    cancelRetry: i,
    continueRetry: s,
    canStart: p,
    start: () => {
      if (p()) Y();else q().then(Y);
      return n;
    }
  };
}
var Zn = class {
  #e;
  destroy() {
    this.clearGcTimeout();
  }
  scheduleGc() {
    if (this.clearGcTimeout(), ou(this.gcTime)) this.#e = Rl.setTimeout(() => {
      this.optionalRemove();
    }, this.gcTime);
  }
  updateGcTime(e) {
    this.gcTime = Math.max(this.gcTime || 0, e ?? (kn.isServer() ? 1 / 0 : 300000));
  }
  clearGcTimeout() {
    if (this.#e !== void 0) Rl.clearTimeout(this.#e), this.#e = void 0;
  }
};
function Yu(e) {
  return {
    onFetch: (t, a) => {
      let l = t.options,
        n = t.fetchOptions?.meta?.fetchMore?.direction,
        c = t.state.data?.pages || [],
        r = t.state.data?.pageParams || [],
        i = {
          pages: [],
          pageParams: []
        },
        s = 0,
        o = async () => {
          let p = !1,
            y = Y => {
              mu(Y, () => t.signal, () => p = !0);
            },
            b = jn(t.options, t.fetchOptions),
            q = async (Y, g, J) => {
              if (p) return Promise.reject(t.signal.reason);
              if (g == null && Y.pages.length) return Promise.resolve(Y);
              let u = (() => {
                  let R = {
                    client: t.client,
                    queryKey: t.queryKey,
                    pageParam: g,
                    direction: J ? "backward" : "forward",
                    meta: t.options.meta
                  };
                  return y(R), R;
                })(),
                d = await b(u),
                {
                  maxPages: h
                } = t.options,
                D = J ? gu : yu;
              return {
                pages: D(Y.pages, d, h),
                pageParams: D(Y.pageParams, g, h)
              };
            };
          if (n && c.length) {
            let Y = n === "backward",
              g = Y ? i2 : xu,
              J = {
                pages: c,
                pageParams: r
              },
              f = g(l, J);
            i = await q(J, f, Y);
          } else {
            let Y = e ?? c.length;
            do {
              let g = s === 0 ? r[0] ?? l.initialPageParam : xu(l, i);
              if (s > 0 && g == null) break;
              i = await q(i, g), s++;
            } while (s < Y);
          }
          return i;
        };
      if (t.options.persister) t.fetchFn = () => t.options.persister?.(o, {
        client: t.client,
        queryKey: t.queryKey,
        meta: t.options.meta,
        signal: t.signal
      }, a);else t.fetchFn = o;
    }
  };
}
function xu(e, {
  pages: t,
  pageParams: a
}) {
  let l = t.length - 1;
  return t.length > 0 ? e.getNextPageParam(t[l], t, a[l], a) : void 0;
}
function i2(e, {
  pages: t,
  pageParams: a
}) {
  return t.length > 0 ? e.getPreviousPageParam?.(t[0], t, a[0], a) : void 0;
}
var Lu = class extends Zn {
  #e;
  #t;
  #a;
  #l;
  #c;
  #n;
  #s;
  #r;
  constructor(e) {
    super();
    this.#r = !1, this.#s = e.defaultOptions, this.setOptions(e.options), this.observers = [], this.#c = e.client, this.#l = this.#c.getQueryCache(), this.queryKey = e.queryKey, this.queryHash = e.queryHash, this.#t = Ju(this.options), this.state = e.state ?? this.#t, this.scheduleGc();
  }
  get meta() {
    return this.options.meta;
  }
  get queryType() {
    return this.#e;
  }
  get promise() {
    return this.#n?.promise;
  }
  setOptions(e) {
    if (this.options = {
      ...this.#s,
      ...e
    }, e?._type) this.#e = e._type;
    if (this.updateGcTime(this.options.gcTime), this.state && this.state.data === void 0) {
      let t = Ju(this.options);
      if (t.data !== void 0) this.setState(Du(t.data, t.dataUpdatedAt)), this.#t = t;
    }
  }
  optionalRemove() {
    if (!this.observers.length && this.state.fetchStatus === "idle") this.#l.remove(this);
  }
  setData(e, t) {
    let a = qu(this.state.data, e, this.options);
    return this.#i({
      data: a,
      type: "success",
      dataUpdatedAt: t?.updatedAt,
      manual: t?.manual
    }), a;
  }
  setState(e) {
    this.#i({
      type: "setState",
      state: e
    });
  }
  cancel(e) {
    let t = this.#n?.promise;
    return this.#n?.cancel(e), t ? t.then(oe).catch(oe) : Promise.resolve();
  }
  destroy() {
    super.destroy(), this.cancel({
      silent: !0
    });
  }
  get resetState() {
    return this.#t;
  }
  reset() {
    this.destroy(), this.setState(this.resetState);
  }
  isActive() {
    return this.observers.some(e => bu(e.options.enabled, this) !== !1);
  }
  isDisabled() {
    if (this.getObserversCount() > 0) return !this.isActive();
    return this.options.queryFn === Ua || !this.isFetched();
  }
  isFetched() {
    return this.state.dataUpdateCount + this.state.errorUpdateCount > 0;
  }
  isStatic() {
    if (this.getObserversCount() > 0) return this.observers.some(e => Bl(e.options.staleTime, this) === "static");
    return !1;
  }
  isStale() {
    if (this.getObserversCount() > 0) return this.observers.some(e => e.getCurrentResult().isStale);
    return this.state.data === void 0 || this.state.isInvalidated;
  }
  isStaleByTime(e = 0) {
    if (this.state.data === void 0) return !0;
    if (e === "static") return !1;
    if (this.state.isInvalidated) return !0;
    return !du(this.state.dataUpdatedAt, e);
  }
  onFocus() {
    this.observers.find(t => t.shouldFetchOnWindowFocus())?.refetch({
      cancelRefetch: !1
    }), this.#n?.continue();
  }
  onOnline() {
    this.observers.find(t => t.shouldFetchOnReconnect())?.refetch({
      cancelRefetch: !1
    }), this.#n?.continue();
  }
  addObserver(e) {
    if (!this.observers.includes(e)) this.observers.push(e), this.clearGcTimeout(), this.#l.notify({
      type: "observerAdded",
      query: this,
      observer: e
    });
  }
  removeObserver(e) {
    if (this.observers.includes(e)) {
      if (this.observers = this.observers.filter(t => t !== e), !this.observers.length) {
        if (this.#n) if (this.#r || this.#f()) this.#n.cancel({
          revert: !0
        });else this.#n.cancelRetry();
        this.scheduleGc();
      }
      this.#l.notify({
        type: "observerRemoved",
        query: this,
        observer: e
      });
    }
  }
  getObserversCount() {
    return this.observers.length;
  }
  #f() {
    return this.state.fetchStatus === "paused" && this.state.status === "pending";
  }
  invalidate() {
    if (!this.state.isInvalidated) this.#i({
      type: "invalidate"
    });
  }
  async fetch(e, t) {
    if (this.state.fetchStatus !== "idle" && this.#n?.status() !== "rejected") {
      if (this.state.data !== void 0 && t?.cancelRefetch) this.cancel({
        silent: !0
      });else if (this.#n) return this.#n.continueRetry(), this.#n.promise;
    }
    if (e) this.setOptions(e);
    if (!this.options.queryFn) {
      let s = this.observers.find(o => o.options.queryFn);
      if (s) this.setOptions(s.options);
    }
    let a = new AbortController(),
      l = s => {
        Object.defineProperty(s, "signal", {
          enumerable: !0,
          get: () => (this.#r = !0, a.signal)
        });
      },
      n = () => {
        let s = jn(this.options, t),
          p = (() => {
            let y = {
              client: this.#c,
              queryKey: this.queryKey,
              meta: this.meta
            };
            return l(y), y;
          })();
        if (this.#r = !1, this.options.persister) return this.options.persister(s, p, this);
        return s(p);
      },
      r = (() => {
        let s = {
          fetchOptions: t,
          options: this.options,
          queryKey: this.queryKey,
          client: this.#c,
          state: this.state,
          fetchFn: n
        };
        return l(s), s;
      })();
    if ((this.#e === "infinite" ? Yu(this.options.pages) : this.options.behavior)?.onFetch(r, this), this.#a = this.state, this.state.fetchStatus === "idle" || this.state.fetchMeta !== r.fetchOptions?.meta) this.#i({
      type: "fetch",
      meta: r.fetchOptions?.meta
    });
    this.#n = Hn({
      initialPromise: t?.initialPromise,
      fn: r.fetchFn,
      onCancel: s => {
        if (s instanceof An && s.revert) this.setState({
          ...this.#a,
          fetchStatus: "idle"
        });
        a.abort();
      },
      onFail: (s, o) => {
        this.#i({
          type: "failed",
          failureCount: s,
          error: o
        });
      },
      onPause: () => {
        this.#i({
          type: "pause"
        });
      },
      onContinue: () => {
        this.#i({
          type: "continue"
        });
      },
      retry: r.options.retry,
      retryDelay: r.options.retryDelay,
      networkMode: r.options.networkMode,
      canRun: () => !0
    });
    try {
      let s = await this.#n.start();
      if (s === void 0) throw Error(`${this.queryHash} data is undefined`);
      return this.setData(s), this.#l.config.onSuccess?.(s, this), this.#l.config.onSettled?.(s, this.state.error, this), s;
    } catch (s) {
      if (s instanceof An) {
        if (s.silent) return this.#n.promise;else if (s.revert) {
          if (this.state.data === void 0) throw s;
          return this.state.data;
        }
      }
      throw this.#i({
        type: "error",
        error: s
      }), this.#l.config.onError?.(s, this), this.#l.config.onSettled?.(this.state.data, s, this), s;
    } finally {
      this.scheduleGc();
    }
  }
  #i(e) {
    let t = a => {
      switch (e.type) {
        case "failed":
          return {
            ...a,
            fetchFailureCount: e.failureCount,
            fetchFailureReason: e.error
          };
        case "pause":
          return {
            ...a,
            fetchStatus: "paused"
          };
        case "continue":
          return {
            ...a,
            fetchStatus: "fetching"
          };
        case "fetch":
          return {
            ...a,
            ...s2(a.data, this.options),
            fetchMeta: e.meta ?? null
          };
        case "success":
          let l = {
            ...a,
            ...Du(e.data, e.dataUpdatedAt),
            dataUpdateCount: a.dataUpdateCount + 1,
            ...(!e.manual && {
              fetchStatus: "idle",
              fetchFailureCount: 0,
              fetchFailureReason: null
            })
          };
          return this.#a = e.manual ? l : void 0, l;
        case "error":
          let n = e.error;
          return {
            ...a,
            error: n,
            errorUpdateCount: a.errorUpdateCount + 1,
            errorUpdatedAt: Date.now(),
            fetchFailureCount: a.fetchFailureCount + 1,
            fetchFailureReason: n,
            fetchStatus: "idle",
            status: "error",
            isInvalidated: !0
          };
        case "invalidate":
          return {
            ...a,
            isInvalidated: !0
          };
        case "setState":
          return {
            ...a,
            ...e.state
          };
      }
    };
    this.state = t(this.state), W.batch(() => {
      this.observers.forEach(a => {
        a.onQueryUpdate();
      }), this.#l.notify({
        query: this,
        type: "updated",
        action: e
      });
    });
  }
};
function s2(e, t) {
  return {
    fetchFailureCount: 0,
    fetchFailureReason: null,
    fetchStatus: Vr(t.networkMode) ? "fetching" : "paused",
    ...(e === void 0 && {
      error: null,
      status: "pending"
    })
  };
}
function Du(e, t) {
  return {
    data: e,
    dataUpdatedAt: t ?? Date.now(),
    error: null,
    isInvalidated: !1,
    status: "success"
  };
}
function Ju(e) {
  let t = typeof e.initialData === "function" ? e.initialData() : e.initialData,
    a = t !== void 0,
    l = a ? typeof e.initialDataUpdatedAt === "function" ? e.initialDataUpdatedAt() : e.initialDataUpdatedAt : 0;
  return {
    data: t,
    dataUpdateCount: 0,
    dataUpdatedAt: a ? l ?? Date.now() : 0,
    error: null,
    errorUpdateCount: 0,
    errorUpdatedAt: 0,
    fetchFailureCount: 0,
    fetchFailureReason: null,
    fetchMeta: null,
    isInvalidated: !1,
    status: a ? "success" : "pending",
    fetchStatus: "idle"
  };
}
var Ru = class extends Zn {
  #e;
  #t;
  #a;
  #l;
  constructor(e) {
    super();
    this.#e = e.client, this.mutationId = e.mutationId, this.#a = e.mutationCache, this.#t = [], this.state = e.state || jr(), this.setOptions(e.options), this.scheduleGc();
  }
  setOptions(e) {
    this.options = e, this.updateGcTime(this.options.gcTime);
  }
  get meta() {
    return this.options.meta;
  }
  addObserver(e) {
    if (!this.#t.includes(e)) this.#t.push(e), this.clearGcTimeout(), this.#a.notify({
      type: "observerAdded",
      mutation: this,
      observer: e
    });
  }
  removeObserver(e) {
    this.#t = this.#t.filter(t => t !== e), this.scheduleGc(), this.#a.notify({
      type: "observerRemoved",
      mutation: this,
      observer: e
    });
  }
  optionalRemove() {
    if (!this.#t.length) if (this.state.status === "pending") this.scheduleGc();else this.#a.remove(this);
  }
  continue() {
    return this.#l?.continue() ?? this.execute(this.state.variables);
  }
  async execute(e) {
    let t = () => {
        this.#c({
          type: "continue"
        });
      },
      a = {
        client: this.#e,
        meta: this.options.meta,
        mutationKey: this.options.mutationKey
      };
    this.#l = Hn({
      fn: () => {
        if (!this.options.mutationFn) return Promise.reject(Error("No mutationFn found"));
        return this.options.mutationFn(e, a);
      },
      onFail: (c, r) => {
        this.#c({
          type: "failed",
          failureCount: c,
          error: r
        });
      },
      onPause: () => {
        this.#c({
          type: "pause"
        });
      },
      onContinue: t,
      retry: this.options.retry ?? 0,
      retryDelay: this.options.retryDelay,
      networkMode: this.options.networkMode,
      canRun: () => this.#a.canRun(this)
    });
    let l = this.state.status === "pending",
      n = !this.#l.canStart();
    try {
      if (l) t();else {
        if (this.#c({
          type: "pending",
          variables: e,
          isPaused: n
        }), this.#a.config.onMutate) await this.#a.config.onMutate(e, this, a);
        let r = await this.options.onMutate?.(e, a);
        if (r !== this.state.context) this.#c({
          type: "pending",
          context: r,
          variables: e,
          isPaused: n
        });
      }
      let c = await this.#l.start();
      return await this.#a.config.onSuccess?.(c, e, this.state.context, this, a), await this.options.onSuccess?.(c, e, this.state.context, a), await this.#a.config.onSettled?.(c, null, this.state.variables, this.state.context, this, a), await this.options.onSettled?.(c, null, e, this.state.context, a), this.#c({
        type: "success",
        data: c
      }), c;
    } catch (c) {
      try {
        await this.#a.config.onError?.(c, e, this.state.context, this, a);
      } catch (r) {
        Promise.reject(r);
      }
      try {
        await this.options.onError?.(c, e, this.state.context, a);
      } catch (r) {
        Promise.reject(r);
      }
      try {
        await this.#a.config.onSettled?.(void 0, c, this.state.variables, this.state.context, this, a);
      } catch (r) {
        Promise.reject(r);
      }
      try {
        await this.options.onSettled?.(void 0, c, e, this.state.context, a);
      } catch (r) {
        Promise.reject(r);
      }
      throw this.#c({
        type: "error",
        error: c
      }), c;
    } finally {
      this.#a.runNext(this);
    }
  }
  #c(e) {
    let t = a => {
      switch (e.type) {
        case "failed":
          return {
            ...a,
            failureCount: e.failureCount,
            failureReason: e.error
          };
        case "pause":
          return {
            ...a,
            isPaused: !0
          };
        case "continue":
          return {
            ...a,
            isPaused: !1
          };
        case "pending":
          return {
            ...a,
            context: e.context,
            data: void 0,
            failureCount: 0,
            failureReason: null,
            error: null,
            isPaused: e.isPaused,
            status: "pending",
            variables: e.variables,
            submittedAt: Date.now()
          };
        case "success":
          return {
            ...a,
            data: e.data,
            failureCount: 0,
            failureReason: null,
            error: null,
            status: "success",
            isPaused: !1
          };
        case "error":
          return {
            ...a,
            data: void 0,
            error: e.error,
            failureCount: a.failureCount + 1,
            failureReason: e.error,
            isPaused: !1,
            status: "error"
          };
      }
    };
    this.state = t(this.state), W.batch(() => {
      this.#t.forEach(a => {
        a.onMutationUpdate(e);
      }), this.#a.notify({
        mutation: this,
        type: "updated",
        action: e
      });
    });
  }
};
function jr() {
  return {
    context: void 0,
    data: void 0,
    error: null,
    failureCount: 0,
    failureReason: null,
    isPaused: !1,
    status: "idle",
    variables: void 0,
    submittedAt: 0
  };
}
var Fl = class extends tt {
  constructor(e = {}) {
    super();
    this.config = e, this.#e = new Set(), this.#t = new Map(), this.#a = 0;
  }
  #e;
  #t;
  #a;
  build(e, t, a) {
    let l = new Ru({
      client: e,
      mutationCache: this,
      mutationId: ++this.#a,
      options: e.defaultMutationOptions(t),
      state: a
    });
    return this.add(l), l;
  }
  add(e) {
    this.#e.add(e);
    let t = Wn(e);
    if (typeof t === "string") {
      let a = this.#t.get(t);
      if (a) a.push(e);else this.#t.set(t, [e]);
    }
    this.notify({
      type: "added",
      mutation: e
    });
  }
  remove(e) {
    if (this.#e.delete(e)) {
      let t = Wn(e);
      if (typeof t === "string") {
        let a = this.#t.get(t);
        if (a) {
          if (a.length > 1) {
            let l = a.indexOf(e);
            if (l !== -1) a.splice(l, 1);
          } else if (a[0] === e) this.#t.delete(t);
        }
      }
    }
    this.notify({
      type: "removed",
      mutation: e
    });
  }
  canRun(e) {
    let t = Wn(e);
    if (typeof t === "string") {
      let l = this.#t.get(t)?.find(n => n.state.status === "pending");
      return !l || l === e;
    } else return !0;
  }
  runNext(e) {
    let t = Wn(e);
    if (typeof t === "string") return this.#t.get(t)?.find(l => l !== e && l.state.isPaused)?.continue() ?? Promise.resolve();else return Promise.resolve();
  }
  clear() {
    W.batch(() => {
      this.#e.forEach(e => {
        this.notify({
          type: "removed",
          mutation: e
        });
      }), this.#e.clear(), this.#t.clear();
    });
  }
  getAll() {
    return Array.from(this.#e);
  }
  find(e) {
    let t = {
      exact: !0,
      ...e
    };
    return this.getAll().find(a => Vn(t, a));
  }
  findAll(e = {}) {
    return this.getAll().filter(t => Vn(e, t));
  }
  notify(e) {
    W.batch(() => {
      this.listeners.forEach(t => {
        t(e);
      });
    });
  }
  resumePausedMutations() {
    let e = this.getAll().filter(t => t.state.isPaused);
    return W.batch(() => Promise.all(e.map(t => t.continue().catch(oe))));
  }
};
function Wn(e) {
  return e.options.scope?.id;
}
var kr = class extends tt {
  #e;
  #t = void 0;
  #a;
  #l;
  constructor(e, t) {
    super();
    this.#e = e, this.setOptions(t), this.bindMethods(), this.#c();
  }
  bindMethods() {
    this.mutate = this.mutate.bind(this), this.reset = this.reset.bind(this);
  }
  setOptions(e) {
    let t = this.options;
    if (this.options = this.#e.defaultMutationOptions(e), !pu(this.options, t)) this.#e.getMutationCache().notify({
      type: "observerOptionsUpdated",
      mutation: this.#a,
      observer: this
    });
    if (t?.mutationKey && this.options.mutationKey && at(t.mutationKey) !== at(this.options.mutationKey)) this.reset();else if (this.#a?.state.status === "pending") this.#a.setOptions(this.options);
  }
  onUnsubscribe() {
    if (!this.hasListeners()) this.#a?.removeObserver(this);
  }
  onMutationUpdate(e) {
    this.#c(), this.#n(e);
  }
  getCurrentResult() {
    return this.#t;
  }
  reset() {
    this.#a?.removeObserver(this), this.#a = void 0, this.#c(), this.#n();
  }
  mutate(e, t) {
    return this.#l = t, this.#a?.removeObserver(this), this.#a = this.#e.getMutationCache().build(this.#e, this.options), this.#a.addObserver(this), this.#a.execute(e);
  }
  #c() {
    let e = this.#a?.state ?? jr();
    this.#t = {
      ...e,
      isPending: e.status === "pending",
      isSuccess: e.status === "success",
      isError: e.status === "error",
      isIdle: e.status === "idle",
      mutate: this.mutate,
      reset: this.reset
    };
  }
  #n(e) {
    W.batch(() => {
      if (this.#l && this.hasListeners()) {
        let t = this.#t.variables,
          a = this.#t.context,
          l = {
            client: this.#e,
            meta: this.options.meta,
            mutationKey: this.options.mutationKey
          };
        if (e?.type === "success") {
          try {
            this.#l.onSuccess?.(e.data, t, a, l);
          } catch (n) {
            Promise.reject(n);
          }
          try {
            this.#l.onSettled?.(e.data, null, t, a, l);
          } catch (n) {
            Promise.reject(n);
          }
        } else if (e?.type === "error") {
          try {
            this.#l.onError?.(e.error, t, a, l);
          } catch (n) {
            Promise.reject(n);
          }
          try {
            this.#l.onSettled?.(void 0, e.error, t, a, l);
          } catch (n) {
            Promise.reject(n);
          }
        }
      }
      this.listeners.forEach(t => {
        t(this.#t);
      });
    });
  }
};
var Bu = class extends tt {
  constructor(e = {}) {
    super();
    this.config = e, this.#e = new Map();
  }
  #e;
  build(e, t, a) {
    let l = t.queryKey,
      n = t.queryHash ?? Cl(l, t),
      c = this.get(n);
    if (!c) c = new Lu({
      client: e,
      queryKey: l,
      queryHash: n,
      options: e.defaultQueryOptions(t),
      state: a,
      defaultOptions: e.getQueryDefaults(l)
    }), this.add(c);
    return c;
  }
  add(e) {
    if (!this.#e.has(e.queryHash)) this.#e.set(e.queryHash, e), this.notify({
      type: "added",
      query: e
    });
  }
  remove(e) {
    let t = this.#e.get(e.queryHash);
    if (t) {
      if (e.destroy(), t === e) this.#e.delete(e.queryHash);
      this.notify({
        type: "removed",
        query: e
      });
    }
  }
  clear() {
    W.batch(() => {
      this.getAll().forEach(e => {
        this.remove(e);
      });
    });
  }
  get(e) {
    return this.#e.get(e);
  }
  getAll() {
    return [...this.#e.values()];
  }
  find(e) {
    let t = {
      exact: !0,
      ...e
    };
    return this.getAll().find(a => Mn(t, a));
  }
  findAll(e = {}) {
    let t = this.getAll();
    return Object.keys(e).length > 0 ? t.filter(a => Mn(e, a)) : t;
  }
  notify(e) {
    W.batch(() => {
      this.listeners.forEach(t => {
        t(e);
      });
    });
  }
  onFocus() {
    W.batch(() => {
      this.getAll().forEach(e => {
        e.onFocus();
      });
    });
  }
  onOnline() {
    W.batch(() => {
      this.getAll().forEach(e => {
        e.onOnline();
      });
    });
  }
};
var Ar = class {
  #e;
  #t;
  #a;
  #l;
  #c;
  #n;
  #s;
  #r;
  constructor(e = {}) {
    this.#e = e.queryCache || new Bu(), this.#t = e.mutationCache || new Fl(), this.#a = e.defaultOptions || {}, this.#l = new Map(), this.#c = new Map(), this.#n = 0;
  }
  mount() {
    if (this.#n++, this.#n !== 1) return;
    this.#s = $n.subscribe(async e => {
      if (e) await this.resumePausedMutations(), this.#e.onFocus();
    }), this.#r = Ta.subscribe(async e => {
      if (e) await this.resumePausedMutations(), this.#e.onOnline();
    });
  }
  unmount() {
    if (this.#n--, this.#n !== 0) return;
    this.#s?.(), this.#s = void 0, this.#r?.(), this.#r = void 0;
  }
  isFetching(e) {
    return this.#e.findAll({
      ...e,
      fetchStatus: "fetching"
    }).length;
  }
  isMutating(e) {
    return this.#t.findAll({
      ...e,
      status: "pending"
    }).length;
  }
  getQueryData(e) {
    let t = this.defaultQueryOptions({
      queryKey: e
    });
    return this.#e.get(t.queryHash)?.state.data;
  }
  ensureQueryData(e) {
    let t = this.defaultQueryOptions(e),
      a = this.#e.build(this, t),
      l = a.state.data;
    if (l === void 0) return this.fetchQuery(e);
    if (e.revalidateIfStale && a.isStaleByTime(Bl(t.staleTime, a))) this.prefetchQuery(t);
    return Promise.resolve(l);
  }
  getQueriesData(e) {
    return this.#e.findAll(e).map(({
      queryKey: t,
      state: a
    }) => {
      let l = a.data;
      return [t, l];
    });
  }
  setQueryData(e, t, a) {
    let l = this.defaultQueryOptions({
        queryKey: e
      }),
      c = this.#e.get(l.queryHash)?.state.data,
      r = uu(t, c);
    if (r === void 0) return;
    return this.#e.build(this, l).setData(r, {
      ...a,
      manual: !0
    });
  }
  setQueriesData(e, t, a) {
    return W.batch(() => this.#e.findAll(e).map(({
      queryKey: l
    }) => [l, this.setQueryData(l, t, a)]));
  }
  getQueryState(e) {
    let t = this.defaultQueryOptions({
      queryKey: e
    });
    return this.#e.get(t.queryHash)?.state;
  }
  removeQueries(e) {
    let t = this.#e;
    W.batch(() => {
      t.findAll(e).forEach(a => {
        t.remove(a);
      });
    });
  }
  resetQueries(e, t) {
    let a = this.#e;
    return W.batch(() => (a.findAll(e).forEach(l => {
      l.reset();
    }), this.refetchQueries({
      type: "active",
      ...e
    }, t)));
  }
  cancelQueries(e, t = {}) {
    let a = {
        revert: !0,
        ...t
      },
      l = W.batch(() => this.#e.findAll(e).map(n => n.cancel(a)));
    return Promise.all(l).then(oe).catch(oe);
  }
  invalidateQueries(e, t = {}) {
    return W.batch(() => {
      if (this.#e.findAll(e).forEach(a => {
        a.invalidate();
      }), e?.refetchType === "none") return Promise.resolve();
      return this.refetchQueries({
        ...e,
        type: e?.refetchType ?? e?.type ?? "active"
      }, t);
    });
  }
  refetchQueries(e, t = {}) {
    let a = {
        ...t,
        cancelRefetch: t.cancelRefetch ?? !0
      },
      l = W.batch(() => this.#e.findAll(e).filter(n => !n.isDisabled() && !n.isStatic()).map(n => {
        let c = n.fetch(void 0, a);
        if (!a.throwOnError) c = c.catch(oe);
        return n.state.fetchStatus === "paused" ? Promise.resolve() : c;
      }));
    return Promise.all(l).then(oe);
  }
  fetchQuery(e) {
    let t = this.defaultQueryOptions(e);
    if (t.retry === void 0) t.retry = !1;
    let a = this.#e.build(this, t);
    return a.isStaleByTime(Bl(t.staleTime, a)) ? a.fetch(t) : Promise.resolve(a.state.data);
  }
  prefetchQuery(e) {
    return this.fetchQuery(e).then(oe).catch(oe);
  }
  fetchInfiniteQuery(e) {
    return e._type = "infinite", this.fetchQuery(e);
  }
  prefetchInfiniteQuery(e) {
    return this.fetchInfiniteQuery(e).then(oe).catch(oe);
  }
  ensureInfiniteQueryData(e) {
    return e._type = "infinite", this.ensureQueryData(e);
  }
  resumePausedMutations() {
    if (Ta.isOnline()) return this.#t.resumePausedMutations();
    return Promise.resolve();
  }
  getQueryCache() {
    return this.#e;
  }
  getMutationCache() {
    return this.#t;
  }
  getDefaultOptions() {
    return this.#a;
  }
  setDefaultOptions(e) {
    this.#a = e;
  }
  setQueryDefaults(e, t) {
    this.#l.set(at(e), {
      queryKey: e,
      defaultOptions: t
    });
  }
  getQueryDefaults(e) {
    let t = [...this.#l.values()],
      a = {};
    return t.forEach(l => {
      if (ca(e, l.queryKey)) Object.assign(a, l.defaultOptions);
    }), a;
  }
  setMutationDefaults(e, t) {
    this.#c.set(at(e), {
      mutationKey: e,
      defaultOptions: t
    });
  }
  getMutationDefaults(e) {
    let t = [...this.#c.values()],
      a = {};
    return t.forEach(l => {
      if (ca(e, l.mutationKey)) Object.assign(a, l.defaultOptions);
    }), a;
  }
  defaultQueryOptions(e) {
    if (e._defaulted) return e;
    let t = {
      ...this.#a.queries,
      ...this.getQueryDefaults(e.queryKey),
      ...e,
      _defaulted: !0
    };
    if (!t.queryHash) t.queryHash = Cl(t.queryKey, t);
    if (t.refetchOnReconnect === void 0) t.refetchOnReconnect = t.networkMode !== "always";
    if (t.throwOnError === void 0) t.throwOnError = !!t.suspense;
    if (!t.networkMode && t.persister) t.networkMode = "offlineFirst";
    if (t.queryFn === Ua) t.enabled = !1;
    return t;
  }
  defaultMutationOptions(e) {
    if (e?._defaulted) return e;
    return {
      ...this.#a.mutations,
      ...(e?.mutationKey && this.getMutationDefaults(e.mutationKey)),
      ...e,
      _defaulted: !0
    };
  }
  clear() {
    this.#e.clear(), this.#t.clear();
  }
};
var f2 = Symbol.for("react.transitional.element");
var u2 = Symbol.for("react.strict_mode");
var o2 = Symbol.for("react.consumer"),
  d2 = Symbol.for("react.context");
var Cu = {
    isMounted: function () {
      return !1;
    },
    enqueueForceUpdate: function () {},
    enqueueReplaceState: function () {},
    enqueueSetState: function () {}
  },
  b2 = Object.assign,
  Fu = {};
function Xl(e, t, a) {
  this.props = e, this.context = t, this.refs = Fu, this.updater = a || Cu;
}
Xl.prototype.isReactComponent = {};
Xl.prototype.setState = function (e, t) {
  if (typeof e !== "object" && typeof e !== "function" && e != null) throw Error("takes an object of state variables to update or a function which returns an object of state variables.");
  this.updater.enqueueSetState(this, e, t, "setState");
};
Xl.prototype.forceUpdate = function (e) {
  this.updater.enqueueForceUpdate(this, e, "forceUpdate");
};
function Xu() {}
Xu.prototype = Xl.prototype;
function Su(e, t, a) {
  this.props = e, this.context = t, this.refs = Fu, this.updater = a || Cu;
}
var Hr = Su.prototype = new Xu();
Hr.constructor = Su;
b2(Hr, Xl.prototype);
Hr.isPureReactComponent = !0;
var ra = {
    H: null,
    A: null,
    T: null,
    S: null
  },
  p2 = Object.prototype.hasOwnProperty;
function h2(e, t, a) {
  var l = a.ref;
  return {
    $$typeof: f2,
    type: e,
    key: t,
    ref: l !== void 0 ? l : null,
    props: a
  };
}
var Zr = u2;
var _n = ra;
var Wr = function (e) {
    return e = {
      $$typeof: d2,
      _currentValue: e,
      _currentValue2: e,
      _threadCount: 0,
      Provider: null,
      Consumer: null
    }, e.Provider = e, e.Consumer = {
      $$typeof: o2,
      _context: e
    }, e;
  },
  wr = function (e, t, a) {
    var l,
      n = {},
      c = null;
    if (t != null) for (l in t.key !== void 0 && (c = "" + t.key), t) p2.call(t, l) && l !== "key" && l !== "__self" && l !== "__source" && (n[l] = t[l]);
    var r = arguments.length - 2;
    if (r === 1) n.children = a;else if (1 < r) {
      for (var i = Array(r), s = 0; s < r; s++) i[s] = arguments[s + 2];
      n.children = i;
    }
    if (e && e.defaultProps) for (l in r = e.defaultProps, r) n[l] === void 0 && (n[l] = r[l]);
    return h2(e, c, n);
  };
var On = function (e, t) {
    return ra.H.useCallback(e, t);
  },
  _r = function (e) {
    return ra.H.useContext(e);
  };
var lt = function (e, t) {
  return ra.H.useEffect(e, t);
};
var In = function (e) {
    return ra.H.useRef(e);
  },
  H = function (e) {
    return ra.H.useState(e);
  },
  zn = function (e, t, a) {
    return ra.H.useSyncExternalStore(e, t, a);
  };
var Or = "19.2.5";
var q2 = Symbol.for("react.transitional.element");
function Ku(e, t, a) {
  var l = null;
  if (a !== void 0 && (l = "" + a), t.key !== void 0 && (l = "" + t.key), "key" in t) {
    a = {};
    for (var n in t) n !== "key" && (a[n] = t[n]);
  } else a = t;
  return t = a.ref, {
    $$typeof: q2,
    type: e,
    key: l,
    ref: t !== void 0 ? t : null,
    props: a
  };
}
var m = Ku,
  L = Ku;
var Ir = Wr(void 0),
  zr = e => {
    let t = _r(Ir);
    if (e) return e;
    if (!t) throw Error("No QueryClient set, use QueryClientProvider to set one");
    return t;
  },
  ei = ({
    client: e,
    children: t
  }) => (lt(() => (e.mount(), () => {
    e.unmount();
  }), [e]), m(Ir.Provider, {
    value: e,
    children: t
  }));
function ti(e, t) {
  let a = zr(t),
    [l] = H(() => new kr(a, e));
  lt(() => {
    l.setOptions(e);
  }, [l, e]);
  let n = zn(On(r => l.subscribe(W.batchCalls(r)), [l]), () => l.getCurrentResult(), () => l.getCurrentResult()),
    c = On((r, i) => {
      l.mutate(r, i).catch(oe);
    }, [l]);
  if (n.error && Mr(l.options.throwOnError, [n.error])) throw n.error;
  return {
    ...n,
    mutate: c,
    mutateAsync: n.mutate
  };
}
var Uu, y2;
function g2(e) {
  if (e !== null && typeof e === "object" && e.name === "SpaceActionError") {
    let t = e.message;
    if (typeof t === "string" && t.length > 0) return t;
  }
  return "Something went wrong. Please try again.";
}
function Tu(e) {
  if (typeof document > "u" || document.body === null) return;
  let t = g2(e),
    a;
  try {
    a = y2?.(e, t);
  } catch {
    a = void 0;
  }
  if (a === null || a === "") return;
  let l = document.getElementById("hatch-space-failure-notice");
  if (l === null) l = document.createElement("div"), l.id = "hatch-space-failure-notice", __tunnel.setAttr(l, "role", "alert"), Object.assign(__tunnel.getStyle(l), {
    position: "fixed",
    left: "16px",
    right: "16px",
    bottom: "calc(16px + var(--bottom-padding, 0px) + env(safe-area-inset-bottom, 0px))",
    width: "fit-content",
    maxWidth: "480px",
    marginInline: "auto",
    pointerEvents: "none",
    padding: "12px 16px",
    borderRadius: "12px",
    background: "var(--text, #1c1c1e)",
    color: "var(--bg, #ffffff)",
    font: "500 15px/1.4 system-ui, -apple-system, sans-serif",
    whiteSpace: "pre-line",
    boxShadow: "0 6px 24px rgba(0, 0, 0, 0.2)",
    zIndex: "2147483647"
  }), document.body.appendChild(l);
  l.textContent = a ?? t, l.hidden = !1, clearTimeout(Uu), Uu = setTimeout(() => {
    if (l !== null) l.hidden = !0;
  }, 6000);
}
var Pu = ["light", "dark"],
  m2 = ["blue", "green", "red", "purple", "pink", "orange", "monochrome"];
function ai(e, t) {
  return typeof t === "string" && e.includes(t);
}
function Q2(e) {
  if (e == null || typeof e !== "object") return null;
  let t = e;
  if (t.type !== "hatch:space:theme" || t.version !== 1) return null;
  if (!ai(Pu, t.colorScheme) || !ai(m2, t.accentColor)) return null;
  return {
    colorScheme: t.colorScheme,
    accentColor: t.accentColor
  };
}
function li(e) {
  let t = e.dataset.hatchColorScheme,
    a = ai(Pu, t) ? t === "dark" : window.matchMedia("(prefers-color-scheme: dark)").matches;
  e.classList.toggle("dark", a);
}
function E2(e, t) {
  t.dataset.hatchColorScheme = e.colorScheme, t.dataset.hatchAccent = e.accentColor, li(t);
}
var Gu = !1;
function vu() {
  if (Gu || typeof window > "u") return;
  let e = document.documentElement;
  if (!e.hasAttribute("data-hatch-host-theme")) return;
  if (Gu = !0, window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => li(e)), window.parent !== window) window.addEventListener("message", t => {
    if (t.source !== window.parent) return;
    let a = Q2(t.data);
    if (a == null) return;
    E2(a, e);
  });
  li(e);
}
var Nu = !1;
function x2(e) {
  let t = e;
  while (t) {
    if (parseFloat(window.getComputedStyle(t).opacity) === 0) return !0;
    t = t.parentElement;
  }
  return !1;
}
function Sl(e) {
  if (!(e instanceof HTMLElement) || !e.isConnected) return !1;
  if (e.closest('[aria-hidden="true"], [inert]') !== null) return !1;
  let t = window.getComputedStyle(e);
  if (t.display === "none" || t.visibility === "hidden" || x2(e)) return !1;
  let a = e.getBoundingClientRect();
  return a.width >= 1 && a.height >= 1;
}
function ec(e) {
  return e === "hidden" || e === "clip" || e === "auto" || e === "scroll";
}
function Y2(e) {
  if (e.transform !== "none" || e.filter !== "none" || e.perspective !== "none") return !0;
  let t = e.getPropertyValue("backdrop-filter") || e.getPropertyValue("-webkit-backdrop-filter");
  if (t && t !== "none") return !0;
  for (let a of ["translate", "scale", "rotate"]) {
    let l = e.getPropertyValue(a);
    if (l && l !== "none") return !0;
  }
  if (/\b(?:paint|layout|strict|content)\b/.test(e.contain || "")) return !0;
  if (/\b(?:transform|perspective|filter|backdrop-filter|translate|scale|rotate)\b/.test(e.willChange || "")) return !0;
  return !1;
}
function ni(e) {
  if (!(e instanceof HTMLDialogElement) || !e.open) return !1;
  try {
    return e.matches(":modal");
  } catch {
    return !1;
  }
}
function D2(e) {
  let t = e.getBoundingClientRect(),
    a = 0,
    l = 0,
    {
      innerWidth: n,
      innerHeight: c
    } = window;
  if (!ni(e)) {
    let r = window.getComputedStyle(e).position === "fixed",
      i = e.parentElement;
    while (i && i !== document.body && i !== document.documentElement) {
      let s = window.getComputedStyle(i),
        o = ni(i);
      if (r) {
        if (o) break;
        if (!Y2(s)) {
          i = i.parentElement;
          continue;
        }
        r = !1;
      }
      if (ec(s.overflowX) || ec(s.overflowY)) {
        let p = i.getBoundingClientRect();
        if (ec(s.overflowX)) a = Math.max(a, p.left), n = Math.min(n, p.right);
        if (ec(s.overflowY)) l = Math.max(l, p.top), c = Math.min(c, p.bottom);
      }
      if (o) break;
      if (s.position === "fixed") r = !0;
      i = i.parentElement;
    }
  }
  if (n <= a || c <= l) return !1;
  return t.right > a && t.left < n && t.bottom > l && t.top < c;
}
function Ga(e) {
  return Sl(e) && D2(e);
}
function $u(e) {
  if (!Ga(e)) return !1;
  return window.getComputedStyle(e).pointerEvents !== "none";
}
function Vu(e) {
  if (!Sl(e)) return !1;
  if (window.getComputedStyle(e).pointerEvents === "none") return !1;
  if (e.hasAttribute("disabled") || e.getAttribute("aria-disabled") === "true") return !1;
  return !0;
}
function J2(e) {
  return e.hasAttribute("data-base-ui-focusable") || e.hasAttribute("data-floating-ui-focusable") || e.hasAttribute("data-popup") || e.closest("[data-base-ui-portal], [data-floating-ui-portal]") !== null || e.querySelector("[data-base-ui-focusable], [data-floating-ui-focusable]") !== null;
}
function ci(e) {
  if (!$u(e) || J2(e)) return !1;
  if (e instanceof HTMLDialogElement) {
    if (!ni(e)) return !1;
  } else if (e.getAttribute("aria-modal") !== "true") return !1;
  let t = e.getBoundingClientRect();
  if (t.width < 140 || t.height < 64) return !1;
  let a = Array.from(e.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'));
  if (a.length > 0 && !a.some($u)) return !1;
  return !0;
}
function L2() {
  return Array.from(document.querySelectorAll('[role="dialog"][aria-modal="true"], [role="alertdialog"][aria-modal="true"], dialog[open], [aria-modal="true"]')).filter(ci);
}
function ju(e) {
  return Array.from(e.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')).filter(Sl);
}
function Mu(e) {
  let t = document.activeElement;
  if (e.contains(t)) return;
  let a = e.querySelector("[autofocus]");
  if (a && Sl(a)) {
    a.focus();
    return;
  }
  let l = ju(e).filter(Vu),
    n = l.find(c => c.matches("input, textarea, select")) ?? l.find(c => !c.matches('[data-dismiss="modal"]')) ?? l[0];
  if (n) {
    n.focus();
    return;
  }
  if (!e.hasAttribute("tabindex")) __tunnel.setAttr(e, "tabindex", "-1");
  e.focus({
    preventScroll: !0
  });
}
function R2(e) {
  if (!ci(e) || e instanceof HTMLDialogElement) return;
  let t = e.querySelector('[data-dismiss="modal"]');
  if (t && Sl(t)) t.click();
}
function ku() {
  if (Nu || typeof window > "u" || typeof document > "u") return;
  Nu = !0;
  let e = window.scrollTo.bind(window);
  window.scrollTo = (...g) => {
    let J = document.querySelector("[data-generated-space-root]");
    if (J instanceof HTMLElement && J.scrollHeight > J.clientHeight && document.documentElement.scrollHeight <= window.innerHeight + 2) {
      if (g.length === 1 && typeof g[0] === "object" && g[0] !== null) {
        J.scrollTo(g[0]);
        return;
      }
      if (g.length >= 2 && typeof g[0] === "number" && typeof g[1] === "number") {
        J.scrollTo(g[0], g[1]);
        return;
      }
    }
    if (g.length === 1 && typeof g[0] === "object" && g[0] !== null) e(g[0]);else if (g.length >= 2 && typeof g[0] === "number" && typeof g[1] === "number") e(g[0], g[1]);
  };
  let t = [],
    a = null,
    l = [],
    n = !1,
    c = () => {
      for (let g of l) delete g.dataset.hatchFocusVisible;
      l = [];
    },
    r = g => {
      if (c(), !(g instanceof HTMLInputElement) || g.type !== "file") return;
      let J = !1;
      try {
        J = g.matches(":focus-visible");
      } catch {
        J = !1;
      }
      if (!J || !g.labels) return;
      for (let f of Array.from(g.labels)) if (Ga(f) && !f.contains(g)) f.dataset.hatchFocusVisible = "1", l.push(f);
    },
    i = g => {
      r(g.target);
      let J = document.activeElement;
      if (J instanceof HTMLElement && J !== document.body && J !== document.documentElement && J.closest('[role="dialog"][aria-modal="true"], [role="alertdialog"][aria-modal="true"], dialog[open], [aria-modal="true"]') === null) a = J;
    },
    s = g => {
      let J = g.target;
      if (J instanceof Element) {
        let u = J.closest('a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])');
        if (u instanceof HTMLElement && u.closest('[role="dialog"][aria-modal="true"], [role="alertdialog"][aria-modal="true"], dialog[open], [aria-modal="true"]') === null) {
          a = u;
          return;
        }
      }
      let f = document.activeElement;
      if (f instanceof HTMLElement && f !== document.body && f !== document.documentElement && f.closest('[role="dialog"][aria-modal="true"], [role="alertdialog"][aria-modal="true"], dialog[open], [aria-modal="true"]') === null) a = f;
    };
  document.addEventListener("focusin", i, !0), document.addEventListener("focusout", c, !0), document.addEventListener("pointerdown", s, !0);
  let o = () => {
      let g = L2(),
        J = new Set(g);
      for (let d = t.length - 1; d >= 0; d--) {
        let h = t[d];
        if (!h) continue;
        if (!J.has(h.element)) {
          t.splice(d, 1);
          let D = document.activeElement;
          if ((!D || D === document.body || D === document.documentElement || !D.isConnected) && h.opener && Vu(h.opener)) h.opener.focus({
            preventScroll: !0
          });
        }
      }
      let f = new Set(t.map(d => d.element));
      for (let d of g) if (!f.has(d)) {
        let h = document.activeElement,
          D = h instanceof HTMLElement && h !== document.body && h !== document.documentElement && !d.contains(h) ? h : a && !d.contains(a) ? a : null;
        t.push({
          element: d,
          opener: D
        }), window.requestAnimationFrame(() => {
          if (ci(d)) Mu(d);
        });
      }
      (d => {
        let h = window.innerHeight;
        if (h < 200) return;
        let D = new Set();
        for (let R of d) {
          let x = R.classList.contains("fixed") ? Array.from(R.children).find(P => P instanceof HTMLElement && P.matches("div, form, section, article") && !P.classList.contains("absolute") && P.getAttribute("aria-hidden") !== "true" && Ga(P)) : R;
          if (!x) continue;
          if (D.add(x), x.dataset.hatchDialogScroll === "1") delete x.dataset.hatchDialogScroll;
          let C = window.getComputedStyle(x);
          if (!(C.overflowY === "auto" || C.overflowY === "scroll") && x.getBoundingClientRect().height > h + 2) x.dataset.hatchDialogScroll = "1";
        }
        for (let R of Array.from(document.querySelectorAll('[data-hatch-dialog-scroll="1"]'))) if (R instanceof HTMLElement && !D.has(R)) delete R.dataset.hatchDialogScroll;
      })(g);
    },
    p = () => {
      let g = window.innerHeight;
      if (g < 320) return;
      let J = document.querySelectorAll('[class*="sticky"], [data-hatch-unstick="1"]');
      for (let f of Array.from(J)) {
        if (!(f instanceof HTMLElement) || !f.isConnected) continue;
        if (f.matches("header, nav, thead, tr, th, footer") || f.closest('[role="dialog"][aria-modal="true"], [role="alertdialog"][aria-modal="true"], dialog[open], [aria-modal="true"]') !== null) continue;
        if (f.dataset.hatchUnstick === "1") delete f.dataset.hatchUnstick;
        let d = window.getComputedStyle(f);
        if (d.position !== "sticky") continue;
        if (d.top === "auto") continue;
        let h = Number.parseFloat(d.top);
        if (!Number.isFinite(h)) continue;
        let D = Math.max(0, h),
          R = f.getBoundingClientRect().height;
        if (!((d.overflowY === "auto" || d.overflowY === "scroll") && f.scrollHeight > f.clientHeight + 2) && R > g - D + 2) f.dataset.hatchUnstick = "1";
      }
    },
    y = () => {
      let g = new Set();
      for (let J of Array.from(document.querySelectorAll("table"))) {
        if (!(J instanceof HTMLTableElement) || !J.isConnected || !Ga(J)) continue;
        let f = J.parentElement;
        if (!(f instanceof HTMLElement) || f === document.body || f === document.documentElement || g.has(f)) continue;
        if (f.dataset.hatchTableScroll === "1") delete f.dataset.hatchTableScroll;
        let d = window.getComputedStyle(f);
        if (!(d.overflowX === "auto" || d.overflowX === "scroll") && J.scrollWidth > f.clientWidth + 2) f.dataset.hatchTableScroll = "1", g.add(f);
      }
      for (let J of Array.from(document.querySelectorAll('[data-hatch-table-scroll="1"]'))) if (J instanceof HTMLElement && !g.has(J)) delete J.dataset.hatchTableScroll;
    },
    b = () => {
      if (n) return;
      n = !0, window.requestAnimationFrame(() => {
        n = !1, o(), p(), y();
      });
    };
  window.addEventListener("resize", b, {
    passive: !0
  }), document.addEventListener("keydown", g => {
    if (g.key !== "Tab") return;
    o();
    let J = t[t.length - 1];
    if (!J || !Ga(J.element)) return;
    let f = J.element,
      u = ju(f),
      d = u[0],
      h = u[u.length - 1];
    if (!d || !h) {
      g.preventDefault(), Mu(f);
      return;
    }
    let D = document.activeElement;
    if (!D || !f.contains(D) || D === f) g.preventDefault(), (g.shiftKey ? h : d).focus();else if (g.shiftKey && D === d) g.preventDefault(), h.focus();else if (!g.shiftKey && D === h) g.preventDefault(), d.focus();
  }, !0), document.addEventListener("keydown", g => {
    if (g.key !== "Escape" || g.defaultPrevented) return;
    o();
    let J = t[t.length - 1];
    if (!J || !Ga(J.element)) return;
    let f = J.element;
    window.setTimeout(() => {
      R2(f), o();
    }, 0);
  }, !1);
  let q = new MutationObserver(() => {
      b();
    }),
    Y = () => {
      if (!document.body) return;
      q.observe(document.body, {
        childList: !0,
        subtree: !0,
        attributes: !0,
        attributeFilter: ["open", "hidden", "aria-hidden", "style", "class", "data-state"]
      }), o(), p(), y();
    };
  if (document.body) Y();else document.addEventListener("DOMContentLoaded", Y, {
    once: !0
  });
}
function Au(e) {
  if (e === null || typeof e !== "object") return [];
  let t = "issues" in e ? e.issues : void 0,
    a = "error" in e ? e.error : void 0;
  if (t === void 0 && typeof a === "string" && a.startsWith("invalid args: ")) try {
    t = JSON.parse(a.slice(14));
  } catch {
    return [];
  }
  if (!Array.isArray(t)) return [];
  return t.filter(l => l !== null && typeof l === "object").map(l => ({
    path: Array.isArray(l.path) ? l.path.map(String) : [],
    message: B2(l)
  }));
}
function Hu(e) {
  return [...new Set(e.map(t => t.message))].join(`
`);
}
function B2(e) {
  let t = typeof e.message === "string" ? e.message.trim() : "";
  return t.length === 0 ? "This value is invalid." : t;
}
var ri = 15000,
  Zu = 300000,
  C2 = 2000,
  F2 = new Set([401, 403, 404]);
function Wu(e) {
  let t = null,
    a = !1,
    l = null,
    n = null,
    c = !1,
    r = !1,
    i = null,
    s = 0,
    o = null,
    p = new Set(),
    y = h => {
      for (let D of [...p]) D(h);
    },
    b = () => typeof document > "u" || document.visibilityState !== "hidden",
    q = () => {
      if (o != null) clearTimeout(o), o = null;
      if (a || p.size === 0 || !b()) return;
      o = setTimeout(() => {
        o = null, d().finally(q);
      }, l ?? ri);
    },
    Y = h => {
      l = null, c = !0;
      let D = h.present.map(({
          since_ms: P,
          ...ut
        }) => ({
          ...ut,
          sinceMs: P
        })),
        R = {
          you: h.you,
          host: h.host,
          present: D
        },
        x = t,
        B = x != null && JSON.stringify(x) === JSON.stringify(R);
      if (!B) t = R;
      n = h.cursor;
      let C = [];
      if (x != null) {
        let P = new Map(x.present.map(ge => [ge.id, ge])),
          ut = new Map(D.map(ge => [ge.id, ge]));
        for (let ge of D) if (!P.has(ge.id)) C.push({
          type: "join",
          person: ge
        });
        for (let ge of x.present) if (!ut.has(ge.id)) C.push({
          type: "leave",
          person: ge
        });
      }
      let X = h.resync === !0 || r;
      r = !1;
      for (let P of h.changes) {
        if (P.call_id != null && e.isKnownCall(P.call_id)) continue;
        X = !0, C.push({
          type: "change",
          by: P.by,
          atMs: P.at_ms
        });
      }
      if (X) e.refresh();
      if (C.length === 0 && !B) y();
      for (let P of C) y(P);
    },
    g = () => (a = !0, t = null, y(), null),
    J = () => {
      if (l = Math.min((l ?? ri) * 2, Zu), s = Date.now() + l, n = null, r = c, t != null) t = null, y();
      return null;
    },
    f = h => (l = Math.min(Math.max((l ?? ri) * 2, h ?? 0), Zu), s = Date.now() + l, t),
    u = async () => {
      let h = new URL(globalThis.location?.href ?? "https://hatch.invalid/");
      h.hash = "", h.search = "";
      let D = new URL(n == null ? "./_viewer" : `./_viewer/${encodeURIComponent(n)}`, h),
        R;
      try {
        R = await globalThis.fetch(D.toString(), {
          headers: {
            accept: "application/json"
          }
        });
      } catch {
        return t;
      }
      let x = await R.json().catch(() => null);
      if (R.ok && x?.ok !== !0) return g();
      if (!R.ok) {
        let B = x?.error?.code;
        if (B === "peer_operation_unavailable") return J();
        if (R.status === 429 || R.status >= 500) return f(ii(R));
        if (typeof B !== "string") return t;
        if (F2.has(R.status)) return c ? J() : g();
        return t;
      }
      return Y(x?.result), t;
    },
    d = () => {
      if (a) return Promise.resolve(null);
      if (i == null && Date.now() < s) return Promise.resolve(t);
      return i ??= u().catch(() => t).finally(() => {
        i = null, s = Math.max(s, Date.now() + C2);
      }), i;
    };
  if (typeof document < "u") document.addEventListener("visibilitychange", () => {
    if (p.size > 0 && b()) d().finally(q);else q();
  });
  return {
    get: d,
    current: () => t,
    subscribe(h) {
      if (p.add(h), p.size === 1) d().finally(q);
      return () => {
        p.delete(h), q();
      };
    }
  };
}
function ii(e) {
  let t = e.headers.get("retry-after");
  if (t == null) return;
  let a = Number(t);
  if (Number.isFinite(a)) return Math.max(0, a * 1000);
  let l = Date.parse(t);
  if (Number.isFinite(l)) return Math.max(0, l - Date.now());
  return;
}
var X2 = "calc(var(--twsa-safe-area-inset-top) + min(2rem, var(--twsa-safe-area-inset-top)))",
  S2 = "var(--twsa-safe-area-inset-top)",
  wu = "linear-gradient(to bottom, rgba(0, 0, 0, 1) 0%, rgba(0, 0, 0, 0.99) 10%, rgba(0, 0, 0, 0.96) 20%, rgba(0, 0, 0, 0.90) 30%, rgba(0, 0, 0, 0.80) 40%, rgba(0, 0, 0, 0.67) 50%, rgba(0, 0, 0, 0.52) 60%, rgba(0, 0, 0, 0.36) 70%, rgba(0, 0, 0, 0.20) 80%, rgba(0, 0, 0, 0.08) 90%, rgba(0, 0, 0, 0) 100%)";
function si({
  variant: e = "gradient",
  backgroundColor: t,
  zIndex: a = 40,
  className: l,
  style: n,
  ...c
}) {
  let r = t ?? n?.backgroundColor ?? "var(--bg)",
    i = {
      ...n,
      position: "fixed",
      top: 0,
      left: 0,
      right: 0,
      zIndex: a,
      pointerEvents: "none",
      height: e === "gradient" ? X2 : S2,
      backgroundColor: r
    };
  if (e === "gradient") i.maskImage = wu, i.WebkitMaskImage = wu;else if (e === "blur") i.backdropFilter = n?.backdropFilter ?? "blur(12px)", i.WebkitBackdropFilter = n?.WebkitBackdropFilter ?? "blur(12px)";
  return wr("div", {
    ...c,
    "aria-hidden": c["aria-hidden"] ?? !0,
    className: l,
    style: i
  });
}
class ot extends Error {
  status;
  retryAfterMs;
  retrySafe;
  code;
  issues;
  detail;
  constructor(e, t, a, l = !1, n, c = [], r = e) {
    super(e);
    this.status = t, this.retryAfterMs = a, this.retrySafe = l, this.code = n, this.issues = c, this.detail = r, this.name = "SpaceActionError";
  }
}
var K2 = new Set([400, 401, 403, 404, 409, 413, 415, 422]),
  U2 = 3,
  T2 = 1000,
  _u = 30000,
  di = !0;
function G2(e, t) {
  if (t instanceof ot && K2.has(t.status)) return !1;
  return t instanceof ot && t.retrySafe && e < U2;
}
function P2(e, t) {
  let a = Math.min(_u, T2 * 2 ** e);
  return (t instanceof ot && t.retryAfterMs != null ? Math.min(_u, Math.max(0, t.retryAfterMs)) : 0) + Math.random() * a;
}
var me = new Ar({
  mutationCache: new Fl({
    onSuccess: (e, t, a, l) => {
      if (l.meta?.skipAutoInvalidate === !0) return;
      if (l.options.onSuccess === void 0 && l.options.onSettled === void 0) oo("all"), Ul();else Ul({
        refetchType: "none"
      });
    },
    onError: (e, t, a, l) => {
      if (di && l.options.onError === void 0 && l.options.onSettled === void 0) Tu(e);
    }
  }),
  defaultOptions: {
    queries: {
      retry: G2,
      retryDelay: P2,
      staleTime: 30000,
      refetchOnWindowFocus: !1
    }
  }
});
me.getMutationCache().subscribe(e => {
  if (e.type === "updated" && e.action.type === "success" && e.mutation.meta?.skipAutoInvalidate !== !0) me.removeQueries({
    type: "inactive",
    predicate: t => t.state.isInvalidated
  });
});
me.getQueryCache().subscribe(e => {
  if (e.type === "observerRemoved" && e.query.getObserversCount() === 0 && e.query.state.isInvalidated) me.getQueryCache().remove(e.query);
});
var Ou = "__hatchAuditSettle";
function v2(e = me) {
  if (typeof window > "u") return;
  let t = window;
  if (typeof t[Ou] === "function") return;
  t[Ou] = () => e.isFetching() + e.isMutating();
}
v2();
vu();
ku();
var N2 = "hatch:space:query-invalidated",
  $2 = "hatch:space-action-auth-refresh-required",
  M2 = "hatch:space-action-auth-refresh-result",
  V2 = "hatch:space-unavailable",
  so = "space_unavailable",
  j2 = ["notary_missing", "notary_expired", "notary_invalid", "credential_stale"],
  k2 = 1e4,
  fo = 1000,
  uo = 30000,
  A2 = 30000;
function H2(e) {
  return typeof e === "object" && e != null && e.type === N2;
}
function Z2(e) {
  return j2.includes(e);
}
function W2(e) {
  if (typeof e !== "object" || e == null) return !1;
  let t = e.error;
  if (typeof t !== "object" || t == null) return !1;
  return Z2(t.code);
}
function Iu(e) {
  if (typeof e !== "object" || e == null) return !1;
  let t = e.error;
  if (typeof t !== "object" || t == null) return !1;
  return t.code === so;
}
function zu(e, t) {
  if (typeof window > "u" || window.parent === window) return !1;
  return window.parent.postMessage({
    type: $2,
    reason: e,
    requestId: t
  }, "*"), !0;
}
function w2(e) {
  if (typeof window > "u" || window.parent === window) return !1;
  return window.parent.postMessage({
    type: V2,
    reason: so,
    actionCallId: e
  }, "*"), !0;
}
function _2(e, t) {
  return typeof e === "object" && e != null && e.type === M2 && e.requestId === t;
}
function O2() {
  return `refresh-${ho()}`;
}
function I2(e) {
  let t = O2(),
    a = typeof window > "u" ? null : window;
  if (a == null || a.parent === a || typeof a.addEventListener !== "function" || typeof a.removeEventListener !== "function") return zu(e, t), Promise.reject(Error("space action auth refresh is unavailable"));
  return new Promise((l, n) => {
    let c = a.setTimeout(() => {
        r(), n(Error("space action auth refresh timed out"));
      }, k2),
      r = () => {
        a.clearTimeout(c), a.removeEventListener("message", i);
      },
      i = s => {
        if (s.source !== a.parent) return;
        if (!_2(s.data, t)) return;
        if (r(), s.data.ok === !0) {
          l(s.data);
          return;
        }
        let o = typeof s.data.error === "string" && s.data.error.length > 0 ? s.data.error : "space action auth refresh failed";
        n(Error(o));
      };
    if (a.addEventListener("message", i), !zu(e, t)) r(), n(Error("space action auth refresh is unavailable"));
  });
}
function z2(e, t) {
  if (typeof t !== "string" || t.length === 0) return null;
  let a = globalThis.location?.href ?? "https://hatch.invalid/",
    l = null;
  try {
    l = new URL(t, a).searchParams.get("viewer_assertion");
  } catch {
    return null;
  }
  if (l == null || l.length === 0) return null;
  try {
    let n = new URL(e, a);
    return n.searchParams.set("viewer_assertion", l), n.toString();
  } catch {
    return null;
  }
}
function ep(e) {
  let t = e.payload?.queryKeys;
  if (!Array.isArray(t)) return null;
  return t.filter(a => Array.isArray(a));
}
var Pa = new Map(),
  ac = new Map(),
  fi = !1,
  Kl = [];
function Tl() {
  return Date.now();
}
function bi(e) {
  let t = e - A2;
  while (!0) {
    let a = Kl[0];
    if (a == null || a.tsMs >= t) break;
    Kl.shift();
  }
}
function tp(e, t) {
  if (Object.is(e, t)) return !0;
  try {
    return JSON.stringify(e) === JSON.stringify(t);
  } catch {
    return !1;
  }
}
function eo(e, t) {
  if (t.length > e.length) return !1;
  return t.every((a, l) => tp(a, e[l]));
}
function ap(e, t) {
  return eo(e, t) || eo(t, e);
}
function lp(e) {
  let [t] = e;
  if (t == null) return "all";
  if (Array.isArray(t)) return t;
  if (typeof t === "object" && t != null && "queryKey" in t && Array.isArray(t.queryKey)) return t.queryKey;
  return "all";
}
function oo(e) {
  let t = Tl();
  bi(t), Kl.push({
    target: e,
    tsMs: t
  });
}
function to(e, t) {
  let a = Tl();
  return bi(a), Kl.some(l => l.tsMs >= t && (l.target === "all" || ap(e, l.target)));
}
function ao(e) {
  let t = Tl();
  return bi(t), Kl.some(a => a.tsMs >= e);
}
function np(e) {
  let t = Tl();
  if (Pa.set(e, t), typeof window > "u") return;
  window.setTimeout(() => {
    if (Pa.get(e) === t) Pa.delete(e);
  }, uo);
}
function cp(e) {
  let t = Tl();
  for (let [a, l] of ac) if (t - l > uo * 2) ac.delete(a);
  ac.set(e, t);
}
function lo(e) {
  if (fi) return;
  fi = !0, me.cancelQueries(), w2(e);
}
function tc() {
  if (!fi) return;
  throw new ot("Space is no longer available", 404);
}
function rp(e) {
  let t = e.payload?.originActionCallId;
  return typeof t === "string" && t.length > 0 ? t : null;
}
function ip(e, t, a) {
  let l = a == null ? void 0 : Pa.get(a);
  if (l == null) {
    no(e, t);
    return;
  }
  if (to(t, l)) return;
  window.setTimeout(() => {
    if (to(t, l)) return;
    no(e, t);
  }, fo);
}
function sp(e, t) {
  let a = t == null ? void 0 : Pa.get(t);
  if (a == null) {
    ui(e);
    return;
  }
  if (ao(a)) return;
  window.setTimeout(() => {
    if (ao(a)) return;
    ui(e);
  }, fo);
}
var Ul = me.invalidateQueries.bind(me);
me.invalidateQueries = (...e) => {
  let t = lp(e);
  if (t != null) oo(t);
  return Ul(...e);
};
function no(e, t) {
  if (e === me) return Ul({
    queryKey: t
  });
  return e.invalidateQueries({
    queryKey: t
  });
}
function ui(e) {
  if (e === me) return Ul();
  return e.invalidateQueries();
}
var co = !1;
function fp(e = me) {
  if (co || typeof window > "u") return;
  co = !0, window.addEventListener("message", t => {
    if (window.parent !== window) {
      if (t.source !== window.parent) return;
    } else if (t.origin !== window.location.origin) return;
    if (!H2(t.data)) return;
    let a = rp(t.data);
    if (a != null) cp(a);
    let l = ep(t.data);
    if (l == null) return;
    if (l.length === 0) {
      sp(e, a);
      return;
    }
    for (let n of l) ip(e, n, a);
  });
}
fp();
var up = "./actions";
function op(e) {
  let t = globalThis.location?.href;
  if (typeof t !== "string" || t.length === 0) return e;
  let a = new URL(t);
  return a.hash = "", a.search = "", new URL(e, a).toString();
}
function bo(e = {}) {
  let t = e.endpoint ?? op(up),
    a = e.fetch ?? globalThis.fetch,
    l = (c, r, i, s) => a(i, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-request-id": s
      },
      body: JSON.stringify({
        action: c,
        args: r ?? {},
        actionCallId: s
      })
    }),
    n = async (c, r) => {
      let i = await c.json();
      if (i && typeof i === "object" && "error" in i && i.error) throw Error(`action ${r} error: ${String(i.error)}`);
      return i.data;
    };
  return new Proxy({}, {
    get(c, r) {
      if (typeof r !== "string") return;
      if (r === "then" || r === "catch" || r === "finally") return;
      let i = async s => {
        tc();
        let o = ho();
        np(o);
        let p = await l(r, s, t, o);
        if (!p.ok) {
          let y = await io(p);
          if (p.status === 404 && Iu(y)) lo(o), tc();
          if (W2(y)) {
            let b = await I2(y.error.code);
            if (!("retrySafe" in y) || y.retrySafe !== !0) throw new ot("Your session has been refreshed. Reload the app to check whether your changes were saved before trying again.", 409);
            let q = z2(t, b.iframeSrc);
            if (q == null) throw Error(`action ${r} auth refresh did not return a fresh viewer_assertion`);
            tc();
            let Y = await l(r, s, q, o);
            if (!Y.ok) {
              let g = await io(Y);
              if (Y.status === 404 && Iu(g)) lo(o), tc();
              throw ro(r, "failed after auth refresh", Y, g);
            }
            return n(Y, r);
          }
          throw ro(r, "failed", p, y);
        }
        return n(p, r);
      };
      return s => i(s).catch(o => {
        if (!di || o instanceof ot) throw o;
        throw new ot(oi, 0, void 0, !1, void 0, [], String(o));
      });
    }
  });
}
function ro(e, t, a, l) {
  let n = Au(l),
    c = yp(e, t, a.status, l);
  return new ot(!di ? hp(l, c) : n.length > 0 ? Hu(n) : qp(a.status, l), a.status, ii(a), dp(l), hi(l), n, c);
}
function dp(e) {
  return e !== null && typeof e === "object" && "retrySafe" in e && e.retrySafe === !0;
}
var bp = "Something went wrong. Please try again.",
  pp = "The app is busy right now. Please try again in a moment.",
  oi = "The app could not confirm the result. Reload to check your changes before trying again.",
  pi = new Set(["view_only", "peer_artifact_view_only", "storage_quota_exceeded"]);
function hp(e, t) {
  let a = po(e),
    l = hi(e);
  return l !== void 0 && pi.has(l) && a !== void 0 && a.length > 0 ? a : t;
}
function qp(e, t) {
  let a = po(t),
    l = hi(t);
  if (l !== void 0 && pi.has(l) && a !== void 0 && a.length > 0) return a;
  if (l === "shared_artifact_vm_capability_unavailable") return "This isn't available while the app is shared.";
  if (l === "action_outcome_unknown") return oi;
  if (a !== void 0 && /^response validation failed\b/.test(a)) return oi;
  if (e < 502 && a !== void 0 && mp(a)) return a;
  return e === 429 || e >= 502 ? pp : bp;
}
function yp(e, t, a, l) {
  let n = typeof l === "string" ? l : JSON.stringify(l ?? null);
  return `action ${e} ${t}: ${a} ${n}`;
}
function po(e) {
  let t = e !== null && typeof e === "object" && "error" in e ? e.error : void 0,
    a = typeof t === "string" ? t : t?.message;
  return typeof a === "string" ? a.replace(/^Error: /, "").trim() : void 0;
}
var gp = /^[A-Za-z]*(?:Error|Exception)\b|^invalid args\b|^Failed query\b|^\s*[{[]|\bat \S+:\d+:\d+/;
function mp(e) {
  return e.length > 0 && e.length <= 500 && !e.includes(`
`) && !gp.test(e);
}
function hi(e) {
  if (e === null || typeof e !== "object") return;
  if ("code" in e && typeof e.code === "string") return e.code;
  let t = "error" in e ? e.error : void 0,
    a = t !== null && typeof t === "object" && "code" in t ? t.code : void 0;
  return typeof a === "string" && pi.has(a) ? a : void 0;
}
async function io(e) {
  let t = await e.text();
  if (t.length === 0) return "";
  try {
    return JSON.parse(t);
  } catch {
    return t;
  }
}
function ho() {
  if (typeof globalThis.crypto?.randomUUID === "function") return globalThis.crypto.randomUUID();
  return `space-action-${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
}
var am = Wu({
  isKnownCall: e => Pa.has(e) || ac.has(e),
  refresh: () => {
    ui(me);
  }
});
function Xb() {
  if (typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ > "u" || typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE !== "function") return;
  try {
    __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(Xb);
  } catch (e) {
    console.error(e);
  }
}
function yi(e, t) {
  var a = e.length;
  e.push(t);
  e: for (; 0 < a;) {
    var l = a - 1 >>> 1,
      n = e[l];
    if (0 < lc(n, t)) e[l] = t, e[a] = n, a = l;else break e;
  }
}
function nt(e) {
  return e.length === 0 ? null : e[0];
}
function ic(e) {
  if (e.length === 0) return null;
  var t = e[0],
    a = e.pop();
  if (a !== t) {
    e[0] = a;
    e: for (var l = 0, n = e.length, c = n >>> 1; l < c;) {
      var r = 2 * (l + 1) - 1,
        i = e[r],
        s = r + 1,
        o = e[s];
      if (0 > lc(i, a)) s < n && 0 > lc(o, i) ? (e[l] = o, e[s] = a, l = s) : (e[l] = i, e[r] = a, l = r);else if (s < n && 0 > lc(o, a)) e[l] = o, e[s] = a, l = s;else break e;
    }
  }
  return t;
}
function lc(e, t) {
  var a = e.sortIndex - t.sortIndex;
  return a !== 0 ? a : e.id - t.id;
}
var _e = void 0;
if (typeof performance === "object" && typeof performance.now === "function") gi = performance, _e = function () {
  return gi.now();
};else nc = Date, mi = nc.now(), _e = function () {
  return nc.now() - mi;
};
var gi,
  nc,
  mi,
  dt = [],
  Kt = [],
  Qp = 1,
  ve = null,
  ye = 3,
  Qi = !1,
  Gl = !1,
  Pl = !1,
  xi = !1,
  yo = typeof setTimeout === "function" ? setTimeout : null,
  go = typeof clearTimeout === "function" ? clearTimeout : null,
  qo = typeof setImmediate < "u" ? setImmediate : null;
function cc(e) {
  for (var t = nt(Kt); t !== null;) {
    if (t.callback === null) ic(Kt);else if (t.startTime <= e) ic(Kt), t.sortIndex = t.expirationTime, yi(dt, t);else break;
    t = nt(Kt);
  }
}
function Yi(e) {
  if (Pl = !1, cc(e), !Gl) if (nt(dt) !== null) Gl = !0, Na || (Na = !0, va());else {
    var t = nt(Kt);
    t !== null && Di(Yi, t.startTime - e);
  }
}
var Na = !1,
  vl = -1,
  mo = 5,
  Qo = -1;
function Eo() {
  return xi ? !0 : ia.unstable_now() - Qo < mo ? !1 : !0;
}
function qi() {
  if (xi = !1, Na) {
    var e = ia.unstable_now();
    Qo = e;
    var t = !0;
    try {
      e: {
        Gl = !1, Pl && (Pl = !1, go(vl), vl = -1), Qi = !0;
        var a = ye;
        try {
          t: {
            cc(e);
            for (ve = nt(dt); ve !== null && !(ve.expirationTime > e && Eo());) {
              var l = ve.callback;
              if (typeof l === "function") {
                ve.callback = null, ye = ve.priorityLevel;
                var n = l(ve.expirationTime <= e);
                if (e = ia.unstable_now(), typeof n === "function") {
                  ve.callback = n, cc(e), t = !0;
                  break t;
                }
                ve === nt(dt) && ic(dt), cc(e);
              } else ic(dt);
              ve = nt(dt);
            }
            if (ve !== null) t = !0;else {
              var c = nt(Kt);
              c !== null && Di(Yi, c.startTime - e), t = !1;
            }
          }
          break e;
        } finally {
          ve = null, ye = a, Qi = !1;
        }
        t = void 0;
      }
    } finally {
      t ? va() : Na = !1;
    }
  }
}
var va;
if (typeof qo === "function") va = function () {
  qo(qi);
};else if (typeof MessageChannel < "u") rc = new MessageChannel(), Ei = rc.port2, rc.port1.onmessage = qi, va = function () {
  Ei.postMessage(null);
};else va = function () {
  yo(qi, 0);
};
var rc, Ei;
function Di(e, t) {
  vl = yo(function () {
    e(ia.unstable_now());
  }, t);
}
var sc = 5,
  fc = 1,
  uc = 4,
  sa = 3,
  xo = null,
  oc = 2,
  dc = function (e) {
    e.callback = null;
  },
  Yo = function (e) {
    0 > e || 125 < e ? console.error("forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported") : mo = 0 < e ? Math.floor(1000 / e) : 5;
  },
  bc = function () {
    return ye;
  },
  Do = function (e) {
    switch (ye) {
      case 1:
      case 2:
      case 3:
        var t = 3;
        break;
      default:
        t = ye;
    }
    var a = ye;
    ye = t;
    try {
      return e();
    } finally {
      ye = a;
    }
  },
  pc = function () {
    xi = !0;
  },
  Jo = function (e, t) {
    switch (e) {
      case 1:
      case 2:
      case 3:
      case 4:
      case 5:
        break;
      default:
        e = 3;
    }
    var a = ye;
    ye = e;
    try {
      return t();
    } finally {
      ye = a;
    }
  },
  fa = function (e, t, a) {
    var l = ia.unstable_now();
    switch (typeof a === "object" && a !== null ? (a = a.delay, a = typeof a === "number" && 0 < a ? l + a : l) : a = l, e) {
      case 1:
        var n = -1;
        break;
      case 2:
        n = 250;
        break;
      case 5:
        n = 1073741823;
        break;
      case 4:
        n = 1e4;
        break;
      default:
        n = 5000;
    }
    return n = a + n, e = {
      id: Qp++,
      callback: t,
      priorityLevel: e,
      startTime: a,
      expirationTime: n,
      sortIndex: -1
    }, a > l ? (e.sortIndex = a, yi(Kt, e), nt(dt) === null && e === nt(Kt) && (Pl ? (go(vl), vl = -1) : Pl = !0, Di(Yi, a - l))) : (e.sortIndex = n, yi(dt, e), Gl || Qi || (Gl = !0, Na || (Na = !0, va()))), e;
  },
  hc = Eo,
  Lo = function (e) {
    var t = ye;
    return function () {
      var a = ye;
      ye = t;
      try {
        return e.apply(this, arguments);
      } finally {
        ye = a;
      }
    };
  };
function Ro() {
  if (typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ > "u" || typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE !== "function") return;
  try {
    __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(Ro);
  } catch (e) {
    console.error(e);
  }
}
function Ep(e) {
  var t = "https://react.dev/errors/" + e;
  if (1 < arguments.length) {
    t += "?args[]=" + encodeURIComponent(arguments[1]);
    for (var a = 2; a < arguments.length; a++) t += "&args[]=" + encodeURIComponent(arguments[a]);
  }
  return "Minified React error #" + e + "; visit " + t + " for the full message or use the non-minified dev environment for full errors and additional helpful warnings.";
}
function Ut() {}
var xp = {
  d: {
    f: Ut,
    r: function () {
      throw Error(Ep(522));
    },
    D: Ut,
    C: Ut,
    L: Ut,
    m: Ut,
    X: Ut,
    S: Ut,
    M: Ut
  },
  p: 0,
  findDOMNode: null
};
var Ji = xp;
Ro();
function Q(e) {
  var t = "https://react.dev/errors/" + e;
  if (1 < arguments.length) {
    t += "?args[]=" + encodeURIComponent(arguments[1]);
    for (var a = 2; a < arguments.length; a++) t += "&args[]=" + encodeURIComponent(arguments[a]);
  }
  return "Minified React error #" + e + "; visit " + t + " for the full message or use the non-minified dev environment for full errors and additional helpful warnings.";
}
function Dp(e) {
  return !(!e || e.nodeType !== 1 && e.nodeType !== 9 && e.nodeType !== 11);
}
function Bn(e) {
  var t = e,
    a = e;
  if (e.alternate) for (; t.return;) t = t.return;else {
    e = t;
    do t = e, (t.flags & 4098) !== 0 && (a = t.return), e = t.return; while (e);
  }
  return t.tag === 3 ? a : null;
}
function O1(e) {
  if (e.tag === 13) {
    var t = e.memoizedState;
    if (t === null && (e = e.alternate, e !== null && (t = e.memoizedState)), t !== null) return t.dehydrated;
  }
  return null;
}
function I1(e) {
  if (e.tag === 31) {
    var t = e.memoizedState;
    if (t === null && (e = e.alternate, e !== null && (t = e.memoizedState)), t !== null) return t.dehydrated;
  }
  return null;
}
function Bo(e) {
  if (Bn(e) !== e) throw Error(Q(188));
}
function Jp(e) {
  var t = e.alternate;
  if (!t) {
    if (t = Bn(e), t === null) throw Error(Q(188));
    return t !== e ? null : e;
  }
  for (var a = e, l = t;;) {
    var n = a.return;
    if (n === null) break;
    var c = n.alternate;
    if (c === null) {
      if (l = n.return, l !== null) {
        a = l;
        continue;
      }
      break;
    }
    if (n.child === c.child) {
      for (c = n.child; c;) {
        if (c === a) return Bo(n), e;
        if (c === l) return Bo(n), t;
        c = c.sibling;
      }
      throw Error(Q(188));
    }
    if (a.return !== l.return) a = n, l = c;else {
      for (var r = !1, i = n.child; i;) {
        if (i === a) {
          r = !0, a = n, l = c;
          break;
        }
        if (i === l) {
          r = !0, l = n, a = c;
          break;
        }
        i = i.sibling;
      }
      if (!r) {
        for (i = c.child; i;) {
          if (i === a) {
            r = !0, a = c, l = n;
            break;
          }
          if (i === l) {
            r = !0, l = c, a = n;
            break;
          }
          i = i.sibling;
        }
        if (!r) throw Error(Q(189));
      }
    }
    if (a.alternate !== l) throw Error(Q(190));
  }
  if (a.tag !== 3) throw Error(Q(188));
  return a.stateNode.current === a ? e : t;
}
function z1(e) {
  var t = e.tag;
  if (t === 5 || t === 26 || t === 27 || t === 6) return e;
  for (e = e.child; e !== null;) {
    if (t = z1(e), t !== null) return t;
    e = e.sibling;
  }
  return null;
}
var O = Object.assign,
  Lp = Symbol.for("react.element"),
  qc = Symbol.for("react.transitional.element"),
  Al = Symbol.for("react.portal"),
  Aa = Symbol.for("react.fragment"),
  ed = Symbol.for("react.strict_mode"),
  ns = Symbol.for("react.profiler"),
  td = Symbol.for("react.consumer"),
  Qt = Symbol.for("react.context"),
  tf = Symbol.for("react.forward_ref"),
  cs = Symbol.for("react.suspense"),
  rs = Symbol.for("react.suspense_list"),
  af = Symbol.for("react.memo"),
  Tt = Symbol.for("react.lazy"),
  is = Symbol.for("react.activity"),
  Rp = Symbol.for("react.memo_cache_sentinel"),
  Co = Symbol.iterator;
function Nl(e) {
  if (e === null || typeof e !== "object") return null;
  return e = Co && e[Co] || e["@@iterator"], typeof e === "function" ? e : null;
}
var Bp = Symbol.for("react.client.reference");
function ss(e) {
  if (e == null) return null;
  if (typeof e === "function") return e.$$typeof === Bp ? null : e.displayName || e.name || null;
  if (typeof e === "string") return e;
  switch (e) {
    case Aa:
      return "Fragment";
    case ns:
      return "Profiler";
    case ed:
      return "StrictMode";
    case cs:
      return "Suspense";
    case rs:
      return "SuspenseList";
    case is:
      return "Activity";
  }
  if (typeof e === "object") switch (e.$$typeof) {
    case Al:
      return "Portal";
    case Qt:
      return e.displayName || "Context";
    case td:
      return (e._context.displayName || "Context") + ".Consumer";
    case tf:
      var t = e.render;
      return e = e.displayName, e || (e = t.displayName || t.name || "", e = e !== "" ? "ForwardRef(" + e + ")" : "ForwardRef"), e;
    case af:
      return t = e.displayName || null, t !== null ? t : ss(e.type) || "Memo";
    case Tt:
      t = e._payload, e = e._init;
      try {
        return ss(e(t));
      } catch (a) {}
  }
  return null;
}
var Hl = Array.isArray,
  F = _n,
  N = Ji,
  qa = {
    pending: !1,
    data: null,
    method: null,
    action: null
  },
  fs = [],
  Ha = -1;
function ft(e) {
  return {
    current: e
  };
}
function ue(e) {
  0 > Ha || (e.current = fs[Ha], fs[Ha] = null, Ha--);
}
function Z(e, t) {
  Ha++, fs[Ha] = e.current, e.current = t;
}
var st = ft(null),
  pn = ft(null),
  Ht = ft(null),
  Hc = ft(null);
function Zc(e, t) {
  switch (Z(Ht, t), Z(pn, e), Z(st, null), t.nodeType) {
    case 9:
    case 11:
      e = (e = t.documentElement) ? (e = e.namespaceURI) ? U1(e) : 0 : 0;
      break;
    default:
      if (e = t.tagName, t = t.namespaceURI) t = U1(t), e = Qb(t, e);else switch (e) {
        case "svg":
          e = 1;
          break;
        case "math":
          e = 2;
          break;
        default:
          e = 0;
      }
  }
  ue(st), Z(st, e);
}
function ul() {
  ue(st), ue(pn), ue(Ht);
}
function us(e) {
  e.memoizedState !== null && Z(Hc, e);
  var t = st.current,
    a = Qb(t, e.type);
  t !== a && (Z(pn, e), Z(st, a));
}
function Wc(e) {
  pn.current === e && (ue(st), ue(pn)), Hc.current === e && (ue(Hc), Jn._currentValue = qa);
}
var Li, Fo;
function oa(e) {
  if (Li === void 0) try {
    throw Error();
  } catch (a) {
    var t = a.stack.trim().match(/\n( *(at )?)/);
    Li = t && t[1] || "", Fo = -1 < a.stack.indexOf(`
    at`) ? " (<anonymous>)" : -1 < a.stack.indexOf("@") ? "@unknown:0:0" : "";
  }
  return `
` + Li + e + Fo;
}
var Ri = !1;
function Bi(e, t) {
  if (!e || Ri) return "";
  Ri = !0;
  var a = Error.prepareStackTrace;
  Error.prepareStackTrace = void 0;
  try {
    var l = {
      DetermineComponentFrameRoot: function () {
        try {
          if (t) {
            var y = function () {
              throw Error();
            };
            if (Object.defineProperty(y.prototype, "props", {
              set: function () {
                throw Error();
              }
            }), typeof Reflect === "object" && Reflect.construct) {
              try {
                Reflect.construct(y, []);
              } catch (q) {
                var b = q;
              }
              Reflect.construct(e, [], y);
            } else {
              try {
                y.call();
              } catch (q) {
                b = q;
              }
              e.call(y.prototype);
            }
          } else {
            try {
              throw Error();
            } catch (q) {
              b = q;
            }
            (y = e()) && typeof y.catch === "function" && y.catch(function () {});
          }
        } catch (q) {
          if (q && b && typeof q.stack === "string") return [q.stack, b.stack];
        }
        return [null, null];
      }
    };
    l.DetermineComponentFrameRoot.displayName = "DetermineComponentFrameRoot";
    var n = Object.getOwnPropertyDescriptor(l.DetermineComponentFrameRoot, "name");
    n && n.configurable && Object.defineProperty(l.DetermineComponentFrameRoot, "name", {
      value: "DetermineComponentFrameRoot"
    });
    var c = l.DetermineComponentFrameRoot(),
      r = c[0],
      i = c[1];
    if (r && i) {
      var s = r.split(`
`),
        o = i.split(`
`);
      for (n = l = 0; l < s.length && !s[l].includes("DetermineComponentFrameRoot");) l++;
      for (; n < o.length && !o[n].includes("DetermineComponentFrameRoot");) n++;
      if (l === s.length || n === o.length) for (l = s.length - 1, n = o.length - 1; 1 <= l && 0 <= n && s[l] !== o[n];) n--;
      for (; 1 <= l && 0 <= n; l--, n--) if (s[l] !== o[n]) {
        if (l !== 1 || n !== 1) do if (l--, n--, 0 > n || s[l] !== o[n]) {
          var p = `
` + s[l].replace(" at new ", " at ");
          return e.displayName && p.includes("<anonymous>") && (p = p.replace("<anonymous>", e.displayName)), p;
        } while (1 <= l && 0 <= n);
        break;
      }
    }
  } finally {
    Ri = !1, Error.prepareStackTrace = a;
  }
  return (a = e ? e.displayName || e.name : "") ? oa(a) : "";
}
function Cp(e, t) {
  switch (e.tag) {
    case 26:
    case 27:
    case 5:
      return oa(e.type);
    case 16:
      return oa("Lazy");
    case 13:
      return e.child !== t && t !== null ? oa("Suspense Fallback") : oa("Suspense");
    case 19:
      return oa("SuspenseList");
    case 0:
    case 15:
      return Bi(e.type, !1);
    case 11:
      return Bi(e.type.render, !1);
    case 1:
      return Bi(e.type, !0);
    case 31:
      return oa("Activity");
    default:
      return "";
  }
}
function Xo(e) {
  try {
    var t = "",
      a = null;
    do t += Cp(e, a), a = e, e = e.return; while (e);
    return t;
  } catch (l) {
    return `
Error generating stack: ` + l.message + `
` + l.stack;
  }
}
var os = Object.prototype.hasOwnProperty,
  lf = fa,
  Ci = dc,
  Fp = hc,
  Xp = pc,
  Se = _e,
  Sp = bc,
  ad = fc,
  ld = oc,
  wc = sa,
  Kp = uc,
  nd = sc,
  Up = void 0,
  Tp = void 0,
  Cn = null,
  Ke = null;
function Mt(e) {
  if (typeof Up === "function" && Tp(e), Ke && typeof Ke.setStrictMode === "function") try {
    Ke.setStrictMode(Cn, e);
  } catch (t) {}
}
var Ue = Math.clz32 ? Math.clz32 : vp,
  {
    log: Gp,
    LN2: Pp
  } = Math;
function vp(e) {
  return e >>>= 0, e === 0 ? 32 : 31 - (Gp(e) / Pp | 0) | 0;
}
var yc = 256,
  gc = 262144,
  mc = 4194304;
function da(e) {
  var t = e & 42;
  if (t !== 0) return t;
  switch (e & -e) {
    case 1:
      return 1;
    case 2:
      return 2;
    case 4:
      return 4;
    case 8:
      return 8;
    case 16:
      return 16;
    case 32:
      return 32;
    case 64:
      return 64;
    case 128:
      return 128;
    case 256:
    case 512:
    case 1024:
    case 2048:
    case 4096:
    case 8192:
    case 16384:
    case 32768:
    case 65536:
    case 131072:
      return e & 261888;
    case 262144:
    case 524288:
    case 1048576:
    case 2097152:
      return e & 3932160;
    case 4194304:
    case 8388608:
    case 16777216:
    case 33554432:
      return e & 62914560;
    case 67108864:
      return 67108864;
    case 134217728:
      return 134217728;
    case 268435456:
      return 268435456;
    case 536870912:
      return 536870912;
    case 1073741824:
      return 0;
    default:
      return e;
  }
}
function Er(e, t, a) {
  var l = e.pendingLanes;
  if (l === 0) return 0;
  var n = 0,
    c = e.suspendedLanes,
    r = e.pingedLanes;
  e = e.warmLanes;
  var i = l & 134217727;
  return i !== 0 ? (l = i & ~c, l !== 0 ? n = da(l) : (r &= i, r !== 0 ? n = da(r) : a || (a = i & ~e, a !== 0 && (n = da(a))))) : (i = l & ~c, i !== 0 ? n = da(i) : r !== 0 ? n = da(r) : a || (a = l & ~e, a !== 0 && (n = da(a)))), n === 0 ? 0 : t !== 0 && t !== n && (t & c) === 0 && (c = n & -n, a = t & -t, c >= a || c === 32 && (a & 4194048) !== 0) ? t : n;
}
function Fn(e, t) {
  return (e.pendingLanes & ~(e.suspendedLanes & ~e.pingedLanes) & t) === 0;
}
function Np(e, t) {
  switch (e) {
    case 1:
    case 2:
    case 4:
    case 8:
    case 64:
      return t + 250;
    case 16:
    case 32:
    case 128:
    case 256:
    case 512:
    case 1024:
    case 2048:
    case 4096:
    case 8192:
    case 16384:
    case 32768:
    case 65536:
    case 131072:
    case 262144:
    case 524288:
    case 1048576:
    case 2097152:
      return t + 5000;
    case 4194304:
    case 8388608:
    case 16777216:
    case 33554432:
      return -1;
    case 67108864:
    case 134217728:
    case 268435456:
    case 536870912:
    case 1073741824:
      return -1;
    default:
      return -1;
  }
}
function cd() {
  var e = mc;
  return mc <<= 1, (mc & 62914560) === 0 && (mc = 4194304), e;
}
function Fi(e) {
  for (var t = [], a = 0; 31 > a; a++) t.push(e);
  return t;
}
function xr(e, t) {
  e.pendingLanes |= t, t !== 268435456 && (e.suspendedLanes = 0, e.pingedLanes = 0, e.warmLanes = 0);
}
function $p(e, t, a, l, n, c) {
  var r = e.pendingLanes;
  e.pendingLanes = a, e.suspendedLanes = 0, e.pingedLanes = 0, e.warmLanes = 0, e.expiredLanes &= a, e.entangledLanes &= a, e.errorRecoveryDisabledLanes &= a, e.shellSuspendCounter = 0;
  var {
    entanglements: i,
    expirationTimes: s,
    hiddenUpdates: o
  } = e;
  for (a = r & ~a; 0 < a;) {
    var p = 31 - Ue(a),
      y = 1 << p;
    i[p] = 0, s[p] = -1;
    var b = o[p];
    if (b !== null) for (o[p] = null, p = 0; p < b.length; p++) {
      var q = b[p];
      q !== null && (q.lane &= -536870913);
    }
    a &= ~y;
  }
  l !== 0 && rd(e, l, 0), c !== 0 && n === 0 && e.tag !== 0 && (e.suspendedLanes |= c & ~(r & ~t));
}
function rd(e, t, a) {
  e.pendingLanes |= t, e.suspendedLanes &= ~t;
  var l = 31 - Ue(t);
  e.entangledLanes |= t, e.entanglements[l] = e.entanglements[l] | 1073741824 | a & 261930;
}
function id(e, t) {
  var a = e.entangledLanes |= t;
  for (e = e.entanglements; a;) {
    var l = 31 - Ue(a),
      n = 1 << l;
    n & t | e[l] & t && (e[l] |= t), a &= ~n;
  }
}
function sd(e, t) {
  var a = t & -t;
  return a = (a & 42) !== 0 ? 1 : fd(a), (a & (e.suspendedLanes | t)) !== 0 ? 0 : a;
}
function fd(e) {
  switch (e) {
    case 2:
      e = 1;
      break;
    case 8:
      e = 4;
      break;
    case 32:
      e = 16;
      break;
    case 256:
    case 512:
    case 1024:
    case 2048:
    case 4096:
    case 8192:
    case 16384:
    case 32768:
    case 65536:
    case 131072:
    case 262144:
    case 524288:
    case 1048576:
    case 2097152:
    case 4194304:
    case 8388608:
    case 16777216:
    case 33554432:
      e = 128;
      break;
    case 268435456:
      e = 134217728;
      break;
    default:
      e = 0;
  }
  return e;
}
function nf(e) {
  return e &= -e, 2 < e ? 8 < e ? (e & 134217727) !== 0 ? 32 : 268435456 : 8 : 2;
}
function ud() {
  var e = N.p;
  if (e !== 0) return e;
  return e = window.event, e === void 0 ? 32 : Cb(e.type);
}
function So(e, t) {
  var a = N.p;
  try {
    return N.p = e, t();
  } finally {
    N.p = a;
  }
}
var la = Math.random().toString(36).slice(2),
  be = "__reactFiber$" + la,
  Le = "__reactProps$" + la,
  Xn = "__reactContainer$" + la,
  ds = "__reactEvents$" + la,
  Mp = "__reactListeners$" + la,
  Vp = "__reactHandles$" + la,
  Ko = "__reactResources$" + la,
  Sn = "__reactMarker$" + la;
function cf(e) {
  delete e[be], delete e[Le], delete e[ds], delete e[Mp], delete e[Vp];
}
function Za(e) {
  var t = e[be];
  if (t) return t;
  for (var a = e.parentNode; a;) {
    if (t = a[Xn] || a[be]) {
      if (a = t.alternate, t.child !== null || a !== null && a.child !== null) for (e = N1(e); e !== null;) {
        if (a = e[be]) return a;
        e = N1(e);
      }
      return t;
    }
    e = a, a = e.parentNode;
  }
  return null;
}
function El(e) {
  if (e = e[be] || e[Xn]) {
    var t = e.tag;
    if (t === 5 || t === 6 || t === 13 || t === 31 || t === 26 || t === 27 || t === 3) return e;
  }
  return null;
}
function Zl(e) {
  var t = e.tag;
  if (t === 5 || t === 26 || t === 27 || t === 6) return e.stateNode;
  throw Error(Q(33));
}
function ll(e) {
  var t = e[Ko];
  return t || (t = e[Ko] = {
    hoistableStyles: new Map(),
    hoistableScripts: new Map()
  }), t;
}
function fe(e) {
  e[Sn] = !0;
}
var od = new Set(),
  dd = {};
function Ba(e, t) {
  ol(e, t), ol(e + "Capture", t);
}
function ol(e, t) {
  dd[e] = t;
  for (e = 0; e < t.length; e++) od.add(t[e]);
}
var jp = RegExp("^[:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD][:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD\\-.0-9\\u00B7\\u0300-\\u036F\\u203F-\\u2040]*$"),
  Uo = {},
  To = {};
function kp(e) {
  if (os.call(To, e)) return !0;
  if (os.call(Uo, e)) return !1;
  if (jp.test(e)) return To[e] = !0;
  return Uo[e] = !0, !1;
}
function Fc(e, t, a) {
  if (kp(t)) if (a === null) e.removeAttribute(t);else {
    switch (typeof a) {
      case "undefined":
      case "function":
      case "symbol":
        e.removeAttribute(t);
        return;
      case "boolean":
        var l = t.toLowerCase().slice(0, 5);
        if (l !== "data-" && l !== "aria-") {
          e.removeAttribute(t);
          return;
        }
    }
    __tunnel.setAttr(e, t, "" + a);
  }
}
function Qc(e, t, a) {
  if (a === null) e.removeAttribute(t);else {
    switch (typeof a) {
      case "undefined":
      case "function":
      case "symbol":
      case "boolean":
        e.removeAttribute(t);
        return;
    }
    __tunnel.setAttr(e, t, "" + a);
  }
}
function bt(e, t, a, l) {
  if (l === null) e.removeAttribute(a);else {
    switch (typeof l) {
      case "undefined":
      case "function":
      case "symbol":
      case "boolean":
        e.removeAttribute(a);
        return;
    }
    __tunnel.setAttrNS(e, t, a, "" + l);
  }
}
function $e(e) {
  switch (typeof e) {
    case "bigint":
    case "boolean":
    case "number":
    case "string":
    case "undefined":
      return e;
    case "object":
      return e;
    default:
      return "";
  }
}
function bd(e) {
  var t = e.type;
  return (e = e.nodeName) && e.toLowerCase() === "input" && (t === "checkbox" || t === "radio");
}
function Ap(e, t, a) {
  var l = Object.getOwnPropertyDescriptor(e.constructor.prototype, t);
  if (!e.hasOwnProperty(t) && typeof l < "u" && typeof l.get === "function" && typeof l.set === "function") {
    var {
      get: n,
      set: c
    } = l;
    return Object.defineProperty(e, t, {
      configurable: !0,
      get: function () {
        return n.call(this);
      },
      set: function (r) {
        a = "" + r, c.call(this, r);
      }
    }), Object.defineProperty(e, t, {
      enumerable: l.enumerable
    }), {
      getValue: function () {
        return a;
      },
      setValue: function (r) {
        a = "" + r;
      },
      stopTracking: function () {
        e._valueTracker = null, delete e[t];
      }
    };
  }
}
function bs(e) {
  if (!e._valueTracker) {
    var t = bd(e) ? "checked" : "value";
    e._valueTracker = Ap(e, t, "" + e[t]);
  }
}
function pd(e) {
  if (!e) return !1;
  var t = e._valueTracker;
  if (!t) return !0;
  var a = t.getValue(),
    l = "";
  return e && (l = bd(e) ? e.checked ? "true" : "false" : e.value), e = l, e !== a ? (t.setValue(e), !0) : !1;
}
function _c(e) {
  if (e = e || (typeof document < "u" ? document : void 0), typeof e > "u") return null;
  try {
    return e.activeElement || e.body;
  } catch (t) {
    return e.body;
  }
}
var Hp = /[\n"\\]/g;
function je(e) {
  return e.replace(Hp, function (t) {
    return "\\" + t.charCodeAt(0).toString(16) + " ";
  });
}
function ps(e, t, a, l, n, c, r, i) {
  if (e.name = "", r != null && typeof r !== "function" && typeof r !== "symbol" && typeof r !== "boolean" ? e.type = r : e.removeAttribute("type"), t != null) {
    if (r === "number") {
      if (t === 0 && e.value === "" || e.value != t) e.value = "" + $e(t);
    } else e.value !== "" + $e(t) && (e.value = "" + $e(t));
  } else r !== "submit" && r !== "reset" || e.removeAttribute("value");
  t != null ? hs(e, r, $e(t)) : a != null ? hs(e, r, $e(a)) : l != null && e.removeAttribute("value"), n == null && c != null && (e.defaultChecked = !!c), n != null && (e.checked = n && typeof n !== "function" && typeof n !== "symbol"), i != null && typeof i !== "function" && typeof i !== "symbol" && typeof i !== "boolean" ? e.name = "" + $e(i) : e.removeAttribute("name");
}
function hd(e, t, a, l, n, c, r, i) {
  if (c != null && typeof c !== "function" && typeof c !== "symbol" && typeof c !== "boolean" && (e.type = c), t != null || a != null) {
    if (!(c !== "submit" && c !== "reset" || t !== void 0 && t !== null)) {
      bs(e);
      return;
    }
    a = a != null ? "" + $e(a) : "", t = t != null ? "" + $e(t) : a, i || t === e.value || (e.value = t), e.defaultValue = t;
  }
  l = l != null ? l : n, l = typeof l !== "function" && typeof l !== "symbol" && !!l, e.checked = i ? e.checked : !!l, e.defaultChecked = !!l, r != null && typeof r !== "function" && typeof r !== "symbol" && typeof r !== "boolean" && (e.name = r), bs(e);
}
function hs(e, t, a) {
  t === "number" && _c(e.ownerDocument) === e || e.defaultValue === "" + a || (e.defaultValue = "" + a);
}
function nl(e, t, a, l) {
  if (e = e.options, t) {
    t = {};
    for (var n = 0; n < a.length; n++) t["$" + a[n]] = !0;
    for (a = 0; a < e.length; a++) n = t.hasOwnProperty("$" + e[a].value), e[a].selected !== n && (e[a].selected = n), n && l && (e[a].defaultSelected = !0);
  } else {
    a = "" + $e(a), t = null;
    for (n = 0; n < e.length; n++) {
      if (e[n].value === a) {
        e[n].selected = !0, l && (e[n].defaultSelected = !0);
        return;
      }
      t !== null || e[n].disabled || (t = e[n]);
    }
    t !== null && (t.selected = !0);
  }
}
function qd(e, t, a) {
  if (t != null && (t = "" + $e(t), t !== e.value && (e.value = t), a == null)) {
    e.defaultValue !== t && (e.defaultValue = t);
    return;
  }
  e.defaultValue = a != null ? "" + $e(a) : "";
}
function yd(e, t, a, l) {
  if (t == null) {
    if (l != null) {
      if (a != null) throw Error(Q(92));
      if (Hl(l)) {
        if (1 < l.length) throw Error(Q(93));
        l = l[0];
      }
      a = l;
    }
    a == null && (a = ""), t = a;
  }
  a = $e(t), e.defaultValue = a, l = e.textContent, l === a && l !== "" && l !== null && (e.value = l), bs(e);
}
function dl(e, t) {
  if (t) {
    var a = e.firstChild;
    if (a && a === e.lastChild && a.nodeType === 3) {
      a.nodeValue = t;
      return;
    }
  }
  e.textContent = t;
}
var Zp = new Set("animationIterationCount aspectRatio borderImageOutset borderImageSlice borderImageWidth boxFlex boxFlexGroup boxOrdinalGroup columnCount columns flex flexGrow flexPositive flexShrink flexNegative flexOrder gridArea gridRow gridRowEnd gridRowSpan gridRowStart gridColumn gridColumnEnd gridColumnSpan gridColumnStart fontWeight lineClamp lineHeight opacity order orphans scale tabSize widows zIndex zoom fillOpacity floodOpacity stopOpacity strokeDasharray strokeDashoffset strokeMiterlimit strokeOpacity strokeWidth MozAnimationIterationCount MozBoxFlex MozBoxFlexGroup MozLineClamp msAnimationIterationCount msFlex msZoom msFlexGrow msFlexNegative msFlexOrder msFlexPositive msFlexShrink msGridColumn msGridColumnSpan msGridRow msGridRowSpan WebkitAnimationIterationCount WebkitBoxFlex WebKitBoxFlexGroup WebkitBoxOrdinalGroup WebkitColumnCount WebkitColumns WebkitFlex WebkitFlexGrow WebkitFlexPositive WebkitFlexShrink WebkitLineClamp".split(" "));
function Go(e, t, a) {
  var l = t.indexOf("--") === 0;
  a == null || typeof a === "boolean" || a === "" ? l ? e.setProperty(t, "") : t === "float" ? e.cssFloat = "" : e[t] = "" : l ? e.setProperty(t, a) : typeof a !== "number" || a === 0 || Zp.has(t) ? t === "float" ? e.cssFloat = a : e[t] = ("" + a).trim() : e[t] = a + "px";
}
function gd(e, t, a) {
  if (t != null && typeof t !== "object") throw Error(Q(62));
  if (e = __tunnel.getStyle(e), a != null) {
    for (var l in a) !a.hasOwnProperty(l) || t != null && t.hasOwnProperty(l) || (l.indexOf("--") === 0 ? e.setProperty(l, "") : l === "float" ? e.cssFloat = "" : e[l] = "");
    for (var n in t) l = t[n], t.hasOwnProperty(n) && a[n] !== l && Go(e, n, l);
  } else for (var c in t) t.hasOwnProperty(c) && Go(e, c, t[c]);
}
function rf(e) {
  if (e.indexOf("-") === -1) return !1;
  switch (e) {
    case "annotation-xml":
    case "color-profile":
    case "font-face":
    case "font-face-src":
    case "font-face-uri":
    case "font-face-format":
    case "font-face-name":
    case "missing-glyph":
      return !1;
    default:
      return !0;
  }
}
var Wp = new Map([["acceptCharset", "accept-charset"], ["htmlFor", "for"], ["httpEquiv", "http-equiv"], ["crossOrigin", "crossorigin"], ["accentHeight", "accent-height"], ["alignmentBaseline", "alignment-baseline"], ["arabicForm", "arabic-form"], ["baselineShift", "baseline-shift"], ["capHeight", "cap-height"], ["clipPath", "clip-path"], ["clipRule", "clip-rule"], ["colorInterpolation", "color-interpolation"], ["colorInterpolationFilters", "color-interpolation-filters"], ["colorProfile", "color-profile"], ["colorRendering", "color-rendering"], ["dominantBaseline", "dominant-baseline"], ["enableBackground", "enable-background"], ["fillOpacity", "fill-opacity"], ["fillRule", "fill-rule"], ["floodColor", "flood-color"], ["floodOpacity", "flood-opacity"], ["fontFamily", "font-family"], ["fontSize", "font-size"], ["fontSizeAdjust", "font-size-adjust"], ["fontStretch", "font-stretch"], ["fontStyle", "font-style"], ["fontVariant", "font-variant"], ["fontWeight", "font-weight"], ["glyphName", "glyph-name"], ["glyphOrientationHorizontal", "glyph-orientation-horizontal"], ["glyphOrientationVertical", "glyph-orientation-vertical"], ["horizAdvX", "horiz-adv-x"], ["horizOriginX", "horiz-origin-x"], ["imageRendering", "image-rendering"], ["letterSpacing", "letter-spacing"], ["lightingColor", "lighting-color"], ["markerEnd", "marker-end"], ["markerMid", "marker-mid"], ["markerStart", "marker-start"], ["overlinePosition", "overline-position"], ["overlineThickness", "overline-thickness"], ["paintOrder", "paint-order"], ["panose-1", "panose-1"], ["pointerEvents", "pointer-events"], ["renderingIntent", "rendering-intent"], ["shapeRendering", "shape-rendering"], ["stopColor", "stop-color"], ["stopOpacity", "stop-opacity"], ["strikethroughPosition", "strikethrough-position"], ["strikethroughThickness", "strikethrough-thickness"], ["strokeDasharray", "stroke-dasharray"], ["strokeDashoffset", "stroke-dashoffset"], ["strokeLinecap", "stroke-linecap"], ["strokeLinejoin", "stroke-linejoin"], ["strokeMiterlimit", "stroke-miterlimit"], ["strokeOpacity", "stroke-opacity"], ["strokeWidth", "stroke-width"], ["textAnchor", "text-anchor"], ["textDecoration", "text-decoration"], ["textRendering", "text-rendering"], ["transformOrigin", "transform-origin"], ["underlinePosition", "underline-position"], ["underlineThickness", "underline-thickness"], ["unicodeBidi", "unicode-bidi"], ["unicodeRange", "unicode-range"], ["unitsPerEm", "units-per-em"], ["vAlphabetic", "v-alphabetic"], ["vHanging", "v-hanging"], ["vIdeographic", "v-ideographic"], ["vMathematical", "v-mathematical"], ["vectorEffect", "vector-effect"], ["vertAdvY", "vert-adv-y"], ["vertOriginX", "vert-origin-x"], ["vertOriginY", "vert-origin-y"], ["wordSpacing", "word-spacing"], ["writingMode", "writing-mode"], ["xmlnsXlink", "xmlns:xlink"], ["xHeight", "x-height"]]),
  wp = /^[\u0000-\u001F ]*j[\r\n\t]*a[\r\n\t]*v[\r\n\t]*a[\r\n\t]*s[\r\n\t]*c[\r\n\t]*r[\r\n\t]*i[\r\n\t]*p[\r\n\t]*t[\r\n\t]*:/i;
function Xc(e) {
  return wp.test("" + e) ? "javascript:throw new Error('React has blocked a javascript: URL as a security precaution.')" : e;
}
function Et() {}
var qs = null;
function sf(e) {
  return e = e.target || e.srcElement || window, e.correspondingUseElement && (e = e.correspondingUseElement), e.nodeType === 3 ? e.parentNode : e;
}
var Wa = null,
  cl = null;
function Po(e) {
  var t = El(e);
  if (t && (e = t.stateNode)) {
    var a = e[Le] || null;
    e: switch (e = t.stateNode, t.type) {
      case "input":
        if (ps(e, a.value, a.defaultValue, a.defaultValue, a.checked, a.defaultChecked, a.type, a.name), t = a.name, a.type === "radio" && t != null) {
          for (a = e; a.parentNode;) a = a.parentNode;
          a = a.querySelectorAll('input[name="' + je("" + t) + '"][type="radio"]');
          for (t = 0; t < a.length; t++) {
            var l = a[t];
            if (l !== e && l.form === e.form) {
              var n = l[Le] || null;
              if (!n) throw Error(Q(90));
              ps(l, n.value, n.defaultValue, n.defaultValue, n.checked, n.defaultChecked, n.type, n.name);
            }
          }
          for (t = 0; t < a.length; t++) l = a[t], l.form === e.form && pd(l);
        }
        break e;
      case "textarea":
        qd(e, a.value, a.defaultValue);
        break e;
      case "select":
        t = a.value, t != null && nl(e, !!a.multiple, t, !1);
    }
  }
}
var Xi = !1;
function md(e, t, a) {
  if (Xi) return e(t, a);
  Xi = !0;
  try {
    var l = e(t);
    return l;
  } finally {
    if (Xi = !1, Wa !== null || cl !== null) {
      if (Ur(), Wa && (t = Wa, e = cl, cl = Wa = null, Po(t), e)) for (t = 0; t < e.length; t++) Po(e[t]);
    }
  }
}
function hn(e, t) {
  var a = e.stateNode;
  if (a === null) return null;
  var l = a[Le] || null;
  if (l === null) return null;
  a = l[t];
  e: switch (t) {
    case "onClick":
    case "onClickCapture":
    case "onDoubleClick":
    case "onDoubleClickCapture":
    case "onMouseDown":
    case "onMouseDownCapture":
    case "onMouseMove":
    case "onMouseMoveCapture":
    case "onMouseUp":
    case "onMouseUpCapture":
    case "onMouseEnter":
      (l = !l.disabled) || (e = e.type, l = !(e === "button" || e === "input" || e === "select" || e === "textarea")), e = !l;
      break e;
    default:
      e = !1;
  }
  if (e) return null;
  if (a && typeof a !== "function") throw Error(Q(231, t, typeof a));
  return a;
}
var Lt = !(typeof window > "u" || typeof window.document > "u" || typeof window.document.createElement > "u"),
  ys = !1;
if (Lt) try {
  ba = {}, Object.defineProperty(ba, "passive", {
    get: function () {
      ys = !0;
    }
  }), window.addEventListener("test", ba, ba), window.removeEventListener("test", ba, ba);
} catch (e) {
  ys = !1;
}
var ba,
  Vt = null,
  ff = null,
  Sc = null;
function Qd() {
  if (Sc) return Sc;
  var e,
    t = ff,
    a = t.length,
    l,
    n = "value" in Vt ? Vt.value : Vt.textContent,
    c = n.length;
  for (e = 0; e < a && t[e] === n[e]; e++);
  var r = a - e;
  for (l = 1; l <= r && t[a - l] === n[c - l]; l++);
  return Sc = n.slice(e, 1 < l ? 1 - l : void 0);
}
function Kc(e) {
  var t = e.keyCode;
  return "charCode" in e ? (e = e.charCode, e === 0 && t === 13 && (e = 13)) : e = t, e === 10 && (e = 13), 32 <= e || e === 13 ? e : 0;
}
function Ec() {
  return !0;
}
function vo() {
  return !1;
}
function Re(e) {
  function t(a, l, n, c, r) {
    this._reactName = a, this._targetInst = n, this.type = l, this.nativeEvent = c, this.target = r, this.currentTarget = null;
    for (var i in e) e.hasOwnProperty(i) && (a = e[i], this[i] = a ? a(c) : c[i]);
    return this.isDefaultPrevented = (c.defaultPrevented != null ? c.defaultPrevented : c.returnValue === !1) ? Ec : vo, this.isPropagationStopped = vo, this;
  }
  return O(t.prototype, {
    preventDefault: function () {
      this.defaultPrevented = !0;
      var a = this.nativeEvent;
      a && (a.preventDefault ? a.preventDefault() : typeof a.returnValue !== "unknown" && (a.returnValue = !1), this.isDefaultPrevented = Ec);
    },
    stopPropagation: function () {
      var a = this.nativeEvent;
      a && (a.stopPropagation ? a.stopPropagation() : typeof a.cancelBubble !== "unknown" && (a.cancelBubble = !0), this.isPropagationStopped = Ec);
    },
    persist: function () {},
    isPersistent: Ec
  }), t;
}
var Ca = {
    eventPhase: 0,
    bubbles: 0,
    cancelable: 0,
    timeStamp: function (e) {
      return e.timeStamp || Date.now();
    },
    defaultPrevented: 0,
    isTrusted: 0
  },
  Yr = Re(Ca),
  Kn = O({}, Ca, {
    view: 0,
    detail: 0
  }),
  _p = Re(Kn),
  Si,
  Ki,
  $l,
  Dr = O({}, Kn, {
    screenX: 0,
    screenY: 0,
    clientX: 0,
    clientY: 0,
    pageX: 0,
    pageY: 0,
    ctrlKey: 0,
    shiftKey: 0,
    altKey: 0,
    metaKey: 0,
    getModifierState: uf,
    button: 0,
    buttons: 0,
    relatedTarget: function (e) {
      return e.relatedTarget === void 0 ? e.fromElement === e.srcElement ? e.toElement : e.fromElement : e.relatedTarget;
    },
    movementX: function (e) {
      if ("movementX" in e) return e.movementX;
      return e !== $l && ($l && e.type === "mousemove" ? (Si = e.screenX - $l.screenX, Ki = e.screenY - $l.screenY) : Ki = Si = 0, $l = e), Si;
    },
    movementY: function (e) {
      return "movementY" in e ? e.movementY : Ki;
    }
  }),
  No = Re(Dr),
  Op = O({}, Dr, {
    dataTransfer: 0
  }),
  Ip = Re(Op),
  zp = O({}, Kn, {
    relatedTarget: 0
  }),
  Ui = Re(zp),
  eh = O({}, Ca, {
    animationName: 0,
    elapsedTime: 0,
    pseudoElement: 0
  }),
  th = Re(eh),
  ah = O({}, Ca, {
    clipboardData: function (e) {
      return "clipboardData" in e ? e.clipboardData : window.clipboardData;
    }
  }),
  lh = Re(ah),
  nh = O({}, Ca, {
    data: 0
  }),
  $o = Re(nh),
  ch = {
    Esc: "Escape",
    Spacebar: " ",
    Left: "ArrowLeft",
    Up: "ArrowUp",
    Right: "ArrowRight",
    Down: "ArrowDown",
    Del: "Delete",
    Win: "OS",
    Menu: "ContextMenu",
    Apps: "ContextMenu",
    Scroll: "ScrollLock",
    MozPrintableKey: "Unidentified"
  },
  rh = {
    8: "Backspace",
    9: "Tab",
    12: "Clear",
    13: "Enter",
    16: "Shift",
    17: "Control",
    18: "Alt",
    19: "Pause",
    20: "CapsLock",
    27: "Escape",
    32: " ",
    33: "PageUp",
    34: "PageDown",
    35: "End",
    36: "Home",
    37: "ArrowLeft",
    38: "ArrowUp",
    39: "ArrowRight",
    40: "ArrowDown",
    45: "Insert",
    46: "Delete",
    112: "F1",
    113: "F2",
    114: "F3",
    115: "F4",
    116: "F5",
    117: "F6",
    118: "F7",
    119: "F8",
    120: "F9",
    121: "F10",
    122: "F11",
    123: "F12",
    144: "NumLock",
    145: "ScrollLock",
    224: "Meta"
  },
  ih = {
    Alt: "altKey",
    Control: "ctrlKey",
    Meta: "metaKey",
    Shift: "shiftKey"
  };
function sh(e) {
  var t = this.nativeEvent;
  return t.getModifierState ? t.getModifierState(e) : (e = ih[e]) ? !!t[e] : !1;
}
function uf() {
  return sh;
}
var fh = O({}, Kn, {
    key: function (e) {
      if (e.key) {
        var t = ch[e.key] || e.key;
        if (t !== "Unidentified") return t;
      }
      return e.type === "keypress" ? (e = Kc(e), e === 13 ? "Enter" : String.fromCharCode(e)) : e.type === "keydown" || e.type === "keyup" ? rh[e.keyCode] || "Unidentified" : "";
    },
    code: 0,
    location: 0,
    ctrlKey: 0,
    shiftKey: 0,
    altKey: 0,
    metaKey: 0,
    repeat: 0,
    locale: 0,
    getModifierState: uf,
    charCode: function (e) {
      return e.type === "keypress" ? Kc(e) : 0;
    },
    keyCode: function (e) {
      return e.type === "keydown" || e.type === "keyup" ? e.keyCode : 0;
    },
    which: function (e) {
      return e.type === "keypress" ? Kc(e) : e.type === "keydown" || e.type === "keyup" ? e.keyCode : 0;
    }
  }),
  uh = Re(fh),
  oh = O({}, Dr, {
    pointerId: 0,
    width: 0,
    height: 0,
    pressure: 0,
    tangentialPressure: 0,
    tiltX: 0,
    tiltY: 0,
    twist: 0,
    pointerType: 0,
    isPrimary: 0
  }),
  Mo = Re(oh),
  dh = O({}, Kn, {
    touches: 0,
    targetTouches: 0,
    changedTouches: 0,
    altKey: 0,
    metaKey: 0,
    ctrlKey: 0,
    shiftKey: 0,
    getModifierState: uf
  }),
  bh = Re(dh),
  ph = O({}, Ca, {
    propertyName: 0,
    elapsedTime: 0,
    pseudoElement: 0
  }),
  hh = Re(ph),
  qh = O({}, Dr, {
    deltaX: function (e) {
      return "deltaX" in e ? e.deltaX : "wheelDeltaX" in e ? -e.wheelDeltaX : 0;
    },
    deltaY: function (e) {
      return "deltaY" in e ? e.deltaY : "wheelDeltaY" in e ? -e.wheelDeltaY : "wheelDelta" in e ? -e.wheelDelta : 0;
    },
    deltaZ: 0,
    deltaMode: 0
  }),
  yh = Re(qh),
  gh = O({}, Ca, {
    newState: 0,
    oldState: 0
  }),
  mh = Re(gh),
  Qh = [9, 13, 27, 32],
  of = Lt && "CompositionEvent" in window,
  en = null;
Lt && "documentMode" in document && (en = document.documentMode);
var Eh = Lt && "TextEvent" in window && !en,
  Ed = Lt && (!of || en && 8 < en && 11 >= en),
  Vo = String.fromCharCode(32),
  jo = !1;
function xd(e, t) {
  switch (e) {
    case "keyup":
      return Qh.indexOf(t.keyCode) !== -1;
    case "keydown":
      return t.keyCode !== 229;
    case "keypress":
    case "mousedown":
    case "focusout":
      return !0;
    default:
      return !1;
  }
}
function Yd(e) {
  return e = e.detail, typeof e === "object" && "data" in e ? e.data : null;
}
var wa = !1;
function xh(e, t) {
  switch (e) {
    case "compositionend":
      return Yd(t);
    case "keypress":
      if (t.which !== 32) return null;
      return jo = !0, Vo;
    case "textInput":
      return e = t.data, e === Vo && jo ? null : e;
    default:
      return null;
  }
}
function Yh(e, t) {
  if (wa) return e === "compositionend" || !of && xd(e, t) ? (e = Qd(), Sc = ff = Vt = null, wa = !1, e) : null;
  switch (e) {
    case "paste":
      return null;
    case "keypress":
      if (!(t.ctrlKey || t.altKey || t.metaKey) || t.ctrlKey && t.altKey) {
        if (t.char && 1 < t.char.length) return t.char;
        if (t.which) return String.fromCharCode(t.which);
      }
      return null;
    case "compositionend":
      return Ed && t.locale !== "ko" ? null : t.data;
    default:
      return null;
  }
}
var Dh = {
  color: !0,
  date: !0,
  datetime: !0,
  "datetime-local": !0,
  email: !0,
  month: !0,
  number: !0,
  password: !0,
  range: !0,
  search: !0,
  tel: !0,
  text: !0,
  time: !0,
  url: !0,
  week: !0
};
function ko(e) {
  var t = e && e.nodeName && e.nodeName.toLowerCase();
  return t === "input" ? !!Dh[e.type] : t === "textarea" ? !0 : !1;
}
function Dd(e, t, a, l) {
  Wa ? cl ? cl.push(l) : cl = [l] : Wa = l, t = pr(t, "onChange"), 0 < t.length && (a = new Yr("onChange", "change", null, a, l), e.push({
    event: a,
    listeners: t
  }));
}
var tn = null,
  qn = null;
function Jh(e) {
  qb(e, 0);
}
function Jr(e) {
  var t = Zl(e);
  if (pd(t)) return e;
}
function Ao(e, t) {
  if (e === "change") return t;
}
var Jd = !1;
if (Lt) {
  if (Lt) {
    if (wl = "oninput" in document, !wl) Uc = document.createElement("div"), __tunnel.setAttr(Uc, "oninput", "return;"), wl = typeof Uc.oninput === "function";
    Wl = wl;
  } else Wl = !1;
  Jd = Wl && (!document.documentMode || 9 < document.documentMode);
}
var Wl, wl, Uc;
function Ho() {
  tn && (tn.detachEvent("onpropertychange", Ld), qn = tn = null);
}
function Ld(e) {
  if (e.propertyName === "value" && Jr(qn)) {
    var t = [];
    Dd(t, qn, e, sf(e)), md(Jh, t);
  }
}
function Lh(e, t, a) {
  e === "focusin" ? (Ho(), tn = t, qn = a, tn.attachEvent("onpropertychange", Ld)) : e === "focusout" && Ho();
}
function Rh(e) {
  if (e === "selectionchange" || e === "keyup" || e === "keydown") return Jr(qn);
}
function Bh(e, t) {
  if (e === "click") return Jr(t);
}
function Ch(e, t) {
  if (e === "input" || e === "change") return Jr(t);
}
function Fh(e, t) {
  return e === t && (e !== 0 || 1 / e === 1 / t) || e !== e && t !== t;
}
var Te = typeof Object.is === "function" ? Object.is : Fh;
function yn(e, t) {
  if (Te(e, t)) return !0;
  if (typeof e !== "object" || e === null || typeof t !== "object" || t === null) return !1;
  var a = Object.keys(e),
    l = Object.keys(t);
  if (a.length !== l.length) return !1;
  for (l = 0; l < a.length; l++) {
    var n = a[l];
    if (!os.call(t, n) || !Te(e[n], t[n])) return !1;
  }
  return !0;
}
function Zo(e) {
  for (; e && e.firstChild;) e = e.firstChild;
  return e;
}
function Wo(e, t) {
  var a = Zo(e);
  e = 0;
  for (var l; a;) {
    if (a.nodeType === 3) {
      if (l = e + a.textContent.length, e <= t && l >= t) return {
        node: a,
        offset: t - e
      };
      e = l;
    }
    e: {
      for (; a;) {
        if (a.nextSibling) {
          a = a.nextSibling;
          break e;
        }
        a = a.parentNode;
      }
      a = void 0;
    }
    a = Zo(a);
  }
}
function Rd(e, t) {
  return e && t ? e === t ? !0 : e && e.nodeType === 3 ? !1 : t && t.nodeType === 3 ? Rd(e, t.parentNode) : "contains" in e ? e.contains(t) : e.compareDocumentPosition ? !!(e.compareDocumentPosition(t) & 16) : !1 : !1;
}
function Bd(e) {
  e = e != null && e.ownerDocument != null && e.ownerDocument.defaultView != null ? e.ownerDocument.defaultView : window;
  for (var t = _c(e.document); t instanceof e.HTMLIFrameElement;) {
    try {
      var a = typeof t.contentWindow.location.href === "string";
    } catch (l) {
      a = !1;
    }
    if (a) e = t.contentWindow;else break;
    t = _c(e.document);
  }
  return t;
}
function df(e) {
  var t = e && e.nodeName && e.nodeName.toLowerCase();
  return t && (t === "input" && (e.type === "text" || e.type === "search" || e.type === "tel" || e.type === "url" || e.type === "password") || t === "textarea" || e.contentEditable === "true");
}
var Xh = Lt && "documentMode" in document && 11 >= document.documentMode,
  _a = null,
  gs = null,
  an = null,
  ms = !1;
function wo(e, t, a) {
  var l = a.window === a ? a.document : a.nodeType === 9 ? a : a.ownerDocument;
  ms || _a == null || _a !== _c(l) || (l = _a, "selectionStart" in l && df(l) ? l = {
    start: l.selectionStart,
    end: l.selectionEnd
  } : (l = (l.ownerDocument && l.ownerDocument.defaultView || window).getSelection(), l = {
    anchorNode: l.anchorNode,
    anchorOffset: l.anchorOffset,
    focusNode: l.focusNode,
    focusOffset: l.focusOffset
  }), an && yn(an, l) || (an = l, l = pr(gs, "onSelect"), 0 < l.length && (t = new Yr("onSelect", "select", null, t, a), e.push({
    event: t,
    listeners: l
  }), t.target = _a)));
}
function ua(e, t) {
  var a = {};
  return a[e.toLowerCase()] = t.toLowerCase(), a["Webkit" + e] = "webkit" + t, a["Moz" + e] = "moz" + t, a;
}
var Oa = {
    animationend: ua("Animation", "AnimationEnd"),
    animationiteration: ua("Animation", "AnimationIteration"),
    animationstart: ua("Animation", "AnimationStart"),
    transitionrun: ua("Transition", "TransitionRun"),
    transitionstart: ua("Transition", "TransitionStart"),
    transitioncancel: ua("Transition", "TransitionCancel"),
    transitionend: ua("Transition", "TransitionEnd")
  },
  Ti = {},
  Cd = {};
Lt && (Cd = __tunnel.getStyle(document.createElement("div")), "AnimationEvent" in window || (delete Oa.animationend.animation, delete Oa.animationiteration.animation, delete Oa.animationstart.animation), "TransitionEvent" in window || delete Oa.transitionend.transition);
function Fa(e) {
  if (Ti[e]) return Ti[e];
  if (!Oa[e]) return e;
  var t = Oa[e],
    a;
  for (a in t) if (t.hasOwnProperty(a) && a in Cd) return Ti[e] = t[a];
  return e;
}
var Fd = Fa("animationend"),
  Xd = Fa("animationiteration"),
  Sd = Fa("animationstart"),
  Sh = Fa("transitionrun"),
  Kh = Fa("transitionstart"),
  Uh = Fa("transitioncancel"),
  Kd = Fa("transitionend"),
  Ud = new Map(),
  Qs = "abort auxClick beforeToggle cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel".split(" ");
Qs.push("scrollEnd");
function ze(e, t) {
  Ud.set(e, t), Ba(t, [e]);
}
var Oc = typeof reportError === "function" ? reportError : function (e) {
    if (typeof window === "object" && typeof window.ErrorEvent === "function") {
      var t = new window.ErrorEvent("error", {
        bubbles: !0,
        cancelable: !0,
        message: typeof e === "object" && e !== null && typeof e.message === "string" ? String(e.message) : String(e),
        error: e
      });
      if (!window.dispatchEvent(t)) return;
    } else if (typeof process === "object" && typeof process.emit === "function") {
      process.emit("uncaughtException", e);
      return;
    }
    console.error(e);
  },
  Ne = [],
  Ia = 0,
  bf = 0;
function Lr() {
  for (var e = Ia, t = bf = Ia = 0; t < e;) {
    var a = Ne[t];
    Ne[t++] = null;
    var l = Ne[t];
    Ne[t++] = null;
    var n = Ne[t];
    Ne[t++] = null;
    var c = Ne[t];
    if (Ne[t++] = null, l !== null && n !== null) {
      var r = l.pending;
      r === null ? n.next = n : (n.next = r.next, r.next = n), l.pending = n;
    }
    c !== 0 && Td(a, n, c);
  }
}
function Rr(e, t, a, l) {
  Ne[Ia++] = e, Ne[Ia++] = t, Ne[Ia++] = a, Ne[Ia++] = l, bf |= l, e.lanes |= l, e = e.alternate, e !== null && (e.lanes |= l);
}
function pf(e, t, a, l) {
  return Rr(e, t, a, l), Ic(e);
}
function Xa(e, t) {
  return Rr(e, null, null, t), Ic(e);
}
function Td(e, t, a) {
  e.lanes |= a;
  var l = e.alternate;
  l !== null && (l.lanes |= a);
  for (var n = !1, c = e.return; c !== null;) c.childLanes |= a, l = c.alternate, l !== null && (l.childLanes |= a), c.tag === 22 && (e = c.stateNode, e === null || e._visibility & 1 || (n = !0)), e = c, c = c.return;
  return e.tag === 3 ? (c = e.stateNode, n && t !== null && (n = 31 - Ue(a), e = c.hiddenUpdates, l = e[n], l === null ? e[n] = [t] : l.push(t), t.lane = a | 536870912), c) : null;
}
function Ic(e) {
  if (50 < dn) throw dn = 0, Ms = null, Error(Q(185));
  for (var t = e.return; t !== null;) e = t, t = e.return;
  return e.tag === 3 ? e.stateNode : null;
}
var za = {};
function Th(e, t, a, l) {
  this.tag = e, this.key = a, this.sibling = this.child = this.return = this.stateNode = this.type = this.elementType = null, this.index = 0, this.refCleanup = this.ref = null, this.pendingProps = t, this.dependencies = this.memoizedState = this.updateQueue = this.memoizedProps = null, this.mode = l, this.subtreeFlags = this.flags = 0, this.deletions = null, this.childLanes = this.lanes = 0, this.alternate = null;
}
function Fe(e, t, a, l) {
  return new Th(e, t, a, l);
}
function hf(e) {
  return e = e.prototype, !(!e || !e.isReactComponent);
}
function Yt(e, t) {
  var a = e.alternate;
  return a === null ? (a = Fe(e.tag, t, e.key, e.mode), a.elementType = e.elementType, a.type = e.type, a.stateNode = e.stateNode, a.alternate = e, e.alternate = a) : (a.pendingProps = t, a.type = e.type, a.flags = 0, a.subtreeFlags = 0, a.deletions = null), a.flags = e.flags & 65011712, a.childLanes = e.childLanes, a.lanes = e.lanes, a.child = e.child, a.memoizedProps = e.memoizedProps, a.memoizedState = e.memoizedState, a.updateQueue = e.updateQueue, t = e.dependencies, a.dependencies = t === null ? null : {
    lanes: t.lanes,
    firstContext: t.firstContext
  }, a.sibling = e.sibling, a.index = e.index, a.ref = e.ref, a.refCleanup = e.refCleanup, a;
}
function Gd(e, t) {
  e.flags &= 65011714;
  var a = e.alternate;
  return a === null ? (e.childLanes = 0, e.lanes = t, e.child = null, e.subtreeFlags = 0, e.memoizedProps = null, e.memoizedState = null, e.updateQueue = null, e.dependencies = null, e.stateNode = null) : (e.childLanes = a.childLanes, e.lanes = a.lanes, e.child = a.child, e.subtreeFlags = 0, e.deletions = null, e.memoizedProps = a.memoizedProps, e.memoizedState = a.memoizedState, e.updateQueue = a.updateQueue, e.type = a.type, t = a.dependencies, e.dependencies = t === null ? null : {
    lanes: t.lanes,
    firstContext: t.firstContext
  }), e;
}
function Tc(e, t, a, l, n, c) {
  var r = 0;
  if (l = e, typeof e === "function") hf(e) && (r = 1);else if (typeof e === "string") r = Mq(e, a, st.current) ? 26 : e === "html" || e === "head" || e === "body" ? 27 : 5;else e: switch (e) {
    case is:
      return e = Fe(31, a, t, n), e.elementType = is, e.lanes = c, e;
    case Aa:
      return ya(a.children, n, c, t);
    case ed:
      r = 8, n |= 24;
      break;
    case ns:
      return e = Fe(12, a, t, n | 2), e.elementType = ns, e.lanes = c, e;
    case cs:
      return e = Fe(13, a, t, n), e.elementType = cs, e.lanes = c, e;
    case rs:
      return e = Fe(19, a, t, n), e.elementType = rs, e.lanes = c, e;
    default:
      if (typeof e === "object" && e !== null) switch (e.$$typeof) {
        case Qt:
          r = 10;
          break e;
        case td:
          r = 9;
          break e;
        case tf:
          r = 11;
          break e;
        case af:
          r = 14;
          break e;
        case Tt:
          r = 16, l = null;
          break e;
      }
      r = 29, a = Error(Q(130, e === null ? "null" : typeof e, "")), l = null;
  }
  return t = Fe(r, a, t, n), t.elementType = e, t.type = l, t.lanes = c, t;
}
function ya(e, t, a, l) {
  return e = Fe(7, e, l, t), e.lanes = a, e;
}
function Gi(e, t, a) {
  return e = Fe(6, e, null, t), e.lanes = a, e;
}
function Pd(e) {
  var t = Fe(18, null, null, 0);
  return t.stateNode = e, t;
}
function Pi(e, t, a) {
  return t = Fe(4, e.children !== null ? e.children : [], e.key, t), t.lanes = a, t.stateNode = {
    containerInfo: e.containerInfo,
    pendingChildren: null,
    implementation: e.implementation
  }, t;
}
var _o = new WeakMap();
function ke(e, t) {
  if (typeof e === "object" && e !== null) {
    var a = _o.get(e);
    if (a !== void 0) return a;
    return t = {
      value: e,
      source: t,
      stack: Xo(t)
    }, _o.set(e, t), t;
  }
  return {
    value: e,
    source: t,
    stack: Xo(t)
  };
}
var el = [],
  tl = 0,
  zc = null,
  gn = 0,
  Me = [],
  Ve = 0,
  zt = null,
  ct = 1,
  rt = "";
function gt(e, t) {
  el[tl++] = gn, el[tl++] = zc, zc = e, gn = t;
}
function vd(e, t, a) {
  Me[Ve++] = ct, Me[Ve++] = rt, Me[Ve++] = zt, zt = e;
  var l = ct;
  e = rt;
  var n = 32 - Ue(l) - 1;
  l &= ~(1 << n), a += 1;
  var c = 32 - Ue(t) + n;
  if (30 < c) {
    var r = n - n % 5;
    c = (l & (1 << r) - 1).toString(32), l >>= r, n -= r, ct = 1 << 32 - Ue(t) + n | a << n | l, rt = c + e;
  } else ct = 1 << c | a << n | l, rt = e;
}
function qf(e) {
  e.return !== null && (gt(e, 1), vd(e, 1, 0));
}
function yf(e) {
  for (; e === zc;) zc = el[--tl], el[tl] = null, gn = el[--tl], el[tl] = null;
  for (; e === zt;) zt = Me[--Ve], Me[Ve] = null, rt = Me[--Ve], Me[Ve] = null, ct = Me[--Ve], Me[Ve] = null;
}
function Nd(e, t) {
  Me[Ve++] = ct, Me[Ve++] = rt, Me[Ve++] = zt, ct = t.id, rt = t.overflow, zt = e;
}
var pe = null,
  _ = null,
  G = !1,
  Zt = null,
  Ae = !1,
  Es = Error(Q(519));
function ea(e) {
  var t = Error(Q(418, 1 < arguments.length && arguments[1] !== void 0 && arguments[1] ? "text" : "HTML", ""));
  throw mn(ke(t, e)), Es;
}
function Oo(e) {
  var {
    stateNode: t,
    type: a,
    memoizedProps: l
  } = e;
  switch (t[be] = e, t[Le] = l, a) {
    case "dialog":
      K("cancel", t), K("close", t);
      break;
    case "iframe":
    case "object":
    case "embed":
      K("load", t);
      break;
    case "video":
    case "audio":
      for (a = 0; a < Yn.length; a++) K(Yn[a], t);
      break;
    case "source":
      K("error", t);
      break;
    case "img":
    case "image":
    case "link":
      K("error", t), K("load", t);
      break;
    case "details":
      K("toggle", t);
      break;
    case "input":
      K("invalid", t), hd(t, l.value, l.defaultValue, l.checked, l.defaultChecked, l.type, l.name, !0);
      break;
    case "select":
      K("invalid", t);
      break;
    case "textarea":
      K("invalid", t), yd(t, l.value, l.defaultValue, l.children);
  }
  a = l.children, typeof a !== "string" && typeof a !== "number" && typeof a !== "bigint" || t.textContent === "" + a || l.suppressHydrationWarning === !0 || mb(t.textContent, a) ? (l.popover != null && (K("beforetoggle", t), K("toggle", t)), l.onScroll != null && K("scroll", t), l.onScrollEnd != null && K("scrollend", t), l.onClick != null && (t.onclick = Et), t = !0) : t = !1, t || ea(e, !0);
}
function Io(e) {
  for (pe = e.return; pe;) switch (pe.tag) {
    case 5:
    case 31:
    case 13:
      Ae = !1;
      return;
    case 27:
    case 3:
      Ae = !0;
      return;
    default:
      pe = pe.return;
  }
}
function $a(e) {
  if (e !== pe) return !1;
  if (!G) return Io(e), G = !0, !1;
  var t = e.tag,
    a;
  if (a = t !== 3 && t !== 27) {
    if (a = t === 5) a = e.type, a = !(a !== "form" && a !== "button") || Ws(e.type, e.memoizedProps);
    a = !a;
  }
  if (a && _ && ea(e), Io(e), t === 13) {
    if (e = e.memoizedState, e = e !== null ? e.dehydrated : null, !e) throw Error(Q(317));
    _ = v1(e);
  } else if (t === 31) {
    if (e = e.memoizedState, e = e !== null ? e.dehydrated : null, !e) throw Error(Q(317));
    _ = v1(e);
  } else t === 27 ? (t = _, na(e.type) ? (e = Is, Is = null, _ = e) : _ = t) : _ = pe ? We(e.stateNode.nextSibling) : null;
  return !0;
}
function Ya() {
  _ = pe = null, G = !1;
}
function vi() {
  var e = Zt;
  return e !== null && (De === null ? De = e : De.push.apply(De, e), Zt = null), e;
}
function mn(e) {
  Zt === null ? Zt = [e] : Zt.push(e);
}
var xs = ft(null),
  Sa = null,
  xt = null;
function Pt(e, t, a) {
  Z(xs, t._currentValue), t._currentValue = a;
}
function Dt(e) {
  e._currentValue = xs.current, ue(xs);
}
function Ys(e, t, a) {
  for (; e !== null;) {
    var l = e.alternate;
    if ((e.childLanes & t) !== t ? (e.childLanes |= t, l !== null && (l.childLanes |= t)) : l !== null && (l.childLanes & t) !== t && (l.childLanes |= t), e === a) break;
    e = e.return;
  }
}
function Ds(e, t, a, l) {
  var n = e.child;
  n !== null && (n.return = e);
  for (; n !== null;) {
    var c = n.dependencies;
    if (c !== null) {
      var r = n.child;
      c = c.firstContext;
      e: for (; c !== null;) {
        var i = c;
        c = n;
        for (var s = 0; s < t.length; s++) if (i.context === t[s]) {
          c.lanes |= a, i = c.alternate, i !== null && (i.lanes |= a), Ys(c.return, a, e), l || (r = null);
          break e;
        }
        c = i.next;
      }
    } else if (n.tag === 18) {
      if (r = n.return, r === null) throw Error(Q(341));
      r.lanes |= a, c = r.alternate, c !== null && (c.lanes |= a), Ys(r, a, e), r = null;
    } else r = n.child;
    if (r !== null) r.return = n;else for (r = n; r !== null;) {
      if (r === e) {
        r = null;
        break;
      }
      if (n = r.sibling, n !== null) {
        n.return = r.return, r = n;
        break;
      }
      r = r.return;
    }
    n = r;
  }
}
function xl(e, t, a, l) {
  e = null;
  for (var n = t, c = !1; n !== null;) {
    if (!c) {
      if ((n.flags & 524288) !== 0) c = !0;else if ((n.flags & 262144) !== 0) break;
    }
    if (n.tag === 10) {
      var r = n.alternate;
      if (r === null) throw Error(Q(387));
      if (r = r.memoizedProps, r !== null) {
        var i = n.type;
        Te(n.pendingProps.value, r.value) || (e !== null ? e.push(i) : e = [i]);
      }
    } else if (n === Hc.current) {
      if (r = n.alternate, r === null) throw Error(Q(387));
      r.memoizedState.memoizedState !== n.memoizedState.memoizedState && (e !== null ? e.push(Jn) : e = [Jn]);
    }
    n = n.return;
  }
  e !== null && Ds(t, e, a, l), t.flags |= 262144;
}
function er(e) {
  for (e = e.firstContext; e !== null;) {
    if (!Te(e.context._currentValue, e.memoizedValue)) return !0;
    e = e.next;
  }
  return !1;
}
function Da(e) {
  Sa = e, xt = null, e = e.dependencies, e !== null && (e.firstContext = null);
}
function he(e) {
  return $d(Sa, e);
}
function xc(e, t) {
  return Sa === null && Da(e), $d(e, t);
}
function $d(e, t) {
  var a = t._currentValue;
  if (t = {
    context: t,
    memoizedValue: a,
    next: null
  }, xt === null) {
    if (e === null) throw Error(Q(308));
    xt = t, e.dependencies = {
      lanes: 0,
      firstContext: t
    }, e.flags |= 524288;
  } else xt = xt.next = t;
  return a;
}
var Gh = typeof AbortController < "u" ? AbortController : function () {
    var e = [],
      t = this.signal = {
        aborted: !1,
        addEventListener: function (a, l) {
          e.push(l);
        }
      };
    this.abort = function () {
      t.aborted = !0, e.forEach(function (a) {
        return a();
      });
    };
  },
  Ph = fa,
  vh = sa,
  ce = {
    $$typeof: Qt,
    Consumer: null,
    Provider: null,
    _currentValue: null,
    _currentValue2: null,
    _threadCount: 0
  };
function gf() {
  return {
    controller: new Gh(),
    data: new Map(),
    refCount: 0
  };
}
function Un(e) {
  e.refCount--, e.refCount === 0 && Ph(vh, function () {
    e.controller.abort();
  });
}
var ln = null,
  Js = 0,
  bl = 0,
  rl = null;
function Nh(e, t) {
  if (ln === null) {
    var a = ln = [];
    Js = 0, bl = jf(), rl = {
      status: "pending",
      value: void 0,
      then: function (l) {
        a.push(l);
      }
    };
  }
  return Js++, t.then(zo, zo), t;
}
function zo() {
  if (--Js === 0 && ln !== null) {
    rl !== null && (rl.status = "fulfilled");
    var e = ln;
    ln = null, bl = 0, rl = null;
    for (var t = 0; t < e.length; t++) (0, e[t])();
  }
}
function $h(e, t) {
  var a = [],
    l = {
      status: "pending",
      value: null,
      reason: null,
      then: function (n) {
        a.push(n);
      }
    };
  return e.then(function () {
    l.status = "fulfilled", l.value = t;
    for (var n = 0; n < a.length; n++) (0, a[n])(t);
  }, function (n) {
    l.status = "rejected", l.reason = n;
    for (n = 0; n < a.length; n++) (0, a[n])(void 0);
  }), l;
}
var e1 = F.S;
F.S = function (e, t) {
  O0 = Se(), typeof t === "object" && t !== null && typeof t.then === "function" && Nh(e, t), e1 !== null && e1(e, t);
};
var ga = ft(null);
function mf() {
  var e = ga.current;
  return e !== null ? e : A.pooledCache;
}
function Gc(e, t) {
  t === null ? Z(ga, ga.current) : Z(ga, t.pool);
}
function Md() {
  var e = mf();
  return e === null ? null : {
    parent: ce._currentValue,
    pool: e
  };
}
var Yl = Error(Q(460)),
  Qf = Error(Q(474)),
  Br = Error(Q(542)),
  tr = {
    then: function () {}
  };
function t1(e) {
  return e = e.status, e === "fulfilled" || e === "rejected";
}
function Vd(e, t, a) {
  switch (a = e[a], a === void 0 ? e.push(t) : a !== t && (t.then(Et, Et), t = a), t.status) {
    case "fulfilled":
      return t.value;
    case "rejected":
      throw e = t.reason, l1(e), e;
    default:
      if (typeof t.status === "string") t.then(Et, Et);else {
        if (e = A, e !== null && 100 < e.shellSuspendCounter) throw Error(Q(482));
        e = t, e.status = "pending", e.then(function (l) {
          if (t.status === "pending") {
            var n = t;
            n.status = "fulfilled", n.value = l;
          }
        }, function (l) {
          if (t.status === "pending") {
            var n = t;
            n.status = "rejected", n.reason = l;
          }
        });
      }
      switch (t.status) {
        case "fulfilled":
          return t.value;
        case "rejected":
          throw e = t.reason, l1(e), e;
      }
      throw ma = t, Yl;
  }
}
function pa(e) {
  try {
    var t = e._init;
    return t(e._payload);
  } catch (a) {
    if (a !== null && typeof a === "object" && typeof a.then === "function") throw ma = a, Yl;
    throw a;
  }
}
var ma = null;
function a1() {
  if (ma === null) throw Error(Q(459));
  var e = ma;
  return ma = null, e;
}
function l1(e) {
  if (e === Yl || e === Br) throw Error(Q(483));
}
var il = null,
  Qn = 0;
function Yc(e) {
  var t = Qn;
  return Qn += 1, il === null && (il = []), Vd(il, e, t);
}
function Ml(e, t) {
  t = t.props.ref, e.ref = t !== void 0 ? t : null;
}
function Dc(e, t) {
  if (t.$$typeof === Lp) throw Error(Q(525));
  throw e = Object.prototype.toString.call(t), Error(Q(31, e === "[object Object]" ? "object with keys {" + Object.keys(t).join(", ") + "}" : e));
}
function jd(e) {
  function t(f, u) {
    if (e) {
      var d = f.deletions;
      d === null ? (f.deletions = [u], f.flags |= 16) : d.push(u);
    }
  }
  function a(f, u) {
    if (!e) return null;
    for (; u !== null;) t(f, u), u = u.sibling;
    return null;
  }
  function l(f) {
    for (var u = new Map(); f !== null;) f.key !== null ? u.set(f.key, f) : u.set(f.index, f), f = f.sibling;
    return u;
  }
  function n(f, u) {
    return f = Yt(f, u), f.index = 0, f.sibling = null, f;
  }
  function c(f, u, d) {
    if (f.index = d, !e) return f.flags |= 1048576, u;
    if (d = f.alternate, d !== null) return d = d.index, d < u ? (f.flags |= 67108866, u) : d;
    return f.flags |= 67108866, u;
  }
  function r(f) {
    return e && f.alternate === null && (f.flags |= 67108866), f;
  }
  function i(f, u, d, h) {
    if (u === null || u.tag !== 6) return u = Gi(d, f.mode, h), u.return = f, u;
    return u = n(u, d), u.return = f, u;
  }
  function s(f, u, d, h) {
    var D = d.type;
    if (D === Aa) return p(f, u, d.props.children, h, d.key);
    if (u !== null && (u.elementType === D || typeof D === "object" && D !== null && D.$$typeof === Tt && pa(D) === u.type)) return u = n(u, d.props), Ml(u, d), u.return = f, u;
    return u = Tc(d.type, d.key, d.props, null, f.mode, h), Ml(u, d), u.return = f, u;
  }
  function o(f, u, d, h) {
    if (u === null || u.tag !== 4 || u.stateNode.containerInfo !== d.containerInfo || u.stateNode.implementation !== d.implementation) return u = Pi(d, f.mode, h), u.return = f, u;
    return u = n(u, d.children || []), u.return = f, u;
  }
  function p(f, u, d, h, D) {
    if (u === null || u.tag !== 7) return u = ya(d, f.mode, h, D), u.return = f, u;
    return u = n(u, d), u.return = f, u;
  }
  function y(f, u, d) {
    if (typeof u === "string" && u !== "" || typeof u === "number" || typeof u === "bigint") return u = Gi("" + u, f.mode, d), u.return = f, u;
    if (typeof u === "object" && u !== null) {
      switch (u.$$typeof) {
        case qc:
          return d = Tc(u.type, u.key, u.props, null, f.mode, d), Ml(d, u), d.return = f, d;
        case Al:
          return u = Pi(u, f.mode, d), u.return = f, u;
        case Tt:
          return u = pa(u), y(f, u, d);
      }
      if (Hl(u) || Nl(u)) return u = ya(u, f.mode, d, null), u.return = f, u;
      if (typeof u.then === "function") return y(f, Yc(u), d);
      if (u.$$typeof === Qt) return y(f, xc(f, u), d);
      Dc(f, u);
    }
    return null;
  }
  function b(f, u, d, h) {
    var D = u !== null ? u.key : null;
    if (typeof d === "string" && d !== "" || typeof d === "number" || typeof d === "bigint") return D !== null ? null : i(f, u, "" + d, h);
    if (typeof d === "object" && d !== null) {
      switch (d.$$typeof) {
        case qc:
          return d.key === D ? s(f, u, d, h) : null;
        case Al:
          return d.key === D ? o(f, u, d, h) : null;
        case Tt:
          return d = pa(d), b(f, u, d, h);
      }
      if (Hl(d) || Nl(d)) return D !== null ? null : p(f, u, d, h, null);
      if (typeof d.then === "function") return b(f, u, Yc(d), h);
      if (d.$$typeof === Qt) return b(f, u, xc(f, d), h);
      Dc(f, d);
    }
    return null;
  }
  function q(f, u, d, h, D) {
    if (typeof h === "string" && h !== "" || typeof h === "number" || typeof h === "bigint") return f = f.get(d) || null, i(u, f, "" + h, D);
    if (typeof h === "object" && h !== null) {
      switch (h.$$typeof) {
        case qc:
          return f = f.get(h.key === null ? d : h.key) || null, s(u, f, h, D);
        case Al:
          return f = f.get(h.key === null ? d : h.key) || null, o(u, f, h, D);
        case Tt:
          return h = pa(h), q(f, u, d, h, D);
      }
      if (Hl(h) || Nl(h)) return f = f.get(d) || null, p(u, f, h, D, null);
      if (typeof h.then === "function") return q(f, u, d, Yc(h), D);
      if (h.$$typeof === Qt) return q(f, u, d, xc(u, h), D);
      Dc(u, h);
    }
    return null;
  }
  function Y(f, u, d, h) {
    for (var D = null, R = null, x = u, B = u = 0, C = null; x !== null && B < d.length; B++) {
      x.index > B ? (C = x, x = null) : C = x.sibling;
      var X = b(f, x, d[B], h);
      if (X === null) {
        x === null && (x = C);
        break;
      }
      e && x && X.alternate === null && t(f, x), u = c(X, u, B), R === null ? D = X : R.sibling = X, R = X, x = C;
    }
    if (B === d.length) return a(f, x), G && gt(f, B), D;
    if (x === null) {
      for (; B < d.length; B++) x = y(f, d[B], h), x !== null && (u = c(x, u, B), R === null ? D = x : R.sibling = x, R = x);
      return G && gt(f, B), D;
    }
    for (x = l(x); B < d.length; B++) C = q(x, f, B, d[B], h), C !== null && (e && C.alternate !== null && x.delete(C.key === null ? B : C.key), u = c(C, u, B), R === null ? D = C : R.sibling = C, R = C);
    return e && x.forEach(function (P) {
      return t(f, P);
    }), G && gt(f, B), D;
  }
  function g(f, u, d, h) {
    if (d == null) throw Error(Q(151));
    for (var D = null, R = null, x = u, B = u = 0, C = null, X = d.next(); x !== null && !X.done; B++, X = d.next()) {
      x.index > B ? (C = x, x = null) : C = x.sibling;
      var P = b(f, x, X.value, h);
      if (P === null) {
        x === null && (x = C);
        break;
      }
      e && x && P.alternate === null && t(f, x), u = c(P, u, B), R === null ? D = P : R.sibling = P, R = P, x = C;
    }
    if (X.done) return a(f, x), G && gt(f, B), D;
    if (x === null) {
      for (; !X.done; B++, X = d.next()) X = y(f, X.value, h), X !== null && (u = c(X, u, B), R === null ? D = X : R.sibling = X, R = X);
      return G && gt(f, B), D;
    }
    for (x = l(x); !X.done; B++, X = d.next()) X = q(x, f, B, X.value, h), X !== null && (e && X.alternate !== null && x.delete(X.key === null ? B : X.key), u = c(X, u, B), R === null ? D = X : R.sibling = X, R = X);
    return e && x.forEach(function (ut) {
      return t(f, ut);
    }), G && gt(f, B), D;
  }
  function J(f, u, d, h) {
    if (typeof d === "object" && d !== null && d.type === Aa && d.key === null && (d = d.props.children), typeof d === "object" && d !== null) {
      switch (d.$$typeof) {
        case qc:
          e: {
            for (var D = d.key; u !== null;) {
              if (u.key === D) {
                if (D = d.type, D === Aa) {
                  if (u.tag === 7) {
                    a(f, u.sibling), h = n(u, d.props.children), h.return = f, f = h;
                    break e;
                  }
                } else if (u.elementType === D || typeof D === "object" && D !== null && D.$$typeof === Tt && pa(D) === u.type) {
                  a(f, u.sibling), h = n(u, d.props), Ml(h, d), h.return = f, f = h;
                  break e;
                }
                a(f, u);
                break;
              } else t(f, u);
              u = u.sibling;
            }
            d.type === Aa ? (h = ya(d.props.children, f.mode, h, d.key), h.return = f, f = h) : (h = Tc(d.type, d.key, d.props, null, f.mode, h), Ml(h, d), h.return = f, f = h);
          }
          return r(f);
        case Al:
          e: {
            for (D = d.key; u !== null;) {
              if (u.key === D) {
                if (u.tag === 4 && u.stateNode.containerInfo === d.containerInfo && u.stateNode.implementation === d.implementation) {
                  a(f, u.sibling), h = n(u, d.children || []), h.return = f, f = h;
                  break e;
                } else {
                  a(f, u);
                  break;
                }
              } else t(f, u);
              u = u.sibling;
            }
            h = Pi(d, f.mode, h), h.return = f, f = h;
          }
          return r(f);
        case Tt:
          return d = pa(d), J(f, u, d, h);
      }
      if (Hl(d)) return Y(f, u, d, h);
      if (Nl(d)) {
        if (D = Nl(d), typeof D !== "function") throw Error(Q(150));
        return d = D.call(d), g(f, u, d, h);
      }
      if (typeof d.then === "function") return J(f, u, Yc(d), h);
      if (d.$$typeof === Qt) return J(f, u, xc(f, d), h);
      Dc(f, d);
    }
    return typeof d === "string" && d !== "" || typeof d === "number" || typeof d === "bigint" ? (d = "" + d, u !== null && u.tag === 6 ? (a(f, u.sibling), h = n(u, d), h.return = f, f = h) : (a(f, u), h = Gi(d, f.mode, h), h.return = f, f = h), r(f)) : a(f, u);
  }
  return function (f, u, d, h) {
    try {
      Qn = 0;
      var D = J(f, u, d, h);
      return il = null, D;
    } catch (x) {
      if (x === Yl || x === Br) throw x;
      var R = Fe(29, x, null, f.mode);
      return R.lanes = h, R.return = f, R;
    } finally {}
  };
}
var Ja = jd(!0),
  kd = jd(!1),
  Gt = !1;
function Ef(e) {
  e.updateQueue = {
    baseState: e.memoizedState,
    firstBaseUpdate: null,
    lastBaseUpdate: null,
    shared: {
      pending: null,
      lanes: 0,
      hiddenCallbacks: null
    },
    callbacks: null
  };
}
function Ls(e, t) {
  e = e.updateQueue, t.updateQueue === e && (t.updateQueue = {
    baseState: e.baseState,
    firstBaseUpdate: e.firstBaseUpdate,
    lastBaseUpdate: e.lastBaseUpdate,
    shared: e.shared,
    callbacks: null
  });
}
function Qa(e) {
  return {
    lane: e,
    tag: 0,
    payload: null,
    callback: null,
    next: null
  };
}
function Ea(e, t, a) {
  var l = e.updateQueue;
  if (l === null) return null;
  if (l = l.shared, (v & 2) !== 0) {
    var n = l.pending;
    return n === null ? t.next = t : (t.next = n.next, n.next = t), l.pending = t, t = Ic(e), Td(e, null, a), t;
  }
  return Rr(e, l, t, a), Ic(e);
}
function nn(e, t, a) {
  if (t = t.updateQueue, t !== null && (t = t.shared, (a & 4194048) !== 0)) {
    var l = t.lanes;
    l &= e.pendingLanes, a |= l, t.lanes = a, id(e, a);
  }
}
function Ni(e, t) {
  var a = e.updateQueue,
    l = e.alternate;
  if (l !== null && (l = l.updateQueue, a === l)) {
    var n = null,
      c = null;
    if (a = a.firstBaseUpdate, a !== null) {
      do {
        var r = {
          lane: a.lane,
          tag: a.tag,
          payload: a.payload,
          callback: null,
          next: null
        };
        c === null ? n = c = r : c = c.next = r, a = a.next;
      } while (a !== null);
      c === null ? n = c = t : c = c.next = t;
    } else n = c = t;
    a = {
      baseState: l.baseState,
      firstBaseUpdate: n,
      lastBaseUpdate: c,
      shared: l.shared,
      callbacks: l.callbacks
    }, e.updateQueue = a;
    return;
  }
  e = a.lastBaseUpdate, e === null ? a.firstBaseUpdate = t : e.next = t, a.lastBaseUpdate = t;
}
var Rs = !1;
function cn() {
  if (Rs) {
    var e = rl;
    if (e !== null) throw e;
  }
}
function rn(e, t, a, l) {
  Rs = !1;
  var n = e.updateQueue;
  Gt = !1;
  var {
      firstBaseUpdate: c,
      lastBaseUpdate: r
    } = n,
    i = n.shared.pending;
  if (i !== null) {
    n.shared.pending = null;
    var s = i,
      o = s.next;
    s.next = null, r === null ? c = o : r.next = o, r = s;
    var p = e.alternate;
    p !== null && (p = p.updateQueue, i = p.lastBaseUpdate, i !== r && (i === null ? p.firstBaseUpdate = o : i.next = o, p.lastBaseUpdate = s));
  }
  if (c !== null) {
    var y = n.baseState;
    r = 0, p = o = s = null, i = c;
    do {
      var b = i.lane & -536870913,
        q = b !== i.lane;
      if (q ? (T & b) === b : (l & b) === b) {
        b !== 0 && b === bl && (Rs = !0), p !== null && (p = p.next = {
          lane: 0,
          tag: i.tag,
          payload: i.payload,
          callback: null,
          next: null
        });
        e: {
          var Y = e,
            g = i;
          b = t;
          var J = a;
          switch (g.tag) {
            case 1:
              if (Y = g.payload, typeof Y === "function") {
                y = Y.call(J, y, b);
                break e;
              }
              y = Y;
              break e;
            case 3:
              Y.flags = Y.flags & -65537 | 128;
            case 0:
              if (Y = g.payload, b = typeof Y === "function" ? Y.call(J, y, b) : Y, b === null || b === void 0) break e;
              y = O({}, y, b);
              break e;
            case 2:
              Gt = !0;
          }
        }
        b = i.callback, b !== null && (e.flags |= 64, q && (e.flags |= 8192), q = n.callbacks, q === null ? n.callbacks = [b] : q.push(b));
      } else q = {
        lane: b,
        tag: i.tag,
        payload: i.payload,
        callback: i.callback,
        next: null
      }, p === null ? (o = p = q, s = y) : p = p.next = q, r |= b;
      if (i = i.next, i === null) if (i = n.shared.pending, i === null) break;else q = i, i = q.next, q.next = null, n.lastBaseUpdate = q, n.shared.pending = null;
    } while (1);
    p === null && (s = y), n.baseState = s, n.firstBaseUpdate = o, n.lastBaseUpdate = p, c === null && (n.shared.lanes = 0), aa |= r, e.lanes = r, e.memoizedState = y;
  }
}
function Ad(e, t) {
  if (typeof e !== "function") throw Error(Q(191, e));
  e.call(t);
}
function Hd(e, t) {
  var a = e.callbacks;
  if (a !== null) for (e.callbacks = null, e = 0; e < a.length; e++) Ad(a[e], t);
}
var pl = ft(null),
  ar = ft(0);
function n1(e, t) {
  e = Ft, Z(ar, e), Z(pl, t), Ft = e | t.baseLanes;
}
function Bs() {
  Z(ar, Ft), Z(pl, pl.current);
}
function xf() {
  Ft = ar.current, ue(pl), ue(ar);
}
var Ge = ft(null),
  He = null;
function vt(e) {
  var t = e.alternate;
  Z(te, te.current & 1), Z(Ge, e), He === null && (t === null || pl.current !== null ? He = e : t.memoizedState !== null && (He = e));
}
function Cs(e) {
  Z(te, te.current), Z(Ge, e), He === null && (He = e);
}
function Zd(e) {
  e.tag === 22 ? (Z(te, te.current), Z(Ge, e), He === null && (He = e)) : Nt(e);
}
function Nt() {
  Z(te, te.current), Z(Ge, Ge.current);
}
function Ce(e) {
  ue(Ge), He === e && (He = null), ue(te);
}
var te = ft(0);
function lr(e) {
  for (var t = e; t !== null;) {
    if (t.tag === 13) {
      var a = t.memoizedState;
      if (a !== null && (a = a.dehydrated, a === null || _s(a) || Os(a))) return t;
    } else if (t.tag === 19 && (t.memoizedProps.revealOrder === "forwards" || t.memoizedProps.revealOrder === "backwards" || t.memoizedProps.revealOrder === "unstable_legacy-backwards" || t.memoizedProps.revealOrder === "together")) {
      if ((t.flags & 128) !== 0) return t;
    } else if (t.child !== null) {
      t.child.return = t, t = t.child;
      continue;
    }
    if (t === e) break;
    for (; t.sibling === null;) {
      if (t.return === null || t.return === e) return null;
      t = t.return;
    }
    t.sibling.return = t.return, t = t.sibling;
  }
  return null;
}
var Rt = 0,
  S = null,
  k = null,
  le = null,
  nr = !1,
  sl = !1,
  La = !1,
  cr = 0,
  En = 0,
  fl = null,
  Mh = 0;
function z() {
  throw Error(Q(321));
}
function Yf(e, t) {
  if (t === null) return !1;
  for (var a = 0; a < t.length && a < e.length; a++) if (!Te(e[a], t[a])) return !1;
  return !0;
}
function Df(e, t, a, l, n, c) {
  return Rt = c, S = t, t.memoizedState = null, t.updateQueue = null, t.lanes = 0, F.H = e === null || e.memoizedState === null ? D0 : Tf, La = !1, c = a(l, n), La = !1, sl && (c = wd(t, a, l, n)), Wd(e), c;
}
function Wd(e) {
  F.H = xn;
  var t = k !== null && k.next !== null;
  if (Rt = 0, le = k = S = null, nr = !1, En = 0, fl = null, t) throw Error(Q(300));
  e === null || re || (e = e.dependencies, e !== null && er(e) && (re = !0));
}
function wd(e, t, a, l) {
  S = e;
  var n = 0;
  do {
    if (sl && (fl = null), En = 0, sl = !1, 25 <= n) throw Error(Q(301));
    if (n += 1, le = k = null, e.updateQueue != null) {
      var c = e.updateQueue;
      c.lastEffect = null, c.events = null, c.stores = null, c.memoCache != null && (c.memoCache.index = 0);
    }
    F.H = J0, c = t(a, l);
  } while (sl);
  return c;
}
function Vh() {
  var e = F.H,
    t = e.useState()[0];
  return t = typeof t.then === "function" ? Tn(t) : t, e = e.useState()[0], (k !== null ? k.memoizedState : null) !== e && (S.flags |= 1024), t;
}
function Jf() {
  var e = cr !== 0;
  return cr = 0, e;
}
function Lf(e, t, a) {
  t.updateQueue = e.updateQueue, t.flags &= -2053, e.lanes &= ~a;
}
function Rf(e) {
  if (nr) {
    for (e = e.memoizedState; e !== null;) {
      var t = e.queue;
      t !== null && (t.pending = null), e = e.next;
    }
    nr = !1;
  }
  Rt = 0, le = k = S = null, sl = !1, En = cr = 0, fl = null;
}
function Qe() {
  var e = {
    memoizedState: null,
    baseState: null,
    baseQueue: null,
    queue: null,
    next: null
  };
  return le === null ? S.memoizedState = le = e : le = le.next = e, le;
}
function ae() {
  if (k === null) {
    var e = S.alternate;
    e = e !== null ? e.memoizedState : null;
  } else e = k.next;
  var t = le === null ? S.memoizedState : le.next;
  if (t !== null) le = t, k = e;else {
    if (e === null) {
      if (S.alternate === null) throw Error(Q(467));
      throw Error(Q(310));
    }
    k = e, e = {
      memoizedState: k.memoizedState,
      baseState: k.baseState,
      baseQueue: k.baseQueue,
      queue: k.queue,
      next: null
    }, le === null ? S.memoizedState = le = e : le = le.next = e;
  }
  return le;
}
function Cr() {
  return {
    lastEffect: null,
    events: null,
    stores: null,
    memoCache: null
  };
}
function Tn(e) {
  var t = En;
  return En += 1, fl === null && (fl = []), e = Vd(fl, e, t), t = S, (le === null ? t.memoizedState : le.next) === null && (t = t.alternate, F.H = t === null || t.memoizedState === null ? D0 : Tf), e;
}
function Fr(e) {
  if (e !== null && typeof e === "object") {
    if (typeof e.then === "function") return Tn(e);
    if (e.$$typeof === Qt) return he(e);
  }
  throw Error(Q(438, String(e)));
}
function Bf(e) {
  var t = null,
    a = S.updateQueue;
  if (a !== null && (t = a.memoCache), t == null) {
    var l = S.alternate;
    l !== null && (l = l.updateQueue, l !== null && (l = l.memoCache, l != null && (t = {
      data: l.data.map(function (n) {
        return n.slice();
      }),
      index: 0
    })));
  }
  if (t == null && (t = {
    data: [],
    index: 0
  }), a === null && (a = Cr(), S.updateQueue = a), a.memoCache = t, a = t.data[t.index], a === void 0) for (a = t.data[t.index] = Array(e), l = 0; l < e; l++) a[l] = Rp;
  return t.index++, a;
}
function Bt(e, t) {
  return typeof t === "function" ? t(e) : t;
}
function Pc(e) {
  var t = ae();
  return Cf(t, k, e);
}
function Cf(e, t, a) {
  var l = e.queue;
  if (l === null) throw Error(Q(311));
  l.lastRenderedReducer = a;
  var n = e.baseQueue,
    c = l.pending;
  if (c !== null) {
    if (n !== null) {
      var r = n.next;
      n.next = c.next, c.next = r;
    }
    t.baseQueue = n = c, l.pending = null;
  }
  if (c = e.baseState, n === null) e.memoizedState = c;else {
    t = n.next;
    var i = r = null,
      s = null,
      o = t,
      p = !1;
    do {
      var y = o.lane & -536870913;
      if (y !== o.lane ? (T & y) === y : (Rt & y) === y) {
        var b = o.revertLane;
        if (b === 0) s !== null && (s = s.next = {
          lane: 0,
          revertLane: 0,
          gesture: null,
          action: o.action,
          hasEagerState: o.hasEagerState,
          eagerState: o.eagerState,
          next: null
        }), y === bl && (p = !0);else if ((Rt & b) === b) {
          o = o.next, b === bl && (p = !0);
          continue;
        } else y = {
          lane: 0,
          revertLane: o.revertLane,
          gesture: null,
          action: o.action,
          hasEagerState: o.hasEagerState,
          eagerState: o.eagerState,
          next: null
        }, s === null ? (i = s = y, r = c) : s = s.next = y, S.lanes |= b, aa |= b;
        y = o.action, La && a(c, y), c = o.hasEagerState ? o.eagerState : a(c, y);
      } else b = {
        lane: y,
        revertLane: o.revertLane,
        gesture: o.gesture,
        action: o.action,
        hasEagerState: o.hasEagerState,
        eagerState: o.eagerState,
        next: null
      }, s === null ? (i = s = b, r = c) : s = s.next = b, S.lanes |= y, aa |= y;
      o = o.next;
    } while (o !== null && o !== t);
    if (s === null ? r = c : s.next = i, !Te(c, e.memoizedState) && (re = !0, p && (a = rl, a !== null))) throw a;
    e.memoizedState = c, e.baseState = r, e.baseQueue = s, l.lastRenderedState = c;
  }
  return n === null && (l.lanes = 0), [e.memoizedState, l.dispatch];
}
function $i(e) {
  var t = ae(),
    a = t.queue;
  if (a === null) throw Error(Q(311));
  a.lastRenderedReducer = e;
  var {
      dispatch: l,
      pending: n
    } = a,
    c = t.memoizedState;
  if (n !== null) {
    a.pending = null;
    var r = n = n.next;
    do c = e(c, r.action), r = r.next; while (r !== n);
    Te(c, t.memoizedState) || (re = !0), t.memoizedState = c, t.baseQueue === null && (t.baseState = c), a.lastRenderedState = c;
  }
  return [c, l];
}
function _d(e, t, a) {
  var l = S,
    n = ae(),
    c = G;
  if (c) {
    if (a === void 0) throw Error(Q(407));
    a = a();
  } else a = t();
  var r = !Te((k || n).memoizedState, a);
  if (r && (n.memoizedState = a, re = !0), n = n.queue, Ff(zd.bind(null, l, n, e), [e]), n.getSnapshot !== t || r || le !== null && le.memoizedState.tag & 1) {
    if (l.flags |= 2048, hl(9, {
      destroy: void 0
    }, Id.bind(null, l, n, a, t), null), A === null) throw Error(Q(349));
    c || (Rt & 127) !== 0 || Od(l, t, a);
  }
  return a;
}
function Od(e, t, a) {
  e.flags |= 16384, e = {
    getSnapshot: t,
    value: a
  }, t = S.updateQueue, t === null ? (t = Cr(), S.updateQueue = t, t.stores = [e]) : (a = t.stores, a === null ? t.stores = [e] : a.push(e));
}
function Id(e, t, a, l) {
  t.value = a, t.getSnapshot = l, e0(t) && t0(e);
}
function zd(e, t, a) {
  return a(function () {
    e0(t) && t0(e);
  });
}
function e0(e) {
  var t = e.getSnapshot;
  e = e.value;
  try {
    var a = t();
    return !Te(e, a);
  } catch (l) {
    return !0;
  }
}
function t0(e) {
  var t = Xa(e, 2);
  t !== null && Je(t, e, 2);
}
function Fs(e) {
  var t = Qe();
  if (typeof e === "function") {
    var a = e;
    if (e = a(), La) {
      Mt(!0);
      try {
        a();
      } finally {
        Mt(!1);
      }
    }
  }
  return t.memoizedState = t.baseState = e, t.queue = {
    pending: null,
    lanes: 0,
    dispatch: null,
    lastRenderedReducer: Bt,
    lastRenderedState: e
  }, t;
}
function a0(e, t, a, l) {
  return e.baseState = a, Cf(e, k, typeof l === "function" ? l : Bt);
}
function jh(e, t, a, l, n) {
  if (Sr(e)) throw Error(Q(485));
  if (e = t.action, e !== null) {
    var c = {
      payload: n,
      action: e,
      next: null,
      isTransition: !0,
      status: "pending",
      value: null,
      reason: null,
      listeners: [],
      then: function (r) {
        c.listeners.push(r);
      }
    };
    F.T !== null ? a(!0) : c.isTransition = !1, l(c), a = t.pending, a === null ? (c.next = t.pending = c, l0(t, c)) : (c.next = a.next, t.pending = a.next = c);
  }
}
function l0(e, t) {
  var {
      action: a,
      payload: l
    } = t,
    n = e.state;
  if (t.isTransition) {
    var c = F.T,
      r = {};
    F.T = r;
    try {
      var i = a(n, l),
        s = F.S;
      s !== null && s(r, i), c1(e, t, i);
    } catch (o) {
      Xs(e, t, o);
    } finally {
      c !== null && r.types !== null && (c.types = r.types), F.T = c;
    }
  } else try {
    c = a(n, l), c1(e, t, c);
  } catch (o) {
    Xs(e, t, o);
  }
}
function c1(e, t, a) {
  a !== null && typeof a === "object" && typeof a.then === "function" ? a.then(function (l) {
    r1(e, t, l);
  }, function (l) {
    return Xs(e, t, l);
  }) : r1(e, t, a);
}
function r1(e, t, a) {
  t.status = "fulfilled", t.value = a, n0(t), e.state = a, t = e.pending, t !== null && (a = t.next, a === t ? e.pending = null : (a = a.next, t.next = a, l0(e, a)));
}
function Xs(e, t, a) {
  var l = e.pending;
  if (e.pending = null, l !== null) {
    l = l.next;
    do t.status = "rejected", t.reason = a, n0(t), t = t.next; while (t !== l);
  }
  __tunnel.setUrlProp(e, "action", null);
}
function n0(e) {
  e = e.listeners;
  for (var t = 0; t < e.length; t++) (0, e[t])();
}
function c0(e, t) {
  return t;
}
function i1(e, t) {
  if (G) {
    var a = A.formState;
    if (a !== null) {
      e: {
        var l = S;
        if (G) {
          if (_) {
            t: {
              var n = _;
              for (var c = Ae; n.nodeType !== 8;) {
                if (!c) {
                  n = null;
                  break t;
                }
                if (n = We(n.nextSibling), n === null) {
                  n = null;
                  break t;
                }
              }
              c = n.data, n = c === "F!" || c === "F" ? n : null;
            }
            if (n) {
              _ = We(n.nextSibling), l = n.data === "F!";
              break e;
            }
          }
          ea(l);
        }
        l = !1;
      }
      l && (t = a[0]);
    }
  }
  return a = Qe(), a.memoizedState = a.baseState = t, l = {
    pending: null,
    lanes: 0,
    dispatch: null,
    lastRenderedReducer: c0,
    lastRenderedState: t
  }, a.queue = l, a = E0.bind(null, S, l), l.dispatch = a, l = Fs(!1), c = Uf.bind(null, S, !1, l.queue), l = Qe(), n = {
    state: t,
    dispatch: null,
    action: e,
    pending: null
  }, l.queue = n, a = jh.bind(null, S, n, c, a), n.dispatch = a, l.memoizedState = e, [t, a, !1];
}
function s1(e) {
  var t = ae();
  return r0(t, k, e);
}
function r0(e, t, a) {
  if (t = Cf(e, t, c0)[0], e = Pc(Bt)[0], typeof t === "object" && t !== null && typeof t.then === "function") try {
    var l = Tn(t);
  } catch (r) {
    if (r === Yl) throw Br;
    throw r;
  } else l = t;
  t = ae();
  var n = t.queue,
    c = n.dispatch;
  return a !== t.memoizedState && (S.flags |= 2048, hl(9, {
    destroy: void 0
  }, kh.bind(null, n, a), null)), [l, c, e];
}
function kh(e, t) {
  __tunnel.setUrlProp(e, "action", t);
}
function f1(e) {
  var t = ae(),
    a = k;
  if (a !== null) return r0(t, a, e);
  ae(), t = t.memoizedState, a = ae();
  var l = a.queue.dispatch;
  return a.memoizedState = e, [t, l, !1];
}
function hl(e, t, a, l) {
  return e = {
    tag: e,
    create: a,
    deps: l,
    inst: t,
    next: null
  }, t = S.updateQueue, t === null && (t = Cr(), S.updateQueue = t), a = t.lastEffect, a === null ? t.lastEffect = e.next = e : (l = a.next, a.next = e, e.next = l, t.lastEffect = e), e;
}
function i0() {
  return ae().memoizedState;
}
function vc(e, t, a, l) {
  var n = Qe();
  S.flags |= e, n.memoizedState = hl(1 | t, {
    destroy: void 0
  }, a, l === void 0 ? null : l);
}
function Xr(e, t, a, l) {
  var n = ae();
  l = l === void 0 ? null : l;
  var c = n.memoizedState.inst;
  k !== null && l !== null && Yf(l, k.memoizedState.deps) ? n.memoizedState = hl(t, c, a, l) : (S.flags |= e, n.memoizedState = hl(1 | t, c, a, l));
}
function u1(e, t) {
  vc(8390656, 8, e, t);
}
function Ff(e, t) {
  Xr(2048, 8, e, t);
}
function Ah(e) {
  S.flags |= 4;
  var t = S.updateQueue;
  if (t === null) t = Cr(), S.updateQueue = t, t.events = [e];else {
    var a = t.events;
    a === null ? t.events = [e] : a.push(e);
  }
}
function s0(e) {
  var t = ae().memoizedState;
  return Ah({
    ref: t,
    nextImpl: e
  }), function () {
    if ((v & 2) !== 0) throw Error(Q(440));
    return t.impl.apply(void 0, arguments);
  };
}
function f0(e, t) {
  return Xr(4, 2, e, t);
}
function u0(e, t) {
  return Xr(4, 4, e, t);
}
function o0(e, t) {
  if (typeof t === "function") {
    e = e();
    var a = t(e);
    return function () {
      typeof a === "function" ? a() : t(null);
    };
  }
  if (t !== null && t !== void 0) return e = e(), t.current = e, function () {
    t.current = null;
  };
}
function d0(e, t, a) {
  a = a !== null && a !== void 0 ? a.concat([e]) : null, Xr(4, 4, o0.bind(null, t, e), a);
}
function Xf() {}
function b0(e, t) {
  var a = ae();
  t = t === void 0 ? null : t;
  var l = a.memoizedState;
  if (t !== null && Yf(t, l[1])) return l[0];
  return a.memoizedState = [e, t], e;
}
function p0(e, t) {
  var a = ae();
  t = t === void 0 ? null : t;
  var l = a.memoizedState;
  if (t !== null && Yf(t, l[1])) return l[0];
  if (l = e(), La) {
    Mt(!0);
    try {
      e();
    } finally {
      Mt(!1);
    }
  }
  return a.memoizedState = [l, t], l;
}
function Sf(e, t, a) {
  if (a === void 0 || (Rt & 1073741824) !== 0 && (T & 261930) === 0) return e.memoizedState = t;
  return e.memoizedState = a, e = z0(), S.lanes |= e, aa |= e, a;
}
function h0(e, t, a, l) {
  if (Te(a, t)) return a;
  if (pl.current !== null) return e = Sf(e, a, l), Te(e, t) || (re = !0), e;
  if ((Rt & 42) === 0 || (Rt & 1073741824) !== 0 && (T & 261930) === 0) return re = !0, e.memoizedState = a;
  return e = z0(), S.lanes |= e, aa |= e, t;
}
function q0(e, t, a, l, n) {
  var c = N.p;
  N.p = c !== 0 && 8 > c ? c : 8;
  var r = F.T,
    i = {};
  F.T = i, Uf(e, !1, t, a);
  try {
    var s = n(),
      o = F.S;
    if (o !== null && o(i, s), s !== null && typeof s === "object" && typeof s.then === "function") {
      var p = $h(s, l);
      sn(e, t, p, Ze(e));
    } else sn(e, t, l, Ze(e));
  } catch (y) {
    sn(e, t, {
      then: function () {},
      status: "rejected",
      reason: y
    }, Ze());
  } finally {
    N.p = c, r !== null && i.types !== null && (r.types = i.types), F.T = r;
  }
}
function Hh() {}
function Ss(e, t, a, l) {
  if (e.tag !== 5) throw Error(Q(476));
  var n = y0(e).queue;
  q0(e, n, t, qa, a === null ? Hh : function () {
    return g0(e), a(l);
  });
}
function y0(e) {
  var t = e.memoizedState;
  if (t !== null) return t;
  t = {
    memoizedState: qa,
    baseState: qa,
    baseQueue: null,
    queue: {
      pending: null,
      lanes: 0,
      dispatch: null,
      lastRenderedReducer: Bt,
      lastRenderedState: qa
    },
    next: null
  };
  var a = {};
  return t.next = {
    memoizedState: a,
    baseState: a,
    baseQueue: null,
    queue: {
      pending: null,
      lanes: 0,
      dispatch: null,
      lastRenderedReducer: Bt,
      lastRenderedState: a
    },
    next: null
  }, e.memoizedState = t, e = e.alternate, e !== null && (e.memoizedState = t), t;
}
function g0(e) {
  var t = y0(e);
  t.next === null && (t = e.alternate.memoizedState), sn(e, t.next.queue, {}, Ze());
}
function Kf() {
  return he(Jn);
}
function m0() {
  return ae().memoizedState;
}
function Q0() {
  return ae().memoizedState;
}
function Zh(e) {
  for (var t = e.return; t !== null;) {
    switch (t.tag) {
      case 24:
      case 3:
        var a = Ze();
        e = Qa(a);
        var l = Ea(t, e, a);
        l !== null && (Je(l, t, a), nn(l, t, a)), t = {
          cache: gf()
        }, e.payload = t;
        return;
    }
    t = t.return;
  }
}
function Wh(e, t, a) {
  var l = Ze();
  a = {
    lane: l,
    revertLane: 0,
    gesture: null,
    action: a,
    hasEagerState: !1,
    eagerState: null,
    next: null
  }, Sr(e) ? x0(t, a) : (a = pf(e, t, a, l), a !== null && (Je(a, e, l), Y0(a, t, l)));
}
function E0(e, t, a) {
  var l = Ze();
  sn(e, t, a, l);
}
function sn(e, t, a, l) {
  var n = {
    lane: l,
    revertLane: 0,
    gesture: null,
    action: a,
    hasEagerState: !1,
    eagerState: null,
    next: null
  };
  if (Sr(e)) x0(t, n);else {
    var c = e.alternate;
    if (e.lanes === 0 && (c === null || c.lanes === 0) && (c = t.lastRenderedReducer, c !== null)) try {
      var r = t.lastRenderedState,
        i = c(r, a);
      if (n.hasEagerState = !0, n.eagerState = i, Te(i, r)) return Rr(e, t, n, 0), A === null && Lr(), !1;
    } catch (s) {} finally {}
    if (a = pf(e, t, n, l), a !== null) return Je(a, e, l), Y0(a, t, l), !0;
  }
  return !1;
}
function Uf(e, t, a, l) {
  if (l = {
    lane: 2,
    revertLane: jf(),
    gesture: null,
    action: l,
    hasEagerState: !1,
    eagerState: null,
    next: null
  }, Sr(e)) {
    if (t) throw Error(Q(479));
  } else t = pf(e, a, l, 2), t !== null && Je(t, e, 2);
}
function Sr(e) {
  var t = e.alternate;
  return e === S || t !== null && t === S;
}
function x0(e, t) {
  sl = nr = !0;
  var a = e.pending;
  a === null ? t.next = t : (t.next = a.next, a.next = t), e.pending = t;
}
function Y0(e, t, a) {
  if ((a & 4194048) !== 0) {
    var l = t.lanes;
    l &= e.pendingLanes, a |= l, t.lanes = a, id(e, a);
  }
}
var xn = {
  readContext: he,
  use: Fr,
  useCallback: z,
  useContext: z,
  useEffect: z,
  useImperativeHandle: z,
  useLayoutEffect: z,
  useInsertionEffect: z,
  useMemo: z,
  useReducer: z,
  useRef: z,
  useState: z,
  useDebugValue: z,
  useDeferredValue: z,
  useTransition: z,
  useSyncExternalStore: z,
  useId: z,
  useHostTransitionStatus: z,
  useFormState: z,
  useActionState: z,
  useOptimistic: z,
  useMemoCache: z,
  useCacheRefresh: z
};
xn.useEffectEvent = z;
var D0 = {
    readContext: he,
    use: Fr,
    useCallback: function (e, t) {
      return Qe().memoizedState = [e, t === void 0 ? null : t], e;
    },
    useContext: he,
    useEffect: u1,
    useImperativeHandle: function (e, t, a) {
      a = a !== null && a !== void 0 ? a.concat([e]) : null, vc(4194308, 4, o0.bind(null, t, e), a);
    },
    useLayoutEffect: function (e, t) {
      return vc(4194308, 4, e, t);
    },
    useInsertionEffect: function (e, t) {
      vc(4, 2, e, t);
    },
    useMemo: function (e, t) {
      var a = Qe();
      t = t === void 0 ? null : t;
      var l = e();
      if (La) {
        Mt(!0);
        try {
          e();
        } finally {
          Mt(!1);
        }
      }
      return a.memoizedState = [l, t], l;
    },
    useReducer: function (e, t, a) {
      var l = Qe();
      if (a !== void 0) {
        var n = a(t);
        if (La) {
          Mt(!0);
          try {
            a(t);
          } finally {
            Mt(!1);
          }
        }
      } else n = t;
      return l.memoizedState = l.baseState = n, e = {
        pending: null,
        lanes: 0,
        dispatch: null,
        lastRenderedReducer: e,
        lastRenderedState: n
      }, l.queue = e, e = e.dispatch = Wh.bind(null, S, e), [l.memoizedState, e];
    },
    useRef: function (e) {
      var t = Qe();
      return e = {
        current: e
      }, t.memoizedState = e;
    },
    useState: function (e) {
      e = Fs(e);
      var t = e.queue,
        a = E0.bind(null, S, t);
      return t.dispatch = a, [e.memoizedState, a];
    },
    useDebugValue: Xf,
    useDeferredValue: function (e, t) {
      var a = Qe();
      return Sf(a, e, t);
    },
    useTransition: function () {
      var e = Fs(!1);
      return e = q0.bind(null, S, e.queue, !0, !1), Qe().memoizedState = e, [!1, e];
    },
    useSyncExternalStore: function (e, t, a) {
      var l = S,
        n = Qe();
      if (G) {
        if (a === void 0) throw Error(Q(407));
        a = a();
      } else {
        if (a = t(), A === null) throw Error(Q(349));
        (T & 127) !== 0 || Od(l, t, a);
      }
      n.memoizedState = a;
      var c = {
        value: a,
        getSnapshot: t
      };
      return n.queue = c, u1(zd.bind(null, l, c, e), [e]), l.flags |= 2048, hl(9, {
        destroy: void 0
      }, Id.bind(null, l, c, a, t), null), a;
    },
    useId: function () {
      var e = Qe(),
        t = A.identifierPrefix;
      if (G) {
        var a = rt,
          l = ct;
        a = (l & ~(1 << 32 - Ue(l) - 1)).toString(32) + a, t = "_" + t + "R_" + a, a = cr++, 0 < a && (t += "H" + a.toString(32)), t += "_";
      } else a = Mh++, t = "_" + t + "r_" + a.toString(32) + "_";
      return e.memoizedState = t;
    },
    useHostTransitionStatus: Kf,
    useFormState: i1,
    useActionState: i1,
    useOptimistic: function (e) {
      var t = Qe();
      t.memoizedState = t.baseState = e;
      var a = {
        pending: null,
        lanes: 0,
        dispatch: null,
        lastRenderedReducer: null,
        lastRenderedState: null
      };
      return t.queue = a, t = Uf.bind(null, S, !0, a), a.dispatch = t, [e, t];
    },
    useMemoCache: Bf,
    useCacheRefresh: function () {
      return Qe().memoizedState = Zh.bind(null, S);
    },
    useEffectEvent: function (e) {
      var t = Qe(),
        a = {
          impl: e
        };
      return t.memoizedState = a, function () {
        if ((v & 2) !== 0) throw Error(Q(440));
        return a.impl.apply(void 0, arguments);
      };
    }
  },
  Tf = {
    readContext: he,
    use: Fr,
    useCallback: b0,
    useContext: he,
    useEffect: Ff,
    useImperativeHandle: d0,
    useInsertionEffect: f0,
    useLayoutEffect: u0,
    useMemo: p0,
    useReducer: Pc,
    useRef: i0,
    useState: function () {
      return Pc(Bt);
    },
    useDebugValue: Xf,
    useDeferredValue: function (e, t) {
      var a = ae();
      return h0(a, k.memoizedState, e, t);
    },
    useTransition: function () {
      var e = Pc(Bt)[0],
        t = ae().memoizedState;
      return [typeof e === "boolean" ? e : Tn(e), t];
    },
    useSyncExternalStore: _d,
    useId: m0,
    useHostTransitionStatus: Kf,
    useFormState: s1,
    useActionState: s1,
    useOptimistic: function (e, t) {
      var a = ae();
      return a0(a, k, e, t);
    },
    useMemoCache: Bf,
    useCacheRefresh: Q0
  };
Tf.useEffectEvent = s0;
var J0 = {
  readContext: he,
  use: Fr,
  useCallback: b0,
  useContext: he,
  useEffect: Ff,
  useImperativeHandle: d0,
  useInsertionEffect: f0,
  useLayoutEffect: u0,
  useMemo: p0,
  useReducer: $i,
  useRef: i0,
  useState: function () {
    return $i(Bt);
  },
  useDebugValue: Xf,
  useDeferredValue: function (e, t) {
    var a = ae();
    return k === null ? Sf(a, e, t) : h0(a, k.memoizedState, e, t);
  },
  useTransition: function () {
    var e = $i(Bt)[0],
      t = ae().memoizedState;
    return [typeof e === "boolean" ? e : Tn(e), t];
  },
  useSyncExternalStore: _d,
  useId: m0,
  useHostTransitionStatus: Kf,
  useFormState: f1,
  useActionState: f1,
  useOptimistic: function (e, t) {
    var a = ae();
    if (k !== null) return a0(a, k, e, t);
    return a.baseState = e, [e, a.queue.dispatch];
  },
  useMemoCache: Bf,
  useCacheRefresh: Q0
};
J0.useEffectEvent = s0;
function Mi(e, t, a, l) {
  t = e.memoizedState, a = a(l, t), a = a === null || a === void 0 ? t : O({}, t, a), e.memoizedState = a, e.lanes === 0 && (e.updateQueue.baseState = a);
}
var Ks = {
  enqueueSetState: function (e, t, a) {
    e = e._reactInternals;
    var l = Ze(),
      n = Qa(l);
    n.payload = t, a !== void 0 && a !== null && (n.callback = a), t = Ea(e, n, l), t !== null && (Je(t, e, l), nn(t, e, l));
  },
  enqueueReplaceState: function (e, t, a) {
    e = e._reactInternals;
    var l = Ze(),
      n = Qa(l);
    n.tag = 1, n.payload = t, a !== void 0 && a !== null && (n.callback = a), t = Ea(e, n, l), t !== null && (Je(t, e, l), nn(t, e, l));
  },
  enqueueForceUpdate: function (e, t) {
    e = e._reactInternals;
    var a = Ze(),
      l = Qa(a);
    l.tag = 2, t !== void 0 && t !== null && (l.callback = t), t = Ea(e, l, a), t !== null && (Je(t, e, a), nn(t, e, a));
  }
};
function o1(e, t, a, l, n, c, r) {
  return e = e.stateNode, typeof e.shouldComponentUpdate === "function" ? e.shouldComponentUpdate(l, c, r) : t.prototype && t.prototype.isPureReactComponent ? !yn(a, l) || !yn(n, c) : !0;
}
function d1(e, t, a, l) {
  e = t.state, typeof t.componentWillReceiveProps === "function" && t.componentWillReceiveProps(a, l), typeof t.UNSAFE_componentWillReceiveProps === "function" && t.UNSAFE_componentWillReceiveProps(a, l), t.state !== e && Ks.enqueueReplaceState(t, t.state, null);
}
function Ra(e, t) {
  var a = t;
  if ("ref" in t) {
    a = {};
    for (var l in t) l !== "ref" && (a[l] = t[l]);
  }
  if (e = e.defaultProps) {
    a === t && (a = O({}, a));
    for (var n in e) a[n] === void 0 && (a[n] = e[n]);
  }
  return a;
}
function wh(e) {
  Oc(e);
}
function _h(e) {
  console.error(e);
}
function Oh(e) {
  Oc(e);
}
function rr(e, t) {
  try {
    var a = e.onUncaughtError;
    a(t.value, {
      componentStack: t.stack
    });
  } catch (l) {
    setTimeout(function () {
      throw l;
    });
  }
}
function b1(e, t, a) {
  try {
    var l = e.onCaughtError;
    l(a.value, {
      componentStack: a.stack,
      errorBoundary: t.tag === 1 ? t.stateNode : null
    });
  } catch (n) {
    setTimeout(function () {
      throw n;
    });
  }
}
function Us(e, t, a) {
  return a = Qa(a), a.tag = 3, a.payload = {
    element: null
  }, a.callback = function () {
    rr(e, t);
  }, a;
}
function L0(e) {
  return e = Qa(e), e.tag = 3, e;
}
function R0(e, t, a, l) {
  var n = a.type.getDerivedStateFromError;
  if (typeof n === "function") {
    var c = l.value;
    e.payload = function () {
      return n(c);
    }, e.callback = function () {
      b1(t, a, l);
    };
  }
  var r = a.stateNode;
  r !== null && typeof r.componentDidCatch === "function" && (e.callback = function () {
    b1(t, a, l), typeof n !== "function" && (Wt === null ? Wt = new Set([this]) : Wt.add(this));
    var i = l.stack;
    this.componentDidCatch(l.value, {
      componentStack: i !== null ? i : ""
    });
  });
}
function Ih(e, t, a, l, n) {
  if (a.flags |= 32768, l !== null && typeof l === "object" && typeof l.then === "function") {
    if (t = a.alternate, t !== null && xl(t, a, n, !0), a = Ge.current, a !== null) {
      switch (a.tag) {
        case 31:
        case 13:
          return He === null ? or() : a.alternate === null && ee === 0 && (ee = 3), a.flags &= -257, a.flags |= 65536, a.lanes = n, l === tr ? a.flags |= 16384 : (t = a.updateQueue, t === null ? a.updateQueue = new Set([l]) : t.add(l), Ii(e, l, n)), !1;
        case 22:
          return a.flags |= 65536, l === tr ? a.flags |= 16384 : (t = a.updateQueue, t === null ? (t = {
            transitions: null,
            markerInstances: null,
            retryQueue: new Set([l])
          }, a.updateQueue = t) : (a = t.retryQueue, a === null ? t.retryQueue = new Set([l]) : a.add(l)), Ii(e, l, n)), !1;
      }
      throw Error(Q(435, a.tag));
    }
    return Ii(e, l, n), or(), !1;
  }
  if (G) return t = Ge.current, t !== null ? ((t.flags & 65536) === 0 && (t.flags |= 256), t.flags |= 65536, t.lanes = n, l !== Es && (e = Error(Q(422), {
    cause: l
  }), mn(ke(e, a)))) : (l !== Es && (t = Error(Q(423), {
    cause: l
  }), mn(ke(t, a))), e = e.current.alternate, e.flags |= 65536, n &= -n, e.lanes |= n, l = ke(l, a), n = Us(e.stateNode, l, n), Ni(e, n), ee !== 4 && (ee = 2)), !1;
  var c = Error(Q(520), {
    cause: l
  });
  if (c = ke(c, a), on === null ? on = [c] : on.push(c), ee !== 4 && (ee = 2), t === null) return !0;
  l = ke(l, a), a = t;
  do {
    switch (a.tag) {
      case 3:
        return a.flags |= 65536, e = n & -n, a.lanes |= e, e = Us(a.stateNode, l, e), Ni(a, e), !1;
      case 1:
        if (t = a.type, c = a.stateNode, (a.flags & 128) === 0 && (typeof t.getDerivedStateFromError === "function" || c !== null && typeof c.componentDidCatch === "function" && (Wt === null || !Wt.has(c)))) return a.flags |= 65536, n &= -n, a.lanes |= n, n = L0(n), R0(n, e, a, l), Ni(a, n), !1;
    }
    a = a.return;
  } while (a !== null);
  return !1;
}
var Gf = Error(Q(461)),
  re = !1;
function de(e, t, a, l) {
  t.child = e === null ? kd(t, null, a, l) : Ja(t, e.child, a, l);
}
function p1(e, t, a, l, n) {
  a = a.render;
  var c = t.ref;
  if ("ref" in l) {
    var r = {};
    for (var i in l) i !== "ref" && (r[i] = l[i]);
  } else r = l;
  if (Da(t), l = Df(e, t, a, r, c, n), i = Jf(), e !== null && !re) return Lf(e, t, n), Ct(e, t, n);
  return G && i && qf(t), t.flags |= 1, de(e, t, l, n), t.child;
}
function h1(e, t, a, l, n) {
  if (e === null) {
    var c = a.type;
    if (typeof c === "function" && !hf(c) && c.defaultProps === void 0 && a.compare === null) return t.tag = 15, t.type = c, B0(e, t, c, l, n);
    return e = Tc(a.type, null, l, t, t.mode, n), e.ref = t.ref, e.return = t, t.child = e;
  }
  if (c = e.child, !Pf(e, n)) {
    var r = c.memoizedProps;
    if (a = a.compare, a = a !== null ? a : yn, a(r, l) && e.ref === t.ref) return Ct(e, t, n);
  }
  return t.flags |= 1, e = Yt(c, l), e.ref = t.ref, e.return = t, t.child = e;
}
function B0(e, t, a, l, n) {
  if (e !== null) {
    var c = e.memoizedProps;
    if (yn(c, l) && e.ref === t.ref) if (re = !1, t.pendingProps = l = c, Pf(e, n)) (e.flags & 131072) !== 0 && (re = !0);else return t.lanes = e.lanes, Ct(e, t, n);
  }
  return Ts(e, t, a, l, n);
}
function C0(e, t, a, l) {
  var n = l.children,
    c = e !== null ? e.memoizedState : null;
  if (e === null && t.stateNode === null && (t.stateNode = {
    _visibility: 1,
    _pendingMarkers: null,
    _retryCache: null,
    _transitions: null
  }), l.mode === "hidden") {
    if ((t.flags & 128) !== 0) {
      if (c = c !== null ? c.baseLanes | a : a, e !== null) {
        l = t.child = e.child;
        for (n = 0; l !== null;) n = n | l.lanes | l.childLanes, l = l.sibling;
        l = n & ~c;
      } else l = 0, t.child = null;
      return q1(e, t, c, a, l);
    }
    if ((a & 536870912) !== 0) t.memoizedState = {
      baseLanes: 0,
      cachePool: null
    }, e !== null && Gc(t, c !== null ? c.cachePool : null), c !== null ? n1(t, c) : Bs(), Zd(t);else return l = t.lanes = 536870912, q1(e, t, c !== null ? c.baseLanes | a : a, a, l);
  } else c !== null ? (Gc(t, c.cachePool), n1(t, c), Nt(t), t.memoizedState = null) : (e !== null && Gc(t, null), Bs(), Nt(t));
  return de(e, t, n, a), t.child;
}
function _l(e, t) {
  return e !== null && e.tag === 22 || t.stateNode !== null || (t.stateNode = {
    _visibility: 1,
    _pendingMarkers: null,
    _retryCache: null,
    _transitions: null
  }), t.sibling;
}
function q1(e, t, a, l, n) {
  var c = mf();
  return c = c === null ? null : {
    parent: ce._currentValue,
    pool: c
  }, t.memoizedState = {
    baseLanes: a,
    cachePool: c
  }, e !== null && Gc(t, null), Bs(), Zd(t), e !== null && xl(e, t, l, !0), t.childLanes = n, null;
}
function Nc(e, t) {
  return t = ir({
    mode: t.mode,
    children: t.children
  }, e.mode), t.ref = e.ref, e.child = t, t.return = e, t;
}
function y1(e, t, a) {
  return Ja(t, e.child, null, a), e = Nc(t, t.pendingProps), e.flags |= 2, Ce(t), t.memoizedState = null, e;
}
function zh(e, t, a) {
  var l = t.pendingProps,
    n = (t.flags & 128) !== 0;
  if (t.flags &= -129, e === null) {
    if (G) {
      if (l.mode === "hidden") return e = Nc(t, l), t.lanes = 536870912, _l(null, e);
      if (Cs(t), (e = _) ? (e = xb(e, Ae), e = e !== null && e.data === "&" ? e : null, e !== null && (t.memoizedState = {
        dehydrated: e,
        treeContext: zt !== null ? {
          id: ct,
          overflow: rt
        } : null,
        retryLane: 536870912,
        hydrationErrors: null
      }, a = Pd(e), a.return = t, t.child = a, pe = t, _ = null)) : e = null, e === null) throw ea(t);
      return t.lanes = 536870912, null;
    }
    return Nc(t, l);
  }
  var c = e.memoizedState;
  if (c !== null) {
    var r = c.dehydrated;
    if (Cs(t), n) {
      if (t.flags & 256) t.flags &= -257, t = y1(e, t, a);else if (t.memoizedState !== null) t.child = e.child, t.flags |= 128, t = null;else throw Error(Q(558));
    } else if (re || xl(e, t, a, !1), n = (a & e.childLanes) !== 0, re || n) {
      if (l = A, l !== null && (r = sd(l, a), r !== 0 && r !== c.retryLane)) throw c.retryLane = r, Xa(e, r), Je(l, e, r), Gf;
      or(), t = y1(e, t, a);
    } else e = c.treeContext, _ = We(r.nextSibling), pe = t, G = !0, Zt = null, Ae = !1, e !== null && Nd(t, e), t = Nc(t, l), t.flags |= 4096;
    return t;
  }
  return e = Yt(e.child, {
    mode: l.mode,
    children: l.children
  }), e.ref = t.ref, t.child = e, e.return = t, e;
}
function $c(e, t) {
  var a = t.ref;
  if (a === null) e !== null && e.ref !== null && (t.flags |= 4194816);else {
    if (typeof a !== "function" && typeof a !== "object") throw Error(Q(284));
    if (e === null || e.ref !== a) t.flags |= 4194816;
  }
}
function Ts(e, t, a, l, n) {
  if (Da(t), a = Df(e, t, a, l, void 0, n), l = Jf(), e !== null && !re) return Lf(e, t, n), Ct(e, t, n);
  return G && l && qf(t), t.flags |= 1, de(e, t, a, n), t.child;
}
function g1(e, t, a, l, n, c) {
  if (Da(t), t.updateQueue = null, a = wd(t, l, a, n), Wd(e), l = Jf(), e !== null && !re) return Lf(e, t, c), Ct(e, t, c);
  return G && l && qf(t), t.flags |= 1, de(e, t, a, c), t.child;
}
function m1(e, t, a, l, n) {
  if (Da(t), t.stateNode === null) {
    var c = za,
      r = a.contextType;
    typeof r === "object" && r !== null && (c = he(r)), c = new a(l, c), t.memoizedState = c.state !== null && c.state !== void 0 ? c.state : null, c.updater = Ks, t.stateNode = c, c._reactInternals = t, c = t.stateNode, c.props = l, c.state = t.memoizedState, c.refs = {}, Ef(t), r = a.contextType, c.context = typeof r === "object" && r !== null ? he(r) : za, c.state = t.memoizedState, r = a.getDerivedStateFromProps, typeof r === "function" && (Mi(t, a, r, l), c.state = t.memoizedState), typeof a.getDerivedStateFromProps === "function" || typeof c.getSnapshotBeforeUpdate === "function" || typeof c.UNSAFE_componentWillMount !== "function" && typeof c.componentWillMount !== "function" || (r = c.state, typeof c.componentWillMount === "function" && c.componentWillMount(), typeof c.UNSAFE_componentWillMount === "function" && c.UNSAFE_componentWillMount(), r !== c.state && Ks.enqueueReplaceState(c, c.state, null), rn(t, l, c, n), cn(), c.state = t.memoizedState), typeof c.componentDidMount === "function" && (t.flags |= 4194308), l = !0;
  } else if (e === null) {
    c = t.stateNode;
    var i = t.memoizedProps,
      s = Ra(a, i);
    c.props = s;
    var o = c.context,
      p = a.contextType;
    r = za, typeof p === "object" && p !== null && (r = he(p));
    var y = a.getDerivedStateFromProps;
    p = typeof y === "function" || typeof c.getSnapshotBeforeUpdate === "function", i = t.pendingProps !== i, p || typeof c.UNSAFE_componentWillReceiveProps !== "function" && typeof c.componentWillReceiveProps !== "function" || (i || o !== r) && d1(t, c, l, r), Gt = !1;
    var b = t.memoizedState;
    c.state = b, rn(t, l, c, n), cn(), o = t.memoizedState, i || b !== o || Gt ? (typeof y === "function" && (Mi(t, a, y, l), o = t.memoizedState), (s = Gt || o1(t, a, s, l, b, o, r)) ? (p || typeof c.UNSAFE_componentWillMount !== "function" && typeof c.componentWillMount !== "function" || (typeof c.componentWillMount === "function" && c.componentWillMount(), typeof c.UNSAFE_componentWillMount === "function" && c.UNSAFE_componentWillMount()), typeof c.componentDidMount === "function" && (t.flags |= 4194308)) : (typeof c.componentDidMount === "function" && (t.flags |= 4194308), t.memoizedProps = l, t.memoizedState = o), c.props = l, c.state = o, c.context = r, l = s) : (typeof c.componentDidMount === "function" && (t.flags |= 4194308), l = !1);
  } else {
    c = t.stateNode, Ls(e, t), r = t.memoizedProps, p = Ra(a, r), c.props = p, y = t.pendingProps, b = c.context, o = a.contextType, s = za, typeof o === "object" && o !== null && (s = he(o)), i = a.getDerivedStateFromProps, (o = typeof i === "function" || typeof c.getSnapshotBeforeUpdate === "function") || typeof c.UNSAFE_componentWillReceiveProps !== "function" && typeof c.componentWillReceiveProps !== "function" || (r !== y || b !== s) && d1(t, c, l, s), Gt = !1, b = t.memoizedState, c.state = b, rn(t, l, c, n), cn();
    var q = t.memoizedState;
    r !== y || b !== q || Gt || e !== null && e.dependencies !== null && er(e.dependencies) ? (typeof i === "function" && (Mi(t, a, i, l), q = t.memoizedState), (p = Gt || o1(t, a, p, l, b, q, s) || e !== null && e.dependencies !== null && er(e.dependencies)) ? (o || typeof c.UNSAFE_componentWillUpdate !== "function" && typeof c.componentWillUpdate !== "function" || (typeof c.componentWillUpdate === "function" && c.componentWillUpdate(l, q, s), typeof c.UNSAFE_componentWillUpdate === "function" && c.UNSAFE_componentWillUpdate(l, q, s)), typeof c.componentDidUpdate === "function" && (t.flags |= 4), typeof c.getSnapshotBeforeUpdate === "function" && (t.flags |= 1024)) : (typeof c.componentDidUpdate !== "function" || r === e.memoizedProps && b === e.memoizedState || (t.flags |= 4), typeof c.getSnapshotBeforeUpdate !== "function" || r === e.memoizedProps && b === e.memoizedState || (t.flags |= 1024), t.memoizedProps = l, t.memoizedState = q), c.props = l, c.state = q, c.context = s, l = p) : (typeof c.componentDidUpdate !== "function" || r === e.memoizedProps && b === e.memoizedState || (t.flags |= 4), typeof c.getSnapshotBeforeUpdate !== "function" || r === e.memoizedProps && b === e.memoizedState || (t.flags |= 1024), l = !1);
  }
  return c = l, $c(e, t), l = (t.flags & 128) !== 0, c || l ? (c = t.stateNode, a = l && typeof a.getDerivedStateFromError !== "function" ? null : c.render(), t.flags |= 1, e !== null && l ? (t.child = Ja(t, e.child, null, n), t.child = Ja(t, null, a, n)) : de(e, t, a, n), t.memoizedState = c.state, e = t.child) : e = Ct(e, t, n), e;
}
function Q1(e, t, a, l) {
  return Ya(), t.flags |= 256, de(e, t, a, l), t.child;
}
var Vi = {
  dehydrated: null,
  treeContext: null,
  retryLane: 0,
  hydrationErrors: null
};
function ji(e) {
  return {
    baseLanes: e,
    cachePool: Md()
  };
}
function ki(e, t, a) {
  return e = e !== null ? e.childLanes & ~a : 0, t && (e |= Xe), e;
}
function F0(e, t, a) {
  var l = t.pendingProps,
    n = !1,
    c = (t.flags & 128) !== 0,
    r;
  if ((r = c) || (r = e !== null && e.memoizedState === null ? !1 : (te.current & 2) !== 0), r && (n = !0, t.flags &= -129), r = (t.flags & 32) !== 0, t.flags &= -33, e === null) {
    if (G) {
      if (n ? vt(t) : Nt(t), (e = _) ? (e = xb(e, Ae), e = e !== null && e.data !== "&" ? e : null, e !== null && (t.memoizedState = {
        dehydrated: e,
        treeContext: zt !== null ? {
          id: ct,
          overflow: rt
        } : null,
        retryLane: 536870912,
        hydrationErrors: null
      }, a = Pd(e), a.return = t, t.child = a, pe = t, _ = null)) : e = null, e === null) throw ea(t);
      return Os(e) ? t.lanes = 32 : t.lanes = 536870912, null;
    }
    var i = l.children;
    if (l = l.fallback, n) return Nt(t), n = t.mode, i = ir({
      mode: "hidden",
      children: i
    }, n), l = ya(l, n, a, null), i.return = t, l.return = t, i.sibling = l, t.child = i, l = t.child, l.memoizedState = ji(a), l.childLanes = ki(e, r, a), t.memoizedState = Vi, _l(null, l);
    return vt(t), Gs(t, i);
  }
  var s = e.memoizedState;
  if (s !== null && (i = s.dehydrated, i !== null)) {
    if (c) t.flags & 256 ? (vt(t), t.flags &= -257, t = Ai(e, t, a)) : t.memoizedState !== null ? (Nt(t), t.child = e.child, t.flags |= 128, t = null) : (Nt(t), i = l.fallback, n = t.mode, l = ir({
      mode: "visible",
      children: l.children
    }, n), i = ya(i, n, a, null), i.flags |= 2, l.return = t, i.return = t, l.sibling = i, t.child = l, Ja(t, e.child, null, a), l = t.child, l.memoizedState = ji(a), l.childLanes = ki(e, r, a), t.memoizedState = Vi, t = _l(null, l));else if (vt(t), Os(i)) {
      if (r = i.nextSibling && i.nextSibling.dataset, r) var o = r.dgst;
      r = o, l = Error(Q(419)), l.stack = "", l.digest = r, mn({
        value: l,
        source: null,
        stack: null
      }), t = Ai(e, t, a);
    } else if (re || xl(e, t, a, !1), r = (a & e.childLanes) !== 0, re || r) {
      if (r = A, r !== null && (l = sd(r, a), l !== 0 && l !== s.retryLane)) throw s.retryLane = l, Xa(e, l), Je(r, e, l), Gf;
      _s(i) || or(), t = Ai(e, t, a);
    } else _s(i) ? (t.flags |= 192, t.child = e.child, t = null) : (e = s.treeContext, _ = We(i.nextSibling), pe = t, G = !0, Zt = null, Ae = !1, e !== null && Nd(t, e), t = Gs(t, l.children), t.flags |= 4096);
    return t;
  }
  if (n) return Nt(t), i = l.fallback, n = t.mode, s = e.child, o = s.sibling, l = Yt(s, {
    mode: "hidden",
    children: l.children
  }), l.subtreeFlags = s.subtreeFlags & 65011712, o !== null ? i = Yt(o, i) : (i = ya(i, n, a, null), i.flags |= 2), i.return = t, l.return = t, l.sibling = i, t.child = l, _l(null, l), l = t.child, i = e.child.memoizedState, i === null ? i = ji(a) : (n = i.cachePool, n !== null ? (s = ce._currentValue, n = n.parent !== s ? {
    parent: s,
    pool: s
  } : n) : n = Md(), i = {
    baseLanes: i.baseLanes | a,
    cachePool: n
  }), l.memoizedState = i, l.childLanes = ki(e, r, a), t.memoizedState = Vi, _l(e.child, l);
  return vt(t), a = e.child, e = a.sibling, a = Yt(a, {
    mode: "visible",
    children: l.children
  }), a.return = t, a.sibling = null, e !== null && (r = t.deletions, r === null ? (t.deletions = [e], t.flags |= 16) : r.push(e)), t.child = a, t.memoizedState = null, a;
}
function Gs(e, t) {
  return t = ir({
    mode: "visible",
    children: t
  }, e.mode), t.return = e, e.child = t;
}
function ir(e, t) {
  return e = Fe(22, e, null, t), e.lanes = 0, e;
}
function Ai(e, t, a) {
  return Ja(t, e.child, null, a), e = Gs(t, t.pendingProps.children), e.flags |= 2, t.memoizedState = null, e;
}
function E1(e, t, a) {
  e.lanes |= t;
  var l = e.alternate;
  l !== null && (l.lanes |= t), Ys(e.return, t, a);
}
function Hi(e, t, a, l, n, c) {
  var r = e.memoizedState;
  r === null ? e.memoizedState = {
    isBackwards: t,
    rendering: null,
    renderingStartTime: 0,
    last: l,
    tail: a,
    tailMode: n,
    treeForkCount: c
  } : (r.isBackwards = t, r.rendering = null, r.renderingStartTime = 0, r.last = l, r.tail = a, r.tailMode = n, r.treeForkCount = c);
}
function X0(e, t, a) {
  var l = t.pendingProps,
    n = l.revealOrder,
    c = l.tail;
  l = l.children;
  var r = te.current,
    i = (r & 2) !== 0;
  if (i ? (r = r & 1 | 2, t.flags |= 128) : r &= 1, Z(te, r), de(e, t, l, a), l = G ? gn : 0, !i && e !== null && (e.flags & 128) !== 0) e: for (e = t.child; e !== null;) {
    if (e.tag === 13) e.memoizedState !== null && E1(e, a, t);else if (e.tag === 19) E1(e, a, t);else if (e.child !== null) {
      e.child.return = e, e = e.child;
      continue;
    }
    if (e === t) break e;
    for (; e.sibling === null;) {
      if (e.return === null || e.return === t) break e;
      e = e.return;
    }
    e.sibling.return = e.return, e = e.sibling;
  }
  switch (n) {
    case "forwards":
      a = t.child;
      for (n = null; a !== null;) e = a.alternate, e !== null && lr(e) === null && (n = a), a = a.sibling;
      a = n, a === null ? (n = t.child, t.child = null) : (n = a.sibling, a.sibling = null), Hi(t, !1, n, a, c, l);
      break;
    case "backwards":
    case "unstable_legacy-backwards":
      a = null, n = t.child;
      for (t.child = null; n !== null;) {
        if (e = n.alternate, e !== null && lr(e) === null) {
          t.child = n;
          break;
        }
        e = n.sibling, n.sibling = a, a = n, n = e;
      }
      Hi(t, !0, a, null, c, l);
      break;
    case "together":
      Hi(t, !1, null, null, void 0, l);
      break;
    default:
      t.memoizedState = null;
  }
  return t.child;
}
function Ct(e, t, a) {
  if (e !== null && (t.dependencies = e.dependencies), aa |= t.lanes, (a & t.childLanes) === 0) if (e !== null) {
    if (xl(e, t, a, !1), (a & t.childLanes) === 0) return null;
  } else return null;
  if (e !== null && t.child !== e.child) throw Error(Q(153));
  if (t.child !== null) {
    e = t.child, a = Yt(e, e.pendingProps), t.child = a;
    for (a.return = t; e.sibling !== null;) e = e.sibling, a = a.sibling = Yt(e, e.pendingProps), a.return = t;
    a.sibling = null;
  }
  return t.child;
}
function Pf(e, t) {
  if ((e.lanes & t) !== 0) return !0;
  return e = e.dependencies, e !== null && er(e) ? !0 : !1;
}
function eq(e, t, a) {
  switch (t.tag) {
    case 3:
      Zc(t, t.stateNode.containerInfo), Pt(t, ce, e.memoizedState.cache), Ya();
      break;
    case 27:
    case 5:
      us(t);
      break;
    case 4:
      Zc(t, t.stateNode.containerInfo);
      break;
    case 10:
      Pt(t, t.type, t.memoizedProps.value);
      break;
    case 31:
      if (t.memoizedState !== null) return t.flags |= 128, Cs(t), null;
      break;
    case 13:
      var l = t.memoizedState;
      if (l !== null) {
        if (l.dehydrated !== null) return vt(t), t.flags |= 128, null;
        if ((a & t.child.childLanes) !== 0) return F0(e, t, a);
        return vt(t), e = Ct(e, t, a), e !== null ? e.sibling : null;
      }
      vt(t);
      break;
    case 19:
      var n = (e.flags & 128) !== 0;
      if (l = (a & t.childLanes) !== 0, l || (xl(e, t, a, !1), l = (a & t.childLanes) !== 0), n) {
        if (l) return X0(e, t, a);
        t.flags |= 128;
      }
      if (n = t.memoizedState, n !== null && (n.rendering = null, n.tail = null, n.lastEffect = null), Z(te, te.current), l) break;else return null;
    case 22:
      return t.lanes = 0, C0(e, t, a, t.pendingProps);
    case 24:
      Pt(t, ce, e.memoizedState.cache);
  }
  return Ct(e, t, a);
}
function S0(e, t, a) {
  if (e !== null) {
    if (e.memoizedProps !== t.pendingProps) re = !0;else {
      if (!Pf(e, a) && (t.flags & 128) === 0) return re = !1, eq(e, t, a);
      re = (e.flags & 131072) !== 0 ? !0 : !1;
    }
  } else re = !1, G && (t.flags & 1048576) !== 0 && vd(t, gn, t.index);
  switch (t.lanes = 0, t.tag) {
    case 16:
      e: {
        var l = t.pendingProps;
        if (e = pa(t.elementType), t.type = e, typeof e === "function") hf(e) ? (l = Ra(e, l), t.tag = 1, t = m1(null, t, e, l, a)) : (t.tag = 0, t = Ts(null, t, e, l, a));else {
          if (e !== void 0 && e !== null) {
            var n = e.$$typeof;
            if (n === tf) {
              t.tag = 11, t = p1(null, t, e, l, a);
              break e;
            } else if (n === af) {
              t.tag = 14, t = h1(null, t, e, l, a);
              break e;
            }
          }
          throw t = ss(e) || e, Error(Q(306, t, ""));
        }
      }
      return t;
    case 0:
      return Ts(e, t, t.type, t.pendingProps, a);
    case 1:
      return l = t.type, n = Ra(l, t.pendingProps), m1(e, t, l, n, a);
    case 3:
      e: {
        if (Zc(t, t.stateNode.containerInfo), e === null) throw Error(Q(387));
        l = t.pendingProps;
        var c = t.memoizedState;
        n = c.element, Ls(e, t), rn(t, l, null, a);
        var r = t.memoizedState;
        if (l = r.cache, Pt(t, ce, l), l !== c.cache && Ds(t, [ce], a, !0), cn(), l = r.element, c.isDehydrated) {
          if (c = {
            element: l,
            isDehydrated: !1,
            cache: r.cache
          }, t.updateQueue.baseState = c, t.memoizedState = c, t.flags & 256) {
            t = Q1(e, t, l, a);
            break e;
          } else if (l !== n) {
            n = ke(Error(Q(424)), t), mn(n), t = Q1(e, t, l, a);
            break e;
          } else {
            switch (e = t.stateNode.containerInfo, e.nodeType) {
              case 9:
                e = e.body;
                break;
              default:
                e = e.nodeName === "HTML" ? e.ownerDocument.body : e;
            }
            _ = We(e.firstChild), pe = t, G = !0, Zt = null, Ae = !0, a = kd(t, null, l, a);
            for (t.child = a; a;) a.flags = a.flags & -3 | 4096, a = a.sibling;
          }
        } else {
          if (Ya(), l === n) {
            t = Ct(e, t, a);
            break e;
          }
          de(e, t, l, a);
        }
        t = t.child;
      }
      return t;
    case 26:
      return $c(e, t), e === null ? (a = M1(t.type, null, t.pendingProps, null)) ? t.memoizedState = a : G || (a = t.type, e = t.pendingProps, l = hr(Ht.current).createElement(a), l[be] = t, l[Le] = e, qe(l, a, e), fe(l), t.stateNode = l) : t.memoizedState = M1(t.type, e.memoizedProps, t.pendingProps, e.memoizedState), null;
    case 27:
      return us(t), e === null && G && (l = t.stateNode = Yb(t.type, t.pendingProps, Ht.current), pe = t, Ae = !0, n = _, na(t.type) ? (Is = n, _ = We(l.firstChild)) : _ = n), de(e, t, t.pendingProps.children, a), $c(e, t), e === null && (t.flags |= 4194304), t.child;
    case 5:
      if (e === null && G) {
        if (n = l = _) l = Bq(l, t.type, t.pendingProps, Ae), l !== null ? (t.stateNode = l, pe = t, _ = We(l.firstChild), Ae = !1, n = !0) : n = !1;
        n || ea(t);
      }
      return us(t), n = t.type, c = t.pendingProps, r = e !== null ? e.memoizedProps : null, l = c.children, Ws(n, c) ? l = null : r !== null && Ws(n, r) && (t.flags |= 32), t.memoizedState !== null && (n = Df(e, t, Vh, null, null, a), Jn._currentValue = n), $c(e, t), de(e, t, l, a), t.child;
    case 6:
      if (e === null && G) {
        if (e = a = _) a = Cq(a, t.pendingProps, Ae), a !== null ? (t.stateNode = a, pe = t, _ = null, e = !0) : e = !1;
        e || ea(t);
      }
      return null;
    case 13:
      return F0(e, t, a);
    case 4:
      return Zc(t, t.stateNode.containerInfo), l = t.pendingProps, e === null ? t.child = Ja(t, null, l, a) : de(e, t, l, a), t.child;
    case 11:
      return p1(e, t, t.type, t.pendingProps, a);
    case 7:
      return de(e, t, t.pendingProps, a), t.child;
    case 8:
      return de(e, t, t.pendingProps.children, a), t.child;
    case 12:
      return de(e, t, t.pendingProps.children, a), t.child;
    case 10:
      return l = t.pendingProps, Pt(t, t.type, l.value), de(e, t, l.children, a), t.child;
    case 9:
      return n = t.type._context, l = t.pendingProps.children, Da(t), n = he(n), l = l(n), t.flags |= 1, de(e, t, l, a), t.child;
    case 14:
      return h1(e, t, t.type, t.pendingProps, a);
    case 15:
      return B0(e, t, t.type, t.pendingProps, a);
    case 19:
      return X0(e, t, a);
    case 31:
      return zh(e, t, a);
    case 22:
      return C0(e, t, a, t.pendingProps);
    case 24:
      return Da(t), l = he(ce), e === null ? (n = mf(), n === null && (n = A, c = gf(), n.pooledCache = c, c.refCount++, c !== null && (n.pooledCacheLanes |= a), n = c), t.memoizedState = {
        parent: l,
        cache: n
      }, Ef(t), Pt(t, ce, n)) : ((e.lanes & a) !== 0 && (Ls(e, t), rn(t, null, null, a), cn()), n = e.memoizedState, c = t.memoizedState, n.parent !== l ? (n = {
        parent: l,
        cache: l
      }, t.memoizedState = n, t.lanes === 0 && (t.memoizedState = t.updateQueue.baseState = n), Pt(t, ce, l)) : (l = c.cache, Pt(t, ce, l), l !== n.cache && Ds(t, [ce], a, !0))), de(e, t, t.pendingProps.children, a), t.child;
    case 29:
      throw t.pendingProps;
  }
  throw Error(Q(156, t.tag));
}
function pt(e) {
  e.flags |= 4;
}
function Zi(e, t, a, l, n) {
  if (t = (e.mode & 32) !== 0) t = !1;
  if (t) {
    if (e.flags |= 16777216, (n & 335544128) === n) if (e.stateNode.complete) e.flags |= 8192;else if (ab()) e.flags |= 8192;else throw ma = tr, Qf;
  } else e.flags &= -16777217;
}
function x1(e, t) {
  if (t.type !== "stylesheet" || (t.state.loading & 4) !== 0) e.flags &= -16777217;else if (e.flags |= 16777216, !Lb(t)) if (ab()) e.flags |= 8192;else throw ma = tr, Qf;
}
function Jc(e, t) {
  t !== null && (e.flags |= 4), e.flags & 16384 && (t = e.tag !== 22 ? cd() : 536870912, e.lanes |= t, ql |= t);
}
function Vl(e, t) {
  if (!G) switch (e.tailMode) {
    case "hidden":
      t = e.tail;
      for (var a = null; t !== null;) t.alternate !== null && (a = t), t = t.sibling;
      a === null ? e.tail = null : a.sibling = null;
      break;
    case "collapsed":
      a = e.tail;
      for (var l = null; a !== null;) a.alternate !== null && (l = a), a = a.sibling;
      l === null ? t || e.tail === null ? e.tail = null : e.tail.sibling = null : l.sibling = null;
  }
}
function w(e) {
  var t = e.alternate !== null && e.alternate.child === e.child,
    a = 0,
    l = 0;
  if (t) for (var n = e.child; n !== null;) a |= n.lanes | n.childLanes, l |= n.subtreeFlags & 65011712, l |= n.flags & 65011712, n.return = e, n = n.sibling;else for (n = e.child; n !== null;) a |= n.lanes | n.childLanes, l |= n.subtreeFlags, l |= n.flags, n.return = e, n = n.sibling;
  return e.subtreeFlags |= l, e.childLanes = a, t;
}
function tq(e, t, a) {
  var l = t.pendingProps;
  switch (yf(t), t.tag) {
    case 16:
    case 15:
    case 0:
    case 11:
    case 7:
    case 8:
    case 12:
    case 9:
    case 14:
      return w(t), null;
    case 1:
      return w(t), null;
    case 3:
      if (a = t.stateNode, l = null, e !== null && (l = e.memoizedState.cache), t.memoizedState.cache !== l && (t.flags |= 2048), Dt(ce), ul(), a.pendingContext && (a.context = a.pendingContext, a.pendingContext = null), e === null || e.child === null) $a(t) ? pt(t) : e === null || e.memoizedState.isDehydrated && (t.flags & 256) === 0 || (t.flags |= 1024, vi());
      return w(t), null;
    case 26:
      var {
        type: n,
        memoizedState: c
      } = t;
      return e === null ? (pt(t), c !== null ? (w(t), x1(t, c)) : (w(t), Zi(t, n, null, l, a))) : c ? c !== e.memoizedState ? (pt(t), w(t), x1(t, c)) : (w(t), t.flags &= -16777217) : (e = e.memoizedProps, e !== l && pt(t), w(t), Zi(t, n, e, l, a)), null;
    case 27:
      if (Wc(t), a = Ht.current, n = t.type, e !== null && t.stateNode != null) e.memoizedProps !== l && pt(t);else {
        if (!l) {
          if (t.stateNode === null) throw Error(Q(166));
          return w(t), null;
        }
        e = st.current, $a(t) ? Oo(t, e) : (e = Yb(n, l, a), t.stateNode = e, pt(t));
      }
      return w(t), null;
    case 5:
      if (Wc(t), n = t.type, e !== null && t.stateNode != null) e.memoizedProps !== l && pt(t);else {
        if (!l) {
          if (t.stateNode === null) throw Error(Q(166));
          return w(t), null;
        }
        if (c = st.current, $a(t)) Oo(t, c);else {
          var r = hr(Ht.current);
          switch (c) {
            case 1:
              c = r.createElementNS("http://www.w3.org/2000/svg", n);
              break;
            case 2:
              c = r.createElementNS("http://www.w3.org/1998/Math/MathML", n);
              break;
            default:
              switch (n) {
                case "svg":
                  c = r.createElementNS("http://www.w3.org/2000/svg", n);
                  break;
                case "math":
                  c = r.createElementNS("http://www.w3.org/1998/Math/MathML", n);
                  break;
                case "script":
                  c = r.createElement("div"), __tunnel.setInnerHTML(c, "<script><\/script>", "innerHTML"), c = c.removeChild(c.firstChild);
                  break;
                case "select":
                  c = typeof l.is === "string" ? r.createElement("select", {
                    is: l.is
                  }) : r.createElement("select"), l.multiple ? c.multiple = !0 : l.size && (c.size = l.size);
                  break;
                default:
                  c = typeof l.is === "string" ? r.createElement(n, {
                    is: l.is
                  }) : r.createElement(n);
              }
          }
          c[be] = t, c[Le] = l;
          e: for (r = t.child; r !== null;) {
            if (r.tag === 5 || r.tag === 6) c.appendChild(r.stateNode);else if (r.tag !== 4 && r.tag !== 27 && r.child !== null) {
              r.child.return = r, r = r.child;
              continue;
            }
            if (r === t) break e;
            for (; r.sibling === null;) {
              if (r.return === null || r.return === t) break e;
              r = r.return;
            }
            r.sibling.return = r.return, r = r.sibling;
          }
          t.stateNode = c;
          e: switch (qe(c, n, l), n) {
            case "button":
            case "input":
            case "select":
            case "textarea":
              l = !!l.autoFocus;
              break e;
            case "img":
              l = !0;
              break e;
            default:
              l = !1;
          }
          l && pt(t);
        }
      }
      return w(t), Zi(t, t.type, e === null ? null : e.memoizedProps, t.pendingProps, a), null;
    case 6:
      if (e && t.stateNode != null) e.memoizedProps !== l && pt(t);else {
        if (typeof l !== "string" && t.stateNode === null) throw Error(Q(166));
        if (e = Ht.current, $a(t)) {
          if (e = t.stateNode, a = t.memoizedProps, l = null, n = pe, n !== null) switch (n.tag) {
            case 27:
            case 5:
              l = n.memoizedProps;
          }
          e[be] = t, e = e.nodeValue === a || l !== null && l.suppressHydrationWarning === !0 || mb(e.nodeValue, a) ? !0 : !1, e || ea(t, !0);
        } else e = hr(e).createTextNode(l), e[be] = t, t.stateNode = e;
      }
      return w(t), null;
    case 31:
      if (a = t.memoizedState, e === null || e.memoizedState !== null) {
        if (l = $a(t), a !== null) {
          if (e === null) {
            if (!l) throw Error(Q(318));
            if (e = t.memoizedState, e = e !== null ? e.dehydrated : null, !e) throw Error(Q(557));
            e[be] = t;
          } else Ya(), (t.flags & 128) === 0 && (t.memoizedState = null), t.flags |= 4;
          w(t), e = !1;
        } else a = vi(), e !== null && e.memoizedState !== null && (e.memoizedState.hydrationErrors = a), e = !0;
        if (!e) {
          if (t.flags & 256) return Ce(t), t;
          return Ce(t), null;
        }
        if ((t.flags & 128) !== 0) throw Error(Q(558));
      }
      return w(t), null;
    case 13:
      if (l = t.memoizedState, e === null || e.memoizedState !== null && e.memoizedState.dehydrated !== null) {
        if (n = $a(t), l !== null && l.dehydrated !== null) {
          if (e === null) {
            if (!n) throw Error(Q(318));
            if (n = t.memoizedState, n = n !== null ? n.dehydrated : null, !n) throw Error(Q(317));
            n[be] = t;
          } else Ya(), (t.flags & 128) === 0 && (t.memoizedState = null), t.flags |= 4;
          w(t), n = !1;
        } else n = vi(), e !== null && e.memoizedState !== null && (e.memoizedState.hydrationErrors = n), n = !0;
        if (!n) {
          if (t.flags & 256) return Ce(t), t;
          return Ce(t), null;
        }
      }
      if (Ce(t), (t.flags & 128) !== 0) return t.lanes = a, t;
      return a = l !== null, e = e !== null && e.memoizedState !== null, a && (l = t.child, n = null, l.alternate !== null && l.alternate.memoizedState !== null && l.alternate.memoizedState.cachePool !== null && (n = l.alternate.memoizedState.cachePool.pool), c = null, l.memoizedState !== null && l.memoizedState.cachePool !== null && (c = l.memoizedState.cachePool.pool), c !== n && (l.flags |= 2048)), a !== e && a && (t.child.flags |= 8192), Jc(t, t.updateQueue), w(t), null;
    case 4:
      return ul(), e === null && yb(t.stateNode.containerInfo), w(t), null;
    case 10:
      return Dt(t.type), w(t), null;
    case 19:
      if (ue(te), l = t.memoizedState, l === null) return w(t), null;
      if (n = (t.flags & 128) !== 0, c = l.rendering, c === null) {
        if (n) Vl(l, !1);else {
          if (ee !== 0 || e !== null && (e.flags & 128) !== 0) for (e = t.child; e !== null;) {
            if (c = lr(e), c !== null) {
              t.flags |= 128, Vl(l, !1), e = c.updateQueue, t.updateQueue = e, Jc(t, e), t.subtreeFlags = 0, e = a;
              for (a = t.child; a !== null;) Gd(a, e), a = a.sibling;
              return Z(te, te.current & 1 | 2), G && gt(t, l.treeForkCount), t.child;
            }
            e = e.sibling;
          }
          l.tail !== null && Se() > fr && (t.flags |= 128, n = !0, Vl(l, !1), t.lanes = 4194304);
        }
      } else {
        if (!n) if (e = lr(c), e !== null) {
          if (t.flags |= 128, n = !0, e = e.updateQueue, t.updateQueue = e, Jc(t, e), Vl(l, !0), l.tail === null && l.tailMode === "hidden" && !c.alternate && !G) return w(t), null;
        } else 2 * Se() - l.renderingStartTime > fr && a !== 536870912 && (t.flags |= 128, n = !0, Vl(l, !1), t.lanes = 4194304);
        l.isBackwards ? (c.sibling = t.child, t.child = c) : (e = l.last, e !== null ? e.sibling = c : t.child = c, l.last = c);
      }
      if (l.tail !== null) return e = l.tail, l.rendering = e, l.tail = e.sibling, l.renderingStartTime = Se(), e.sibling = null, a = te.current, Z(te, n ? a & 1 | 2 : a & 1), G && gt(t, l.treeForkCount), e;
      return w(t), null;
    case 22:
    case 23:
      return Ce(t), xf(), l = t.memoizedState !== null, e !== null ? e.memoizedState !== null !== l && (t.flags |= 8192) : l && (t.flags |= 8192), l ? (a & 536870912) !== 0 && (t.flags & 128) === 0 && (w(t), t.subtreeFlags & 6 && (t.flags |= 8192)) : w(t), a = t.updateQueue, a !== null && Jc(t, a.retryQueue), a = null, e !== null && e.memoizedState !== null && e.memoizedState.cachePool !== null && (a = e.memoizedState.cachePool.pool), l = null, t.memoizedState !== null && t.memoizedState.cachePool !== null && (l = t.memoizedState.cachePool.pool), l !== a && (t.flags |= 2048), e !== null && ue(ga), null;
    case 24:
      return a = null, e !== null && (a = e.memoizedState.cache), t.memoizedState.cache !== a && (t.flags |= 2048), Dt(ce), w(t), null;
    case 25:
      return null;
    case 30:
      return null;
  }
  throw Error(Q(156, t.tag));
}
function aq(e, t) {
  switch (yf(t), t.tag) {
    case 1:
      return e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
    case 3:
      return Dt(ce), ul(), e = t.flags, (e & 65536) !== 0 && (e & 128) === 0 ? (t.flags = e & -65537 | 128, t) : null;
    case 26:
    case 27:
    case 5:
      return Wc(t), null;
    case 31:
      if (t.memoizedState !== null) {
        if (Ce(t), t.alternate === null) throw Error(Q(340));
        Ya();
      }
      return e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
    case 13:
      if (Ce(t), e = t.memoizedState, e !== null && e.dehydrated !== null) {
        if (t.alternate === null) throw Error(Q(340));
        Ya();
      }
      return e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
    case 19:
      return ue(te), null;
    case 4:
      return ul(), null;
    case 10:
      return Dt(t.type), null;
    case 22:
    case 23:
      return Ce(t), xf(), e !== null && ue(ga), e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
    case 24:
      return Dt(ce), null;
    case 25:
      return null;
    default:
      return null;
  }
}
function K0(e, t) {
  switch (yf(t), t.tag) {
    case 3:
      Dt(ce), ul();
      break;
    case 26:
    case 27:
    case 5:
      Wc(t);
      break;
    case 4:
      ul();
      break;
    case 31:
      t.memoizedState !== null && Ce(t);
      break;
    case 13:
      Ce(t);
      break;
    case 19:
      ue(te);
      break;
    case 10:
      Dt(t.type);
      break;
    case 22:
    case 23:
      Ce(t), xf(), e !== null && ue(ga);
      break;
    case 24:
      Dt(ce);
  }
}
function Gn(e, t) {
  try {
    var a = t.updateQueue,
      l = a !== null ? a.lastEffect : null;
    if (l !== null) {
      var n = l.next;
      a = n;
      do {
        if ((a.tag & e) === e) {
          l = void 0;
          var c = a.create,
            r = a.inst;
          l = c(), r.destroy = l;
        }
        a = a.next;
      } while (a !== n);
    }
  } catch (i) {
    V(t, t.return, i);
  }
}
function ta(e, t, a) {
  try {
    var l = t.updateQueue,
      n = l !== null ? l.lastEffect : null;
    if (n !== null) {
      var c = n.next;
      l = c;
      do {
        if ((l.tag & e) === e) {
          var r = l.inst,
            i = r.destroy;
          if (i !== void 0) {
            r.destroy = void 0, n = t;
            var s = a,
              o = i;
            try {
              o();
            } catch (p) {
              V(n, s, p);
            }
          }
        }
        l = l.next;
      } while (l !== c);
    }
  } catch (p) {
    V(t, t.return, p);
  }
}
function U0(e) {
  var t = e.updateQueue;
  if (t !== null) {
    var a = e.stateNode;
    try {
      Hd(t, a);
    } catch (l) {
      V(e, e.return, l);
    }
  }
}
function T0(e, t, a) {
  a.props = Ra(e.type, e.memoizedProps), a.state = e.memoizedState;
  try {
    a.componentWillUnmount();
  } catch (l) {
    V(e, t, l);
  }
}
function fn(e, t) {
  try {
    var a = e.ref;
    if (a !== null) {
      switch (e.tag) {
        case 26:
        case 27:
        case 5:
          var l = e.stateNode;
          break;
        case 30:
          l = e.stateNode;
          break;
        default:
          l = e.stateNode;
      }
      typeof a === "function" ? e.refCleanup = a(l) : a.current = l;
    }
  } catch (n) {
    V(e, t, n);
  }
}
function it(e, t) {
  var a = e.ref,
    l = e.refCleanup;
  if (a !== null) if (typeof l === "function") try {
    l();
  } catch (n) {
    V(e, t, n);
  } finally {
    e.refCleanup = null, e = e.alternate, e != null && (e.refCleanup = null);
  } else if (typeof a === "function") try {
    a(null);
  } catch (n) {
    V(e, t, n);
  } else a.current = null;
}
function G0(e) {
  var {
    type: t,
    memoizedProps: a,
    stateNode: l
  } = e;
  try {
    e: switch (t) {
      case "button":
      case "input":
      case "select":
      case "textarea":
        a.autoFocus && l.focus();
        break e;
      case "img":
        a.src ? __tunnel.setUrlProp(l, "src", a.src) : a.srcSet && __tunnel.setUrlProp(l, "srcset", a.srcSet);
    }
  } catch (n) {
    V(e, e.return, n);
  }
}
function Wi(e, t, a) {
  try {
    var l = e.stateNode;
    xq(l, e.type, a, t), l[Le] = t;
  } catch (n) {
    V(e, e.return, n);
  }
}
function P0(e) {
  return e.tag === 5 || e.tag === 3 || e.tag === 26 || e.tag === 27 && na(e.type) || e.tag === 4;
}
function wi(e) {
  e: for (;;) {
    for (; e.sibling === null;) {
      if (e.return === null || P0(e.return)) return null;
      e = e.return;
    }
    e.sibling.return = e.return;
    for (e = e.sibling; e.tag !== 5 && e.tag !== 6 && e.tag !== 18;) {
      if (e.tag === 27 && na(e.type)) continue e;
      if (e.flags & 2) continue e;
      if (e.child === null || e.tag === 4) continue e;else e.child.return = e, e = e.child;
    }
    if (!(e.flags & 2)) return e.stateNode;
  }
}
function Ps(e, t, a) {
  var l = e.tag;
  if (l === 5 || l === 6) e = e.stateNode, t ? (a.nodeType === 9 ? a.body : a.nodeName === "HTML" ? a.ownerDocument.body : a).insertBefore(e, t) : (t = a.nodeType === 9 ? a.body : a.nodeName === "HTML" ? a.ownerDocument.body : a, t.appendChild(e), a = a._reactRootContainer, a !== null && a !== void 0 || t.onclick !== null || (t.onclick = Et));else if (l !== 4 && (l === 27 && na(e.type) && (a = e.stateNode, t = null), e = e.child, e !== null)) for (Ps(e, t, a), e = e.sibling; e !== null;) Ps(e, t, a), e = e.sibling;
}
function sr(e, t, a) {
  var l = e.tag;
  if (l === 5 || l === 6) e = e.stateNode, t ? a.insertBefore(e, t) : a.appendChild(e);else if (l !== 4 && (l === 27 && na(e.type) && (a = e.stateNode), e = e.child, e !== null)) for (sr(e, t, a), e = e.sibling; e !== null;) sr(e, t, a), e = e.sibling;
}
function v0(e) {
  var {
    stateNode: t,
    memoizedProps: a
  } = e;
  try {
    for (var l = e.type, n = t.attributes; n.length;) t.removeAttributeNode(n[0]);
    qe(t, l, a), t[be] = e, t[Le] = a;
  } catch (c) {
    V(e, e.return, c);
  }
}
var mt = !1,
  ne = !1,
  _i = !1,
  Y1 = typeof WeakSet === "function" ? WeakSet : Set,
  se = null;
function lq(e, t) {
  if (e = e.containerInfo, Hs = mr, e = Bd(e), df(e)) {
    if ("selectionStart" in e) var a = {
      start: e.selectionStart,
      end: e.selectionEnd
    };else e: {
      a = (a = e.ownerDocument) && a.defaultView || window;
      var l = a.getSelection && a.getSelection();
      if (l && l.rangeCount !== 0) {
        a = l.anchorNode;
        var n = l.anchorOffset,
          c = l.focusNode;
        l = l.focusOffset;
        try {
          a.nodeType, c.nodeType;
        } catch (g) {
          a = null;
          break e;
        }
        var r = 0,
          i = -1,
          s = -1,
          o = 0,
          p = 0,
          y = e,
          b = null;
        t: for (;;) {
          for (var q;;) {
            if (y !== a || n !== 0 && y.nodeType !== 3 || (i = r + n), y !== c || l !== 0 && y.nodeType !== 3 || (s = r + l), y.nodeType === 3 && (r += y.nodeValue.length), (q = y.firstChild) === null) break;
            b = y, y = q;
          }
          for (;;) {
            if (y === e) break t;
            if (b === a && ++o === n && (i = r), b === c && ++p === l && (s = r), (q = y.nextSibling) !== null) break;
            y = b, b = y.parentNode;
          }
          y = q;
        }
        a = i === -1 || s === -1 ? null : {
          start: i,
          end: s
        };
      } else a = null;
    }
    a = a || {
      start: 0,
      end: 0
    };
  } else a = null;
  Zs = {
    focusedElem: e,
    selectionRange: a
  }, mr = !1;
  for (se = t; se !== null;) if (t = se, e = t.child, (t.subtreeFlags & 1028) !== 0 && e !== null) e.return = t, se = e;else for (; se !== null;) {
    switch (t = se, c = t.alternate, e = t.flags, t.tag) {
      case 0:
        if ((e & 4) !== 0 && (e = t.updateQueue, e = e !== null ? e.events : null, e !== null)) for (a = 0; a < e.length; a++) n = e[a], n.ref.impl = n.nextImpl;
        break;
      case 11:
      case 15:
        break;
      case 1:
        if ((e & 1024) !== 0 && c !== null) {
          e = void 0, a = t, n = c.memoizedProps, c = c.memoizedState, l = a.stateNode;
          try {
            var Y = Ra(a.type, n);
            e = l.getSnapshotBeforeUpdate(Y, c), l.__reactInternalSnapshotBeforeUpdate = e;
          } catch (g) {
            V(a, a.return, g);
          }
        }
        break;
      case 3:
        if ((e & 1024) !== 0) {
          if (e = t.stateNode.containerInfo, a = e.nodeType, a === 9) ws(e);else if (a === 1) switch (e.nodeName) {
            case "HEAD":
            case "HTML":
            case "BODY":
              ws(e);
              break;
            default:
              e.textContent = "";
          }
        }
        break;
      case 5:
      case 26:
      case 27:
      case 6:
      case 4:
      case 17:
        break;
      default:
        if ((e & 1024) !== 0) throw Error(Q(163));
    }
    if (e = t.sibling, e !== null) {
      e.return = t.return, se = e;
      break;
    }
    se = t.return;
  }
}
function N0(e, t, a) {
  var l = a.flags;
  switch (a.tag) {
    case 0:
    case 11:
    case 15:
      qt(e, a), l & 4 && Gn(5, a);
      break;
    case 1:
      if (qt(e, a), l & 4) if (e = a.stateNode, t === null) try {
        e.componentDidMount();
      } catch (r) {
        V(a, a.return, r);
      } else {
        var n = Ra(a.type, t.memoizedProps);
        t = t.memoizedState;
        try {
          e.componentDidUpdate(n, t, e.__reactInternalSnapshotBeforeUpdate);
        } catch (r) {
          V(a, a.return, r);
        }
      }
      l & 64 && U0(a), l & 512 && fn(a, a.return);
      break;
    case 3:
      if (qt(e, a), l & 64 && (e = a.updateQueue, e !== null)) {
        if (t = null, a.child !== null) switch (a.child.tag) {
          case 27:
          case 5:
            t = a.child.stateNode;
            break;
          case 1:
            t = a.child.stateNode;
        }
        try {
          Hd(e, t);
        } catch (r) {
          V(a, a.return, r);
        }
      }
      break;
    case 27:
      t === null && l & 4 && v0(a);
    case 26:
    case 5:
      qt(e, a), t === null && l & 4 && G0(a), l & 512 && fn(a, a.return);
      break;
    case 12:
      qt(e, a);
      break;
    case 31:
      qt(e, a), l & 4 && V0(e, a);
      break;
    case 13:
      qt(e, a), l & 4 && j0(e, a), l & 64 && (e = a.memoizedState, e !== null && (e = e.dehydrated, e !== null && (a = dq.bind(null, a), Fq(e, a))));
      break;
    case 22:
      if (l = a.memoizedState !== null || mt, !l) {
        t = t !== null && t.memoizedState !== null || ne, n = mt;
        var c = ne;
        mt = l, (ne = t) && !c ? yt(e, a, (a.subtreeFlags & 8772) !== 0) : qt(e, a), mt = n, ne = c;
      }
      break;
    case 30:
      break;
    default:
      qt(e, a);
  }
}
function $0(e) {
  var t = e.alternate;
  t !== null && (e.alternate = null, $0(t)), e.child = null, e.deletions = null, e.sibling = null, e.tag === 5 && (t = e.stateNode, t !== null && cf(t)), e.stateNode = null, e.return = null, e.dependencies = null, e.memoizedProps = null, e.memoizedState = null, e.pendingProps = null, e.stateNode = null, e.updateQueue = null;
}
var I = null,
  Ye = !1;
function ht(e, t, a) {
  for (a = a.child; a !== null;) M0(e, t, a), a = a.sibling;
}
function M0(e, t, a) {
  if (Ke && typeof Ke.onCommitFiberUnmount === "function") try {
    Ke.onCommitFiberUnmount(Cn, a);
  } catch (c) {}
  switch (a.tag) {
    case 26:
      ne || it(a, t), ht(e, t, a), a.memoizedState ? a.memoizedState.count-- : a.stateNode && (a = a.stateNode, a.parentNode.removeChild(a));
      break;
    case 27:
      ne || it(a, t);
      var l = I,
        n = Ye;
      na(a.type) && (I = a.stateNode, Ye = !1), ht(e, t, a), bn(a.stateNode), I = l, Ye = n;
      break;
    case 5:
      ne || it(a, t);
    case 6:
      if (l = I, n = Ye, I = null, ht(e, t, a), I = l, Ye = n, I !== null) if (Ye) try {
        (I.nodeType === 9 ? I.body : I.nodeName === "HTML" ? I.ownerDocument.body : I).removeChild(a.stateNode);
      } catch (c) {
        V(a, t, c);
      } else try {
        I.removeChild(a.stateNode);
      } catch (c) {
        V(a, t, c);
      }
      break;
    case 18:
      I !== null && (Ye ? (e = I, G1(e.nodeType === 9 ? e.body : e.nodeName === "HTML" ? e.ownerDocument.body : e, a.stateNode), Ql(e)) : G1(I, a.stateNode));
      break;
    case 4:
      l = I, n = Ye, I = a.stateNode.containerInfo, Ye = !0, ht(e, t, a), I = l, Ye = n;
      break;
    case 0:
    case 11:
    case 14:
    case 15:
      ta(2, a, t), ne || ta(4, a, t), ht(e, t, a);
      break;
    case 1:
      ne || (it(a, t), l = a.stateNode, typeof l.componentWillUnmount === "function" && T0(a, t, l)), ht(e, t, a);
      break;
    case 21:
      ht(e, t, a);
      break;
    case 22:
      ne = (l = ne) || a.memoizedState !== null, ht(e, t, a), ne = l;
      break;
    default:
      ht(e, t, a);
  }
}
function V0(e, t) {
  if (t.memoizedState === null && (e = t.alternate, e !== null && (e = e.memoizedState, e !== null))) {
    e = e.dehydrated;
    try {
      Ql(e);
    } catch (a) {
      V(t, t.return, a);
    }
  }
}
function j0(e, t) {
  if (t.memoizedState === null && (e = t.alternate, e !== null && (e = e.memoizedState, e !== null && (e = e.dehydrated, e !== null)))) try {
    Ql(e);
  } catch (a) {
    V(t, t.return, a);
  }
}
function nq(e) {
  switch (e.tag) {
    case 31:
    case 13:
    case 19:
      var t = e.stateNode;
      return t === null && (t = e.stateNode = new Y1()), t;
    case 22:
      return e = e.stateNode, t = e._retryCache, t === null && (t = e._retryCache = new Y1()), t;
    default:
      throw Error(Q(435, e.tag));
  }
}
function Lc(e, t) {
  var a = nq(e);
  t.forEach(function (l) {
    if (!a.has(l)) {
      a.add(l);
      var n = bq.bind(null, e, l);
      l.then(n, n);
    }
  });
}
function Ee(e, t) {
  var a = t.deletions;
  if (a !== null) for (var l = 0; l < a.length; l++) {
    var n = a[l],
      c = e,
      r = t,
      i = r;
    e: for (; i !== null;) {
      switch (i.tag) {
        case 27:
          if (na(i.type)) {
            I = i.stateNode, Ye = !1;
            break e;
          }
          break;
        case 5:
          I = i.stateNode, Ye = !1;
          break e;
        case 3:
        case 4:
          I = i.stateNode.containerInfo, Ye = !0;
          break e;
      }
      i = i.return;
    }
    if (I === null) throw Error(Q(160));
    M0(c, r, n), I = null, Ye = !1, c = n.alternate, c !== null && (c.return = null), n.return = null;
  }
  if (t.subtreeFlags & 13886) for (t = t.child; t !== null;) k0(t, e), t = t.sibling;
}
var Ie = null;
function k0(e, t) {
  var a = e.alternate,
    l = e.flags;
  switch (e.tag) {
    case 0:
    case 11:
    case 14:
    case 15:
      Ee(t, e), xe(e), l & 4 && (ta(3, e, e.return), Gn(3, e), ta(5, e, e.return));
      break;
    case 1:
      Ee(t, e), xe(e), l & 512 && (ne || a === null || it(a, a.return)), l & 64 && mt && (e = e.updateQueue, e !== null && (l = e.callbacks, l !== null && (a = e.shared.hiddenCallbacks, e.shared.hiddenCallbacks = a === null ? l : a.concat(l))));
      break;
    case 26:
      var n = Ie;
      if (Ee(t, e), xe(e), l & 512 && (ne || a === null || it(a, a.return)), l & 4) {
        var c = a !== null ? a.memoizedState : null;
        if (l = e.memoizedState, a === null) {
          if (l === null) {
            if (e.stateNode === null) {
              e: {
                l = e.type, a = e.memoizedProps, n = n.ownerDocument || n;
                t: switch (l) {
                  case "title":
                    if (c = n.getElementsByTagName("title")[0], !c || c[Sn] || c[be] || c.namespaceURI === "http://www.w3.org/2000/svg" || c.hasAttribute("itemprop")) c = n.createElement(l), n.head.insertBefore(c, n.querySelector("head > title"));
                    qe(c, l, a), c[be] = e, fe(c), l = c;
                    break e;
                  case "link":
                    var r = j1("link", "href", n).get(l + (a.href || ""));
                    if (r) {
                      for (var i = 0; i < r.length; i++) if (c = r[i], c.getAttribute("href") === (a.href == null || a.href === "" ? null : a.href) && c.getAttribute("rel") === (a.rel == null ? null : a.rel) && c.getAttribute("title") === (a.title == null ? null : a.title) && c.getAttribute("crossorigin") === (a.crossOrigin == null ? null : a.crossOrigin)) {
                        r.splice(i, 1);
                        break t;
                      }
                    }
                    c = n.createElement(l), qe(c, l, a), n.head.appendChild(c);
                    break;
                  case "meta":
                    if (r = j1("meta", "content", n).get(l + (a.content || ""))) {
                      for (i = 0; i < r.length; i++) if (c = r[i], c.getAttribute("content") === (a.content == null ? null : "" + a.content) && c.getAttribute("name") === (a.name == null ? null : a.name) && c.getAttribute("property") === (a.property == null ? null : a.property) && c.getAttribute("http-equiv") === (a.httpEquiv == null ? null : a.httpEquiv) && c.getAttribute("charset") === (a.charSet == null ? null : a.charSet)) {
                        r.splice(i, 1);
                        break t;
                      }
                    }
                    c = n.createElement(l), qe(c, l, a), n.head.appendChild(c);
                    break;
                  default:
                    throw Error(Q(468, l));
                }
                c[be] = e, fe(c), l = c;
              }
              e.stateNode = l;
            } else k1(n, e.type, e.stateNode);
          } else e.stateNode = V1(n, l, e.memoizedProps);
        } else c !== l ? (c === null ? a.stateNode !== null && (a = a.stateNode, a.parentNode.removeChild(a)) : c.count--, l === null ? k1(n, e.type, e.stateNode) : V1(n, l, e.memoizedProps)) : l === null && e.stateNode !== null && Wi(e, e.memoizedProps, a.memoizedProps);
      }
      break;
    case 27:
      Ee(t, e), xe(e), l & 512 && (ne || a === null || it(a, a.return)), a !== null && l & 4 && Wi(e, e.memoizedProps, a.memoizedProps);
      break;
    case 5:
      if (Ee(t, e), xe(e), l & 512 && (ne || a === null || it(a, a.return)), e.flags & 32) {
        n = e.stateNode;
        try {
          dl(n, "");
        } catch (Y) {
          V(e, e.return, Y);
        }
      }
      l & 4 && e.stateNode != null && (n = e.memoizedProps, Wi(e, n, a !== null ? a.memoizedProps : n)), l & 1024 && (_i = !0);
      break;
    case 6:
      if (Ee(t, e), xe(e), l & 4) {
        if (e.stateNode === null) throw Error(Q(162));
        l = e.memoizedProps, a = e.stateNode;
        try {
          a.nodeValue = l;
        } catch (Y) {
          V(e, e.return, Y);
        }
      }
      break;
    case 3:
      if (jc = null, n = Ie, Ie = qr(t.containerInfo), Ee(t, e), Ie = n, xe(e), l & 4 && a !== null && a.memoizedState.isDehydrated) try {
        Ql(t.containerInfo);
      } catch (Y) {
        V(e, e.return, Y);
      }
      _i && (_i = !1, A0(e));
      break;
    case 4:
      l = Ie, Ie = qr(e.stateNode.containerInfo), Ee(t, e), xe(e), Ie = l;
      break;
    case 12:
      Ee(t, e), xe(e);
      break;
    case 31:
      Ee(t, e), xe(e), l & 4 && (l = e.updateQueue, l !== null && (e.updateQueue = null, Lc(e, l)));
      break;
    case 13:
      Ee(t, e), xe(e), e.child.flags & 8192 && e.memoizedState !== null !== (a !== null && a.memoizedState !== null) && (Kr = Se()), l & 4 && (l = e.updateQueue, l !== null && (e.updateQueue = null, Lc(e, l)));
      break;
    case 22:
      n = e.memoizedState !== null;
      var s = a !== null && a.memoizedState !== null,
        o = mt,
        p = ne;
      if (mt = o || n, ne = p || s, Ee(t, e), ne = p, mt = o, xe(e), l & 8192) e: for (t = e.stateNode, t._visibility = n ? t._visibility & -2 : t._visibility | 1, n && (a === null || s || mt || ne || ha(e)), a = null, t = e;;) {
        if (t.tag === 5 || t.tag === 26) {
          if (a === null) {
            s = a = t;
            try {
              if (c = s.stateNode, n) r = __tunnel.getStyle(c), typeof r.setProperty === "function" ? r.setProperty("display", "none", "important") : r.display = "none";else {
                i = s.stateNode;
                var y = __tunnel.getStyle(s.memoizedProps),
                  b = y !== void 0 && y !== null && y.hasOwnProperty("display") ? y.display : null;
                __tunnel.setStyle(i, "display", b == null || typeof b === "boolean" ? "" : ("" + b).trim());
              }
            } catch (Y) {
              V(s, s.return, Y);
            }
          }
        } else if (t.tag === 6) {
          if (a === null) {
            s = t;
            try {
              s.stateNode.nodeValue = n ? "" : s.memoizedProps;
            } catch (Y) {
              V(s, s.return, Y);
            }
          }
        } else if (t.tag === 18) {
          if (a === null) {
            s = t;
            try {
              var q = s.stateNode;
              n ? P1(q, !0) : P1(s.stateNode, !1);
            } catch (Y) {
              V(s, s.return, Y);
            }
          }
        } else if ((t.tag !== 22 && t.tag !== 23 || t.memoizedState === null || t === e) && t.child !== null) {
          t.child.return = t, t = t.child;
          continue;
        }
        if (t === e) break e;
        for (; t.sibling === null;) {
          if (t.return === null || t.return === e) break e;
          a === t && (a = null), t = t.return;
        }
        a === t && (a = null), t.sibling.return = t.return, t = t.sibling;
      }
      l & 4 && (l = e.updateQueue, l !== null && (a = l.retryQueue, a !== null && (l.retryQueue = null, Lc(e, a))));
      break;
    case 19:
      Ee(t, e), xe(e), l & 4 && (l = e.updateQueue, l !== null && (e.updateQueue = null, Lc(e, l)));
      break;
    case 30:
      break;
    case 21:
      break;
    default:
      Ee(t, e), xe(e);
  }
}
function xe(e) {
  var t = e.flags;
  if (t & 2) {
    try {
      for (var a, l = e.return; l !== null;) {
        if (P0(l)) {
          a = l;
          break;
        }
        l = l.return;
      }
      if (a == null) throw Error(Q(160));
      switch (a.tag) {
        case 27:
          var n = a.stateNode,
            c = wi(e);
          sr(e, c, n);
          break;
        case 5:
          var r = a.stateNode;
          a.flags & 32 && (dl(r, ""), a.flags &= -33);
          var i = wi(e);
          sr(e, i, r);
          break;
        case 3:
        case 4:
          var s = a.stateNode.containerInfo,
            o = wi(e);
          Ps(e, o, s);
          break;
        default:
          throw Error(Q(161));
      }
    } catch (p) {
      V(e, e.return, p);
    }
    e.flags &= -3;
  }
  t & 4096 && (e.flags &= -4097);
}
function A0(e) {
  if (e.subtreeFlags & 1024) for (e = e.child; e !== null;) {
    var t = e;
    A0(t), t.tag === 5 && t.flags & 1024 && t.stateNode.reset(), e = e.sibling;
  }
}
function qt(e, t) {
  if (t.subtreeFlags & 8772) for (t = t.child; t !== null;) N0(e, t.alternate, t), t = t.sibling;
}
function ha(e) {
  for (e = e.child; e !== null;) {
    var t = e;
    switch (t.tag) {
      case 0:
      case 11:
      case 14:
      case 15:
        ta(4, t, t.return), ha(t);
        break;
      case 1:
        it(t, t.return);
        var a = t.stateNode;
        typeof a.componentWillUnmount === "function" && T0(t, t.return, a), ha(t);
        break;
      case 27:
        bn(t.stateNode);
      case 26:
      case 5:
        it(t, t.return), ha(t);
        break;
      case 22:
        t.memoizedState === null && ha(t);
        break;
      case 30:
        ha(t);
        break;
      default:
        ha(t);
    }
    e = e.sibling;
  }
}
function yt(e, t, a) {
  a = a && (t.subtreeFlags & 8772) !== 0;
  for (t = t.child; t !== null;) {
    var l = t.alternate,
      n = e,
      c = t,
      r = c.flags;
    switch (c.tag) {
      case 0:
      case 11:
      case 15:
        yt(n, c, a), Gn(4, c);
        break;
      case 1:
        if (yt(n, c, a), l = c, n = l.stateNode, typeof n.componentDidMount === "function") try {
          n.componentDidMount();
        } catch (o) {
          V(l, l.return, o);
        }
        if (l = c, n = l.updateQueue, n !== null) {
          var i = l.stateNode;
          try {
            var s = n.shared.hiddenCallbacks;
            if (s !== null) for (n.shared.hiddenCallbacks = null, n = 0; n < s.length; n++) Ad(s[n], i);
          } catch (o) {
            V(l, l.return, o);
          }
        }
        a && r & 64 && U0(c), fn(c, c.return);
        break;
      case 27:
        v0(c);
      case 26:
      case 5:
        yt(n, c, a), a && l === null && r & 4 && G0(c), fn(c, c.return);
        break;
      case 12:
        yt(n, c, a);
        break;
      case 31:
        yt(n, c, a), a && r & 4 && V0(n, c);
        break;
      case 13:
        yt(n, c, a), a && r & 4 && j0(n, c);
        break;
      case 22:
        c.memoizedState === null && yt(n, c, a), fn(c, c.return);
        break;
      case 30:
        break;
      default:
        yt(n, c, a);
    }
    t = t.sibling;
  }
}
function vf(e, t) {
  var a = null;
  e !== null && e.memoizedState !== null && e.memoizedState.cachePool !== null && (a = e.memoizedState.cachePool.pool), e = null, t.memoizedState !== null && t.memoizedState.cachePool !== null && (e = t.memoizedState.cachePool.pool), e !== a && (e != null && e.refCount++, a != null && Un(a));
}
function Nf(e, t) {
  e = null, t.alternate !== null && (e = t.alternate.memoizedState.cache), t = t.memoizedState.cache, t !== e && (t.refCount++, e != null && Un(e));
}
function Oe(e, t, a, l) {
  if (t.subtreeFlags & 10256) for (t = t.child; t !== null;) H0(e, t, a, l), t = t.sibling;
}
function H0(e, t, a, l) {
  var n = t.flags;
  switch (t.tag) {
    case 0:
    case 11:
    case 15:
      Oe(e, t, a, l), n & 2048 && Gn(9, t);
      break;
    case 1:
      Oe(e, t, a, l);
      break;
    case 3:
      Oe(e, t, a, l), n & 2048 && (e = null, t.alternate !== null && (e = t.alternate.memoizedState.cache), t = t.memoizedState.cache, t !== e && (t.refCount++, e != null && Un(e)));
      break;
    case 12:
      if (n & 2048) {
        Oe(e, t, a, l), e = t.stateNode;
        try {
          var c = t.memoizedProps,
            r = c.id,
            i = c.onPostCommit;
          typeof i === "function" && i(r, t.alternate === null ? "mount" : "update", e.passiveEffectDuration, -0);
        } catch (s) {
          V(t, t.return, s);
        }
      } else Oe(e, t, a, l);
      break;
    case 31:
      Oe(e, t, a, l);
      break;
    case 13:
      Oe(e, t, a, l);
      break;
    case 23:
      break;
    case 22:
      c = t.stateNode, r = t.alternate, t.memoizedState !== null ? c._visibility & 2 ? Oe(e, t, a, l) : un(e, t) : c._visibility & 2 ? Oe(e, t, a, l) : (c._visibility |= 2, Va(e, t, a, l, (t.subtreeFlags & 10256) !== 0 || !1)), n & 2048 && vf(r, t);
      break;
    case 24:
      Oe(e, t, a, l), n & 2048 && Nf(t.alternate, t);
      break;
    default:
      Oe(e, t, a, l);
  }
}
function Va(e, t, a, l, n) {
  n = n && ((t.subtreeFlags & 10256) !== 0 || !1);
  for (t = t.child; t !== null;) {
    var c = e,
      r = t,
      i = a,
      s = l,
      o = r.flags;
    switch (r.tag) {
      case 0:
      case 11:
      case 15:
        Va(c, r, i, s, n), Gn(8, r);
        break;
      case 23:
        break;
      case 22:
        var p = r.stateNode;
        r.memoizedState !== null ? p._visibility & 2 ? Va(c, r, i, s, n) : un(c, r) : (p._visibility |= 2, Va(c, r, i, s, n)), n && o & 2048 && vf(r.alternate, r);
        break;
      case 24:
        Va(c, r, i, s, n), n && o & 2048 && Nf(r.alternate, r);
        break;
      default:
        Va(c, r, i, s, n);
    }
    t = t.sibling;
  }
}
function un(e, t) {
  if (t.subtreeFlags & 10256) for (t = t.child; t !== null;) {
    var a = e,
      l = t,
      n = l.flags;
    switch (l.tag) {
      case 22:
        un(a, l), n & 2048 && vf(l.alternate, l);
        break;
      case 24:
        un(a, l), n & 2048 && Nf(l.alternate, l);
        break;
      default:
        un(a, l);
    }
    t = t.sibling;
  }
}
var Ol = 8192;
function Ma(e, t, a) {
  if (e.subtreeFlags & Ol) for (e = e.child; e !== null;) Z0(e, t, a), e = e.sibling;
}
function Z0(e, t, a) {
  switch (e.tag) {
    case 26:
      Ma(e, t, a), e.flags & Ol && e.memoizedState !== null && Vq(a, Ie, e.memoizedState, e.memoizedProps);
      break;
    case 5:
      Ma(e, t, a);
      break;
    case 3:
    case 4:
      var l = Ie;
      Ie = qr(e.stateNode.containerInfo), Ma(e, t, a), Ie = l;
      break;
    case 22:
      e.memoizedState === null && (l = e.alternate, l !== null && l.memoizedState !== null ? (l = Ol, Ol = 16777216, Ma(e, t, a), Ol = l) : Ma(e, t, a));
      break;
    default:
      Ma(e, t, a);
  }
}
function W0(e) {
  var t = e.alternate;
  if (t !== null && (e = t.child, e !== null)) {
    t.child = null;
    do t = e.sibling, e.sibling = null, e = t; while (e !== null);
  }
}
function jl(e) {
  var t = e.deletions;
  if ((e.flags & 16) !== 0) {
    if (t !== null) for (var a = 0; a < t.length; a++) {
      var l = t[a];
      se = l, _0(l, e);
    }
    W0(e);
  }
  if (e.subtreeFlags & 10256) for (e = e.child; e !== null;) w0(e), e = e.sibling;
}
function w0(e) {
  switch (e.tag) {
    case 0:
    case 11:
    case 15:
      jl(e), e.flags & 2048 && ta(9, e, e.return);
      break;
    case 3:
      jl(e);
      break;
    case 12:
      jl(e);
      break;
    case 22:
      var t = e.stateNode;
      e.memoizedState !== null && t._visibility & 2 && (e.return === null || e.return.tag !== 13) ? (t._visibility &= -3, Mc(e)) : jl(e);
      break;
    default:
      jl(e);
  }
}
function Mc(e) {
  var t = e.deletions;
  if ((e.flags & 16) !== 0) {
    if (t !== null) for (var a = 0; a < t.length; a++) {
      var l = t[a];
      se = l, _0(l, e);
    }
    W0(e);
  }
  for (e = e.child; e !== null;) {
    switch (t = e, t.tag) {
      case 0:
      case 11:
      case 15:
        ta(8, t, t.return), Mc(t);
        break;
      case 22:
        a = t.stateNode, a._visibility & 2 && (a._visibility &= -3, Mc(t));
        break;
      default:
        Mc(t);
    }
    e = e.sibling;
  }
}
function _0(e, t) {
  for (; se !== null;) {
    var a = se;
    switch (a.tag) {
      case 0:
      case 11:
      case 15:
        ta(8, a, t);
        break;
      case 23:
      case 22:
        if (a.memoizedState !== null && a.memoizedState.cachePool !== null) {
          var l = a.memoizedState.cachePool.pool;
          l != null && l.refCount++;
        }
        break;
      case 24:
        Un(a.memoizedState.cache);
    }
    if (l = a.child, l !== null) l.return = a, se = l;else e: for (a = e; se !== null;) {
      l = se;
      var n = l.sibling,
        c = l.return;
      if ($0(l), l === a) {
        se = null;
        break e;
      }
      if (n !== null) {
        n.return = c, se = n;
        break e;
      }
      se = c;
    }
  }
}
var cq = {
    getCacheForType: function (e) {
      var t = he(ce),
        a = t.data.get(e);
      return a === void 0 && (a = e(), t.data.set(e, a)), a;
    },
    cacheSignal: function () {
      return he(ce).controller.signal;
    }
  },
  rq = typeof WeakMap === "function" ? WeakMap : Map,
  v = 0,
  A = null,
  U = null,
  T = 0,
  M = 0,
  Be = null,
  jt = !1,
  Dl = !1,
  $f = !1,
  Ft = 0,
  ee = 0,
  aa = 0,
  xa = 0,
  Mf = 0,
  Xe = 0,
  ql = 0,
  on = null,
  De = null,
  vs = !1,
  Kr = 0,
  O0 = 0,
  fr = 1 / 0,
  ur = null,
  Wt = null,
  ie = 0,
  wt = null,
  yl = null,
  Jt = 0,
  Ns = 0,
  $s = null,
  I0 = null,
  dn = 0,
  Ms = null;
function Ze() {
  return (v & 2) !== 0 && T !== 0 ? T & -T : F.T !== null ? jf() : ud();
}
function z0() {
  if (Xe === 0) if ((T & 536870912) === 0 || G) {
    var e = gc;
    gc <<= 1, (gc & 3932160) === 0 && (gc = 262144), Xe = e;
  } else Xe = 536870912;
  return e = Ge.current, e !== null && (e.flags |= 32), Xe;
}
function Je(e, t, a) {
  if (e === A && (M === 2 || M === 9) || e.cancelPendingCommit !== null) gl(e, 0), kt(e, T, Xe, !1);
  if (xr(e, a), (v & 2) === 0 || e !== A) e === A && ((v & 2) === 0 && (xa |= a), ee === 4 && kt(e, T, Xe, !1)), Xt(e);
}
function eb(e, t, a) {
  if ((v & 6) !== 0) throw Error(Q(327));
  var l = !a && (t & 127) === 0 && (t & e.expiredLanes) === 0 || Fn(e, t),
    n = l ? fq(e, t) : Oi(e, t, !0),
    c = l;
  do {
    if (n === 0) {
      Dl && !l && kt(e, t, 0, !1);
      break;
    } else {
      if (a = e.current.alternate, c && !iq(a)) {
        n = Oi(e, t, !1), c = !1;
        continue;
      }
      if (n === 2) {
        if (c = t, e.errorRecoveryDisabledLanes & c) var r = 0;else r = e.pendingLanes & -536870913, r = r !== 0 ? r : r & 536870912 ? 536870912 : 0;
        if (r !== 0) {
          t = r;
          e: {
            var i = e;
            n = on;
            var s = i.current.memoizedState.isDehydrated;
            if (s && (gl(i, r).flags |= 256), r = Oi(i, r, !1), r !== 2) {
              if ($f && !s) {
                i.errorRecoveryDisabledLanes |= c, xa |= c, n = 4;
                break e;
              }
              c = De, De = n, c !== null && (De === null ? De = c : De.push.apply(De, c));
            }
            n = r;
          }
          if (c = !1, n !== 2) continue;
        }
      }
      if (n === 1) {
        gl(e, 0), kt(e, t, 0, !0);
        break;
      }
      e: {
        switch (l = e, c = n, c) {
          case 0:
          case 1:
            throw Error(Q(345));
          case 4:
            if ((t & 4194048) !== t) break;
          case 6:
            kt(l, t, Xe, !jt);
            break e;
          case 2:
            De = null;
            break;
          case 3:
          case 5:
            break;
          default:
            throw Error(Q(329));
        }
        if ((t & 62914560) === t && (n = Kr + 300 - Se(), 10 < n)) {
          if (kt(l, t, Xe, !jt), Er(l, 0, !0) !== 0) break e;
          Jt = t, l.timeoutHandle = Eb(D1.bind(null, l, a, De, ur, vs, t, Xe, xa, ql, jt, c, "Throttled", -0, 0), n);
          break e;
        }
        D1(l, a, De, ur, vs, t, Xe, xa, ql, jt, c, null, -0, 0);
      }
    }
    break;
  } while (1);
  Xt(e);
}
function D1(e, t, a, l, n, c, r, i, s, o, p, y, b, q) {
  if (e.timeoutHandle = -1, y = t.subtreeFlags, y & 8192 || (y & 16785408) === 16785408) {
    y = {
      stylesheets: null,
      count: 0,
      imgCount: 0,
      imgBytes: 0,
      suspenseyImages: [],
      waitingForImages: !0,
      waitingForViewTransition: !1,
      unsuspend: Et
    }, Z0(t, c, y);
    var Y = (c & 62914560) === c ? Kr - Se() : (c & 4194048) === c ? O0 - Se() : 0;
    if (Y = jq(y, Y), Y !== null) {
      Jt = c, e.cancelPendingCommit = Y(L1.bind(null, e, t, c, a, l, n, r, i, s, p, y, null, b, q)), kt(e, c, r, !o);
      return;
    }
  }
  L1(e, t, c, a, l, n, r, i, s);
}
function iq(e) {
  for (var t = e;;) {
    var a = t.tag;
    if ((a === 0 || a === 11 || a === 15) && t.flags & 16384 && (a = t.updateQueue, a !== null && (a = a.stores, a !== null))) for (var l = 0; l < a.length; l++) {
      var n = a[l],
        c = n.getSnapshot;
      n = n.value;
      try {
        if (!Te(c(), n)) return !1;
      } catch (r) {
        return !1;
      }
    }
    if (a = t.child, t.subtreeFlags & 16384 && a !== null) a.return = t, t = a;else {
      if (t === e) break;
      for (; t.sibling === null;) {
        if (t.return === null || t.return === e) return !0;
        t = t.return;
      }
      t.sibling.return = t.return, t = t.sibling;
    }
  }
  return !0;
}
function kt(e, t, a, l) {
  t &= ~Mf, t &= ~xa, e.suspendedLanes |= t, e.pingedLanes &= ~t, l && (e.warmLanes |= t), l = e.expirationTimes;
  for (var n = t; 0 < n;) {
    var c = 31 - Ue(n),
      r = 1 << c;
    l[c] = -1, n &= ~r;
  }
  a !== 0 && rd(e, a, t);
}
function Ur() {
  return (v & 6) === 0 ? (Pn(0, !1), !1) : !0;
}
function Vf() {
  if (U !== null) {
    if (M === 0) var e = U.return;else e = U, xt = Sa = null, Rf(e), il = null, Qn = 0, e = U;
    for (; e !== null;) K0(e.alternate, e), e = e.return;
    U = null;
  }
}
function gl(e, t) {
  var a = e.timeoutHandle;
  a !== -1 && (e.timeoutHandle = -1, Jq(a)), a = e.cancelPendingCommit, a !== null && (e.cancelPendingCommit = null, a()), Jt = 0, Vf(), A = e, U = a = Yt(e.current, null), T = t, M = 0, Be = null, jt = !1, Dl = Fn(e, t), $f = !1, ql = Xe = Mf = xa = aa = ee = 0, De = on = null, vs = !1, (t & 8) !== 0 && (t |= t & 32);
  var l = e.entangledLanes;
  if (l !== 0) for (e = e.entanglements, l &= t; 0 < l;) {
    var n = 31 - Ue(l),
      c = 1 << n;
    t |= e[n], l &= ~c;
  }
  return Ft = t, Lr(), a;
}
function tb(e, t) {
  S = null, F.H = xn, t === Yl || t === Br ? (t = a1(), M = 3) : t === Qf ? (t = a1(), M = 4) : M = t === Gf ? 8 : t !== null && typeof t === "object" && typeof t.then === "function" ? 6 : 1, Be = t, U === null && (ee = 1, rr(e, ke(t, e.current)));
}
function ab() {
  var e = Ge.current;
  return e === null ? !0 : (T & 4194048) === T ? He === null ? !0 : !1 : (T & 62914560) === T || (T & 536870912) !== 0 ? e === He : !1;
}
function lb() {
  var e = F.H;
  return F.H = xn, e === null ? xn : e;
}
function nb() {
  var e = F.A;
  return F.A = cq, e;
}
function or() {
  ee = 4, jt || (T & 4194048) !== T && Ge.current !== null || (Dl = !0), (aa & 134217727) === 0 && (xa & 134217727) === 0 || A === null || kt(A, T, Xe, !1);
}
function Oi(e, t, a) {
  var l = v;
  v |= 2;
  var n = lb(),
    c = nb();
  if (A !== e || T !== t) ur = null, gl(e, t);
  t = !1;
  var r = ee;
  e: do try {
    if (M !== 0 && U !== null) {
      var i = U,
        s = Be;
      switch (M) {
        case 8:
          Vf(), r = 6;
          break e;
        case 3:
        case 2:
        case 9:
        case 6:
          Ge.current === null && (t = !0);
          var o = M;
          if (M = 0, Be = null, al(e, i, s, o), a && Dl) {
            r = 0;
            break e;
          }
          break;
        default:
          o = M, M = 0, Be = null, al(e, i, s, o);
      }
    }
    sq(), r = ee;
    break;
  } catch (p) {
    tb(e, p);
  } while (1);
  return t && e.shellSuspendCounter++, xt = Sa = null, v = l, F.H = n, F.A = c, U === null && (A = null, T = 0, Lr()), r;
}
function sq() {
  for (; U !== null;) cb(U);
}
function fq(e, t) {
  var a = v;
  v |= 2;
  var l = lb(),
    n = nb();
  A !== e || T !== t ? (ur = null, fr = Se() + 500, gl(e, t)) : Dl = Fn(e, t);
  e: do try {
    if (M !== 0 && U !== null) {
      t = U;
      var c = Be;
      t: switch (M) {
        case 1:
          M = 0, Be = null, al(e, t, c, 1);
          break;
        case 2:
        case 9:
          if (t1(c)) {
            M = 0, Be = null, J1(t);
            break;
          }
          t = function () {
            M !== 2 && M !== 9 || A !== e || (M = 7), Xt(e);
          }, c.then(t, t);
          break e;
        case 3:
          M = 7;
          break e;
        case 4:
          M = 5;
          break e;
        case 7:
          t1(c) ? (M = 0, Be = null, J1(t)) : (M = 0, Be = null, al(e, t, c, 7));
          break;
        case 5:
          var r = null;
          switch (U.tag) {
            case 26:
              r = U.memoizedState;
            case 5:
            case 27:
              var i = U;
              if (r ? Lb(r) : i.stateNode.complete) {
                M = 0, Be = null;
                var s = i.sibling;
                if (s !== null) U = s;else {
                  var o = i.return;
                  o !== null ? (U = o, Tr(o)) : U = null;
                }
                break t;
              }
          }
          M = 0, Be = null, al(e, t, c, 5);
          break;
        case 6:
          M = 0, Be = null, al(e, t, c, 6);
          break;
        case 8:
          Vf(), ee = 6;
          break e;
        default:
          throw Error(Q(462));
      }
    }
    uq();
    break;
  } catch (p) {
    tb(e, p);
  } while (1);
  if (xt = Sa = null, F.H = l, F.A = n, v = a, U !== null) return 0;
  return A = null, T = 0, Lr(), ee;
}
function uq() {
  for (; U !== null && !Fp();) cb(U);
}
function cb(e) {
  var t = S0(e.alternate, e, Ft);
  e.memoizedProps = e.pendingProps, t === null ? Tr(e) : U = t;
}
function J1(e) {
  var t = e,
    a = t.alternate;
  switch (t.tag) {
    case 15:
    case 0:
      t = g1(a, t, t.pendingProps, t.type, void 0, T);
      break;
    case 11:
      t = g1(a, t, t.pendingProps, t.type.render, t.ref, T);
      break;
    case 5:
      Rf(t);
    default:
      K0(a, t), t = U = Gd(t, Ft), t = S0(a, t, Ft);
  }
  e.memoizedProps = e.pendingProps, t === null ? Tr(e) : U = t;
}
function al(e, t, a, l) {
  xt = Sa = null, Rf(t), il = null, Qn = 0;
  var n = t.return;
  try {
    if (Ih(e, n, t, a, T)) {
      ee = 1, rr(e, ke(a, e.current)), U = null;
      return;
    }
  } catch (c) {
    if (n !== null) throw U = n, c;
    ee = 1, rr(e, ke(a, e.current)), U = null;
    return;
  }
  if (t.flags & 32768) {
    if (G || l === 1) e = !0;else if (Dl || (T & 536870912) !== 0) e = !1;else if (jt = e = !0, l === 2 || l === 9 || l === 3 || l === 6) l = Ge.current, l !== null && l.tag === 13 && (l.flags |= 16384);
    rb(t, e);
  } else Tr(t);
}
function Tr(e) {
  var t = e;
  do {
    if ((t.flags & 32768) !== 0) {
      rb(t, jt);
      return;
    }
    e = t.return;
    var a = tq(t.alternate, t, Ft);
    if (a !== null) {
      U = a;
      return;
    }
    if (t = t.sibling, t !== null) {
      U = t;
      return;
    }
    U = t = e;
  } while (t !== null);
  ee === 0 && (ee = 5);
}
function rb(e, t) {
  do {
    var a = aq(e.alternate, e);
    if (a !== null) {
      a.flags &= 32767, U = a;
      return;
    }
    if (a = e.return, a !== null && (a.flags |= 32768, a.subtreeFlags = 0, a.deletions = null), !t && (e = e.sibling, e !== null)) {
      U = e;
      return;
    }
    U = e = a;
  } while (e !== null);
  ee = 6, U = null;
}
function L1(e, t, a, l, n, c, r, i, s) {
  e.cancelPendingCommit = null;
  do Gr(); while (ie !== 0);
  if ((v & 6) !== 0) throw Error(Q(327));
  if (t !== null) {
    if (t === e.current) throw Error(Q(177));
    if (c = t.lanes | t.childLanes, c |= bf, $p(e, a, c, r, i, s), e === A && (U = A = null, T = 0), yl = t, wt = e, Jt = a, Ns = c, $s = n, I0 = l, (t.subtreeFlags & 10256) !== 0 || (t.flags & 10256) !== 0 ? (e.callbackNode = null, e.callbackPriority = 0, pq(wc, function () {
      return ob(), null;
    })) : (e.callbackNode = null, e.callbackPriority = 0), l = (t.flags & 13878) !== 0, (t.subtreeFlags & 13878) !== 0 || l) {
      l = F.T, F.T = null, n = N.p, N.p = 2, r = v, v |= 4;
      try {
        lq(e, t, a);
      } finally {
        v = r, N.p = n, F.T = l;
      }
    }
    ie = 1, ib(), sb(), fb();
  }
}
function ib() {
  if (ie === 1) {
    ie = 0;
    var e = wt,
      t = yl,
      a = (t.flags & 13878) !== 0;
    if ((t.subtreeFlags & 13878) !== 0 || a) {
      a = F.T, F.T = null;
      var l = N.p;
      N.p = 2;
      var n = v;
      v |= 4;
      try {
        k0(t, e);
        var c = Zs,
          r = Bd(e.containerInfo),
          {
            focusedElem: i,
            selectionRange: s
          } = c;
        if (r !== i && i && i.ownerDocument && Rd(i.ownerDocument.documentElement, i)) {
          if (s !== null && df(i)) {
            var {
              start: o,
              end: p
            } = s;
            if (p === void 0 && (p = o), "selectionStart" in i) i.selectionStart = o, i.selectionEnd = Math.min(p, i.value.length);else {
              var y = i.ownerDocument || document,
                b = y && y.defaultView || window;
              if (b.getSelection) {
                var q = b.getSelection(),
                  Y = i.textContent.length,
                  g = Math.min(s.start, Y),
                  J = s.end === void 0 ? g : Math.min(s.end, Y);
                !q.extend && g > J && (r = J, J = g, g = r);
                var f = Wo(i, g),
                  u = Wo(i, J);
                if (f && u && (q.rangeCount !== 1 || q.anchorNode !== f.node || q.anchorOffset !== f.offset || q.focusNode !== u.node || q.focusOffset !== u.offset)) {
                  var d = y.createRange();
                  d.setStart(f.node, f.offset), q.removeAllRanges(), g > J ? (q.addRange(d), q.extend(u.node, u.offset)) : (d.setEnd(u.node, u.offset), q.addRange(d));
                }
              }
            }
          }
          y = [];
          for (q = i; q = q.parentNode;) q.nodeType === 1 && y.push({
            element: q,
            left: q.scrollLeft,
            top: q.scrollTop
          });
          typeof i.focus === "function" && i.focus();
          for (i = 0; i < y.length; i++) {
            var h = y[i];
            h.element.scrollLeft = h.left, h.element.scrollTop = h.top;
          }
        }
        mr = !!Hs, Zs = Hs = null;
      } finally {
        v = n, N.p = l, F.T = a;
      }
    }
    e.current = t, ie = 2;
  }
}
function sb() {
  if (ie === 2) {
    ie = 0;
    var e = wt,
      t = yl,
      a = (t.flags & 8772) !== 0;
    if ((t.subtreeFlags & 8772) !== 0 || a) {
      a = F.T, F.T = null;
      var l = N.p;
      N.p = 2;
      var n = v;
      v |= 4;
      try {
        N0(e, t.alternate, t);
      } finally {
        v = n, N.p = l, F.T = a;
      }
    }
    ie = 3;
  }
}
function fb() {
  if (ie === 4 || ie === 3) {
    ie = 0, Xp();
    var e = wt,
      t = yl,
      a = Jt,
      l = I0;
    (t.subtreeFlags & 10256) !== 0 || (t.flags & 10256) !== 0 ? ie = 5 : (ie = 0, yl = wt = null, ub(e, e.pendingLanes));
    var n = e.pendingLanes;
    if (n === 0 && (Wt = null), nf(a), t = t.stateNode, Ke && typeof Ke.onCommitFiberRoot === "function") try {
      Ke.onCommitFiberRoot(Cn, t, void 0, (t.current.flags & 128) === 128);
    } catch (s) {}
    if (l !== null) {
      t = F.T, n = N.p, N.p = 2, F.T = null;
      try {
        for (var c = e.onRecoverableError, r = 0; r < l.length; r++) {
          var i = l[r];
          c(i.value, {
            componentStack: i.stack
          });
        }
      } finally {
        F.T = t, N.p = n;
      }
    }
    (Jt & 3) !== 0 && Gr(), Xt(e), n = e.pendingLanes, (a & 261930) !== 0 && (n & 42) !== 0 ? e === Ms ? dn++ : (dn = 0, Ms = e) : dn = 0, Pn(0, !1);
  }
}
function ub(e, t) {
  (e.pooledCacheLanes &= t) === 0 && (t = e.pooledCache, t != null && (e.pooledCache = null, Un(t)));
}
function Gr() {
  return ib(), sb(), fb(), ob();
}
function ob() {
  if (ie !== 5) return !1;
  var e = wt,
    t = Ns;
  Ns = 0;
  var a = nf(Jt),
    l = F.T,
    n = N.p;
  try {
    N.p = 32 > a ? 32 : a, F.T = null, a = $s, $s = null;
    var c = wt,
      r = Jt;
    if (ie = 0, yl = wt = null, Jt = 0, (v & 6) !== 0) throw Error(Q(331));
    var i = v;
    if (v |= 4, w0(c.current), H0(c, c.current, r, a), v = i, Pn(0, !1), Ke && typeof Ke.onPostCommitFiberRoot === "function") try {
      Ke.onPostCommitFiberRoot(Cn, c);
    } catch (s) {}
    return !0;
  } finally {
    N.p = n, F.T = l, ub(e, t);
  }
}
function R1(e, t, a) {
  t = ke(a, t), t = Us(e.stateNode, t, 2), e = Ea(e, t, 2), e !== null && (xr(e, 2), Xt(e));
}
function V(e, t, a) {
  if (e.tag === 3) R1(e, e, a);else for (; t !== null;) {
    if (t.tag === 3) {
      R1(t, e, a);
      break;
    } else if (t.tag === 1) {
      var l = t.stateNode;
      if (typeof t.type.getDerivedStateFromError === "function" || typeof l.componentDidCatch === "function" && (Wt === null || !Wt.has(l))) {
        e = ke(a, e), a = L0(2), l = Ea(t, a, 2), l !== null && (R0(a, l, t, e), xr(l, 2), Xt(l));
        break;
      }
    }
    t = t.return;
  }
}
function Ii(e, t, a) {
  var l = e.pingCache;
  if (l === null) {
    l = e.pingCache = new rq();
    var n = new Set();
    l.set(t, n);
  } else n = l.get(t), n === void 0 && (n = new Set(), l.set(t, n));
  n.has(a) || ($f = !0, n.add(a), e = oq.bind(null, e, t, a), t.then(e, e));
}
function oq(e, t, a) {
  var l = e.pingCache;
  l !== null && l.delete(t), e.pingedLanes |= e.suspendedLanes & a, e.warmLanes &= ~a, A === e && (T & a) === a && (ee === 4 || ee === 3 && (T & 62914560) === T && 300 > Se() - Kr ? (v & 2) === 0 && gl(e, 0) : Mf |= a, ql === T && (ql = 0)), Xt(e);
}
function db(e, t) {
  t === 0 && (t = cd()), e = Xa(e, t), e !== null && (xr(e, t), Xt(e));
}
function dq(e) {
  var t = e.memoizedState,
    a = 0;
  t !== null && (a = t.retryLane), db(e, a);
}
function bq(e, t) {
  var a = 0;
  switch (e.tag) {
    case 31:
    case 13:
      var {
        stateNode: l,
        memoizedState: n
      } = e;
      n !== null && (a = n.retryLane);
      break;
    case 19:
      l = e.stateNode;
      break;
    case 22:
      l = e.stateNode._retryCache;
      break;
    default:
      throw Error(Q(314));
  }
  l !== null && l.delete(t), db(e, a);
}
function pq(e, t) {
  return lf(e, t);
}
var dr = null,
  ja = null,
  Vs = !1,
  br = !1,
  zi = !1,
  At = 0;
function Xt(e) {
  e !== ja && e.next === null && (ja === null ? dr = ja = e : ja = ja.next = e), br = !0, Vs || (Vs = !0, qq());
}
function Pn(e, t) {
  if (!zi && br) {
    zi = !0;
    do {
      var a = !1;
      for (var l = dr; l !== null;) {
        if (!t) if (e !== 0) {
          var n = l.pendingLanes;
          if (n === 0) var c = 0;else {
            var r = l.suspendedLanes,
              i = l.pingedLanes;
            c = (1 << 31 - Ue(42 | e) + 1) - 1, c &= n & ~(r & ~i), c = c & 201326741 ? c & 201326741 | 1 : c ? c | 2 : 0;
          }
          c !== 0 && (a = !0, B1(l, c));
        } else c = T, c = Er(l, l === A ? c : 0, l.cancelPendingCommit !== null || l.timeoutHandle !== -1), (c & 3) === 0 || Fn(l, c) || (a = !0, B1(l, c));
        l = l.next;
      }
    } while (a);
    zi = !1;
  }
}
function hq() {
  bb();
}
function bb() {
  br = Vs = !1;
  var e = 0;
  At !== 0 && Dq() && (e = At);
  for (var t = Se(), a = null, l = dr; l !== null;) {
    var n = l.next,
      c = pb(l, t);
    if (c === 0) l.next = null, a === null ? dr = n : a.next = n, n === null && (ja = a);else if (a = l, e !== 0 || (c & 3) !== 0) br = !0;
    l = n;
  }
  ie !== 0 && ie !== 5 || Pn(e, !1), At !== 0 && (At = 0);
}
function pb(e, t) {
  for (var {
      suspendedLanes: a,
      pingedLanes: l,
      expirationTimes: n
    } = e, c = e.pendingLanes & -62914561; 0 < c;) {
    var r = 31 - Ue(c),
      i = 1 << r,
      s = n[r];
    if (s === -1) {
      if ((i & a) === 0 || (i & l) !== 0) n[r] = Np(i, t);
    } else s <= t && (e.expiredLanes |= i);
    c &= ~i;
  }
  if (t = A, a = T, a = Er(e, e === t ? a : 0, e.cancelPendingCommit !== null || e.timeoutHandle !== -1), l = e.callbackNode, a === 0 || e === t && (M === 2 || M === 9) || e.cancelPendingCommit !== null) return l !== null && l !== null && Ci(l), e.callbackNode = null, e.callbackPriority = 0;
  if ((a & 3) === 0 || Fn(e, a)) {
    if (t = a & -a, t === e.callbackPriority) return t;
    switch (l !== null && Ci(l), nf(a)) {
      case 2:
      case 8:
        a = ld;
        break;
      case 32:
        a = wc;
        break;
      case 268435456:
        a = nd;
        break;
      default:
        a = wc;
    }
    return l = hb.bind(null, e), a = lf(a, l), e.callbackPriority = t, e.callbackNode = a, t;
  }
  return l !== null && l !== null && Ci(l), e.callbackPriority = 2, e.callbackNode = null, 2;
}
function hb(e, t) {
  if (ie !== 0 && ie !== 5) return e.callbackNode = null, e.callbackPriority = 0, null;
  var a = e.callbackNode;
  if (Gr() && e.callbackNode !== a) return null;
  var l = T;
  if (l = Er(e, e === A ? l : 0, e.cancelPendingCommit !== null || e.timeoutHandle !== -1), l === 0) return null;
  return eb(e, l, t), pb(e, Se()), e.callbackNode != null && e.callbackNode === a ? hb.bind(null, e) : null;
}
function B1(e, t) {
  if (Gr()) return null;
  eb(e, t, !0);
}
function qq() {
  Lq(function () {
    (v & 6) !== 0 ? lf(ad, hq) : bb();
  });
}
function jf() {
  if (At === 0) {
    var e = bl;
    e === 0 && (e = yc, yc <<= 1, (yc & 261888) === 0 && (yc = 256)), At = e;
  }
  return At;
}
function C1(e) {
  return e == null || typeof e === "symbol" || typeof e === "boolean" ? null : typeof e === "function" ? e : Xc("" + e);
}
function F1(e, t) {
  var a = t.ownerDocument.createElement("input");
  return a.name = t.name, a.value = t.value, e.id && __tunnel.setAttr(a, "form", e.id), t.parentNode.insertBefore(a, t), e = new FormData(e), a.parentNode.removeChild(a), e;
}
function yq(e, t, a, l, n) {
  if (t === "submit" && a && a.stateNode === n) {
    var c = C1((n[Le] || null).action),
      r = l.submitter;
    r && (t = (t = r[Le] || null) ? C1(t.formAction) : r.getAttribute("formAction"), t !== null && (c = t, r = null));
    var i = new Yr("action", "action", null, l, n);
    e.push({
      event: i,
      listeners: [{
        instance: null,
        listener: function () {
          if (l.defaultPrevented) {
            if (At !== 0) {
              var s = r ? F1(n, r) : new FormData(n);
              Ss(a, {
                pending: !0,
                data: s,
                method: n.method,
                action: c
              }, null, s);
            }
          } else typeof c === "function" && (i.preventDefault(), s = r ? F1(n, r) : new FormData(n), Ss(a, {
            pending: !0,
            data: s,
            method: n.method,
            action: c
          }, c, s));
        },
        currentTarget: n
      }]
    });
  }
}
for (Il = 0; Il < Qs.length; Il++) zl = Qs[Il], js = zl.toLowerCase(), ks = zl[0].toUpperCase() + zl.slice(1), ze(js, "on" + ks);
var zl, js, ks, Il;
ze(Fd, "onAnimationEnd");
ze(Xd, "onAnimationIteration");
ze(Sd, "onAnimationStart");
ze("dblclick", "onDoubleClick");
ze("focusin", "onFocus");
ze("focusout", "onBlur");
ze(Sh, "onTransitionRun");
ze(Kh, "onTransitionStart");
ze(Uh, "onTransitionCancel");
ze(Kd, "onTransitionEnd");
ol("onMouseEnter", ["mouseout", "mouseover"]);
ol("onMouseLeave", ["mouseout", "mouseover"]);
ol("onPointerEnter", ["pointerout", "pointerover"]);
ol("onPointerLeave", ["pointerout", "pointerover"]);
Ba("onChange", "change click focusin focusout input keydown keyup selectionchange".split(" "));
Ba("onSelect", "focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange".split(" "));
Ba("onBeforeInput", ["compositionend", "keypress", "textInput", "paste"]);
Ba("onCompositionEnd", "compositionend focusout keydown keypress keyup mousedown".split(" "));
Ba("onCompositionStart", "compositionstart focusout keydown keypress keyup mousedown".split(" "));
Ba("onCompositionUpdate", "compositionupdate focusout keydown keypress keyup mousedown".split(" "));
var Yn = "abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting".split(" "),
  gq = new Set("beforetoggle cancel close invalid load scroll scrollend toggle".split(" ").concat(Yn));
function qb(e, t) {
  t = (t & 4) !== 0;
  for (var a = 0; a < e.length; a++) {
    var l = e[a],
      n = l.event;
    l = l.listeners;
    e: {
      var c = void 0;
      if (t) for (var r = l.length - 1; 0 <= r; r--) {
        var i = l[r],
          s = i.instance,
          o = i.currentTarget;
        if (i = i.listener, s !== c && n.isPropagationStopped()) break e;
        c = i, n.currentTarget = o;
        try {
          c(n);
        } catch (p) {
          Oc(p);
        }
        n.currentTarget = null, c = s;
      } else for (r = 0; r < l.length; r++) {
        if (i = l[r], s = i.instance, o = i.currentTarget, i = i.listener, s !== c && n.isPropagationStopped()) break e;
        c = i, n.currentTarget = o;
        try {
          c(n);
        } catch (p) {
          Oc(p);
        }
        n.currentTarget = null, c = s;
      }
    }
  }
}
function K(e, t) {
  var a = t[ds];
  a === void 0 && (a = t[ds] = new Set());
  var l = e + "__bubble";
  a.has(l) || (gb(t, e, 2, !1), a.add(l));
}
function es(e, t, a) {
  var l = 0;
  t && (l |= 4), gb(a, e, l, t);
}
var Rc = "_reactListening" + Math.random().toString(36).slice(2);
function yb(e) {
  if (!e[Rc]) {
    e[Rc] = !0, od.forEach(function (a) {
      a !== "selectionchange" && (gq.has(a) || es(a, !1, e), es(a, !0, e));
    });
    var t = e.nodeType === 9 ? e : e.ownerDocument;
    t === null || t[Rc] || (t[Rc] = !0, es("selectionchange", !1, t));
  }
}
function gb(e, t, a, l) {
  switch (Cb(t)) {
    case 2:
      var n = Wq;
      break;
    case 8:
      n = wq;
      break;
    default:
      n = Zf;
  }
  a = n.bind(null, t, a, e), n = void 0, !ys || t !== "touchstart" && t !== "touchmove" && t !== "wheel" || (n = !0), l ? n !== void 0 ? e.addEventListener(t, a, {
    capture: !0,
    passive: n
  }) : e.addEventListener(t, a, !0) : n !== void 0 ? e.addEventListener(t, a, {
    passive: n
  }) : e.addEventListener(t, a, !1);
}
function ts(e, t, a, l, n) {
  var c = l;
  if ((t & 1) === 0 && (t & 2) === 0 && l !== null) e: for (;;) {
    if (l === null) return;
    var r = l.tag;
    if (r === 3 || r === 4) {
      var i = l.stateNode.containerInfo;
      if (i === n) break;
      if (r === 4) for (r = l.return; r !== null;) {
        var s = r.tag;
        if ((s === 3 || s === 4) && r.stateNode.containerInfo === n) return;
        r = r.return;
      }
      for (; i !== null;) {
        if (r = Za(i), r === null) return;
        if (s = r.tag, s === 5 || s === 6 || s === 26 || s === 27) {
          l = c = r;
          continue e;
        }
        i = i.parentNode;
      }
    }
    l = l.return;
  }
  md(function () {
    var o = c,
      p = sf(a),
      y = [];
    e: {
      var b = Ud.get(e);
      if (b !== void 0) {
        var q = Yr,
          Y = e;
        switch (e) {
          case "keypress":
            if (Kc(a) === 0) break e;
          case "keydown":
          case "keyup":
            q = uh;
            break;
          case "focusin":
            Y = "focus", q = Ui;
            break;
          case "focusout":
            Y = "blur", q = Ui;
            break;
          case "beforeblur":
          case "afterblur":
            q = Ui;
            break;
          case "click":
            if (a.button === 2) break e;
          case "auxclick":
          case "dblclick":
          case "mousedown":
          case "mousemove":
          case "mouseup":
          case "mouseout":
          case "mouseover":
          case "contextmenu":
            q = No;
            break;
          case "drag":
          case "dragend":
          case "dragenter":
          case "dragexit":
          case "dragleave":
          case "dragover":
          case "dragstart":
          case "drop":
            q = Ip;
            break;
          case "touchcancel":
          case "touchend":
          case "touchmove":
          case "touchstart":
            q = bh;
            break;
          case Fd:
          case Xd:
          case Sd:
            q = th;
            break;
          case Kd:
            q = hh;
            break;
          case "scroll":
          case "scrollend":
            q = _p;
            break;
          case "wheel":
            q = yh;
            break;
          case "copy":
          case "cut":
          case "paste":
            q = lh;
            break;
          case "gotpointercapture":
          case "lostpointercapture":
          case "pointercancel":
          case "pointerdown":
          case "pointermove":
          case "pointerout":
          case "pointerover":
          case "pointerup":
            q = Mo;
            break;
          case "toggle":
          case "beforetoggle":
            q = mh;
        }
        var g = (t & 4) !== 0,
          J = !g && (e === "scroll" || e === "scrollend"),
          f = g ? b !== null ? b + "Capture" : null : b;
        g = [];
        for (var u = o, d; u !== null;) {
          var h = u;
          if (d = h.stateNode, h = h.tag, h !== 5 && h !== 26 && h !== 27 || d === null || f === null || (h = hn(u, f), h != null && g.push(Dn(u, h, d))), J) break;
          u = u.return;
        }
        0 < g.length && (b = new q(b, Y, null, a, p), y.push({
          event: b,
          listeners: g
        }));
      }
    }
    if ((t & 7) === 0) {
      e: {
        if (b = e === "mouseover" || e === "pointerover", q = e === "mouseout" || e === "pointerout", b && a !== qs && (Y = a.relatedTarget || a.fromElement) && (Za(Y) || Y[Xn])) break e;
        if (q || b) {
          if (b = p.window === p ? p : (b = p.ownerDocument) ? b.defaultView || b.parentWindow : window, q) {
            if (Y = a.relatedTarget || a.toElement, q = o, Y = Y ? Za(Y) : null, Y !== null && (J = Bn(Y), g = Y.tag, Y !== J || g !== 5 && g !== 27 && g !== 6)) Y = null;
          } else q = null, Y = o;
          if (q !== Y) {
            if (g = No, h = "onMouseLeave", f = "onMouseEnter", u = "mouse", e === "pointerout" || e === "pointerover") g = Mo, h = "onPointerLeave", f = "onPointerEnter", u = "pointer";
            if (J = q == null ? b : Zl(q), d = Y == null ? b : Zl(Y), b = new g(h, u + "leave", q, a, p), b.target = J, b.relatedTarget = d, h = null, Za(p) === o && (g = new g(f, u + "enter", Y, a, p), g.target = d, g.relatedTarget = J, h = g), J = h, q && Y) t: {
              g = mq, f = q, u = Y, d = 0;
              for (h = f; h; h = g(h)) d++;
              h = 0;
              for (var D = u; D; D = g(D)) h++;
              for (; 0 < d - h;) f = g(f), d--;
              for (; 0 < h - d;) u = g(u), h--;
              for (; d--;) {
                if (f === u || u !== null && f === u.alternate) {
                  g = f;
                  break t;
                }
                f = g(f), u = g(u);
              }
              g = null;
            } else g = null;
            q !== null && X1(y, b, q, g, !1), Y !== null && J !== null && X1(y, J, Y, g, !0);
          }
        }
      }
      e: {
        if (b = o ? Zl(o) : window, q = b.nodeName && b.nodeName.toLowerCase(), q === "select" || q === "input" && b.type === "file") var R = Ao;else if (ko(b)) {
          if (Jd) R = Ch;else {
            R = Rh;
            var x = Lh;
          }
        } else q = b.nodeName, !q || q.toLowerCase() !== "input" || b.type !== "checkbox" && b.type !== "radio" ? o && rf(o.elementType) && (R = Ao) : R = Bh;
        if (R && (R = R(e, o))) {
          Dd(y, R, a, p);
          break e;
        }
        x && x(e, b, o), e === "focusout" && o && b.type === "number" && o.memoizedProps.value != null && hs(b, "number", b.value);
      }
      switch (x = o ? Zl(o) : window, e) {
        case "focusin":
          if (ko(x) || x.contentEditable === "true") _a = x, gs = o, an = null;
          break;
        case "focusout":
          an = gs = _a = null;
          break;
        case "mousedown":
          ms = !0;
          break;
        case "contextmenu":
        case "mouseup":
        case "dragend":
          ms = !1, wo(y, a, p);
          break;
        case "selectionchange":
          if (Xh) break;
        case "keydown":
        case "keyup":
          wo(y, a, p);
      }
      var B;
      if (of) e: {
        switch (e) {
          case "compositionstart":
            var C = "onCompositionStart";
            break e;
          case "compositionend":
            C = "onCompositionEnd";
            break e;
          case "compositionupdate":
            C = "onCompositionUpdate";
            break e;
        }
        C = void 0;
      } else wa ? xd(e, a) && (C = "onCompositionEnd") : e === "keydown" && a.keyCode === 229 && (C = "onCompositionStart");
      if (C && (Ed && a.locale !== "ko" && (wa || C !== "onCompositionStart" ? C === "onCompositionEnd" && wa && (B = Qd()) : (Vt = p, ff = "value" in Vt ? Vt.value : Vt.textContent, wa = !0)), x = pr(o, C), 0 < x.length && (C = new $o(C, e, null, a, p), y.push({
        event: C,
        listeners: x
      }), B ? __tunnel.setUrlProp(C, "data", B) : (B = Yd(a), B !== null && __tunnel.setUrlProp(C, "data", B)))), B = Eh ? xh(e, a) : Yh(e, a)) C = pr(o, "onBeforeInput"), 0 < C.length && (x = new $o("onBeforeInput", "beforeinput", null, a, p), y.push({
        event: x,
        listeners: C
      }), __tunnel.setUrlProp(x, "data", B));
      yq(y, e, o, a, p);
    }
    qb(y, t);
  });
}
function Dn(e, t, a) {
  return {
    instance: e,
    listener: t,
    currentTarget: a
  };
}
function pr(e, t) {
  for (var a = t + "Capture", l = []; e !== null;) {
    var n = e,
      c = n.stateNode;
    if (n = n.tag, n !== 5 && n !== 26 && n !== 27 || c === null || (n = hn(e, a), n != null && l.unshift(Dn(e, n, c)), n = hn(e, t), n != null && l.push(Dn(e, n, c))), e.tag === 3) return l;
    e = e.return;
  }
  return [];
}
function mq(e) {
  if (e === null) return null;
  do e = e.return; while (e && e.tag !== 5 && e.tag !== 27);
  return e ? e : null;
}
function X1(e, t, a, l, n) {
  for (var c = t._reactName, r = []; a !== null && a !== l;) {
    var i = a,
      s = i.alternate,
      o = i.stateNode;
    if (i = i.tag, s !== null && s === l) break;
    i !== 5 && i !== 26 && i !== 27 || o === null || (s = o, n ? (o = hn(a, c), o != null && r.unshift(Dn(a, o, s))) : n || (o = hn(a, c), o != null && r.push(Dn(a, o, s)))), a = a.return;
  }
  r.length !== 0 && e.push({
    event: t,
    listeners: r
  });
}
var Qq = /\r\n?/g,
  Eq = /\u0000|\uFFFD/g;
function S1(e) {
  return (typeof e === "string" ? e : "" + e).replace(Qq, `
`).replace(Eq, "");
}
function mb(e, t) {
  return t = S1(t), S1(e) === t ? !0 : !1;
}
function j(e, t, a, l, n, c) {
  switch (a) {
    case "children":
      typeof l === "string" ? t === "body" || t === "textarea" && l === "" || dl(e, l) : (typeof l === "number" || typeof l === "bigint") && t !== "body" && dl(e, "" + l);
      break;
    case "className":
      Qc(e, "class", l);
      break;
    case "tabIndex":
      Qc(e, "tabindex", l);
      break;
    case "dir":
    case "role":
    case "viewBox":
    case "width":
    case "height":
      Qc(e, a, l);
      break;
    case "style":
      gd(e, l, c);
      break;
    case "data":
      if (t !== "object") {
        Qc(e, "data", l);
        break;
      }
    case "src":
    case "href":
      if (l === "" && (t !== "a" || a !== "href")) {
        e.removeAttribute(a);
        break;
      }
      if (l == null || typeof l === "function" || typeof l === "symbol" || typeof l === "boolean") {
        e.removeAttribute(a);
        break;
      }
      l = Xc("" + l), __tunnel.setAttr(e, a, l);
      break;
    case "action":
    case "formAction":
      if (typeof l === "function") {
        __tunnel.setAttr(e, a, "javascript:throw new Error('A React form was unexpectedly submitted. If you called form.submit() manually, consider using form.requestSubmit() instead. If you\\'re trying to use event.stopPropagation() in a submit event handler, consider also calling event.preventDefault().')");
        break;
      } else typeof c === "function" && (a === "formAction" ? (t !== "input" && j(e, t, "name", n.name, n, null), j(e, t, "formEncType", n.formEncType, n, null), j(e, t, "formMethod", n.formMethod, n, null), j(e, t, "formTarget", n.formTarget, n, null)) : (j(e, t, "encType", n.encType, n, null), j(e, t, "method", n.method, n, null), j(e, t, "target", n.target, n, null)));
      if (l == null || typeof l === "symbol" || typeof l === "boolean") {
        e.removeAttribute(a);
        break;
      }
      l = Xc("" + l), __tunnel.setAttr(e, a, l);
      break;
    case "onClick":
      l != null && (e.onclick = Et);
      break;
    case "onScroll":
      l != null && K("scroll", e);
      break;
    case "onScrollEnd":
      l != null && K("scrollend", e);
      break;
    case "dangerouslySetInnerHTML":
      if (l != null) {
        if (typeof l !== "object" || !("__html" in l)) throw Error(Q(61));
        if (a = l.__html, a != null) {
          if (n.children != null) throw Error(Q(60));
          __tunnel.setInnerHTML(e, a, "innerHTML");
        }
      }
      break;
    case "multiple":
      e.multiple = l && typeof l !== "function" && typeof l !== "symbol";
      break;
    case "muted":
      e.muted = l && typeof l !== "function" && typeof l !== "symbol";
      break;
    case "suppressContentEditableWarning":
    case "suppressHydrationWarning":
    case "defaultValue":
    case "defaultChecked":
    case "innerHTML":
    case "ref":
      break;
    case "autoFocus":
      break;
    case "xlinkHref":
      if (l == null || typeof l === "function" || typeof l === "boolean" || typeof l === "symbol") {
        e.removeAttribute("xlink:href");
        break;
      }
      a = Xc("" + l), __tunnel.setAttrNS(e, "http://www.w3.org/1999/xlink", "xlink:href", a);
      break;
    case "contentEditable":
    case "spellCheck":
    case "draggable":
    case "value":
    case "autoReverse":
    case "externalResourcesRequired":
    case "focusable":
    case "preserveAlpha":
      l != null && typeof l !== "function" && typeof l !== "symbol" ? __tunnel.setAttr(e, a, "" + l) : e.removeAttribute(a);
      break;
    case "inert":
    case "allowFullScreen":
    case "async":
    case "autoPlay":
    case "controls":
    case "default":
    case "defer":
    case "disabled":
    case "disablePictureInPicture":
    case "disableRemotePlayback":
    case "formNoValidate":
    case "hidden":
    case "loop":
    case "noModule":
    case "noValidate":
    case "open":
    case "playsInline":
    case "readOnly":
    case "required":
    case "reversed":
    case "scoped":
    case "seamless":
    case "itemScope":
      l && typeof l !== "function" && typeof l !== "symbol" ? __tunnel.setAttr(e, a, "") : e.removeAttribute(a);
      break;
    case "capture":
    case "download":
      l === !0 ? __tunnel.setAttr(e, a, "") : l !== !1 && l != null && typeof l !== "function" && typeof l !== "symbol" ? __tunnel.setAttr(e, a, l) : e.removeAttribute(a);
      break;
    case "cols":
    case "rows":
    case "size":
    case "span":
      l != null && typeof l !== "function" && typeof l !== "symbol" && !isNaN(l) && 1 <= l ? __tunnel.setAttr(e, a, l) : e.removeAttribute(a);
      break;
    case "rowSpan":
    case "start":
      l == null || typeof l === "function" || typeof l === "symbol" || isNaN(l) ? e.removeAttribute(a) : __tunnel.setAttr(e, a, l);
      break;
    case "popover":
      K("beforetoggle", e), K("toggle", e), Fc(e, "popover", l);
      break;
    case "xlinkActuate":
      bt(e, "http://www.w3.org/1999/xlink", "xlink:actuate", l);
      break;
    case "xlinkArcrole":
      bt(e, "http://www.w3.org/1999/xlink", "xlink:arcrole", l);
      break;
    case "xlinkRole":
      bt(e, "http://www.w3.org/1999/xlink", "xlink:role", l);
      break;
    case "xlinkShow":
      bt(e, "http://www.w3.org/1999/xlink", "xlink:show", l);
      break;
    case "xlinkTitle":
      bt(e, "http://www.w3.org/1999/xlink", "xlink:title", l);
      break;
    case "xlinkType":
      bt(e, "http://www.w3.org/1999/xlink", "xlink:type", l);
      break;
    case "xmlBase":
      bt(e, "http://www.w3.org/XML/1998/namespace", "xml:base", l);
      break;
    case "xmlLang":
      bt(e, "http://www.w3.org/XML/1998/namespace", "xml:lang", l);
      break;
    case "xmlSpace":
      bt(e, "http://www.w3.org/XML/1998/namespace", "xml:space", l);
      break;
    case "is":
      Fc(e, "is", l);
      break;
    case "innerText":
    case "textContent":
      break;
    default:
      if (!(2 < a.length) || a[0] !== "o" && a[0] !== "O" || a[1] !== "n" && a[1] !== "N") a = Wp.get(a) || a, Fc(e, a, l);
  }
}
function As(e, t, a, l, n, c) {
  switch (a) {
    case "style":
      gd(e, l, c);
      break;
    case "dangerouslySetInnerHTML":
      if (l != null) {
        if (typeof l !== "object" || !("__html" in l)) throw Error(Q(61));
        if (a = l.__html, a != null) {
          if (n.children != null) throw Error(Q(60));
          __tunnel.setInnerHTML(e, a, "innerHTML");
        }
      }
      break;
    case "children":
      typeof l === "string" ? dl(e, l) : (typeof l === "number" || typeof l === "bigint") && dl(e, "" + l);
      break;
    case "onScroll":
      l != null && K("scroll", e);
      break;
    case "onScrollEnd":
      l != null && K("scrollend", e);
      break;
    case "onClick":
      l != null && (e.onclick = Et);
      break;
    case "suppressContentEditableWarning":
    case "suppressHydrationWarning":
    case "innerHTML":
    case "ref":
      break;
    case "innerText":
    case "textContent":
      break;
    default:
      if (!dd.hasOwnProperty(a)) e: {
        if (a[0] === "o" && a[1] === "n" && (n = a.endsWith("Capture"), t = a.slice(2, n ? a.length - 7 : void 0), c = e[Le] || null, c = c != null ? c[a] : null, typeof c === "function" && e.removeEventListener(t, c, n), typeof l === "function")) {
          typeof c !== "function" && c !== null && (a in e ? e[a] = null : e.hasAttribute(a) && e.removeAttribute(a)), e.addEventListener(t, l, n);
          break e;
        }
        a in e ? e[a] = l : l === !0 ? __tunnel.setAttr(e, a, "") : Fc(e, a, l);
      }
  }
}
function qe(e, t, a) {
  switch (t) {
    case "div":
    case "span":
    case "svg":
    case "path":
    case "a":
    case "g":
    case "p":
    case "li":
      break;
    case "img":
      K("error", e), K("load", e);
      var l = !1,
        n = !1,
        c;
      for (c in a) if (a.hasOwnProperty(c)) {
        var r = a[c];
        if (r != null) switch (c) {
          case "src":
            l = !0;
            break;
          case "srcSet":
            n = !0;
            break;
          case "children":
          case "dangerouslySetInnerHTML":
            throw Error(Q(137, t));
          default:
            j(e, t, c, r, a, null);
        }
      }
      n && j(e, t, "srcSet", a.srcSet, a, null), l && j(e, t, "src", a.src, a, null);
      return;
    case "input":
      K("invalid", e);
      var i = c = r = n = null,
        s = null,
        o = null;
      for (l in a) if (a.hasOwnProperty(l)) {
        var p = a[l];
        if (p != null) switch (l) {
          case "name":
            n = p;
            break;
          case "type":
            r = p;
            break;
          case "checked":
            s = p;
            break;
          case "defaultChecked":
            o = p;
            break;
          case "value":
            c = p;
            break;
          case "defaultValue":
            i = p;
            break;
          case "children":
          case "dangerouslySetInnerHTML":
            if (p != null) throw Error(Q(137, t));
            break;
          default:
            j(e, t, l, p, a, null);
        }
      }
      hd(e, c, i, s, o, r, n, !1);
      return;
    case "select":
      K("invalid", e), l = r = c = null;
      for (n in a) if (a.hasOwnProperty(n) && (i = a[n], i != null)) switch (n) {
        case "value":
          c = i;
          break;
        case "defaultValue":
          r = i;
          break;
        case "multiple":
          l = i;
        default:
          j(e, t, n, i, a, null);
      }
      t = c, a = r, e.multiple = !!l, t != null ? nl(e, !!l, t, !1) : a != null && nl(e, !!l, a, !0);
      return;
    case "textarea":
      K("invalid", e), c = n = l = null;
      for (r in a) if (a.hasOwnProperty(r) && (i = a[r], i != null)) switch (r) {
        case "value":
          l = i;
          break;
        case "defaultValue":
          n = i;
          break;
        case "children":
          c = i;
          break;
        case "dangerouslySetInnerHTML":
          if (i != null) throw Error(Q(91));
          break;
        default:
          j(e, t, r, i, a, null);
      }
      yd(e, l, n, c);
      return;
    case "option":
      for (s in a) if (a.hasOwnProperty(s) && (l = a[s], l != null)) switch (s) {
        case "selected":
          e.selected = l && typeof l !== "function" && typeof l !== "symbol";
          break;
        default:
          j(e, t, s, l, a, null);
      }
      return;
    case "dialog":
      K("beforetoggle", e), K("toggle", e), K("cancel", e), K("close", e);
      break;
    case "iframe":
    case "object":
      K("load", e);
      break;
    case "video":
    case "audio":
      for (l = 0; l < Yn.length; l++) K(Yn[l], e);
      break;
    case "image":
      K("error", e), K("load", e);
      break;
    case "details":
      K("toggle", e);
      break;
    case "embed":
    case "source":
    case "link":
      K("error", e), K("load", e);
    case "area":
    case "base":
    case "br":
    case "col":
    case "hr":
    case "keygen":
    case "meta":
    case "param":
    case "track":
    case "wbr":
    case "menuitem":
      for (o in a) if (a.hasOwnProperty(o) && (l = a[o], l != null)) switch (o) {
        case "children":
        case "dangerouslySetInnerHTML":
          throw Error(Q(137, t));
        default:
          j(e, t, o, l, a, null);
      }
      return;
    default:
      if (rf(t)) {
        for (p in a) a.hasOwnProperty(p) && (l = a[p], l !== void 0 && As(e, t, p, l, a, void 0));
        return;
      }
  }
  for (i in a) a.hasOwnProperty(i) && (l = a[i], l != null && j(e, t, i, l, a, null));
}
function xq(e, t, a, l) {
  switch (t) {
    case "div":
    case "span":
    case "svg":
    case "path":
    case "a":
    case "g":
    case "p":
    case "li":
      break;
    case "input":
      var n = null,
        c = null,
        r = null,
        i = null,
        s = null,
        o = null,
        p = null;
      for (q in a) {
        var y = a[q];
        if (a.hasOwnProperty(q) && y != null) switch (q) {
          case "checked":
            break;
          case "value":
            break;
          case "defaultValue":
            s = y;
          default:
            l.hasOwnProperty(q) || j(e, t, q, null, l, y);
        }
      }
      for (var b in l) {
        var q = l[b];
        if (y = a[b], l.hasOwnProperty(b) && (q != null || y != null)) switch (b) {
          case "type":
            c = q;
            break;
          case "name":
            n = q;
            break;
          case "checked":
            o = q;
            break;
          case "defaultChecked":
            p = q;
            break;
          case "value":
            r = q;
            break;
          case "defaultValue":
            i = q;
            break;
          case "children":
          case "dangerouslySetInnerHTML":
            if (q != null) throw Error(Q(137, t));
            break;
          default:
            q !== y && j(e, t, b, q, l, y);
        }
      }
      ps(e, r, i, s, o, p, c, n);
      return;
    case "select":
      q = r = i = b = null;
      for (c in a) if (s = a[c], a.hasOwnProperty(c) && s != null) switch (c) {
        case "value":
          break;
        case "multiple":
          q = s;
        default:
          l.hasOwnProperty(c) || j(e, t, c, null, l, s);
      }
      for (n in l) if (c = l[n], s = a[n], l.hasOwnProperty(n) && (c != null || s != null)) switch (n) {
        case "value":
          b = c;
          break;
        case "defaultValue":
          i = c;
          break;
        case "multiple":
          r = c;
        default:
          c !== s && j(e, t, n, c, l, s);
      }
      t = i, a = r, l = q, b != null ? nl(e, !!a, b, !1) : !!l !== !!a && (t != null ? nl(e, !!a, t, !0) : nl(e, !!a, a ? [] : "", !1));
      return;
    case "textarea":
      q = b = null;
      for (i in a) if (n = a[i], a.hasOwnProperty(i) && n != null && !l.hasOwnProperty(i)) switch (i) {
        case "value":
          break;
        case "children":
          break;
        default:
          j(e, t, i, null, l, n);
      }
      for (r in l) if (n = l[r], c = a[r], l.hasOwnProperty(r) && (n != null || c != null)) switch (r) {
        case "value":
          b = n;
          break;
        case "defaultValue":
          q = n;
          break;
        case "children":
          break;
        case "dangerouslySetInnerHTML":
          if (n != null) throw Error(Q(91));
          break;
        default:
          n !== c && j(e, t, r, n, l, c);
      }
      qd(e, b, q);
      return;
    case "option":
      for (var Y in a) if (b = a[Y], a.hasOwnProperty(Y) && b != null && !l.hasOwnProperty(Y)) switch (Y) {
        case "selected":
          e.selected = !1;
          break;
        default:
          j(e, t, Y, null, l, b);
      }
      for (s in l) if (b = l[s], q = a[s], l.hasOwnProperty(s) && b !== q && (b != null || q != null)) switch (s) {
        case "selected":
          e.selected = b && typeof b !== "function" && typeof b !== "symbol";
          break;
        default:
          j(e, t, s, b, l, q);
      }
      return;
    case "img":
    case "link":
    case "area":
    case "base":
    case "br":
    case "col":
    case "embed":
    case "hr":
    case "keygen":
    case "meta":
    case "param":
    case "source":
    case "track":
    case "wbr":
    case "menuitem":
      for (var g in a) b = a[g], a.hasOwnProperty(g) && b != null && !l.hasOwnProperty(g) && j(e, t, g, null, l, b);
      for (o in l) if (b = l[o], q = a[o], l.hasOwnProperty(o) && b !== q && (b != null || q != null)) switch (o) {
        case "children":
        case "dangerouslySetInnerHTML":
          if (b != null) throw Error(Q(137, t));
          break;
        default:
          j(e, t, o, b, l, q);
      }
      return;
    default:
      if (rf(t)) {
        for (var J in a) b = a[J], a.hasOwnProperty(J) && b !== void 0 && !l.hasOwnProperty(J) && As(e, t, J, void 0, l, b);
        for (p in l) b = l[p], q = a[p], !l.hasOwnProperty(p) || b === q || b === void 0 && q === void 0 || As(e, t, p, b, l, q);
        return;
      }
  }
  for (var f in a) b = a[f], a.hasOwnProperty(f) && b != null && !l.hasOwnProperty(f) && j(e, t, f, null, l, b);
  for (y in l) b = l[y], q = a[y], !l.hasOwnProperty(y) || b === q || b == null && q == null || j(e, t, y, b, l, q);
}
function K1(e) {
  switch (e) {
    case "css":
    case "script":
    case "font":
    case "img":
    case "image":
    case "input":
    case "link":
      return !0;
    default:
      return !1;
  }
}
function Yq() {
  if (typeof performance.getEntriesByType === "function") {
    for (var e = 0, t = 0, a = performance.getEntriesByType("resource"), l = 0; l < a.length; l++) {
      var n = a[l],
        {
          transferSize: c,
          initiatorType: r,
          duration: i
        } = n;
      if (c && i && K1(r)) {
        r = 0, i = n.responseEnd;
        for (l += 1; l < a.length; l++) {
          var s = a[l],
            o = s.startTime;
          if (o > i) break;
          var p = s.transferSize,
            y = s.initiatorType;
          p && K1(y) && (s = s.responseEnd, r += p * (s < i ? 1 : (i - o) / (s - o)));
        }
        if (--l, t += 8 * (c + r) / (n.duration / 1000), e++, 10 < e) break;
      }
    }
    if (0 < e) return t / e / 1e6;
  }
  return navigator.connection && (e = navigator.connection.downlink, typeof e === "number") ? e : 5;
}
var Hs = null,
  Zs = null;
function hr(e) {
  return e.nodeType === 9 ? e : e.ownerDocument;
}
function U1(e) {
  switch (e) {
    case "http://www.w3.org/2000/svg":
      return 1;
    case "http://www.w3.org/1998/Math/MathML":
      return 2;
    default:
      return 0;
  }
}
function Qb(e, t) {
  if (e === 0) switch (t) {
    case "svg":
      return 1;
    case "math":
      return 2;
    default:
      return 0;
  }
  return e === 1 && t === "foreignObject" ? 0 : e;
}
function Ws(e, t) {
  return e === "textarea" || e === "noscript" || typeof t.children === "string" || typeof t.children === "number" || typeof t.children === "bigint" || typeof t.dangerouslySetInnerHTML === "object" && t.dangerouslySetInnerHTML !== null && t.dangerouslySetInnerHTML.__html != null;
}
var as = null;
function Dq() {
  var e = window.event;
  if (e && e.type === "popstate") {
    if (e === as) return !1;
    return as = e, !0;
  }
  return as = null, !1;
}
var Eb = typeof setTimeout === "function" ? setTimeout : void 0,
  Jq = typeof clearTimeout === "function" ? clearTimeout : void 0,
  T1 = typeof Promise === "function" ? Promise : void 0,
  Lq = typeof queueMicrotask === "function" ? queueMicrotask : typeof T1 < "u" ? function (e) {
    return T1.resolve(null).then(e).catch(Rq);
  } : Eb;
function Rq(e) {
  setTimeout(function () {
    throw e;
  });
}
function na(e) {
  return e === "head";
}
function G1(e, t) {
  var a = t,
    l = 0;
  do {
    var n = a.nextSibling;
    if (e.removeChild(a), n && n.nodeType === 8) if (a = n.data, a === "/$" || a === "/&") {
      if (l === 0) {
        e.removeChild(n), Ql(t);
        return;
      }
      l--;
    } else if (a === "$" || a === "$?" || a === "$~" || a === "$!" || a === "&") l++;else if (a === "html") bn(e.ownerDocument.documentElement);else if (a === "head") {
      a = e.ownerDocument.head, bn(a);
      for (var c = a.firstChild; c;) {
        var r = c.nextSibling,
          i = c.nodeName;
        c[Sn] || i === "SCRIPT" || i === "STYLE" || i === "LINK" && c.rel.toLowerCase() === "stylesheet" || a.removeChild(c), c = r;
      }
    } else a === "body" && bn(e.ownerDocument.body);
    a = n;
  } while (a);
  Ql(t);
}
function P1(e, t) {
  var a = e;
  e = 0;
  do {
    var l = a.nextSibling;
    if (a.nodeType === 1 ? t ? (a._stashedDisplay = a.style.display, __tunnel.setStyle(a, "display", "none")) : (__tunnel.setStyle(a, "display", a._stashedDisplay || ""), a.getAttribute("style") === "" && a.removeAttribute("style")) : a.nodeType === 3 && (t ? (a._stashedText = a.nodeValue, a.nodeValue = "") : a.nodeValue = a._stashedText || ""), l && l.nodeType === 8) if (a = l.data, a === "/$") {
      if (e === 0) break;else e--;
    } else a !== "$" && a !== "$?" && a !== "$~" && a !== "$!" || e++;
    a = l;
  } while (a);
}
function ws(e) {
  var t = e.firstChild;
  t && t.nodeType === 10 && (t = t.nextSibling);
  for (; t;) {
    var a = t;
    switch (t = t.nextSibling, a.nodeName) {
      case "HTML":
      case "HEAD":
      case "BODY":
        ws(a), cf(a);
        continue;
      case "SCRIPT":
      case "STYLE":
        continue;
      case "LINK":
        if (a.rel.toLowerCase() === "stylesheet") continue;
    }
    e.removeChild(a);
  }
}
function Bq(e, t, a, l) {
  for (; e.nodeType === 1;) {
    var n = a;
    if (e.nodeName.toLowerCase() !== t.toLowerCase()) {
      if (!l && (e.nodeName !== "INPUT" || e.type !== "hidden")) break;
    } else if (!l) {
      if (t === "input" && e.type === "hidden") {
        var c = n.name == null ? null : "" + n.name;
        if (n.type === "hidden" && e.getAttribute("name") === c) return e;
      } else return e;
    } else if (!e[Sn]) switch (t) {
      case "meta":
        if (!e.hasAttribute("itemprop")) break;
        return e;
      case "link":
        if (c = e.getAttribute("rel"), c === "stylesheet" && e.hasAttribute("data-precedence")) break;else if (c !== n.rel || e.getAttribute("href") !== (n.href == null || n.href === "" ? null : n.href) || e.getAttribute("crossorigin") !== (n.crossOrigin == null ? null : n.crossOrigin) || e.getAttribute("title") !== (n.title == null ? null : n.title)) break;
        return e;
      case "style":
        if (e.hasAttribute("data-precedence")) break;
        return e;
      case "script":
        if (c = e.getAttribute("src"), (c !== (n.src == null ? null : n.src) || e.getAttribute("type") !== (n.type == null ? null : n.type) || e.getAttribute("crossorigin") !== (n.crossOrigin == null ? null : n.crossOrigin)) && c && e.hasAttribute("async") && !e.hasAttribute("itemprop")) break;
        return e;
      default:
        return e;
    }
    if (e = We(e.nextSibling), e === null) break;
  }
  return null;
}
function Cq(e, t, a) {
  if (t === "") return null;
  for (; e.nodeType !== 3;) {
    if ((e.nodeType !== 1 || e.nodeName !== "INPUT" || e.type !== "hidden") && !a) return null;
    if (e = We(e.nextSibling), e === null) return null;
  }
  return e;
}
function xb(e, t) {
  for (; e.nodeType !== 8;) {
    if ((e.nodeType !== 1 || e.nodeName !== "INPUT" || e.type !== "hidden") && !t) return null;
    if (e = We(e.nextSibling), e === null) return null;
  }
  return e;
}
function _s(e) {
  return e.data === "$?" || e.data === "$~";
}
function Os(e) {
  return e.data === "$!" || e.data === "$?" && e.ownerDocument.readyState !== "loading";
}
function Fq(e, t) {
  var a = e.ownerDocument;
  if (e.data === "$~") e._reactRetry = t;else if (e.data !== "$?" || a.readyState !== "loading") t();else {
    var l = function () {
      t(), a.removeEventListener("DOMContentLoaded", l);
    };
    a.addEventListener("DOMContentLoaded", l), e._reactRetry = l;
  }
}
function We(e) {
  for (; e != null; e = e.nextSibling) {
    var t = e.nodeType;
    if (t === 1 || t === 3) break;
    if (t === 8) {
      if (t = e.data, t === "$" || t === "$!" || t === "$?" || t === "$~" || t === "&" || t === "F!" || t === "F") break;
      if (t === "/$" || t === "/&") return null;
    }
  }
  return e;
}
var Is = null;
function v1(e) {
  e = e.nextSibling;
  for (var t = 0; e;) {
    if (e.nodeType === 8) {
      var a = e.data;
      if (a === "/$" || a === "/&") {
        if (t === 0) return We(e.nextSibling);
        t--;
      } else a !== "$" && a !== "$!" && a !== "$?" && a !== "$~" && a !== "&" || t++;
    }
    e = e.nextSibling;
  }
  return null;
}
function N1(e) {
  e = e.previousSibling;
  for (var t = 0; e;) {
    if (e.nodeType === 8) {
      var a = e.data;
      if (a === "$" || a === "$!" || a === "$?" || a === "$~" || a === "&") {
        if (t === 0) return e;
        t--;
      } else a !== "/$" && a !== "/&" || t++;
    }
    e = e.previousSibling;
  }
  return null;
}
function Yb(e, t, a) {
  switch (t = hr(a), e) {
    case "html":
      if (e = t.documentElement, !e) throw Error(Q(452));
      return e;
    case "head":
      if (e = t.head, !e) throw Error(Q(453));
      return e;
    case "body":
      if (e = t.body, !e) throw Error(Q(454));
      return e;
    default:
      throw Error(Q(451));
  }
}
function bn(e) {
  for (var t = e.attributes; t.length;) e.removeAttributeNode(t[0]);
  cf(e);
}
var we = new Map(),
  $1 = new Set();
function qr(e) {
  return typeof e.getRootNode === "function" ? e.getRootNode() : e.nodeType === 9 ? e : e.ownerDocument;
}
var St = N.d;
N.d = {
  f: Xq,
  r: Sq,
  D: Kq,
  C: Uq,
  L: Tq,
  m: Gq,
  X: vq,
  S: Pq,
  M: Nq
};
function Xq() {
  var e = St.f(),
    t = Ur();
  return e || t;
}
function Sq(e) {
  var t = El(e);
  t !== null && t.tag === 5 && t.type === "form" ? g0(t) : St.r(e);
}
var Jl = typeof document > "u" ? null : document;
function Db(e, t, a) {
  var l = Jl;
  if (l && typeof t === "string" && t) {
    var n = je(t);
    n = 'link[rel="' + e + '"][href="' + n + '"]', typeof a === "string" && (n += '[crossorigin="' + a + '"]'), $1.has(n) || ($1.add(n), e = {
      rel: e,
      crossOrigin: a,
      href: t
    }, l.querySelector(n) === null && (t = l.createElement("link"), qe(t, "link", e), fe(t), l.head.appendChild(t)));
  }
}
function Kq(e) {
  St.D(e), Db("dns-prefetch", e, null);
}
function Uq(e, t) {
  St.C(e, t), Db("preconnect", e, t);
}
function Tq(e, t, a) {
  St.L(e, t, a);
  var l = Jl;
  if (l && e && t) {
    var n = 'link[rel="preload"][as="' + je(t) + '"]';
    t === "image" ? a && a.imageSrcSet ? (n += '[imagesrcset="' + je(a.imageSrcSet) + '"]', typeof a.imageSizes === "string" && (n += '[imagesizes="' + je(a.imageSizes) + '"]')) : n += '[href="' + je(e) + '"]' : n += '[href="' + je(e) + '"]';
    var c = n;
    switch (t) {
      case "style":
        c = ml(e);
        break;
      case "script":
        c = Ll(e);
    }
    we.has(c) || (e = O({
      rel: "preload",
      href: t === "image" && a && a.imageSrcSet ? void 0 : e,
      as: t
    }, a), we.set(c, e), l.querySelector(n) !== null || t === "style" && l.querySelector(vn(c)) || t === "script" && l.querySelector(Nn(c)) || (t = l.createElement("link"), qe(t, "link", e), fe(t), l.head.appendChild(t)));
  }
}
function Gq(e, t) {
  St.m(e, t);
  var a = Jl;
  if (a && e) {
    var l = t && typeof t.as === "string" ? t.as : "script",
      n = 'link[rel="modulepreload"][as="' + je(l) + '"][href="' + je(e) + '"]',
      c = n;
    switch (l) {
      case "audioworklet":
      case "paintworklet":
      case "serviceworker":
      case "sharedworker":
      case "worker":
      case "script":
        c = Ll(e);
    }
    if (!we.has(c) && (e = O({
      rel: "modulepreload",
      href: e
    }, t), we.set(c, e), a.querySelector(n) === null)) {
      switch (l) {
        case "audioworklet":
        case "paintworklet":
        case "serviceworker":
        case "sharedworker":
        case "worker":
        case "script":
          if (a.querySelector(Nn(c))) return;
      }
      l = a.createElement("link"), qe(l, "link", e), fe(l), a.head.appendChild(l);
    }
  }
}
function Pq(e, t, a) {
  St.S(e, t, a);
  var l = Jl;
  if (l && e) {
    var n = ll(l).hoistableStyles,
      c = ml(e);
    t = t || "default";
    var r = n.get(c);
    if (!r) {
      var i = {
        loading: 0,
        preload: null
      };
      if (r = l.querySelector(vn(c))) i.loading = 5;else {
        e = O({
          rel: "stylesheet",
          href: e,
          "data-precedence": t
        }, a), (a = we.get(c)) && kf(e, a);
        var s = r = l.createElement("link");
        fe(s), qe(s, "link", e), s._p = new Promise(function (o, p) {
          s.onload = o, s.onerror = p;
        }), s.addEventListener("load", function () {
          i.loading |= 1;
        }), s.addEventListener("error", function () {
          i.loading |= 2;
        }), i.loading |= 4, Vc(r, t, l);
      }
      r = {
        type: "stylesheet",
        instance: r,
        count: 1,
        state: i
      }, n.set(c, r);
    }
  }
}
function vq(e, t) {
  St.X(e, t);
  var a = Jl;
  if (a && e) {
    var l = ll(a).hoistableScripts,
      n = Ll(e),
      c = l.get(n);
    c || (c = a.querySelector(Nn(n)), c || (e = O({
      src: e,
      async: !0
    }, t), (t = we.get(n)) && Af(e, t), c = a.createElement("script"), fe(c), qe(c, "link", e), a.head.appendChild(c)), c = {
      type: "script",
      instance: c,
      count: 1,
      state: null
    }, l.set(n, c));
  }
}
function Nq(e, t) {
  St.M(e, t);
  var a = Jl;
  if (a && e) {
    var l = ll(a).hoistableScripts,
      n = Ll(e),
      c = l.get(n);
    c || (c = a.querySelector(Nn(n)), c || (e = O({
      src: e,
      async: !0,
      type: "module"
    }, t), (t = we.get(n)) && Af(e, t), c = a.createElement("script"), fe(c), qe(c, "link", e), a.head.appendChild(c)), c = {
      type: "script",
      instance: c,
      count: 1,
      state: null
    }, l.set(n, c));
  }
}
function M1(e, t, a, l) {
  var n = (n = Ht.current) ? qr(n) : null;
  if (!n) throw Error(Q(446));
  switch (e) {
    case "meta":
    case "title":
      return null;
    case "style":
      return typeof a.precedence === "string" && typeof a.href === "string" ? (t = ml(a.href), a = ll(n).hoistableStyles, l = a.get(t), l || (l = {
        type: "style",
        instance: null,
        count: 0,
        state: null
      }, a.set(t, l)), l) : {
        type: "void",
        instance: null,
        count: 0,
        state: null
      };
    case "link":
      if (a.rel === "stylesheet" && typeof a.href === "string" && typeof a.precedence === "string") {
        e = ml(a.href);
        var c = ll(n).hoistableStyles,
          r = c.get(e);
        if (r || (n = n.ownerDocument || n, r = {
          type: "stylesheet",
          instance: null,
          count: 0,
          state: {
            loading: 0,
            preload: null
          }
        }, c.set(e, r), (c = n.querySelector(vn(e))) && !c._p && (r.instance = c, r.state.loading = 5), we.has(e) || (a = {
          rel: "preload",
          as: "style",
          href: a.href,
          crossOrigin: a.crossOrigin,
          integrity: a.integrity,
          media: a.media,
          hrefLang: a.hrefLang,
          referrerPolicy: a.referrerPolicy
        }, we.set(e, a), c || $q(n, e, a, r.state))), t && l === null) throw Error(Q(528, ""));
        return r;
      }
      if (t && l !== null) throw Error(Q(529, ""));
      return null;
    case "script":
      return t = a.async, a = a.src, typeof a === "string" && t && typeof t !== "function" && typeof t !== "symbol" ? (t = Ll(a), a = ll(n).hoistableScripts, l = a.get(t), l || (l = {
        type: "script",
        instance: null,
        count: 0,
        state: null
      }, a.set(t, l)), l) : {
        type: "void",
        instance: null,
        count: 0,
        state: null
      };
    default:
      throw Error(Q(444, e));
  }
}
function ml(e) {
  return 'href="' + je(e) + '"';
}
function vn(e) {
  return 'link[rel="stylesheet"][' + e + "]";
}
function Jb(e) {
  return O({}, e, {
    "data-precedence": e.precedence,
    precedence: null
  });
}
function $q(e, t, a, l) {
  e.querySelector('link[rel="preload"][as="style"][' + t + "]") ? l.loading = 1 : (t = e.createElement("link"), l.preload = t, t.addEventListener("load", function () {
    return l.loading |= 1;
  }), t.addEventListener("error", function () {
    return l.loading |= 2;
  }), qe(t, "link", a), fe(t), e.head.appendChild(t));
}
function Ll(e) {
  return '[src="' + je(e) + '"]';
}
function Nn(e) {
  return "script[async]" + e;
}
function V1(e, t, a) {
  if (t.count++, t.instance === null) switch (t.type) {
    case "style":
      var l = e.querySelector('style[data-href~="' + je(a.href) + '"]');
      if (l) return t.instance = l, fe(l), l;
      var n = O({}, a, {
        "data-href": a.href,
        "data-precedence": a.precedence,
        href: null,
        precedence: null
      });
      return l = (e.ownerDocument || e).createElement("style"), fe(l), qe(l, "style", n), Vc(l, a.precedence, e), t.instance = l;
    case "stylesheet":
      n = ml(a.href);
      var c = e.querySelector(vn(n));
      if (c) return t.state.loading |= 4, t.instance = c, fe(c), c;
      l = Jb(a), (n = we.get(n)) && kf(l, n), c = (e.ownerDocument || e).createElement("link"), fe(c);
      var r = c;
      return r._p = new Promise(function (i, s) {
        r.onload = i, r.onerror = s;
      }), qe(c, "link", l), t.state.loading |= 4, Vc(c, a.precedence, e), t.instance = c;
    case "script":
      if (c = Ll(a.src), n = e.querySelector(Nn(c))) return t.instance = n, fe(n), n;
      if (l = a, n = we.get(c)) l = O({}, a), Af(l, n);
      return e = e.ownerDocument || e, n = e.createElement("script"), fe(n), qe(n, "link", l), e.head.appendChild(n), t.instance = n;
    case "void":
      return null;
    default:
      throw Error(Q(443, t.type));
  } else t.type === "stylesheet" && (t.state.loading & 4) === 0 && (l = t.instance, t.state.loading |= 4, Vc(l, a.precedence, e));
  return t.instance;
}
function Vc(e, t, a) {
  for (var l = a.querySelectorAll('link[rel="stylesheet"][data-precedence],style[data-precedence]'), n = l.length ? l[l.length - 1] : null, c = n, r = 0; r < l.length; r++) {
    var i = l[r];
    if (i.dataset.precedence === t) c = i;else if (c !== n) break;
  }
  c ? c.parentNode.insertBefore(e, c.nextSibling) : (t = a.nodeType === 9 ? a.head : a, t.insertBefore(e, t.firstChild));
}
function kf(e, t) {
  e.crossOrigin == null && (e.crossOrigin = t.crossOrigin), e.referrerPolicy == null && (e.referrerPolicy = t.referrerPolicy), e.title == null && (e.title = t.title);
}
function Af(e, t) {
  e.crossOrigin == null && (e.crossOrigin = t.crossOrigin), e.referrerPolicy == null && (e.referrerPolicy = t.referrerPolicy), e.integrity == null && (e.integrity = t.integrity);
}
var jc = null;
function j1(e, t, a) {
  if (jc === null) {
    var l = new Map(),
      n = jc = new Map();
    n.set(a, l);
  } else n = jc, l = n.get(a), l || (l = new Map(), n.set(a, l));
  if (l.has(e)) return l;
  l.set(e, null), a = a.getElementsByTagName(e);
  for (n = 0; n < a.length; n++) {
    var c = a[n];
    if (!(c[Sn] || c[be] || e === "link" && c.getAttribute("rel") === "stylesheet") && c.namespaceURI !== "http://www.w3.org/2000/svg") {
      var r = c.getAttribute(t) || "";
      r = e + r;
      var i = l.get(r);
      i ? i.push(c) : l.set(r, [c]);
    }
  }
  return l;
}
function k1(e, t, a) {
  e = e.ownerDocument || e, e.head.insertBefore(a, t === "title" ? e.querySelector("head > title") : null);
}
function Mq(e, t, a) {
  if (a === 1 || t.itemProp != null) return !1;
  switch (e) {
    case "meta":
    case "title":
      return !0;
    case "style":
      if (typeof t.precedence !== "string" || typeof t.href !== "string" || t.href === "") break;
      return !0;
    case "link":
      if (typeof t.rel !== "string" || typeof t.href !== "string" || t.href === "" || t.onLoad || t.onError) break;
      switch (t.rel) {
        case "stylesheet":
          return e = t.disabled, typeof t.precedence === "string" && e == null;
        default:
          return !0;
      }
    case "script":
      if (t.async && typeof t.async !== "function" && typeof t.async !== "symbol" && !t.onLoad && !t.onError && t.src && typeof t.src === "string") return !0;
  }
  return !1;
}
function Lb(e) {
  return e.type === "stylesheet" && (e.state.loading & 3) === 0 ? !1 : !0;
}
function Vq(e, t, a, l) {
  if (a.type === "stylesheet" && (typeof l.media !== "string" || matchMedia(l.media).matches !== !1) && (a.state.loading & 4) === 0) {
    if (a.instance === null) {
      var n = ml(l.href),
        c = t.querySelector(vn(n));
      if (c) {
        t = c._p, t !== null && typeof t === "object" && typeof t.then === "function" && (e.count++, e = yr.bind(e), t.then(e, e)), a.state.loading |= 4, a.instance = c, fe(c);
        return;
      }
      c = t.ownerDocument || t, l = Jb(l), (n = we.get(n)) && kf(l, n), c = c.createElement("link"), fe(c);
      var r = c;
      r._p = new Promise(function (i, s) {
        r.onload = i, r.onerror = s;
      }), qe(c, "link", l), a.instance = c;
    }
    e.stylesheets === null && (e.stylesheets = new Map()), e.stylesheets.set(a, t), (t = a.state.preload) && (a.state.loading & 3) === 0 && (e.count++, a = yr.bind(e), t.addEventListener("load", a), t.addEventListener("error", a));
  }
}
var ls = 0;
function jq(e, t) {
  return e.stylesheets && e.count === 0 && kc(e, e.stylesheets), 0 < e.count || 0 < e.imgCount ? function (a) {
    var l = setTimeout(function () {
      if (e.stylesheets && kc(e, e.stylesheets), e.unsuspend) {
        var c = e.unsuspend;
        e.unsuspend = null, c();
      }
    }, 60000 + t);
    0 < e.imgBytes && ls === 0 && (ls = 62500 * Yq());
    var n = setTimeout(function () {
      if (e.waitingForImages = !1, e.count === 0 && (e.stylesheets && kc(e, e.stylesheets), e.unsuspend)) {
        var c = e.unsuspend;
        e.unsuspend = null, c();
      }
    }, (e.imgBytes > ls ? 50 : 800) + t);
    return e.unsuspend = a, function () {
      e.unsuspend = null, clearTimeout(l), clearTimeout(n);
    };
  } : null;
}
function yr() {
  if (this.count--, this.count === 0 && (this.imgCount === 0 || !this.waitingForImages)) {
    if (this.stylesheets) kc(this, this.stylesheets);else if (this.unsuspend) {
      var e = this.unsuspend;
      this.unsuspend = null, e();
    }
  }
}
var gr = null;
function kc(e, t) {
  e.stylesheets = null, e.unsuspend !== null && (e.count++, gr = new Map(), t.forEach(kq, e), gr = null, yr.call(e));
}
function kq(e, t) {
  if (!(t.state.loading & 4)) {
    var a = gr.get(e);
    if (a) var l = a.get(null);else {
      a = new Map(), gr.set(e, a);
      for (var n = e.querySelectorAll("link[data-precedence],style[data-precedence]"), c = 0; c < n.length; c++) {
        var r = n[c];
        if (r.nodeName === "LINK" || r.getAttribute("media") !== "not all") a.set(r.dataset.precedence, r), l = r;
      }
      l && a.set(null, l);
    }
    n = t.instance, r = n.getAttribute("data-precedence"), c = a.get(r) || l, c === l && a.set(null, n), a.set(r, n), this.count++, l = yr.bind(this), n.addEventListener("load", l), n.addEventListener("error", l), c ? c.parentNode.insertBefore(n, c.nextSibling) : (e = e.nodeType === 9 ? e.head : e, e.insertBefore(n, e.firstChild)), t.state.loading |= 4;
  }
}
var Jn = {
  $$typeof: Qt,
  Provider: null,
  Consumer: null,
  _currentValue: qa,
  _currentValue2: qa,
  _threadCount: 0
};
function Aq(e, t, a, l, n, c, r, i, s) {
  this.tag = 1, this.containerInfo = e, this.pingCache = this.current = this.pendingChildren = null, this.timeoutHandle = -1, this.callbackNode = this.next = this.pendingContext = this.context = this.cancelPendingCommit = null, this.callbackPriority = 0, this.expirationTimes = Fi(-1), this.entangledLanes = this.shellSuspendCounter = this.errorRecoveryDisabledLanes = this.expiredLanes = this.warmLanes = this.pingedLanes = this.suspendedLanes = this.pendingLanes = 0, this.entanglements = Fi(0), this.hiddenUpdates = Fi(null), this.identifierPrefix = l, this.onUncaughtError = n, this.onCaughtError = c, this.onRecoverableError = r, this.pooledCache = null, this.pooledCacheLanes = 0, this.formState = s, this.incompleteTransitions = new Map();
}
function Hq(e, t, a, l, n, c, r, i, s, o, p, y) {
  return e = new Aq(e, t, a, r, s, o, p, y, i), t = 1, c === !0 && (t |= 24), c = Fe(3, null, null, t), e.current = c, c.stateNode = e, t = gf(), t.refCount++, e.pooledCache = t, t.refCount++, c.memoizedState = {
    element: l,
    isDehydrated: a,
    cache: t
  }, Ef(c), e;
}
function Zq(e) {
  if (!e) return za;
  return e = za, e;
}
function Rb(e, t, a, l, n, c) {
  n = Zq(n), l.context === null ? l.context = n : l.pendingContext = n, l = Qa(t), l.payload = {
    element: a
  }, c = c === void 0 ? null : c, c !== null && (l.callback = c), a = Ea(e, l, t), a !== null && (Je(a, e, t), nn(a, e, t));
}
function A1(e, t) {
  if (e = e.memoizedState, e !== null && e.dehydrated !== null) {
    var a = e.retryLane;
    e.retryLane = a !== 0 && a < t ? a : t;
  }
}
function Hf(e, t) {
  A1(e, t), (e = e.alternate) && A1(e, t);
}
function Bb(e) {
  if (e.tag === 13 || e.tag === 31) {
    var t = Xa(e, 67108864);
    t !== null && Je(t, e, 67108864), Hf(e, 67108864);
  }
}
function H1(e) {
  if (e.tag === 13 || e.tag === 31) {
    var t = Ze();
    t = fd(t);
    var a = Xa(e, t);
    a !== null && Je(a, e, t), Hf(e, t);
  }
}
var mr = !0;
function Wq(e, t, a, l) {
  var n = F.T;
  F.T = null;
  var c = N.p;
  try {
    N.p = 2, Zf(e, t, a, l);
  } finally {
    N.p = c, F.T = n;
  }
}
function wq(e, t, a, l) {
  var n = F.T;
  F.T = null;
  var c = N.p;
  try {
    N.p = 8, Zf(e, t, a, l);
  } finally {
    N.p = c, F.T = n;
  }
}
function Zf(e, t, a, l) {
  if (mr) {
    var n = zs(l);
    if (n === null) ts(e, t, l, Qr, a), Z1(e, l);else if (Oq(n, e, t, a, l)) l.stopPropagation();else if (Z1(e, l), t & 4 && -1 < _q.indexOf(e)) {
      for (; n !== null;) {
        var c = El(n);
        if (c !== null) switch (c.tag) {
          case 3:
            if (c = c.stateNode, c.current.memoizedState.isDehydrated) {
              var r = da(c.pendingLanes);
              if (r !== 0) {
                var i = c;
                i.pendingLanes |= 2;
                for (i.entangledLanes |= 2; r;) {
                  var s = 1 << 31 - Ue(r);
                  i.entanglements[1] |= s, r &= ~s;
                }
                Xt(c), (v & 6) === 0 && (fr = Se() + 500, Pn(0, !1));
              }
            }
            break;
          case 31:
          case 13:
            i = Xa(c, 2), i !== null && Je(i, c, 2), Ur(), Hf(c, 2);
        }
        if (c = zs(l), c === null && ts(e, t, l, Qr, a), c === n) break;
        n = c;
      }
      n !== null && l.stopPropagation();
    } else ts(e, t, l, null, a);
  }
}
function zs(e) {
  return e = sf(e), Wf(e);
}
var Qr = null;
function Wf(e) {
  if (Qr = null, e = Za(e), e !== null) {
    var t = Bn(e);
    if (t === null) e = null;else {
      var a = t.tag;
      if (a === 13) {
        if (e = O1(t), e !== null) return e;
        e = null;
      } else if (a === 31) {
        if (e = I1(t), e !== null) return e;
        e = null;
      } else if (a === 3) {
        if (t.stateNode.current.memoizedState.isDehydrated) return t.tag === 3 ? t.stateNode.containerInfo : null;
        e = null;
      } else t !== e && (e = null);
    }
  }
  return Qr = e, null;
}
function Cb(e) {
  switch (e) {
    case "beforetoggle":
    case "cancel":
    case "click":
    case "close":
    case "contextmenu":
    case "copy":
    case "cut":
    case "auxclick":
    case "dblclick":
    case "dragend":
    case "dragstart":
    case "drop":
    case "focusin":
    case "focusout":
    case "input":
    case "invalid":
    case "keydown":
    case "keypress":
    case "keyup":
    case "mousedown":
    case "mouseup":
    case "paste":
    case "pause":
    case "play":
    case "pointercancel":
    case "pointerdown":
    case "pointerup":
    case "ratechange":
    case "reset":
    case "resize":
    case "seeked":
    case "submit":
    case "toggle":
    case "touchcancel":
    case "touchend":
    case "touchstart":
    case "volumechange":
    case "change":
    case "selectionchange":
    case "textInput":
    case "compositionstart":
    case "compositionend":
    case "compositionupdate":
    case "beforeblur":
    case "afterblur":
    case "beforeinput":
    case "blur":
    case "fullscreenchange":
    case "focus":
    case "hashchange":
    case "popstate":
    case "select":
    case "selectstart":
      return 2;
    case "drag":
    case "dragenter":
    case "dragexit":
    case "dragleave":
    case "dragover":
    case "mousemove":
    case "mouseout":
    case "mouseover":
    case "pointermove":
    case "pointerout":
    case "pointerover":
    case "scroll":
    case "touchmove":
    case "wheel":
    case "mouseenter":
    case "mouseleave":
    case "pointerenter":
    case "pointerleave":
      return 8;
    case "message":
      switch (Sp()) {
        case ad:
          return 2;
        case ld:
          return 8;
        case wc:
        case Kp:
          return 32;
        case nd:
          return 268435456;
        default:
          return 32;
      }
    default:
      return 32;
  }
}
var ef = !1,
  _t = null,
  Ot = null,
  It = null,
  Ln = new Map(),
  Rn = new Map(),
  $t = [],
  _q = "mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset".split(" ");
function Z1(e, t) {
  switch (e) {
    case "focusin":
    case "focusout":
      _t = null;
      break;
    case "dragenter":
    case "dragleave":
      Ot = null;
      break;
    case "mouseover":
    case "mouseout":
      It = null;
      break;
    case "pointerover":
    case "pointerout":
      Ln.delete(t.pointerId);
      break;
    case "gotpointercapture":
    case "lostpointercapture":
      Rn.delete(t.pointerId);
  }
}
function kl(e, t, a, l, n, c) {
  if (e === null || e.nativeEvent !== c) return e = {
    blockedOn: t,
    domEventName: a,
    eventSystemFlags: l,
    nativeEvent: c,
    targetContainers: [n]
  }, t !== null && (t = El(t), t !== null && Bb(t)), e;
  return e.eventSystemFlags |= l, t = e.targetContainers, n !== null && t.indexOf(n) === -1 && t.push(n), e;
}
function Oq(e, t, a, l, n) {
  switch (t) {
    case "focusin":
      return _t = kl(_t, e, t, a, l, n), !0;
    case "dragenter":
      return Ot = kl(Ot, e, t, a, l, n), !0;
    case "mouseover":
      return It = kl(It, e, t, a, l, n), !0;
    case "pointerover":
      var c = n.pointerId;
      return Ln.set(c, kl(Ln.get(c) || null, e, t, a, l, n)), !0;
    case "gotpointercapture":
      return c = n.pointerId, Rn.set(c, kl(Rn.get(c) || null, e, t, a, l, n)), !0;
  }
  return !1;
}
function Fb(e) {
  var t = Za(e.target);
  if (t !== null) {
    var a = Bn(t);
    if (a !== null) {
      if (t = a.tag, t === 13) {
        if (t = O1(a), t !== null) {
          e.blockedOn = t, So(e.priority, function () {
            H1(a);
          });
          return;
        }
      } else if (t === 31) {
        if (t = I1(a), t !== null) {
          e.blockedOn = t, So(e.priority, function () {
            H1(a);
          });
          return;
        }
      } else if (t === 3 && a.stateNode.current.memoizedState.isDehydrated) {
        e.blockedOn = a.tag === 3 ? a.stateNode.containerInfo : null;
        return;
      }
    }
  }
  e.blockedOn = null;
}
function Ac(e) {
  if (e.blockedOn !== null) return !1;
  for (var t = e.targetContainers; 0 < t.length;) {
    var a = zs(e.nativeEvent);
    if (a === null) {
      a = e.nativeEvent;
      var l = new a.constructor(a.type, a);
      qs = l, a.target.dispatchEvent(l), qs = null;
    } else return t = El(a), t !== null && Bb(t), e.blockedOn = a, !1;
    t.shift();
  }
  return !0;
}
function W1(e, t, a) {
  Ac(e) && a.delete(t);
}
function Iq() {
  ef = !1, _t !== null && Ac(_t) && (_t = null), Ot !== null && Ac(Ot) && (Ot = null), It !== null && Ac(It) && (It = null), Ln.forEach(W1), Rn.forEach(W1);
}
function Bc(e, t) {
  e.blockedOn === t && (e.blockedOn = null, ef || (ef = !0, fa(sa, Iq)));
}
var Cc = null;
function w1(e) {
  Cc !== e && (Cc = e, fa(sa, function () {
    Cc === e && (Cc = null);
    for (var t = 0; t < e.length; t += 3) {
      var a = e[t],
        l = e[t + 1],
        n = e[t + 2];
      if (typeof l !== "function") if (Wf(l || a) === null) continue;else break;
      var c = El(a);
      c !== null && (e.splice(t, 3), t -= 3, Ss(c, {
        pending: !0,
        data: n,
        method: a.method,
        action: l
      }, l, n));
    }
  }));
}
function Ql(e) {
  function t(s) {
    return Bc(s, e);
  }
  _t !== null && Bc(_t, e), Ot !== null && Bc(Ot, e), It !== null && Bc(It, e), Ln.forEach(t), Rn.forEach(t);
  for (var a = 0; a < $t.length; a++) {
    var l = $t[a];
    l.blockedOn === e && (l.blockedOn = null);
  }
  for (; 0 < $t.length && (a = $t[0], a.blockedOn === null);) Fb(a), a.blockedOn === null && $t.shift();
  if (a = (e.ownerDocument || e).$$reactFormReplay, a != null) for (l = 0; l < a.length; l += 3) {
    var n = a[l],
      c = a[l + 1],
      r = n[Le] || null;
    if (typeof c === "function") r || w1(a);else if (r) {
      var i = null;
      if (c && c.hasAttribute("formAction")) {
        if (n = c, r = c[Le] || null) i = r.formAction;else if (Wf(n) !== null) continue;
      } else i = r.action;
      typeof i === "function" ? a[l + 1] = i : (a.splice(l, 3), l -= 3), w1(a);
    }
  }
}
function zq() {
  function e(c) {
    c.canIntercept && c.info === "react-transition" && c.intercept({
      handler: function () {
        return new Promise(function (r) {
          return n = r;
        });
      },
      focusReset: "manual",
      scroll: "manual"
    });
  }
  function t() {
    n !== null && (n(), n = null), l || setTimeout(a, 20);
  }
  function a() {
    if (!l && !navigation.transition) {
      var c = navigation.currentEntry;
      c && c.url != null && navigation.navigate(c.url, {
        state: c.getState(),
        info: "react-transition",
        history: "replace"
      });
    }
  }
  if (typeof navigation === "object") {
    var l = !1,
      n = null;
    return navigation.addEventListener("navigate", e), navigation.addEventListener("navigatesuccess", t), navigation.addEventListener("navigateerror", t), setTimeout(a, 100), function () {
      l = !0, navigation.removeEventListener("navigate", e), navigation.removeEventListener("navigatesuccess", t), navigation.removeEventListener("navigateerror", t), n !== null && (n(), n = null);
    };
  }
}
function wf(e) {
  this._internalRoot = e;
}
_f.prototype.render = wf.prototype.render = function (e) {
  var t = this._internalRoot;
  if (t === null) throw Error(Q(409));
  var a = t.current,
    l = Ze();
  Rb(a, l, e, t, null, null);
};
_f.prototype.unmount = wf.prototype.unmount = function () {
  var e = this._internalRoot;
  if (e !== null) {
    this._internalRoot = null;
    var t = e.containerInfo;
    Rb(e.current, 2, null, e, null, null), Ur(), t[Xn] = null;
  }
};
function _f(e) {
  this._internalRoot = e;
}
_f.prototype.unstable_scheduleHydration = function (e) {
  if (e) {
    var t = ud();
    e = {
      blockedOn: null,
      target: e,
      priority: t
    };
    for (var a = 0; a < $t.length && t !== 0 && t < $t[a].priority; a++);
    $t.splice(a, 0, e), a === 0 && Fb(e);
  }
};
var _1 = Or;
if (_1 !== "19.2.5") throw Error(Q(527, _1, "19.2.5"));
N.findDOMNode = function (e) {
  var t = e._reactInternals;
  if (t === void 0) {
    if (typeof e.render === "function") throw Error(Q(188));
    throw e = Object.keys(e).join(","), Error(Q(268, e));
  }
  return e = Jp(t), e = e !== null ? z1(e) : null, e = e === null ? null : e.stateNode, e;
};
var e3 = {
  bundleType: 0,
  version: "19.2.5",
  rendererPackageName: "react-dom",
  currentDispatcherRef: F,
  reconcilerVersion: "19.2.5"
};
if (typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ < "u") {
  if (ka = __REACT_DEVTOOLS_GLOBAL_HOOK__, !ka.isDisabled && ka.supportsFiber) try {
    Cn = ka.inject(e3), Ke = ka;
  } catch (e) {}
}
var ka;
var Of = function (e, t) {
  if (!Dp(e)) throw Error(Q(299));
  var a = !1,
    l = "",
    n = wh,
    c = _h,
    r = Oh;
  return t !== null && t !== void 0 && (t.unstable_strictMode === !0 && (a = !0), t.identifierPrefix !== void 0 && (l = t.identifierPrefix), t.onUncaughtError !== void 0 && (n = t.onUncaughtError), t.onCaughtError !== void 0 && (c = t.onCaughtError), t.onRecoverableError !== void 0 && (r = t.onRecoverableError)), t = Hq(e, 1, !1, null, null, a, l, null, n, c, r, zq), e[Xn] = t.current, yb(e), new wf(t);
};
Xb();
var Sb = bo();
var If = window.__IMG["hero-calisthenics"];
var zf = window.__IMG["hero-strength"];
var eu = window.__IMG["hero-hybrid"];
var Kb = window.__IMG["arena-rings"];
var Ub = window.__IMG["arena-recovery"];
var Tb = window.__IMG["coach-kabir"];
var Gb = window.__IMG["coach-vikram"];
var Pb = window.__IMG["coach-rhea"];
var vb = window.__IMG["avatar-aryan"];
var Nb = window.__IMG["avatar-nisha"];
var $b = window.__IMG["avatar-rohan"];
var tu = {
    calisthenics: {
      label: "Calisthenics",
      img: If,
      titleA: "MASTER YOUR",
      titleVolt: "GRAVITY",
      titleB: "& POWER.",
      desc: "Engineered bodyweight rigs, athletic turf tracks, and data-driven strength coaching designed to turn everyday lifters into explosive, resilient athletes.",
      tag: "PROTOCOL // 01",
      teleTitle: "Bodyweight Power & Control",
      bars: [94, 88, 91]
    },
    strength: {
      label: "Strength",
      img: zf,
      titleA: "FORGE PURE",
      titleVolt: "ATHLETIC",
      titleB: "STRENGTH.",
      desc: "Calibrated Olympic platforms, progressive barbell programming, and velocity tracking built to maximize raw output while keeping your joints bulletproof.",
      tag: "PROTOCOL // 02",
      teleTitle: "Max Force & Hypertrophy",
      bars: [98, 92, 82]
    },
    hybrid: {
      label: "Hybrid HIIT",
      img: eu,
      titleA: "UNSTOPPABLE",
      titleVolt: "HYBRID",
      titleB: "ENGINE.",
      desc: "40-meter turf sled drives, plyometric conditioning, and threshold intervals engineered to elevate your stamina, speed, and rapid recovery.",
      tag: "PROTOCOL // 03",
      teleTitle: "Metabolic Sprint Engine",
      bars: [86, 97, 89]
    }
  },
  Mb = {
    calisthenics: "Calisthenics",
    legs: "Explosive Legs",
    conditioning: "HIIT Engine",
    core: "Core & Mobility"
  },
  Vb = {
    foundation: "Foundation",
    athlete: "Athlete",
    beast: "Pro"
  },
  p3 = {
    calisthenics: {
      heading: "Upper Body & Pull Mastery",
      exercises: [{
        name: "Strict Chest-to-Bar Pull-Ups",
        cue: "Full dead-hang extension, controlled tempo",
        foundation: "3 x 6 reps",
        athlete: "4 x 10 reps",
        beast: "5 x 14 weighted"
      }, {
        name: "Explosive Push-Ups / Ring Dips",
        cue: "Lock shoulders down, drive fast on ascent",
        foundation: "3 x 10 reps",
        athlete: "4 x 15 reps",
        beast: "5 x 20 ring dips"
      }, {
        name: "Australian Inverted Rows",
        cue: "Squeeze scapulae, rigid hollow body",
        foundation: "3 x 12 reps",
        athlete: "4 x 15 reps",
        beast: "4 x 18 feet elevated"
      }, {
        name: "Hollow-Body Hanging Leg Raises",
        cue: "Zero swing, toes cleanly to bar",
        foundation: "3 x 10 reps",
        athlete: "4 x 14 reps",
        beast: "4 x 18 strict"
      }]
    },
    legs: {
      heading: "Explosive Lower Body & Jumps",
      exercises: [{
        name: "Seated Box Jumps",
        cue: "Explode from dead stop, land whisper-soft",
        foundation: "3 x 6 jumps",
        athlete: "4 x 8 jumps",
        beast: "5 x 8 high box"
      }, {
        name: "Bulgarian Split Squats",
        cue: "Deep knee flexion, balanced upright torso",
        foundation: "3 x 8 / leg",
        athlete: "4 x 10 / leg",
        beast: "4 x 12 heavy"
      }, {
        name: "Broad Jump to Sprint Reset",
        cue: "Full hip extension, athletic deceleration",
        foundation: "3 x 5 reps",
        athlete: "4 x 6 reps",
        beast: "5 x 8 reps"
      }, {
        name: "Nordic Hamstring Lowers",
        cue: "Slow 4-second eccentric tension",
        foundation: "3 x 5 reps",
        athlete: "3 x 8 reps",
        beast: "4 x 10 strict"
      }]
    },
    conditioning: {
      heading: "High-Output HIIT Engine",
      exercises: [{
        name: "Heavy Turf Sled Push",
        cue: "Low drive angle, rapid piston steps",
        foundation: "4 x 20m",
        athlete: "6 x 25m",
        beast: "8 x 30m sprint"
      }, {
        name: "Burpee Broad Jumps",
        cue: "Crisp chest-to-floor, immediate rebound",
        foundation: "3 x 30s",
        athlete: "4 x 40s",
        beast: "5 x 45s max"
      }, {
        name: "Kettlebell Power Swings",
        cue: "Snap hips aggressively, neutral spine",
        foundation: "3 x 15 reps",
        athlete: "4 x 20 reps",
        beast: "5 x 25 heavy"
      }, {
        name: "Assault Bike Threshold Sprints",
        cue: "All-out RPM burst followed by calm nose breath",
        foundation: "4 x 20s",
        athlete: "6 x 30s",
        beast: "8 x 30s max"
      }]
    },
    core: {
      heading: "Bulletproof Core & Mobility",
      exercises: [{
        name: "L-Sit Parallettes Hold",
        cue: "Depress shoulders, lock quads straight",
        foundation: "4 x 15s tuck",
        athlete: "4 x 25s full",
        beast: "5 x 35s V-sit"
      }, {
        name: "Dragon Flag Negatives",
        cue: "Slow descent with braced ribs",
        foundation: "3 x 5 tuck",
        athlete: "4 x 6 straddle",
        beast: "4 x 8 full body"
      }, {
        name: "Cossack Squat Transitions",
        cue: "Heels planted, open deep hip adductor",
        foundation: "3 x 10 reps",
        athlete: "3 x 14 reps",
        beast: "4 x 16 loaded"
      }, {
        name: "Dead-Hang Shoulder Decompression",
        cue: "Passive hang into active scapular pull",
        foundation: "3 x 30s",
        athlete: "3 x 45s",
        beast: "3 x 60s"
      }]
    }
  },
  h3 = [{
    zone: "Zone 01",
    tag: "Bodyweight Lab",
    title: "Calisthenics & Rings Rig",
    desc: "Custom competition pull-up bars, gymnastic wood rings, parallettes, and dip stations.",
    img: Kb,
    alt: "Calisthenics & Rings Rig"
  }, {
    zone: "Zone 02",
    tag: "Strength",
    title: "Olympic Iron Bay",
    desc: "Calibrated competition plates, power racks, and velocity-tracking lifting platforms.",
    img: zf,
    alt: "Heavy Iron Bay"
  }, {
    zone: "Zone 03",
    tag: "Conditioning",
    title: "40m Athletic Turf Track",
    desc: "Weighted prowler sleds, plyometric jump boxes, assault bikes, and sprint lanes.",
    img: eu,
    alt: "Turf Sprint Track"
  }, {
    zone: "Zone 04",
    tag: "Recovery",
    title: "Contrast & Mobility Suite",
    desc: "Cold plunge tubs, infrared heat therapy, and guided post-session mobility decompression.",
    img: Ub,
    alt: "Recovery & Mobility Suite"
  }],
  q3 = [{
    target: 18,
    suffix: "K+",
    label: "Sq. Ft. Athletic Performance Floor"
  }, {
    target: 45,
    suffix: "+",
    label: "Weekly Coach-Led Squad Sessions"
  }, {
    target: 14,
    suffix: "",
    label: "Certified Strength & Calisthenics Coaches"
  }, {
    target: 98,
    suffix: "%",
    label: "Member Consistency & Goal Completion"
  }],
  Zb = [{
    cat: "calisthenics",
    days: "Mon – Sat",
    time: "06:00 AM – 07:00 AM",
    title: "Calisthenics Pull & Muscle-Up Lab",
    meta: "Coach Kabir Rao · Rings & Bars Rig"
  }, {
    cat: "strength",
    days: "Mon, Wed, Fri",
    time: "07:30 AM – 08:30 AM",
    title: "Barbell Power & Hypertrophy",
    meta: "Coach Vikram Gill · Olympic Iron Bay"
  }, {
    cat: "hiit",
    days: "Tue, Thu, Sat",
    time: "06:30 PM – 07:30 PM",
    title: "Turf Sleds & Plyo Engine",
    meta: "Coach Rhea Menon · 40m Turf Track"
  }, {
    cat: "calisthenics",
    days: "Daily Evening",
    time: "07:45 PM – 08:45 PM",
    title: "Handstand, Core & Joint Bulletproofing",
    meta: "Coach Kabir Rao · Bodyweight Lab"
  }],
  y3 = [{
    name: "Kabir Rao",
    tag: "Calisthenics & Rings",
    bio: "Bodyweight mastery specialist coaching strict pull-ups, weighted dips, explosive plyometrics, and handstand balance.",
    img: Tb
  }, {
    name: "Vikram Gill",
    tag: "Strength & Hypertrophy",
    bio: "Certified strength coach focused on progressive compound lifts, clean biomechanics, and lean athletic physique building.",
    img: Gb
  }, {
    name: "Rhea Menon",
    tag: "Hybrid HIIT & Mobility",
    bio: "Hybrid endurance athlete leading metabolic conditioning squads, sprint mechanics, and active recovery programming.",
    img: Pb
  }],
  g3 = [{
    quote: "“Went from struggling with 3 pull-ups to hitting clean weighted sets and explosive box jumps in four months. The rig and coaching energy here are unmatched.”",
    name: "Aryan S.",
    role: "Calisthenics & Hybrid Athlete",
    img: vb
  }, {
    quote: "“Zero crowded machines or ego—just clean turf, smart programming, and coaches who actually watch every single rep of your form.”",
    name: "Nisha T.",
    role: "Strength & Conditioning Member",
    img: Nb
  }, {
    quote: "“Combining heavy lower-body strength with turf sprints and cold plunge recovery took my stamina and vertical jump to a completely new level.”",
    name: "Rohan K.",
    role: "Performance Lab Member",
    img: $b
  }],
  jb = ["Calisthenics Mastery", "Lean Muscle & Strength", "Explosive Conditioning", "Mobility & Recovery"],
  kb = [...Zb.map(e => e.title), "1-on-1 Athletic Assessment"],
  Ab = [{
    href: "#builder",
    label: "Workout Lab"
  }, {
    href: "#zones",
    label: "Arena"
  }, {
    href: "#schedule",
    label: "Schedule"
  }, {
    href: "#coaches",
    label: "Coaches"
  }, {
    href: "#stories",
    label: "Athletes"
  }];
function m3() {
  lt(() => {
    let e = document.querySelectorAll(".reveal"),
      t = new IntersectionObserver(a => a.forEach(l => l.target.classList.toggle("visible", l.isIntersecting)), {
        threshold: 0.08
      });
    return e.forEach(a => t.observe(a)), () => t.disconnect();
  }, []);
}
function Q3({
  target: e,
  suffix: t
}) {
  let a = In(null),
    [l, n] = H(0);
  return lt(() => {
    let c = a.current;
    if (!c) return;
    let r,
      i = new IntersectionObserver(s => {
        s.forEach(o => {
          if (r) clearInterval(r);
          if (!o.isIntersecting) {
            n(0);
            return;
          }
          let p = 0,
            y = Math.max(1, Math.ceil(e / 40));
          r = setInterval(() => {
            if (p += y, p >= e) {
              if (n(e), r) clearInterval(r);
            } else n(p);
          }, 26);
        });
      }, {
        threshold: 0.3
      });
    return i.observe(c), () => {
      if (i.disconnect(), r) clearInterval(r);
    };
  }, [e]), L("span", {
    ref: a,
    className: "tabular",
    children: [l, m("span", {
      className: "text-[var(--volt)]",
      children: t
    })]
  });
}
function Ka({
  kicker: e,
  title: t,
  dark: a = !1
}) {
  return L("div", {
    children: [m("span", {
      className: `block text-sm font-bold tracking-[0.18em] uppercase ${a ? "text-[var(--volt)]" : "text-[var(--cobalt)]"}`,
      children: e
    }), m("h2", {
      className: `font-display mt-3 text-[clamp(2rem,5vw,3.8rem)] leading-[1.05] font-extrabold tracking-tight ${a ? "text-[var(--ink-light)]" : "text-[var(--carbon)]"}`,
      children: t
    })]
  });
}
function Pr({
  active: e,
  onClick: t,
  label: a,
  sub: l,
  dark: n = !1
}) {
  return L("button", {
    type: "button",
    onClick: t,
    "aria-pressed": e,
    className: `flex min-h-[68px] w-full items-center justify-between gap-4 rounded-3xl border-2 px-6 py-4 text-left text-lg font-bold transition-all duration-200 ${e ? n ? "border-[var(--volt)] bg-[var(--volt)] text-[var(--carbon)]" : "border-[var(--carbon)] bg-[var(--carbon)] text-[var(--volt)]" : n ? "border-[var(--border-dark)] bg-[var(--carbon-soft)] text-[#c5cdd9] hover:border-[var(--volt)] hover:text-white" : "border-[var(--border)] bg-white text-[var(--dim)] hover:border-[var(--carbon)] hover:text-[var(--carbon)]"}`,
    children: [m("span", {
      children: a
    }), l ? m("span", {
      className: `tabular text-base font-bold ${e ? "" : "opacity-70"}`,
      children: l
    }) : null]
  });
}
var au = [{
  id: "hiit",
  label: "HIIT 40/20",
  work: 40,
  rest: 20
}, {
  id: "sprint",
  label: "Sprint 30/15",
  work: 30,
  rest: 15
}, {
  id: "emom",
  label: "EMOM 60/30",
  work: 60,
  rest: 30
}];
function Hb(e, t = 220) {
  try {
    let a = window.AudioContext || window.webkitAudioContext;
    if (!a) return;
    let l = new a(),
      n = l.createOscillator(),
      c = l.createGain();
    n.frequency.value = e, n.type = "sine", c.gain.setValueAtTime(0.18, l.currentTime), c.gain.exponentialRampToValueAtTime(0.001, l.currentTime + t / 1000), n.connect(c).connect(l.destination), n.start(), n.stop(l.currentTime + t / 1000), n.onended = () => void l.close();
  } catch {}
}
function E3() {
  let [e, t] = H("hiit"),
    a = au.find(x => x.id === e) ?? au[0],
    [l, n] = H("work"),
    [c, r] = H(a.work),
    [i, s] = H(1),
    [o, p] = H(!1),
    [y, b] = H(!1),
    [q, Y] = H(0),
    g = l === "work" ? a.work : a.rest,
    J = g > 0 ? c / g : 0,
    f = 140,
    u = 2 * Math.PI * 140,
    d = l === "work" ? "#c8ff00" : "#4d8bff",
    h = String(Math.floor(c / 60)).padStart(2, "0"),
    D = String(c % 60).padStart(2, "0");
  lt(() => {
    if (!o) return;
    let x = setInterval(() => {
      r(B => {
        if (B > 1) return B - 1;
        return n(C => {
          let X = C === "work" ? "rest" : "work";
          if (X === "work") s(P => P + 1);
          return Hb(X === "work" ? 880 : 520, 300), Y(P => P + 1), X;
        }), l === "work" ? a.rest : a.work;
      });
    }, 1000);
    return () => clearInterval(x);
  }, [o, l, a.work, a.rest]);
  let R = (x = a) => {
    p(!1), b(!1), n("work"), r(x.work), s(1);
  };
  return L("div", {
    className: "flex h-full flex-col items-center rounded-[42px] bg-[var(--carbon)] px-6 py-10 text-center text-[var(--ink-light)] shadow-[0_32px_80px_rgba(15,18,22,0.16)] sm:px-10 sm:py-12",
    children: [L("span", {
      className: "inline-flex items-center gap-3 rounded-full border border-[rgba(200,255,0,0.35)] bg-[rgba(200,255,0,0.12)] px-6 py-3 text-sm font-bold tracking-[0.16em] text-[var(--volt)] uppercase",
      children: [m("span", {
        className: "volt-dot h-2.5 w-2.5 rounded-full bg-[var(--volt)]"
      }), "Live Interval Clock"]
    }), L("div", {
      className: "phase-flash relative mx-auto mt-10 flex aspect-square w-full max-w-[340px] items-center justify-center",
      children: [L("svg", {
        viewBox: "0 0 320 320",
        className: "absolute inset-0 h-full w-full -rotate-90",
        "aria-hidden": "true",
        children: [m("circle", {
          cx: "160",
          cy: "160",
          r: 140,
          fill: "none",
          stroke: "rgba(255,255,255,0.12)",
          strokeWidth: "12"
        }), m("circle", {
          cx: "160",
          cy: "160",
          r: 140,
          fill: "none",
          stroke: d,
          strokeWidth: "12",
          strokeLinecap: "round",
          strokeDasharray: u,
          strokeDashoffset: u * (1 - J),
          style: {
            transition: "stroke-dashoffset 0.95s linear, stroke 0.3s ease"
          }
        })]
      }), L("div", {
        className: "relative flex w-full flex-col items-center justify-center px-6",
        children: [m("span", {
          className: "text-lg font-bold tracking-[0.34em] uppercase",
          style: {
            color: d
          },
          "aria-live": "polite",
          children: l === "work" ? "Work" : "Rest"
        }), L("span", {
          className: "font-display tabular mt-2 block w-[5ch] text-center text-[clamp(3.6rem,14vw,5.2rem)] leading-none font-extrabold",
          "aria-label": `Time remaining ${h} minutes ${D} seconds`,
          children: [h, ":", D]
        }), L("span", {
          className: "tabular mt-4 rounded-full bg-white/10 px-5 py-2 text-base font-bold tracking-[0.14em] text-[#c5cdd9] uppercase",
          children: ["Round ", i]
        })]
      })]
    }, q), m("div", {
      className: "mt-10 flex w-full flex-col gap-3",
      role: "group",
      "aria-label": "Clock mode",
      children: au.map(x => m(Pr, {
        dark: !0,
        label: x.label,
        sub: `${x.work}s work · ${x.rest}s rest`,
        active: e === x.id,
        onClick: () => {
          t(x.id), R(x);
        }
      }, x.id))
    }), L("div", {
      className: "mt-4 grid w-full grid-cols-1 gap-3 sm:grid-cols-2",
      children: [m("button", {
        type: "button",
        onClick: () => {
          if (p(x => !x), b(!0), !o) Hb(660, 140);
        },
        className: "min-h-[68px] rounded-full bg-[var(--volt)] px-8 text-xl font-bold text-[var(--carbon)] transition-transform hover:-translate-y-0.5",
        children: o ? "Pause" : y ? "Resume" : "Start Clock"
      }), m("button", {
        type: "button",
        onClick: () => R(),
        className: "min-h-[68px] rounded-full bg-white/10 px-8 text-xl font-bold text-[var(--ink-light)] transition-transform hover:-translate-y-0.5",
        children: "Reset"
      })]
    })]
  });
}
function Wb() {
  m3();
  let [e, t] = H(!1),
    [a, l] = H(!1),
    [n, c] = H(0),
    [r, i] = H("calisthenics"),
    [s, o] = H("calisthenics"),
    [p, y] = H("athlete"),
    [b, q] = H("all"),
    Y = In(null),
    [g, J] = H(jb[0] ?? "Calisthenics Mastery"),
    [f, u] = H(""),
    [d, h] = H(""),
    [D, R] = H(kb[0] ?? ""),
    [x, B] = H(""),
    [C, X] = H(""),
    [P, ut] = H(!1);
  lt(() => {
    let E = () => {
      let Pe = window.scrollY,
        ru = document.documentElement.scrollHeight - window.innerHeight;
      c(ru > 0 ? Pe / ru * 100 : 0), l(Pe > 40);
    };
    return E(), window.addEventListener("scroll", E, {
      passive: !0
    }), () => window.removeEventListener("scroll", E);
  }, []);
  let ge = ti({
      mutationFn: async () => { const text = encodeURIComponent(`Hi KINETIX LAB, I want to book a trial session.\nName: ${f.trim()}\nPhone: ${d.trim()}\nGoal: ${g}\nSquad: ${D}\nPreferred date: ${x}`); window.open(`https://wa.me/919876543210?text=${text}`, "_blank"); return { id: 1 }; },
      onSuccess: () => {
        ut(!0), X("");
      },
      onError: E => X(E instanceof Error ? E.message : "Could not save your enquiry. Please try again.")
    }),
    et = tu[r],
    lu = p3[s],
    nu = Zb.filter(E => b === "all" || E.cat === b),
    cu = encodeURIComponent(`Hi KINETIX LAB, I want to book a trial session.
Name: ${f || "-"}
Phone: ${d || "-"}
Goal: ${g}
Squad: ${D}
Preferred date: ${x || "-"}`),
    _b = E => {
      if (E.preventDefault(), !f.trim()) {
        X("Please enter your full name.");
        return;
      }
      if (d.trim().length < 7) {
        X("Please enter your phone / WhatsApp number.");
        return;
      }
      if (!x) {
        X("Please pick a preferred date.");
        return;
      }
      X(""), ge.mutate();
    },
    Ob = E => {
      R(E), ut(!1), document.getElementById("trial")?.scrollIntoView({
        behavior: "smooth"
      });
    };
  return L("div", {
    className: "min-h-screen bg-[var(--bg)]",
    children: [m(si, {
      backgroundColor: "var(--bg)"
    }), m("div", {
      className: "fixed top-0 left-0 z-[250] h-1 bg-gradient-to-r from-[var(--cobalt)] to-[var(--volt)]",
      style: {
        width: `${n}%`
      },
      "aria-hidden": "true"
    }), m("div", {
      className: "pointer-events-none fixed top-4 left-0 z-[150] flex w-full justify-center px-4 sm:px-5",
      children: L("header", {
        className: `pointer-events-auto flex w-full max-w-[1300px] items-center justify-between gap-4 rounded-full border border-[var(--border-dark)] bg-[rgba(15,18,22,0.88)] text-[var(--ink-light)] shadow-[0_18px_46px_rgba(15,18,22,0.2)] backdrop-blur-xl transition-all ${a ? "px-5 py-2.5" : "px-6 py-3.5"}`,
        children: [L("a", {
          href: "#",
          className: "font-display flex items-center gap-3 text-lg font-extrabold tracking-[0.06em] uppercase",
          "aria-label": "KINETIX home",
          children: [m("span", {
            className: "h-4 w-4 rotate-45 rounded bg-[var(--volt)] shadow-[0_0_16px_rgba(200,255,0,0.65)]"
          }), "KINETIX"]
        }), L("nav", {
          className: "hidden items-center gap-7 lg:flex",
          "aria-label": "Main",
          children: [Ab.map(E => m("a", {
            href: E.href,
            className: "py-2 text-[0.95rem] font-medium text-[#c5cdd9] transition-colors hover:text-[var(--volt)]",
            children: E.label
          }, E.href)), m("a", {
            href: "#trial",
            className: "rounded-full bg-[var(--volt)] px-6 py-3 text-[0.95rem] font-bold text-[var(--carbon)] transition-transform hover:-translate-y-0.5",
            children: "Book Trial"
          })]
        }), m("button", {
          type: "button",
          onClick: () => t(E => !E),
          "aria-expanded": e,
          className: "min-h-[48px] rounded-full border border-[var(--border-dark)] bg-white/10 px-6 text-base font-semibold lg:hidden",
          children: e ? "Close" : "Menu"
        })]
      })
    }), e && m("div", {
      className: "fixed inset-0 z-[140] flex flex-col items-stretch justify-center gap-3 bg-[rgba(15,18,22,0.98)] px-6 backdrop-blur-xl",
      children: [...Ab, {
        href: "#trial",
        label: "Book Trial"
      }].map(E => m("a", {
        href: E.href,
        onClick: () => t(!1),
        className: "font-display flex min-h-[72px] items-center justify-center rounded-3xl border border-[var(--border-dark)] bg-[var(--carbon-soft)] text-2xl font-bold text-[var(--ink-light)]",
        children: E.label
      }, E.href))
    }), m("section", {
      className: "mx-auto max-w-[1420px] px-4 pt-28 pb-10 sm:px-6 sm:pt-32",
      children: L("div", {
        className: "relative flex min-h-[86vh] flex-col justify-between overflow-hidden rounded-[42px] bg-[var(--carbon)] p-6 text-[var(--ink-light)] shadow-[0_32px_80px_rgba(15,18,22,0.16)] sm:p-11",
        children: [m("img", {
          src: et.img,
          alt: "Kinetix Performance Arena",
          className: "absolute inset-0 h-full w-full scale-[1.04] object-cover brightness-[0.48] contrast-[1.08]"
        }, et.img), m("div", {
          className: "absolute inset-0 bg-[linear-gradient(118deg,rgba(15,18,22,0.92)_0%,rgba(15,18,22,0.45)_54%,rgba(43,89,255,0.24)_100%)]",
          "aria-hidden": "true"
        }), L("div", {
          className: "relative z-[2] flex flex-col gap-5",
          children: [L("span", {
            className: "inline-flex w-fit items-center gap-3 rounded-full border border-white/15 bg-white/10 px-6 py-3.5 text-sm font-semibold tracking-[0.1em] uppercase backdrop-blur-md",
            children: [m("span", {
              className: "volt-dot h-2.5 w-2.5 rounded-full bg-[var(--volt)]"
            }), "Human Performance & Calisthenics Lab"]
          }), m("div", {
            className: "grid grid-cols-1 gap-3 sm:grid-cols-3",
            role: "group",
            "aria-label": "Hero training mode",
            children: Object.keys(tu).map(E => m("button", {
              type: "button",
              "aria-pressed": r === E,
              onClick: () => i(E),
              className: `min-h-[64px] rounded-full border px-6 text-lg font-bold backdrop-blur-md transition-all ${r === E ? "border-[var(--volt)] bg-[var(--volt)] text-[var(--carbon)]" : "border-[var(--border-dark)] bg-[rgba(15,18,22,0.65)] text-[#c2cad6] hover:text-white"}`,
              children: tu[E].label
            }, E))
          })]
        }), L("div", {
          className: "relative z-[2] mt-16 flex flex-wrap items-end gap-10",
          children: [L("div", {
            className: "min-w-[min(560px,100%)] flex-1",
            children: [L("h1", {
              className: "font-display text-[clamp(2.7rem,6.2vw,5.8rem)] leading-[0.98] font-extrabold tracking-tight uppercase",
              children: [et.titleA, m("br", {}), m("span", {
                className: "text-[var(--volt)]",
                children: et.titleVolt
              }), " ", et.titleB]
            }), m("p", {
              className: "mt-6 max-w-[560px] text-lg leading-relaxed text-[#d4dce7]",
              children: et.desc
            }), L("div", {
              className: "mt-8 flex flex-wrap gap-4",
              children: [m("a", {
                href: "#trial",
                className: "inline-flex min-h-[64px] items-center rounded-full bg-[var(--volt)] px-9 text-lg font-bold text-[var(--carbon)] transition-transform hover:-translate-y-0.5",
                children: "Claim Performance Trial →"
              }), m("a", {
                href: "#builder",
                className: "inline-flex min-h-[64px] items-center rounded-full border border-white/25 bg-white/10 px-9 text-lg font-semibold backdrop-blur-md transition-transform hover:-translate-y-0.5",
                children: "Open Workout Lab"
              })]
            })]
          }), L("div", {
            className: "w-full max-w-[460px] flex-1 rounded-[32px] border border-white/15 bg-[rgba(23,28,34,0.82)] p-8 shadow-[0_24px_60px_rgba(0,0,0,0.45)] backdrop-blur-xl sm:p-9",
            children: [L("div", {
              className: "flex items-center justify-between text-sm font-bold tracking-[0.12em] text-[var(--volt)] uppercase",
              children: [m("span", {
                children: et.tag
              }), m("span", {
                children: "Live Load"
              })]
            }), m("div", {
              className: "font-display mt-4 text-2xl leading-snug font-bold",
              children: et.teleTitle
            }), m("div", {
              className: "mt-7 flex flex-col gap-6",
              children: ["Relative Strength", "Explosive Output", "Joint Mobility"].map((E, Pe) => L("div", {
                children: [L("div", {
                  className: "flex items-center justify-between text-base text-[#c5cdd9]",
                  children: [m("span", {
                    children: E
                  }), L("span", {
                    className: "tabular font-bold text-white",
                    children: [et.bars[Pe], "%"]
                  })]
                }), m("div", {
                  className: "mt-2.5 h-3 w-full overflow-hidden rounded-full bg-white/10",
                  children: m("div", {
                    className: "h-full rounded-full bg-gradient-to-r from-[var(--cobalt)] to-[var(--volt)] transition-all duration-700",
                    style: {
                      width: `${et.bars[Pe]}%`
                    }
                  })
                })]
              }, E))
            })]
          })]
        })]
      })
    }), m("div", {
      className: "my-8 overflow-hidden py-3",
      "aria-hidden": "true",
      children: m("div", {
        className: "-mx-4 -rotate-1 overflow-hidden bg-[var(--volt)] py-5 whitespace-nowrap text-[var(--carbon)]",
        children: m("div", {
          className: "marquee-track inline-flex",
          children: [0, 1].map(E => m("span", {
            className: "inline-flex",
            children: ["Calisthenics Rigs •", "Explosive Plyometrics •", "Barbell Strength •", "Turf Sprint Track •", "Cold Plunge Recovery •"].map(Pe => m("span", {
              className: "font-display pr-12 text-[clamp(1.2rem,2.3vw,1.85rem)] font-extrabold tracking-wide uppercase",
              children: Pe
            }, Pe))
          }, E))
        })
      })
    }), L("section", {
      id: "builder",
      className: "reveal mx-auto max-w-[1360px] scroll-mt-32 px-4 py-16 sm:px-6 sm:py-20",
      children: [m(Ka, {
        kicker: "01 / Interactive Training Lab",
        title: "BUILD YOUR SESSION"
      }), m("div", {
        className: "mt-10 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4",
        role: "group",
        "aria-label": "Workout focus",
        children: Object.keys(Mb).map(E => m(Pr, {
          label: Mb[E],
          active: s === E,
          onClick: () => o(E)
        }, E))
      }), L("div", {
        className: "mt-8 grid grid-cols-1 items-stretch gap-8 xl:grid-cols-[1.35fr_1fr]",
        children: [L("div", {
          className: "flex flex-col rounded-[42px] border border-[var(--border)] bg-white p-6 shadow-[0_22px_54px_rgba(15,18,22,0.08)] sm:p-10",
          children: [m("h3", {
            className: "font-display text-2xl leading-snug font-bold sm:text-[1.7rem]",
            children: lu.heading
          }), m("p", {
            className: "mt-2 text-lg text-[var(--dim)]",
            children: "Switch intensity to scale reps & rest automatically."
          }), m("div", {
            className: "mt-7 grid grid-cols-1 gap-3 sm:grid-cols-3",
            role: "group",
            "aria-label": "Intensity level",
            children: Object.keys(Vb).map(E => m("button", {
              type: "button",
              "aria-pressed": p === E,
              onClick: () => y(E),
              className: `min-h-[64px] rounded-full px-6 text-lg font-bold transition-all ${p === E ? "bg-[var(--cobalt)] text-white" : "bg-[var(--bg)] text-[var(--dim)] hover:text-[var(--carbon)]"}`,
              children: Vb[E]
            }, E))
          }), m("div", {
            className: "mt-8 flex flex-col gap-4",
            children: lu.exercises.map((E, Pe) => L("div", {
              className: "flex flex-wrap items-center justify-between gap-4 rounded-[28px] bg-[var(--bg)] p-6 transition-transform hover:translate-x-1.5 sm:p-7",
              children: [L("div", {
                className: "flex min-w-[min(320px,100%)] flex-1 items-center gap-5",
                children: [L("span", {
                  className: "font-display flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[var(--carbon)] text-base font-bold text-[var(--volt)]",
                  children: ["0", Pe + 1]
                }), L("div", {
                  children: [m("h4", {
                    className: "text-xl leading-snug font-bold",
                    children: E.name
                  }), m("p", {
                    className: "mt-1 text-base text-[var(--dim)]",
                    children: E.cue
                  })]
                })]
              }), m("span", {
                className: "tabular rounded-full border border-[var(--border)] bg-white px-6 py-3 text-lg font-bold whitespace-nowrap",
                children: E[p]
              })]
            }, E.name))
          })]
        }), m(E3, {})]
      })]
    }), L("section", {
      id: "zones",
      className: "reveal scroll-mt-32 py-16 sm:py-20",
      children: [L("div", {
        className: "mx-auto flex max-w-[1360px] flex-wrap items-end justify-between gap-6 px-4 sm:px-6",
        children: [m(Ka, {
          kicker: "02 / The Performance Floor",
          title: "FOUR DEDICATED ARENAS"
        }), L("div", {
          className: "flex gap-3",
          children: [m("button", {
            type: "button",
            "aria-label": "Previous arena",
            onClick: () => Y.current?.scrollBy({
              left: -560,
              behavior: "smooth"
            }),
            className: "flex h-16 w-16 items-center justify-center rounded-full border border-[var(--border)] bg-white text-2xl shadow-[0_22px_54px_rgba(15,18,22,0.08)] transition-all hover:bg-[var(--carbon)] hover:text-[var(--volt)]",
            children: "←"
          }), m("button", {
            type: "button",
            "aria-label": "Next arena",
            onClick: () => Y.current?.scrollBy({
              left: 560,
              behavior: "smooth"
            }),
            className: "flex h-16 w-16 items-center justify-center rounded-full border border-[var(--border)] bg-white text-2xl shadow-[0_22px_54px_rgba(15,18,22,0.08)] transition-all hover:bg-[var(--carbon)] hover:text-[var(--volt)]",
            children: "→"
          })]
        })]
      }), m("div", {
        ref: Y,
        className: "no-scrollbar mt-10 flex snap-x snap-mandatory gap-6 overflow-x-auto px-4 pb-6 sm:px-6 lg:px-[max(1.5rem,calc((100vw-1360px)/2+1.5rem))]",
        children: h3.map(E => L("article", {
          className: "group relative flex h-[540px] w-[88vw] max-w-[640px] shrink-0 snap-start flex-col justify-between overflow-hidden rounded-[42px] p-8 text-white shadow-[0_32px_80px_rgba(15,18,22,0.16)] sm:h-[580px] sm:w-[640px] sm:p-10",
          children: [m("img", {
            src: E.img,
            alt: E.alt,
            loading: "eager",
            className: "absolute inset-0 h-full w-full object-cover brightness-[0.72] contrast-[1.06] transition-transform duration-700 group-hover:scale-105"
          }), m("div", {
            className: "absolute inset-0 bg-[linear-gradient(180deg,rgba(15,18,22,0.16)_0%,rgba(15,18,22,0.88)_100%)]",
            "aria-hidden": "true"
          }), L("div", {
            className: "relative z-[2] flex flex-wrap items-center justify-between gap-3",
            children: [m("span", {
              className: "rounded-full bg-[var(--volt)] px-6 py-3 text-sm font-bold tracking-[0.08em] text-[var(--carbon)] uppercase",
              children: E.zone
            }), m("span", {
              className: "rounded-full border border-white/20 bg-[rgba(15,18,22,0.72)] px-6 py-3 text-sm font-bold tracking-[0.08em] uppercase backdrop-blur-md",
              children: E.tag
            })]
          }), L("div", {
            className: "relative z-[2]",
            children: [m("h3", {
              className: "font-display text-[clamp(1.7rem,4vw,2.4rem)] leading-tight font-bold",
              children: E.title
            }), m("p", {
              className: "mt-3 max-w-[520px] text-lg leading-relaxed text-[#d4dce7]",
              children: E.desc
            })]
          })]
        }, E.title))
      })]
    }), m("section", {
      id: "schedule",
      className: "reveal mx-3 scroll-mt-28 rounded-[52px] bg-[var(--carbon)] px-5 py-16 text-[var(--ink-light)] sm:mx-5 sm:px-10 sm:py-24",
      children: L("div", {
        className: "mx-auto max-w-[1280px]",
        children: [m(Ka, {
          dark: !0,
          kicker: "03 / Proven Output",
          title: "PERFORMANCE BY NUMBERS"
        }), m("div", {
          className: "mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4",
          children: q3.map(E => L("div", {
            className: "flex min-h-[220px] flex-col justify-between rounded-[32px] border border-[var(--border-dark)] bg-[var(--carbon-soft)] p-9 transition-all hover:-translate-y-1.5 hover:border-[var(--volt)]",
            children: [m("div", {
              className: "font-display text-[clamp(2.8rem,4vw,3.6rem)] leading-none font-extrabold",
              children: m(Q3, {
                target: E.target,
                suffix: E.suffix
              })
            }), m("p", {
              className: "mt-6 text-lg leading-relaxed text-[var(--ink-light-muted)]",
              children: E.label
            })]
          }, E.label))
        }), L("div", {
          className: "mt-20",
          children: [m(Ka, {
            dark: !0,
            kicker: "04 / Daily Squads",
            title: "LIVE TRAINING SCHEDULE"
          }), m("div", {
            className: "mt-10 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4",
            role: "group",
            "aria-label": "Schedule filter",
            children: [["all", "All Squads"], ["calisthenics", "Calisthenics"], ["strength", "Strength"], ["hiit", "HIIT"]].map(([E, Pe]) => m(Pr, {
              dark: !0,
              label: Pe,
              active: b === E,
              onClick: () => q(E)
            }, E))
          }), L("div", {
            className: "mt-8 flex flex-col gap-5",
            children: [nu.map(E => L("div", {
              className: "flex flex-wrap items-center justify-between gap-6 rounded-[32px] border border-[var(--border-dark)] bg-[var(--carbon-soft)] p-8 transition-all hover:translate-x-1.5 hover:border-[var(--volt)] sm:p-9",
              children: [L("div", {
                className: "min-w-[220px]",
                children: [m("span", {
                  className: "block text-sm font-bold tracking-[0.14em] text-[var(--volt)] uppercase",
                  children: E.days
                }), m("strong", {
                  className: "tabular mt-2 block text-xl",
                  children: E.time
                })]
              }), L("div", {
                className: "min-w-[min(340px,100%)] flex-1",
                children: [m("h4", {
                  className: "font-display text-xl leading-snug font-bold sm:text-2xl",
                  children: E.title
                }), m("p", {
                  className: "mt-2 text-lg text-[var(--ink-light-muted)]",
                  children: E.meta
                })]
              }), m("button", {
                type: "button",
                onClick: () => Ob(E.title),
                "aria-label": `Reserve Slot for ${E.title}`,
                className: "min-h-[64px] w-full rounded-full bg-[var(--volt)] px-9 text-lg font-bold text-[var(--carbon)] transition-all hover:-translate-y-0.5 hover:bg-white sm:w-auto",
                children: "Reserve Slot"
              })]
            }, E.title)), nu.length === 0 && m("p", {
              className: "text-lg text-[var(--ink-light-muted)]",
              children: "No squads in this category."
            })]
          })]
        })]
      })
    }), L("section", {
      id: "coaches",
      className: "reveal mx-auto max-w-[1340px] scroll-mt-32 px-4 py-16 sm:px-6 sm:py-24",
      children: [m(Ka, {
        kicker: "05 / Coaching Roster",
        title: "TRAIN WITH SPECIALISTS"
      }), m("div", {
        className: "mt-12 grid grid-cols-1 items-stretch gap-8 md:grid-cols-3",
        children: y3.map(E => L("article", {
          className: "flex h-full flex-col gap-6 rounded-[42px] border border-[var(--border)] bg-white p-5 pb-9 shadow-[0_22px_54px_rgba(15,18,22,0.08)] transition-all hover:-translate-y-2 hover:shadow-[0_32px_80px_rgba(15,18,22,0.16)]",
          children: [L("div", {
            className: "relative h-[420px] overflow-hidden rounded-[32px]",
            children: [m("img", {
              src: E.img,
              alt: E.name,
              loading: "eager",
              className: "h-full w-full object-cover"
            }), m("span", {
              className: "absolute bottom-5 left-5 rounded-full bg-[rgba(15,18,22,0.86)] px-6 py-3 text-sm font-bold tracking-[0.1em] text-[var(--volt)] uppercase",
              children: E.tag
            })]
          }), L("div", {
            className: "flex flex-1 flex-col px-3",
            children: [m("h3", {
              className: "font-display text-[1.7rem] font-bold",
              children: E.name
            }), m("p", {
              className: "mt-3 text-lg leading-relaxed text-[var(--dim)]",
              children: E.bio
            })]
          })]
        }, E.name))
      })]
    }), L("section", {
      id: "stories",
      className: "reveal mx-auto max-w-[1340px] scroll-mt-32 px-4 pb-16 sm:px-6 sm:pb-24",
      children: [m(Ka, {
        kicker: "06 / Real Transformations",
        title: "ATHLETE FEEDBACK"
      }), m("div", {
        className: "mt-12 grid grid-cols-1 items-stretch gap-8 md:grid-cols-3",
        children: g3.map(E => L("article", {
          className: "flex h-full flex-col justify-between gap-9 rounded-[36px] border border-[var(--border)] bg-white p-9 shadow-[0_22px_54px_rgba(15,18,22,0.08)] sm:p-10",
          children: [m("p", {
            className: "text-xl leading-relaxed font-medium",
            children: E.quote
          }), L("div", {
            className: "flex items-center gap-4",
            children: [m("img", {
              src: E.img,
              alt: E.name,
              loading: "eager",
              className: "h-16 w-16 shrink-0 rounded-full object-cover"
            }), L("div", {
              children: [m("strong", {
                className: "block text-lg",
                children: E.name
              }), m("span", {
                className: "text-base font-semibold text-[var(--cobalt)]",
                children: E.role
              })]
            })]
          })]
        }, E.name))
      })]
    }), m("section", {
      id: "trial",
      className: "reveal mx-auto max-w-[1340px] scroll-mt-32 px-4 pb-20 sm:px-6 sm:pb-28",
      children: L("div", {
        className: "grid grid-cols-1 items-stretch gap-10 rounded-[46px] border border-[var(--border)] bg-white p-6 shadow-[0_32px_80px_rgba(15,18,22,0.16)] sm:p-10 lg:grid-cols-[1fr_1.25fr]",
        children: [m("div", {
          className: "min-h-[380px] overflow-hidden rounded-[36px] lg:min-h-[640px]",
          children: m("img", {
            src: If,
            alt: "Book Your Trial Session",
            loading: "eager",
            className: "h-full w-full object-cover"
          })
        }), L("div", {
          className: "flex flex-col justify-center px-1 py-2 sm:px-3",
          children: [m(Ka, {
            kicker: "07 / Step Onto the Floor",
            title: "BOOK A TRIAL SESSION"
          }), m("p", {
            className: "mt-5 text-lg leading-relaxed text-[var(--dim)]",
            children: "Select your primary training goal and pick a session—our coaching desk will schedule your movement assessment."
          }), m("div", {
            className: "mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2",
            role: "group",
            "aria-label": "Primary training goal",
            children: jb.map(E => m(Pr, {
              label: E,
              active: g === E,
              onClick: () => {
                J(E), ut(!1);
              }
            }, E))
          }), P ? L("div", {
            className: "mt-8 rounded-[28px] bg-[var(--carbon)] p-8 text-lg leading-relaxed font-semibold text-[var(--volt)]",
            role: "status",
            children: ["LOCKED IN // YOUR ", g.toUpperCase(), " TRIAL PASS IS CONFIRMED. SEE YOU ON THE FLOOR.", L("span", {
              className: "mt-3 block text-base font-medium text-[#c5cdd9]",
              children: [f, " · ", D, " · ", x]
            }), m("a", {
              href: `https://wa.me/919876543210?text=${cu}`,
              target: "_blank",
              rel: "noreferrer",
              className: "mt-6 inline-flex min-h-[60px] items-center rounded-full bg-[var(--volt)] px-8 text-lg font-bold text-[var(--carbon)]",
              children: "Also send on WhatsApp →"
            })]
          }) : L("form", {
            onSubmit: _b,
            className: "mt-8 flex flex-col gap-5",
            noValidate: !0,
            children: [L("div", {
              className: "grid grid-cols-1 gap-5 sm:grid-cols-2",
              children: [L("div", {
                className: "flex flex-col gap-2",
                children: [m("label", {
                  htmlFor: "trial-name",
                  className: "pl-1 text-base font-semibold text-[var(--dim)]",
                  children: "Full Name"
                }), m("input", {
                  ...{
                    name: "name",
                    minLength: 1,
                    required: !0,
                    maxLength: 120
                  },
                  id: "trial-name",
                  value: f,
                  onChange: E => u(E.target.value),
                  placeholder: "Your name",
                  className: "min-h-[64px] w-full rounded-2xl border border-[var(--border)] bg-[var(--bg)] px-6 text-lg outline-none focus:border-[var(--cobalt)] focus:bg-white"
                })]
              }), L("div", {
                className: "flex flex-col gap-2",
                children: [m("label", {
                  htmlFor: "trial-phone",
                  className: "pl-1 text-base font-semibold text-[var(--dim)]",
                  children: "Phone / WhatsApp"
                }), m("input", {
                  ...{
                    name: "phone",
                    minLength: 7,
                    required: !0,
                    maxLength: 32
                  },
                  id: "trial-phone",
                  type: "tel",
                  value: d,
                  onChange: E => h(E.target.value),
                  placeholder: "+91 98765 43210",
                  className: "min-h-[64px] w-full rounded-2xl border border-[var(--border)] bg-[var(--bg)] px-6 text-lg outline-none focus:border-[var(--cobalt)] focus:bg-white"
                })]
              })]
            }), L("div", {
              className: "grid grid-cols-1 gap-5 sm:grid-cols-2",
              children: [L("div", {
                className: "flex flex-col gap-2",
                children: [m("label", {
                  htmlFor: "trial-squad",
                  className: "pl-1 text-base font-semibold text-[var(--dim)]",
                  children: "Preferred Squad"
                }), m("select", {
                  id: "trial-squad",
                  value: D,
                  onChange: E => R(E.target.value),
                  className: "min-h-[64px] w-full rounded-2xl border border-[var(--border)] bg-[var(--bg)] px-5 text-lg outline-none focus:border-[var(--cobalt)] focus:bg-white",
                  children: kb.map(E => m("option", {
                    value: E,
                    children: E
                  }, E))
                })]
              }), L("div", {
                className: "flex flex-col gap-2",
                children: [m("label", {
                  htmlFor: "trial-date",
                  className: "pl-1 text-base font-semibold text-[var(--dim)]",
                  children: "Preferred Date"
                }), m("input", {
                  id: "trial-date",
                  type: "date",
                  value: x,
                  onChange: E => B(E.target.value),
                  className: "min-h-[64px] w-full rounded-2xl border border-[var(--border)] bg-[var(--bg)] px-6 text-lg outline-none focus:border-[var(--cobalt)] focus:bg-white"
                })]
              })]
            }), C && m("p", {
              role: "alert",
              className: "rounded-2xl bg-red-50 px-6 py-4 text-base font-semibold text-red-700",
              children: C
            }), m("button", {
              type: "submit",
              disabled: ge.isPending,
              className: "min-h-[68px] w-full rounded-full bg-[var(--carbon)] px-10 text-xl font-bold text-[var(--volt)] transition-all hover:-translate-y-0.5 hover:bg-[var(--cobalt)] hover:text-white disabled:opacity-60",
              children: ge.isPending ? "Locking your pass…" : "Lock My Trial Pass →"
            }), m("a", {
              href: `https://wa.me/919876543210?text=${cu}`,
              target: "_blank",
              rel: "noreferrer",
              className: "inline-flex min-h-[64px] w-full items-center justify-center rounded-full border-2 border-[var(--carbon)] px-10 text-lg font-bold text-[var(--carbon)] transition-all hover:bg-[var(--volt)]",
              children: "Send enquiry on WhatsApp"
            })]
          })]
        })]
      })
    }), m("footer", {
      className: "rounded-t-[52px] bg-[var(--carbon)] px-6 pt-20 pb-10 text-[var(--ink-light)] sm:px-10",
      children: L("div", {
        className: "mx-auto flex max-w-[1320px] flex-col gap-12",
        children: [L("div", {
          className: "grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4",
          children: [L("div", {
            children: [L("a", {
              href: "#",
              className: "font-display flex items-center gap-3 text-lg font-extrabold tracking-[0.06em] uppercase",
              "aria-label": "KINETIX home",
              children: [m("span", {
                className: "h-4 w-4 rotate-45 rounded bg-[var(--volt)]"
              }), " KINETIX"]
            }), m("p", {
              className: "mt-5 max-w-[320px] text-lg leading-relaxed text-[var(--ink-light-muted)]",
              children: "Human performance arena engineered for calisthenics mastery, explosive strength, and athletic longevity."
            })]
          }), L("nav", {
            "aria-label": "Arenas",
            className: "flex flex-col gap-2",
            children: [m("h5", {
              className: "mb-2 text-sm font-bold tracking-[0.16em] text-[var(--volt)] uppercase",
              children: "Arenas"
            }), m("a", {
              href: "#builder",
              className: "py-2 text-lg text-[var(--ink-light-muted)] hover:text-white",
              children: "Interactive Workout Lab"
            }), m("a", {
              href: "#zones",
              className: "py-2 text-lg text-[var(--ink-light-muted)] hover:text-white",
              children: "Calisthenics & Iron Floor"
            }), m("a", {
              href: "#schedule",
              className: "py-2 text-lg text-[var(--ink-light-muted)] hover:text-white",
              children: "Daily Squads"
            }), m("a", {
              href: "#coaches",
              className: "py-2 text-lg text-[var(--ink-light-muted)] hover:text-white",
              children: "Performance Coaches"
            })]
          }), L("div", {
            className: "flex flex-col gap-2",
            children: [m("h5", {
              className: "mb-2 text-sm font-bold tracking-[0.16em] text-[var(--volt)] uppercase",
              children: "Hours & Location"
            }), m("span", {
              className: "py-2 text-lg text-[var(--ink-light-muted)]",
              children: "Arena 04, Velocity Park, Ground Floor"
            }), m("span", {
              className: "py-2 text-lg text-[var(--ink-light-muted)]",
              children: "Mon – Sun, 5:30 AM – 10:00 PM"
            })]
          }), L("div", {
            className: "flex flex-col gap-2",
            children: [m("h5", {
              className: "mb-2 text-sm font-bold tracking-[0.16em] text-[var(--volt)] uppercase",
              children: "Connect"
            }), m("a", {
              href: "mailto:train@kinetixlab.com",
              className: "py-2 text-lg text-[var(--ink-light-muted)] hover:text-white",
              children: "train@kinetixlab.com"
            }), m("a", {
              href: "tel:+919876543210",
              className: "tabular py-2 text-lg text-[var(--ink-light-muted)] hover:text-white",
              children: "+91 98765 43210"
            }), m("span", {
              className: "py-2 text-lg text-[var(--ink-light-muted)]",
              children: "Instagram · Strava Club"
            })]
          })]
        }), m("div", {
          className: "font-display bg-gradient-to-b from-white/95 to-[rgba(200,255,0,0.15)] bg-clip-text text-center text-[clamp(3.2rem,13vw,12.5rem)] leading-[0.88] font-extrabold tracking-tight text-transparent select-none",
          "aria-hidden": "true",
          children: "KINETIX"
        }), L("div", {
          className: "flex flex-wrap justify-between gap-3 border-t border-[var(--border-dark)] pt-6 pb-safe text-sm text-[var(--ink-light-muted)]",
          children: [m("span", {
            children: "© 2026 KINETIX PERFORMANCE LAB"
          }), m("span", {
            children: "ENGINEERED FOR MOVEMENT & POWER"
          })]
        })]
      })
    })]
  });
}
var wb = document.querySelector("[data-generated-space-root]");
if (!wb) throw Error("missing generated space root element");
Of(wb).render(m(Zr, {
  children: m(ei, {
    client: me,
    children: m("div", {
      className: "hatch-space-root",
      "data-hatch-space-root": !0,
      children: m(Wb, {})
    })
  })
}));

})();
