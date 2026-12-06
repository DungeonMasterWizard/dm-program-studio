import {
  loadSave, saveRecord, preserveRejectedSave, subscribeToSave, readRecord, putRecord,
  originalMissionId, permissionNames, integerLevel, customRunState, updateCustomRun, customWaterLevel,
  routeIsOpen, lightCenter, defaultLighting, normalizeLighting, lightIsOn,
} from "./flow-state.mjs";
import {maskMarkIsErase, softBrushShape, maskPrefixLength, getRasterMask} from "./raster-mask.mjs";

var e = (e, t) => () => (
  t || (e((t = { exports: {} }).exports, t), (e = null)),
  t.exports
);
(function () {
  let e = document.createElement(`link`).relList;
  if (e && e.supports && e.supports(`modulepreload`)) return;
  for (let e of document.querySelectorAll(`link[rel="modulepreload"]`)) n(e);
  new MutationObserver((e) => {
    for (let t of e)
      if (t.type === `childList`)
        for (let e of t.addedNodes)
          e.tagName === `LINK` && e.rel === `modulepreload` && n(e);
  }).observe(document, { childList: !0, subtree: !0 });
  function t(e) {
    let t = {};
    return (
      e.integrity && (t.integrity = e.integrity),
      e.referrerPolicy && (t.referrerPolicy = e.referrerPolicy),
      e.crossOrigin === `use-credentials`
        ? (t.credentials = `include`)
        : e.crossOrigin === `anonymous`
          ? (t.credentials = `omit`)
          : (t.credentials = `same-origin`),
      t
    );
  }
  function n(e) {
    if (e.ep) return;
    e.ep = !0;
    let n = t(e);
    fetch(e.href, n);
  }
})();
var t = e((e) => {
    function t(e, t) {
      var n = e.length;
      e.push(t);
      a: for (; 0 < n;) {
        var r = (n - 1) >>> 1,
          a = e[r];
        if (0 < i(a, t)) ((e[r] = t), (e[n] = a), (n = r));
        else break a;
      }
    }
    function n(e) {
      return e.length === 0 ? null : e[0];
    }
    function r(e) {
      if (e.length === 0) return null;
      var t = e[0],
        n = e.pop();
      if (n !== t) {
        e[0] = n;
        a: for (var r = 0, a = e.length, o = a >>> 1; r < o;) {
          var s = 2 * (r + 1) - 1,
            c = e[s],
            l = s + 1,
            u = e[l];
          if (0 > i(c, n))
            l < a && 0 > i(u, c)
              ? ((e[r] = u), (e[l] = n), (r = l))
              : ((e[r] = c), (e[s] = n), (r = s));
          else if (l < a && 0 > i(u, n)) ((e[r] = u), (e[l] = n), (r = l));
          else break a;
        }
      }
      return t;
    }
    function i(e, t) {
      var n = e.sortIndex - t.sortIndex;
      return n === 0 ? e.id - t.id : n;
    }
    if (
      ((e.unstable_now = void 0),
      typeof performance == `object` && typeof performance.now == `function`)
    ) {
      var a = performance;
      e.unstable_now = function () {
        return a.now();
      };
    } else {
      var o = Date,
        s = o.now();
      e.unstable_now = function () {
        return o.now() - s;
      };
    }
    var c = [],
      l = [],
      u = 1,
      d = null,
      f = 3,
      p = !1,
      m = !1,
      h = !1,
      g = !1,
      _ = typeof setTimeout == `function` ? setTimeout : null,
      v = typeof clearTimeout == `function` ? clearTimeout : null,
      y = typeof setImmediate < `u` ? setImmediate : null;
    function b(e) {
      for (var i = n(l); i !== null;) {
        if (i.callback === null) r(l);
        else if (i.startTime <= e)
          (r(l), (i.sortIndex = i.expirationTime), t(c, i));
        else break;
        i = n(l);
      }
    }
    function x(e) {
      if (((h = !1), b(e), !m))
        if (n(c) !== null) ((m = !0), S || ((S = !0), ne()));
        else {
          var t = n(l);
          t !== null && ae(x, t.startTime - e);
        }
    }
    var S = !1,
      C = -1,
      w = 5,
      ee = -1;
    function T() {
      return g ? !0 : !(e.unstable_now() - ee < w);
    }
    function te() {
      if (((g = !1), S)) {
        var t = e.unstable_now();
        ee = t;
        var i = !0;
        try {
          a: {
            ((m = !1), h && ((h = !1), v(C), (C = -1)), (p = !0));
            var a = f;
            try {
              b: {
                for (
                  b(t), d = n(c);
                  d !== null && !(d.expirationTime > t && T());
                ) {
                  var o = d.callback;
                  if (typeof o == `function`) {
                    ((d.callback = null), (f = d.priorityLevel));
                    var s = o(d.expirationTime <= t);
                    if (((t = e.unstable_now()), typeof s == `function`)) {
                      ((d.callback = s), b(t), (i = !0));
                      break b;
                    }
                    (d === n(c) && r(c), b(t));
                  } else r(c);
                  d = n(c);
                }
                if (d !== null) i = !0;
                else {
                  var u = n(l);
                  (u !== null && ae(x, u.startTime - t), (i = !1));
                }
              }
              break a;
            } finally {
              ((d = null), (f = a), (p = !1));
            }
            i = void 0;
          }
        } finally {
          i ? ne() : (S = !1);
        }
      }
    }
    var ne;
    if (typeof y == `function`)
      ne = function () {
        y(te);
      };
    else if (typeof MessageChannel < `u`) {
      var re = new MessageChannel(),
        ie = re.port2;
      ((re.port1.onmessage = te),
        (ne = function () {
          ie.postMessage(null);
        }));
    } else
      ne = function () {
        _(te, 0);
      };
    function ae(t, n) {
      C = _(function () {
        t(e.unstable_now());
      }, n);
    }
    ((e.unstable_IdlePriority = 5),
      (e.unstable_ImmediatePriority = 1),
      (e.unstable_LowPriority = 4),
      (e.unstable_NormalPriority = 3),
      (e.unstable_Profiling = null),
      (e.unstable_UserBlockingPriority = 2),
      (e.unstable_cancelCallback = function (e) {
        e.callback = null;
      }),
      (e.unstable_forceFrameRate = function (e) {
        0 > e || 125 < e
          ? console.error(
              `forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported`,
            )
          : (w = 0 < e ? Math.floor(1e3 / e) : 5);
      }),
      (e.unstable_getCurrentPriorityLevel = function () {
        return f;
      }),
      (e.unstable_next = function (e) {
        switch (f) {
          case 1:
          case 2:
          case 3:
            var t = 3;
            break;
          default:
            t = f;
        }
        var n = f;
        f = t;
        try {
          return e();
        } finally {
          f = n;
        }
      }),
      (e.unstable_requestPaint = function () {
        g = !0;
      }),
      (e.unstable_runWithPriority = function (e, t) {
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
        var n = f;
        f = e;
        try {
          return t();
        } finally {
          f = n;
        }
      }),
      (e.unstable_scheduleCallback = function (r, i, a) {
        var o = e.unstable_now();
        switch (
          (typeof a == `object` && a
            ? ((a = a.delay), (a = typeof a == `number` && 0 < a ? o + a : o))
            : (a = o),
          r)
        ) {
          case 1:
            var s = -1;
            break;
          case 2:
            s = 250;
            break;
          case 5:
            s = 1073741823;
            break;
          case 4:
            s = 1e4;
            break;
          default:
            s = 5e3;
        }
        return (
          (s = a + s),
          (r = {
            id: u++,
            callback: i,
            priorityLevel: r,
            startTime: a,
            expirationTime: s,
            sortIndex: -1,
          }),
          a > o
            ? ((r.sortIndex = a),
              t(l, r),
              n(c) === null &&
                r === n(l) &&
                (h ? (v(C), (C = -1)) : (h = !0), ae(x, a - o)))
            : ((r.sortIndex = s),
              t(c, r),
              m || p || ((m = !0), S || ((S = !0), ne()))),
          r
        );
      }),
      (e.unstable_shouldYield = T),
      (e.unstable_wrapCallback = function (e) {
        var t = f;
        return function () {
          var n = f;
          f = t;
          try {
            return e.apply(this, arguments);
          } finally {
            f = n;
          }
        };
      }));
  }),
  n = e((e, n) => {
    n.exports = t();
  }),
  r = e((e) => {
    var t = Symbol.for(`react.transitional.element`),
      n = Symbol.for(`react.portal`),
      r = Symbol.for(`react.fragment`),
      i = Symbol.for(`react.strict_mode`),
      a = Symbol.for(`react.profiler`),
      o = Symbol.for(`react.consumer`),
      s = Symbol.for(`react.context`),
      c = Symbol.for(`react.forward_ref`),
      l = Symbol.for(`react.suspense`),
      u = Symbol.for(`react.memo`),
      d = Symbol.for(`react.lazy`),
      f = Symbol.for(`react.activity`),
      p = Symbol.iterator;
    function m(e) {
      return typeof e != `object` || !e
        ? null
        : ((e = (p && e[p]) || e[`@@iterator`]),
          typeof e == `function` ? e : null);
    }
    var h = {
        isMounted: function () {
          return !1;
        },
        enqueueForceUpdate: function () {},
        enqueueReplaceState: function () {},
        enqueueSetState: function () {},
      },
      g = Object.assign,
      _ = {};
    function v(e, t, n) {
      ((this.props = e),
        (this.context = t),
        (this.refs = _),
        (this.updater = n || h));
    }
    ((v.prototype.isReactComponent = {}),
      (v.prototype.setState = function (e, t) {
        if (typeof e != `object` && typeof e != `function` && e != null)
          throw Error(
            `takes an object of state variables to update or a function which returns an object of state variables.`,
          );
        this.updater.enqueueSetState(this, e, t, `setState`);
      }),
      (v.prototype.forceUpdate = function (e) {
        this.updater.enqueueForceUpdate(this, e, `forceUpdate`);
      }));
    function y() {}
    y.prototype = v.prototype;
    function b(e, t, n) {
      ((this.props = e),
        (this.context = t),
        (this.refs = _),
        (this.updater = n || h));
    }
    var x = (b.prototype = new y());
    ((x.constructor = b), g(x, v.prototype), (x.isPureReactComponent = !0));
    var S = Array.isArray;
    function C() {}
    var w = { H: null, A: null, T: null, S: null },
      ee = Object.prototype.hasOwnProperty;
    function T(e, n, r) {
      var i = r.ref;
      return {
        $$typeof: t,
        type: e,
        key: n,
        ref: i === void 0 ? null : i,
        props: r,
      };
    }
    function te(e, t) {
      return T(e.type, t, e.props);
    }
    function ne(e) {
      return typeof e == `object` && !!e && e.$$typeof === t;
    }
    function re(e) {
      var t = { "=": `=0`, ":": `=2` };
      return (
        `$` +
        e.replace(/[=:]/g, function (e) {
          return t[e];
        })
      );
    }
    var ie = /\/+/g;
    function ae(e, t) {
      return typeof e == `object` && e && e.key != null
        ? re(`` + e.key)
        : t.toString(36);
    }
    function oe(e) {
      switch (e.status) {
        case `fulfilled`:
          return e.value;
        case `rejected`:
          throw e.reason;
        default:
          switch (
            (typeof e.status == `string`
              ? e.then(C, C)
              : ((e.status = `pending`),
                e.then(
                  function (t) {
                    e.status === `pending` &&
                      ((e.status = `fulfilled`), (e.value = t));
                  },
                  function (t) {
                    e.status === `pending` &&
                      ((e.status = `rejected`), (e.reason = t));
                  },
                )),
            e.status)
          ) {
            case `fulfilled`:
              return e.value;
            case `rejected`:
              throw e.reason;
          }
      }
      throw e;
    }
    function se(e, r, i, a, o) {
      var s = typeof e;
      (s === `undefined` || s === `boolean`) && (e = null);
      var c = !1;
      if (e === null) c = !0;
      else
        switch (s) {
          case `bigint`:
          case `string`:
          case `number`:
            c = !0;
            break;
          case `object`:
            switch (e.$$typeof) {
              case t:
              case n:
                c = !0;
                break;
              case d:
                return ((c = e._init), se(c(e._payload), r, i, a, o));
            }
        }
      if (c)
        return (
          (o = o(e)),
          (c = a === `` ? `.` + ae(e, 0) : a),
          S(o)
            ? ((i = ``),
              c != null && (i = c.replace(ie, `$&/`) + `/`),
              se(o, r, i, ``, function (e) {
                return e;
              }))
            : o != null &&
              (ne(o) &&
                (o = te(
                  o,
                  i +
                    (o.key == null || (e && e.key === o.key)
                      ? ``
                      : (`` + o.key).replace(ie, `$&/`) + `/`) +
                    c,
                )),
              r.push(o)),
          1
        );
      c = 0;
      var l = a === `` ? `.` : a + `:`;
      if (S(e))
        for (var u = 0; u < e.length; u++)
          ((a = e[u]), (s = l + ae(a, u)), (c += se(a, r, i, s, o)));
      else if (((u = m(e)), typeof u == `function`))
        for (e = u.call(e), u = 0; !(a = e.next()).done;)
          ((a = a.value), (s = l + ae(a, u++)), (c += se(a, r, i, s, o)));
      else if (s === `object`) {
        if (typeof e.then == `function`) return se(oe(e), r, i, a, o);
        throw (
          (r = String(e)),
          Error(
            `Objects are not valid as a React child (found: ` +
              (r === `[object Object]`
                ? `object with keys {` + Object.keys(e).join(`, `) + `}`
                : r) +
              `). If you meant to render a collection of children, use an array instead.`,
          )
        );
      }
      return c;
    }
    function ce(e, t, n) {
      if (e == null) return e;
      var r = [],
        i = 0;
      return (
        se(e, r, ``, ``, function (e) {
          return t.call(n, e, i++);
        }),
        r
      );
    }
    function le(e) {
      if (e._status === -1) {
        var t = e._result;
        ((t = t()),
          t.then(
            function (t) {
              (e._status === 0 || e._status === -1) &&
                ((e._status = 1), (e._result = t));
            },
            function (t) {
              (e._status === 0 || e._status === -1) &&
                ((e._status = 2), (e._result = t));
            },
          ),
          e._status === -1 && ((e._status = 0), (e._result = t)));
      }
      if (e._status === 1) return e._result.default;
      throw e._result;
    }
    var E =
        typeof reportError == `function`
          ? reportError
          : function (e) {
              if (
                typeof window == `object` &&
                typeof window.ErrorEvent == `function`
              ) {
                var t = new window.ErrorEvent(`error`, {
                  bubbles: !0,
                  cancelable: !0,
                  message:
                    typeof e == `object` && e && typeof e.message == `string`
                      ? String(e.message)
                      : String(e),
                  error: e,
                });
                if (!window.dispatchEvent(t)) return;
              } else if (
                typeof process == `object` &&
                typeof process.emit == `function`
              ) {
                process.emit(`uncaughtException`, e);
                return;
              }
              console.error(e);
            },
      D = {
        map: ce,
        forEach: function (e, t, n) {
          ce(
            e,
            function () {
              t.apply(this, arguments);
            },
            n,
          );
        },
        count: function (e) {
          var t = 0;
          return (
            ce(e, function () {
              t++;
            }),
            t
          );
        },
        toArray: function (e) {
          return (
            ce(e, function (e) {
              return e;
            }) || []
          );
        },
        only: function (e) {
          if (!ne(e))
            throw Error(
              `React.Children.only expected to receive a single React element child.`,
            );
          return e;
        },
      };
    ((e.Activity = f),
      (e.Children = D),
      (e.Component = v),
      (e.Fragment = r),
      (e.Profiler = a),
      (e.PureComponent = b),
      (e.StrictMode = i),
      (e.Suspense = l),
      (e.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = w),
      (e.__COMPILER_RUNTIME = {
        __proto__: null,
        c: function (e) {
          return w.H.useMemoCache(e);
        },
      }),
      (e.cache = function (e) {
        return function () {
          return e.apply(null, arguments);
        };
      }),
      (e.cacheSignal = function () {
        return null;
      }),
      (e.cloneElement = function (e, t, n) {
        if (e == null)
          throw Error(
            `The argument must be a React element, but you passed ` + e + `.`,
          );
        var r = g({}, e.props),
          i = e.key;
        if (t != null)
          for (a in (t.key !== void 0 && (i = `` + t.key), t))
            !ee.call(t, a) ||
              a === `key` ||
              a === `__self` ||
              a === `__source` ||
              (a === `ref` && t.ref === void 0) ||
              (r[a] = t[a]);
        var a = arguments.length - 2;
        if (a === 1) r.children = n;
        else if (1 < a) {
          for (var o = Array(a), s = 0; s < a; s++) o[s] = arguments[s + 2];
          r.children = o;
        }
        return T(e.type, i, r);
      }),
      (e.createContext = function (e) {
        return (
          (e = {
            $$typeof: s,
            _currentValue: e,
            _currentValue2: e,
            _threadCount: 0,
            Provider: null,
            Consumer: null,
          }),
          (e.Provider = e),
          (e.Consumer = { $$typeof: o, _context: e }),
          e
        );
      }),
      (e.createElement = function (e, t, n) {
        var r,
          i = {},
          a = null;
        if (t != null)
          for (r in (t.key !== void 0 && (a = `` + t.key), t))
            ee.call(t, r) &&
              r !== `key` &&
              r !== `__self` &&
              r !== `__source` &&
              (i[r] = t[r]);
        var o = arguments.length - 2;
        if (o === 1) i.children = n;
        else if (1 < o) {
          for (var s = Array(o), c = 0; c < o; c++) s[c] = arguments[c + 2];
          i.children = s;
        }
        if (e && e.defaultProps)
          for (r in ((o = e.defaultProps), o)) i[r] === void 0 && (i[r] = o[r]);
        return T(e, a, i);
      }),
      (e.createRef = function () {
        return { current: null };
      }),
      (e.forwardRef = function (e) {
        return { $$typeof: c, render: e };
      }),
      (e.isValidElement = ne),
      (e.lazy = function (e) {
        return {
          $$typeof: d,
          _payload: { _status: -1, _result: e },
          _init: le,
        };
      }),
      (e.memo = function (e, t) {
        return { $$typeof: u, type: e, compare: t === void 0 ? null : t };
      }),
      (e.startTransition = function (e) {
        var t = w.T,
          n = {};
        w.T = n;
        try {
          var r = e(),
            i = w.S;
          (i !== null && i(n, r),
            typeof r == `object` &&
              r &&
              typeof r.then == `function` &&
              r.then(C, E));
        } catch (e) {
          E(e);
        } finally {
          (t !== null && n.types !== null && (t.types = n.types), (w.T = t));
        }
      }),
      (e.unstable_useCacheRefresh = function () {
        return w.H.useCacheRefresh();
      }),
      (e.use = function (e) {
        return w.H.use(e);
      }),
      (e.useActionState = function (e, t, n) {
        return w.H.useActionState(e, t, n);
      }),
      (e.useCallback = function (e, t) {
        return w.H.useCallback(e, t);
      }),
      (e.useContext = function (e) {
        return w.H.useContext(e);
      }),
      (e.useDebugValue = function () {}),
      (e.useDeferredValue = function (e, t) {
        return w.H.useDeferredValue(e, t);
      }),
      (e.useEffect = function (e, t) {
        return w.H.useEffect(e, t);
      }),
      (e.useEffectEvent = function (e) {
        return w.H.useEffectEvent(e);
      }),
      (e.useId = function () {
        return w.H.useId();
      }),
      (e.useImperativeHandle = function (e, t, n) {
        return w.H.useImperativeHandle(e, t, n);
      }),
      (e.useInsertionEffect = function (e, t) {
        return w.H.useInsertionEffect(e, t);
      }),
      (e.useLayoutEffect = function (e, t) {
        return w.H.useLayoutEffect(e, t);
      }),
      (e.useMemo = function (e, t) {
        return w.H.useMemo(e, t);
      }),
      (e.useOptimistic = function (e, t) {
        return w.H.useOptimistic(e, t);
      }),
      (e.useReducer = function (e, t, n) {
        return w.H.useReducer(e, t, n);
      }),
      (e.useRef = function (e) {
        return w.H.useRef(e);
      }),
      (e.useState = function (e) {
        return w.H.useState(e);
      }),
      (e.useSyncExternalStore = function (e, t, n) {
        return w.H.useSyncExternalStore(e, t, n);
      }),
      (e.useTransition = function () {
        return w.H.useTransition();
      }),
      (e.version = `19.2.6`));
  }),
  i = e((e, t) => {
    t.exports = r();
  }),
  a = e((e) => {
    var t = i();
    function n(e) {
      var t = `https://react.dev/errors/` + e;
      if (1 < arguments.length) {
        t += `?args[]=` + encodeURIComponent(arguments[1]);
        for (var n = 2; n < arguments.length; n++)
          t += `&args[]=` + encodeURIComponent(arguments[n]);
      }
      return (
        `Minified React error #` +
        e +
        `; visit ` +
        t +
        ` for the full message or use the non-minified dev environment for full errors and additional helpful warnings.`
      );
    }
    function r() {}
    var a = {
        d: {
          f: r,
          r: function () {
            throw Error(n(522));
          },
          D: r,
          C: r,
          L: r,
          m: r,
          X: r,
          S: r,
          M: r,
        },
        p: 0,
        findDOMNode: null,
      },
      o = Symbol.for(`react.portal`);
    function s(e, t, n) {
      var r =
        3 < arguments.length && arguments[3] !== void 0 ? arguments[3] : null;
      return {
        $$typeof: o,
        key: r == null ? null : `` + r,
        children: e,
        containerInfo: t,
        implementation: n,
      };
    }
    var c = t.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE;
    function l(e, t) {
      if (e === `font`) return ``;
      if (typeof t == `string`) return t === `use-credentials` ? t : ``;
    }
    ((e.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = a),
      (e.createPortal = function (e, t) {
        var r =
          2 < arguments.length && arguments[2] !== void 0 ? arguments[2] : null;
        if (!t || (t.nodeType !== 1 && t.nodeType !== 9 && t.nodeType !== 11))
          throw Error(n(299));
        return s(e, t, null, r);
      }),
      (e.flushSync = function (e) {
        var t = c.T,
          n = a.p;
        try {
          if (((c.T = null), (a.p = 2), e)) return e();
        } finally {
          ((c.T = t), (a.p = n), a.d.f());
        }
      }),
      (e.preconnect = function (e, t) {
        typeof e == `string` &&
          (t
            ? ((t = t.crossOrigin),
              (t =
                typeof t == `string`
                  ? t === `use-credentials`
                    ? t
                    : ``
                  : void 0))
            : (t = null),
          a.d.C(e, t));
      }),
      (e.prefetchDNS = function (e) {
        typeof e == `string` && a.d.D(e);
      }),
      (e.preinit = function (e, t) {
        if (typeof e == `string` && t && typeof t.as == `string`) {
          var n = t.as,
            r = l(n, t.crossOrigin),
            i = typeof t.integrity == `string` ? t.integrity : void 0,
            o = typeof t.fetchPriority == `string` ? t.fetchPriority : void 0;
          n === `style`
            ? a.d.S(
                e,
                typeof t.precedence == `string` ? t.precedence : void 0,
                { crossOrigin: r, integrity: i, fetchPriority: o },
              )
            : n === `script` &&
              a.d.X(e, {
                crossOrigin: r,
                integrity: i,
                fetchPriority: o,
                nonce: typeof t.nonce == `string` ? t.nonce : void 0,
              });
        }
      }),
      (e.preinitModule = function (e, t) {
        if (typeof e == `string`)
          if (typeof t == `object` && t) {
            if (t.as == null || t.as === `script`) {
              var n = l(t.as, t.crossOrigin);
              a.d.M(e, {
                crossOrigin: n,
                integrity:
                  typeof t.integrity == `string` ? t.integrity : void 0,
                nonce: typeof t.nonce == `string` ? t.nonce : void 0,
              });
            }
          } else t ?? a.d.M(e);
      }),
      (e.preload = function (e, t) {
        if (
          typeof e == `string` &&
          typeof t == `object` &&
          t &&
          typeof t.as == `string`
        ) {
          var n = t.as,
            r = l(n, t.crossOrigin);
          a.d.L(e, n, {
            crossOrigin: r,
            integrity: typeof t.integrity == `string` ? t.integrity : void 0,
            nonce: typeof t.nonce == `string` ? t.nonce : void 0,
            type: typeof t.type == `string` ? t.type : void 0,
            fetchPriority:
              typeof t.fetchPriority == `string` ? t.fetchPriority : void 0,
            referrerPolicy:
              typeof t.referrerPolicy == `string` ? t.referrerPolicy : void 0,
            imageSrcSet:
              typeof t.imageSrcSet == `string` ? t.imageSrcSet : void 0,
            imageSizes: typeof t.imageSizes == `string` ? t.imageSizes : void 0,
            media: typeof t.media == `string` ? t.media : void 0,
          });
        }
      }),
      (e.preloadModule = function (e, t) {
        if (typeof e == `string`)
          if (t) {
            var n = l(t.as, t.crossOrigin);
            a.d.m(e, {
              as: typeof t.as == `string` && t.as !== `script` ? t.as : void 0,
              crossOrigin: n,
              integrity: typeof t.integrity == `string` ? t.integrity : void 0,
            });
          } else a.d.m(e);
      }),
      (e.requestFormReset = function (e) {
        a.d.r(e);
      }),
      (e.unstable_batchedUpdates = function (e, t) {
        return e(t);
      }),
      (e.useFormState = function (e, t, n) {
        return c.H.useFormState(e, t, n);
      }),
      (e.useFormStatus = function () {
        return c.H.useHostTransitionStatus();
      }),
      (e.version = `19.2.6`));
  }),
  o = e((e, t) => {
    function n() {
      if (!(
        typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ > `u` ||
        typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE != `function`
      ))
        try {
          __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(n);
        } catch (e) {
          console.error(e);
        }
    }
    (n(), (t.exports = a()));
  }),
  s = e((e) => {
    var t = n(),
      r = i(),
      a = o();
    function s(e) {
      var t = `https://react.dev/errors/` + e;
      if (1 < arguments.length) {
        t += `?args[]=` + encodeURIComponent(arguments[1]);
        for (var n = 2; n < arguments.length; n++)
          t += `&args[]=` + encodeURIComponent(arguments[n]);
      }
      return (
        `Minified React error #` +
        e +
        `; visit ` +
        t +
        ` for the full message or use the non-minified dev environment for full errors and additional helpful warnings.`
      );
    }
    function c(e) {
      return !(
        !e ||
        (e.nodeType !== 1 && e.nodeType !== 9 && e.nodeType !== 11)
      );
    }
    function l(e) {
      var t = e,
        n = e;
      if (e.alternate) for (; t.return;) t = t.return;
      else {
        e = t;
        do ((t = e), t.flags & 4098 && (n = t.return), (e = t.return));
        while (e);
      }
      return t.tag === 3 ? n : null;
    }
    function u(e) {
      if (e.tag === 13) {
        var t = e.memoizedState;
        if (
          (t === null &&
            ((e = e.alternate), e !== null && (t = e.memoizedState)),
          t !== null)
        )
          return t.dehydrated;
      }
      return null;
    }
    function d(e) {
      if (e.tag === 31) {
        var t = e.memoizedState;
        if (
          (t === null &&
            ((e = e.alternate), e !== null && (t = e.memoizedState)),
          t !== null)
        )
          return t.dehydrated;
      }
      return null;
    }
    function f(e) {
      if (l(e) !== e) throw Error(s(188));
    }
    function p(e) {
      var t = e.alternate;
      if (!t) {
        if (((t = l(e)), t === null)) throw Error(s(188));
        return t === e ? e : null;
      }
      for (var n = e, r = t; ;) {
        var i = n.return;
        if (i === null) break;
        var a = i.alternate;
        if (a === null) {
          if (((r = i.return), r !== null)) {
            n = r;
            continue;
          }
          break;
        }
        if (i.child === a.child) {
          for (a = i.child; a;) {
            if (a === n) return (f(i), e);
            if (a === r) return (f(i), t);
            a = a.sibling;
          }
          throw Error(s(188));
        }
        if (n.return !== r.return) ((n = i), (r = a));
        else {
          for (var o = !1, c = i.child; c;) {
            if (c === n) {
              ((o = !0), (n = i), (r = a));
              break;
            }
            if (c === r) {
              ((o = !0), (r = i), (n = a));
              break;
            }
            c = c.sibling;
          }
          if (!o) {
            for (c = a.child; c;) {
              if (c === n) {
                ((o = !0), (n = a), (r = i));
                break;
              }
              if (c === r) {
                ((o = !0), (r = a), (n = i));
                break;
              }
              c = c.sibling;
            }
            if (!o) throw Error(s(189));
          }
        }
        if (n.alternate !== r) throw Error(s(190));
      }
      if (n.tag !== 3) throw Error(s(188));
      return n.stateNode.current === n ? e : t;
    }
    function m(e) {
      var t = e.tag;
      if (t === 5 || t === 26 || t === 27 || t === 6) return e;
      for (e = e.child; e !== null;) {
        if (((t = m(e)), t !== null)) return t;
        e = e.sibling;
      }
      return null;
    }
    var h = Object.assign,
      g = Symbol.for(`react.element`),
      _ = Symbol.for(`react.transitional.element`),
      v = Symbol.for(`react.portal`),
      y = Symbol.for(`react.fragment`),
      b = Symbol.for(`react.strict_mode`),
      x = Symbol.for(`react.profiler`),
      S = Symbol.for(`react.consumer`),
      C = Symbol.for(`react.context`),
      w = Symbol.for(`react.forward_ref`),
      ee = Symbol.for(`react.suspense`),
      T = Symbol.for(`react.suspense_list`),
      te = Symbol.for(`react.memo`),
      ne = Symbol.for(`react.lazy`),
      re = Symbol.for(`react.activity`),
      ie = Symbol.for(`react.memo_cache_sentinel`),
      ae = Symbol.iterator;
    function oe(e) {
      return typeof e != `object` || !e
        ? null
        : ((e = (ae && e[ae]) || e[`@@iterator`]),
          typeof e == `function` ? e : null);
    }
    var se = Symbol.for(`react.client.reference`);
    function ce(e) {
      if (e == null) return null;
      if (typeof e == `function`)
        return e.$$typeof === se ? null : e.displayName || e.name || null;
      if (typeof e == `string`) return e;
      switch (e) {
        case y:
          return `Fragment`;
        case x:
          return `Profiler`;
        case b:
          return `StrictMode`;
        case ee:
          return `Suspense`;
        case T:
          return `SuspenseList`;
        case re:
          return `Activity`;
      }
      if (typeof e == `object`)
        switch (e.$$typeof) {
          case v:
            return `Portal`;
          case C:
            return e.displayName || `Context`;
          case S:
            return (e._context.displayName || `Context`) + `.Consumer`;
          case w:
            var t = e.render;
            return (
              (e = e.displayName),
              (e ||=
                ((e = t.displayName || t.name || ``),
                e === `` ? `ForwardRef` : `ForwardRef(` + e + `)`)),
              e
            );
          case te:
            return (
              (t = e.displayName || null),
              t === null ? ce(e.type) || `Memo` : t
            );
          case ne:
            ((t = e._payload), (e = e._init));
            try {
              return ce(e(t));
            } catch {}
        }
      return null;
    }
    var le = Array.isArray,
      E = r.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE,
      D = a.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE,
      ue = { pending: !1, data: null, method: null, action: null },
      de = [],
      fe = -1;
    function pe(e) {
      return { current: e };
    }
    function me(e) {
      0 > fe || ((e.current = de[fe]), (de[fe] = null), fe--);
    }
    function O(e, t) {
      (fe++, (de[fe] = e.current), (e.current = t));
    }
    var he = pe(null),
      ge = pe(null),
      _e = pe(null),
      ve = pe(null);
    function ye(e, t) {
      switch ((O(_e, t), O(ge, e), O(he, null), t.nodeType)) {
        case 9:
        case 11:
          e = (e = t.documentElement) && (e = e.namespaceURI) ? Vd(e) : 0;
          break;
        default:
          if (((e = t.tagName), (t = t.namespaceURI)))
            ((t = Vd(t)), (e = Hd(t, e)));
          else
            switch (e) {
              case `svg`:
                e = 1;
                break;
              case `math`:
                e = 2;
                break;
              default:
                e = 0;
            }
      }
      (me(he), O(he, e));
    }
    function be() {
      (me(he), me(ge), me(_e));
    }
    function xe(e) {
      e.memoizedState !== null && O(ve, e);
      var t = he.current,
        n = Hd(t, e.type);
      t !== n && (O(ge, e), O(he, n));
    }
    function Se(e) {
      (ge.current === e && (me(he), me(ge)),
        ve.current === e && (me(ve), (Qf._currentValue = ue)));
    }
    var Ce, we;
    function Te(e) {
      if (Ce === void 0)
        try {
          throw Error();
        } catch (e) {
          var t = e.stack.trim().match(/\n( *(at )?)/);
          ((Ce = (t && t[1]) || ``),
            (we =
              -1 <
              e.stack.indexOf(`
    at`)
                ? ` (<anonymous>)`
                : -1 < e.stack.indexOf(`@`)
                  ? `@unknown:0:0`
                  : ``));
        }
      return (
        `
` +
        Ce +
        e +
        we
      );
    }
    var Ee = !1;
    function De(e, t) {
      if (!e || Ee) return ``;
      Ee = !0;
      var n = Error.prepareStackTrace;
      Error.prepareStackTrace = void 0;
      try {
        var r = {
          DetermineComponentFrameRoot: function () {
            try {
              if (t) {
                var n = function () {
                  throw Error();
                };
                if (
                  (Object.defineProperty(n.prototype, `props`, {
                    set: function () {
                      throw Error();
                    },
                  }),
                  typeof Reflect == `object` && Reflect.construct)
                ) {
                  try {
                    Reflect.construct(n, []);
                  } catch (e) {
                    var r = e;
                  }
                  Reflect.construct(e, [], n);
                } else {
                  try {
                    n.call();
                  } catch (e) {
                    r = e;
                  }
                  e.call(n.prototype);
                }
              } else {
                try {
                  throw Error();
                } catch (e) {
                  r = e;
                }
                (n = e()) &&
                  typeof n.catch == `function` &&
                  n.catch(function () {});
              }
            } catch (e) {
              if (e && r && typeof e.stack == `string`)
                return [e.stack, r.stack];
            }
            return [null, null];
          },
        };
        r.DetermineComponentFrameRoot.displayName = `DetermineComponentFrameRoot`;
        var i = Object.getOwnPropertyDescriptor(
          r.DetermineComponentFrameRoot,
          `name`,
        );
        i &&
          i.configurable &&
          Object.defineProperty(r.DetermineComponentFrameRoot, `name`, {
            value: `DetermineComponentFrameRoot`,
          });
        var a = r.DetermineComponentFrameRoot(),
          o = a[0],
          s = a[1];
        if (o && s) {
          var c = o.split(`
`),
            l = s.split(`
`);
          for (
            i = r = 0;
            r < c.length && !c[r].includes(`DetermineComponentFrameRoot`);
          )
            r++;
          for (; i < l.length && !l[i].includes(`DetermineComponentFrameRoot`);)
            i++;
          if (r === c.length || i === l.length)
            for (
              r = c.length - 1, i = l.length - 1;
              1 <= r && 0 <= i && c[r] !== l[i];
            )
              i--;
          for (; 1 <= r && 0 <= i; r--, i--)
            if (c[r] !== l[i]) {
              if (r !== 1 || i !== 1)
                do
                  if ((r--, i--, 0 > i || c[r] !== l[i])) {
                    var u =
                      `
` + c[r].replace(` at new `, ` at `);
                    return (
                      e.displayName &&
                        u.includes(`<anonymous>`) &&
                        (u = u.replace(`<anonymous>`, e.displayName)),
                      u
                    );
                  }
                while (1 <= r && 0 <= i);
              break;
            }
        }
      } finally {
        ((Ee = !1), (Error.prepareStackTrace = n));
      }
      return (n = e ? e.displayName || e.name : ``) ? Te(n) : ``;
    }
    function Oe(e, t) {
      switch (e.tag) {
        case 26:
        case 27:
        case 5:
          return Te(e.type);
        case 16:
          return Te(`Lazy`);
        case 13:
          return e.child !== t && t !== null
            ? Te(`Suspense Fallback`)
            : Te(`Suspense`);
        case 19:
          return Te(`SuspenseList`);
        case 0:
        case 15:
          return De(e.type, !1);
        case 11:
          return De(e.type.render, !1);
        case 1:
          return De(e.type, !0);
        case 31:
          return Te(`Activity`);
        default:
          return ``;
      }
    }
    function ke(e) {
      try {
        var t = ``,
          n = null;
        do ((t += Oe(e, n)), (n = e), (e = e.return));
        while (e);
        return t;
      } catch (e) {
        return (
          `
Error generating stack: ` +
          e.message +
          `
` +
          e.stack
        );
      }
    }
    var Ae = Object.prototype.hasOwnProperty,
      je = t.unstable_scheduleCallback,
      Me = t.unstable_cancelCallback,
      Ne = t.unstable_shouldYield,
      Pe = t.unstable_requestPaint,
      Fe = t.unstable_now,
      Ie = t.unstable_getCurrentPriorityLevel,
      Le = t.unstable_ImmediatePriority,
      Re = t.unstable_UserBlockingPriority,
      ze = t.unstable_NormalPriority,
      Be = t.unstable_LowPriority,
      Ve = t.unstable_IdlePriority,
      He = t.log,
      Ue = t.unstable_setDisableYieldValue,
      We = null,
      Ge = null;
    function Ke(e) {
      if (
        (typeof He == `function` && Ue(e),
        Ge && typeof Ge.setStrictMode == `function`)
      )
        try {
          Ge.setStrictMode(We, e);
        } catch {}
    }
    var qe = Math.clz32 ? Math.clz32 : k,
      Je = Math.log,
      Ye = Math.LN2;
    function k(e) {
      return ((e >>>= 0), e === 0 ? 32 : (31 - ((Je(e) / Ye) | 0)) | 0);
    }
    var Xe = 256,
      A = 262144,
      Ze = 4194304;
    function j(e) {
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
    function Qe(e, t, n) {
      var r = e.pendingLanes;
      if (r === 0) return 0;
      var i = 0,
        a = e.suspendedLanes,
        o = e.pingedLanes;
      e = e.warmLanes;
      var s = r & 134217727;
      return (
        s === 0
          ? ((s = r & ~a),
            s === 0
              ? o === 0
                ? n || ((n = r & ~e), n !== 0 && (i = j(n)))
                : (i = j(o))
              : (i = j(s)))
          : ((r = s & ~a),
            r === 0
              ? ((o &= s),
                o === 0
                  ? n || ((n = s & ~e), n !== 0 && (i = j(n)))
                  : (i = j(o)))
              : (i = j(r))),
        i === 0
          ? 0
          : t !== 0 &&
              t !== i &&
              (t & a) === 0 &&
              ((a = i & -i), (n = t & -t), a >= n || (a === 32 && n & 4194048))
            ? t
            : i
      );
    }
    function $e(e, t) {
      return (e.pendingLanes & ~(e.suspendedLanes & ~e.pingedLanes) & t) === 0;
    }
    function et(e, t) {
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
          return t + 5e3;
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
    function tt() {
      var e = Ze;
      return ((Ze <<= 1), !(Ze & 62914560) && (Ze = 4194304), e);
    }
    function nt(e) {
      for (var t = [], n = 0; 31 > n; n++) t.push(e);
      return t;
    }
    function M(e, t) {
      ((e.pendingLanes |= t),
        t !== 268435456 &&
          ((e.suspendedLanes = 0), (e.pingedLanes = 0), (e.warmLanes = 0)));
    }
    function rt(e, t, n, r, i, a) {
      var o = e.pendingLanes;
      ((e.pendingLanes = n),
        (e.suspendedLanes = 0),
        (e.pingedLanes = 0),
        (e.warmLanes = 0),
        (e.expiredLanes &= n),
        (e.entangledLanes &= n),
        (e.errorRecoveryDisabledLanes &= n),
        (e.shellSuspendCounter = 0));
      var s = e.entanglements,
        c = e.expirationTimes,
        l = e.hiddenUpdates;
      for (n = o & ~n; 0 < n;) {
        var u = 31 - qe(n),
          d = 1 << u;
        ((s[u] = 0), (c[u] = -1));
        var f = l[u];
        if (f !== null)
          for (l[u] = null, u = 0; u < f.length; u++) {
            var p = f[u];
            p !== null && (p.lane &= -536870913);
          }
        n &= ~d;
      }
      (r !== 0 && N(e, r, 0),
        a !== 0 &&
          i === 0 &&
          e.tag !== 0 &&
          (e.suspendedLanes |= a & ~(o & ~t)));
    }
    function N(e, t, n) {
      ((e.pendingLanes |= t), (e.suspendedLanes &= ~t));
      var r = 31 - qe(t);
      ((e.entangledLanes |= t),
        (e.entanglements[r] = e.entanglements[r] | 1073741824 | (n & 261930)));
    }
    function it(e, t) {
      var n = (e.entangledLanes |= t);
      for (e = e.entanglements; n;) {
        var r = 31 - qe(n),
          i = 1 << r;
        ((i & t) | (e[r] & t) && (e[r] |= t), (n &= ~i));
      }
    }
    function at(e, t) {
      var n = t & -t;
      return (
        (n = n & 42 ? 1 : ot(n)),
        (n & (e.suspendedLanes | t)) === 0 ? n : 0
      );
    }
    function ot(e) {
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
    function st(e) {
      return (
        (e &= -e),
        2 < e ? (8 < e ? (e & 134217727 ? 32 : 268435456) : 8) : 2
      );
    }
    function ct() {
      var e = D.p;
      return e === 0 ? ((e = window.event), e === void 0 ? 32 : mp(e.type)) : e;
    }
    function lt(e, t) {
      var n = D.p;
      try {
        return ((D.p = e), t());
      } finally {
        D.p = n;
      }
    }
    var P = Math.random().toString(36).slice(2),
      F = `__reactFiber$` + P,
      ut = `__reactProps$` + P,
      I = `__reactContainer$` + P,
      L = `__reactEvents$` + P,
      dt = `__reactListeners$` + P,
      ft = `__reactHandles$` + P,
      pt = `__reactResources$` + P,
      mt = `__reactMarker$` + P;
    function ht(e) {
      (delete e[F], delete e[ut], delete e[L], delete e[dt], delete e[ft]);
    }
    function gt(e) {
      var t = e[F];
      if (t) return t;
      for (var n = e.parentNode; n;) {
        if ((t = n[I] || n[F])) {
          if (
            ((n = t.alternate),
            t.child !== null || (n !== null && n.child !== null))
          )
            for (e = df(e); e !== null;) {
              if ((n = e[F])) return n;
              e = df(e);
            }
          return t;
        }
        ((e = n), (n = e.parentNode));
      }
      return null;
    }
    function _t(e) {
      if ((e = e[F] || e[I])) {
        var t = e.tag;
        if (
          t === 5 ||
          t === 6 ||
          t === 13 ||
          t === 31 ||
          t === 26 ||
          t === 27 ||
          t === 3
        )
          return e;
      }
      return null;
    }
    function vt(e) {
      var t = e.tag;
      if (t === 5 || t === 26 || t === 27 || t === 6) return e.stateNode;
      throw Error(s(33));
    }
    function yt(e) {
      var t = e[pt];
      return (
        (t ||= e[pt] =
          { hoistableStyles: new Map(), hoistableScripts: new Map() }),
        t
      );
    }
    function bt(e) {
      e[mt] = !0;
    }
    var xt = new Set(),
      St = {};
    function Ct(e, t) {
      (wt(e, t), wt(e + `Capture`, t));
    }
    function wt(e, t) {
      for (St[e] = t, e = 0; e < t.length; e++) xt.add(t[e]);
    }
    var Tt = RegExp(
        `^[:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD][:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD\\-.0-9\\u00B7\\u0300-\\u036F\\u203F-\\u2040]*$`,
      ),
      Et = {},
      Dt = {};
    function Ot(e) {
      return Ae.call(Dt, e)
        ? !0
        : Ae.call(Et, e)
          ? !1
          : Tt.test(e)
            ? (Dt[e] = !0)
            : ((Et[e] = !0), !1);
    }
    function kt(e, t, n) {
      if (Ot(t))
        if (n === null) e.removeAttribute(t);
        else {
          switch (typeof n) {
            case `undefined`:
            case `function`:
            case `symbol`:
              e.removeAttribute(t);
              return;
            case `boolean`:
              var r = t.toLowerCase().slice(0, 5);
              if (r !== `data-` && r !== `aria-`) {
                e.removeAttribute(t);
                return;
              }
          }
          e.setAttribute(t, `` + n);
        }
    }
    function At(e, t, n) {
      if (n === null) e.removeAttribute(t);
      else {
        switch (typeof n) {
          case `undefined`:
          case `function`:
          case `symbol`:
          case `boolean`:
            e.removeAttribute(t);
            return;
        }
        e.setAttribute(t, `` + n);
      }
    }
    function jt(e, t, n, r) {
      if (r === null) e.removeAttribute(n);
      else {
        switch (typeof r) {
          case `undefined`:
          case `function`:
          case `symbol`:
          case `boolean`:
            e.removeAttribute(n);
            return;
        }
        e.setAttributeNS(t, n, `` + r);
      }
    }
    function Mt(e) {
      switch (typeof e) {
        case `bigint`:
        case `boolean`:
        case `number`:
        case `string`:
        case `undefined`:
          return e;
        case `object`:
          return e;
        default:
          return ``;
      }
    }
    function Nt(e) {
      var t = e.type;
      return (
        (e = e.nodeName) &&
        e.toLowerCase() === `input` &&
        (t === `checkbox` || t === `radio`)
      );
    }
    function Pt(e, t, n) {
      var r = Object.getOwnPropertyDescriptor(e.constructor.prototype, t);
      if (
        !e.hasOwnProperty(t) &&
        r !== void 0 &&
        typeof r.get == `function` &&
        typeof r.set == `function`
      ) {
        var i = r.get,
          a = r.set;
        return (
          Object.defineProperty(e, t, {
            configurable: !0,
            get: function () {
              return i.call(this);
            },
            set: function (e) {
              ((n = `` + e), a.call(this, e));
            },
          }),
          Object.defineProperty(e, t, { enumerable: r.enumerable }),
          {
            getValue: function () {
              return n;
            },
            setValue: function (e) {
              n = `` + e;
            },
            stopTracking: function () {
              ((e._valueTracker = null), delete e[t]);
            },
          }
        );
      }
    }
    function Ft(e) {
      if (!e._valueTracker) {
        var t = Nt(e) ? `checked` : `value`;
        e._valueTracker = Pt(e, t, `` + e[t]);
      }
    }
    function It(e) {
      if (!e) return !1;
      var t = e._valueTracker;
      if (!t) return !0;
      var n = t.getValue(),
        r = ``;
      return (
        e && (r = Nt(e) ? (e.checked ? `true` : `false`) : e.value),
        (e = r),
        e === n ? !1 : (t.setValue(e), !0)
      );
    }
    function Lt(e) {
      if (((e ||= typeof document < `u` ? document : void 0), e === void 0))
        return null;
      try {
        return e.activeElement || e.body;
      } catch {
        return e.body;
      }
    }
    var Rt = /[\n"\\]/g;
    function zt(e) {
      return e.replace(Rt, function (e) {
        return `\\` + e.charCodeAt(0).toString(16) + ` `;
      });
    }
    function Bt(e, t, n, r, i, a, o, s) {
      ((e.name = ``),
        o != null &&
        typeof o != `function` &&
        typeof o != `symbol` &&
        typeof o != `boolean`
          ? (e.type = o)
          : e.removeAttribute(`type`),
        t == null
          ? (o !== `submit` && o !== `reset`) || e.removeAttribute(`value`)
          : o === `number`
            ? ((t === 0 && e.value === ``) || e.value != t) &&
              (e.value = `` + Mt(t))
            : e.value !== `` + Mt(t) && (e.value = `` + Mt(t)),
        t == null
          ? n == null
            ? r != null && e.removeAttribute(`value`)
            : Ht(e, o, Mt(n))
          : Ht(e, o, Mt(t)),
        i == null && a != null && (e.defaultChecked = !!a),
        i != null &&
          (e.checked = i && typeof i != `function` && typeof i != `symbol`),
        s != null &&
        typeof s != `function` &&
        typeof s != `symbol` &&
        typeof s != `boolean`
          ? (e.name = `` + Mt(s))
          : e.removeAttribute(`name`));
    }
    function Vt(e, t, n, r, i, a, o, s) {
      if (
        (a != null &&
          typeof a != `function` &&
          typeof a != `symbol` &&
          typeof a != `boolean` &&
          (e.type = a),
        t != null || n != null)
      ) {
        if (!((a !== `submit` && a !== `reset`) || t != null)) {
          Ft(e);
          return;
        }
        ((n = n == null ? `` : `` + Mt(n)),
          (t = t == null ? n : `` + Mt(t)),
          s || t === e.value || (e.value = t),
          (e.defaultValue = t));
      }
      ((r ??= i),
        (r = typeof r != `function` && typeof r != `symbol` && !!r),
        (e.checked = s ? e.checked : !!r),
        (e.defaultChecked = !!r),
        o != null &&
          typeof o != `function` &&
          typeof o != `symbol` &&
          typeof o != `boolean` &&
          (e.name = o),
        Ft(e));
    }
    function Ht(e, t, n) {
      (t === `number` && Lt(e.ownerDocument) === e) ||
        e.defaultValue === `` + n ||
        (e.defaultValue = `` + n);
    }
    function Ut(e, t, n, r) {
      if (((e = e.options), t)) {
        t = {};
        for (var i = 0; i < n.length; i++) t[`$` + n[i]] = !0;
        for (n = 0; n < e.length; n++)
          ((i = t.hasOwnProperty(`$` + e[n].value)),
            e[n].selected !== i && (e[n].selected = i),
            i && r && (e[n].defaultSelected = !0));
      } else {
        for (n = `` + Mt(n), t = null, i = 0; i < e.length; i++) {
          if (e[i].value === n) {
            ((e[i].selected = !0), r && (e[i].defaultSelected = !0));
            return;
          }
          t !== null || e[i].disabled || (t = e[i]);
        }
        t !== null && (t.selected = !0);
      }
    }
    function Wt(e, t, n) {
      if (
        t != null &&
        ((t = `` + Mt(t)), t !== e.value && (e.value = t), n == null)
      ) {
        e.defaultValue !== t && (e.defaultValue = t);
        return;
      }
      e.defaultValue = n == null ? `` : `` + Mt(n);
    }
    function Gt(e, t, n, r) {
      if (t == null) {
        if (r != null) {
          if (n != null) throw Error(s(92));
          if (le(r)) {
            if (1 < r.length) throw Error(s(93));
            r = r[0];
          }
          n = r;
        }
        ((n ??= ``), (t = n));
      }
      ((n = Mt(t)),
        (e.defaultValue = n),
        (r = e.textContent),
        r === n && r !== `` && r !== null && (e.value = r),
        Ft(e));
    }
    function Kt(e, t) {
      if (t) {
        var n = e.firstChild;
        if (n && n === e.lastChild && n.nodeType === 3) {
          n.nodeValue = t;
          return;
        }
      }
      e.textContent = t;
    }
    var qt = new Set(
      `animationIterationCount aspectRatio borderImageOutset borderImageSlice borderImageWidth boxFlex boxFlexGroup boxOrdinalGroup columnCount columns flex flexGrow flexPositive flexShrink flexNegative flexOrder gridArea gridRow gridRowEnd gridRowSpan gridRowStart gridColumn gridColumnEnd gridColumnSpan gridColumnStart fontWeight lineClamp lineHeight opacity order orphans scale tabSize widows zIndex zoom fillOpacity floodOpacity stopOpacity strokeDasharray strokeDashoffset strokeMiterlimit strokeOpacity strokeWidth MozAnimationIterationCount MozBoxFlex MozBoxFlexGroup MozLineClamp msAnimationIterationCount msFlex msZoom msFlexGrow msFlexNegative msFlexOrder msFlexPositive msFlexShrink msGridColumn msGridColumnSpan msGridRow msGridRowSpan WebkitAnimationIterationCount WebkitBoxFlex WebKitBoxFlexGroup WebkitBoxOrdinalGroup WebkitColumnCount WebkitColumns WebkitFlex WebkitFlexGrow WebkitFlexPositive WebkitFlexShrink WebkitLineClamp`.split(
        ` `,
      ),
    );
    function Jt(e, t, n) {
      var r = t.indexOf(`--`) === 0;
      n == null || typeof n == `boolean` || n === ``
        ? r
          ? e.setProperty(t, ``)
          : t === `float`
            ? (e.cssFloat = ``)
            : (e[t] = ``)
        : r
          ? e.setProperty(t, n)
          : typeof n != `number` || n === 0 || qt.has(t)
            ? t === `float`
              ? (e.cssFloat = n)
              : (e[t] = (`` + n).trim())
            : (e[t] = n + `px`);
    }
    function Yt(e, t, n) {
      if (t != null && typeof t != `object`) throw Error(s(62));
      if (((e = e.style), n != null)) {
        for (var r in n)
          !n.hasOwnProperty(r) ||
            (t != null && t.hasOwnProperty(r)) ||
            (r.indexOf(`--`) === 0
              ? e.setProperty(r, ``)
              : r === `float`
                ? (e.cssFloat = ``)
                : (e[r] = ``));
        for (var i in t)
          ((r = t[i]), t.hasOwnProperty(i) && n[i] !== r && Jt(e, i, r));
      } else for (var a in t) t.hasOwnProperty(a) && Jt(e, a, t[a]);
    }
    function Xt(e) {
      if (e.indexOf(`-`) === -1) return !1;
      switch (e) {
        case `annotation-xml`:
        case `color-profile`:
        case `font-face`:
        case `font-face-src`:
        case `font-face-uri`:
        case `font-face-format`:
        case `font-face-name`:
        case `missing-glyph`:
          return !1;
        default:
          return !0;
      }
    }
    var Zt = new Map([
        [`acceptCharset`, `accept-charset`],
        [`htmlFor`, `for`],
        [`httpEquiv`, `http-equiv`],
        [`crossOrigin`, `crossorigin`],
        [`accentHeight`, `accent-height`],
        [`alignmentBaseline`, `alignment-baseline`],
        [`arabicForm`, `arabic-form`],
        [`baselineShift`, `baseline-shift`],
        [`capHeight`, `cap-height`],
        [`clipPath`, `clip-path`],
        [`clipRule`, `clip-rule`],
        [`colorInterpolation`, `color-interpolation`],
        [`colorInterpolationFilters`, `color-interpolation-filters`],
        [`colorProfile`, `color-profile`],
        [`colorRendering`, `color-rendering`],
        [`dominantBaseline`, `dominant-baseline`],
        [`enableBackground`, `enable-background`],
        [`fillOpacity`, `fill-opacity`],
        [`fillRule`, `fill-rule`],
        [`floodColor`, `flood-color`],
        [`floodOpacity`, `flood-opacity`],
        [`fontFamily`, `font-family`],
        [`fontSize`, `font-size`],
        [`fontSizeAdjust`, `font-size-adjust`],
        [`fontStretch`, `font-stretch`],
        [`fontStyle`, `font-style`],
        [`fontVariant`, `font-variant`],
        [`fontWeight`, `font-weight`],
        [`glyphName`, `glyph-name`],
        [`glyphOrientationHorizontal`, `glyph-orientation-horizontal`],
        [`glyphOrientationVertical`, `glyph-orientation-vertical`],
        [`horizAdvX`, `horiz-adv-x`],
        [`horizOriginX`, `horiz-origin-x`],
        [`imageRendering`, `image-rendering`],
        [`letterSpacing`, `letter-spacing`],
        [`lightingColor`, `lighting-color`],
        [`markerEnd`, `marker-end`],
        [`markerMid`, `marker-mid`],
        [`markerStart`, `marker-start`],
        [`overlinePosition`, `overline-position`],
        [`overlineThickness`, `overline-thickness`],
        [`paintOrder`, `paint-order`],
        [`panose-1`, `panose-1`],
        [`pointerEvents`, `pointer-events`],
        [`renderingIntent`, `rendering-intent`],
        [`shapeRendering`, `shape-rendering`],
        [`stopColor`, `stop-color`],
        [`stopOpacity`, `stop-opacity`],
        [`strikethroughPosition`, `strikethrough-position`],
        [`strikethroughThickness`, `strikethrough-thickness`],
        [`strokeDasharray`, `stroke-dasharray`],
        [`strokeDashoffset`, `stroke-dashoffset`],
        [`strokeLinecap`, `stroke-linecap`],
        [`strokeLinejoin`, `stroke-linejoin`],
        [`strokeMiterlimit`, `stroke-miterlimit`],
        [`strokeOpacity`, `stroke-opacity`],
        [`strokeWidth`, `stroke-width`],
        [`textAnchor`, `text-anchor`],
        [`textDecoration`, `text-decoration`],
        [`textRendering`, `text-rendering`],
        [`transformOrigin`, `transform-origin`],
        [`underlinePosition`, `underline-position`],
        [`underlineThickness`, `underline-thickness`],
        [`unicodeBidi`, `unicode-bidi`],
        [`unicodeRange`, `unicode-range`],
        [`unitsPerEm`, `units-per-em`],
        [`vAlphabetic`, `v-alphabetic`],
        [`vHanging`, `v-hanging`],
        [`vIdeographic`, `v-ideographic`],
        [`vMathematical`, `v-mathematical`],
        [`vectorEffect`, `vector-effect`],
        [`vertAdvY`, `vert-adv-y`],
        [`vertOriginX`, `vert-origin-x`],
        [`vertOriginY`, `vert-origin-y`],
        [`wordSpacing`, `word-spacing`],
        [`writingMode`, `writing-mode`],
        [`xmlnsXlink`, `xmlns:xlink`],
        [`xHeight`, `x-height`],
      ]),
      Qt =
        /^[\u0000-\u001F ]*j[\r\n\t]*a[\r\n\t]*v[\r\n\t]*a[\r\n\t]*s[\r\n\t]*c[\r\n\t]*r[\r\n\t]*i[\r\n\t]*p[\r\n\t]*t[\r\n\t]*:/i;
    function $t(e) {
      return Qt.test(`` + e)
        ? `javascript:throw new Error('React has blocked a javascript: URL as a security precaution.')`
        : e;
    }
    function en() {}
    var tn = null;
    function nn(e) {
      return (
        (e = e.target || e.srcElement || window),
        e.correspondingUseElement && (e = e.correspondingUseElement),
        e.nodeType === 3 ? e.parentNode : e
      );
    }
    var rn = null,
      an = null;
    function on(e) {
      var t = _t(e);
      if (t && (e = t.stateNode)) {
        var n = e[ut] || null;
        a: switch (((e = t.stateNode), t.type)) {
          case `input`:
            if (
              (Bt(
                e,
                n.value,
                n.defaultValue,
                n.defaultValue,
                n.checked,
                n.defaultChecked,
                n.type,
                n.name,
              ),
              (t = n.name),
              n.type === `radio` && t != null)
            ) {
              for (n = e; n.parentNode;) n = n.parentNode;
              for (
                n = n.querySelectorAll(
                  `input[name="` + zt(`` + t) + `"][type="radio"]`,
                ),
                  t = 0;
                t < n.length;
                t++
              ) {
                var r = n[t];
                if (r !== e && r.form === e.form) {
                  var i = r[ut] || null;
                  if (!i) throw Error(s(90));
                  Bt(
                    r,
                    i.value,
                    i.defaultValue,
                    i.defaultValue,
                    i.checked,
                    i.defaultChecked,
                    i.type,
                    i.name,
                  );
                }
              }
              for (t = 0; t < n.length; t++)
                ((r = n[t]), r.form === e.form && It(r));
            }
            break a;
          case `textarea`:
            Wt(e, n.value, n.defaultValue);
            break a;
          case `select`:
            ((t = n.value), t != null && Ut(e, !!n.multiple, t, !1));
        }
      }
    }
    var sn = !1;
    function cn(e, t, n) {
      if (sn) return e(t, n);
      sn = !0;
      try {
        return e(t);
      } finally {
        if (
          ((sn = !1),
          (rn !== null || an !== null) &&
            (bu(), rn && ((t = rn), (e = an), (an = rn = null), on(t), e)))
        )
          for (t = 0; t < e.length; t++) on(e[t]);
      }
    }
    function ln(e, t) {
      var n = e.stateNode;
      if (n === null) return null;
      var r = n[ut] || null;
      if (r === null) return null;
      n = r[t];
      a: switch (t) {
        case `onClick`:
        case `onClickCapture`:
        case `onDoubleClick`:
        case `onDoubleClickCapture`:
        case `onMouseDown`:
        case `onMouseDownCapture`:
        case `onMouseMove`:
        case `onMouseMoveCapture`:
        case `onMouseUp`:
        case `onMouseUpCapture`:
        case `onMouseEnter`:
          ((r = !r.disabled) ||
            ((e = e.type),
            (r = !(
              e === `button` ||
              e === `input` ||
              e === `select` ||
              e === `textarea`
            ))),
            (e = !r));
          break a;
        default:
          e = !1;
      }
      if (e) return null;
      if (n && typeof n != `function`) throw Error(s(231, t, typeof n));
      return n;
    }
    var un = !(
        typeof window > `u` ||
        window.document === void 0 ||
        window.document.createElement === void 0
      ),
      dn = !1;
    if (un)
      try {
        var fn = {};
        (Object.defineProperty(fn, `passive`, {
          get: function () {
            dn = !0;
          },
        }),
          window.addEventListener(`test`, fn, fn),
          window.removeEventListener(`test`, fn, fn));
      } catch {
        dn = !1;
      }
    var pn = null,
      mn = null,
      hn = null;
    function gn() {
      if (hn) return hn;
      var e,
        t = mn,
        n = t.length,
        r,
        i = `value` in pn ? pn.value : pn.textContent,
        a = i.length;
      for (e = 0; e < n && t[e] === i[e]; e++);
      var o = n - e;
      for (r = 1; r <= o && t[n - r] === i[a - r]; r++);
      return (hn = i.slice(e, 1 < r ? 1 - r : void 0));
    }
    function _n(e) {
      var t = e.keyCode;
      return (
        `charCode` in e
          ? ((e = e.charCode), e === 0 && t === 13 && (e = 13))
          : (e = t),
        e === 10 && (e = 13),
        32 <= e || e === 13 ? e : 0
      );
    }
    function vn() {
      return !0;
    }
    function yn() {
      return !1;
    }
    function bn(e) {
      function t(t, n, r, i, a) {
        for (var o in ((this._reactName = t),
        (this._targetInst = r),
        (this.type = n),
        (this.nativeEvent = i),
        (this.target = a),
        (this.currentTarget = null),
        e))
          e.hasOwnProperty(o) && ((t = e[o]), (this[o] = t ? t(i) : i[o]));
        return (
          (this.isDefaultPrevented = (
            i.defaultPrevented == null
              ? !1 === i.returnValue
              : i.defaultPrevented
          )
            ? vn
            : yn),
          (this.isPropagationStopped = yn),
          this
        );
      }
      return (
        h(t.prototype, {
          preventDefault: function () {
            this.defaultPrevented = !0;
            var e = this.nativeEvent;
            e &&
              (e.preventDefault
                ? e.preventDefault()
                : typeof e.returnValue != `unknown` && (e.returnValue = !1),
              (this.isDefaultPrevented = vn));
          },
          stopPropagation: function () {
            var e = this.nativeEvent;
            e &&
              (e.stopPropagation
                ? e.stopPropagation()
                : typeof e.cancelBubble != `unknown` && (e.cancelBubble = !0),
              (this.isPropagationStopped = vn));
          },
          persist: function () {},
          isPersistent: vn,
        }),
        t
      );
    }
    var xn = {
        eventPhase: 0,
        bubbles: 0,
        cancelable: 0,
        timeStamp: function (e) {
          return e.timeStamp || Date.now();
        },
        defaultPrevented: 0,
        isTrusted: 0,
      },
      Sn = bn(xn),
      R = h({}, xn, { view: 0, detail: 0 }),
      Cn = bn(R),
      wn,
      Tn,
      En,
      Dn = h({}, R, {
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
        getModifierState: Rn,
        button: 0,
        buttons: 0,
        relatedTarget: function (e) {
          return e.relatedTarget === void 0
            ? e.fromElement === e.srcElement
              ? e.toElement
              : e.fromElement
            : e.relatedTarget;
        },
        movementX: function (e) {
          return `movementX` in e
            ? e.movementX
            : (e !== En &&
                (En && e.type === `mousemove`
                  ? ((wn = e.screenX - En.screenX),
                    (Tn = e.screenY - En.screenY))
                  : (Tn = wn = 0),
                (En = e)),
              wn);
        },
        movementY: function (e) {
          return `movementY` in e ? e.movementY : Tn;
        },
      }),
      On = bn(Dn),
      kn = bn(h({}, Dn, { dataTransfer: 0 })),
      An = bn(h({}, R, { relatedTarget: 0 })),
      jn = bn(
        h({}, xn, { animationName: 0, elapsedTime: 0, pseudoElement: 0 }),
      ),
      Mn = bn(
        h({}, xn, {
          clipboardData: function (e) {
            return `clipboardData` in e
              ? e.clipboardData
              : window.clipboardData;
          },
        }),
      ),
      Nn = bn(h({}, xn, { data: 0 })),
      Pn = {
        Esc: `Escape`,
        Spacebar: ` `,
        Left: `ArrowLeft`,
        Up: `ArrowUp`,
        Right: `ArrowRight`,
        Down: `ArrowDown`,
        Del: `Delete`,
        Win: `OS`,
        Menu: `ContextMenu`,
        Apps: `ContextMenu`,
        Scroll: `ScrollLock`,
        MozPrintableKey: `Unidentified`,
      },
      Fn = {
        8: `Backspace`,
        9: `Tab`,
        12: `Clear`,
        13: `Enter`,
        16: `Shift`,
        17: `Control`,
        18: `Alt`,
        19: `Pause`,
        20: `CapsLock`,
        27: `Escape`,
        32: ` `,
        33: `PageUp`,
        34: `PageDown`,
        35: `End`,
        36: `Home`,
        37: `ArrowLeft`,
        38: `ArrowUp`,
        39: `ArrowRight`,
        40: `ArrowDown`,
        45: `Insert`,
        46: `Delete`,
        112: `F1`,
        113: `F2`,
        114: `F3`,
        115: `F4`,
        116: `F5`,
        117: `F6`,
        118: `F7`,
        119: `F8`,
        120: `F9`,
        121: `F10`,
        122: `F11`,
        123: `F12`,
        144: `NumLock`,
        145: `ScrollLock`,
        224: `Meta`,
      },
      In = {
        Alt: `altKey`,
        Control: `ctrlKey`,
        Meta: `metaKey`,
        Shift: `shiftKey`,
      };
    function Ln(e) {
      var t = this.nativeEvent;
      return t.getModifierState
        ? t.getModifierState(e)
        : (e = In[e])
          ? !!t[e]
          : !1;
    }
    function Rn() {
      return Ln;
    }
    var zn = bn(
        h({}, R, {
          key: function (e) {
            if (e.key) {
              var t = Pn[e.key] || e.key;
              if (t !== `Unidentified`) return t;
            }
            return e.type === `keypress`
              ? ((e = _n(e)), e === 13 ? `Enter` : String.fromCharCode(e))
              : e.type === `keydown` || e.type === `keyup`
                ? Fn[e.keyCode] || `Unidentified`
                : ``;
          },
          code: 0,
          location: 0,
          ctrlKey: 0,
          shiftKey: 0,
          altKey: 0,
          metaKey: 0,
          repeat: 0,
          locale: 0,
          getModifierState: Rn,
          charCode: function (e) {
            return e.type === `keypress` ? _n(e) : 0;
          },
          keyCode: function (e) {
            return e.type === `keydown` || e.type === `keyup` ? e.keyCode : 0;
          },
          which: function (e) {
            return e.type === `keypress`
              ? _n(e)
              : e.type === `keydown` || e.type === `keyup`
                ? e.keyCode
                : 0;
          },
        }),
      ),
      Bn = bn(
        h({}, Dn, {
          pointerId: 0,
          width: 0,
          height: 0,
          pressure: 0,
          tangentialPressure: 0,
          tiltX: 0,
          tiltY: 0,
          twist: 0,
          pointerType: 0,
          isPrimary: 0,
        }),
      ),
      Vn = bn(
        h({}, R, {
          touches: 0,
          targetTouches: 0,
          changedTouches: 0,
          altKey: 0,
          metaKey: 0,
          ctrlKey: 0,
          shiftKey: 0,
          getModifierState: Rn,
        }),
      ),
      Hn = bn(h({}, xn, { propertyName: 0, elapsedTime: 0, pseudoElement: 0 })),
      Un = bn(
        h({}, Dn, {
          deltaX: function (e) {
            return `deltaX` in e
              ? e.deltaX
              : `wheelDeltaX` in e
                ? -e.wheelDeltaX
                : 0;
          },
          deltaY: function (e) {
            return `deltaY` in e
              ? e.deltaY
              : `wheelDeltaY` in e
                ? -e.wheelDeltaY
                : `wheelDelta` in e
                  ? -e.wheelDelta
                  : 0;
          },
          deltaZ: 0,
          deltaMode: 0,
        }),
      ),
      Wn = bn(h({}, xn, { newState: 0, oldState: 0 })),
      Gn = [9, 13, 27, 32],
      Kn = un && `CompositionEvent` in window,
      qn = null;
    un && `documentMode` in document && (qn = document.documentMode);
    var Jn = un && `TextEvent` in window && !qn,
      Yn = un && (!Kn || (qn && 8 < qn && 11 >= qn)),
      Xn = ` `,
      Zn = !1;
    function Qn(e, t) {
      switch (e) {
        case `keyup`:
          return Gn.indexOf(t.keyCode) !== -1;
        case `keydown`:
          return t.keyCode !== 229;
        case `keypress`:
        case `mousedown`:
        case `focusout`:
          return !0;
        default:
          return !1;
      }
    }
    function $n(e) {
      return (
        (e = e.detail),
        typeof e == `object` && `data` in e ? e.data : null
      );
    }
    var er = !1;
    function tr(e, t) {
      switch (e) {
        case `compositionend`:
          return $n(t);
        case `keypress`:
          return t.which === 32 ? ((Zn = !0), Xn) : null;
        case `textInput`:
          return ((e = t.data), e === Xn && Zn ? null : e);
        default:
          return null;
      }
    }
    function nr(e, t) {
      if (er)
        return e === `compositionend` || (!Kn && Qn(e, t))
          ? ((e = gn()), (hn = mn = pn = null), (er = !1), e)
          : null;
      switch (e) {
        case `paste`:
          return null;
        case `keypress`:
          if (
            !(t.ctrlKey || t.altKey || t.metaKey) ||
            (t.ctrlKey && t.altKey)
          ) {
            if (t.char && 1 < t.char.length) return t.char;
            if (t.which) return String.fromCharCode(t.which);
          }
          return null;
        case `compositionend`:
          return Yn && t.locale !== `ko` ? null : t.data;
        default:
          return null;
      }
    }
    var rr = {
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
      week: !0,
    };
    function ir(e) {
      var t = e && e.nodeName && e.nodeName.toLowerCase();
      return t === `input` ? !!rr[e.type] : t === `textarea`;
    }
    function ar(e, t, n, r) {
      (rn ? (an ? an.push(r) : (an = [r])) : (rn = r),
        (t = Ed(t, `onChange`)),
        0 < t.length &&
          ((n = new Sn(`onChange`, `change`, null, n, r)),
          e.push({ event: n, listeners: t })));
    }
    var or = null,
      sr = null;
    function cr(e) {
      yd(e, 0);
    }
    function lr(e) {
      if (It(vt(e))) return e;
    }
    function ur(e, t) {
      if (e === `change`) return t;
    }
    var dr = !1;
    if (un) {
      var fr;
      if (un) {
        var pr = `oninput` in document;
        if (!pr) {
          var mr = document.createElement(`div`);
          (mr.setAttribute(`oninput`, `return;`),
            (pr = typeof mr.oninput == `function`));
        }
        fr = pr;
      } else fr = !1;
      dr = fr && (!document.documentMode || 9 < document.documentMode);
    }
    function hr() {
      or && (or.detachEvent(`onpropertychange`, gr), (sr = or = null));
    }
    function gr(e) {
      if (e.propertyName === `value` && lr(sr)) {
        var t = [];
        (ar(t, sr, e, nn(e)), cn(cr, t));
      }
    }
    function _r(e, t, n) {
      e === `focusin`
        ? (hr(), (or = t), (sr = n), or.attachEvent(`onpropertychange`, gr))
        : e === `focusout` && hr();
    }
    function vr(e) {
      if (e === `selectionchange` || e === `keyup` || e === `keydown`)
        return lr(sr);
    }
    function yr(e, t) {
      if (e === `click`) return lr(t);
    }
    function z(e, t) {
      if (e === `input` || e === `change`) return lr(t);
    }
    function B(e, t) {
      return (e === t && (e !== 0 || 1 / e == 1 / t)) || (e !== e && t !== t);
    }
    var V = typeof Object.is == `function` ? Object.is : B;
    function br(e, t) {
      if (V(e, t)) return !0;
      if (typeof e != `object` || !e || typeof t != `object` || !t) return !1;
      var n = Object.keys(e),
        r = Object.keys(t);
      if (n.length !== r.length) return !1;
      for (r = 0; r < n.length; r++) {
        var i = n[r];
        if (!Ae.call(t, i) || !V(e[i], t[i])) return !1;
      }
      return !0;
    }
    function xr(e) {
      for (; e && e.firstChild;) e = e.firstChild;
      return e;
    }
    function Sr(e, t) {
      var n = xr(e);
      e = 0;
      for (var r; n;) {
        if (n.nodeType === 3) {
          if (((r = e + n.textContent.length), e <= t && r >= t))
            return { node: n, offset: t - e };
          e = r;
        }
        a: {
          for (; n;) {
            if (n.nextSibling) {
              n = n.nextSibling;
              break a;
            }
            n = n.parentNode;
          }
          n = void 0;
        }
        n = xr(n);
      }
    }
    function Cr(e, t) {
      return e && t
        ? e === t
          ? !0
          : e && e.nodeType === 3
            ? !1
            : t && t.nodeType === 3
              ? Cr(e, t.parentNode)
              : `contains` in e
                ? e.contains(t)
                : e.compareDocumentPosition
                  ? !!(e.compareDocumentPosition(t) & 16)
                  : !1
        : !1;
    }
    function wr(e) {
      e =
        e != null &&
        e.ownerDocument != null &&
        e.ownerDocument.defaultView != null
          ? e.ownerDocument.defaultView
          : window;
      for (var t = Lt(e.document); t instanceof e.HTMLIFrameElement;) {
        try {
          var n = typeof t.contentWindow.location.href == `string`;
        } catch {
          n = !1;
        }
        if (n) e = t.contentWindow;
        else break;
        t = Lt(e.document);
      }
      return t;
    }
    function Tr(e) {
      var t = e && e.nodeName && e.nodeName.toLowerCase();
      return (
        t &&
        ((t === `input` &&
          (e.type === `text` ||
            e.type === `search` ||
            e.type === `tel` ||
            e.type === `url` ||
            e.type === `password`)) ||
          t === `textarea` ||
          e.contentEditable === `true`)
      );
    }
    var Er = un && `documentMode` in document && 11 >= document.documentMode,
      Dr = null,
      Or = null,
      kr = null,
      Ar = !1;
    function jr(e, t, n) {
      var r =
        n.window === n ? n.document : n.nodeType === 9 ? n : n.ownerDocument;
      Ar ||
        Dr == null ||
        Dr !== Lt(r) ||
        ((r = Dr),
        `selectionStart` in r && Tr(r)
          ? (r = { start: r.selectionStart, end: r.selectionEnd })
          : ((r = (
              (r.ownerDocument && r.ownerDocument.defaultView) ||
              window
            ).getSelection()),
            (r = {
              anchorNode: r.anchorNode,
              anchorOffset: r.anchorOffset,
              focusNode: r.focusNode,
              focusOffset: r.focusOffset,
            })),
        (kr && br(kr, r)) ||
          ((kr = r),
          (r = Ed(Or, `onSelect`)),
          0 < r.length &&
            ((t = new Sn(`onSelect`, `select`, null, t, n)),
            e.push({ event: t, listeners: r }),
            (t.target = Dr))));
    }
    function Mr(e, t) {
      var n = {};
      return (
        (n[e.toLowerCase()] = t.toLowerCase()),
        (n[`Webkit` + e] = `webkit` + t),
        (n[`Moz` + e] = `moz` + t),
        n
      );
    }
    var Nr = {
        animationend: Mr(`Animation`, `AnimationEnd`),
        animationiteration: Mr(`Animation`, `AnimationIteration`),
        animationstart: Mr(`Animation`, `AnimationStart`),
        transitionrun: Mr(`Transition`, `TransitionRun`),
        transitionstart: Mr(`Transition`, `TransitionStart`),
        transitioncancel: Mr(`Transition`, `TransitionCancel`),
        transitionend: Mr(`Transition`, `TransitionEnd`),
      },
      Pr = {},
      Fr = {};
    un &&
      ((Fr = document.createElement(`div`).style),
      `AnimationEvent` in window ||
        (delete Nr.animationend.animation,
        delete Nr.animationiteration.animation,
        delete Nr.animationstart.animation),
      `TransitionEvent` in window || delete Nr.transitionend.transition);
    function Ir(e) {
      if (Pr[e]) return Pr[e];
      if (!Nr[e]) return e;
      var t = Nr[e],
        n;
      for (n in t) if (t.hasOwnProperty(n) && n in Fr) return (Pr[e] = t[n]);
      return e;
    }
    var Lr = Ir(`animationend`),
      Rr = Ir(`animationiteration`),
      zr = Ir(`animationstart`),
      Br = Ir(`transitionrun`),
      Vr = Ir(`transitionstart`),
      Hr = Ir(`transitioncancel`),
      Ur = Ir(`transitionend`),
      Wr = new Map(),
      Gr =
        `abort auxClick beforeToggle cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel`.split(
          ` `,
        );
    Gr.push(`scrollEnd`);
    function Kr(e, t) {
      (Wr.set(e, t), Ct(t, [e]));
    }
    var qr =
        typeof reportError == `function`
          ? reportError
          : function (e) {
              if (
                typeof window == `object` &&
                typeof window.ErrorEvent == `function`
              ) {
                var t = new window.ErrorEvent(`error`, {
                  bubbles: !0,
                  cancelable: !0,
                  message:
                    typeof e == `object` && e && typeof e.message == `string`
                      ? String(e.message)
                      : String(e),
                  error: e,
                });
                if (!window.dispatchEvent(t)) return;
              } else if (
                typeof process == `object` &&
                typeof process.emit == `function`
              ) {
                process.emit(`uncaughtException`, e);
                return;
              }
              console.error(e);
            },
      Jr = [],
      Yr = 0,
      Xr = 0;
    function Zr() {
      for (var e = Yr, t = (Xr = Yr = 0); t < e;) {
        var n = Jr[t];
        Jr[t++] = null;
        var r = Jr[t];
        Jr[t++] = null;
        var i = Jr[t];
        Jr[t++] = null;
        var a = Jr[t];
        if (((Jr[t++] = null), r !== null && i !== null)) {
          var o = r.pending;
          (o === null ? (i.next = i) : ((i.next = o.next), (o.next = i)),
            (r.pending = i));
        }
        a !== 0 && ti(n, i, a);
      }
    }
    function Qr(e, t, n, r) {
      ((Jr[Yr++] = e),
        (Jr[Yr++] = t),
        (Jr[Yr++] = n),
        (Jr[Yr++] = r),
        (Xr |= r),
        (e.lanes |= r),
        (e = e.alternate),
        e !== null && (e.lanes |= r));
    }
    function $r(e, t, n, r) {
      return (Qr(e, t, n, r), ni(e));
    }
    function ei(e, t) {
      return (Qr(e, null, null, t), ni(e));
    }
    function ti(e, t, n) {
      e.lanes |= n;
      var r = e.alternate;
      r !== null && (r.lanes |= n);
      for (var i = !1, a = e.return; a !== null;)
        ((a.childLanes |= n),
          (r = a.alternate),
          r !== null && (r.childLanes |= n),
          a.tag === 22 &&
            ((e = a.stateNode), e === null || e._visibility & 1 || (i = !0)),
          (e = a),
          (a = a.return));
      return e.tag === 3
        ? ((a = e.stateNode),
          i &&
            t !== null &&
            ((i = 31 - qe(n)),
            (e = a.hiddenUpdates),
            (r = e[i]),
            r === null ? (e[i] = [t]) : r.push(t),
            (t.lane = n | 536870912)),
          a)
        : null;
    }
    function ni(e) {
      if (50 < du) throw ((du = 0), (fu = null), Error(s(185)));
      for (var t = e.return; t !== null;) ((e = t), (t = e.return));
      return e.tag === 3 ? e.stateNode : null;
    }
    var ri = {};
    function ii(e, t, n, r) {
      ((this.tag = e),
        (this.key = n),
        (this.sibling =
          this.child =
          this.return =
          this.stateNode =
          this.type =
          this.elementType =
            null),
        (this.index = 0),
        (this.refCleanup = this.ref = null),
        (this.pendingProps = t),
        (this.dependencies =
          this.memoizedState =
          this.updateQueue =
          this.memoizedProps =
            null),
        (this.mode = r),
        (this.subtreeFlags = this.flags = 0),
        (this.deletions = null),
        (this.childLanes = this.lanes = 0),
        (this.alternate = null));
    }
    function ai(e, t, n, r) {
      return new ii(e, t, n, r);
    }
    function oi(e) {
      return ((e = e.prototype), !(!e || !e.isReactComponent));
    }
    function si(e, t) {
      var n = e.alternate;
      return (
        n === null
          ? ((n = ai(e.tag, t, e.key, e.mode)),
            (n.elementType = e.elementType),
            (n.type = e.type),
            (n.stateNode = e.stateNode),
            (n.alternate = e),
            (e.alternate = n))
          : ((n.pendingProps = t),
            (n.type = e.type),
            (n.flags = 0),
            (n.subtreeFlags = 0),
            (n.deletions = null)),
        (n.flags = e.flags & 65011712),
        (n.childLanes = e.childLanes),
        (n.lanes = e.lanes),
        (n.child = e.child),
        (n.memoizedProps = e.memoizedProps),
        (n.memoizedState = e.memoizedState),
        (n.updateQueue = e.updateQueue),
        (t = e.dependencies),
        (n.dependencies =
          t === null ? null : { lanes: t.lanes, firstContext: t.firstContext }),
        (n.sibling = e.sibling),
        (n.index = e.index),
        (n.ref = e.ref),
        (n.refCleanup = e.refCleanup),
        n
      );
    }
    function ci(e, t) {
      e.flags &= 65011714;
      var n = e.alternate;
      return (
        n === null
          ? ((e.childLanes = 0),
            (e.lanes = t),
            (e.child = null),
            (e.subtreeFlags = 0),
            (e.memoizedProps = null),
            (e.memoizedState = null),
            (e.updateQueue = null),
            (e.dependencies = null),
            (e.stateNode = null))
          : ((e.childLanes = n.childLanes),
            (e.lanes = n.lanes),
            (e.child = n.child),
            (e.subtreeFlags = 0),
            (e.deletions = null),
            (e.memoizedProps = n.memoizedProps),
            (e.memoizedState = n.memoizedState),
            (e.updateQueue = n.updateQueue),
            (e.type = n.type),
            (t = n.dependencies),
            (e.dependencies =
              t === null
                ? null
                : { lanes: t.lanes, firstContext: t.firstContext })),
        e
      );
    }
    function li(e, t, n, r, i, a) {
      var o = 0;
      if (((r = e), typeof e == `function`)) oi(e) && (o = 1);
      else if (typeof e == `string`)
        o = Uf(e, n, he.current)
          ? 26
          : e === `html` || e === `head` || e === `body`
            ? 27
            : 5;
      else
        a: switch (e) {
          case re:
            return (
              (e = ai(31, n, t, i)),
              (e.elementType = re),
              (e.lanes = a),
              e
            );
          case y:
            return ui(n.children, i, a, t);
          case b:
            ((o = 8), (i |= 24));
            break;
          case x:
            return (
              (e = ai(12, n, t, i | 2)),
              (e.elementType = x),
              (e.lanes = a),
              e
            );
          case ee:
            return (
              (e = ai(13, n, t, i)),
              (e.elementType = ee),
              (e.lanes = a),
              e
            );
          case T:
            return (
              (e = ai(19, n, t, i)),
              (e.elementType = T),
              (e.lanes = a),
              e
            );
          default:
            if (typeof e == `object` && e)
              switch (e.$$typeof) {
                case C:
                  o = 10;
                  break a;
                case S:
                  o = 9;
                  break a;
                case w:
                  o = 11;
                  break a;
                case te:
                  o = 14;
                  break a;
                case ne:
                  ((o = 16), (r = null));
                  break a;
              }
            ((o = 29),
              (n = Error(s(130, e === null ? `null` : typeof e, ``))),
              (r = null));
        }
      return (
        (t = ai(o, n, t, i)),
        (t.elementType = e),
        (t.type = r),
        (t.lanes = a),
        t
      );
    }
    function ui(e, t, n, r) {
      return ((e = ai(7, e, r, t)), (e.lanes = n), e);
    }
    function di(e, t, n) {
      return ((e = ai(6, e, null, t)), (e.lanes = n), e);
    }
    function fi(e) {
      var t = ai(18, null, null, 0);
      return ((t.stateNode = e), t);
    }
    function pi(e, t, n) {
      return (
        (t = ai(4, e.children === null ? [] : e.children, e.key, t)),
        (t.lanes = n),
        (t.stateNode = {
          containerInfo: e.containerInfo,
          pendingChildren: null,
          implementation: e.implementation,
        }),
        t
      );
    }
    var mi = new WeakMap();
    function hi(e, t) {
      if (typeof e == `object` && e) {
        var n = mi.get(e);
        return n === void 0
          ? ((t = { value: e, source: t, stack: ke(t) }), mi.set(e, t), t)
          : n;
      }
      return { value: e, source: t, stack: ke(t) };
    }
    var gi = [],
      _i = 0,
      vi = null,
      yi = 0,
      bi = [],
      xi = 0,
      Si = null,
      Ci = 1,
      wi = ``;
    function Ti(e, t) {
      ((gi[_i++] = yi), (gi[_i++] = vi), (vi = e), (yi = t));
    }
    function Ei(e, t, n) {
      ((bi[xi++] = Ci), (bi[xi++] = wi), (bi[xi++] = Si), (Si = e));
      var r = Ci;
      e = wi;
      var i = 32 - qe(r) - 1;
      ((r &= ~(1 << i)), (n += 1));
      var a = 32 - qe(t) + i;
      if (30 < a) {
        var o = i - (i % 5);
        ((a = (r & ((1 << o) - 1)).toString(32)),
          (r >>= o),
          (i -= o),
          (Ci = (1 << (32 - qe(t) + i)) | (n << i) | r),
          (wi = a + e));
      } else ((Ci = (1 << a) | (n << i) | r), (wi = e));
    }
    function Di(e) {
      e.return !== null && (Ti(e, 1), Ei(e, 1, 0));
    }
    function Oi(e) {
      for (; e === vi;)
        ((vi = gi[--_i]), (gi[_i] = null), (yi = gi[--_i]), (gi[_i] = null));
      for (; e === Si;)
        ((Si = bi[--xi]),
          (bi[xi] = null),
          (wi = bi[--xi]),
          (bi[xi] = null),
          (Ci = bi[--xi]),
          (bi[xi] = null));
    }
    function ki(e, t) {
      ((bi[xi++] = Ci),
        (bi[xi++] = wi),
        (bi[xi++] = Si),
        (Ci = t.id),
        (wi = t.overflow),
        (Si = e));
    }
    var Ai = null,
      H = null,
      U = !1,
      ji = null,
      Mi = !1,
      Ni = Error(s(519));
    function Pi(e) {
      throw (
        Bi(
          hi(
            Error(
              s(
                418,
                1 < arguments.length && arguments[1] !== void 0 && arguments[1]
                  ? `text`
                  : `HTML`,
                ``,
              ),
            ),
            e,
          ),
        ),
        Ni
      );
    }
    function Fi(e) {
      var t = e.stateNode,
        n = e.type,
        r = e.memoizedProps;
      switch (((t[F] = e), (t[ut] = r), n)) {
        case `dialog`:
          (Q(`cancel`, t), Q(`close`, t));
          break;
        case `iframe`:
        case `object`:
        case `embed`:
          Q(`load`, t);
          break;
        case `video`:
        case `audio`:
          for (n = 0; n < _d.length; n++) Q(_d[n], t);
          break;
        case `source`:
          Q(`error`, t);
          break;
        case `img`:
        case `image`:
        case `link`:
          (Q(`error`, t), Q(`load`, t));
          break;
        case `details`:
          Q(`toggle`, t);
          break;
        case `input`:
          (Q(`invalid`, t),
            Vt(
              t,
              r.value,
              r.defaultValue,
              r.checked,
              r.defaultChecked,
              r.type,
              r.name,
              !0,
            ));
          break;
        case `select`:
          Q(`invalid`, t);
          break;
        case `textarea`:
          (Q(`invalid`, t), Gt(t, r.value, r.defaultValue, r.children));
      }
      ((n = r.children),
        (typeof n != `string` &&
          typeof n != `number` &&
          typeof n != `bigint`) ||
        t.textContent === `` + n ||
        !0 === r.suppressHydrationWarning ||
        Md(t.textContent, n)
          ? (r.popover != null && (Q(`beforetoggle`, t), Q(`toggle`, t)),
            r.onScroll != null && Q(`scroll`, t),
            r.onScrollEnd != null && Q(`scrollend`, t),
            r.onClick != null && (t.onclick = en),
            (t = !0))
          : (t = !1),
        t || Pi(e, !0));
    }
    function Ii(e) {
      for (Ai = e.return; Ai;)
        switch (Ai.tag) {
          case 5:
          case 31:
          case 13:
            Mi = !1;
            return;
          case 27:
          case 3:
            Mi = !0;
            return;
          default:
            Ai = Ai.return;
        }
    }
    function Li(e) {
      if (e !== Ai) return !1;
      if (!U) return (Ii(e), (U = !0), !1);
      var t = e.tag,
        n;
      if (
        ((n = t !== 3 && t !== 27) &&
          ((n = t === 5) &&
            ((n = e.type),
            (n =
              !(n !== `form` && n !== `button`) ||
              Ud(e.type, e.memoizedProps))),
          (n = !n)),
        n && H && Pi(e),
        Ii(e),
        t === 13)
      ) {
        if (((e = e.memoizedState), (e = e === null ? null : e.dehydrated), !e))
          throw Error(s(317));
        H = uf(e);
      } else if (t === 31) {
        if (((e = e.memoizedState), (e = e === null ? null : e.dehydrated), !e))
          throw Error(s(317));
        H = uf(e);
      } else
        t === 27
          ? ((t = H), Zd(e.type) ? ((e = lf), (lf = null), (H = e)) : (H = t))
          : (H = Ai ? cf(e.stateNode.nextSibling) : null);
      return !0;
    }
    function Ri() {
      ((H = Ai = null), (U = !1));
    }
    function zi() {
      var e = ji;
      return (
        e !== null &&
          (Zl === null ? (Zl = e) : Zl.push.apply(Zl, e), (ji = null)),
        e
      );
    }
    function Bi(e) {
      ji === null ? (ji = [e]) : ji.push(e);
    }
    var Vi = pe(null),
      Hi = null,
      Ui = null;
    function Wi(e, t, n) {
      (O(Vi, t._currentValue), (t._currentValue = n));
    }
    function Gi(e) {
      ((e._currentValue = Vi.current), me(Vi));
    }
    function Ki(e, t, n) {
      for (; e !== null;) {
        var r = e.alternate;
        if (
          ((e.childLanes & t) === t
            ? r !== null && (r.childLanes & t) !== t && (r.childLanes |= t)
            : ((e.childLanes |= t), r !== null && (r.childLanes |= t)),
          e === n)
        )
          break;
        e = e.return;
      }
    }
    function qi(e, t, n, r) {
      var i = e.child;
      for (i !== null && (i.return = e); i !== null;) {
        var a = i.dependencies;
        if (a !== null) {
          var o = i.child;
          a = a.firstContext;
          a: for (; a !== null;) {
            var c = a;
            a = i;
            for (var l = 0; l < t.length; l++)
              if (c.context === t[l]) {
                ((a.lanes |= n),
                  (c = a.alternate),
                  c !== null && (c.lanes |= n),
                  Ki(a.return, n, e),
                  r || (o = null));
                break a;
              }
            a = c.next;
          }
        } else if (i.tag === 18) {
          if (((o = i.return), o === null)) throw Error(s(341));
          ((o.lanes |= n),
            (a = o.alternate),
            a !== null && (a.lanes |= n),
            Ki(o, n, e),
            (o = null));
        } else o = i.child;
        if (o !== null) o.return = i;
        else
          for (o = i; o !== null;) {
            if (o === e) {
              o = null;
              break;
            }
            if (((i = o.sibling), i !== null)) {
              ((i.return = o.return), (o = i));
              break;
            }
            o = o.return;
          }
        i = o;
      }
    }
    function Ji(e, t, n, r) {
      e = null;
      for (var i = t, a = !1; i !== null;) {
        if (!a) {
          if (i.flags & 524288) a = !0;
          else if (i.flags & 262144) break;
        }
        if (i.tag === 10) {
          var o = i.alternate;
          if (o === null) throw Error(s(387));
          if (((o = o.memoizedProps), o !== null)) {
            var c = i.type;
            V(i.pendingProps.value, o.value) ||
              (e === null ? (e = [c]) : e.push(c));
          }
        } else if (i === ve.current) {
          if (((o = i.alternate), o === null)) throw Error(s(387));
          o.memoizedState.memoizedState !== i.memoizedState.memoizedState &&
            (e === null ? (e = [Qf]) : e.push(Qf));
        }
        i = i.return;
      }
      (e !== null && qi(t, e, n, r), (t.flags |= 262144));
    }
    function Yi(e) {
      for (e = e.firstContext; e !== null;) {
        if (!V(e.context._currentValue, e.memoizedValue)) return !0;
        e = e.next;
      }
      return !1;
    }
    function Xi(e) {
      ((Hi = e),
        (Ui = null),
        (e = e.dependencies),
        e !== null && (e.firstContext = null));
    }
    function Zi(e) {
      return $i(Hi, e);
    }
    function Qi(e, t) {
      return (Hi === null && Xi(e), $i(e, t));
    }
    function $i(e, t) {
      var n = t._currentValue;
      if (((t = { context: t, memoizedValue: n, next: null }), Ui === null)) {
        if (e === null) throw Error(s(308));
        ((Ui = t),
          (e.dependencies = { lanes: 0, firstContext: t }),
          (e.flags |= 524288));
      } else Ui = Ui.next = t;
      return n;
    }
    var ea =
        typeof AbortController < `u`
          ? AbortController
          : function () {
              var e = [],
                t = (this.signal = {
                  aborted: !1,
                  addEventListener: function (t, n) {
                    e.push(n);
                  },
                });
              this.abort = function () {
                ((t.aborted = !0),
                  e.forEach(function (e) {
                    return e();
                  }));
              };
            },
      ta = t.unstable_scheduleCallback,
      na = t.unstable_NormalPriority,
      ra = {
        $$typeof: C,
        Consumer: null,
        Provider: null,
        _currentValue: null,
        _currentValue2: null,
        _threadCount: 0,
      };
    function ia() {
      return { controller: new ea(), data: new Map(), refCount: 0 };
    }
    function aa(e) {
      (e.refCount--,
        e.refCount === 0 &&
          ta(na, function () {
            e.controller.abort();
          }));
    }
    var oa = null,
      sa = 0,
      ca = 0,
      la = null;
    function ua(e, t) {
      if (oa === null) {
        var n = (oa = []);
        ((sa = 0),
          (ca = dd()),
          (la = {
            status: `pending`,
            value: void 0,
            then: function (e) {
              n.push(e);
            },
          }));
      }
      return (sa++, t.then(da, da), t);
    }
    function da() {
      if (--sa === 0 && oa !== null) {
        la !== null && (la.status = `fulfilled`);
        var e = oa;
        ((oa = null), (ca = 0), (la = null));
        for (var t = 0; t < e.length; t++) (0, e[t])();
      }
    }
    function fa(e, t) {
      var n = [],
        r = {
          status: `pending`,
          value: null,
          reason: null,
          then: function (e) {
            n.push(e);
          },
        };
      return (
        e.then(
          function () {
            ((r.status = `fulfilled`), (r.value = t));
            for (var e = 0; e < n.length; e++) (0, n[e])(t);
          },
          function (e) {
            for (r.status = `rejected`, r.reason = e, e = 0; e < n.length; e++)
              (0, n[e])(void 0);
          },
        ),
        r
      );
    }
    var pa = E.S;
    E.S = function (e, t) {
      ((eu = Fe()),
        typeof t == `object` && t && typeof t.then == `function` && ua(e, t),
        pa !== null && pa(e, t));
    };
    var ma = pe(null);
    function ha() {
      var e = ma.current;
      return e === null ? q.pooledCache : e;
    }
    function ga(e, t) {
      t === null ? O(ma, ma.current) : O(ma, t.pool);
    }
    function _a() {
      var e = ha();
      return e === null ? null : { parent: ra._currentValue, pool: e };
    }
    var va = Error(s(460)),
      ya = Error(s(474)),
      ba = Error(s(542)),
      xa = { then: function () {} };
    function Sa(e) {
      return ((e = e.status), e === `fulfilled` || e === `rejected`);
    }
    function Ca(e, t, n) {
      switch (
        ((n = e[n]),
        n === void 0 ? e.push(t) : n !== t && (t.then(en, en), (t = n)),
        t.status)
      ) {
        case `fulfilled`:
          return t.value;
        case `rejected`:
          throw ((e = t.reason), Da(e), e);
        default:
          if (typeof t.status == `string`) t.then(en, en);
          else {
            if (((e = q), e !== null && 100 < e.shellSuspendCounter))
              throw Error(s(482));
            ((e = t),
              (e.status = `pending`),
              e.then(
                function (e) {
                  if (t.status === `pending`) {
                    var n = t;
                    ((n.status = `fulfilled`), (n.value = e));
                  }
                },
                function (e) {
                  if (t.status === `pending`) {
                    var n = t;
                    ((n.status = `rejected`), (n.reason = e));
                  }
                },
              ));
          }
          switch (t.status) {
            case `fulfilled`:
              return t.value;
            case `rejected`:
              throw ((e = t.reason), Da(e), e);
          }
          throw ((Ta = t), va);
      }
    }
    function wa(e) {
      try {
        var t = e._init;
        return t(e._payload);
      } catch (e) {
        throw typeof e == `object` && e && typeof e.then == `function`
          ? ((Ta = e), va)
          : e;
      }
    }
    var Ta = null;
    function Ea() {
      if (Ta === null) throw Error(s(459));
      var e = Ta;
      return ((Ta = null), e);
    }
    function Da(e) {
      if (e === va || e === ba) throw Error(s(483));
    }
    var Oa = null,
      ka = 0;
    function Aa(e) {
      var t = ka;
      return ((ka += 1), Oa === null && (Oa = []), Ca(Oa, e, t));
    }
    function ja(e, t) {
      ((t = t.props.ref), (e.ref = t === void 0 ? null : t));
    }
    function Ma(e, t) {
      throw t.$$typeof === g
        ? Error(s(525))
        : ((e = Object.prototype.toString.call(t)),
          Error(
            s(
              31,
              e === `[object Object]`
                ? `object with keys {` + Object.keys(t).join(`, `) + `}`
                : e,
            ),
          ));
    }
    function Na(e) {
      function t(t, n) {
        if (e) {
          var r = t.deletions;
          r === null ? ((t.deletions = [n]), (t.flags |= 16)) : r.push(n);
        }
      }
      function n(n, r) {
        if (!e) return null;
        for (; r !== null;) (t(n, r), (r = r.sibling));
        return null;
      }
      function r(e) {
        for (var t = new Map(); e !== null;)
          (e.key === null ? t.set(e.index, e) : t.set(e.key, e),
            (e = e.sibling));
        return t;
      }
      function i(e, t) {
        return ((e = si(e, t)), (e.index = 0), (e.sibling = null), e);
      }
      function a(t, n, r) {
        return (
          (t.index = r),
          e
            ? ((r = t.alternate),
              r === null
                ? ((t.flags |= 67108866), n)
                : ((r = r.index), r < n ? ((t.flags |= 67108866), n) : r))
            : ((t.flags |= 1048576), n)
        );
      }
      function o(t) {
        return (e && t.alternate === null && (t.flags |= 67108866), t);
      }
      function c(e, t, n, r) {
        return t === null || t.tag !== 6
          ? ((t = di(n, e.mode, r)), (t.return = e), t)
          : ((t = i(t, n)), (t.return = e), t);
      }
      function l(e, t, n, r) {
        var a = n.type;
        return a === y
          ? d(e, t, n.props.children, r, n.key)
          : t !== null &&
              (t.elementType === a ||
                (typeof a == `object` &&
                  a &&
                  a.$$typeof === ne &&
                  wa(a) === t.type))
            ? ((t = i(t, n.props)), ja(t, n), (t.return = e), t)
            : ((t = li(n.type, n.key, n.props, null, e.mode, r)),
              ja(t, n),
              (t.return = e),
              t);
      }
      function u(e, t, n, r) {
        return t === null ||
          t.tag !== 4 ||
          t.stateNode.containerInfo !== n.containerInfo ||
          t.stateNode.implementation !== n.implementation
          ? ((t = pi(n, e.mode, r)), (t.return = e), t)
          : ((t = i(t, n.children || [])), (t.return = e), t);
      }
      function d(e, t, n, r, a) {
        return t === null || t.tag !== 7
          ? ((t = ui(n, e.mode, r, a)), (t.return = e), t)
          : ((t = i(t, n)), (t.return = e), t);
      }
      function f(e, t, n) {
        if (
          (typeof t == `string` && t !== ``) ||
          typeof t == `number` ||
          typeof t == `bigint`
        )
          return ((t = di(`` + t, e.mode, n)), (t.return = e), t);
        if (typeof t == `object` && t) {
          switch (t.$$typeof) {
            case _:
              return (
                (n = li(t.type, t.key, t.props, null, e.mode, n)),
                ja(n, t),
                (n.return = e),
                n
              );
            case v:
              return ((t = pi(t, e.mode, n)), (t.return = e), t);
            case ne:
              return ((t = wa(t)), f(e, t, n));
          }
          if (le(t) || oe(t))
            return ((t = ui(t, e.mode, n, null)), (t.return = e), t);
          if (typeof t.then == `function`) return f(e, Aa(t), n);
          if (t.$$typeof === C) return f(e, Qi(e, t), n);
          Ma(e, t);
        }
        return null;
      }
      function p(e, t, n, r) {
        var i = t === null ? null : t.key;
        if (
          (typeof n == `string` && n !== ``) ||
          typeof n == `number` ||
          typeof n == `bigint`
        )
          return i === null ? c(e, t, `` + n, r) : null;
        if (typeof n == `object` && n) {
          switch (n.$$typeof) {
            case _:
              return n.key === i ? l(e, t, n, r) : null;
            case v:
              return n.key === i ? u(e, t, n, r) : null;
            case ne:
              return ((n = wa(n)), p(e, t, n, r));
          }
          if (le(n) || oe(n)) return i === null ? d(e, t, n, r, null) : null;
          if (typeof n.then == `function`) return p(e, t, Aa(n), r);
          if (n.$$typeof === C) return p(e, t, Qi(e, n), r);
          Ma(e, n);
        }
        return null;
      }
      function m(e, t, n, r, i) {
        if (
          (typeof r == `string` && r !== ``) ||
          typeof r == `number` ||
          typeof r == `bigint`
        )
          return ((e = e.get(n) || null), c(t, e, `` + r, i));
        if (typeof r == `object` && r) {
          switch (r.$$typeof) {
            case _:
              return (
                (e = e.get(r.key === null ? n : r.key) || null),
                l(t, e, r, i)
              );
            case v:
              return (
                (e = e.get(r.key === null ? n : r.key) || null),
                u(t, e, r, i)
              );
            case ne:
              return ((r = wa(r)), m(e, t, n, r, i));
          }
          if (le(r) || oe(r))
            return ((e = e.get(n) || null), d(t, e, r, i, null));
          if (typeof r.then == `function`) return m(e, t, n, Aa(r), i);
          if (r.$$typeof === C) return m(e, t, n, Qi(t, r), i);
          Ma(t, r);
        }
        return null;
      }
      function h(i, o, s, c) {
        for (
          var l = null, u = null, d = o, h = (o = 0), g = null;
          d !== null && h < s.length;
          h++
        ) {
          d.index > h ? ((g = d), (d = null)) : (g = d.sibling);
          var _ = p(i, d, s[h], c);
          if (_ === null) {
            d === null && (d = g);
            break;
          }
          (e && d && _.alternate === null && t(i, d),
            (o = a(_, o, h)),
            u === null ? (l = _) : (u.sibling = _),
            (u = _),
            (d = g));
        }
        if (h === s.length) return (n(i, d), U && Ti(i, h), l);
        if (d === null) {
          for (; h < s.length; h++)
            ((d = f(i, s[h], c)),
              d !== null &&
                ((o = a(d, o, h)),
                u === null ? (l = d) : (u.sibling = d),
                (u = d)));
          return (U && Ti(i, h), l);
        }
        for (d = r(d); h < s.length; h++)
          ((g = m(d, i, h, s[h], c)),
            g !== null &&
              (e &&
                g.alternate !== null &&
                d.delete(g.key === null ? h : g.key),
              (o = a(g, o, h)),
              u === null ? (l = g) : (u.sibling = g),
              (u = g)));
        return (
          e &&
            d.forEach(function (e) {
              return t(i, e);
            }),
          U && Ti(i, h),
          l
        );
      }
      function g(i, o, c, l) {
        if (c == null) throw Error(s(151));
        for (
          var u = null, d = null, h = o, g = (o = 0), _ = null, v = c.next();
          h !== null && !v.done;
          g++, v = c.next()
        ) {
          h.index > g ? ((_ = h), (h = null)) : (_ = h.sibling);
          var y = p(i, h, v.value, l);
          if (y === null) {
            h === null && (h = _);
            break;
          }
          (e && h && y.alternate === null && t(i, h),
            (o = a(y, o, g)),
            d === null ? (u = y) : (d.sibling = y),
            (d = y),
            (h = _));
        }
        if (v.done) return (n(i, h), U && Ti(i, g), u);
        if (h === null) {
          for (; !v.done; g++, v = c.next())
            ((v = f(i, v.value, l)),
              v !== null &&
                ((o = a(v, o, g)),
                d === null ? (u = v) : (d.sibling = v),
                (d = v)));
          return (U && Ti(i, g), u);
        }
        for (h = r(h); !v.done; g++, v = c.next())
          ((v = m(h, i, g, v.value, l)),
            v !== null &&
              (e &&
                v.alternate !== null &&
                h.delete(v.key === null ? g : v.key),
              (o = a(v, o, g)),
              d === null ? (u = v) : (d.sibling = v),
              (d = v)));
        return (
          e &&
            h.forEach(function (e) {
              return t(i, e);
            }),
          U && Ti(i, g),
          u
        );
      }
      function b(e, r, a, c) {
        if (
          (typeof a == `object` &&
            a &&
            a.type === y &&
            a.key === null &&
            (a = a.props.children),
          typeof a == `object` && a)
        ) {
          switch (a.$$typeof) {
            case _:
              a: {
                for (var l = a.key; r !== null;) {
                  if (r.key === l) {
                    if (((l = a.type), l === y)) {
                      if (r.tag === 7) {
                        (n(e, r.sibling),
                          (c = i(r, a.props.children)),
                          (c.return = e),
                          (e = c));
                        break a;
                      }
                    } else if (
                      r.elementType === l ||
                      (typeof l == `object` &&
                        l &&
                        l.$$typeof === ne &&
                        wa(l) === r.type)
                    ) {
                      (n(e, r.sibling),
                        (c = i(r, a.props)),
                        ja(c, a),
                        (c.return = e),
                        (e = c));
                      break a;
                    }
                    n(e, r);
                    break;
                  } else t(e, r);
                  r = r.sibling;
                }
                a.type === y
                  ? ((c = ui(a.props.children, e.mode, c, a.key)),
                    (c.return = e),
                    (e = c))
                  : ((c = li(a.type, a.key, a.props, null, e.mode, c)),
                    ja(c, a),
                    (c.return = e),
                    (e = c));
              }
              return o(e);
            case v:
              a: {
                for (l = a.key; r !== null;) {
                  if (r.key === l)
                    if (
                      r.tag === 4 &&
                      r.stateNode.containerInfo === a.containerInfo &&
                      r.stateNode.implementation === a.implementation
                    ) {
                      (n(e, r.sibling),
                        (c = i(r, a.children || [])),
                        (c.return = e),
                        (e = c));
                      break a;
                    } else {
                      n(e, r);
                      break;
                    }
                  else t(e, r);
                  r = r.sibling;
                }
                ((c = pi(a, e.mode, c)), (c.return = e), (e = c));
              }
              return o(e);
            case ne:
              return ((a = wa(a)), b(e, r, a, c));
          }
          if (le(a)) return h(e, r, a, c);
          if (oe(a)) {
            if (((l = oe(a)), typeof l != `function`)) throw Error(s(150));
            return ((a = l.call(a)), g(e, r, a, c));
          }
          if (typeof a.then == `function`) return b(e, r, Aa(a), c);
          if (a.$$typeof === C) return b(e, r, Qi(e, a), c);
          Ma(e, a);
        }
        return (typeof a == `string` && a !== ``) ||
          typeof a == `number` ||
          typeof a == `bigint`
          ? ((a = `` + a),
            r !== null && r.tag === 6
              ? (n(e, r.sibling), (c = i(r, a)), (c.return = e), (e = c))
              : (n(e, r), (c = di(a, e.mode, c)), (c.return = e), (e = c)),
            o(e))
          : n(e, r);
      }
      return function (e, t, n, r) {
        try {
          ka = 0;
          var i = b(e, t, n, r);
          return ((Oa = null), i);
        } catch (t) {
          if (t === va || t === ba) throw t;
          var a = ai(29, t, null, e.mode);
          return ((a.lanes = r), (a.return = e), a);
        }
      };
    }
    var Pa = Na(!0),
      Fa = Na(!1),
      Ia = !1;
    function La(e) {
      e.updateQueue = {
        baseState: e.memoizedState,
        firstBaseUpdate: null,
        lastBaseUpdate: null,
        shared: { pending: null, lanes: 0, hiddenCallbacks: null },
        callbacks: null,
      };
    }
    function Ra(e, t) {
      ((e = e.updateQueue),
        t.updateQueue === e &&
          (t.updateQueue = {
            baseState: e.baseState,
            firstBaseUpdate: e.firstBaseUpdate,
            lastBaseUpdate: e.lastBaseUpdate,
            shared: e.shared,
            callbacks: null,
          }));
    }
    function za(e) {
      return { lane: e, tag: 0, payload: null, callback: null, next: null };
    }
    function Ba(e, t, n) {
      var r = e.updateQueue;
      if (r === null) return null;
      if (((r = r.shared), K & 2)) {
        var i = r.pending;
        return (
          i === null ? (t.next = t) : ((t.next = i.next), (i.next = t)),
          (r.pending = t),
          (t = ni(e)),
          ti(e, null, n),
          t
        );
      }
      return (Qr(e, r, t, n), ni(e));
    }
    function Va(e, t, n) {
      if (((t = t.updateQueue), t !== null && ((t = t.shared), n & 4194048))) {
        var r = t.lanes;
        ((r &= e.pendingLanes), (n |= r), (t.lanes = n), it(e, n));
      }
    }
    function Ha(e, t) {
      var n = e.updateQueue,
        r = e.alternate;
      if (r !== null && ((r = r.updateQueue), n === r)) {
        var i = null,
          a = null;
        if (((n = n.firstBaseUpdate), n !== null)) {
          do {
            var o = {
              lane: n.lane,
              tag: n.tag,
              payload: n.payload,
              callback: null,
              next: null,
            };
            (a === null ? (i = a = o) : (a = a.next = o), (n = n.next));
          } while (n !== null);
          a === null ? (i = a = t) : (a = a.next = t);
        } else i = a = t;
        ((n = {
          baseState: r.baseState,
          firstBaseUpdate: i,
          lastBaseUpdate: a,
          shared: r.shared,
          callbacks: r.callbacks,
        }),
          (e.updateQueue = n));
        return;
      }
      ((e = n.lastBaseUpdate),
        e === null ? (n.firstBaseUpdate = t) : (e.next = t),
        (n.lastBaseUpdate = t));
    }
    var Ua = !1;
    function Wa() {
      if (Ua) {
        var e = la;
        if (e !== null) throw e;
      }
    }
    function Ga(e, t, n, r) {
      Ua = !1;
      var i = e.updateQueue;
      Ia = !1;
      var a = i.firstBaseUpdate,
        o = i.lastBaseUpdate,
        s = i.shared.pending;
      if (s !== null) {
        i.shared.pending = null;
        var c = s,
          l = c.next;
        ((c.next = null), o === null ? (a = l) : (o.next = l), (o = c));
        var u = e.alternate;
        u !== null &&
          ((u = u.updateQueue),
          (s = u.lastBaseUpdate),
          s !== o &&
            (s === null ? (u.firstBaseUpdate = l) : (s.next = l),
            (u.lastBaseUpdate = c)));
      }
      if (a !== null) {
        var d = i.baseState;
        ((o = 0), (u = l = c = null), (s = a));
        do {
          var f = s.lane & -536870913,
            p = f !== s.lane;
          if (p ? (Y & f) === f : (r & f) === f) {
            (f !== 0 && f === ca && (Ua = !0),
              u !== null &&
                (u = u.next =
                  {
                    lane: 0,
                    tag: s.tag,
                    payload: s.payload,
                    callback: null,
                    next: null,
                  }));
            a: {
              var m = e,
                g = s;
              f = t;
              var _ = n;
              switch (g.tag) {
                case 1:
                  if (((m = g.payload), typeof m == `function`)) {
                    d = m.call(_, d, f);
                    break a;
                  }
                  d = m;
                  break a;
                case 3:
                  m.flags = (m.flags & -65537) | 128;
                case 0:
                  if (
                    ((m = g.payload),
                    (f = typeof m == `function` ? m.call(_, d, f) : m),
                    f == null)
                  )
                    break a;
                  d = h({}, d, f);
                  break a;
                case 2:
                  Ia = !0;
              }
            }
            ((f = s.callback),
              f !== null &&
                ((e.flags |= 64),
                p && (e.flags |= 8192),
                (p = i.callbacks),
                p === null ? (i.callbacks = [f]) : p.push(f)));
          } else
            ((p = {
              lane: f,
              tag: s.tag,
              payload: s.payload,
              callback: s.callback,
              next: null,
            }),
              u === null ? ((l = u = p), (c = d)) : (u = u.next = p),
              (o |= f));
          if (((s = s.next), s === null)) {
            if (((s = i.shared.pending), s === null)) break;
            ((p = s),
              (s = p.next),
              (p.next = null),
              (i.lastBaseUpdate = p),
              (i.shared.pending = null));
          }
        } while (1);
        (u === null && (c = d),
          (i.baseState = c),
          (i.firstBaseUpdate = l),
          (i.lastBaseUpdate = u),
          a === null && (i.shared.lanes = 0),
          (Gl |= o),
          (e.lanes = o),
          (e.memoizedState = d));
      }
    }
    function Ka(e, t) {
      if (typeof e != `function`) throw Error(s(191, e));
      e.call(t);
    }
    function qa(e, t) {
      var n = e.callbacks;
      if (n !== null)
        for (e.callbacks = null, e = 0; e < n.length; e++) Ka(n[e], t);
    }
    var Ja = pe(null),
      Ya = pe(0);
    function Xa(e, t) {
      ((e = Ul), O(Ya, e), O(Ja, t), (Ul = e | t.baseLanes));
    }
    function Za() {
      (O(Ya, Ul), O(Ja, Ja.current));
    }
    function Qa() {
      ((Ul = Ya.current), me(Ja), me(Ya));
    }
    var $a = pe(null),
      eo = null;
    function to(e) {
      var t = e.alternate;
      (O(oo, oo.current & 1),
        O($a, e),
        eo === null &&
          (t === null || Ja.current !== null || t.memoizedState !== null) &&
          (eo = e));
    }
    function no(e) {
      (O(oo, oo.current), O($a, e), eo === null && (eo = e));
    }
    function ro(e) {
      e.tag === 22
        ? (O(oo, oo.current), O($a, e), eo === null && (eo = e))
        : io(e);
    }
    function io() {
      (O(oo, oo.current), O($a, $a.current));
    }
    function ao(e) {
      (me($a), eo === e && (eo = null), me(oo));
    }
    var oo = pe(0);
    function so(e) {
      for (var t = e; t !== null;) {
        if (t.tag === 13) {
          var n = t.memoizedState;
          if (n !== null && ((n = n.dehydrated), n === null || af(n) || of(n)))
            return t;
        } else if (
          t.tag === 19 &&
          (t.memoizedProps.revealOrder === `forwards` ||
            t.memoizedProps.revealOrder === `backwards` ||
            t.memoizedProps.revealOrder === `unstable_legacy-backwards` ||
            t.memoizedProps.revealOrder === `together`)
        ) {
          if (t.flags & 128) return t;
        } else if (t.child !== null) {
          ((t.child.return = t), (t = t.child));
          continue;
        }
        if (t === e) break;
        for (; t.sibling === null;) {
          if (t.return === null || t.return === e) return null;
          t = t.return;
        }
        ((t.sibling.return = t.return), (t = t.sibling));
      }
      return null;
    }
    var co = 0,
      W = null,
      G = null,
      lo = null,
      uo = !1,
      fo = !1,
      po = !1,
      mo = 0,
      ho = 0,
      go = null,
      _o = 0;
    function vo() {
      throw Error(s(321));
    }
    function yo(e, t) {
      if (t === null) return !1;
      for (var n = 0; n < t.length && n < e.length; n++)
        if (!V(e[n], t[n])) return !1;
      return !0;
    }
    function bo(e, t, n, r, i, a) {
      return (
        (co = a),
        (W = t),
        (t.memoizedState = null),
        (t.updateQueue = null),
        (t.lanes = 0),
        (E.H = e === null || e.memoizedState === null ? Ls : Rs),
        (po = !1),
        (a = n(r, i)),
        (po = !1),
        fo && (a = So(t, n, r, i)),
        xo(e),
        a
      );
    }
    function xo(e) {
      E.H = Is;
      var t = G !== null && G.next !== null;
      if (((co = 0), (lo = G = W = null), (uo = !1), (ho = 0), (go = null), t))
        throw Error(s(300));
      e === null ||
        tc ||
        ((e = e.dependencies), e !== null && Yi(e) && (tc = !0));
    }
    function So(e, t, n, r) {
      W = e;
      var i = 0;
      do {
        if ((fo && (go = null), (ho = 0), (fo = !1), 25 <= i))
          throw Error(s(301));
        if (((i += 1), (lo = G = null), e.updateQueue != null)) {
          var a = e.updateQueue;
          ((a.lastEffect = null),
            (a.events = null),
            (a.stores = null),
            a.memoCache != null && (a.memoCache.index = 0));
        }
        ((E.H = zs), (a = t(n, r)));
      } while (fo);
      return a;
    }
    function Co() {
      var e = E.H,
        t = e.useState()[0];
      return (
        (t = typeof t.then == `function` ? Ao(t) : t),
        (e = e.useState()[0]),
        (G === null ? null : G.memoizedState) !== e && (W.flags |= 1024),
        t
      );
    }
    function wo() {
      var e = mo !== 0;
      return ((mo = 0), e);
    }
    function To(e, t, n) {
      ((t.updateQueue = e.updateQueue), (t.flags &= -2053), (e.lanes &= ~n));
    }
    function Eo(e) {
      if (uo) {
        for (e = e.memoizedState; e !== null;) {
          var t = e.queue;
          (t !== null && (t.pending = null), (e = e.next));
        }
        uo = !1;
      }
      ((co = 0), (lo = G = W = null), (fo = !1), (ho = mo = 0), (go = null));
    }
    function Do() {
      var e = {
        memoizedState: null,
        baseState: null,
        baseQueue: null,
        queue: null,
        next: null,
      };
      return (
        lo === null ? (W.memoizedState = lo = e) : (lo = lo.next = e),
        lo
      );
    }
    function Oo() {
      if (G === null) {
        var e = W.alternate;
        e = e === null ? null : e.memoizedState;
      } else e = G.next;
      var t = lo === null ? W.memoizedState : lo.next;
      if (t !== null) ((lo = t), (G = e));
      else {
        if (e === null)
          throw W.alternate === null ? Error(s(467)) : Error(s(310));
        ((G = e),
          (e = {
            memoizedState: G.memoizedState,
            baseState: G.baseState,
            baseQueue: G.baseQueue,
            queue: G.queue,
            next: null,
          }),
          lo === null ? (W.memoizedState = lo = e) : (lo = lo.next = e));
      }
      return lo;
    }
    function ko() {
      return { lastEffect: null, events: null, stores: null, memoCache: null };
    }
    function Ao(e) {
      var t = ho;
      return (
        (ho += 1),
        go === null && (go = []),
        (e = Ca(go, e, t)),
        (t = W),
        (lo === null ? t.memoizedState : lo.next) === null &&
          ((t = t.alternate),
          (E.H = t === null || t.memoizedState === null ? Ls : Rs)),
        e
      );
    }
    function jo(e) {
      if (typeof e == `object` && e) {
        if (typeof e.then == `function`) return Ao(e);
        if (e.$$typeof === C) return Zi(e);
      }
      throw Error(s(438, String(e)));
    }
    function Mo(e) {
      var t = null,
        n = W.updateQueue;
      if ((n !== null && (t = n.memoCache), t == null)) {
        var r = W.alternate;
        r !== null &&
          ((r = r.updateQueue),
          r !== null &&
            ((r = r.memoCache),
            r != null &&
              (t = {
                data: r.data.map(function (e) {
                  return e.slice();
                }),
                index: 0,
              })));
      }
      if (
        ((t ??= { data: [], index: 0 }),
        n === null && ((n = ko()), (W.updateQueue = n)),
        (n.memoCache = t),
        (n = t.data[t.index]),
        n === void 0)
      )
        for (n = t.data[t.index] = Array(e), r = 0; r < e; r++) n[r] = ie;
      return (t.index++, n);
    }
    function No(e, t) {
      return typeof t == `function` ? t(e) : t;
    }
    function Po(e) {
      return Fo(Oo(), G, e);
    }
    function Fo(e, t, n) {
      var r = e.queue;
      if (r === null) throw Error(s(311));
      r.lastRenderedReducer = n;
      var i = e.baseQueue,
        a = r.pending;
      if (a !== null) {
        if (i !== null) {
          var o = i.next;
          ((i.next = a.next), (a.next = o));
        }
        ((t.baseQueue = i = a), (r.pending = null));
      }
      if (((a = e.baseState), i === null)) e.memoizedState = a;
      else {
        t = i.next;
        var c = (o = null),
          l = null,
          u = t,
          d = !1;
        do {
          var f = u.lane & -536870913;
          if (f === u.lane ? (co & f) === f : (Y & f) === f) {
            var p = u.revertLane;
            if (p === 0)
              (l !== null &&
                (l = l.next =
                  {
                    lane: 0,
                    revertLane: 0,
                    gesture: null,
                    action: u.action,
                    hasEagerState: u.hasEagerState,
                    eagerState: u.eagerState,
                    next: null,
                  }),
                f === ca && (d = !0));
            else if ((co & p) === p) {
              ((u = u.next), p === ca && (d = !0));
              continue;
            } else
              ((f = {
                lane: 0,
                revertLane: u.revertLane,
                gesture: null,
                action: u.action,
                hasEagerState: u.hasEagerState,
                eagerState: u.eagerState,
                next: null,
              }),
                l === null ? ((c = l = f), (o = a)) : (l = l.next = f),
                (W.lanes |= p),
                (Gl |= p));
            ((f = u.action),
              po && n(a, f),
              (a = u.hasEagerState ? u.eagerState : n(a, f)));
          } else
            ((p = {
              lane: f,
              revertLane: u.revertLane,
              gesture: u.gesture,
              action: u.action,
              hasEagerState: u.hasEagerState,
              eagerState: u.eagerState,
              next: null,
            }),
              l === null ? ((c = l = p), (o = a)) : (l = l.next = p),
              (W.lanes |= f),
              (Gl |= f));
          u = u.next;
        } while (u !== null && u !== t);
        if (
          (l === null ? (o = a) : (l.next = c),
          !V(a, e.memoizedState) && ((tc = !0), d && ((n = la), n !== null)))
        )
          throw n;
        ((e.memoizedState = a),
          (e.baseState = o),
          (e.baseQueue = l),
          (r.lastRenderedState = a));
      }
      return (i === null && (r.lanes = 0), [e.memoizedState, r.dispatch]);
    }
    function Io(e) {
      var t = Oo(),
        n = t.queue;
      if (n === null) throw Error(s(311));
      n.lastRenderedReducer = e;
      var r = n.dispatch,
        i = n.pending,
        a = t.memoizedState;
      if (i !== null) {
        n.pending = null;
        var o = (i = i.next);
        do ((a = e(a, o.action)), (o = o.next));
        while (o !== i);
        (V(a, t.memoizedState) || (tc = !0),
          (t.memoizedState = a),
          t.baseQueue === null && (t.baseState = a),
          (n.lastRenderedState = a));
      }
      return [a, r];
    }
    function Lo(e, t, n) {
      var r = W,
        i = Oo(),
        a = U;
      if (a) {
        if (n === void 0) throw Error(s(407));
        n = n();
      } else n = t();
      var o = !V((G || i).memoizedState, n);
      if (
        (o && ((i.memoizedState = n), (tc = !0)),
        (i = i.queue),
        cs(Bo.bind(null, r, i, e), [e]),
        i.getSnapshot !== t || o || (lo !== null && lo.memoizedState.tag & 1))
      ) {
        if (
          ((r.flags |= 2048),
          rs(9, { destroy: void 0 }, zo.bind(null, r, i, n, t), null),
          q === null)
        )
          throw Error(s(349));
        a || co & 127 || Ro(r, t, n);
      }
      return n;
    }
    function Ro(e, t, n) {
      ((e.flags |= 16384),
        (e = { getSnapshot: t, value: n }),
        (t = W.updateQueue),
        t === null
          ? ((t = ko()), (W.updateQueue = t), (t.stores = [e]))
          : ((n = t.stores), n === null ? (t.stores = [e]) : n.push(e)));
    }
    function zo(e, t, n, r) {
      ((t.value = n), (t.getSnapshot = r), Vo(t) && Ho(e));
    }
    function Bo(e, t, n) {
      return n(function () {
        Vo(t) && Ho(e);
      });
    }
    function Vo(e) {
      var t = e.getSnapshot;
      e = e.value;
      try {
        var n = t();
        return !V(e, n);
      } catch {
        return !0;
      }
    }
    function Ho(e) {
      var t = ei(e, 2);
      t !== null && hu(t, e, 2);
    }
    function Uo(e) {
      var t = Do();
      if (typeof e == `function`) {
        var n = e;
        if (((e = n()), po)) {
          Ke(!0);
          try {
            n();
          } finally {
            Ke(!1);
          }
        }
      }
      return (
        (t.memoizedState = t.baseState = e),
        (t.queue = {
          pending: null,
          lanes: 0,
          dispatch: null,
          lastRenderedReducer: No,
          lastRenderedState: e,
        }),
        t
      );
    }
    function Wo(e, t, n, r) {
      return ((e.baseState = n), Fo(e, G, typeof r == `function` ? r : No));
    }
    function Go(e, t, n, r, i) {
      if (Ns(e)) throw Error(s(485));
      if (((e = t.action), e !== null)) {
        var a = {
          payload: i,
          action: e,
          next: null,
          isTransition: !0,
          status: `pending`,
          value: null,
          reason: null,
          listeners: [],
          then: function (e) {
            a.listeners.push(e);
          },
        };
        (E.T === null ? (a.isTransition = !1) : n(!0),
          r(a),
          (n = t.pending),
          n === null
            ? ((a.next = t.pending = a), Ko(t, a))
            : ((a.next = n.next), (t.pending = n.next = a)));
      }
    }
    function Ko(e, t) {
      var n = t.action,
        r = t.payload,
        i = e.state;
      if (t.isTransition) {
        var a = E.T,
          o = {};
        E.T = o;
        try {
          var s = n(i, r),
            c = E.S;
          (c !== null && c(o, s), qo(e, t, s));
        } catch (n) {
          Yo(e, t, n);
        } finally {
          (a !== null && o.types !== null && (a.types = o.types), (E.T = a));
        }
      } else
        try {
          ((a = n(i, r)), qo(e, t, a));
        } catch (n) {
          Yo(e, t, n);
        }
    }
    function qo(e, t, n) {
      typeof n == `object` && n && typeof n.then == `function`
        ? n.then(
            function (n) {
              Jo(e, t, n);
            },
            function (n) {
              return Yo(e, t, n);
            },
          )
        : Jo(e, t, n);
    }
    function Jo(e, t, n) {
      ((t.status = `fulfilled`),
        (t.value = n),
        Xo(t),
        (e.state = n),
        (t = e.pending),
        t !== null &&
          ((n = t.next),
          n === t
            ? (e.pending = null)
            : ((n = n.next), (t.next = n), Ko(e, n))));
    }
    function Yo(e, t, n) {
      var r = e.pending;
      if (((e.pending = null), r !== null)) {
        r = r.next;
        do ((t.status = `rejected`), (t.reason = n), Xo(t), (t = t.next));
        while (t !== r);
      }
      e.action = null;
    }
    function Xo(e) {
      e = e.listeners;
      for (var t = 0; t < e.length; t++) (0, e[t])();
    }
    function Zo(e, t) {
      return t;
    }
    function Qo(e, t) {
      if (U) {
        var n = q.formState;
        if (n !== null) {
          a: {
            var r = W;
            if (U) {
              if (H) {
                b: {
                  for (var i = H, a = Mi; i.nodeType !== 8;) {
                    if (!a) {
                      i = null;
                      break b;
                    }
                    if (((i = cf(i.nextSibling)), i === null)) {
                      i = null;
                      break b;
                    }
                  }
                  ((a = i.data), (i = a === `F!` || a === `F` ? i : null));
                }
                if (i) {
                  ((H = cf(i.nextSibling)), (r = i.data === `F!`));
                  break a;
                }
              }
              Pi(r);
            }
            r = !1;
          }
          r && (t = n[0]);
        }
      }
      return (
        (n = Do()),
        (n.memoizedState = n.baseState = t),
        (r = {
          pending: null,
          lanes: 0,
          dispatch: null,
          lastRenderedReducer: Zo,
          lastRenderedState: t,
        }),
        (n.queue = r),
        (n = As.bind(null, W, r)),
        (r.dispatch = n),
        (r = Uo(!1)),
        (a = Ms.bind(null, W, !1, r.queue)),
        (r = Do()),
        (i = { state: t, dispatch: null, action: e, pending: null }),
        (r.queue = i),
        (n = Go.bind(null, W, i, a, n)),
        (i.dispatch = n),
        (r.memoizedState = e),
        [t, n, !1]
      );
    }
    function $o(e) {
      return es(Oo(), G, e);
    }
    function es(e, t, n) {
      if (
        ((t = Fo(e, t, Zo)[0]),
        (e = Po(No)[0]),
        typeof t == `object` && t && typeof t.then == `function`)
      )
        try {
          var r = Ao(t);
        } catch (e) {
          throw e === va ? ba : e;
        }
      else r = t;
      t = Oo();
      var i = t.queue,
        a = i.dispatch;
      return (
        n !== t.memoizedState &&
          ((W.flags |= 2048),
          rs(9, { destroy: void 0 }, ts.bind(null, i, n), null)),
        [r, a, e]
      );
    }
    function ts(e, t) {
      e.action = t;
    }
    function ns(e) {
      var t = Oo(),
        n = G;
      if (n !== null) return es(t, n, e);
      (Oo(), (t = t.memoizedState), (n = Oo()));
      var r = n.queue.dispatch;
      return ((n.memoizedState = e), [t, r, !1]);
    }
    function rs(e, t, n, r) {
      return (
        (e = { tag: e, create: n, deps: r, inst: t, next: null }),
        (t = W.updateQueue),
        t === null && ((t = ko()), (W.updateQueue = t)),
        (n = t.lastEffect),
        n === null
          ? (t.lastEffect = e.next = e)
          : ((r = n.next), (n.next = e), (e.next = r), (t.lastEffect = e)),
        e
      );
    }
    function is() {
      return Oo().memoizedState;
    }
    function as(e, t, n, r) {
      var i = Do();
      ((W.flags |= e),
        (i.memoizedState = rs(
          1 | t,
          { destroy: void 0 },
          n,
          r === void 0 ? null : r,
        )));
    }
    function os(e, t, n, r) {
      var i = Oo();
      r = r === void 0 ? null : r;
      var a = i.memoizedState.inst;
      G !== null && r !== null && yo(r, G.memoizedState.deps)
        ? (i.memoizedState = rs(t, a, n, r))
        : ((W.flags |= e), (i.memoizedState = rs(1 | t, a, n, r)));
    }
    function ss(e, t) {
      as(8390656, 8, e, t);
    }
    function cs(e, t) {
      os(2048, 8, e, t);
    }
    function ls(e) {
      W.flags |= 4;
      var t = W.updateQueue;
      if (t === null) ((t = ko()), (W.updateQueue = t), (t.events = [e]));
      else {
        var n = t.events;
        n === null ? (t.events = [e]) : n.push(e);
      }
    }
    function us(e) {
      var t = Oo().memoizedState;
      return (
        ls({ ref: t, nextImpl: e }),
        function () {
          if (K & 2) throw Error(s(440));
          return t.impl.apply(void 0, arguments);
        }
      );
    }
    function ds(e, t) {
      return os(4, 2, e, t);
    }
    function fs(e, t) {
      return os(4, 4, e, t);
    }
    function ps(e, t) {
      if (typeof t == `function`) {
        e = e();
        var n = t(e);
        return function () {
          typeof n == `function` ? n() : t(null);
        };
      }
      if (t != null)
        return (
          (e = e()),
          (t.current = e),
          function () {
            t.current = null;
          }
        );
    }
    function ms(e, t, n) {
      ((n = n == null ? null : n.concat([e])),
        os(4, 4, ps.bind(null, t, e), n));
    }
    function hs() {}
    function gs(e, t) {
      var n = Oo();
      t = t === void 0 ? null : t;
      var r = n.memoizedState;
      return t !== null && yo(t, r[1]) ? r[0] : ((n.memoizedState = [e, t]), e);
    }
    function _s(e, t) {
      var n = Oo();
      t = t === void 0 ? null : t;
      var r = n.memoizedState;
      if (t !== null && yo(t, r[1])) return r[0];
      if (((r = e()), po)) {
        Ke(!0);
        try {
          e();
        } finally {
          Ke(!1);
        }
      }
      return ((n.memoizedState = [r, t]), r);
    }
    function vs(e, t, n) {
      return n === void 0 || (co & 1073741824 && !(Y & 261930))
        ? (e.memoizedState = t)
        : ((e.memoizedState = n), (e = mu()), (W.lanes |= e), (Gl |= e), n);
    }
    function ys(e, t, n, r) {
      return V(n, t)
        ? n
        : Ja.current === null
          ? !(co & 42) || (co & 1073741824 && !(Y & 261930))
            ? ((tc = !0), (e.memoizedState = n))
            : ((e = mu()), (W.lanes |= e), (Gl |= e), t)
          : ((e = vs(e, n, r)), V(e, t) || (tc = !0), e);
    }
    function bs(e, t, n, r, i) {
      var a = D.p;
      D.p = a !== 0 && 8 > a ? a : 8;
      var o = E.T,
        s = {};
      ((E.T = s), Ms(e, !1, t, n));
      try {
        var c = i(),
          l = E.S;
        (l !== null && l(s, c),
          typeof c == `object` && c && typeof c.then == `function`
            ? js(e, t, fa(c, r), pu(e))
            : js(e, t, r, pu(e)));
      } catch (n) {
        js(e, t, { then: function () {}, status: `rejected`, reason: n }, pu());
      } finally {
        ((D.p = a),
          o !== null && s.types !== null && (o.types = s.types),
          (E.T = o));
      }
    }
    function xs() {}
    function Ss(e, t, n, r) {
      if (e.tag !== 5) throw Error(s(476));
      var i = Cs(e).queue;
      bs(
        e,
        i,
        t,
        ue,
        n === null
          ? xs
          : function () {
              return (ws(e), n(r));
            },
      );
    }
    function Cs(e) {
      var t = e.memoizedState;
      if (t !== null) return t;
      t = {
        memoizedState: ue,
        baseState: ue,
        baseQueue: null,
        queue: {
          pending: null,
          lanes: 0,
          dispatch: null,
          lastRenderedReducer: No,
          lastRenderedState: ue,
        },
        next: null,
      };
      var n = {};
      return (
        (t.next = {
          memoizedState: n,
          baseState: n,
          baseQueue: null,
          queue: {
            pending: null,
            lanes: 0,
            dispatch: null,
            lastRenderedReducer: No,
            lastRenderedState: n,
          },
          next: null,
        }),
        (e.memoizedState = t),
        (e = e.alternate),
        e !== null && (e.memoizedState = t),
        t
      );
    }
    function ws(e) {
      var t = Cs(e);
      (t.next === null && (t = e.alternate.memoizedState),
        js(e, t.next.queue, {}, pu()));
    }
    function Ts() {
      return Zi(Qf);
    }
    function Es() {
      return Oo().memoizedState;
    }
    function Ds() {
      return Oo().memoizedState;
    }
    function Os(e) {
      for (var t = e.return; t !== null;) {
        switch (t.tag) {
          case 24:
          case 3:
            var n = pu();
            e = za(n);
            var r = Ba(t, e, n);
            (r !== null && (hu(r, t, n), Va(r, t, n)),
              (t = { cache: ia() }),
              (e.payload = t));
            return;
        }
        t = t.return;
      }
    }
    function ks(e, t, n) {
      var r = pu();
      ((n = {
        lane: r,
        revertLane: 0,
        gesture: null,
        action: n,
        hasEagerState: !1,
        eagerState: null,
        next: null,
      }),
        Ns(e)
          ? Ps(t, n)
          : ((n = $r(e, t, n, r)), n !== null && (hu(n, e, r), Fs(n, t, r))));
    }
    function As(e, t, n) {
      js(e, t, n, pu());
    }
    function js(e, t, n, r) {
      var i = {
        lane: r,
        revertLane: 0,
        gesture: null,
        action: n,
        hasEagerState: !1,
        eagerState: null,
        next: null,
      };
      if (Ns(e)) Ps(t, i);
      else {
        var a = e.alternate;
        if (
          e.lanes === 0 &&
          (a === null || a.lanes === 0) &&
          ((a = t.lastRenderedReducer), a !== null)
        )
          try {
            var o = t.lastRenderedState,
              s = a(o, n);
            if (((i.hasEagerState = !0), (i.eagerState = s), V(s, o)))
              return (Qr(e, t, i, 0), q === null && Zr(), !1);
          } catch {}
        if (((n = $r(e, t, i, r)), n !== null))
          return (hu(n, e, r), Fs(n, t, r), !0);
      }
      return !1;
    }
    function Ms(e, t, n, r) {
      if (
        ((r = {
          lane: 2,
          revertLane: dd(),
          gesture: null,
          action: r,
          hasEagerState: !1,
          eagerState: null,
          next: null,
        }),
        Ns(e))
      ) {
        if (t) throw Error(s(479));
      } else ((t = $r(e, n, r, 2)), t !== null && hu(t, e, 2));
    }
    function Ns(e) {
      var t = e.alternate;
      return e === W || (t !== null && t === W);
    }
    function Ps(e, t) {
      fo = uo = !0;
      var n = e.pending;
      (n === null ? (t.next = t) : ((t.next = n.next), (n.next = t)),
        (e.pending = t));
    }
    function Fs(e, t, n) {
      if (n & 4194048) {
        var r = t.lanes;
        ((r &= e.pendingLanes), (n |= r), (t.lanes = n), it(e, n));
      }
    }
    var Is = {
      readContext: Zi,
      use: jo,
      useCallback: vo,
      useContext: vo,
      useEffect: vo,
      useImperativeHandle: vo,
      useLayoutEffect: vo,
      useInsertionEffect: vo,
      useMemo: vo,
      useReducer: vo,
      useRef: vo,
      useState: vo,
      useDebugValue: vo,
      useDeferredValue: vo,
      useTransition: vo,
      useSyncExternalStore: vo,
      useId: vo,
      useHostTransitionStatus: vo,
      useFormState: vo,
      useActionState: vo,
      useOptimistic: vo,
      useMemoCache: vo,
      useCacheRefresh: vo,
    };
    Is.useEffectEvent = vo;
    var Ls = {
        readContext: Zi,
        use: jo,
        useCallback: function (e, t) {
          return ((Do().memoizedState = [e, t === void 0 ? null : t]), e);
        },
        useContext: Zi,
        useEffect: ss,
        useImperativeHandle: function (e, t, n) {
          ((n = n == null ? null : n.concat([e])),
            as(4194308, 4, ps.bind(null, t, e), n));
        },
        useLayoutEffect: function (e, t) {
          return as(4194308, 4, e, t);
        },
        useInsertionEffect: function (e, t) {
          as(4, 2, e, t);
        },
        useMemo: function (e, t) {
          var n = Do();
          t = t === void 0 ? null : t;
          var r = e();
          if (po) {
            Ke(!0);
            try {
              e();
            } finally {
              Ke(!1);
            }
          }
          return ((n.memoizedState = [r, t]), r);
        },
        useReducer: function (e, t, n) {
          var r = Do();
          if (n !== void 0) {
            var i = n(t);
            if (po) {
              Ke(!0);
              try {
                n(t);
              } finally {
                Ke(!1);
              }
            }
          } else i = t;
          return (
            (r.memoizedState = r.baseState = i),
            (e = {
              pending: null,
              lanes: 0,
              dispatch: null,
              lastRenderedReducer: e,
              lastRenderedState: i,
            }),
            (r.queue = e),
            (e = e.dispatch = ks.bind(null, W, e)),
            [r.memoizedState, e]
          );
        },
        useRef: function (e) {
          var t = Do();
          return ((e = { current: e }), (t.memoizedState = e));
        },
        useState: function (e) {
          e = Uo(e);
          var t = e.queue,
            n = As.bind(null, W, t);
          return ((t.dispatch = n), [e.memoizedState, n]);
        },
        useDebugValue: hs,
        useDeferredValue: function (e, t) {
          return vs(Do(), e, t);
        },
        useTransition: function () {
          var e = Uo(!1);
          return (
            (e = bs.bind(null, W, e.queue, !0, !1)),
            (Do().memoizedState = e),
            [!1, e]
          );
        },
        useSyncExternalStore: function (e, t, n) {
          var r = W,
            i = Do();
          if (U) {
            if (n === void 0) throw Error(s(407));
            n = n();
          } else {
            if (((n = t()), q === null)) throw Error(s(349));
            Y & 127 || Ro(r, t, n);
          }
          i.memoizedState = n;
          var a = { value: n, getSnapshot: t };
          return (
            (i.queue = a),
            ss(Bo.bind(null, r, a, e), [e]),
            (r.flags |= 2048),
            rs(9, { destroy: void 0 }, zo.bind(null, r, a, n, t), null),
            n
          );
        },
        useId: function () {
          var e = Do(),
            t = q.identifierPrefix;
          if (U) {
            var n = wi,
              r = Ci;
            ((n = (r & ~(1 << (32 - qe(r) - 1))).toString(32) + n),
              (t = `_` + t + `R_` + n),
              (n = mo++),
              0 < n && (t += `H` + n.toString(32)),
              (t += `_`));
          } else ((n = _o++), (t = `_` + t + `r_` + n.toString(32) + `_`));
          return (e.memoizedState = t);
        },
        useHostTransitionStatus: Ts,
        useFormState: Qo,
        useActionState: Qo,
        useOptimistic: function (e) {
          var t = Do();
          t.memoizedState = t.baseState = e;
          var n = {
            pending: null,
            lanes: 0,
            dispatch: null,
            lastRenderedReducer: null,
            lastRenderedState: null,
          };
          return (
            (t.queue = n),
            (t = Ms.bind(null, W, !0, n)),
            (n.dispatch = t),
            [e, t]
          );
        },
        useMemoCache: Mo,
        useCacheRefresh: function () {
          return (Do().memoizedState = Os.bind(null, W));
        },
        useEffectEvent: function (e) {
          var t = Do(),
            n = { impl: e };
          return (
            (t.memoizedState = n),
            function () {
              if (K & 2) throw Error(s(440));
              return n.impl.apply(void 0, arguments);
            }
          );
        },
      },
      Rs = {
        readContext: Zi,
        use: jo,
        useCallback: gs,
        useContext: Zi,
        useEffect: cs,
        useImperativeHandle: ms,
        useInsertionEffect: ds,
        useLayoutEffect: fs,
        useMemo: _s,
        useReducer: Po,
        useRef: is,
        useState: function () {
          return Po(No);
        },
        useDebugValue: hs,
        useDeferredValue: function (e, t) {
          return ys(Oo(), G.memoizedState, e, t);
        },
        useTransition: function () {
          var e = Po(No)[0],
            t = Oo().memoizedState;
          return [typeof e == `boolean` ? e : Ao(e), t];
        },
        useSyncExternalStore: Lo,
        useId: Es,
        useHostTransitionStatus: Ts,
        useFormState: $o,
        useActionState: $o,
        useOptimistic: function (e, t) {
          return Wo(Oo(), G, e, t);
        },
        useMemoCache: Mo,
        useCacheRefresh: Ds,
      };
    Rs.useEffectEvent = us;
    var zs = {
      readContext: Zi,
      use: jo,
      useCallback: gs,
      useContext: Zi,
      useEffect: cs,
      useImperativeHandle: ms,
      useInsertionEffect: ds,
      useLayoutEffect: fs,
      useMemo: _s,
      useReducer: Io,
      useRef: is,
      useState: function () {
        return Io(No);
      },
      useDebugValue: hs,
      useDeferredValue: function (e, t) {
        var n = Oo();
        return G === null ? vs(n, e, t) : ys(n, G.memoizedState, e, t);
      },
      useTransition: function () {
        var e = Io(No)[0],
          t = Oo().memoizedState;
        return [typeof e == `boolean` ? e : Ao(e), t];
      },
      useSyncExternalStore: Lo,
      useId: Es,
      useHostTransitionStatus: Ts,
      useFormState: ns,
      useActionState: ns,
      useOptimistic: function (e, t) {
        var n = Oo();
        return G === null
          ? ((n.baseState = e), [e, n.queue.dispatch])
          : Wo(n, G, e, t);
      },
      useMemoCache: Mo,
      useCacheRefresh: Ds,
    };
    zs.useEffectEvent = us;
    function Bs(e, t, n, r) {
      ((t = e.memoizedState),
        (n = n(r, t)),
        (n = n == null ? t : h({}, t, n)),
        (e.memoizedState = n),
        e.lanes === 0 && (e.updateQueue.baseState = n));
    }
    var Vs = {
      enqueueSetState: function (e, t, n) {
        e = e._reactInternals;
        var r = pu(),
          i = za(r);
        ((i.payload = t),
          n != null && (i.callback = n),
          (t = Ba(e, i, r)),
          t !== null && (hu(t, e, r), Va(t, e, r)));
      },
      enqueueReplaceState: function (e, t, n) {
        e = e._reactInternals;
        var r = pu(),
          i = za(r);
        ((i.tag = 1),
          (i.payload = t),
          n != null && (i.callback = n),
          (t = Ba(e, i, r)),
          t !== null && (hu(t, e, r), Va(t, e, r)));
      },
      enqueueForceUpdate: function (e, t) {
        e = e._reactInternals;
        var n = pu(),
          r = za(n);
        ((r.tag = 2),
          t != null && (r.callback = t),
          (t = Ba(e, r, n)),
          t !== null && (hu(t, e, n), Va(t, e, n)));
      },
    };
    function Hs(e, t, n, r, i, a, o) {
      return (
        (e = e.stateNode),
        typeof e.shouldComponentUpdate == `function`
          ? e.shouldComponentUpdate(r, a, o)
          : t.prototype && t.prototype.isPureReactComponent
            ? !br(n, r) || !br(i, a)
            : !0
      );
    }
    function Us(e, t, n, r) {
      ((e = t.state),
        typeof t.componentWillReceiveProps == `function` &&
          t.componentWillReceiveProps(n, r),
        typeof t.UNSAFE_componentWillReceiveProps == `function` &&
          t.UNSAFE_componentWillReceiveProps(n, r),
        t.state !== e && Vs.enqueueReplaceState(t, t.state, null));
    }
    function Ws(e, t) {
      var n = t;
      if (`ref` in t) for (var r in ((n = {}), t)) r !== `ref` && (n[r] = t[r]);
      if ((e = e.defaultProps))
        for (var i in (n === t && (n = h({}, n)), e))
          n[i] === void 0 && (n[i] = e[i]);
      return n;
    }
    function Gs(e) {
      qr(e);
    }
    function Ks(e) {
      console.error(e);
    }
    function qs(e) {
      qr(e);
    }
    function Js(e, t) {
      try {
        var n = e.onUncaughtError;
        n(t.value, { componentStack: t.stack });
      } catch (e) {
        setTimeout(function () {
          throw e;
        });
      }
    }
    function Ys(e, t, n) {
      try {
        var r = e.onCaughtError;
        r(n.value, {
          componentStack: n.stack,
          errorBoundary: t.tag === 1 ? t.stateNode : null,
        });
      } catch (e) {
        setTimeout(function () {
          throw e;
        });
      }
    }
    function Xs(e, t, n) {
      return (
        (n = za(n)),
        (n.tag = 3),
        (n.payload = { element: null }),
        (n.callback = function () {
          Js(e, t);
        }),
        n
      );
    }
    function Zs(e) {
      return ((e = za(e)), (e.tag = 3), e);
    }
    function Qs(e, t, n, r) {
      var i = n.type.getDerivedStateFromError;
      if (typeof i == `function`) {
        var a = r.value;
        ((e.payload = function () {
          return i(a);
        }),
          (e.callback = function () {
            Ys(t, n, r);
          }));
      }
      var o = n.stateNode;
      o !== null &&
        typeof o.componentDidCatch == `function` &&
        (e.callback = function () {
          (Ys(t, n, r),
            typeof i != `function` &&
              (ru === null ? (ru = new Set([this])) : ru.add(this)));
          var e = r.stack;
          this.componentDidCatch(r.value, {
            componentStack: e === null ? `` : e,
          });
        });
    }
    function $s(e, t, n, r, i) {
      if (
        ((n.flags |= 32768),
        typeof r == `object` && r && typeof r.then == `function`)
      ) {
        if (
          ((t = n.alternate),
          t !== null && Ji(t, n, i, !0),
          (n = $a.current),
          n !== null)
        ) {
          switch (n.tag) {
            case 31:
            case 13:
              return (
                eo === null
                  ? Du()
                  : n.alternate === null && Wl === 0 && (Wl = 3),
                (n.flags &= -257),
                (n.flags |= 65536),
                (n.lanes = i),
                r === xa
                  ? (n.flags |= 16384)
                  : ((t = n.updateQueue),
                    t === null ? (n.updateQueue = new Set([r])) : t.add(r),
                    Gu(e, r, i)),
                !1
              );
            case 22:
              return (
                (n.flags |= 65536),
                r === xa
                  ? (n.flags |= 16384)
                  : ((t = n.updateQueue),
                    t === null
                      ? ((t = {
                          transitions: null,
                          markerInstances: null,
                          retryQueue: new Set([r]),
                        }),
                        (n.updateQueue = t))
                      : ((n = t.retryQueue),
                        n === null ? (t.retryQueue = new Set([r])) : n.add(r)),
                    Gu(e, r, i)),
                !1
              );
          }
          throw Error(s(435, n.tag));
        }
        return (Gu(e, r, i), Du(), !1);
      }
      if (U)
        return (
          (t = $a.current),
          t === null
            ? (r !== Ni && ((t = Error(s(423), { cause: r })), Bi(hi(t, n))),
              (e = e.current.alternate),
              (e.flags |= 65536),
              (i &= -i),
              (e.lanes |= i),
              (r = hi(r, n)),
              (i = Xs(e.stateNode, r, i)),
              Ha(e, i),
              Wl !== 4 && (Wl = 2))
            : (!(t.flags & 65536) && (t.flags |= 256),
              (t.flags |= 65536),
              (t.lanes = i),
              r !== Ni && ((e = Error(s(422), { cause: r })), Bi(hi(e, n)))),
          !1
        );
      var a = Error(s(520), { cause: r });
      if (
        ((a = hi(a, n)),
        Xl === null ? (Xl = [a]) : Xl.push(a),
        Wl !== 4 && (Wl = 2),
        t === null)
      )
        return !0;
      ((r = hi(r, n)), (n = t));
      do {
        switch (n.tag) {
          case 3:
            return (
              (n.flags |= 65536),
              (e = i & -i),
              (n.lanes |= e),
              (e = Xs(n.stateNode, r, e)),
              Ha(n, e),
              !1
            );
          case 1:
            if (
              ((t = n.type),
              (a = n.stateNode),
              !(n.flags & 128) &&
                (typeof t.getDerivedStateFromError == `function` ||
                  (a !== null &&
                    typeof a.componentDidCatch == `function` &&
                    (ru === null || !ru.has(a)))))
            )
              return (
                (n.flags |= 65536),
                (i &= -i),
                (n.lanes |= i),
                (i = Zs(i)),
                Qs(i, e, n, r),
                Ha(n, i),
                !1
              );
        }
        n = n.return;
      } while (n !== null);
      return !1;
    }
    var ec = Error(s(461)),
      tc = !1;
    function nc(e, t, n, r) {
      t.child = e === null ? Fa(t, null, n, r) : Pa(t, e.child, n, r);
    }
    function rc(e, t, n, r, i) {
      n = n.render;
      var a = t.ref;
      if (`ref` in r) {
        var o = {};
        for (var s in r) s !== `ref` && (o[s] = r[s]);
      } else o = r;
      return (
        Xi(t),
        (r = bo(e, t, n, o, a, i)),
        (s = wo()),
        e !== null && !tc
          ? (To(e, t, i), Dc(e, t, i))
          : (U && s && Di(t), (t.flags |= 1), nc(e, t, r, i), t.child)
      );
    }
    function ic(e, t, n, r, i) {
      if (e === null) {
        var a = n.type;
        return typeof a == `function` &&
          !oi(a) &&
          a.defaultProps === void 0 &&
          n.compare === null
          ? ((t.tag = 15), (t.type = a), ac(e, t, a, r, i))
          : ((e = li(n.type, null, r, t, t.mode, i)),
            (e.ref = t.ref),
            (e.return = t),
            (t.child = e));
      }
      if (((a = e.child), !Oc(e, i))) {
        var o = a.memoizedProps;
        if (
          ((n = n.compare),
          (n = n === null ? br : n),
          n(o, r) && e.ref === t.ref)
        )
          return Dc(e, t, i);
      }
      return (
        (t.flags |= 1),
        (e = si(a, r)),
        (e.ref = t.ref),
        (e.return = t),
        (t.child = e)
      );
    }
    function ac(e, t, n, r, i) {
      if (e !== null) {
        var a = e.memoizedProps;
        if (br(a, r) && e.ref === t.ref)
          if (((tc = !1), (t.pendingProps = r = a), Oc(e, i)))
            e.flags & 131072 && (tc = !0);
          else return ((t.lanes = e.lanes), Dc(e, t, i));
      }
      return pc(e, t, n, r, i);
    }
    function oc(e, t, n, r) {
      var i = r.children,
        a = e === null ? null : e.memoizedState;
      if (
        (e === null &&
          t.stateNode === null &&
          (t.stateNode = {
            _visibility: 1,
            _pendingMarkers: null,
            _retryCache: null,
            _transitions: null,
          }),
        r.mode === `hidden`)
      ) {
        if (t.flags & 128) {
          if (((a = a === null ? n : a.baseLanes | n), e !== null)) {
            for (r = t.child = e.child, i = 0; r !== null;)
              ((i = i | r.lanes | r.childLanes), (r = r.sibling));
            r = i & ~a;
          } else ((r = 0), (t.child = null));
          return cc(e, t, a, n, r);
        }
        if (n & 536870912)
          ((t.memoizedState = { baseLanes: 0, cachePool: null }),
            e !== null && ga(t, a === null ? null : a.cachePool),
            a === null ? Za() : Xa(t, a),
            ro(t));
        else
          return (
            (r = t.lanes = 536870912),
            cc(e, t, a === null ? n : a.baseLanes | n, n, r)
          );
      } else
        a === null
          ? (e !== null && ga(t, null), Za(), io(t))
          : (ga(t, a.cachePool), Xa(t, a), io(t), (t.memoizedState = null));
      return (nc(e, t, i, n), t.child);
    }
    function sc(e, t) {
      return (
        (e !== null && e.tag === 22) ||
          t.stateNode !== null ||
          (t.stateNode = {
            _visibility: 1,
            _pendingMarkers: null,
            _retryCache: null,
            _transitions: null,
          }),
        t.sibling
      );
    }
    function cc(e, t, n, r, i) {
      var a = ha();
      return (
        (a = a === null ? null : { parent: ra._currentValue, pool: a }),
        (t.memoizedState = { baseLanes: n, cachePool: a }),
        e !== null && ga(t, null),
        Za(),
        ro(t),
        e !== null && Ji(e, t, r, !0),
        (t.childLanes = i),
        null
      );
    }
    function lc(e, t) {
      return (
        (t = Sc({ mode: t.mode, children: t.children }, e.mode)),
        (t.ref = e.ref),
        (e.child = t),
        (t.return = e),
        t
      );
    }
    function uc(e, t, n) {
      return (
        Pa(t, e.child, null, n),
        (e = lc(t, t.pendingProps)),
        (e.flags |= 2),
        ao(t),
        (t.memoizedState = null),
        e
      );
    }
    function dc(e, t, n) {
      var r = t.pendingProps,
        i = (t.flags & 128) != 0;
      if (((t.flags &= -129), e === null)) {
        if (U) {
          if (r.mode === `hidden`)
            return ((e = lc(t, r)), (t.lanes = 536870912), sc(null, e));
          if (
            (no(t),
            (e = H)
              ? ((e = rf(e, Mi)),
                (e = e !== null && e.data === `&` ? e : null),
                e !== null &&
                  ((t.memoizedState = {
                    dehydrated: e,
                    treeContext: Si === null ? null : { id: Ci, overflow: wi },
                    retryLane: 536870912,
                    hydrationErrors: null,
                  }),
                  (n = fi(e)),
                  (n.return = t),
                  (t.child = n),
                  (Ai = t),
                  (H = null)))
              : (e = null),
            e === null)
          )
            throw Pi(t);
          return ((t.lanes = 536870912), null);
        }
        return lc(t, r);
      }
      var a = e.memoizedState;
      if (a !== null) {
        var o = a.dehydrated;
        if ((no(t), i))
          if (t.flags & 256) ((t.flags &= -257), (t = uc(e, t, n)));
          else if (t.memoizedState !== null)
            ((t.child = e.child), (t.flags |= 128), (t = null));
          else throw Error(s(558));
        else if (
          (tc || Ji(e, t, n, !1), (i = (n & e.childLanes) !== 0), tc || i)
        ) {
          if (
            ((r = q),
            r !== null && ((o = at(r, n)), o !== 0 && o !== a.retryLane))
          )
            throw ((a.retryLane = o), ei(e, o), hu(r, e, o), ec);
          (Du(), (t = uc(e, t, n)));
        } else
          ((e = a.treeContext),
            (H = cf(o.nextSibling)),
            (Ai = t),
            (U = !0),
            (ji = null),
            (Mi = !1),
            e !== null && ki(t, e),
            (t = lc(t, r)),
            (t.flags |= 4096));
        return t;
      }
      return (
        (e = si(e.child, { mode: r.mode, children: r.children })),
        (e.ref = t.ref),
        (t.child = e),
        (e.return = t),
        e
      );
    }
    function fc(e, t) {
      var n = t.ref;
      if (n === null) e !== null && e.ref !== null && (t.flags |= 4194816);
      else {
        if (typeof n != `function` && typeof n != `object`) throw Error(s(284));
        (e === null || e.ref !== n) && (t.flags |= 4194816);
      }
    }
    function pc(e, t, n, r, i) {
      return (
        Xi(t),
        (n = bo(e, t, n, r, void 0, i)),
        (r = wo()),
        e !== null && !tc
          ? (To(e, t, i), Dc(e, t, i))
          : (U && r && Di(t), (t.flags |= 1), nc(e, t, n, i), t.child)
      );
    }
    function mc(e, t, n, r, i, a) {
      return (
        Xi(t),
        (t.updateQueue = null),
        (n = So(t, r, n, i)),
        xo(e),
        (r = wo()),
        e !== null && !tc
          ? (To(e, t, a), Dc(e, t, a))
          : (U && r && Di(t), (t.flags |= 1), nc(e, t, n, a), t.child)
      );
    }
    function hc(e, t, n, r, i) {
      if ((Xi(t), t.stateNode === null)) {
        var a = ri,
          o = n.contextType;
        (typeof o == `object` && o && (a = Zi(o)),
          (a = new n(r, a)),
          (t.memoizedState =
            a.state !== null && a.state !== void 0 ? a.state : null),
          (a.updater = Vs),
          (t.stateNode = a),
          (a._reactInternals = t),
          (a = t.stateNode),
          (a.props = r),
          (a.state = t.memoizedState),
          (a.refs = {}),
          La(t),
          (o = n.contextType),
          (a.context = typeof o == `object` && o ? Zi(o) : ri),
          (a.state = t.memoizedState),
          (o = n.getDerivedStateFromProps),
          typeof o == `function` &&
            (Bs(t, n, o, r), (a.state = t.memoizedState)),
          typeof n.getDerivedStateFromProps == `function` ||
            typeof a.getSnapshotBeforeUpdate == `function` ||
            (typeof a.UNSAFE_componentWillMount != `function` &&
              typeof a.componentWillMount != `function`) ||
            ((o = a.state),
            typeof a.componentWillMount == `function` && a.componentWillMount(),
            typeof a.UNSAFE_componentWillMount == `function` &&
              a.UNSAFE_componentWillMount(),
            o !== a.state && Vs.enqueueReplaceState(a, a.state, null),
            Ga(t, r, a, i),
            Wa(),
            (a.state = t.memoizedState)),
          typeof a.componentDidMount == `function` && (t.flags |= 4194308),
          (r = !0));
      } else if (e === null) {
        a = t.stateNode;
        var s = t.memoizedProps,
          c = Ws(n, s);
        a.props = c;
        var l = a.context,
          u = n.contextType;
        ((o = ri), typeof u == `object` && u && (o = Zi(u)));
        var d = n.getDerivedStateFromProps;
        ((u =
          typeof d == `function` ||
          typeof a.getSnapshotBeforeUpdate == `function`),
          (s = t.pendingProps !== s),
          u ||
            (typeof a.UNSAFE_componentWillReceiveProps != `function` &&
              typeof a.componentWillReceiveProps != `function`) ||
            ((s || l !== o) && Us(t, a, r, o)),
          (Ia = !1));
        var f = t.memoizedState;
        ((a.state = f),
          Ga(t, r, a, i),
          Wa(),
          (l = t.memoizedState),
          s || f !== l || Ia
            ? (typeof d == `function` &&
                (Bs(t, n, d, r), (l = t.memoizedState)),
              (c = Ia || Hs(t, n, c, r, f, l, o))
                ? (u ||
                    (typeof a.UNSAFE_componentWillMount != `function` &&
                      typeof a.componentWillMount != `function`) ||
                    (typeof a.componentWillMount == `function` &&
                      a.componentWillMount(),
                    typeof a.UNSAFE_componentWillMount == `function` &&
                      a.UNSAFE_componentWillMount()),
                  typeof a.componentDidMount == `function` &&
                    (t.flags |= 4194308))
                : (typeof a.componentDidMount == `function` &&
                    (t.flags |= 4194308),
                  (t.memoizedProps = r),
                  (t.memoizedState = l)),
              (a.props = r),
              (a.state = l),
              (a.context = o),
              (r = c))
            : (typeof a.componentDidMount == `function` && (t.flags |= 4194308),
              (r = !1)));
      } else {
        ((a = t.stateNode),
          Ra(e, t),
          (o = t.memoizedProps),
          (u = Ws(n, o)),
          (a.props = u),
          (d = t.pendingProps),
          (f = a.context),
          (l = n.contextType),
          (c = ri),
          typeof l == `object` && l && (c = Zi(l)),
          (s = n.getDerivedStateFromProps),
          (l =
            typeof s == `function` ||
            typeof a.getSnapshotBeforeUpdate == `function`) ||
            (typeof a.UNSAFE_componentWillReceiveProps != `function` &&
              typeof a.componentWillReceiveProps != `function`) ||
            ((o !== d || f !== c) && Us(t, a, r, c)),
          (Ia = !1),
          (f = t.memoizedState),
          (a.state = f),
          Ga(t, r, a, i),
          Wa());
        var p = t.memoizedState;
        o !== d ||
        f !== p ||
        Ia ||
        (e !== null && e.dependencies !== null && Yi(e.dependencies))
          ? (typeof s == `function` && (Bs(t, n, s, r), (p = t.memoizedState)),
            (u =
              Ia ||
              Hs(t, n, u, r, f, p, c) ||
              (e !== null && e.dependencies !== null && Yi(e.dependencies)))
              ? (l ||
                  (typeof a.UNSAFE_componentWillUpdate != `function` &&
                    typeof a.componentWillUpdate != `function`) ||
                  (typeof a.componentWillUpdate == `function` &&
                    a.componentWillUpdate(r, p, c),
                  typeof a.UNSAFE_componentWillUpdate == `function` &&
                    a.UNSAFE_componentWillUpdate(r, p, c)),
                typeof a.componentDidUpdate == `function` && (t.flags |= 4),
                typeof a.getSnapshotBeforeUpdate == `function` &&
                  (t.flags |= 1024))
              : (typeof a.componentDidUpdate != `function` ||
                  (o === e.memoizedProps && f === e.memoizedState) ||
                  (t.flags |= 4),
                typeof a.getSnapshotBeforeUpdate != `function` ||
                  (o === e.memoizedProps && f === e.memoizedState) ||
                  (t.flags |= 1024),
                (t.memoizedProps = r),
                (t.memoizedState = p)),
            (a.props = r),
            (a.state = p),
            (a.context = c),
            (r = u))
          : (typeof a.componentDidUpdate != `function` ||
              (o === e.memoizedProps && f === e.memoizedState) ||
              (t.flags |= 4),
            typeof a.getSnapshotBeforeUpdate != `function` ||
              (o === e.memoizedProps && f === e.memoizedState) ||
              (t.flags |= 1024),
            (r = !1));
      }
      return (
        (a = r),
        fc(e, t),
        (r = (t.flags & 128) != 0),
        a || r
          ? ((a = t.stateNode),
            (n =
              r && typeof n.getDerivedStateFromError != `function`
                ? null
                : a.render()),
            (t.flags |= 1),
            e !== null && r
              ? ((t.child = Pa(t, e.child, null, i)),
                (t.child = Pa(t, null, n, i)))
              : nc(e, t, n, i),
            (t.memoizedState = a.state),
            (e = t.child))
          : (e = Dc(e, t, i)),
        e
      );
    }
    function gc(e, t, n, r) {
      return (Ri(), (t.flags |= 256), nc(e, t, n, r), t.child);
    }
    var _c = {
      dehydrated: null,
      treeContext: null,
      retryLane: 0,
      hydrationErrors: null,
    };
    function vc(e) {
      return { baseLanes: e, cachePool: _a() };
    }
    function yc(e, t, n) {
      return ((e = e === null ? 0 : e.childLanes & ~n), t && (e |= Jl), e);
    }
    function bc(e, t, n) {
      var r = t.pendingProps,
        i = !1,
        a = (t.flags & 128) != 0,
        o;
      if (
        ((o = a) ||
          (o =
            e !== null && e.memoizedState === null
              ? !1
              : (oo.current & 2) != 0),
        o && ((i = !0), (t.flags &= -129)),
        (o = (t.flags & 32) != 0),
        (t.flags &= -33),
        e === null)
      ) {
        if (U) {
          if (
            (i ? to(t) : io(t),
            (e = H)
              ? ((e = rf(e, Mi)),
                (e = e !== null && e.data !== `&` ? e : null),
                e !== null &&
                  ((t.memoizedState = {
                    dehydrated: e,
                    treeContext: Si === null ? null : { id: Ci, overflow: wi },
                    retryLane: 536870912,
                    hydrationErrors: null,
                  }),
                  (n = fi(e)),
                  (n.return = t),
                  (t.child = n),
                  (Ai = t),
                  (H = null)))
              : (e = null),
            e === null)
          )
            throw Pi(t);
          return (of(e) ? (t.lanes = 32) : (t.lanes = 536870912), null);
        }
        var c = r.children;
        return (
          (r = r.fallback),
          i
            ? (io(t),
              (i = t.mode),
              (c = Sc({ mode: `hidden`, children: c }, i)),
              (r = ui(r, i, n, null)),
              (c.return = t),
              (r.return = t),
              (c.sibling = r),
              (t.child = c),
              (r = t.child),
              (r.memoizedState = vc(n)),
              (r.childLanes = yc(e, o, n)),
              (t.memoizedState = _c),
              sc(null, r))
            : (to(t), xc(t, c))
        );
      }
      var l = e.memoizedState;
      if (l !== null && ((c = l.dehydrated), c !== null)) {
        if (a)
          t.flags & 256
            ? (to(t), (t.flags &= -257), (t = Cc(e, t, n)))
            : t.memoizedState === null
              ? (io(t),
                (c = r.fallback),
                (i = t.mode),
                (r = Sc({ mode: `visible`, children: r.children }, i)),
                (c = ui(c, i, n, null)),
                (c.flags |= 2),
                (r.return = t),
                (c.return = t),
                (r.sibling = c),
                (t.child = r),
                Pa(t, e.child, null, n),
                (r = t.child),
                (r.memoizedState = vc(n)),
                (r.childLanes = yc(e, o, n)),
                (t.memoizedState = _c),
                (t = sc(null, r)))
              : (io(t), (t.child = e.child), (t.flags |= 128), (t = null));
        else if ((to(t), of(c))) {
          if (((o = c.nextSibling && c.nextSibling.dataset), o)) var u = o.dgst;
          ((o = u),
            (r = Error(s(419))),
            (r.stack = ``),
            (r.digest = o),
            Bi({ value: r, source: null, stack: null }),
            (t = Cc(e, t, n)));
        } else if (
          (tc || Ji(e, t, n, !1), (o = (n & e.childLanes) !== 0), tc || o)
        ) {
          if (
            ((o = q),
            o !== null && ((r = at(o, n)), r !== 0 && r !== l.retryLane))
          )
            throw ((l.retryLane = r), ei(e, r), hu(o, e, r), ec);
          (af(c) || Du(), (t = Cc(e, t, n)));
        } else
          af(c)
            ? ((t.flags |= 192), (t.child = e.child), (t = null))
            : ((e = l.treeContext),
              (H = cf(c.nextSibling)),
              (Ai = t),
              (U = !0),
              (ji = null),
              (Mi = !1),
              e !== null && ki(t, e),
              (t = xc(t, r.children)),
              (t.flags |= 4096));
        return t;
      }
      return i
        ? (io(t),
          (c = r.fallback),
          (i = t.mode),
          (l = e.child),
          (u = l.sibling),
          (r = si(l, { mode: `hidden`, children: r.children })),
          (r.subtreeFlags = l.subtreeFlags & 65011712),
          u === null
            ? ((c = ui(c, i, n, null)), (c.flags |= 2))
            : (c = si(u, c)),
          (c.return = t),
          (r.return = t),
          (r.sibling = c),
          (t.child = r),
          sc(null, r),
          (r = t.child),
          (c = e.child.memoizedState),
          c === null
            ? (c = vc(n))
            : ((i = c.cachePool),
              i === null
                ? (i = _a())
                : ((l = ra._currentValue),
                  (i = i.parent === l ? i : { parent: l, pool: l })),
              (c = { baseLanes: c.baseLanes | n, cachePool: i })),
          (r.memoizedState = c),
          (r.childLanes = yc(e, o, n)),
          (t.memoizedState = _c),
          sc(e.child, r))
        : (to(t),
          (n = e.child),
          (e = n.sibling),
          (n = si(n, { mode: `visible`, children: r.children })),
          (n.return = t),
          (n.sibling = null),
          e !== null &&
            ((o = t.deletions),
            o === null ? ((t.deletions = [e]), (t.flags |= 16)) : o.push(e)),
          (t.child = n),
          (t.memoizedState = null),
          n);
    }
    function xc(e, t) {
      return (
        (t = Sc({ mode: `visible`, children: t }, e.mode)),
        (t.return = e),
        (e.child = t)
      );
    }
    function Sc(e, t) {
      return ((e = ai(22, e, null, t)), (e.lanes = 0), e);
    }
    function Cc(e, t, n) {
      return (
        Pa(t, e.child, null, n),
        (e = xc(t, t.pendingProps.children)),
        (e.flags |= 2),
        (t.memoizedState = null),
        e
      );
    }
    function wc(e, t, n) {
      e.lanes |= t;
      var r = e.alternate;
      (r !== null && (r.lanes |= t), Ki(e.return, t, n));
    }
    function Tc(e, t, n, r, i, a) {
      var o = e.memoizedState;
      o === null
        ? (e.memoizedState = {
            isBackwards: t,
            rendering: null,
            renderingStartTime: 0,
            last: r,
            tail: n,
            tailMode: i,
            treeForkCount: a,
          })
        : ((o.isBackwards = t),
          (o.rendering = null),
          (o.renderingStartTime = 0),
          (o.last = r),
          (o.tail = n),
          (o.tailMode = i),
          (o.treeForkCount = a));
    }
    function Ec(e, t, n) {
      var r = t.pendingProps,
        i = r.revealOrder,
        a = r.tail;
      r = r.children;
      var o = oo.current,
        s = (o & 2) != 0;
      if (
        (s ? ((o = (o & 1) | 2), (t.flags |= 128)) : (o &= 1),
        O(oo, o),
        nc(e, t, r, n),
        (r = U ? yi : 0),
        !s && e !== null && e.flags & 128)
      )
        a: for (e = t.child; e !== null;) {
          if (e.tag === 13) e.memoizedState !== null && wc(e, n, t);
          else if (e.tag === 19) wc(e, n, t);
          else if (e.child !== null) {
            ((e.child.return = e), (e = e.child));
            continue;
          }
          if (e === t) break a;
          for (; e.sibling === null;) {
            if (e.return === null || e.return === t) break a;
            e = e.return;
          }
          ((e.sibling.return = e.return), (e = e.sibling));
        }
      switch (i) {
        case `forwards`:
          for (n = t.child, i = null; n !== null;)
            ((e = n.alternate),
              e !== null && so(e) === null && (i = n),
              (n = n.sibling));
          ((n = i),
            n === null
              ? ((i = t.child), (t.child = null))
              : ((i = n.sibling), (n.sibling = null)),
            Tc(t, !1, i, n, a, r));
          break;
        case `backwards`:
        case `unstable_legacy-backwards`:
          for (n = null, i = t.child, t.child = null; i !== null;) {
            if (((e = i.alternate), e !== null && so(e) === null)) {
              t.child = i;
              break;
            }
            ((e = i.sibling), (i.sibling = n), (n = i), (i = e));
          }
          Tc(t, !0, n, null, a, r);
          break;
        case `together`:
          Tc(t, !1, null, null, void 0, r);
          break;
        default:
          t.memoizedState = null;
      }
      return t.child;
    }
    function Dc(e, t, n) {
      if (
        (e !== null && (t.dependencies = e.dependencies),
        (Gl |= t.lanes),
        (n & t.childLanes) === 0)
      )
        if (e !== null) {
          if ((Ji(e, t, n, !1), (n & t.childLanes) === 0)) return null;
        } else return null;
      if (e !== null && t.child !== e.child) throw Error(s(153));
      if (t.child !== null) {
        for (
          e = t.child, n = si(e, e.pendingProps), t.child = n, n.return = t;
          e.sibling !== null;
        )
          ((e = e.sibling),
            (n = n.sibling = si(e, e.pendingProps)),
            (n.return = t));
        n.sibling = null;
      }
      return t.child;
    }
    function Oc(e, t) {
      return (e.lanes & t) === 0
        ? ((e = e.dependencies), !!(e !== null && Yi(e)))
        : !0;
    }
    function kc(e, t, n) {
      switch (t.tag) {
        case 3:
          (ye(t, t.stateNode.containerInfo),
            Wi(t, ra, e.memoizedState.cache),
            Ri());
          break;
        case 27:
        case 5:
          xe(t);
          break;
        case 4:
          ye(t, t.stateNode.containerInfo);
          break;
        case 10:
          Wi(t, t.type, t.memoizedProps.value);
          break;
        case 31:
          if (t.memoizedState !== null) return ((t.flags |= 128), no(t), null);
          break;
        case 13:
          var r = t.memoizedState;
          if (r !== null)
            return r.dehydrated === null
              ? (n & t.child.childLanes) === 0
                ? (to(t), (e = Dc(e, t, n)), e === null ? null : e.sibling)
                : bc(e, t, n)
              : (to(t), (t.flags |= 128), null);
          to(t);
          break;
        case 19:
          var i = (e.flags & 128) != 0;
          if (
            ((r = (n & t.childLanes) !== 0),
            (r ||= (Ji(e, t, n, !1), (n & t.childLanes) !== 0)),
            i)
          ) {
            if (r) return Ec(e, t, n);
            t.flags |= 128;
          }
          if (
            ((i = t.memoizedState),
            i !== null &&
              ((i.rendering = null), (i.tail = null), (i.lastEffect = null)),
            O(oo, oo.current),
            r)
          )
            break;
          return null;
        case 22:
          return ((t.lanes = 0), oc(e, t, n, t.pendingProps));
        case 24:
          Wi(t, ra, e.memoizedState.cache);
      }
      return Dc(e, t, n);
    }
    function Ac(e, t, n) {
      if (e !== null)
        if (e.memoizedProps !== t.pendingProps) tc = !0;
        else {
          if (!Oc(e, n) && !(t.flags & 128)) return ((tc = !1), kc(e, t, n));
          tc = !!(e.flags & 131072);
        }
      else ((tc = !1), U && t.flags & 1048576 && Ei(t, yi, t.index));
      switch (((t.lanes = 0), t.tag)) {
        case 16:
          a: {
            var r = t.pendingProps;
            if (((e = wa(t.elementType)), (t.type = e), typeof e == `function`))
              oi(e)
                ? ((r = Ws(e, r)), (t.tag = 1), (t = hc(null, t, e, r, n)))
                : ((t.tag = 0), (t = pc(null, t, e, r, n)));
            else {
              if (e != null) {
                var i = e.$$typeof;
                if (i === w) {
                  ((t.tag = 11), (t = rc(null, t, e, r, n)));
                  break a;
                } else if (i === te) {
                  ((t.tag = 14), (t = ic(null, t, e, r, n)));
                  break a;
                }
              }
              throw ((t = ce(e) || e), Error(s(306, t, ``)));
            }
          }
          return t;
        case 0:
          return pc(e, t, t.type, t.pendingProps, n);
        case 1:
          return ((r = t.type), (i = Ws(r, t.pendingProps)), hc(e, t, r, i, n));
        case 3:
          a: {
            if ((ye(t, t.stateNode.containerInfo), e === null))
              throw Error(s(387));
            r = t.pendingProps;
            var a = t.memoizedState;
            ((i = a.element), Ra(e, t), Ga(t, r, null, n));
            var o = t.memoizedState;
            if (
              ((r = o.cache),
              Wi(t, ra, r),
              r !== a.cache && qi(t, [ra], n, !0),
              Wa(),
              (r = o.element),
              a.isDehydrated)
            )
              if (
                ((a = { element: r, isDehydrated: !1, cache: o.cache }),
                (t.updateQueue.baseState = a),
                (t.memoizedState = a),
                t.flags & 256)
              ) {
                t = gc(e, t, r, n);
                break a;
              } else if (r !== i) {
                ((i = hi(Error(s(424)), t)), Bi(i), (t = gc(e, t, r, n)));
                break a;
              } else {
                switch (((e = t.stateNode.containerInfo), e.nodeType)) {
                  case 9:
                    e = e.body;
                    break;
                  default:
                    e = e.nodeName === `HTML` ? e.ownerDocument.body : e;
                }
                for (
                  H = cf(e.firstChild),
                    Ai = t,
                    U = !0,
                    ji = null,
                    Mi = !0,
                    n = Fa(t, null, r, n),
                    t.child = n;
                  n;
                )
                  ((n.flags = (n.flags & -3) | 4096), (n = n.sibling));
              }
            else {
              if ((Ri(), r === i)) {
                t = Dc(e, t, n);
                break a;
              }
              nc(e, t, r, n);
            }
            t = t.child;
          }
          return t;
        case 26:
          return (
            fc(e, t),
            e === null
              ? (n = kf(t.type, null, t.pendingProps, null))
                ? (t.memoizedState = n)
                : U ||
                  ((n = t.type),
                  (e = t.pendingProps),
                  (r = Bd(_e.current).createElement(n)),
                  (r[F] = t),
                  (r[ut] = e),
                  Pd(r, n, e),
                  bt(r),
                  (t.stateNode = r))
              : (t.memoizedState = kf(
                  t.type,
                  e.memoizedProps,
                  t.pendingProps,
                  e.memoizedState,
                )),
            null
          );
        case 27:
          return (
            xe(t),
            e === null &&
              U &&
              ((r = t.stateNode = ff(t.type, t.pendingProps, _e.current)),
              (Ai = t),
              (Mi = !0),
              (i = H),
              Zd(t.type) ? ((lf = i), (H = cf(r.firstChild))) : (H = i)),
            nc(e, t, t.pendingProps.children, n),
            fc(e, t),
            e === null && (t.flags |= 4194304),
            t.child
          );
        case 5:
          return (
            e === null &&
              U &&
              ((i = r = H) &&
                ((r = tf(r, t.type, t.pendingProps, Mi)),
                r === null
                  ? (i = !1)
                  : ((t.stateNode = r),
                    (Ai = t),
                    (H = cf(r.firstChild)),
                    (Mi = !1),
                    (i = !0))),
              i || Pi(t)),
            xe(t),
            (i = t.type),
            (a = t.pendingProps),
            (o = e === null ? null : e.memoizedProps),
            (r = a.children),
            Ud(i, a) ? (r = null) : o !== null && Ud(i, o) && (t.flags |= 32),
            t.memoizedState !== null &&
              ((i = bo(e, t, Co, null, null, n)), (Qf._currentValue = i)),
            fc(e, t),
            nc(e, t, r, n),
            t.child
          );
        case 6:
          return (
            e === null &&
              U &&
              ((e = n = H) &&
                ((n = nf(n, t.pendingProps, Mi)),
                n === null
                  ? (e = !1)
                  : ((t.stateNode = n), (Ai = t), (H = null), (e = !0))),
              e || Pi(t)),
            null
          );
        case 13:
          return bc(e, t, n);
        case 4:
          return (
            ye(t, t.stateNode.containerInfo),
            (r = t.pendingProps),
            e === null ? (t.child = Pa(t, null, r, n)) : nc(e, t, r, n),
            t.child
          );
        case 11:
          return rc(e, t, t.type, t.pendingProps, n);
        case 7:
          return (nc(e, t, t.pendingProps, n), t.child);
        case 8:
          return (nc(e, t, t.pendingProps.children, n), t.child);
        case 12:
          return (nc(e, t, t.pendingProps.children, n), t.child);
        case 10:
          return (
            (r = t.pendingProps),
            Wi(t, t.type, r.value),
            nc(e, t, r.children, n),
            t.child
          );
        case 9:
          return (
            (i = t.type._context),
            (r = t.pendingProps.children),
            Xi(t),
            (i = Zi(i)),
            (r = r(i)),
            (t.flags |= 1),
            nc(e, t, r, n),
            t.child
          );
        case 14:
          return ic(e, t, t.type, t.pendingProps, n);
        case 15:
          return ac(e, t, t.type, t.pendingProps, n);
        case 19:
          return Ec(e, t, n);
        case 31:
          return dc(e, t, n);
        case 22:
          return oc(e, t, n, t.pendingProps);
        case 24:
          return (
            Xi(t),
            (r = Zi(ra)),
            e === null
              ? ((i = ha()),
                i === null &&
                  ((i = q),
                  (a = ia()),
                  (i.pooledCache = a),
                  a.refCount++,
                  a !== null && (i.pooledCacheLanes |= n),
                  (i = a)),
                (t.memoizedState = { parent: r, cache: i }),
                La(t),
                Wi(t, ra, i))
              : ((e.lanes & n) !== 0 && (Ra(e, t), Ga(t, null, null, n), Wa()),
                (i = e.memoizedState),
                (a = t.memoizedState),
                i.parent === r
                  ? ((r = a.cache),
                    Wi(t, ra, r),
                    r !== i.cache && qi(t, [ra], n, !0))
                  : ((i = { parent: r, cache: r }),
                    (t.memoizedState = i),
                    t.lanes === 0 &&
                      (t.memoizedState = t.updateQueue.baseState = i),
                    Wi(t, ra, r))),
            nc(e, t, t.pendingProps.children, n),
            t.child
          );
        case 29:
          throw t.pendingProps;
      }
      throw Error(s(156, t.tag));
    }
    function jc(e) {
      e.flags |= 4;
    }
    function Mc(e, t, n, r, i) {
      if (((t = (e.mode & 32) != 0) && (t = !1), t)) {
        if (((e.flags |= 16777216), (i & 335544128) === i))
          if (e.stateNode.complete) e.flags |= 8192;
          else if (wu()) e.flags |= 8192;
          else throw ((Ta = xa), ya);
      } else e.flags &= -16777217;
    }
    function Nc(e, t) {
      if (t.type !== `stylesheet` || t.state.loading & 4) e.flags &= -16777217;
      else if (((e.flags |= 16777216), !Wf(t)))
        if (wu()) e.flags |= 8192;
        else throw ((Ta = xa), ya);
    }
    function Pc(e, t) {
      (t !== null && (e.flags |= 4),
        e.flags & 16384 &&
          ((t = e.tag === 22 ? 536870912 : tt()), (e.lanes |= t), (Yl |= t)));
    }
    function Fc(e, t) {
      if (!U)
        switch (e.tailMode) {
          case `hidden`:
            t = e.tail;
            for (var n = null; t !== null;)
              (t.alternate !== null && (n = t), (t = t.sibling));
            n === null ? (e.tail = null) : (n.sibling = null);
            break;
          case `collapsed`:
            n = e.tail;
            for (var r = null; n !== null;)
              (n.alternate !== null && (r = n), (n = n.sibling));
            r === null
              ? t || e.tail === null
                ? (e.tail = null)
                : (e.tail.sibling = null)
              : (r.sibling = null);
        }
    }
    function Ic(e) {
      var t = e.alternate !== null && e.alternate.child === e.child,
        n = 0,
        r = 0;
      if (t)
        for (var i = e.child; i !== null;)
          ((n |= i.lanes | i.childLanes),
            (r |= i.subtreeFlags & 65011712),
            (r |= i.flags & 65011712),
            (i.return = e),
            (i = i.sibling));
      else
        for (i = e.child; i !== null;)
          ((n |= i.lanes | i.childLanes),
            (r |= i.subtreeFlags),
            (r |= i.flags),
            (i.return = e),
            (i = i.sibling));
      return ((e.subtreeFlags |= r), (e.childLanes = n), t);
    }
    function Lc(e, t, n) {
      var r = t.pendingProps;
      switch ((Oi(t), t.tag)) {
        case 16:
        case 15:
        case 0:
        case 11:
        case 7:
        case 8:
        case 12:
        case 9:
        case 14:
          return (Ic(t), null);
        case 1:
          return (Ic(t), null);
        case 3:
          return (
            (n = t.stateNode),
            (r = null),
            e !== null && (r = e.memoizedState.cache),
            t.memoizedState.cache !== r && (t.flags |= 2048),
            Gi(ra),
            be(),
            n.pendingContext &&
              ((n.context = n.pendingContext), (n.pendingContext = null)),
            (e === null || e.child === null) &&
              (Li(t)
                ? jc(t)
                : e === null ||
                  (e.memoizedState.isDehydrated && !(t.flags & 256)) ||
                  ((t.flags |= 1024), zi())),
            Ic(t),
            null
          );
        case 26:
          var i = t.type,
            a = t.memoizedState;
          return (
            e === null
              ? (jc(t),
                a === null ? (Ic(t), Mc(t, i, null, r, n)) : (Ic(t), Nc(t, a)))
              : a
                ? a === e.memoizedState
                  ? (Ic(t), (t.flags &= -16777217))
                  : (jc(t), Ic(t), Nc(t, a))
                : ((e = e.memoizedProps),
                  e !== r && jc(t),
                  Ic(t),
                  Mc(t, i, e, r, n)),
            null
          );
        case 27:
          if (
            (Se(t),
            (n = _e.current),
            (i = t.type),
            e !== null && t.stateNode != null)
          )
            e.memoizedProps !== r && jc(t);
          else {
            if (!r) {
              if (t.stateNode === null) throw Error(s(166));
              return (Ic(t), null);
            }
            ((e = he.current),
              Li(t) ? Fi(t, e) : ((e = ff(i, r, n)), (t.stateNode = e), jc(t)));
          }
          return (Ic(t), null);
        case 5:
          if ((Se(t), (i = t.type), e !== null && t.stateNode != null))
            e.memoizedProps !== r && jc(t);
          else {
            if (!r) {
              if (t.stateNode === null) throw Error(s(166));
              return (Ic(t), null);
            }
            if (((a = he.current), Li(t))) Fi(t, a);
            else {
              var o = Bd(_e.current);
              switch (a) {
                case 1:
                  a = o.createElementNS(`http://www.w3.org/2000/svg`, i);
                  break;
                case 2:
                  a = o.createElementNS(
                    `http://www.w3.org/1998/Math/MathML`,
                    i,
                  );
                  break;
                default:
                  switch (i) {
                    case `svg`:
                      a = o.createElementNS(`http://www.w3.org/2000/svg`, i);
                      break;
                    case `math`:
                      a = o.createElementNS(
                        `http://www.w3.org/1998/Math/MathML`,
                        i,
                      );
                      break;
                    case `script`:
                      ((a = o.createElement(`div`)),
                        (a.innerHTML = `<script><\/script>`),
                        (a = a.removeChild(a.firstChild)));
                      break;
                    case `select`:
                      ((a =
                        typeof r.is == `string`
                          ? o.createElement(`select`, { is: r.is })
                          : o.createElement(`select`)),
                        r.multiple
                          ? (a.multiple = !0)
                          : r.size && (a.size = r.size));
                      break;
                    default:
                      a =
                        typeof r.is == `string`
                          ? o.createElement(i, { is: r.is })
                          : o.createElement(i);
                  }
              }
              ((a[F] = t), (a[ut] = r));
              a: for (o = t.child; o !== null;) {
                if (o.tag === 5 || o.tag === 6) a.appendChild(o.stateNode);
                else if (o.tag !== 4 && o.tag !== 27 && o.child !== null) {
                  ((o.child.return = o), (o = o.child));
                  continue;
                }
                if (o === t) break a;
                for (; o.sibling === null;) {
                  if (o.return === null || o.return === t) break a;
                  o = o.return;
                }
                ((o.sibling.return = o.return), (o = o.sibling));
              }
              t.stateNode = a;
              a: switch ((Pd(a, i, r), i)) {
                case `button`:
                case `input`:
                case `select`:
                case `textarea`:
                  r = !!r.autoFocus;
                  break a;
                case `img`:
                  r = !0;
                  break a;
                default:
                  r = !1;
              }
              r && jc(t);
            }
          }
          return (
            Ic(t),
            Mc(
              t,
              t.type,
              e === null ? null : e.memoizedProps,
              t.pendingProps,
              n,
            ),
            null
          );
        case 6:
          if (e && t.stateNode != null) e.memoizedProps !== r && jc(t);
          else {
            if (typeof r != `string` && t.stateNode === null)
              throw Error(s(166));
            if (((e = _e.current), Li(t))) {
              if (
                ((e = t.stateNode),
                (n = t.memoizedProps),
                (r = null),
                (i = Ai),
                i !== null)
              )
                switch (i.tag) {
                  case 27:
                  case 5:
                    r = i.memoizedProps;
                }
              ((e[F] = t),
                (e = !!(
                  e.nodeValue === n ||
                  (r !== null && !0 === r.suppressHydrationWarning) ||
                  Md(e.nodeValue, n)
                )),
                e || Pi(t, !0));
            } else
              ((e = Bd(e).createTextNode(r)), (e[F] = t), (t.stateNode = e));
          }
          return (Ic(t), null);
        case 31:
          if (((n = t.memoizedState), e === null || e.memoizedState !== null)) {
            if (((r = Li(t)), n !== null)) {
              if (e === null) {
                if (!r) throw Error(s(318));
                if (
                  ((e = t.memoizedState),
                  (e = e === null ? null : e.dehydrated),
                  !e)
                )
                  throw Error(s(557));
                e[F] = t;
              } else
                (Ri(),
                  !(t.flags & 128) && (t.memoizedState = null),
                  (t.flags |= 4));
              (Ic(t), (e = !1));
            } else
              ((n = zi()),
                e !== null &&
                  e.memoizedState !== null &&
                  (e.memoizedState.hydrationErrors = n),
                (e = !0));
            if (!e) return t.flags & 256 ? (ao(t), t) : (ao(t), null);
            if (t.flags & 128) throw Error(s(558));
          }
          return (Ic(t), null);
        case 13:
          if (
            ((r = t.memoizedState),
            e === null ||
              (e.memoizedState !== null && e.memoizedState.dehydrated !== null))
          ) {
            if (((i = Li(t)), r !== null && r.dehydrated !== null)) {
              if (e === null) {
                if (!i) throw Error(s(318));
                if (
                  ((i = t.memoizedState),
                  (i = i === null ? null : i.dehydrated),
                  !i)
                )
                  throw Error(s(317));
                i[F] = t;
              } else
                (Ri(),
                  !(t.flags & 128) && (t.memoizedState = null),
                  (t.flags |= 4));
              (Ic(t), (i = !1));
            } else
              ((i = zi()),
                e !== null &&
                  e.memoizedState !== null &&
                  (e.memoizedState.hydrationErrors = i),
                (i = !0));
            if (!i) return t.flags & 256 ? (ao(t), t) : (ao(t), null);
          }
          return (
            ao(t),
            t.flags & 128
              ? ((t.lanes = n), t)
              : ((n = r !== null),
                (e = e !== null && e.memoizedState !== null),
                n &&
                  ((r = t.child),
                  (i = null),
                  r.alternate !== null &&
                    r.alternate.memoizedState !== null &&
                    r.alternate.memoizedState.cachePool !== null &&
                    (i = r.alternate.memoizedState.cachePool.pool),
                  (a = null),
                  r.memoizedState !== null &&
                    r.memoizedState.cachePool !== null &&
                    (a = r.memoizedState.cachePool.pool),
                  a !== i && (r.flags |= 2048)),
                n !== e && n && (t.child.flags |= 8192),
                Pc(t, t.updateQueue),
                Ic(t),
                null)
          );
        case 4:
          return (
            be(),
            e === null && Sd(t.stateNode.containerInfo),
            Ic(t),
            null
          );
        case 10:
          return (Gi(t.type), Ic(t), null);
        case 19:
          if ((me(oo), (r = t.memoizedState), r === null)) return (Ic(t), null);
          if (((i = (t.flags & 128) != 0), (a = r.rendering), a === null))
            if (i) Fc(r, !1);
            else {
              if (Wl !== 0 || (e !== null && e.flags & 128))
                for (e = t.child; e !== null;) {
                  if (((a = so(e)), a !== null)) {
                    for (
                      t.flags |= 128,
                        Fc(r, !1),
                        e = a.updateQueue,
                        t.updateQueue = e,
                        Pc(t, e),
                        t.subtreeFlags = 0,
                        e = n,
                        n = t.child;
                      n !== null;
                    )
                      (ci(n, e), (n = n.sibling));
                    return (
                      O(oo, (oo.current & 1) | 2),
                      U && Ti(t, r.treeForkCount),
                      t.child
                    );
                  }
                  e = e.sibling;
                }
              r.tail !== null &&
                Fe() > tu &&
                ((t.flags |= 128), (i = !0), Fc(r, !1), (t.lanes = 4194304));
            }
          else {
            if (!i)
              if (((e = so(a)), e !== null)) {
                if (
                  ((t.flags |= 128),
                  (i = !0),
                  (e = e.updateQueue),
                  (t.updateQueue = e),
                  Pc(t, e),
                  Fc(r, !0),
                  r.tail === null &&
                    r.tailMode === `hidden` &&
                    !a.alternate &&
                    !U)
                )
                  return (Ic(t), null);
              } else
                2 * Fe() - r.renderingStartTime > tu &&
                  n !== 536870912 &&
                  ((t.flags |= 128), (i = !0), Fc(r, !1), (t.lanes = 4194304));
            r.isBackwards
              ? ((a.sibling = t.child), (t.child = a))
              : ((e = r.last),
                e === null ? (t.child = a) : (e.sibling = a),
                (r.last = a));
          }
          return r.tail === null
            ? (Ic(t), null)
            : ((e = r.tail),
              (r.rendering = e),
              (r.tail = e.sibling),
              (r.renderingStartTime = Fe()),
              (e.sibling = null),
              (n = oo.current),
              O(oo, i ? (n & 1) | 2 : n & 1),
              U && Ti(t, r.treeForkCount),
              e);
        case 22:
        case 23:
          return (
            ao(t),
            Qa(),
            (r = t.memoizedState !== null),
            e === null
              ? r && (t.flags |= 8192)
              : (e.memoizedState !== null) !== r && (t.flags |= 8192),
            r
              ? n & 536870912 &&
                !(t.flags & 128) &&
                (Ic(t), t.subtreeFlags & 6 && (t.flags |= 8192))
              : Ic(t),
            (n = t.updateQueue),
            n !== null && Pc(t, n.retryQueue),
            (n = null),
            e !== null &&
              e.memoizedState !== null &&
              e.memoizedState.cachePool !== null &&
              (n = e.memoizedState.cachePool.pool),
            (r = null),
            t.memoizedState !== null &&
              t.memoizedState.cachePool !== null &&
              (r = t.memoizedState.cachePool.pool),
            r !== n && (t.flags |= 2048),
            e !== null && me(ma),
            null
          );
        case 24:
          return (
            (n = null),
            e !== null && (n = e.memoizedState.cache),
            t.memoizedState.cache !== n && (t.flags |= 2048),
            Gi(ra),
            Ic(t),
            null
          );
        case 25:
          return null;
        case 30:
          return null;
      }
      throw Error(s(156, t.tag));
    }
    function Rc(e, t) {
      switch ((Oi(t), t.tag)) {
        case 1:
          return (
            (e = t.flags),
            e & 65536 ? ((t.flags = (e & -65537) | 128), t) : null
          );
        case 3:
          return (
            Gi(ra),
            be(),
            (e = t.flags),
            e & 65536 && !(e & 128) ? ((t.flags = (e & -65537) | 128), t) : null
          );
        case 26:
        case 27:
        case 5:
          return (Se(t), null);
        case 31:
          if (t.memoizedState !== null) {
            if ((ao(t), t.alternate === null)) throw Error(s(340));
            Ri();
          }
          return (
            (e = t.flags),
            e & 65536 ? ((t.flags = (e & -65537) | 128), t) : null
          );
        case 13:
          if (
            (ao(t), (e = t.memoizedState), e !== null && e.dehydrated !== null)
          ) {
            if (t.alternate === null) throw Error(s(340));
            Ri();
          }
          return (
            (e = t.flags),
            e & 65536 ? ((t.flags = (e & -65537) | 128), t) : null
          );
        case 19:
          return (me(oo), null);
        case 4:
          return (be(), null);
        case 10:
          return (Gi(t.type), null);
        case 22:
        case 23:
          return (
            ao(t),
            Qa(),
            e !== null && me(ma),
            (e = t.flags),
            e & 65536 ? ((t.flags = (e & -65537) | 128), t) : null
          );
        case 24:
          return (Gi(ra), null);
        case 25:
          return null;
        default:
          return null;
      }
    }
    function zc(e, t) {
      switch ((Oi(t), t.tag)) {
        case 3:
          (Gi(ra), be());
          break;
        case 26:
        case 27:
        case 5:
          Se(t);
          break;
        case 4:
          be();
          break;
        case 31:
          t.memoizedState !== null && ao(t);
          break;
        case 13:
          ao(t);
          break;
        case 19:
          me(oo);
          break;
        case 10:
          Gi(t.type);
          break;
        case 22:
        case 23:
          (ao(t), Qa(), e !== null && me(ma));
          break;
        case 24:
          Gi(ra);
      }
    }
    function Bc(e, t) {
      try {
        var n = t.updateQueue,
          r = n === null ? null : n.lastEffect;
        if (r !== null) {
          var i = r.next;
          n = i;
          do {
            if ((n.tag & e) === e) {
              r = void 0;
              var a = n.create,
                o = n.inst;
              ((r = a()), (o.destroy = r));
            }
            n = n.next;
          } while (n !== i);
        }
      } catch (e) {
        Z(t, t.return, e);
      }
    }
    function Vc(e, t, n) {
      try {
        var r = t.updateQueue,
          i = r === null ? null : r.lastEffect;
        if (i !== null) {
          var a = i.next;
          r = a;
          do {
            if ((r.tag & e) === e) {
              var o = r.inst,
                s = o.destroy;
              if (s !== void 0) {
                ((o.destroy = void 0), (i = t));
                var c = n,
                  l = s;
                try {
                  l();
                } catch (e) {
                  Z(i, c, e);
                }
              }
            }
            r = r.next;
          } while (r !== a);
        }
      } catch (e) {
        Z(t, t.return, e);
      }
    }
    function Hc(e) {
      var t = e.updateQueue;
      if (t !== null) {
        var n = e.stateNode;
        try {
          qa(t, n);
        } catch (t) {
          Z(e, e.return, t);
        }
      }
    }
    function Uc(e, t, n) {
      ((n.props = Ws(e.type, e.memoizedProps)), (n.state = e.memoizedState));
      try {
        n.componentWillUnmount();
      } catch (n) {
        Z(e, t, n);
      }
    }
    function Wc(e, t) {
      try {
        var n = e.ref;
        if (n !== null) {
          switch (e.tag) {
            case 26:
            case 27:
            case 5:
              var r = e.stateNode;
              break;
            case 30:
              r = e.stateNode;
              break;
            default:
              r = e.stateNode;
          }
          typeof n == `function` ? (e.refCleanup = n(r)) : (n.current = r);
        }
      } catch (n) {
        Z(e, t, n);
      }
    }
    function Gc(e, t) {
      var n = e.ref,
        r = e.refCleanup;
      if (n !== null)
        if (typeof r == `function`)
          try {
            r();
          } catch (n) {
            Z(e, t, n);
          } finally {
            ((e.refCleanup = null),
              (e = e.alternate),
              e != null && (e.refCleanup = null));
          }
        else if (typeof n == `function`)
          try {
            n(null);
          } catch (n) {
            Z(e, t, n);
          }
        else n.current = null;
    }
    function Kc(e) {
      var t = e.type,
        n = e.memoizedProps,
        r = e.stateNode;
      try {
        a: switch (t) {
          case `button`:
          case `input`:
          case `select`:
          case `textarea`:
            n.autoFocus && r.focus();
            break a;
          case `img`:
            n.src ? (r.src = n.src) : n.srcSet && (r.srcset = n.srcSet);
        }
      } catch (t) {
        Z(e, e.return, t);
      }
    }
    function qc(e, t, n) {
      try {
        var r = e.stateNode;
        (Fd(r, e.type, n, t), (r[ut] = t));
      } catch (t) {
        Z(e, e.return, t);
      }
    }
    function Jc(e) {
      return (
        e.tag === 5 ||
        e.tag === 3 ||
        e.tag === 26 ||
        (e.tag === 27 && Zd(e.type)) ||
        e.tag === 4
      );
    }
    function Yc(e) {
      a: for (;;) {
        for (; e.sibling === null;) {
          if (e.return === null || Jc(e.return)) return null;
          e = e.return;
        }
        for (
          e.sibling.return = e.return, e = e.sibling;
          e.tag !== 5 && e.tag !== 6 && e.tag !== 18;
        ) {
          if (
            (e.tag === 27 && Zd(e.type)) ||
            e.flags & 2 ||
            e.child === null ||
            e.tag === 4
          )
            continue a;
          ((e.child.return = e), (e = e.child));
        }
        if (!(e.flags & 2)) return e.stateNode;
      }
    }
    function Xc(e, t, n) {
      var r = e.tag;
      if (r === 5 || r === 6)
        ((e = e.stateNode),
          t
            ? (n.nodeType === 9
                ? n.body
                : n.nodeName === `HTML`
                  ? n.ownerDocument.body
                  : n
              ).insertBefore(e, t)
            : ((t =
                n.nodeType === 9
                  ? n.body
                  : n.nodeName === `HTML`
                    ? n.ownerDocument.body
                    : n),
              t.appendChild(e),
              (n = n._reactRootContainer),
              n != null || t.onclick !== null || (t.onclick = en)));
      else if (
        r !== 4 &&
        (r === 27 && Zd(e.type) && ((n = e.stateNode), (t = null)),
        (e = e.child),
        e !== null)
      )
        for (Xc(e, t, n), e = e.sibling; e !== null;)
          (Xc(e, t, n), (e = e.sibling));
    }
    function Zc(e, t, n) {
      var r = e.tag;
      if (r === 5 || r === 6)
        ((e = e.stateNode), t ? n.insertBefore(e, t) : n.appendChild(e));
      else if (
        r !== 4 &&
        (r === 27 && Zd(e.type) && (n = e.stateNode), (e = e.child), e !== null)
      )
        for (Zc(e, t, n), e = e.sibling; e !== null;)
          (Zc(e, t, n), (e = e.sibling));
    }
    function Qc(e) {
      var t = e.stateNode,
        n = e.memoizedProps;
      try {
        for (var r = e.type, i = t.attributes; i.length;)
          t.removeAttributeNode(i[0]);
        (Pd(t, r, n), (t[F] = e), (t[ut] = n));
      } catch (t) {
        Z(e, e.return, t);
      }
    }
    var $c = !1,
      el = !1,
      tl = !1,
      nl = typeof WeakSet == `function` ? WeakSet : Set,
      rl = null;
    function il(e, t) {
      if (((e = e.containerInfo), (Rd = sp), (e = wr(e)), Tr(e))) {
        if (`selectionStart` in e)
          var n = { start: e.selectionStart, end: e.selectionEnd };
        else
          a: {
            n = ((n = e.ownerDocument) && n.defaultView) || window;
            var r = n.getSelection && n.getSelection();
            if (r && r.rangeCount !== 0) {
              n = r.anchorNode;
              var i = r.anchorOffset,
                a = r.focusNode;
              r = r.focusOffset;
              try {
                (n.nodeType, a.nodeType);
              } catch {
                n = null;
                break a;
              }
              var o = 0,
                c = -1,
                l = -1,
                u = 0,
                d = 0,
                f = e,
                p = null;
              b: for (;;) {
                for (
                  var m;
                  f !== n || (i !== 0 && f.nodeType !== 3) || (c = o + i),
                    f !== a || (r !== 0 && f.nodeType !== 3) || (l = o + r),
                    f.nodeType === 3 && (o += f.nodeValue.length),
                    (m = f.firstChild) !== null;
                )
                  ((p = f), (f = m));
                for (;;) {
                  if (f === e) break b;
                  if (
                    (p === n && ++u === i && (c = o),
                    p === a && ++d === r && (l = o),
                    (m = f.nextSibling) !== null)
                  )
                    break;
                  ((f = p), (p = f.parentNode));
                }
                f = m;
              }
              n = c === -1 || l === -1 ? null : { start: c, end: l };
            } else n = null;
          }
        n ||= { start: 0, end: 0 };
      } else n = null;
      for (
        zd = { focusedElem: e, selectionRange: n }, sp = !1, rl = t;
        rl !== null;
      )
        if (((t = rl), (e = t.child), t.subtreeFlags & 1028 && e !== null))
          ((e.return = t), (rl = e));
        else
          for (; rl !== null;) {
            switch (((t = rl), (a = t.alternate), (e = t.flags), t.tag)) {
              case 0:
                if (
                  e & 4 &&
                  ((e = t.updateQueue),
                  (e = e === null ? null : e.events),
                  e !== null)
                )
                  for (n = 0; n < e.length; n++)
                    ((i = e[n]), (i.ref.impl = i.nextImpl));
                break;
              case 11:
              case 15:
                break;
              case 1:
                if (e & 1024 && a !== null) {
                  ((e = void 0),
                    (n = t),
                    (i = a.memoizedProps),
                    (a = a.memoizedState),
                    (r = n.stateNode));
                  try {
                    var h = Ws(n.type, i);
                    ((e = r.getSnapshotBeforeUpdate(h, a)),
                      (r.__reactInternalSnapshotBeforeUpdate = e));
                  } catch (e) {
                    Z(n, n.return, e);
                  }
                }
                break;
              case 3:
                if (e & 1024) {
                  if (
                    ((e = t.stateNode.containerInfo), (n = e.nodeType), n === 9)
                  )
                    ef(e);
                  else if (n === 1)
                    switch (e.nodeName) {
                      case `HEAD`:
                      case `HTML`:
                      case `BODY`:
                        ef(e);
                        break;
                      default:
                        e.textContent = ``;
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
                if (e & 1024) throw Error(s(163));
            }
            if (((e = t.sibling), e !== null)) {
              ((e.return = t.return), (rl = e));
              break;
            }
            rl = t.return;
          }
    }
    function al(e, t, n) {
      var r = n.flags;
      switch (n.tag) {
        case 0:
        case 11:
        case 15:
          (bl(e, n), r & 4 && Bc(5, n));
          break;
        case 1:
          if ((bl(e, n), r & 4))
            if (((e = n.stateNode), t === null))
              try {
                e.componentDidMount();
              } catch (e) {
                Z(n, n.return, e);
              }
            else {
              var i = Ws(n.type, t.memoizedProps);
              t = t.memoizedState;
              try {
                e.componentDidUpdate(
                  i,
                  t,
                  e.__reactInternalSnapshotBeforeUpdate,
                );
              } catch (e) {
                Z(n, n.return, e);
              }
            }
          (r & 64 && Hc(n), r & 512 && Wc(n, n.return));
          break;
        case 3:
          if ((bl(e, n), r & 64 && ((e = n.updateQueue), e !== null))) {
            if (((t = null), n.child !== null))
              switch (n.child.tag) {
                case 27:
                case 5:
                  t = n.child.stateNode;
                  break;
                case 1:
                  t = n.child.stateNode;
              }
            try {
              qa(e, t);
            } catch (e) {
              Z(n, n.return, e);
            }
          }
          break;
        case 27:
          t === null && r & 4 && Qc(n);
        case 26:
        case 5:
          (bl(e, n), t === null && r & 4 && Kc(n), r & 512 && Wc(n, n.return));
          break;
        case 12:
          bl(e, n);
          break;
        case 31:
          (bl(e, n), r & 4 && dl(e, n));
          break;
        case 13:
          (bl(e, n),
            r & 4 && fl(e, n),
            r & 64 &&
              ((e = n.memoizedState),
              e !== null &&
                ((e = e.dehydrated),
                e !== null && ((n = Ju.bind(null, n)), sf(e, n)))));
          break;
        case 22:
          if (((r = n.memoizedState !== null || $c), !r)) {
            ((t = (t !== null && t.memoizedState !== null) || el), (i = $c));
            var a = el;
            (($c = r),
              (el = t) && !a
                ? Sl(e, n, (n.subtreeFlags & 8772) != 0)
                : bl(e, n),
              ($c = i),
              (el = a));
          }
          break;
        case 30:
          break;
        default:
          bl(e, n);
      }
    }
    function ol(e) {
      var t = e.alternate;
      (t !== null && ((e.alternate = null), ol(t)),
        (e.child = null),
        (e.deletions = null),
        (e.sibling = null),
        e.tag === 5 && ((t = e.stateNode), t !== null && ht(t)),
        (e.stateNode = null),
        (e.return = null),
        (e.dependencies = null),
        (e.memoizedProps = null),
        (e.memoizedState = null),
        (e.pendingProps = null),
        (e.stateNode = null),
        (e.updateQueue = null));
    }
    var sl = null,
      cl = !1;
    function ll(e, t, n) {
      for (n = n.child; n !== null;) (ul(e, t, n), (n = n.sibling));
    }
    function ul(e, t, n) {
      if (Ge && typeof Ge.onCommitFiberUnmount == `function`)
        try {
          Ge.onCommitFiberUnmount(We, n);
        } catch {}
      switch (n.tag) {
        case 26:
          (el || Gc(n, t),
            ll(e, t, n),
            n.memoizedState
              ? n.memoizedState.count--
              : n.stateNode &&
                ((n = n.stateNode), n.parentNode.removeChild(n)));
          break;
        case 27:
          el || Gc(n, t);
          var r = sl,
            i = cl;
          (Zd(n.type) && ((sl = n.stateNode), (cl = !1)),
            ll(e, t, n),
            pf(n.stateNode),
            (sl = r),
            (cl = i));
          break;
        case 5:
          el || Gc(n, t);
        case 6:
          if (
            ((r = sl),
            (i = cl),
            (sl = null),
            ll(e, t, n),
            (sl = r),
            (cl = i),
            sl !== null)
          )
            if (cl)
              try {
                (sl.nodeType === 9
                  ? sl.body
                  : sl.nodeName === `HTML`
                    ? sl.ownerDocument.body
                    : sl
                ).removeChild(n.stateNode);
              } catch (e) {
                Z(n, t, e);
              }
            else
              try {
                sl.removeChild(n.stateNode);
              } catch (e) {
                Z(n, t, e);
              }
          break;
        case 18:
          sl !== null &&
            (cl
              ? ((e = sl),
                Qd(
                  e.nodeType === 9
                    ? e.body
                    : e.nodeName === `HTML`
                      ? e.ownerDocument.body
                      : e,
                  n.stateNode,
                ),
                Np(e))
              : Qd(sl, n.stateNode));
          break;
        case 4:
          ((r = sl),
            (i = cl),
            (sl = n.stateNode.containerInfo),
            (cl = !0),
            ll(e, t, n),
            (sl = r),
            (cl = i));
          break;
        case 0:
        case 11:
        case 14:
        case 15:
          (Vc(2, n, t), el || Vc(4, n, t), ll(e, t, n));
          break;
        case 1:
          (el ||
            (Gc(n, t),
            (r = n.stateNode),
            typeof r.componentWillUnmount == `function` && Uc(n, t, r)),
            ll(e, t, n));
          break;
        case 21:
          ll(e, t, n);
          break;
        case 22:
          ((el = (r = el) || n.memoizedState !== null), ll(e, t, n), (el = r));
          break;
        default:
          ll(e, t, n);
      }
    }
    function dl(e, t) {
      if (
        t.memoizedState === null &&
        ((e = t.alternate), e !== null && ((e = e.memoizedState), e !== null))
      ) {
        e = e.dehydrated;
        try {
          Np(e);
        } catch (e) {
          Z(t, t.return, e);
        }
      }
    }
    function fl(e, t) {
      if (
        t.memoizedState === null &&
        ((e = t.alternate),
        e !== null &&
          ((e = e.memoizedState),
          e !== null && ((e = e.dehydrated), e !== null)))
      )
        try {
          Np(e);
        } catch (e) {
          Z(t, t.return, e);
        }
    }
    function pl(e) {
      switch (e.tag) {
        case 31:
        case 13:
        case 19:
          var t = e.stateNode;
          return (t === null && (t = e.stateNode = new nl()), t);
        case 22:
          return (
            (e = e.stateNode),
            (t = e._retryCache),
            t === null && (t = e._retryCache = new nl()),
            t
          );
        default:
          throw Error(s(435, e.tag));
      }
    }
    function ml(e, t) {
      var n = pl(e);
      t.forEach(function (t) {
        if (!n.has(t)) {
          n.add(t);
          var r = Yu.bind(null, e, t);
          t.then(r, r);
        }
      });
    }
    function hl(e, t) {
      var n = t.deletions;
      if (n !== null)
        for (var r = 0; r < n.length; r++) {
          var i = n[r],
            a = e,
            o = t,
            c = o;
          a: for (; c !== null;) {
            switch (c.tag) {
              case 27:
                if (Zd(c.type)) {
                  ((sl = c.stateNode), (cl = !1));
                  break a;
                }
                break;
              case 5:
                ((sl = c.stateNode), (cl = !1));
                break a;
              case 3:
              case 4:
                ((sl = c.stateNode.containerInfo), (cl = !0));
                break a;
            }
            c = c.return;
          }
          if (sl === null) throw Error(s(160));
          (ul(a, o, i),
            (sl = null),
            (cl = !1),
            (a = i.alternate),
            a !== null && (a.return = null),
            (i.return = null));
        }
      if (t.subtreeFlags & 13886)
        for (t = t.child; t !== null;) (_l(t, e), (t = t.sibling));
    }
    var gl = null;
    function _l(e, t) {
      var n = e.alternate,
        r = e.flags;
      switch (e.tag) {
        case 0:
        case 11:
        case 14:
        case 15:
          (hl(t, e),
            vl(e),
            r & 4 && (Vc(3, e, e.return), Bc(3, e), Vc(5, e, e.return)));
          break;
        case 1:
          (hl(t, e),
            vl(e),
            r & 512 && (el || n === null || Gc(n, n.return)),
            r & 64 &&
              $c &&
              ((e = e.updateQueue),
              e !== null &&
                ((r = e.callbacks),
                r !== null &&
                  ((n = e.shared.hiddenCallbacks),
                  (e.shared.hiddenCallbacks = n === null ? r : n.concat(r))))));
          break;
        case 26:
          var i = gl;
          if (
            (hl(t, e),
            vl(e),
            r & 512 && (el || n === null || Gc(n, n.return)),
            r & 4)
          ) {
            var a = n === null ? null : n.memoizedState;
            if (((r = e.memoizedState), n === null))
              if (r === null)
                if (e.stateNode === null) {
                  a: {
                    ((r = e.type),
                      (n = e.memoizedProps),
                      (i = i.ownerDocument || i));
                    b: switch (r) {
                      case `title`:
                        ((a = i.getElementsByTagName(`title`)[0]),
                          (!a ||
                            a[mt] ||
                            a[F] ||
                            a.namespaceURI === `http://www.w3.org/2000/svg` ||
                            a.hasAttribute(`itemprop`)) &&
                            ((a = i.createElement(r)),
                            i.head.insertBefore(
                              a,
                              i.querySelector(`head > title`),
                            )),
                          Pd(a, r, n),
                          (a[F] = e),
                          bt(a),
                          (r = a));
                        break a;
                      case `link`:
                        var o = Vf(`link`, `href`, i).get(r + (n.href || ``));
                        if (o) {
                          for (var c = 0; c < o.length; c++)
                            if (
                              ((a = o[c]),
                              a.getAttribute(`href`) ===
                                (n.href == null || n.href === ``
                                  ? null
                                  : n.href) &&
                                a.getAttribute(`rel`) ===
                                  (n.rel == null ? null : n.rel) &&
                                a.getAttribute(`title`) ===
                                  (n.title == null ? null : n.title) &&
                                a.getAttribute(`crossorigin`) ===
                                  (n.crossOrigin == null
                                    ? null
                                    : n.crossOrigin))
                            ) {
                              o.splice(c, 1);
                              break b;
                            }
                        }
                        ((a = i.createElement(r)),
                          Pd(a, r, n),
                          i.head.appendChild(a));
                        break;
                      case `meta`:
                        if (
                          (o = Vf(`meta`, `content`, i).get(
                            r + (n.content || ``),
                          ))
                        ) {
                          for (c = 0; c < o.length; c++)
                            if (
                              ((a = o[c]),
                              a.getAttribute(`content`) ===
                                (n.content == null ? null : `` + n.content) &&
                                a.getAttribute(`name`) ===
                                  (n.name == null ? null : n.name) &&
                                a.getAttribute(`property`) ===
                                  (n.property == null ? null : n.property) &&
                                a.getAttribute(`http-equiv`) ===
                                  (n.httpEquiv == null ? null : n.httpEquiv) &&
                                a.getAttribute(`charset`) ===
                                  (n.charSet == null ? null : n.charSet))
                            ) {
                              o.splice(c, 1);
                              break b;
                            }
                        }
                        ((a = i.createElement(r)),
                          Pd(a, r, n),
                          i.head.appendChild(a));
                        break;
                      default:
                        throw Error(s(468, r));
                    }
                    ((a[F] = e), bt(a), (r = a));
                  }
                  e.stateNode = r;
                } else Hf(i, e.type, e.stateNode);
              else e.stateNode = If(i, r, e.memoizedProps);
            else
              a === r
                ? r === null &&
                  e.stateNode !== null &&
                  qc(e, e.memoizedProps, n.memoizedProps)
                : (a === null
                    ? n.stateNode !== null &&
                      ((n = n.stateNode), n.parentNode.removeChild(n))
                    : a.count--,
                  r === null
                    ? Hf(i, e.type, e.stateNode)
                    : If(i, r, e.memoizedProps));
          }
          break;
        case 27:
          (hl(t, e),
            vl(e),
            r & 512 && (el || n === null || Gc(n, n.return)),
            n !== null && r & 4 && qc(e, e.memoizedProps, n.memoizedProps));
          break;
        case 5:
          if (
            (hl(t, e),
            vl(e),
            r & 512 && (el || n === null || Gc(n, n.return)),
            e.flags & 32)
          ) {
            i = e.stateNode;
            try {
              Kt(i, ``);
            } catch (t) {
              Z(e, e.return, t);
            }
          }
          (r & 4 &&
            e.stateNode != null &&
            ((i = e.memoizedProps), qc(e, i, n === null ? i : n.memoizedProps)),
            r & 1024 && (tl = !0));
          break;
        case 6:
          if ((hl(t, e), vl(e), r & 4)) {
            if (e.stateNode === null) throw Error(s(162));
            ((r = e.memoizedProps), (n = e.stateNode));
            try {
              n.nodeValue = r;
            } catch (t) {
              Z(e, e.return, t);
            }
          }
          break;
        case 3:
          if (
            ((Bf = null),
            (i = gl),
            (gl = gf(t.containerInfo)),
            hl(t, e),
            (gl = i),
            vl(e),
            r & 4 && n !== null && n.memoizedState.isDehydrated)
          )
            try {
              Np(t.containerInfo);
            } catch (t) {
              Z(e, e.return, t);
            }
          tl && ((tl = !1), yl(e));
          break;
        case 4:
          ((r = gl),
            (gl = gf(e.stateNode.containerInfo)),
            hl(t, e),
            vl(e),
            (gl = r));
          break;
        case 12:
          (hl(t, e), vl(e));
          break;
        case 31:
          (hl(t, e),
            vl(e),
            r & 4 &&
              ((r = e.updateQueue),
              r !== null && ((e.updateQueue = null), ml(e, r))));
          break;
        case 13:
          (hl(t, e),
            vl(e),
            e.child.flags & 8192 &&
              (e.memoizedState !== null) !=
                (n !== null && n.memoizedState !== null) &&
              ($l = Fe()),
            r & 4 &&
              ((r = e.updateQueue),
              r !== null && ((e.updateQueue = null), ml(e, r))));
          break;
        case 22:
          i = e.memoizedState !== null;
          var l = n !== null && n.memoizedState !== null,
            u = $c,
            d = el;
          if (
            (($c = u || i),
            (el = d || l),
            hl(t, e),
            (el = d),
            ($c = u),
            vl(e),
            r & 8192)
          )
            a: for (
              t = e.stateNode,
                t._visibility = i ? t._visibility & -2 : t._visibility | 1,
                i && (n === null || l || $c || el || xl(e)),
                n = null,
                t = e;
              ;
            ) {
              if (t.tag === 5 || t.tag === 26) {
                if (n === null) {
                  l = n = t;
                  try {
                    if (((a = l.stateNode), i))
                      ((o = a.style),
                        typeof o.setProperty == `function`
                          ? o.setProperty(`display`, `none`, `important`)
                          : (o.display = `none`));
                    else {
                      c = l.stateNode;
                      var f = l.memoizedProps.style,
                        p =
                          f != null && f.hasOwnProperty(`display`)
                            ? f.display
                            : null;
                      c.style.display =
                        p == null || typeof p == `boolean`
                          ? ``
                          : (`` + p).trim();
                    }
                  } catch (e) {
                    Z(l, l.return, e);
                  }
                }
              } else if (t.tag === 6) {
                if (n === null) {
                  l = t;
                  try {
                    l.stateNode.nodeValue = i ? `` : l.memoizedProps;
                  } catch (e) {
                    Z(l, l.return, e);
                  }
                }
              } else if (t.tag === 18) {
                if (n === null) {
                  l = t;
                  try {
                    var m = l.stateNode;
                    i ? $d(m, !0) : $d(l.stateNode, !1);
                  } catch (e) {
                    Z(l, l.return, e);
                  }
                }
              } else if (
                ((t.tag !== 22 && t.tag !== 23) ||
                  t.memoizedState === null ||
                  t === e) &&
                t.child !== null
              ) {
                ((t.child.return = t), (t = t.child));
                continue;
              }
              if (t === e) break a;
              for (; t.sibling === null;) {
                if (t.return === null || t.return === e) break a;
                (n === t && (n = null), (t = t.return));
              }
              (n === t && (n = null),
                (t.sibling.return = t.return),
                (t = t.sibling));
            }
          r & 4 &&
            ((r = e.updateQueue),
            r !== null &&
              ((n = r.retryQueue),
              n !== null && ((r.retryQueue = null), ml(e, n))));
          break;
        case 19:
          (hl(t, e),
            vl(e),
            r & 4 &&
              ((r = e.updateQueue),
              r !== null && ((e.updateQueue = null), ml(e, r))));
          break;
        case 30:
          break;
        case 21:
          break;
        default:
          (hl(t, e), vl(e));
      }
    }
    function vl(e) {
      var t = e.flags;
      if (t & 2) {
        try {
          for (var n, r = e.return; r !== null;) {
            if (Jc(r)) {
              n = r;
              break;
            }
            r = r.return;
          }
          if (n == null) throw Error(s(160));
          switch (n.tag) {
            case 27:
              var i = n.stateNode;
              Zc(e, Yc(e), i);
              break;
            case 5:
              var a = n.stateNode;
              (n.flags & 32 && (Kt(a, ``), (n.flags &= -33)), Zc(e, Yc(e), a));
              break;
            case 3:
            case 4:
              var o = n.stateNode.containerInfo;
              Xc(e, Yc(e), o);
              break;
            default:
              throw Error(s(161));
          }
        } catch (t) {
          Z(e, e.return, t);
        }
        e.flags &= -3;
      }
      t & 4096 && (e.flags &= -4097);
    }
    function yl(e) {
      if (e.subtreeFlags & 1024)
        for (e = e.child; e !== null;) {
          var t = e;
          (yl(t),
            t.tag === 5 && t.flags & 1024 && t.stateNode.reset(),
            (e = e.sibling));
        }
    }
    function bl(e, t) {
      if (t.subtreeFlags & 8772)
        for (t = t.child; t !== null;) (al(e, t.alternate, t), (t = t.sibling));
    }
    function xl(e) {
      for (e = e.child; e !== null;) {
        var t = e;
        switch (t.tag) {
          case 0:
          case 11:
          case 14:
          case 15:
            (Vc(4, t, t.return), xl(t));
            break;
          case 1:
            Gc(t, t.return);
            var n = t.stateNode;
            (typeof n.componentWillUnmount == `function` && Uc(t, t.return, n),
              xl(t));
            break;
          case 27:
            pf(t.stateNode);
          case 26:
          case 5:
            (Gc(t, t.return), xl(t));
            break;
          case 22:
            t.memoizedState === null && xl(t);
            break;
          case 30:
            xl(t);
            break;
          default:
            xl(t);
        }
        e = e.sibling;
      }
    }
    function Sl(e, t, n) {
      for (n &&= (t.subtreeFlags & 8772) != 0, t = t.child; t !== null;) {
        var r = t.alternate,
          i = e,
          a = t,
          o = a.flags;
        switch (a.tag) {
          case 0:
          case 11:
          case 15:
            (Sl(i, a, n), Bc(4, a));
            break;
          case 1:
            if (
              (Sl(i, a, n),
              (r = a),
              (i = r.stateNode),
              typeof i.componentDidMount == `function`)
            )
              try {
                i.componentDidMount();
              } catch (e) {
                Z(r, r.return, e);
              }
            if (((r = a), (i = r.updateQueue), i !== null)) {
              var s = r.stateNode;
              try {
                var c = i.shared.hiddenCallbacks;
                if (c !== null)
                  for (
                    i.shared.hiddenCallbacks = null, i = 0;
                    i < c.length;
                    i++
                  )
                    Ka(c[i], s);
              } catch (e) {
                Z(r, r.return, e);
              }
            }
            (n && o & 64 && Hc(a), Wc(a, a.return));
            break;
          case 27:
            Qc(a);
          case 26:
          case 5:
            (Sl(i, a, n), n && r === null && o & 4 && Kc(a), Wc(a, a.return));
            break;
          case 12:
            Sl(i, a, n);
            break;
          case 31:
            (Sl(i, a, n), n && o & 4 && dl(i, a));
            break;
          case 13:
            (Sl(i, a, n), n && o & 4 && fl(i, a));
            break;
          case 22:
            (a.memoizedState === null && Sl(i, a, n), Wc(a, a.return));
            break;
          case 30:
            break;
          default:
            Sl(i, a, n);
        }
        t = t.sibling;
      }
    }
    function Cl(e, t) {
      var n = null;
      (e !== null &&
        e.memoizedState !== null &&
        e.memoizedState.cachePool !== null &&
        (n = e.memoizedState.cachePool.pool),
        (e = null),
        t.memoizedState !== null &&
          t.memoizedState.cachePool !== null &&
          (e = t.memoizedState.cachePool.pool),
        e !== n && (e != null && e.refCount++, n != null && aa(n)));
    }
    function wl(e, t) {
      ((e = null),
        t.alternate !== null && (e = t.alternate.memoizedState.cache),
        (t = t.memoizedState.cache),
        t !== e && (t.refCount++, e != null && aa(e)));
    }
    function Tl(e, t, n, r) {
      if (t.subtreeFlags & 10256)
        for (t = t.child; t !== null;) (El(e, t, n, r), (t = t.sibling));
    }
    function El(e, t, n, r) {
      var i = t.flags;
      switch (t.tag) {
        case 0:
        case 11:
        case 15:
          (Tl(e, t, n, r), i & 2048 && Bc(9, t));
          break;
        case 1:
          Tl(e, t, n, r);
          break;
        case 3:
          (Tl(e, t, n, r),
            i & 2048 &&
              ((e = null),
              t.alternate !== null && (e = t.alternate.memoizedState.cache),
              (t = t.memoizedState.cache),
              t !== e && (t.refCount++, e != null && aa(e))));
          break;
        case 12:
          if (i & 2048) {
            (Tl(e, t, n, r), (e = t.stateNode));
            try {
              var a = t.memoizedProps,
                o = a.id,
                s = a.onPostCommit;
              typeof s == `function` &&
                s(
                  o,
                  t.alternate === null ? `mount` : `update`,
                  e.passiveEffectDuration,
                  -0,
                );
            } catch (e) {
              Z(t, t.return, e);
            }
          } else Tl(e, t, n, r);
          break;
        case 31:
          Tl(e, t, n, r);
          break;
        case 13:
          Tl(e, t, n, r);
          break;
        case 23:
          break;
        case 22:
          ((a = t.stateNode),
            (o = t.alternate),
            t.memoizedState === null
              ? a._visibility & 2
                ? Tl(e, t, n, r)
                : ((a._visibility |= 2),
                  Dl(e, t, n, r, (t.subtreeFlags & 10256) != 0 || !1))
              : a._visibility & 2
                ? Tl(e, t, n, r)
                : Ol(e, t),
            i & 2048 && Cl(o, t));
          break;
        case 24:
          (Tl(e, t, n, r), i & 2048 && wl(t.alternate, t));
          break;
        default:
          Tl(e, t, n, r);
      }
    }
    function Dl(e, t, n, r, i) {
      for (
        i &&= (t.subtreeFlags & 10256) != 0 || !1, t = t.child;
        t !== null;
      ) {
        var a = e,
          o = t,
          s = n,
          c = r,
          l = o.flags;
        switch (o.tag) {
          case 0:
          case 11:
          case 15:
            (Dl(a, o, s, c, i), Bc(8, o));
            break;
          case 23:
            break;
          case 22:
            var u = o.stateNode;
            (o.memoizedState === null
              ? ((u._visibility |= 2), Dl(a, o, s, c, i))
              : u._visibility & 2
                ? Dl(a, o, s, c, i)
                : Ol(a, o),
              i && l & 2048 && Cl(o.alternate, o));
            break;
          case 24:
            (Dl(a, o, s, c, i), i && l & 2048 && wl(o.alternate, o));
            break;
          default:
            Dl(a, o, s, c, i);
        }
        t = t.sibling;
      }
    }
    function Ol(e, t) {
      if (t.subtreeFlags & 10256)
        for (t = t.child; t !== null;) {
          var n = e,
            r = t,
            i = r.flags;
          switch (r.tag) {
            case 22:
              (Ol(n, r), i & 2048 && Cl(r.alternate, r));
              break;
            case 24:
              (Ol(n, r), i & 2048 && wl(r.alternate, r));
              break;
            default:
              Ol(n, r);
          }
          t = t.sibling;
        }
    }
    var kl = 8192;
    function Al(e, t, n) {
      if (e.subtreeFlags & kl)
        for (e = e.child; e !== null;) (jl(e, t, n), (e = e.sibling));
    }
    function jl(e, t, n) {
      switch (e.tag) {
        case 26:
          (Al(e, t, n),
            e.flags & kl &&
              e.memoizedState !== null &&
              Gf(n, gl, e.memoizedState, e.memoizedProps));
          break;
        case 5:
          Al(e, t, n);
          break;
        case 3:
        case 4:
          var r = gl;
          ((gl = gf(e.stateNode.containerInfo)), Al(e, t, n), (gl = r));
          break;
        case 22:
          e.memoizedState === null &&
            ((r = e.alternate),
            r !== null && r.memoizedState !== null
              ? ((r = kl), (kl = 16777216), Al(e, t, n), (kl = r))
              : Al(e, t, n));
          break;
        default:
          Al(e, t, n);
      }
    }
    function Ml(e) {
      var t = e.alternate;
      if (t !== null && ((e = t.child), e !== null)) {
        t.child = null;
        do ((t = e.sibling), (e.sibling = null), (e = t));
        while (e !== null);
      }
    }
    function Nl(e) {
      var t = e.deletions;
      if (e.flags & 16) {
        if (t !== null)
          for (var n = 0; n < t.length; n++) {
            var r = t[n];
            ((rl = r), Il(r, e));
          }
        Ml(e);
      }
      if (e.subtreeFlags & 10256)
        for (e = e.child; e !== null;) (Pl(e), (e = e.sibling));
    }
    function Pl(e) {
      switch (e.tag) {
        case 0:
        case 11:
        case 15:
          (Nl(e), e.flags & 2048 && Vc(9, e, e.return));
          break;
        case 3:
          Nl(e);
          break;
        case 12:
          Nl(e);
          break;
        case 22:
          var t = e.stateNode;
          e.memoizedState !== null &&
          t._visibility & 2 &&
          (e.return === null || e.return.tag !== 13)
            ? ((t._visibility &= -3), Fl(e))
            : Nl(e);
          break;
        default:
          Nl(e);
      }
    }
    function Fl(e) {
      var t = e.deletions;
      if (e.flags & 16) {
        if (t !== null)
          for (var n = 0; n < t.length; n++) {
            var r = t[n];
            ((rl = r), Il(r, e));
          }
        Ml(e);
      }
      for (e = e.child; e !== null;) {
        switch (((t = e), t.tag)) {
          case 0:
          case 11:
          case 15:
            (Vc(8, t, t.return), Fl(t));
            break;
          case 22:
            ((n = t.stateNode),
              n._visibility & 2 && ((n._visibility &= -3), Fl(t)));
            break;
          default:
            Fl(t);
        }
        e = e.sibling;
      }
    }
    function Il(e, t) {
      for (; rl !== null;) {
        var n = rl;
        switch (n.tag) {
          case 0:
          case 11:
          case 15:
            Vc(8, n, t);
            break;
          case 23:
          case 22:
            if (
              n.memoizedState !== null &&
              n.memoizedState.cachePool !== null
            ) {
              var r = n.memoizedState.cachePool.pool;
              r != null && r.refCount++;
            }
            break;
          case 24:
            aa(n.memoizedState.cache);
        }
        if (((r = n.child), r !== null)) ((r.return = n), (rl = r));
        else
          a: for (n = e; rl !== null;) {
            r = rl;
            var i = r.sibling,
              a = r.return;
            if ((ol(r), r === n)) {
              rl = null;
              break a;
            }
            if (i !== null) {
              ((i.return = a), (rl = i));
              break a;
            }
            rl = a;
          }
      }
    }
    var Ll = {
        getCacheForType: function (e) {
          var t = Zi(ra),
            n = t.data.get(e);
          return (n === void 0 && ((n = e()), t.data.set(e, n)), n);
        },
        cacheSignal: function () {
          return Zi(ra).controller.signal;
        },
      },
      Rl = typeof WeakMap == `function` ? WeakMap : Map,
      K = 0,
      q = null,
      J = null,
      Y = 0,
      X = 0,
      zl = null,
      Bl = !1,
      Vl = !1,
      Hl = !1,
      Ul = 0,
      Wl = 0,
      Gl = 0,
      Kl = 0,
      ql = 0,
      Jl = 0,
      Yl = 0,
      Xl = null,
      Zl = null,
      Ql = !1,
      $l = 0,
      eu = 0,
      tu = 1 / 0,
      nu = null,
      ru = null,
      iu = 0,
      au = null,
      ou = null,
      su = 0,
      cu = 0,
      lu = null,
      uu = null,
      du = 0,
      fu = null;
    function pu() {
      return K & 2 && Y !== 0 ? Y & -Y : E.T === null ? ct() : dd();
    }
    function mu() {
      if (Jl === 0)
        if (!(Y & 536870912) || U) {
          var e = A;
          ((A <<= 1), !(A & 3932160) && (A = 262144), (Jl = e));
        } else Jl = 536870912;
      return ((e = $a.current), e !== null && (e.flags |= 32), Jl);
    }
    function hu(e, t, n) {
      (((e === q && (X === 2 || X === 9)) || e.cancelPendingCommit !== null) &&
        (Su(e, 0), yu(e, Y, Jl, !1)),
        M(e, n),
        (!(K & 2) || e !== q) &&
          (e === q && (!(K & 2) && (Kl |= n), Wl === 4 && yu(e, Y, Jl, !1)),
          rd(e)));
    }
    function gu(e, t, n) {
      if (K & 6) throw Error(s(327));
      var r = (!n && (t & 127) == 0 && (t & e.expiredLanes) === 0) || $e(e, t),
        i = r ? Au(e, t) : Ou(e, t, !0),
        a = r;
      do {
        if (i === 0) {
          Vl && !r && yu(e, t, 0, !1);
          break;
        } else {
          if (((n = e.current.alternate), a && !vu(n))) {
            ((i = Ou(e, t, !1)), (a = !1));
            continue;
          }
          if (i === 2) {
            if (((a = t), e.errorRecoveryDisabledLanes & a)) var o = 0;
            else
              ((o = e.pendingLanes & -536870913),
                (o = o === 0 ? (o & 536870912 ? 536870912 : 0) : o));
            if (o !== 0) {
              t = o;
              a: {
                var c = e;
                i = Xl;
                var l = c.current.memoizedState.isDehydrated;
                if (
                  (l && (Su(c, o).flags |= 256), (o = Ou(c, o, !1)), o !== 2)
                ) {
                  if (Hl && !l) {
                    ((c.errorRecoveryDisabledLanes |= a), (Kl |= a), (i = 4));
                    break a;
                  }
                  ((a = Zl),
                    (Zl = i),
                    a !== null &&
                      (Zl === null ? (Zl = a) : Zl.push.apply(Zl, a)));
                }
                i = o;
              }
              if (((a = !1), i !== 2)) continue;
            }
          }
          if (i === 1) {
            (Su(e, 0), yu(e, t, 0, !0));
            break;
          }
          a: {
            switch (((r = e), (a = i), a)) {
              case 0:
              case 1:
                throw Error(s(345));
              case 4:
                if ((t & 4194048) !== t) break;
              case 6:
                yu(r, t, Jl, !Bl);
                break a;
              case 2:
                Zl = null;
                break;
              case 3:
              case 5:
                break;
              default:
                throw Error(s(329));
            }
            if ((t & 62914560) === t && ((i = $l + 300 - Fe()), 10 < i)) {
              if ((yu(r, t, Jl, !Bl), Qe(r, 0, !0) !== 0)) break a;
              ((su = t),
                (r.timeoutHandle = Kd(
                  _u.bind(
                    null,
                    r,
                    n,
                    Zl,
                    nu,
                    Ql,
                    t,
                    Jl,
                    Kl,
                    Yl,
                    Bl,
                    a,
                    `Throttled`,
                    -0,
                    0,
                  ),
                  i,
                )));
              break a;
            }
            _u(r, n, Zl, nu, Ql, t, Jl, Kl, Yl, Bl, a, null, -0, 0);
          }
        }
        break;
      } while (1);
      rd(e);
    }
    function _u(e, t, n, r, i, a, o, s, c, l, u, d, f, p) {
      if (
        ((e.timeoutHandle = -1),
        (d = t.subtreeFlags),
        d & 8192 || (d & 16785408) == 16785408)
      ) {
        ((d = {
          stylesheets: null,
          count: 0,
          imgCount: 0,
          imgBytes: 0,
          suspenseyImages: [],
          waitingForImages: !0,
          waitingForViewTransition: !1,
          unsuspend: en,
        }),
          jl(t, a, d));
        var m =
          (a & 62914560) === a
            ? $l - Fe()
            : (a & 4194048) === a
              ? eu - Fe()
              : 0;
        if (((m = qf(d, m)), m !== null)) {
          ((su = a),
            (e.cancelPendingCommit = m(
              Lu.bind(null, e, t, a, n, r, i, o, s, c, u, d, null, f, p),
            )),
            yu(e, a, o, !l));
          return;
        }
      }
      Lu(e, t, a, n, r, i, o, s, c);
    }
    function vu(e) {
      for (var t = e; ;) {
        var n = t.tag;
        if (
          (n === 0 || n === 11 || n === 15) &&
          t.flags & 16384 &&
          ((n = t.updateQueue), n !== null && ((n = n.stores), n !== null))
        )
          for (var r = 0; r < n.length; r++) {
            var i = n[r],
              a = i.getSnapshot;
            i = i.value;
            try {
              if (!V(a(), i)) return !1;
            } catch {
              return !1;
            }
          }
        if (((n = t.child), t.subtreeFlags & 16384 && n !== null))
          ((n.return = t), (t = n));
        else {
          if (t === e) break;
          for (; t.sibling === null;) {
            if (t.return === null || t.return === e) return !0;
            t = t.return;
          }
          ((t.sibling.return = t.return), (t = t.sibling));
        }
      }
      return !0;
    }
    function yu(e, t, n, r) {
      ((t &= ~ql),
        (t &= ~Kl),
        (e.suspendedLanes |= t),
        (e.pingedLanes &= ~t),
        r && (e.warmLanes |= t),
        (r = e.expirationTimes));
      for (var i = t; 0 < i;) {
        var a = 31 - qe(i),
          o = 1 << a;
        ((r[a] = -1), (i &= ~o));
      }
      n !== 0 && N(e, n, t);
    }
    function bu() {
      return K & 6 ? !0 : (id(0, !1), !1);
    }
    function xu() {
      if (J !== null) {
        if (X === 0) var e = J.return;
        else ((e = J), (Ui = Hi = null), Eo(e), (Oa = null), (ka = 0), (e = J));
        for (; e !== null;) (zc(e.alternate, e), (e = e.return));
        J = null;
      }
    }
    function Su(e, t) {
      var n = e.timeoutHandle;
      (n !== -1 && ((e.timeoutHandle = -1), qd(n)),
        (n = e.cancelPendingCommit),
        n !== null && ((e.cancelPendingCommit = null), n()),
        (su = 0),
        xu(),
        (q = e),
        (J = n = si(e.current, null)),
        (Y = t),
        (X = 0),
        (zl = null),
        (Bl = !1),
        (Vl = $e(e, t)),
        (Hl = !1),
        (Yl = Jl = ql = Kl = Gl = Wl = 0),
        (Zl = Xl = null),
        (Ql = !1),
        t & 8 && (t |= t & 32));
      var r = e.entangledLanes;
      if (r !== 0)
        for (e = e.entanglements, r &= t; 0 < r;) {
          var i = 31 - qe(r),
            a = 1 << i;
          ((t |= e[i]), (r &= ~a));
        }
      return ((Ul = t), Zr(), n);
    }
    function Cu(e, t) {
      ((W = null),
        (E.H = Is),
        t === va || t === ba
          ? ((t = Ea()), (X = 3))
          : t === ya
            ? ((t = Ea()), (X = 4))
            : (X =
                t === ec
                  ? 8
                  : typeof t == `object` && t && typeof t.then == `function`
                    ? 6
                    : 1),
        (zl = t),
        J === null && ((Wl = 1), Js(e, hi(t, e.current))));
    }
    function wu() {
      var e = $a.current;
      return e === null
        ? !0
        : (Y & 4194048) === Y
          ? eo === null
          : (Y & 62914560) === Y || Y & 536870912
            ? e === eo
            : !1;
    }
    function Tu() {
      var e = E.H;
      return ((E.H = Is), e === null ? Is : e);
    }
    function Eu() {
      var e = E.A;
      return ((E.A = Ll), e);
    }
    function Du() {
      ((Wl = 4),
        Bl || ((Y & 4194048) !== Y && $a.current !== null) || (Vl = !0),
        (!(Gl & 134217727) && !(Kl & 134217727)) ||
          q === null ||
          yu(q, Y, Jl, !1));
    }
    function Ou(e, t, n) {
      var r = K;
      K |= 2;
      var i = Tu(),
        a = Eu();
      ((q !== e || Y !== t) && ((nu = null), Su(e, t)), (t = !1));
      var o = Wl;
      a: do
        try {
          if (X !== 0 && J !== null) {
            var s = J,
              c = zl;
            switch (X) {
              case 8:
                (xu(), (o = 6));
                break a;
              case 3:
              case 2:
              case 9:
              case 6:
                $a.current === null && (t = !0);
                var l = X;
                if (((X = 0), (zl = null), Pu(e, s, c, l), n && Vl)) {
                  o = 0;
                  break a;
                }
                break;
              default:
                ((l = X), (X = 0), (zl = null), Pu(e, s, c, l));
            }
          }
          (ku(), (o = Wl));
          break;
        } catch (t) {
          Cu(e, t);
        }
      while (1);
      return (
        t && e.shellSuspendCounter++,
        (Ui = Hi = null),
        (K = r),
        (E.H = i),
        (E.A = a),
        J === null && ((q = null), (Y = 0), Zr()),
        o
      );
    }
    function ku() {
      for (; J !== null;) Mu(J);
    }
    function Au(e, t) {
      var n = K;
      K |= 2;
      var r = Tu(),
        i = Eu();
      q !== e || Y !== t
        ? ((nu = null), (tu = Fe() + 500), Su(e, t))
        : (Vl = $e(e, t));
      a: do
        try {
          if (X !== 0 && J !== null) {
            t = J;
            var a = zl;
            b: switch (X) {
              case 1:
                ((X = 0), (zl = null), Pu(e, t, a, 1));
                break;
              case 2:
              case 9:
                if (Sa(a)) {
                  ((X = 0), (zl = null), Nu(t));
                  break;
                }
                ((t = function () {
                  ((X !== 2 && X !== 9) || q !== e || (X = 7), rd(e));
                }),
                  a.then(t, t));
                break a;
              case 3:
                X = 7;
                break a;
              case 4:
                X = 5;
                break a;
              case 7:
                Sa(a)
                  ? ((X = 0), (zl = null), Nu(t))
                  : ((X = 0), (zl = null), Pu(e, t, a, 7));
                break;
              case 5:
                var o = null;
                switch (J.tag) {
                  case 26:
                    o = J.memoizedState;
                  case 5:
                  case 27:
                    var c = J;
                    if (o ? Wf(o) : c.stateNode.complete) {
                      ((X = 0), (zl = null));
                      var l = c.sibling;
                      if (l !== null) J = l;
                      else {
                        var u = c.return;
                        u === null ? (J = null) : ((J = u), Fu(u));
                      }
                      break b;
                    }
                }
                ((X = 0), (zl = null), Pu(e, t, a, 5));
                break;
              case 6:
                ((X = 0), (zl = null), Pu(e, t, a, 6));
                break;
              case 8:
                (xu(), (Wl = 6));
                break a;
              default:
                throw Error(s(462));
            }
          }
          ju();
          break;
        } catch (t) {
          Cu(e, t);
        }
      while (1);
      return (
        (Ui = Hi = null),
        (E.H = r),
        (E.A = i),
        (K = n),
        J === null ? ((q = null), (Y = 0), Zr(), Wl) : 0
      );
    }
    function ju() {
      for (; J !== null && !Ne();) Mu(J);
    }
    function Mu(e) {
      var t = Ac(e.alternate, e, Ul);
      ((e.memoizedProps = e.pendingProps), t === null ? Fu(e) : (J = t));
    }
    function Nu(e) {
      var t = e,
        n = t.alternate;
      switch (t.tag) {
        case 15:
        case 0:
          t = mc(n, t, t.pendingProps, t.type, void 0, Y);
          break;
        case 11:
          t = mc(n, t, t.pendingProps, t.type.render, t.ref, Y);
          break;
        case 5:
          Eo(t);
        default:
          (zc(n, t), (t = J = ci(t, Ul)), (t = Ac(n, t, Ul)));
      }
      ((e.memoizedProps = e.pendingProps), t === null ? Fu(e) : (J = t));
    }
    function Pu(e, t, n, r) {
      ((Ui = Hi = null), Eo(t), (Oa = null), (ka = 0));
      var i = t.return;
      try {
        if ($s(e, i, t, n, Y)) {
          ((Wl = 1), Js(e, hi(n, e.current)), (J = null));
          return;
        }
      } catch (t) {
        if (i !== null) throw ((J = i), t);
        ((Wl = 1), Js(e, hi(n, e.current)), (J = null));
        return;
      }
      t.flags & 32768
        ? (U || r === 1
            ? (e = !0)
            : Vl || Y & 536870912
              ? (e = !1)
              : ((Bl = e = !0),
                (r === 2 || r === 9 || r === 3 || r === 6) &&
                  ((r = $a.current),
                  r !== null && r.tag === 13 && (r.flags |= 16384))),
          Iu(t, e))
        : Fu(t);
    }
    function Fu(e) {
      var t = e;
      do {
        if (t.flags & 32768) {
          Iu(t, Bl);
          return;
        }
        e = t.return;
        var n = Lc(t.alternate, t, Ul);
        if (n !== null) {
          J = n;
          return;
        }
        if (((t = t.sibling), t !== null)) {
          J = t;
          return;
        }
        J = t = e;
      } while (t !== null);
      Wl === 0 && (Wl = 5);
    }
    function Iu(e, t) {
      do {
        var n = Rc(e.alternate, e);
        if (n !== null) {
          ((n.flags &= 32767), (J = n));
          return;
        }
        if (
          ((n = e.return),
          n !== null &&
            ((n.flags |= 32768), (n.subtreeFlags = 0), (n.deletions = null)),
          !t && ((e = e.sibling), e !== null))
        ) {
          J = e;
          return;
        }
        J = e = n;
      } while (e !== null);
      ((Wl = 6), (J = null));
    }
    function Lu(e, t, n, r, i, a, o, c, l) {
      e.cancelPendingCommit = null;
      do Hu();
      while (iu !== 0);
      if (K & 6) throw Error(s(327));
      if (t !== null) {
        if (t === e.current) throw Error(s(177));
        if (
          ((a = t.lanes | t.childLanes),
          (a |= Xr),
          rt(e, n, a, o, c, l),
          e === q && ((J = q = null), (Y = 0)),
          (ou = t),
          (au = e),
          (su = n),
          (cu = a),
          (lu = i),
          (uu = r),
          t.subtreeFlags & 10256 || t.flags & 10256
            ? ((e.callbackNode = null),
              (e.callbackPriority = 0),
              Xu(ze, function () {
                return (Uu(), null);
              }))
            : ((e.callbackNode = null), (e.callbackPriority = 0)),
          (r = (t.flags & 13878) != 0),
          t.subtreeFlags & 13878 || r)
        ) {
          ((r = E.T), (E.T = null), (i = D.p), (D.p = 2), (o = K), (K |= 4));
          try {
            il(e, t, n);
          } finally {
            ((K = o), (D.p = i), (E.T = r));
          }
        }
        ((iu = 1), Ru(), zu(), Bu());
      }
    }
    function Ru() {
      if (iu === 1) {
        iu = 0;
        var e = au,
          t = ou,
          n = (t.flags & 13878) != 0;
        if (t.subtreeFlags & 13878 || n) {
          ((n = E.T), (E.T = null));
          var r = D.p;
          D.p = 2;
          var i = K;
          K |= 4;
          try {
            _l(t, e);
            var a = zd,
              o = wr(e.containerInfo),
              s = a.focusedElem,
              c = a.selectionRange;
            if (
              o !== s &&
              s &&
              s.ownerDocument &&
              Cr(s.ownerDocument.documentElement, s)
            ) {
              if (c !== null && Tr(s)) {
                var l = c.start,
                  u = c.end;
                if ((u === void 0 && (u = l), `selectionStart` in s))
                  ((s.selectionStart = l),
                    (s.selectionEnd = Math.min(u, s.value.length)));
                else {
                  var d = s.ownerDocument || document,
                    f = (d && d.defaultView) || window;
                  if (f.getSelection) {
                    var p = f.getSelection(),
                      m = s.textContent.length,
                      h = Math.min(c.start, m),
                      g = c.end === void 0 ? h : Math.min(c.end, m);
                    !p.extend && h > g && ((o = g), (g = h), (h = o));
                    var _ = Sr(s, h),
                      v = Sr(s, g);
                    if (
                      _ &&
                      v &&
                      (p.rangeCount !== 1 ||
                        p.anchorNode !== _.node ||
                        p.anchorOffset !== _.offset ||
                        p.focusNode !== v.node ||
                        p.focusOffset !== v.offset)
                    ) {
                      var y = d.createRange();
                      (y.setStart(_.node, _.offset),
                        p.removeAllRanges(),
                        h > g
                          ? (p.addRange(y), p.extend(v.node, v.offset))
                          : (y.setEnd(v.node, v.offset), p.addRange(y)));
                    }
                  }
                }
              }
              for (d = [], p = s; (p = p.parentNode);)
                p.nodeType === 1 &&
                  d.push({ element: p, left: p.scrollLeft, top: p.scrollTop });
              for (
                typeof s.focus == `function` && s.focus(), s = 0;
                s < d.length;
                s++
              ) {
                var b = d[s];
                ((b.element.scrollLeft = b.left),
                  (b.element.scrollTop = b.top));
              }
            }
            ((sp = !!Rd), (zd = Rd = null));
          } finally {
            ((K = i), (D.p = r), (E.T = n));
          }
        }
        ((e.current = t), (iu = 2));
      }
    }
    function zu() {
      if (iu === 2) {
        iu = 0;
        var e = au,
          t = ou,
          n = (t.flags & 8772) != 0;
        if (t.subtreeFlags & 8772 || n) {
          ((n = E.T), (E.T = null));
          var r = D.p;
          D.p = 2;
          var i = K;
          K |= 4;
          try {
            al(e, t.alternate, t);
          } finally {
            ((K = i), (D.p = r), (E.T = n));
          }
        }
        iu = 3;
      }
    }
    function Bu() {
      if (iu === 4 || iu === 3) {
        ((iu = 0), Pe());
        var e = au,
          t = ou,
          n = su,
          r = uu;
        t.subtreeFlags & 10256 || t.flags & 10256
          ? (iu = 5)
          : ((iu = 0), (ou = au = null), Vu(e, e.pendingLanes));
        var i = e.pendingLanes;
        if (
          (i === 0 && (ru = null),
          st(n),
          (t = t.stateNode),
          Ge && typeof Ge.onCommitFiberRoot == `function`)
        )
          try {
            Ge.onCommitFiberRoot(We, t, void 0, (t.current.flags & 128) == 128);
          } catch {}
        if (r !== null) {
          ((t = E.T), (i = D.p), (D.p = 2), (E.T = null));
          try {
            for (var a = e.onRecoverableError, o = 0; o < r.length; o++) {
              var s = r[o];
              a(s.value, { componentStack: s.stack });
            }
          } finally {
            ((E.T = t), (D.p = i));
          }
        }
        (su & 3 && Hu(),
          rd(e),
          (i = e.pendingLanes),
          n & 261930 && i & 42
            ? e === fu
              ? du++
              : ((du = 0), (fu = e))
            : (du = 0),
          id(0, !1));
      }
    }
    function Vu(e, t) {
      (e.pooledCacheLanes &= t) === 0 &&
        ((t = e.pooledCache), t != null && ((e.pooledCache = null), aa(t)));
    }
    function Hu() {
      return (Ru(), zu(), Bu(), Uu());
    }
    function Uu() {
      if (iu !== 5) return !1;
      var e = au,
        t = cu;
      cu = 0;
      var n = st(su),
        r = E.T,
        i = D.p;
      try {
        ((D.p = 32 > n ? 32 : n), (E.T = null), (n = lu), (lu = null));
        var a = au,
          o = su;
        if (((iu = 0), (ou = au = null), (su = 0), K & 6)) throw Error(s(331));
        var c = K;
        if (
          ((K |= 4),
          Pl(a.current),
          El(a, a.current, o, n),
          (K = c),
          id(0, !1),
          Ge && typeof Ge.onPostCommitFiberRoot == `function`)
        )
          try {
            Ge.onPostCommitFiberRoot(We, a);
          } catch {}
        return !0;
      } finally {
        ((D.p = i), (E.T = r), Vu(e, t));
      }
    }
    function Wu(e, t, n) {
      ((t = hi(n, t)),
        (t = Xs(e.stateNode, t, 2)),
        (e = Ba(e, t, 2)),
        e !== null && (M(e, 2), rd(e)));
    }
    function Z(e, t, n) {
      if (e.tag === 3) Wu(e, e, n);
      else
        for (; t !== null;) {
          if (t.tag === 3) {
            Wu(t, e, n);
            break;
          } else if (t.tag === 1) {
            var r = t.stateNode;
            if (
              typeof t.type.getDerivedStateFromError == `function` ||
              (typeof r.componentDidCatch == `function` &&
                (ru === null || !ru.has(r)))
            ) {
              ((e = hi(n, e)),
                (n = Zs(2)),
                (r = Ba(t, n, 2)),
                r !== null && (Qs(n, r, t, e), M(r, 2), rd(r)));
              break;
            }
          }
          t = t.return;
        }
    }
    function Gu(e, t, n) {
      var r = e.pingCache;
      if (r === null) {
        r = e.pingCache = new Rl();
        var i = new Set();
        r.set(t, i);
      } else ((i = r.get(t)), i === void 0 && ((i = new Set()), r.set(t, i)));
      i.has(n) ||
        ((Hl = !0), i.add(n), (e = Ku.bind(null, e, t, n)), t.then(e, e));
    }
    function Ku(e, t, n) {
      var r = e.pingCache;
      (r !== null && r.delete(t),
        (e.pingedLanes |= e.suspendedLanes & n),
        (e.warmLanes &= ~n),
        q === e &&
          (Y & n) === n &&
          (Wl === 4 || (Wl === 3 && (Y & 62914560) === Y && 300 > Fe() - $l)
            ? !(K & 2) && Su(e, 0)
            : (ql |= n),
          Yl === Y && (Yl = 0)),
        rd(e));
    }
    function qu(e, t) {
      (t === 0 && (t = tt()), (e = ei(e, t)), e !== null && (M(e, t), rd(e)));
    }
    function Ju(e) {
      var t = e.memoizedState,
        n = 0;
      (t !== null && (n = t.retryLane), qu(e, n));
    }
    function Yu(e, t) {
      var n = 0;
      switch (e.tag) {
        case 31:
        case 13:
          var r = e.stateNode,
            i = e.memoizedState;
          i !== null && (n = i.retryLane);
          break;
        case 19:
          r = e.stateNode;
          break;
        case 22:
          r = e.stateNode._retryCache;
          break;
        default:
          throw Error(s(314));
      }
      (r !== null && r.delete(t), qu(e, n));
    }
    function Xu(e, t) {
      return je(e, t);
    }
    var Zu = null,
      Qu = null,
      $u = !1,
      ed = !1,
      td = !1,
      nd = 0;
    function rd(e) {
      (e !== Qu &&
        e.next === null &&
        (Qu === null ? (Zu = Qu = e) : (Qu = Qu.next = e)),
        (ed = !0),
        $u || (($u = !0), ud()));
    }
    function id(e, t) {
      if (!td && ed) {
        td = !0;
        do
          for (var n = !1, r = Zu; r !== null;) {
            if (!t)
              if (e !== 0) {
                var i = r.pendingLanes;
                if (i === 0) var a = 0;
                else {
                  var o = r.suspendedLanes,
                    s = r.pingedLanes;
                  ((a = (1 << (31 - qe(42 | e) + 1)) - 1),
                    (a &= i & ~(o & ~s)),
                    (a = a & 201326741 ? (a & 201326741) | 1 : a ? a | 2 : 0));
                }
                a !== 0 && ((n = !0), ld(r, a));
              } else
                ((a = Y),
                  (a = Qe(
                    r,
                    r === q ? a : 0,
                    r.cancelPendingCommit !== null || r.timeoutHandle !== -1,
                  )),
                  !(a & 3) || $e(r, a) || ((n = !0), ld(r, a)));
            r = r.next;
          }
        while (n);
        td = !1;
      }
    }
    function ad() {
      od();
    }
    function od() {
      ed = $u = !1;
      var e = 0;
      nd !== 0 && Gd() && (e = nd);
      for (var t = Fe(), n = null, r = Zu; r !== null;) {
        var i = r.next,
          a = sd(r, t);
        (a === 0
          ? ((r.next = null),
            n === null ? (Zu = i) : (n.next = i),
            i === null && (Qu = n))
          : ((n = r), (e !== 0 || a & 3) && (ed = !0)),
          (r = i));
      }
      ((iu !== 0 && iu !== 5) || id(e, !1), nd !== 0 && (nd = 0));
    }
    function sd(e, t) {
      for (
        var n = e.suspendedLanes,
          r = e.pingedLanes,
          i = e.expirationTimes,
          a = e.pendingLanes & -62914561;
        0 < a;
      ) {
        var o = 31 - qe(a),
          s = 1 << o,
          c = i[o];
        (c === -1
          ? ((s & n) === 0 || (s & r) !== 0) && (i[o] = et(s, t))
          : c <= t && (e.expiredLanes |= s),
          (a &= ~s));
      }
      if (
        ((t = q),
        (n = Y),
        (n = Qe(
          e,
          e === t ? n : 0,
          e.cancelPendingCommit !== null || e.timeoutHandle !== -1,
        )),
        (r = e.callbackNode),
        n === 0 ||
          (e === t && (X === 2 || X === 9)) ||
          e.cancelPendingCommit !== null)
      )
        return (
          r !== null && r !== null && Me(r),
          (e.callbackNode = null),
          (e.callbackPriority = 0)
        );
      if (!(n & 3) || $e(e, n)) {
        if (((t = n & -n), t === e.callbackPriority)) return t;
        switch ((r !== null && Me(r), st(n))) {
          case 2:
          case 8:
            n = Re;
            break;
          case 32:
            n = ze;
            break;
          case 268435456:
            n = Ve;
            break;
          default:
            n = ze;
        }
        return (
          (r = cd.bind(null, e)),
          (n = je(n, r)),
          (e.callbackPriority = t),
          (e.callbackNode = n),
          t
        );
      }
      return (
        r !== null && r !== null && Me(r),
        (e.callbackPriority = 2),
        (e.callbackNode = null),
        2
      );
    }
    function cd(e, t) {
      if (iu !== 0 && iu !== 5)
        return ((e.callbackNode = null), (e.callbackPriority = 0), null);
      var n = e.callbackNode;
      if (Hu() && e.callbackNode !== n) return null;
      var r = Y;
      return (
        (r = Qe(
          e,
          e === q ? r : 0,
          e.cancelPendingCommit !== null || e.timeoutHandle !== -1,
        )),
        r === 0
          ? null
          : (gu(e, r, t),
            sd(e, Fe()),
            e.callbackNode != null && e.callbackNode === n
              ? cd.bind(null, e)
              : null)
      );
    }
    function ld(e, t) {
      if (Hu()) return null;
      gu(e, t, !0);
    }
    function ud() {
      Yd(function () {
        K & 6 ? je(Le, ad) : od();
      });
    }
    function dd() {
      if (nd === 0) {
        var e = ca;
        (e === 0 && ((e = Xe), (Xe <<= 1), !(Xe & 261888) && (Xe = 256)),
          (nd = e));
      }
      return nd;
    }
    function fd(e) {
      return e == null || typeof e == `symbol` || typeof e == `boolean`
        ? null
        : typeof e == `function`
          ? e
          : $t(`` + e);
    }
    function pd(e, t) {
      var n = t.ownerDocument.createElement(`input`);
      return (
        (n.name = t.name),
        (n.value = t.value),
        e.id && n.setAttribute(`form`, e.id),
        t.parentNode.insertBefore(n, t),
        (e = new FormData(e)),
        n.parentNode.removeChild(n),
        e
      );
    }
    function md(e, t, n, r, i) {
      if (t === `submit` && n && n.stateNode === i) {
        var a = fd((i[ut] || null).action),
          o = r.submitter;
        o &&
          ((t = (t = o[ut] || null)
            ? fd(t.formAction)
            : o.getAttribute(`formAction`)),
          t !== null && ((a = t), (o = null)));
        var s = new Sn(`action`, `action`, null, r, i);
        e.push({
          event: s,
          listeners: [
            {
              instance: null,
              listener: function () {
                if (r.defaultPrevented) {
                  if (nd !== 0) {
                    var e = o ? pd(i, o) : new FormData(i);
                    Ss(
                      n,
                      { pending: !0, data: e, method: i.method, action: a },
                      null,
                      e,
                    );
                  }
                } else
                  typeof a == `function` &&
                    (s.preventDefault(),
                    (e = o ? pd(i, o) : new FormData(i)),
                    Ss(
                      n,
                      { pending: !0, data: e, method: i.method, action: a },
                      a,
                      e,
                    ));
              },
              currentTarget: i,
            },
          ],
        });
      }
    }
    for (var hd = 0; hd < Gr.length; hd++) {
      var gd = Gr[hd];
      Kr(gd.toLowerCase(), `on` + (gd[0].toUpperCase() + gd.slice(1)));
    }
    (Kr(Lr, `onAnimationEnd`),
      Kr(Rr, `onAnimationIteration`),
      Kr(zr, `onAnimationStart`),
      Kr(`dblclick`, `onDoubleClick`),
      Kr(`focusin`, `onFocus`),
      Kr(`focusout`, `onBlur`),
      Kr(Br, `onTransitionRun`),
      Kr(Vr, `onTransitionStart`),
      Kr(Hr, `onTransitionCancel`),
      Kr(Ur, `onTransitionEnd`),
      wt(`onMouseEnter`, [`mouseout`, `mouseover`]),
      wt(`onMouseLeave`, [`mouseout`, `mouseover`]),
      wt(`onPointerEnter`, [`pointerout`, `pointerover`]),
      wt(`onPointerLeave`, [`pointerout`, `pointerover`]),
      Ct(
        `onChange`,
        `change click focusin focusout input keydown keyup selectionchange`.split(
          ` `,
        ),
      ),
      Ct(
        `onSelect`,
        `focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange`.split(
          ` `,
        ),
      ),
      Ct(`onBeforeInput`, [`compositionend`, `keypress`, `textInput`, `paste`]),
      Ct(
        `onCompositionEnd`,
        `compositionend focusout keydown keypress keyup mousedown`.split(` `),
      ),
      Ct(
        `onCompositionStart`,
        `compositionstart focusout keydown keypress keyup mousedown`.split(` `),
      ),
      Ct(
        `onCompositionUpdate`,
        `compositionupdate focusout keydown keypress keyup mousedown`.split(
          ` `,
        ),
      ));
    var _d =
        `abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting`.split(
          ` `,
        ),
      vd = new Set(
        `beforetoggle cancel close invalid load scroll scrollend toggle`
          .split(` `)
          .concat(_d),
      );
    function yd(e, t) {
      t = (t & 4) != 0;
      for (var n = 0; n < e.length; n++) {
        var r = e[n],
          i = r.event;
        r = r.listeners;
        a: {
          var a = void 0;
          if (t)
            for (var o = r.length - 1; 0 <= o; o--) {
              var s = r[o],
                c = s.instance,
                l = s.currentTarget;
              if (((s = s.listener), c !== a && i.isPropagationStopped()))
                break a;
              ((a = s), (i.currentTarget = l));
              try {
                a(i);
              } catch (e) {
                qr(e);
              }
              ((i.currentTarget = null), (a = c));
            }
          else
            for (o = 0; o < r.length; o++) {
              if (
                ((s = r[o]),
                (c = s.instance),
                (l = s.currentTarget),
                (s = s.listener),
                c !== a && i.isPropagationStopped())
              )
                break a;
              ((a = s), (i.currentTarget = l));
              try {
                a(i);
              } catch (e) {
                qr(e);
              }
              ((i.currentTarget = null), (a = c));
            }
        }
      }
    }
    function Q(e, t) {
      var n = t[L];
      n === void 0 && (n = t[L] = new Set());
      var r = e + `__bubble`;
      n.has(r) || (Cd(t, e, 2, !1), n.add(r));
    }
    function bd(e, t, n) {
      var r = 0;
      (t && (r |= 4), Cd(n, e, r, t));
    }
    var xd = `_reactListening` + Math.random().toString(36).slice(2);
    function Sd(e) {
      if (!e[xd]) {
        ((e[xd] = !0),
          xt.forEach(function (t) {
            t !== `selectionchange` &&
              (vd.has(t) || bd(t, !1, e), bd(t, !0, e));
          }));
        var t = e.nodeType === 9 ? e : e.ownerDocument;
        t === null || t[xd] || ((t[xd] = !0), bd(`selectionchange`, !1, t));
      }
    }
    function Cd(e, t, n, r) {
      switch (mp(t)) {
        case 2:
          var i = cp;
          break;
        case 8:
          i = lp;
          break;
        default:
          i = up;
      }
      ((n = i.bind(null, t, n, e)),
        (i = void 0),
        !dn ||
          (t !== `touchstart` && t !== `touchmove` && t !== `wheel`) ||
          (i = !0),
        r
          ? i === void 0
            ? e.addEventListener(t, n, !0)
            : e.addEventListener(t, n, { capture: !0, passive: i })
          : i === void 0
            ? e.addEventListener(t, n, !1)
            : e.addEventListener(t, n, { passive: i }));
    }
    function wd(e, t, n, r, i) {
      var a = r;
      if (!(t & 1) && !(t & 2) && r !== null)
        a: for (;;) {
          if (r === null) return;
          var o = r.tag;
          if (o === 3 || o === 4) {
            var s = r.stateNode.containerInfo;
            if (s === i) break;
            if (o === 4)
              for (o = r.return; o !== null;) {
                var c = o.tag;
                if ((c === 3 || c === 4) && o.stateNode.containerInfo === i)
                  return;
                o = o.return;
              }
            for (; s !== null;) {
              if (((o = gt(s)), o === null)) return;
              if (((c = o.tag), c === 5 || c === 6 || c === 26 || c === 27)) {
                r = a = o;
                continue a;
              }
              s = s.parentNode;
            }
          }
          r = r.return;
        }
      cn(function () {
        var r = a,
          i = nn(n),
          o = [];
        a: {
          var s = Wr.get(e);
          if (s !== void 0) {
            var c = Sn,
              u = e;
            switch (e) {
              case `keypress`:
                if (_n(n) === 0) break a;
              case `keydown`:
              case `keyup`:
                c = zn;
                break;
              case `focusin`:
                ((u = `focus`), (c = An));
                break;
              case `focusout`:
                ((u = `blur`), (c = An));
                break;
              case `beforeblur`:
              case `afterblur`:
                c = An;
                break;
              case `click`:
                if (n.button === 2) break a;
              case `auxclick`:
              case `dblclick`:
              case `mousedown`:
              case `mousemove`:
              case `mouseup`:
              case `mouseout`:
              case `mouseover`:
              case `contextmenu`:
                c = On;
                break;
              case `drag`:
              case `dragend`:
              case `dragenter`:
              case `dragexit`:
              case `dragleave`:
              case `dragover`:
              case `dragstart`:
              case `drop`:
                c = kn;
                break;
              case `touchcancel`:
              case `touchend`:
              case `touchmove`:
              case `touchstart`:
                c = Vn;
                break;
              case Lr:
              case Rr:
              case zr:
                c = jn;
                break;
              case Ur:
                c = Hn;
                break;
              case `scroll`:
              case `scrollend`:
                c = Cn;
                break;
              case `wheel`:
                c = Un;
                break;
              case `copy`:
              case `cut`:
              case `paste`:
                c = Mn;
                break;
              case `gotpointercapture`:
              case `lostpointercapture`:
              case `pointercancel`:
              case `pointerdown`:
              case `pointermove`:
              case `pointerout`:
              case `pointerover`:
              case `pointerup`:
                c = Bn;
                break;
              case `toggle`:
              case `beforetoggle`:
                c = Wn;
            }
            var d = (t & 4) != 0,
              f = !d && (e === `scroll` || e === `scrollend`),
              p = d ? (s === null ? null : s + `Capture`) : s;
            d = [];
            for (var m = r, h; m !== null;) {
              var g = m;
              if (
                ((h = g.stateNode),
                (g = g.tag),
                (g !== 5 && g !== 26 && g !== 27) ||
                  h === null ||
                  p === null ||
                  ((g = ln(m, p)), g != null && d.push(Td(m, g, h))),
                f)
              )
                break;
              m = m.return;
            }
            0 < d.length &&
              ((s = new c(s, u, null, n, i)),
              o.push({ event: s, listeners: d }));
          }
        }
        if (!(t & 7)) {
          a: {
            if (
              ((s = e === `mouseover` || e === `pointerover`),
              (c = e === `mouseout` || e === `pointerout`),
              s &&
                n !== tn &&
                (u = n.relatedTarget || n.fromElement) &&
                (gt(u) || u[I]))
            )
              break a;
            if (
              (c || s) &&
              ((s =
                i.window === i
                  ? i
                  : (s = i.ownerDocument)
                    ? s.defaultView || s.parentWindow
                    : window),
              c
                ? ((u = n.relatedTarget || n.toElement),
                  (c = r),
                  (u = u ? gt(u) : null),
                  u !== null &&
                    ((f = l(u)),
                    (d = u.tag),
                    u !== f || (d !== 5 && d !== 27 && d !== 6)) &&
                    (u = null))
                : ((c = null), (u = r)),
              c !== u)
            ) {
              if (
                ((d = On),
                (g = `onMouseLeave`),
                (p = `onMouseEnter`),
                (m = `mouse`),
                (e === `pointerout` || e === `pointerover`) &&
                  ((d = Bn),
                  (g = `onPointerLeave`),
                  (p = `onPointerEnter`),
                  (m = `pointer`)),
                (f = c == null ? s : vt(c)),
                (h = u == null ? s : vt(u)),
                (s = new d(g, m + `leave`, c, n, i)),
                (s.target = f),
                (s.relatedTarget = h),
                (g = null),
                gt(i) === r &&
                  ((d = new d(p, m + `enter`, u, n, i)),
                  (d.target = h),
                  (d.relatedTarget = f),
                  (g = d)),
                (f = g),
                c && u)
              )
                b: {
                  for (d = Dd, p = c, m = u, h = 0, g = p; g; g = d(g)) h++;
                  g = 0;
                  for (var _ = m; _; _ = d(_)) g++;
                  for (; 0 < h - g;) ((p = d(p)), h--);
                  for (; 0 < g - h;) ((m = d(m)), g--);
                  for (; h--;) {
                    if (p === m || (m !== null && p === m.alternate)) {
                      d = p;
                      break b;
                    }
                    ((p = d(p)), (m = d(m)));
                  }
                  d = null;
                }
              else d = null;
              (c !== null && Od(o, s, c, d, !1),
                u !== null && f !== null && Od(o, f, u, d, !0));
            }
          }
          a: {
            if (
              ((s = r ? vt(r) : window),
              (c = s.nodeName && s.nodeName.toLowerCase()),
              c === `select` || (c === `input` && s.type === `file`))
            )
              var v = ur;
            else if (ir(s))
              if (dr) v = z;
              else {
                v = vr;
                var y = _r;
              }
            else
              ((c = s.nodeName),
                !c ||
                c.toLowerCase() !== `input` ||
                (s.type !== `checkbox` && s.type !== `radio`)
                  ? r && Xt(r.elementType) && (v = ur)
                  : (v = yr));
            if ((v &&= v(e, r))) {
              ar(o, v, n, i);
              break a;
            }
            (y && y(e, s, r),
              e === `focusout` &&
                r &&
                s.type === `number` &&
                r.memoizedProps.value != null &&
                Ht(s, `number`, s.value));
          }
          switch (((y = r ? vt(r) : window), e)) {
            case `focusin`:
              (ir(y) || y.contentEditable === `true`) &&
                ((Dr = y), (Or = r), (kr = null));
              break;
            case `focusout`:
              kr = Or = Dr = null;
              break;
            case `mousedown`:
              Ar = !0;
              break;
            case `contextmenu`:
            case `mouseup`:
            case `dragend`:
              ((Ar = !1), jr(o, n, i));
              break;
            case `selectionchange`:
              if (Er) break;
            case `keydown`:
            case `keyup`:
              jr(o, n, i);
          }
          var b;
          if (Kn)
            b: {
              switch (e) {
                case `compositionstart`:
                  var x = `onCompositionStart`;
                  break b;
                case `compositionend`:
                  x = `onCompositionEnd`;
                  break b;
                case `compositionupdate`:
                  x = `onCompositionUpdate`;
                  break b;
              }
              x = void 0;
            }
          else
            er
              ? Qn(e, n) && (x = `onCompositionEnd`)
              : e === `keydown` &&
                n.keyCode === 229 &&
                (x = `onCompositionStart`);
          (x &&
            (Yn &&
              n.locale !== `ko` &&
              (er || x !== `onCompositionStart`
                ? x === `onCompositionEnd` && er && (b = gn())
                : ((pn = i),
                  (mn = `value` in pn ? pn.value : pn.textContent),
                  (er = !0))),
            (y = Ed(r, x)),
            0 < y.length &&
              ((x = new Nn(x, e, null, n, i)),
              o.push({ event: x, listeners: y }),
              b ? (x.data = b) : ((b = $n(n)), b !== null && (x.data = b)))),
            (b = Jn ? tr(e, n) : nr(e, n)) &&
              ((x = Ed(r, `onBeforeInput`)),
              0 < x.length &&
                ((y = new Nn(`onBeforeInput`, `beforeinput`, null, n, i)),
                o.push({ event: y, listeners: x }),
                (y.data = b))),
            md(o, e, r, n, i));
        }
        yd(o, t);
      });
    }
    function Td(e, t, n) {
      return { instance: e, listener: t, currentTarget: n };
    }
    function Ed(e, t) {
      for (var n = t + `Capture`, r = []; e !== null;) {
        var i = e,
          a = i.stateNode;
        if (
          ((i = i.tag),
          (i !== 5 && i !== 26 && i !== 27) ||
            a === null ||
            ((i = ln(e, n)),
            i != null && r.unshift(Td(e, i, a)),
            (i = ln(e, t)),
            i != null && r.push(Td(e, i, a))),
          e.tag === 3)
        )
          return r;
        e = e.return;
      }
      return [];
    }
    function Dd(e) {
      if (e === null) return null;
      do e = e.return;
      while (e && e.tag !== 5 && e.tag !== 27);
      return e || null;
    }
    function Od(e, t, n, r, i) {
      for (var a = t._reactName, o = []; n !== null && n !== r;) {
        var s = n,
          c = s.alternate,
          l = s.stateNode;
        if (((s = s.tag), c !== null && c === r)) break;
        ((s !== 5 && s !== 26 && s !== 27) ||
          l === null ||
          ((c = l),
          i
            ? ((l = ln(n, a)), l != null && o.unshift(Td(n, l, c)))
            : i || ((l = ln(n, a)), l != null && o.push(Td(n, l, c)))),
          (n = n.return));
      }
      o.length !== 0 && e.push({ event: t, listeners: o });
    }
    var kd = /\r\n?/g,
      Ad = /\u0000|\uFFFD/g;
    function jd(e) {
      return (typeof e == `string` ? e : `` + e)
        .replace(
          kd,
          `
`,
        )
        .replace(Ad, ``);
    }
    function Md(e, t) {
      return ((t = jd(t)), jd(e) === t);
    }
    function $(e, t, n, r, i, a) {
      switch (n) {
        case `children`:
          typeof r == `string`
            ? t === `body` || (t === `textarea` && r === ``) || Kt(e, r)
            : (typeof r == `number` || typeof r == `bigint`) &&
              t !== `body` &&
              Kt(e, `` + r);
          break;
        case `className`:
          At(e, `class`, r);
          break;
        case `tabIndex`:
          At(e, `tabindex`, r);
          break;
        case `dir`:
        case `role`:
        case `viewBox`:
        case `width`:
        case `height`:
          At(e, n, r);
          break;
        case `style`:
          Yt(e, r, a);
          break;
        case `data`:
          if (t !== `object`) {
            At(e, `data`, r);
            break;
          }
        case `src`:
        case `href`:
          if (r === `` && (t !== `a` || n !== `href`)) {
            e.removeAttribute(n);
            break;
          }
          if (
            r == null ||
            typeof r == `function` ||
            typeof r == `symbol` ||
            typeof r == `boolean`
          ) {
            e.removeAttribute(n);
            break;
          }
          ((r = $t(`` + r)), e.setAttribute(n, r));
          break;
        case `action`:
        case `formAction`:
          if (typeof r == `function`) {
            e.setAttribute(
              n,
              `javascript:throw new Error('A React form was unexpectedly submitted. If you called form.submit() manually, consider using form.requestSubmit() instead. If you\\'re trying to use event.stopPropagation() in a submit event handler, consider also calling event.preventDefault().')`,
            );
            break;
          } else
            typeof a == `function` &&
              (n === `formAction`
                ? (t !== `input` && $(e, t, `name`, i.name, i, null),
                  $(e, t, `formEncType`, i.formEncType, i, null),
                  $(e, t, `formMethod`, i.formMethod, i, null),
                  $(e, t, `formTarget`, i.formTarget, i, null))
                : ($(e, t, `encType`, i.encType, i, null),
                  $(e, t, `method`, i.method, i, null),
                  $(e, t, `target`, i.target, i, null)));
          if (r == null || typeof r == `symbol` || typeof r == `boolean`) {
            e.removeAttribute(n);
            break;
          }
          ((r = $t(`` + r)), e.setAttribute(n, r));
          break;
        case `onClick`:
          r != null && (e.onclick = en);
          break;
        case `onScroll`:
          r != null && Q(`scroll`, e);
          break;
        case `onScrollEnd`:
          r != null && Q(`scrollend`, e);
          break;
        case `dangerouslySetInnerHTML`:
          if (r != null) {
            if (typeof r != `object` || !(`__html` in r)) throw Error(s(61));
            if (((n = r.__html), n != null)) {
              if (i.children != null) throw Error(s(60));
              e.innerHTML = n;
            }
          }
          break;
        case `multiple`:
          e.multiple = r && typeof r != `function` && typeof r != `symbol`;
          break;
        case `muted`:
          e.muted = r && typeof r != `function` && typeof r != `symbol`;
          break;
        case `suppressContentEditableWarning`:
        case `suppressHydrationWarning`:
        case `defaultValue`:
        case `defaultChecked`:
        case `innerHTML`:
        case `ref`:
          break;
        case `autoFocus`:
          break;
        case `xlinkHref`:
          if (
            r == null ||
            typeof r == `function` ||
            typeof r == `boolean` ||
            typeof r == `symbol`
          ) {
            e.removeAttribute(`xlink:href`);
            break;
          }
          ((n = $t(`` + r)),
            e.setAttributeNS(`http://www.w3.org/1999/xlink`, `xlink:href`, n));
          break;
        case `contentEditable`:
        case `spellCheck`:
        case `draggable`:
        case `value`:
        case `autoReverse`:
        case `externalResourcesRequired`:
        case `focusable`:
        case `preserveAlpha`:
          r != null && typeof r != `function` && typeof r != `symbol`
            ? e.setAttribute(n, `` + r)
            : e.removeAttribute(n);
          break;
        case `inert`:
        case `allowFullScreen`:
        case `async`:
        case `autoPlay`:
        case `controls`:
        case `default`:
        case `defer`:
        case `disabled`:
        case `disablePictureInPicture`:
        case `disableRemotePlayback`:
        case `formNoValidate`:
        case `hidden`:
        case `loop`:
        case `noModule`:
        case `noValidate`:
        case `open`:
        case `playsInline`:
        case `readOnly`:
        case `required`:
        case `reversed`:
        case `scoped`:
        case `seamless`:
        case `itemScope`:
          r && typeof r != `function` && typeof r != `symbol`
            ? e.setAttribute(n, ``)
            : e.removeAttribute(n);
          break;
        case `capture`:
        case `download`:
          !0 === r
            ? e.setAttribute(n, ``)
            : !1 !== r &&
                r != null &&
                typeof r != `function` &&
                typeof r != `symbol`
              ? e.setAttribute(n, r)
              : e.removeAttribute(n);
          break;
        case `cols`:
        case `rows`:
        case `size`:
        case `span`:
          r != null &&
          typeof r != `function` &&
          typeof r != `symbol` &&
          !isNaN(r) &&
          1 <= r
            ? e.setAttribute(n, r)
            : e.removeAttribute(n);
          break;
        case `rowSpan`:
        case `start`:
          r == null ||
          typeof r == `function` ||
          typeof r == `symbol` ||
          isNaN(r)
            ? e.removeAttribute(n)
            : e.setAttribute(n, r);
          break;
        case `popover`:
          (Q(`beforetoggle`, e), Q(`toggle`, e), kt(e, `popover`, r));
          break;
        case `xlinkActuate`:
          jt(e, `http://www.w3.org/1999/xlink`, `xlink:actuate`, r);
          break;
        case `xlinkArcrole`:
          jt(e, `http://www.w3.org/1999/xlink`, `xlink:arcrole`, r);
          break;
        case `xlinkRole`:
          jt(e, `http://www.w3.org/1999/xlink`, `xlink:role`, r);
          break;
        case `xlinkShow`:
          jt(e, `http://www.w3.org/1999/xlink`, `xlink:show`, r);
          break;
        case `xlinkTitle`:
          jt(e, `http://www.w3.org/1999/xlink`, `xlink:title`, r);
          break;
        case `xlinkType`:
          jt(e, `http://www.w3.org/1999/xlink`, `xlink:type`, r);
          break;
        case `xmlBase`:
          jt(e, `http://www.w3.org/XML/1998/namespace`, `xml:base`, r);
          break;
        case `xmlLang`:
          jt(e, `http://www.w3.org/XML/1998/namespace`, `xml:lang`, r);
          break;
        case `xmlSpace`:
          jt(e, `http://www.w3.org/XML/1998/namespace`, `xml:space`, r);
          break;
        case `is`:
          kt(e, `is`, r);
          break;
        case `innerText`:
        case `textContent`:
          break;
        default:
          (!(2 < n.length) ||
            (n[0] !== `o` && n[0] !== `O`) ||
            (n[1] !== `n` && n[1] !== `N`)) &&
            ((n = Zt.get(n) || n), kt(e, n, r));
      }
    }
    function Nd(e, t, n, r, i, a) {
      switch (n) {
        case `style`:
          Yt(e, r, a);
          break;
        case `dangerouslySetInnerHTML`:
          if (r != null) {
            if (typeof r != `object` || !(`__html` in r)) throw Error(s(61));
            if (((n = r.__html), n != null)) {
              if (i.children != null) throw Error(s(60));
              e.innerHTML = n;
            }
          }
          break;
        case `children`:
          typeof r == `string`
            ? Kt(e, r)
            : (typeof r == `number` || typeof r == `bigint`) && Kt(e, `` + r);
          break;
        case `onScroll`:
          r != null && Q(`scroll`, e);
          break;
        case `onScrollEnd`:
          r != null && Q(`scrollend`, e);
          break;
        case `onClick`:
          r != null && (e.onclick = en);
          break;
        case `suppressContentEditableWarning`:
        case `suppressHydrationWarning`:
        case `innerHTML`:
        case `ref`:
          break;
        case `innerText`:
        case `textContent`:
          break;
        default:
          if (!St.hasOwnProperty(n))
            a: {
              if (
                n[0] === `o` &&
                n[1] === `n` &&
                ((i = n.endsWith(`Capture`)),
                (t = n.slice(2, i ? n.length - 7 : void 0)),
                (a = e[ut] || null),
                (a = a == null ? null : a[n]),
                typeof a == `function` && e.removeEventListener(t, a, i),
                typeof r == `function`)
              ) {
                (typeof a != `function` &&
                  a !== null &&
                  (n in e
                    ? (e[n] = null)
                    : e.hasAttribute(n) && e.removeAttribute(n)),
                  e.addEventListener(t, r, i));
                break a;
              }
              n in e
                ? (e[n] = r)
                : !0 === r
                  ? e.setAttribute(n, ``)
                  : kt(e, n, r);
            }
      }
    }
    function Pd(e, t, n) {
      switch (t) {
        case `div`:
        case `span`:
        case `svg`:
        case `path`:
        case `a`:
        case `g`:
        case `p`:
        case `li`:
          break;
        case `img`:
          (Q(`error`, e), Q(`load`, e));
          var r = !1,
            i = !1,
            a;
          for (a in n)
            if (n.hasOwnProperty(a)) {
              var o = n[a];
              if (o != null)
                switch (a) {
                  case `src`:
                    r = !0;
                    break;
                  case `srcSet`:
                    i = !0;
                    break;
                  case `children`:
                  case `dangerouslySetInnerHTML`:
                    throw Error(s(137, t));
                  default:
                    $(e, t, a, o, n, null);
                }
            }
          (i && $(e, t, `srcSet`, n.srcSet, n, null),
            r && $(e, t, `src`, n.src, n, null));
          return;
        case `input`:
          Q(`invalid`, e);
          var c = (a = o = i = null),
            l = null,
            u = null;
          for (r in n)
            if (n.hasOwnProperty(r)) {
              var d = n[r];
              if (d != null)
                switch (r) {
                  case `name`:
                    i = d;
                    break;
                  case `type`:
                    o = d;
                    break;
                  case `checked`:
                    l = d;
                    break;
                  case `defaultChecked`:
                    u = d;
                    break;
                  case `value`:
                    a = d;
                    break;
                  case `defaultValue`:
                    c = d;
                    break;
                  case `children`:
                  case `dangerouslySetInnerHTML`:
                    if (d != null) throw Error(s(137, t));
                    break;
                  default:
                    $(e, t, r, d, n, null);
                }
            }
          Vt(e, a, c, l, u, o, i, !1);
          return;
        case `select`:
          for (i in (Q(`invalid`, e), (r = o = a = null), n))
            if (n.hasOwnProperty(i) && ((c = n[i]), c != null))
              switch (i) {
                case `value`:
                  a = c;
                  break;
                case `defaultValue`:
                  o = c;
                  break;
                case `multiple`:
                  r = c;
                default:
                  $(e, t, i, c, n, null);
              }
          ((t = a),
            (n = o),
            (e.multiple = !!r),
            t == null ? n != null && Ut(e, !!r, n, !0) : Ut(e, !!r, t, !1));
          return;
        case `textarea`:
          for (o in (Q(`invalid`, e), (a = i = r = null), n))
            if (n.hasOwnProperty(o) && ((c = n[o]), c != null))
              switch (o) {
                case `value`:
                  r = c;
                  break;
                case `defaultValue`:
                  i = c;
                  break;
                case `children`:
                  a = c;
                  break;
                case `dangerouslySetInnerHTML`:
                  if (c != null) throw Error(s(91));
                  break;
                default:
                  $(e, t, o, c, n, null);
              }
          Gt(e, r, i, a);
          return;
        case `option`:
          for (l in n)
            if (n.hasOwnProperty(l) && ((r = n[l]), r != null))
              switch (l) {
                case `selected`:
                  e.selected =
                    r && typeof r != `function` && typeof r != `symbol`;
                  break;
                default:
                  $(e, t, l, r, n, null);
              }
          return;
        case `dialog`:
          (Q(`beforetoggle`, e), Q(`toggle`, e), Q(`cancel`, e), Q(`close`, e));
          break;
        case `iframe`:
        case `object`:
          Q(`load`, e);
          break;
        case `video`:
        case `audio`:
          for (r = 0; r < _d.length; r++) Q(_d[r], e);
          break;
        case `image`:
          (Q(`error`, e), Q(`load`, e));
          break;
        case `details`:
          Q(`toggle`, e);
          break;
        case `embed`:
        case `source`:
        case `link`:
          (Q(`error`, e), Q(`load`, e));
        case `area`:
        case `base`:
        case `br`:
        case `col`:
        case `hr`:
        case `keygen`:
        case `meta`:
        case `param`:
        case `track`:
        case `wbr`:
        case `menuitem`:
          for (u in n)
            if (n.hasOwnProperty(u) && ((r = n[u]), r != null))
              switch (u) {
                case `children`:
                case `dangerouslySetInnerHTML`:
                  throw Error(s(137, t));
                default:
                  $(e, t, u, r, n, null);
              }
          return;
        default:
          if (Xt(t)) {
            for (d in n)
              n.hasOwnProperty(d) &&
                ((r = n[d]), r !== void 0 && Nd(e, t, d, r, n, void 0));
            return;
          }
      }
      for (c in n)
        n.hasOwnProperty(c) &&
          ((r = n[c]), r != null && $(e, t, c, r, n, null));
    }
    function Fd(e, t, n, r) {
      switch (t) {
        case `div`:
        case `span`:
        case `svg`:
        case `path`:
        case `a`:
        case `g`:
        case `p`:
        case `li`:
          break;
        case `input`:
          var i = null,
            a = null,
            o = null,
            c = null,
            l = null,
            u = null,
            d = null;
          for (m in n) {
            var f = n[m];
            if (n.hasOwnProperty(m) && f != null)
              switch (m) {
                case `checked`:
                  break;
                case `value`:
                  break;
                case `defaultValue`:
                  l = f;
                default:
                  r.hasOwnProperty(m) || $(e, t, m, null, r, f);
              }
          }
          for (var p in r) {
            var m = r[p];
            if (((f = n[p]), r.hasOwnProperty(p) && (m != null || f != null)))
              switch (p) {
                case `type`:
                  a = m;
                  break;
                case `name`:
                  i = m;
                  break;
                case `checked`:
                  u = m;
                  break;
                case `defaultChecked`:
                  d = m;
                  break;
                case `value`:
                  o = m;
                  break;
                case `defaultValue`:
                  c = m;
                  break;
                case `children`:
                case `dangerouslySetInnerHTML`:
                  if (m != null) throw Error(s(137, t));
                  break;
                default:
                  m !== f && $(e, t, p, m, r, f);
              }
          }
          Bt(e, o, c, l, u, d, a, i);
          return;
        case `select`:
          for (a in ((m = o = c = p = null), n))
            if (((l = n[a]), n.hasOwnProperty(a) && l != null))
              switch (a) {
                case `value`:
                  break;
                case `multiple`:
                  m = l;
                default:
                  r.hasOwnProperty(a) || $(e, t, a, null, r, l);
              }
          for (i in r)
            if (
              ((a = r[i]),
              (l = n[i]),
              r.hasOwnProperty(i) && (a != null || l != null))
            )
              switch (i) {
                case `value`:
                  p = a;
                  break;
                case `defaultValue`:
                  c = a;
                  break;
                case `multiple`:
                  o = a;
                default:
                  a !== l && $(e, t, i, a, r, l);
              }
          ((t = c),
            (n = o),
            (r = m),
            p == null
              ? !!r != !!n &&
                (t == null ? Ut(e, !!n, n ? [] : ``, !1) : Ut(e, !!n, t, !0))
              : Ut(e, !!n, p, !1));
          return;
        case `textarea`:
          for (c in ((m = p = null), n))
            if (
              ((i = n[c]),
              n.hasOwnProperty(c) && i != null && !r.hasOwnProperty(c))
            )
              switch (c) {
                case `value`:
                  break;
                case `children`:
                  break;
                default:
                  $(e, t, c, null, r, i);
              }
          for (o in r)
            if (
              ((i = r[o]),
              (a = n[o]),
              r.hasOwnProperty(o) && (i != null || a != null))
            )
              switch (o) {
                case `value`:
                  p = i;
                  break;
                case `defaultValue`:
                  m = i;
                  break;
                case `children`:
                  break;
                case `dangerouslySetInnerHTML`:
                  if (i != null) throw Error(s(91));
                  break;
                default:
                  i !== a && $(e, t, o, i, r, a);
              }
          Wt(e, p, m);
          return;
        case `option`:
          for (var h in n)
            if (
              ((p = n[h]),
              n.hasOwnProperty(h) && p != null && !r.hasOwnProperty(h))
            )
              switch (h) {
                case `selected`:
                  e.selected = !1;
                  break;
                default:
                  $(e, t, h, null, r, p);
              }
          for (l in r)
            if (
              ((p = r[l]),
              (m = n[l]),
              r.hasOwnProperty(l) && p !== m && (p != null || m != null))
            )
              switch (l) {
                case `selected`:
                  e.selected =
                    p && typeof p != `function` && typeof p != `symbol`;
                  break;
                default:
                  $(e, t, l, p, r, m);
              }
          return;
        case `img`:
        case `link`:
        case `area`:
        case `base`:
        case `br`:
        case `col`:
        case `embed`:
        case `hr`:
        case `keygen`:
        case `meta`:
        case `param`:
        case `source`:
        case `track`:
        case `wbr`:
        case `menuitem`:
          for (var g in n)
            ((p = n[g]),
              n.hasOwnProperty(g) &&
                p != null &&
                !r.hasOwnProperty(g) &&
                $(e, t, g, null, r, p));
          for (u in r)
            if (
              ((p = r[u]),
              (m = n[u]),
              r.hasOwnProperty(u) && p !== m && (p != null || m != null))
            )
              switch (u) {
                case `children`:
                case `dangerouslySetInnerHTML`:
                  if (p != null) throw Error(s(137, t));
                  break;
                default:
                  $(e, t, u, p, r, m);
              }
          return;
        default:
          if (Xt(t)) {
            for (var _ in n)
              ((p = n[_]),
                n.hasOwnProperty(_) &&
                  p !== void 0 &&
                  !r.hasOwnProperty(_) &&
                  Nd(e, t, _, void 0, r, p));
            for (d in r)
              ((p = r[d]),
                (m = n[d]),
                !r.hasOwnProperty(d) ||
                  p === m ||
                  (p === void 0 && m === void 0) ||
                  Nd(e, t, d, p, r, m));
            return;
          }
      }
      for (var v in n)
        ((p = n[v]),
          n.hasOwnProperty(v) &&
            p != null &&
            !r.hasOwnProperty(v) &&
            $(e, t, v, null, r, p));
      for (f in r)
        ((p = r[f]),
          (m = n[f]),
          !r.hasOwnProperty(f) ||
            p === m ||
            (p == null && m == null) ||
            $(e, t, f, p, r, m));
    }
    function Id(e) {
      switch (e) {
        case `css`:
        case `script`:
        case `font`:
        case `img`:
        case `image`:
        case `input`:
        case `link`:
          return !0;
        default:
          return !1;
      }
    }
    function Ld() {
      if (typeof performance.getEntriesByType == `function`) {
        for (
          var e = 0, t = 0, n = performance.getEntriesByType(`resource`), r = 0;
          r < n.length;
          r++
        ) {
          var i = n[r],
            a = i.transferSize,
            o = i.initiatorType,
            s = i.duration;
          if (a && s && Id(o)) {
            for (o = 0, s = i.responseEnd, r += 1; r < n.length; r++) {
              var c = n[r],
                l = c.startTime;
              if (l > s) break;
              var u = c.transferSize,
                d = c.initiatorType;
              u &&
                Id(d) &&
                ((c = c.responseEnd),
                (o += u * (c < s ? 1 : (s - l) / (c - l))));
            }
            if ((--r, (t += (8 * (a + o)) / (i.duration / 1e3)), e++, 10 < e))
              break;
          }
        }
        if (0 < e) return t / e / 1e6;
      }
      return navigator.connection &&
        ((e = navigator.connection.downlink), typeof e == `number`)
        ? e
        : 5;
    }
    var Rd = null,
      zd = null;
    function Bd(e) {
      return e.nodeType === 9 ? e : e.ownerDocument;
    }
    function Vd(e) {
      switch (e) {
        case `http://www.w3.org/2000/svg`:
          return 1;
        case `http://www.w3.org/1998/Math/MathML`:
          return 2;
        default:
          return 0;
      }
    }
    function Hd(e, t) {
      if (e === 0)
        switch (t) {
          case `svg`:
            return 1;
          case `math`:
            return 2;
          default:
            return 0;
        }
      return e === 1 && t === `foreignObject` ? 0 : e;
    }
    function Ud(e, t) {
      return (
        e === `textarea` ||
        e === `noscript` ||
        typeof t.children == `string` ||
        typeof t.children == `number` ||
        typeof t.children == `bigint` ||
        (typeof t.dangerouslySetInnerHTML == `object` &&
          t.dangerouslySetInnerHTML !== null &&
          t.dangerouslySetInnerHTML.__html != null)
      );
    }
    var Wd = null;
    function Gd() {
      var e = window.event;
      return e && e.type === `popstate`
        ? e === Wd
          ? !1
          : ((Wd = e), !0)
        : ((Wd = null), !1);
    }
    var Kd = typeof setTimeout == `function` ? setTimeout : void 0,
      qd = typeof clearTimeout == `function` ? clearTimeout : void 0,
      Jd = typeof Promise == `function` ? Promise : void 0,
      Yd =
        typeof queueMicrotask == `function`
          ? queueMicrotask
          : Jd === void 0
            ? Kd
            : function (e) {
                return Jd.resolve(null).then(e).catch(Xd);
              };
    function Xd(e) {
      setTimeout(function () {
        throw e;
      });
    }
    function Zd(e) {
      return e === `head`;
    }
    function Qd(e, t) {
      var n = t,
        r = 0;
      do {
        var i = n.nextSibling;
        if ((e.removeChild(n), i && i.nodeType === 8))
          if (((n = i.data), n === `/$` || n === `/&`)) {
            if (r === 0) {
              (e.removeChild(i), Np(t));
              return;
            }
            r--;
          } else if (
            n === `$` ||
            n === `$?` ||
            n === `$~` ||
            n === `$!` ||
            n === `&`
          )
            r++;
          else if (n === `html`) pf(e.ownerDocument.documentElement);
          else if (n === `head`) {
            ((n = e.ownerDocument.head), pf(n));
            for (var a = n.firstChild; a;) {
              var o = a.nextSibling,
                s = a.nodeName;
              (a[mt] ||
                s === `SCRIPT` ||
                s === `STYLE` ||
                (s === `LINK` && a.rel.toLowerCase() === `stylesheet`) ||
                n.removeChild(a),
                (a = o));
            }
          } else n === `body` && pf(e.ownerDocument.body);
        n = i;
      } while (n);
      Np(t);
    }
    function $d(e, t) {
      var n = e;
      e = 0;
      do {
        var r = n.nextSibling;
        if (
          (n.nodeType === 1
            ? t
              ? ((n._stashedDisplay = n.style.display),
                (n.style.display = `none`))
              : ((n.style.display = n._stashedDisplay || ``),
                n.getAttribute(`style`) === `` && n.removeAttribute(`style`))
            : n.nodeType === 3 &&
              (t
                ? ((n._stashedText = n.nodeValue), (n.nodeValue = ``))
                : (n.nodeValue = n._stashedText || ``)),
          r && r.nodeType === 8)
        )
          if (((n = r.data), n === `/$`)) {
            if (e === 0) break;
            e--;
          } else (n !== `$` && n !== `$?` && n !== `$~` && n !== `$!`) || e++;
        n = r;
      } while (n);
    }
    function ef(e) {
      var t = e.firstChild;
      for (t && t.nodeType === 10 && (t = t.nextSibling); t;) {
        var n = t;
        switch (((t = t.nextSibling), n.nodeName)) {
          case `HTML`:
          case `HEAD`:
          case `BODY`:
            (ef(n), ht(n));
            continue;
          case `SCRIPT`:
          case `STYLE`:
            continue;
          case `LINK`:
            if (n.rel.toLowerCase() === `stylesheet`) continue;
        }
        e.removeChild(n);
      }
    }
    function tf(e, t, n, r) {
      for (; e.nodeType === 1;) {
        var i = n;
        if (e.nodeName.toLowerCase() !== t.toLowerCase()) {
          if (!r && (e.nodeName !== `INPUT` || e.type !== `hidden`)) break;
        } else if (!r)
          if (t === `input` && e.type === `hidden`) {
            var a = i.name == null ? null : `` + i.name;
            if (i.type === `hidden` && e.getAttribute(`name`) === a) return e;
          } else return e;
        else if (!e[mt])
          switch (t) {
            case `meta`:
              if (!e.hasAttribute(`itemprop`)) break;
              return e;
            case `link`:
              if (
                ((a = e.getAttribute(`rel`)),
                (a === `stylesheet` && e.hasAttribute(`data-precedence`)) ||
                  a !== i.rel ||
                  e.getAttribute(`href`) !==
                    (i.href == null || i.href === `` ? null : i.href) ||
                  e.getAttribute(`crossorigin`) !==
                    (i.crossOrigin == null ? null : i.crossOrigin) ||
                  e.getAttribute(`title`) !==
                    (i.title == null ? null : i.title))
              )
                break;
              return e;
            case `style`:
              if (e.hasAttribute(`data-precedence`)) break;
              return e;
            case `script`:
              if (
                ((a = e.getAttribute(`src`)),
                (a !== (i.src == null ? null : i.src) ||
                  e.getAttribute(`type`) !== (i.type == null ? null : i.type) ||
                  e.getAttribute(`crossorigin`) !==
                    (i.crossOrigin == null ? null : i.crossOrigin)) &&
                  a &&
                  e.hasAttribute(`async`) &&
                  !e.hasAttribute(`itemprop`))
              )
                break;
              return e;
            default:
              return e;
          }
        if (((e = cf(e.nextSibling)), e === null)) break;
      }
      return null;
    }
    function nf(e, t, n) {
      if (t === ``) return null;
      for (; e.nodeType !== 3;)
        if (
          ((e.nodeType !== 1 ||
            e.nodeName !== `INPUT` ||
            e.type !== `hidden`) &&
            !n) ||
          ((e = cf(e.nextSibling)), e === null)
        )
          return null;
      return e;
    }
    function rf(e, t) {
      for (; e.nodeType !== 8;)
        if (
          ((e.nodeType !== 1 ||
            e.nodeName !== `INPUT` ||
            e.type !== `hidden`) &&
            !t) ||
          ((e = cf(e.nextSibling)), e === null)
        )
          return null;
      return e;
    }
    function af(e) {
      return e.data === `$?` || e.data === `$~`;
    }
    function of(e) {
      return (
        e.data === `$!` ||
        (e.data === `$?` && e.ownerDocument.readyState !== `loading`)
      );
    }
    function sf(e, t) {
      var n = e.ownerDocument;
      if (e.data === `$~`) e._reactRetry = t;
      else if (e.data !== `$?` || n.readyState !== `loading`) t();
      else {
        var r = function () {
          (t(), n.removeEventListener(`DOMContentLoaded`, r));
        };
        (n.addEventListener(`DOMContentLoaded`, r), (e._reactRetry = r));
      }
    }
    function cf(e) {
      for (; e != null; e = e.nextSibling) {
        var t = e.nodeType;
        if (t === 1 || t === 3) break;
        if (t === 8) {
          if (
            ((t = e.data),
            t === `$` ||
              t === `$!` ||
              t === `$?` ||
              t === `$~` ||
              t === `&` ||
              t === `F!` ||
              t === `F`)
          )
            break;
          if (t === `/$` || t === `/&`) return null;
        }
      }
      return e;
    }
    var lf = null;
    function uf(e) {
      e = e.nextSibling;
      for (var t = 0; e;) {
        if (e.nodeType === 8) {
          var n = e.data;
          if (n === `/$` || n === `/&`) {
            if (t === 0) return cf(e.nextSibling);
            t--;
          } else
            (n !== `$` &&
              n !== `$!` &&
              n !== `$?` &&
              n !== `$~` &&
              n !== `&`) ||
              t++;
        }
        e = e.nextSibling;
      }
      return null;
    }
    function df(e) {
      e = e.previousSibling;
      for (var t = 0; e;) {
        if (e.nodeType === 8) {
          var n = e.data;
          if (
            n === `$` ||
            n === `$!` ||
            n === `$?` ||
            n === `$~` ||
            n === `&`
          ) {
            if (t === 0) return e;
            t--;
          } else (n !== `/$` && n !== `/&`) || t++;
        }
        e = e.previousSibling;
      }
      return null;
    }
    function ff(e, t, n) {
      switch (((t = Bd(n)), e)) {
        case `html`:
          if (((e = t.documentElement), !e)) throw Error(s(452));
          return e;
        case `head`:
          if (((e = t.head), !e)) throw Error(s(453));
          return e;
        case `body`:
          if (((e = t.body), !e)) throw Error(s(454));
          return e;
        default:
          throw Error(s(451));
      }
    }
    function pf(e) {
      for (var t = e.attributes; t.length;) e.removeAttributeNode(t[0]);
      ht(e);
    }
    var mf = new Map(),
      hf = new Set();
    function gf(e) {
      return typeof e.getRootNode == `function`
        ? e.getRootNode()
        : e.nodeType === 9
          ? e
          : e.ownerDocument;
    }
    var _f = D.d;
    D.d = { f: vf, r: yf, D: Sf, C: Cf, L: wf, m: Tf, X: Df, S: Ef, M: Of };
    function vf() {
      var e = _f.f(),
        t = bu();
      return e || t;
    }
    function yf(e) {
      var t = _t(e);
      t !== null && t.tag === 5 && t.type === `form` ? ws(t) : _f.r(e);
    }
    var bf = typeof document > `u` ? null : document;
    function xf(e, t, n) {
      var r = bf;
      if (r && typeof t == `string` && t) {
        var i = zt(t);
        ((i = `link[rel="` + e + `"][href="` + i + `"]`),
          typeof n == `string` && (i += `[crossorigin="` + n + `"]`),
          hf.has(i) ||
            (hf.add(i),
            (e = { rel: e, crossOrigin: n, href: t }),
            r.querySelector(i) === null &&
              ((t = r.createElement(`link`)),
              Pd(t, `link`, e),
              bt(t),
              r.head.appendChild(t))));
      }
    }
    function Sf(e) {
      (_f.D(e), xf(`dns-prefetch`, e, null));
    }
    function Cf(e, t) {
      (_f.C(e, t), xf(`preconnect`, e, t));
    }
    function wf(e, t, n) {
      _f.L(e, t, n);
      var r = bf;
      if (r && e && t) {
        var i = `link[rel="preload"][as="` + zt(t) + `"]`;
        t === `image` && n && n.imageSrcSet
          ? ((i += `[imagesrcset="` + zt(n.imageSrcSet) + `"]`),
            typeof n.imageSizes == `string` &&
              (i += `[imagesizes="` + zt(n.imageSizes) + `"]`))
          : (i += `[href="` + zt(e) + `"]`);
        var a = i;
        switch (t) {
          case `style`:
            a = Af(e);
            break;
          case `script`:
            a = Pf(e);
        }
        mf.has(a) ||
          ((e = h(
            {
              rel: `preload`,
              href: t === `image` && n && n.imageSrcSet ? void 0 : e,
              as: t,
            },
            n,
          )),
          mf.set(a, e),
          r.querySelector(i) !== null ||
            (t === `style` && r.querySelector(jf(a))) ||
            (t === `script` && r.querySelector(Ff(a))) ||
            ((t = r.createElement(`link`)),
            Pd(t, `link`, e),
            bt(t),
            r.head.appendChild(t)));
      }
    }
    function Tf(e, t) {
      _f.m(e, t);
      var n = bf;
      if (n && e) {
        var r = t && typeof t.as == `string` ? t.as : `script`,
          i =
            `link[rel="modulepreload"][as="` +
            zt(r) +
            `"][href="` +
            zt(e) +
            `"]`,
          a = i;
        switch (r) {
          case `audioworklet`:
          case `paintworklet`:
          case `serviceworker`:
          case `sharedworker`:
          case `worker`:
          case `script`:
            a = Pf(e);
        }
        if (
          !mf.has(a) &&
          ((e = h({ rel: `modulepreload`, href: e }, t)),
          mf.set(a, e),
          n.querySelector(i) === null)
        ) {
          switch (r) {
            case `audioworklet`:
            case `paintworklet`:
            case `serviceworker`:
            case `sharedworker`:
            case `worker`:
            case `script`:
              if (n.querySelector(Ff(a))) return;
          }
          ((r = n.createElement(`link`)),
            Pd(r, `link`, e),
            bt(r),
            n.head.appendChild(r));
        }
      }
    }
    function Ef(e, t, n) {
      _f.S(e, t, n);
      var r = bf;
      if (r && e) {
        var i = yt(r).hoistableStyles,
          a = Af(e);
        t ||= `default`;
        var o = i.get(a);
        if (!o) {
          var s = { loading: 0, preload: null };
          if ((o = r.querySelector(jf(a)))) s.loading = 5;
          else {
            ((e = h({ rel: `stylesheet`, href: e, "data-precedence": t }, n)),
              (n = mf.get(a)) && Rf(e, n));
            var c = (o = r.createElement(`link`));
            (bt(c),
              Pd(c, `link`, e),
              (c._p = new Promise(function (e, t) {
                ((c.onload = e), (c.onerror = t));
              })),
              c.addEventListener(`load`, function () {
                s.loading |= 1;
              }),
              c.addEventListener(`error`, function () {
                s.loading |= 2;
              }),
              (s.loading |= 4),
              Lf(o, t, r));
          }
          ((o = { type: `stylesheet`, instance: o, count: 1, state: s }),
            i.set(a, o));
        }
      }
    }
    function Df(e, t) {
      _f.X(e, t);
      var n = bf;
      if (n && e) {
        var r = yt(n).hoistableScripts,
          i = Pf(e),
          a = r.get(i);
        a ||
          ((a = n.querySelector(Ff(i))),
          a ||
            ((e = h({ src: e, async: !0 }, t)),
            (t = mf.get(i)) && zf(e, t),
            (a = n.createElement(`script`)),
            bt(a),
            Pd(a, `link`, e),
            n.head.appendChild(a)),
          (a = { type: `script`, instance: a, count: 1, state: null }),
          r.set(i, a));
      }
    }
    function Of(e, t) {
      _f.M(e, t);
      var n = bf;
      if (n && e) {
        var r = yt(n).hoistableScripts,
          i = Pf(e),
          a = r.get(i);
        a ||
          ((a = n.querySelector(Ff(i))),
          a ||
            ((e = h({ src: e, async: !0, type: `module` }, t)),
            (t = mf.get(i)) && zf(e, t),
            (a = n.createElement(`script`)),
            bt(a),
            Pd(a, `link`, e),
            n.head.appendChild(a)),
          (a = { type: `script`, instance: a, count: 1, state: null }),
          r.set(i, a));
      }
    }
    function kf(e, t, n, r) {
      var i = (i = _e.current) ? gf(i) : null;
      if (!i) throw Error(s(446));
      switch (e) {
        case `meta`:
        case `title`:
          return null;
        case `style`:
          return typeof n.precedence == `string` && typeof n.href == `string`
            ? ((t = Af(n.href)),
              (n = yt(i).hoistableStyles),
              (r = n.get(t)),
              r ||
                ((r = { type: `style`, instance: null, count: 0, state: null }),
                n.set(t, r)),
              r)
            : { type: `void`, instance: null, count: 0, state: null };
        case `link`:
          if (
            n.rel === `stylesheet` &&
            typeof n.href == `string` &&
            typeof n.precedence == `string`
          ) {
            e = Af(n.href);
            var a = yt(i).hoistableStyles,
              o = a.get(e);
            if (
              (o ||
                ((i = i.ownerDocument || i),
                (o = {
                  type: `stylesheet`,
                  instance: null,
                  count: 0,
                  state: { loading: 0, preload: null },
                }),
                a.set(e, o),
                (a = i.querySelector(jf(e))) &&
                  !a._p &&
                  ((o.instance = a), (o.state.loading = 5)),
                mf.has(e) ||
                  ((n = {
                    rel: `preload`,
                    as: `style`,
                    href: n.href,
                    crossOrigin: n.crossOrigin,
                    integrity: n.integrity,
                    media: n.media,
                    hrefLang: n.hrefLang,
                    referrerPolicy: n.referrerPolicy,
                  }),
                  mf.set(e, n),
                  a || Nf(i, e, n, o.state))),
              t && r === null)
            )
              throw Error(s(528, ``));
            return o;
          }
          if (t && r !== null) throw Error(s(529, ``));
          return null;
        case `script`:
          return (
            (t = n.async),
            (n = n.src),
            typeof n == `string` &&
            t &&
            typeof t != `function` &&
            typeof t != `symbol`
              ? ((t = Pf(n)),
                (n = yt(i).hoistableScripts),
                (r = n.get(t)),
                r ||
                  ((r = {
                    type: `script`,
                    instance: null,
                    count: 0,
                    state: null,
                  }),
                  n.set(t, r)),
                r)
              : { type: `void`, instance: null, count: 0, state: null }
          );
        default:
          throw Error(s(444, e));
      }
    }
    function Af(e) {
      return `href="` + zt(e) + `"`;
    }
    function jf(e) {
      return `link[rel="stylesheet"][` + e + `]`;
    }
    function Mf(e) {
      return h({}, e, { "data-precedence": e.precedence, precedence: null });
    }
    function Nf(e, t, n, r) {
      e.querySelector(`link[rel="preload"][as="style"][` + t + `]`)
        ? (r.loading = 1)
        : ((t = e.createElement(`link`)),
          (r.preload = t),
          t.addEventListener(`load`, function () {
            return (r.loading |= 1);
          }),
          t.addEventListener(`error`, function () {
            return (r.loading |= 2);
          }),
          Pd(t, `link`, n),
          bt(t),
          e.head.appendChild(t));
    }
    function Pf(e) {
      return `[src="` + zt(e) + `"]`;
    }
    function Ff(e) {
      return `script[async]` + e;
    }
    function If(e, t, n) {
      if ((t.count++, t.instance === null))
        switch (t.type) {
          case `style`:
            var r = e.querySelector(`style[data-href~="` + zt(n.href) + `"]`);
            if (r) return ((t.instance = r), bt(r), r);
            var i = h({}, n, {
              "data-href": n.href,
              "data-precedence": n.precedence,
              href: null,
              precedence: null,
            });
            return (
              (r = (e.ownerDocument || e).createElement(`style`)),
              bt(r),
              Pd(r, `style`, i),
              Lf(r, n.precedence, e),
              (t.instance = r)
            );
          case `stylesheet`:
            i = Af(n.href);
            var a = e.querySelector(jf(i));
            if (a) return ((t.state.loading |= 4), (t.instance = a), bt(a), a);
            ((r = Mf(n)),
              (i = mf.get(i)) && Rf(r, i),
              (a = (e.ownerDocument || e).createElement(`link`)),
              bt(a));
            var o = a;
            return (
              (o._p = new Promise(function (e, t) {
                ((o.onload = e), (o.onerror = t));
              })),
              Pd(a, `link`, r),
              (t.state.loading |= 4),
              Lf(a, n.precedence, e),
              (t.instance = a)
            );
          case `script`:
            return (
              (a = Pf(n.src)),
              (i = e.querySelector(Ff(a)))
                ? ((t.instance = i), bt(i), i)
                : ((r = n),
                  (i = mf.get(a)) && ((r = h({}, n)), zf(r, i)),
                  (e = e.ownerDocument || e),
                  (i = e.createElement(`script`)),
                  bt(i),
                  Pd(i, `link`, r),
                  e.head.appendChild(i),
                  (t.instance = i))
            );
          case `void`:
            return null;
          default:
            throw Error(s(443, t.type));
        }
      else
        t.type === `stylesheet` &&
          !(t.state.loading & 4) &&
          ((r = t.instance), (t.state.loading |= 4), Lf(r, n.precedence, e));
      return t.instance;
    }
    function Lf(e, t, n) {
      for (
        var r = n.querySelectorAll(
            `link[rel="stylesheet"][data-precedence],style[data-precedence]`,
          ),
          i = r.length ? r[r.length - 1] : null,
          a = i,
          o = 0;
        o < r.length;
        o++
      ) {
        var s = r[o];
        if (s.dataset.precedence === t) a = s;
        else if (a !== i) break;
      }
      a
        ? a.parentNode.insertBefore(e, a.nextSibling)
        : ((t = n.nodeType === 9 ? n.head : n),
          t.insertBefore(e, t.firstChild));
    }
    function Rf(e, t) {
      ((e.crossOrigin ??= t.crossOrigin),
        (e.referrerPolicy ??= t.referrerPolicy),
        (e.title ??= t.title));
    }
    function zf(e, t) {
      ((e.crossOrigin ??= t.crossOrigin),
        (e.referrerPolicy ??= t.referrerPolicy),
        (e.integrity ??= t.integrity));
    }
    var Bf = null;
    function Vf(e, t, n) {
      if (Bf === null) {
        var r = new Map(),
          i = (Bf = new Map());
        i.set(n, r);
      } else ((i = Bf), (r = i.get(n)), r || ((r = new Map()), i.set(n, r)));
      if (r.has(e)) return r;
      for (
        r.set(e, null), n = n.getElementsByTagName(e), i = 0;
        i < n.length;
        i++
      ) {
        var a = n[i];
        if (
          !(
            a[mt] ||
            a[F] ||
            (e === `link` && a.getAttribute(`rel`) === `stylesheet`)
          ) &&
          a.namespaceURI !== `http://www.w3.org/2000/svg`
        ) {
          var o = a.getAttribute(t) || ``;
          o = e + o;
          var s = r.get(o);
          s ? s.push(a) : r.set(o, [a]);
        }
      }
      return r;
    }
    function Hf(e, t, n) {
      ((e = e.ownerDocument || e),
        e.head.insertBefore(
          n,
          t === `title` ? e.querySelector(`head > title`) : null,
        ));
    }
    function Uf(e, t, n) {
      if (n === 1 || t.itemProp != null) return !1;
      switch (e) {
        case `meta`:
        case `title`:
          return !0;
        case `style`:
          if (
            typeof t.precedence != `string` ||
            typeof t.href != `string` ||
            t.href === ``
          )
            break;
          return !0;
        case `link`:
          if (
            typeof t.rel != `string` ||
            typeof t.href != `string` ||
            t.href === `` ||
            t.onLoad ||
            t.onError
          )
            break;
          switch (t.rel) {
            case `stylesheet`:
              return (
                (e = t.disabled),
                typeof t.precedence == `string` && e == null
              );
            default:
              return !0;
          }
        case `script`:
          if (
            t.async &&
            typeof t.async != `function` &&
            typeof t.async != `symbol` &&
            !t.onLoad &&
            !t.onError &&
            t.src &&
            typeof t.src == `string`
          )
            return !0;
      }
      return !1;
    }
    function Wf(e) {
      return !(e.type === `stylesheet` && !(e.state.loading & 3));
    }
    function Gf(e, t, n, r) {
      if (
        n.type === `stylesheet` &&
        (typeof r.media != `string` || !1 !== matchMedia(r.media).matches) &&
        !(n.state.loading & 4)
      ) {
        if (n.instance === null) {
          var i = Af(r.href),
            a = t.querySelector(jf(i));
          if (a) {
            ((t = a._p),
              typeof t == `object` &&
                t &&
                typeof t.then == `function` &&
                (e.count++, (e = Jf.bind(e)), t.then(e, e)),
              (n.state.loading |= 4),
              (n.instance = a),
              bt(a));
            return;
          }
          ((a = t.ownerDocument || t),
            (r = Mf(r)),
            (i = mf.get(i)) && Rf(r, i),
            (a = a.createElement(`link`)),
            bt(a));
          var o = a;
          ((o._p = new Promise(function (e, t) {
            ((o.onload = e), (o.onerror = t));
          })),
            Pd(a, `link`, r),
            (n.instance = a));
        }
        (e.stylesheets === null && (e.stylesheets = new Map()),
          e.stylesheets.set(n, t),
          (t = n.state.preload) &&
            !(n.state.loading & 3) &&
            (e.count++,
            (n = Jf.bind(e)),
            t.addEventListener(`load`, n),
            t.addEventListener(`error`, n)));
      }
    }
    var Kf = 0;
    function qf(e, t) {
      return (
        e.stylesheets && e.count === 0 && Xf(e, e.stylesheets),
        0 < e.count || 0 < e.imgCount
          ? function (n) {
              var r = setTimeout(function () {
                if ((e.stylesheets && Xf(e, e.stylesheets), e.unsuspend)) {
                  var t = e.unsuspend;
                  ((e.unsuspend = null), t());
                }
              }, 6e4 + t);
              0 < e.imgBytes && Kf === 0 && (Kf = 62500 * Ld());
              var i = setTimeout(
                function () {
                  if (
                    ((e.waitingForImages = !1),
                    e.count === 0 &&
                      (e.stylesheets && Xf(e, e.stylesheets), e.unsuspend))
                  ) {
                    var t = e.unsuspend;
                    ((e.unsuspend = null), t());
                  }
                },
                (e.imgBytes > Kf ? 50 : 800) + t,
              );
              return (
                (e.unsuspend = n),
                function () {
                  ((e.unsuspend = null), clearTimeout(r), clearTimeout(i));
                }
              );
            }
          : null
      );
    }
    function Jf() {
      if (
        (this.count--,
        this.count === 0 && (this.imgCount === 0 || !this.waitingForImages))
      ) {
        if (this.stylesheets) Xf(this, this.stylesheets);
        else if (this.unsuspend) {
          var e = this.unsuspend;
          ((this.unsuspend = null), e());
        }
      }
    }
    var Yf = null;
    function Xf(e, t) {
      ((e.stylesheets = null),
        e.unsuspend !== null &&
          (e.count++,
          (Yf = new Map()),
          t.forEach(Zf, e),
          (Yf = null),
          Jf.call(e)));
    }
    function Zf(e, t) {
      if (!(t.state.loading & 4)) {
        var n = Yf.get(e);
        if (n) var r = n.get(null);
        else {
          ((n = new Map()), Yf.set(e, n));
          for (
            var i = e.querySelectorAll(
                `link[data-precedence],style[data-precedence]`,
              ),
              a = 0;
            a < i.length;
            a++
          ) {
            var o = i[a];
            (o.nodeName === `LINK` || o.getAttribute(`media`) !== `not all`) &&
              (n.set(o.dataset.precedence, o), (r = o));
          }
          r && n.set(null, r);
        }
        ((i = t.instance),
          (o = i.getAttribute(`data-precedence`)),
          (a = n.get(o) || r),
          a === r && n.set(null, i),
          n.set(o, i),
          this.count++,
          (r = Jf.bind(this)),
          i.addEventListener(`load`, r),
          i.addEventListener(`error`, r),
          a
            ? a.parentNode.insertBefore(i, a.nextSibling)
            : ((e = e.nodeType === 9 ? e.head : e),
              e.insertBefore(i, e.firstChild)),
          (t.state.loading |= 4));
      }
    }
    var Qf = {
      $$typeof: C,
      Provider: null,
      Consumer: null,
      _currentValue: ue,
      _currentValue2: ue,
      _threadCount: 0,
    };
    function $f(e, t, n, r, i, a, o, s, c) {
      ((this.tag = 1),
        (this.containerInfo = e),
        (this.pingCache = this.current = this.pendingChildren = null),
        (this.timeoutHandle = -1),
        (this.callbackNode =
          this.next =
          this.pendingContext =
          this.context =
          this.cancelPendingCommit =
            null),
        (this.callbackPriority = 0),
        (this.expirationTimes = nt(-1)),
        (this.entangledLanes =
          this.shellSuspendCounter =
          this.errorRecoveryDisabledLanes =
          this.expiredLanes =
          this.warmLanes =
          this.pingedLanes =
          this.suspendedLanes =
          this.pendingLanes =
            0),
        (this.entanglements = nt(0)),
        (this.hiddenUpdates = nt(null)),
        (this.identifierPrefix = r),
        (this.onUncaughtError = i),
        (this.onCaughtError = a),
        (this.onRecoverableError = o),
        (this.pooledCache = null),
        (this.pooledCacheLanes = 0),
        (this.formState = c),
        (this.incompleteTransitions = new Map()));
    }
    function ep(e, t, n, r, i, a, o, s, c, l, u, d) {
      return (
        (e = new $f(e, t, n, o, c, l, u, d, s)),
        (t = 1),
        !0 === a && (t |= 24),
        (a = ai(3, null, null, t)),
        (e.current = a),
        (a.stateNode = e),
        (t = ia()),
        t.refCount++,
        (e.pooledCache = t),
        t.refCount++,
        (a.memoizedState = { element: r, isDehydrated: n, cache: t }),
        La(a),
        e
      );
    }
    function tp(e) {
      return e ? ((e = ri), e) : ri;
    }
    function np(e, t, n, r, i, a) {
      ((i = tp(i)),
        r.context === null ? (r.context = i) : (r.pendingContext = i),
        (r = za(t)),
        (r.payload = { element: n }),
        (a = a === void 0 ? null : a),
        a !== null && (r.callback = a),
        (n = Ba(e, r, t)),
        n !== null && (hu(n, e, t), Va(n, e, t)));
    }
    function rp(e, t) {
      if (((e = e.memoizedState), e !== null && e.dehydrated !== null)) {
        var n = e.retryLane;
        e.retryLane = n !== 0 && n < t ? n : t;
      }
    }
    function ip(e, t) {
      (rp(e, t), (e = e.alternate) && rp(e, t));
    }
    function ap(e) {
      if (e.tag === 13 || e.tag === 31) {
        var t = ei(e, 67108864);
        (t !== null && hu(t, e, 67108864), ip(e, 67108864));
      }
    }
    function op(e) {
      if (e.tag === 13 || e.tag === 31) {
        var t = pu();
        t = ot(t);
        var n = ei(e, t);
        (n !== null && hu(n, e, t), ip(e, t));
      }
    }
    var sp = !0;
    function cp(e, t, n, r) {
      var i = E.T;
      E.T = null;
      var a = D.p;
      try {
        ((D.p = 2), up(e, t, n, r));
      } finally {
        ((D.p = a), (E.T = i));
      }
    }
    function lp(e, t, n, r) {
      var i = E.T;
      E.T = null;
      var a = D.p;
      try {
        ((D.p = 8), up(e, t, n, r));
      } finally {
        ((D.p = a), (E.T = i));
      }
    }
    function up(e, t, n, r) {
      if (sp) {
        var i = dp(r);
        if (i === null) (wd(e, t, r, fp, n), Cp(e, r));
        else if (Tp(i, e, t, n, r)) r.stopPropagation();
        else if ((Cp(e, r), t & 4 && -1 < Sp.indexOf(e))) {
          for (; i !== null;) {
            var a = _t(i);
            if (a !== null)
              switch (a.tag) {
                case 3:
                  if (
                    ((a = a.stateNode), a.current.memoizedState.isDehydrated)
                  ) {
                    var o = j(a.pendingLanes);
                    if (o !== 0) {
                      var s = a;
                      for (s.pendingLanes |= 2, s.entangledLanes |= 2; o;) {
                        var c = 1 << (31 - qe(o));
                        ((s.entanglements[1] |= c), (o &= ~c));
                      }
                      (rd(a), !(K & 6) && ((tu = Fe() + 500), id(0, !1)));
                    }
                  }
                  break;
                case 31:
                case 13:
                  ((s = ei(a, 2)), s !== null && hu(s, a, 2), bu(), ip(a, 2));
              }
            if (((a = dp(r)), a === null && wd(e, t, r, fp, n), a === i)) break;
            i = a;
          }
          i !== null && r.stopPropagation();
        } else wd(e, t, r, null, n);
      }
    }
    function dp(e) {
      return ((e = nn(e)), pp(e));
    }
    var fp = null;
    function pp(e) {
      if (((fp = null), (e = gt(e)), e !== null)) {
        var t = l(e);
        if (t === null) e = null;
        else {
          var n = t.tag;
          if (n === 13) {
            if (((e = u(t)), e !== null)) return e;
            e = null;
          } else if (n === 31) {
            if (((e = d(t)), e !== null)) return e;
            e = null;
          } else if (n === 3) {
            if (t.stateNode.current.memoizedState.isDehydrated)
              return t.tag === 3 ? t.stateNode.containerInfo : null;
            e = null;
          } else t !== e && (e = null);
        }
      }
      return ((fp = e), null);
    }
    function mp(e) {
      switch (e) {
        case `beforetoggle`:
        case `cancel`:
        case `click`:
        case `close`:
        case `contextmenu`:
        case `copy`:
        case `cut`:
        case `auxclick`:
        case `dblclick`:
        case `dragend`:
        case `dragstart`:
        case `drop`:
        case `focusin`:
        case `focusout`:
        case `input`:
        case `invalid`:
        case `keydown`:
        case `keypress`:
        case `keyup`:
        case `mousedown`:
        case `mouseup`:
        case `paste`:
        case `pause`:
        case `play`:
        case `pointercancel`:
        case `pointerdown`:
        case `pointerup`:
        case `ratechange`:
        case `reset`:
        case `resize`:
        case `seeked`:
        case `submit`:
        case `toggle`:
        case `touchcancel`:
        case `touchend`:
        case `touchstart`:
        case `volumechange`:
        case `change`:
        case `selectionchange`:
        case `textInput`:
        case `compositionstart`:
        case `compositionend`:
        case `compositionupdate`:
        case `beforeblur`:
        case `afterblur`:
        case `beforeinput`:
        case `blur`:
        case `fullscreenchange`:
        case `focus`:
        case `hashchange`:
        case `popstate`:
        case `select`:
        case `selectstart`:
          return 2;
        case `drag`:
        case `dragenter`:
        case `dragexit`:
        case `dragleave`:
        case `dragover`:
        case `mousemove`:
        case `mouseout`:
        case `mouseover`:
        case `pointermove`:
        case `pointerout`:
        case `pointerover`:
        case `scroll`:
        case `touchmove`:
        case `wheel`:
        case `mouseenter`:
        case `mouseleave`:
        case `pointerenter`:
        case `pointerleave`:
          return 8;
        case `message`:
          switch (Ie()) {
            case Le:
              return 2;
            case Re:
              return 8;
            case ze:
            case Be:
              return 32;
            case Ve:
              return 268435456;
            default:
              return 32;
          }
        default:
          return 32;
      }
    }
    var hp = !1,
      gp = null,
      _p = null,
      vp = null,
      yp = new Map(),
      bp = new Map(),
      xp = [],
      Sp =
        `mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset`.split(
          ` `,
        );
    function Cp(e, t) {
      switch (e) {
        case `focusin`:
        case `focusout`:
          gp = null;
          break;
        case `dragenter`:
        case `dragleave`:
          _p = null;
          break;
        case `mouseover`:
        case `mouseout`:
          vp = null;
          break;
        case `pointerover`:
        case `pointerout`:
          yp.delete(t.pointerId);
          break;
        case `gotpointercapture`:
        case `lostpointercapture`:
          bp.delete(t.pointerId);
      }
    }
    function wp(e, t, n, r, i, a) {
      return e === null || e.nativeEvent !== a
        ? ((e = {
            blockedOn: t,
            domEventName: n,
            eventSystemFlags: r,
            nativeEvent: a,
            targetContainers: [i],
          }),
          t !== null && ((t = _t(t)), t !== null && ap(t)),
          e)
        : ((e.eventSystemFlags |= r),
          (t = e.targetContainers),
          i !== null && t.indexOf(i) === -1 && t.push(i),
          e);
    }
    function Tp(e, t, n, r, i) {
      switch (t) {
        case `focusin`:
          return ((gp = wp(gp, e, t, n, r, i)), !0);
        case `dragenter`:
          return ((_p = wp(_p, e, t, n, r, i)), !0);
        case `mouseover`:
          return ((vp = wp(vp, e, t, n, r, i)), !0);
        case `pointerover`:
          var a = i.pointerId;
          return (yp.set(a, wp(yp.get(a) || null, e, t, n, r, i)), !0);
        case `gotpointercapture`:
          return (
            (a = i.pointerId),
            bp.set(a, wp(bp.get(a) || null, e, t, n, r, i)),
            !0
          );
      }
      return !1;
    }
    function Ep(e) {
      var t = gt(e.target);
      if (t !== null) {
        var n = l(t);
        if (n !== null) {
          if (((t = n.tag), t === 13)) {
            if (((t = u(n)), t !== null)) {
              ((e.blockedOn = t),
                lt(e.priority, function () {
                  op(n);
                }));
              return;
            }
          } else if (t === 31) {
            if (((t = d(n)), t !== null)) {
              ((e.blockedOn = t),
                lt(e.priority, function () {
                  op(n);
                }));
              return;
            }
          } else if (
            t === 3 &&
            n.stateNode.current.memoizedState.isDehydrated
          ) {
            e.blockedOn = n.tag === 3 ? n.stateNode.containerInfo : null;
            return;
          }
        }
      }
      e.blockedOn = null;
    }
    function Dp(e) {
      if (e.blockedOn !== null) return !1;
      for (var t = e.targetContainers; 0 < t.length;) {
        var n = dp(e.nativeEvent);
        if (n === null) {
          n = e.nativeEvent;
          var r = new n.constructor(n.type, n);
          ((tn = r), n.target.dispatchEvent(r), (tn = null));
        } else return ((t = _t(n)), t !== null && ap(t), (e.blockedOn = n), !1);
        t.shift();
      }
      return !0;
    }
    function Op(e, t, n) {
      Dp(e) && n.delete(t);
    }
    function kp() {
      ((hp = !1),
        gp !== null && Dp(gp) && (gp = null),
        _p !== null && Dp(_p) && (_p = null),
        vp !== null && Dp(vp) && (vp = null),
        yp.forEach(Op),
        bp.forEach(Op));
    }
    function Ap(e, n) {
      e.blockedOn === n &&
        ((e.blockedOn = null),
        hp ||
          ((hp = !0),
          t.unstable_scheduleCallback(t.unstable_NormalPriority, kp)));
    }
    var jp = null;
    function Mp(e) {
      jp !== e &&
        ((jp = e),
        t.unstable_scheduleCallback(t.unstable_NormalPriority, function () {
          jp === e && (jp = null);
          for (var t = 0; t < e.length; t += 3) {
            var n = e[t],
              r = e[t + 1],
              i = e[t + 2];
            if (typeof r != `function`) {
              if (pp(r || n) === null) continue;
              break;
            }
            var a = _t(n);
            a !== null &&
              (e.splice(t, 3),
              (t -= 3),
              Ss(
                a,
                { pending: !0, data: i, method: n.method, action: r },
                r,
                i,
              ));
          }
        }));
    }
    function Np(e) {
      function t(t) {
        return Ap(t, e);
      }
      (gp !== null && Ap(gp, e),
        _p !== null && Ap(_p, e),
        vp !== null && Ap(vp, e),
        yp.forEach(t),
        bp.forEach(t));
      for (var n = 0; n < xp.length; n++) {
        var r = xp[n];
        r.blockedOn === e && (r.blockedOn = null);
      }
      for (; 0 < xp.length && ((n = xp[0]), n.blockedOn === null);)
        (Ep(n), n.blockedOn === null && xp.shift());
      if (((n = (e.ownerDocument || e).$$reactFormReplay), n != null))
        for (r = 0; r < n.length; r += 3) {
          var i = n[r],
            a = n[r + 1],
            o = i[ut] || null;
          if (typeof a == `function`) o || Mp(n);
          else if (o) {
            var s = null;
            if (a && a.hasAttribute(`formAction`)) {
              if (((i = a), (o = a[ut] || null))) s = o.formAction;
              else if (pp(i) !== null) continue;
            } else s = o.action;
            (typeof s == `function`
              ? (n[r + 1] = s)
              : (n.splice(r, 3), (r -= 3)),
              Mp(n));
          }
        }
    }
    function Pp() {
      function e(e) {
        e.canIntercept &&
          e.info === `react-transition` &&
          e.intercept({
            handler: function () {
              return new Promise(function (e) {
                return (i = e);
              });
            },
            focusReset: `manual`,
            scroll: `manual`,
          });
      }
      function t() {
        (i !== null && (i(), (i = null)), r || setTimeout(n, 20));
      }
      function n() {
        if (!r && !navigation.transition) {
          var e = navigation.currentEntry;
          e &&
            e.url != null &&
            navigation.navigate(e.url, {
              state: e.getState(),
              info: `react-transition`,
              history: `replace`,
            });
        }
      }
      if (typeof navigation == `object`) {
        var r = !1,
          i = null;
        return (
          navigation.addEventListener(`navigate`, e),
          navigation.addEventListener(`navigatesuccess`, t),
          navigation.addEventListener(`navigateerror`, t),
          setTimeout(n, 100),
          function () {
            ((r = !0),
              navigation.removeEventListener(`navigate`, e),
              navigation.removeEventListener(`navigatesuccess`, t),
              navigation.removeEventListener(`navigateerror`, t),
              i !== null && (i(), (i = null)));
          }
        );
      }
    }
    function Fp(e) {
      this._internalRoot = e;
    }
    ((Ip.prototype.render = Fp.prototype.render =
      function (e) {
        var t = this._internalRoot;
        if (t === null) throw Error(s(409));
        var n = t.current;
        np(n, pu(), e, t, null, null);
      }),
      (Ip.prototype.unmount = Fp.prototype.unmount =
        function () {
          var e = this._internalRoot;
          if (e !== null) {
            this._internalRoot = null;
            var t = e.containerInfo;
            (np(e.current, 2, null, e, null, null), bu(), (t[I] = null));
          }
        }));
    function Ip(e) {
      this._internalRoot = e;
    }
    Ip.prototype.unstable_scheduleHydration = function (e) {
      if (e) {
        var t = ct();
        e = { blockedOn: null, target: e, priority: t };
        for (var n = 0; n < xp.length && t !== 0 && t < xp[n].priority; n++);
        (xp.splice(n, 0, e), n === 0 && Ep(e));
      }
    };
    var Lp = r.version;
    if (Lp !== `19.2.6`) throw Error(s(527, Lp, `19.2.6`));
    D.findDOMNode = function (e) {
      var t = e._reactInternals;
      if (t === void 0)
        throw typeof e.render == `function`
          ? Error(s(188))
          : ((e = Object.keys(e).join(`,`)), Error(s(268, e)));
      return (
        (e = p(t)),
        (e = e === null ? null : m(e)),
        (e = e === null ? null : e.stateNode),
        e
      );
    };
    var Rp = {
      bundleType: 0,
      version: `19.2.6`,
      rendererPackageName: `react-dom`,
      currentDispatcherRef: E,
      reconcilerVersion: `19.2.6`,
    };
    if (typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ < `u`) {
      var zp = __REACT_DEVTOOLS_GLOBAL_HOOK__;
      if (!zp.isDisabled && zp.supportsFiber)
        try {
          ((We = zp.inject(Rp)), (Ge = zp));
        } catch {}
    }
    e.createRoot = function (e, t) {
      if (!c(e)) throw Error(s(299));
      var n = !1,
        r = ``,
        i = Gs,
        a = Ks,
        o = qs;
      return (
        t != null &&
          (!0 === t.unstable_strictMode && (n = !0),
          t.identifierPrefix !== void 0 && (r = t.identifierPrefix),
          t.onUncaughtError !== void 0 && (i = t.onUncaughtError),
          t.onCaughtError !== void 0 && (a = t.onCaughtError),
          t.onRecoverableError !== void 0 && (o = t.onRecoverableError)),
        (t = ep(e, 1, !1, null, null, n, r, null, i, a, o, Pp)),
        (e[I] = t.current),
        Sd(e),
        new Fp(t)
      );
    };
  }),
  c = e((e, t) => {
    function n() {
      if (!(
        typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ > `u` ||
        typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE != `function`
      ))
        try {
          __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(n);
        } catch (e) {
          console.error(e);
        }
    }
    (n(), (t.exports = s()));
  }),
  l = (...e) =>
    e
      .filter((e, t, n) => !!e && e.trim() !== `` && n.indexOf(e) === t)
      .join(` `)
      .trim(),
  u = (e) => e.replace(/([a-z0-9])([A-Z])/g, `$1-$2`).toLowerCase(),
  d = (e) =>
    e.replace(/^([A-Z])|[\s-_]+(\w)/g, (e, t, n) =>
      n ? n.toUpperCase() : t.toLowerCase(),
    ),
  f = (e) => {
    let t = d(e);
    return t.charAt(0).toUpperCase() + t.slice(1);
  },
  p = {
    xmlns: `http://www.w3.org/2000/svg`,
    width: 24,
    height: 24,
    viewBox: `0 0 24 24`,
    fill: `none`,
    stroke: `currentColor`,
    strokeWidth: 2,
    strokeLinecap: `round`,
    strokeLinejoin: `round`,
  },
  m = (e) => {
    for (let t in e)
      if (t.startsWith(`aria-`) || t === `role` || t === `title`) return !0;
    return !1;
  },
  h = i(),
  g = (0, h.createContext)({}),
  _ = () => (0, h.useContext)(g),
  v = (0, h.forwardRef)(
    (
      {
        color: e,
        size: t,
        strokeWidth: n,
        absoluteStrokeWidth: r,
        className: i = ``,
        children: a,
        iconNode: o,
        ...s
      },
      c,
    ) => {
      let {
          size: u = 24,
          strokeWidth: d = 2,
          absoluteStrokeWidth: f = !1,
          color: g = `currentColor`,
          className: v = ``,
        } = _() ?? {},
        y = (r ?? f) ? (Number(n ?? d) * 24) / Number(t ?? u) : (n ?? d);
      return (0, h.createElement)(
        `svg`,
        {
          ref: c,
          ...p,
          width: t ?? u ?? p.width,
          height: t ?? u ?? p.height,
          stroke: e ?? g,
          strokeWidth: y,
          className: l(`lucide`, v, i),
          ...(!a && !m(s) && { "aria-hidden": `true` }),
          ...s,
        },
        [
          ...o.map(([e, t]) => (0, h.createElement)(e, t)),
          ...(Array.isArray(a) ? a : [a]),
        ],
      );
    },
  ),
  y = (e, t) => {
    let n = (0, h.forwardRef)(({ className: n, ...r }, i) =>
      (0, h.createElement)(v, {
        ref: i,
        iconNode: t,
        className: l(`lucide-${u(f(e))}`, `lucide-${e}`, n),
        ...r,
      }),
    );
    return ((n.displayName = f(e)), n);
  },
  b = y(`activity`, [
    [
      `path`,
      {
        d: `M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2`,
        key: `169zse`,
      },
    ],
  ]),
  x = y(`arrow-down-to-line`, [
    [`path`, { d: `M12 17V3`, key: `1cwfxf` }],
    [`path`, { d: `m6 11 6 6 6-6`, key: `12ii2o` }],
    [`path`, { d: `M19 21H5`, key: `150jfl` }],
  ]),
  S = y(`arrow-right`, [
    [`path`, { d: `M5 12h14`, key: `1ays0h` }],
    [`path`, { d: `m12 5 7 7-7 7`, key: `xquz4c` }],
  ]),
  C = y(`book-open`, [
    [`path`, { d: `M12 5v16`, key: `1f6ucr` }],
    [
      `path`,
      {
        d: `M20.001 19A2 2 0 0022 17V5a2 2 0 00-1.999-2L16 3.002A5 5 0 0012 5a5 5 0 00-4-2H4a2 2 0 00-2 2v12a2 2 0 001.999 2H8a5 5 0 014 2 5 5 0 014-2z`,
        key: `1fyvmf`,
      },
    ],
  ]),
  w = y(`check`, [[`path`, { d: `M20 6 9 17l-5-5`, key: `1gmf2c` }]]),
  ee = y(`chevron-down`, [[`path`, { d: `m6 9 6 6 6-6`, key: `qrunsl` }]]),
  T = y(`chevron-right`, [[`path`, { d: `m9 18 6-6-6-6`, key: `mthhwq` }]]),
  te = y(`clipboard-list`, [
    [
      `rect`,
      {
        width: `8`,
        height: `4`,
        x: `8`,
        y: `2`,
        rx: `1`,
        ry: `1`,
        key: `tgr4d6`,
      },
    ],
    [
      `path`,
      {
        d: `M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2`,
        key: `116196`,
      },
    ],
    [`path`, { d: `M12 11h4`, key: `1jrz19` }],
    [`path`, { d: `M12 16h4`, key: `n85exb` }],
    [`path`, { d: `M8 11h.01`, key: `1dfujw` }],
    [`path`, { d: `M8 16h.01`, key: `18s6g9` }],
  ]),
  ne = y(`clock-3`, [
    [`circle`, { cx: `12`, cy: `12`, r: `10`, key: `1mglay` }],
    [`path`, { d: `M12 6v6h4`, key: `135r8i` }],
  ]),
  re = y(`compass`, [
    [`circle`, { cx: `12`, cy: `12`, r: `10`, key: `1mglay` }],
    [
      `path`,
      {
        d: `m16.24 7.76-1.804 5.411a2 2 0 0 1-1.265 1.265L7.76 16.24l1.804-5.411a2 2 0 0 1 1.265-1.265z`,
        key: `9ktpf1`,
      },
    ],
  ]),
  ie = y(`crosshair`, [
    [`circle`, { cx: `12`, cy: `12`, r: `10`, key: `1mglay` }],
    [`line`, { x1: `22`, x2: `18`, y1: `12`, y2: `12`, key: `l9bcsi` }],
    [`line`, { x1: `6`, x2: `2`, y1: `12`, y2: `12`, key: `13hhkx` }],
    [`line`, { x1: `12`, x2: `12`, y1: `6`, y2: `2`, key: `10w3f3` }],
    [`line`, { x1: `12`, x2: `12`, y1: `22`, y2: `18`, key: `15g9kq` }],
  ]),
  ae = y(`door-open`, [
    [`path`, { d: `M11 20H2`, key: `nlcfvz` }],
    [
      `path`,
      {
        d: `M11 4.562v16.157a1 1 0 0 0 1.242.97L19 20V5.562a2 2 0 0 0-1.515-1.94l-4-1A2 2 0 0 0 11 4.561z`,
        key: `au4z13`,
      },
    ],
    [`path`, { d: `M11 4H8a2 2 0 0 0-2 2v14`, key: `74r1mk` }],
    [`path`, { d: `M14 12h.01`, key: `1jfl7z` }],
    [`path`, { d: `M22 20h-3`, key: `vhrsz` }],
  ]),
  oe = y(`droplets`, [
    [
      `path`,
      {
        d: `M7 16.3c2.2 0 4-1.83 4-4.05 0-1.16-.57-2.26-1.71-3.19S7.29 6.75 7 5.3c-.29 1.45-1.14 2.84-2.29 3.76S3 11.1 3 12.25c0 2.22 1.8 4.05 4 4.05z`,
        key: `1ptgy4`,
      },
    ],
    [
      `path`,
      {
        d: `M12.56 6.6A10.97 10.97 0 0 0 14 3.02c.5 2.5 2 4.9 4 6.5s3 3.5 3 5.5a6.98 6.98 0 0 1-11.91 4.97`,
        key: `1sl1rz`,
      },
    ],
  ]),
  se = y(`eraser`, [
    [
      `path`,
      {
        d: `M21 21H8a2 2 0 0 1-1.42-.587l-3.994-3.999a2 2 0 0 1 0-2.828l10-10a2 2 0 0 1 2.829 0l5.999 6a2 2 0 0 1 0 2.828L12.834 21`,
        key: `g5wo59`,
      },
    ],
    [`path`, { d: `m5.082 11.09 8.828 8.828`, key: `1wx5vj` }],
  ]),
  ce = y(`eye-off`, [
    [
      `path`,
      {
        d: `M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49`,
        key: `ct8e1f`,
      },
    ],
    [`path`, { d: `M14.084 14.158a3 3 0 0 1-4.242-4.242`, key: `151rxh` }],
    [
      `path`,
      {
        d: `M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143`,
        key: `13bj9a`,
      },
    ],
    [`path`, { d: `m2 2 20 20`, key: `1ooewy` }],
  ]),
  le = y(`eye`, [
    [
      `path`,
      {
        d: `M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0`,
        key: `1nclc0`,
      },
    ],
    [`circle`, { cx: `12`, cy: `12`, r: `3`, key: `1v7zrd` }],
  ]),
  E = y(`file-text`, [
    [
      `path`,
      {
        d: `M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z`,
        key: `1oefj6`,
      },
    ],
    [`path`, { d: `M14 2v5a1 1 0 0 0 1 1h5`, key: `wfsgrz` }],
    [`path`, { d: `M10 9H8`, key: `b1mrlr` }],
    [`path`, { d: `M16 13H8`, key: `t4e002` }],
    [`path`, { d: `M16 17H8`, key: `z1uh3a` }],
  ]),
  D = y(`fingerprint-pattern`, [
    [`path`, { d: `M12 10a2 2 0 0 0-2 2c0 1.02-.1 2.51-.26 4`, key: `1nerag` }],
    [`path`, { d: `M14 13.12c0 2.38 0 6.38-1 8.88`, key: `o46ks0` }],
    [`path`, { d: `M17.29 21.02c.12-.6.43-2.3.5-3.02`, key: `ptglia` }],
    [`path`, { d: `M2 12a10 10 0 0 1 18-6`, key: `ydlgp0` }],
    [`path`, { d: `M2 16h.01`, key: `1gqxmh` }],
    [`path`, { d: `M21.8 16c.2-2 .131-5.354 0-6`, key: `drycrb` }],
    [`path`, { d: `M5 19.5C5.5 18 6 15 6 12a6 6 0 0 1 .34-2`, key: `1tidbn` }],
    [`path`, { d: `M8.65 22c.21-.66.45-1.32.57-2`, key: `13wd9y` }],
    [`path`, { d: `M9 6.8a6 6 0 0 1 9 5.2v2`, key: `1fr1j5` }],
  ]),
  ue = y(`flag`, [
    [
      `path`,
      {
        d: `M4 22V4a1 1 0 0 1 .4-.8A6 6 0 0 1 8 2c3 0 5 2 7.333 2q2 0 3.067-.8A1 1 0 0 1 20 4v10a1 1 0 0 1-.4.8A6 6 0 0 1 16 16c-3 0-5-2-8-2a6 6 0 0 0-4 1.528`,
        key: `1jaruq`,
      },
    ],
  ]),
  de = y(`grid-2x2`, [
    [`path`, { d: `M12 3v18`, key: `108xh3` }],
    [`path`, { d: `M3 12h18`, key: `1i2n21` }],
    [
      `rect`,
      { x: `3`, y: `3`, width: `18`, height: `18`, rx: `2`, key: `h1oib` },
    ],
  ]),
  fe = y(`image-plus`, [
    [`path`, { d: `M16 5h6`, key: `1vod17` }],
    [`path`, { d: `M19 2v6`, key: `4bpg5p` }],
    [
      `path`,
      {
        d: `M21 11.5V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h7.5`,
        key: `1ue2ih`,
      },
    ],
    [`path`, { d: `m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21`, key: `1xmnt7` }],
    [`circle`, { cx: `9`, cy: `9`, r: `2`, key: `af1f0g` }],
  ]),
  pe = y(`key-round`, [
    [
      `path`,
      {
        d: `M2.586 17.414A2 2 0 0 0 2 18.828V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.172a2 2 0 0 0 1.414-.586l.814-.814a6.5 6.5 0 1 0-4-4z`,
        key: `1s6t7t`,
      },
    ],
    [
      `circle`,
      { cx: `16.5`, cy: `7.5`, r: `.5`, fill: `currentColor`, key: `w0ekpg` },
    ],
  ]),
  me = y(`layers`, [
    [
      `path`,
      {
        d: `M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z`,
        key: `zw3jo`,
      },
    ],
    [
      `path`,
      {
        d: `M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12`,
        key: `1wduqc`,
      },
    ],
    [
      `path`,
      {
        d: `M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17`,
        key: `kqbvx6`,
      },
    ],
  ]),
  O = y(`lightbulb`, [
    [
      `path`,
      {
        d: `M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5`,
        key: `1gvzjb`,
      },
    ],
    [`path`, { d: `M9 18h6`, key: `x1upvd` }],
    [`path`, { d: `M10 22h4`, key: `ceow96` }],
  ]),
  he = y(`lock-keyhole`, [
    [`circle`, { cx: `12`, cy: `16`, r: `1`, key: `1au0dj` }],
    [
      `rect`,
      { x: `3`, y: `10`, width: `18`, height: `12`, rx: `2`, key: `6s8ecr` },
    ],
    [`path`, { d: `M7 10V7a5 5 0 0 1 10 0v3`, key: `1pqi11` }],
  ]),
  ge = y(`map`, [
    [
      `path`,
      {
        d: `M14.106 5.553a2 2 0 0 0 1.788 0l3.659-1.83A1 1 0 0 1 21 4.619v12.764a1 1 0 0 1-.553.894l-4.553 2.277a2 2 0 0 1-1.788 0l-4.212-2.106a2 2 0 0 0-1.788 0l-3.659 1.83A1 1 0 0 1 3 19.381V6.618a1 1 0 0 1 .553-.894l4.553-2.277a2 2 0 0 1 1.788 0z`,
        key: `169xi5`,
      },
    ],
    [`path`, { d: `M15 5.764v15`, key: `1pn4in` }],
    [`path`, { d: `M9 3.236v15`, key: `1uimfh` }],
  ]),
  _e = y(`maximize-2`, [
    [`path`, { d: `M15 3h6v6`, key: `1q9fwt` }],
    [`path`, { d: `m21 3-7 7`, key: `1l2asr` }],
    [`path`, { d: `m3 21 7-7`, key: `tjx5ai` }],
    [`path`, { d: `M9 21H3v-6`, key: `wtvkvv` }],
  ]),
  ve = y(`minus`, [[`path`, { d: `M5 12h14`, key: `1ays0h` }]]),
  ye = y(`monitor`, [
    [
      `rect`,
      { width: `20`, height: `14`, x: `2`, y: `3`, rx: `2`, key: `48i651` },
    ],
    [`line`, { x1: `8`, x2: `16`, y1: `21`, y2: `21`, key: `1svkeh` }],
    [`line`, { x1: `12`, x2: `12`, y1: `17`, y2: `21`, key: `vw1qmm` }],
  ]),
  be = y(`navigation`, [
    [`polygon`, { points: `3 11 22 2 13 21 11 13 3 11`, key: `1ltx0t` }],
  ]),
  xe = y(`plus`, [
    [`path`, { d: `M5 12h14`, key: `1ays0h` }],
    [`path`, { d: `M12 5v14`, key: `s699le` }],
  ]),
  Se = y(`radio`, [
    [`path`, { d: `M16.247 7.761a6 6 0 0 1 0 8.478`, key: `1fwjs5` }],
    [`path`, { d: `M19.075 4.933a10 10 0 0 1 0 14.134`, key: `ehdyv1` }],
    [`path`, { d: `M4.925 19.067a10 10 0 0 1 0-14.134`, key: `1q22gi` }],
    [`path`, { d: `M7.753 16.239a6 6 0 0 1 0-8.478`, key: `r2q7qm` }],
    [`circle`, { cx: `12`, cy: `12`, r: `2`, key: `1c9p78` }],
  ]),
  Ce = y(`rotate-ccw`, [
    [
      `path`,
      { d: `M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8`, key: `1357e3` },
    ],
    [`path`, { d: `M3 3v5h5`, key: `1xhq8a` }],
  ]),
  we = y(`route`, [
    [`circle`, { cx: `6`, cy: `19`, r: `3`, key: `1kj8tv` }],
    [
      `path`,
      {
        d: `M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15`,
        key: `1d8sl`,
      },
    ],
    [`circle`, { cx: `18`, cy: `5`, r: `3`, key: `gq8acd` }],
  ]),
  Te = y(`scan-line`, [
    [`path`, { d: `M3 7V5a2 2 0 0 1 2-2h2`, key: `aa7l1z` }],
    [`path`, { d: `M17 3h2a2 2 0 0 1 2 2v2`, key: `4qcy5o` }],
    [`path`, { d: `M21 17v2a2 2 0 0 1-2 2h-2`, key: `6vwrx8` }],
    [`path`, { d: `M7 21H5a2 2 0 0 1-2-2v-2`, key: `ioqczr` }],
    [`path`, { d: `M7 12h10`, key: `b7w52i` }],
  ]),
  Ee = y(`scroll-text`, [
    [`path`, { d: `M15 12h-5`, key: `r7krc0` }],
    [`path`, { d: `M15 8h-5`, key: `1khuty` }],
    [`path`, { d: `M19 17V5a2 2 0 0 0-2-2H4`, key: `zz82l3` }],
    [
      `path`,
      {
        d: `M8 21h12a2 2 0 0 0 2-2v-1a1 1 0 0 0-1-1H11a1 1 0 0 0-1 1v1a2 2 0 1 1-4 0V5a2 2 0 1 0-4 0v2a1 1 0 0 0 1 1h3`,
        key: `1ph1d7`,
      },
    ],
  ]),
  De = y(`settings-2`, [
    [`path`, { d: `M14 17H5`, key: `gfn3mx` }],
    [`path`, { d: `M19 7h-9`, key: `6i9tg` }],
    [`circle`, { cx: `17`, cy: `17`, r: `3`, key: `18b49y` }],
    [`circle`, { cx: `7`, cy: `7`, r: `3`, key: `dfmy0x` }],
  ]),
  Oe = y(`shield-check`, [
    [
      `path`,
      {
        d: `M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z`,
        key: `oel41y`,
      },
    ],
    [`path`, { d: `m9 12 2 2 4-4`, key: `dzmm74` }],
  ]),
  ke = y(`sparkles`, [
    [
      `path`,
      {
        d: `M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z`,
        key: `1s2grr`,
      },
    ],
    [`path`, { d: `M20 2v4`, key: `1rf3ol` }],
    [`path`, { d: `M22 4h-4`, key: `gwowj6` }],
    [`circle`, { cx: `4`, cy: `20`, r: `2`, key: `6kqj1y` }],
  ]),
  Ae = y(`square-pen`, [
    [
      `path`,
      {
        d: `M12 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7`,
        key: `1m0v6g`,
      },
    ],
    [
      `path`,
      {
        d: `M18.375 2.625a1 1 0 0 1 3 3l-9.013 9.014a2 2 0 0 1-.853.505l-2.873.84a.5.5 0 0 1-.62-.62l.84-2.873a2 2 0 0 1 .506-.852z`,
        key: `ohrbg2`,
      },
    ],
  ]),
  je = y(`trash-2`, [
    [`path`, { d: `M10 11v6`, key: `nco0om` }],
    [`path`, { d: `M14 11v6`, key: `outv1u` }],
    [`path`, { d: `M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6`, key: `miytrc` }],
    [`path`, { d: `M3 6h18`, key: `d0wm0j` }],
    [`path`, { d: `M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2`, key: `e791ji` }],
  ]),
  Me = y(`triangle-alert`, [
    [
      `path`,
      {
        d: `m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3`,
        key: `wmoenq`,
      },
    ],
    [`path`, { d: `M12 9v4`, key: `juzpu7` }],
    [`path`, { d: `M12 17h.01`, key: `p32p05` }],
  ]),
  Ne = y(`upload`, [
    [`path`, { d: `M12 3v12`, key: `1x0j5s` }],
    [`path`, { d: `m17 8-5-5-5 5`, key: `7q97r8` }],
    [`path`, { d: `M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4`, key: `ih7n3h` }],
  ]),
  Pe = y(`wind`, [
    [`path`, { d: `M12.8 19.6A2 2 0 1 0 14 16H2`, key: `148xed` }],
    [`path`, { d: `M17.5 8a2.5 2.5 0 1 1 2 4H2`, key: `1u4tom` }],
    [`path`, { d: `M9.8 4.4A2 2 0 1 1 11 8H2`, key: `75valh` }],
  ]),
  Fe = y(`x`, [
    [`path`, { d: `M18 6 6 18`, key: `1bl5f8` }],
    [`path`, { d: `m6 6 12 12`, key: `d8bk6v` }],
  ]),
  Ie = y(`zap`, [
    [
      `path`,
      {
        d: `M15.914 4a1.5 1.5 0 00-2.474-1.561l-9 9A1.5 1.5 0 005.5 14h4.002a.5.5 0 01.471.666L8.086 20a1.5 1.5 0 002.475 1.56l9-9A1.5 1.5 0 0018.5 10h-3.997a.5.5 0 01-.472-.667z`,
        key: `1v7up4`,
      },
    ],
  ]),
  Le = c(),
  Re = `/mission/`,
  ze = [`BREATH`, `MEMORY`, `WITNESS`],
  Be = {
    BREATH: `A2 · The Rust Lung`,
    MEMORY: `B2 · The Cradle Walk`,
    WITNESS: `C1 · Witness dais`,
  },
  Ve = [`A1`, `A2`, `B1`, `B2`, `B3`, `C1`, `C2`, `C3`],
  He = [
    {
      id: `01`,
      title: `Rustwater Dock`,
      act: `ACT I`,
      stage: `River ruins`,
      time: `60–90 min`,
      file: `01_Rustwater_Dock`,
      entry: `The skiff arrives at A1, the lower-left landing.`,
      terrain: `The quay stands 10 ft above the east-flowing river, which is 10 ft deep. Ladders flank both docks. The pump well is 15 ft deep with a north-wall ladder. Rubble is difficult terrain. Crates and consoles give half cover.`,
      scenes: [`A1`, `A2`],
      markers: [
        {
          key: `A1`,
          x: 28,
          y: 66,
          label: `Main dock and failing walkway`,
          scene: `A1`,
        },
        {
          key: `A2`,
          x: 81,
          y: 38,
          label: `Pump house and sluice controls`,
          scene: `A2`,
        },
        {
          key: `a`,
          x: 16,
          y: 30,
          label: `Freight plaza · salvage coffer and evacuation relief`,
          scene: `A1`,
        },
        { key: `b`, x: 73.5, y: 15, label: `Breath kiosk`, scene: `A2` },
        {
          key: `c`,
          x: 81.5,
          y: 6.6,
          label: `North blast door · tunnel to B1`,
          scene: `A2`,
        },
      ],
    },
    {
      id: `02`,
      title: `The Broken Processional`,
      act: `ACT II`,
      stage: `Broken district`,
      time: `85–125 min`,
      file: `02_Broken_Processional`,
      entry: `A2 north blast door → five quiet minutes → B1 southwest entry.`,
      terrain: `The span is a 10 ft gap above a 20 ft drop into the river. The northern girder is 5 ft wide and 30 ft above the water. Service ladders flank the banks. The Cradle Walk has a safe perimeter.`,
      scenes: [`B1`, `B2`, `B3`],
      markers: [
        {
          key: `B1`,
          x: 43,
          y: 47.5,
          label: `Broken transit bridge`,
          scene: `B1`,
        },
        {
          key: `B2`,
          x: 80,
          y: 25,
          label: `Cradle Walk and registry`,
          scene: `B2`,
        },
        { key: `B3`, x: 83, y: 83, label: `Archive shelter`, scene: `B3` },
        {
          key: `a`,
          x: 44,
          y: 14,
          label: `Fallen girder · alternate crossing`,
          scene: `B1`,
        },
        {
          key: `b`,
          x: 90,
          y: 6,
          label: `North exit · tunnel to C1`,
          scene: `B2`,
        },
      ],
    },
    {
      id: `03`,
      title: `The Last Human Door`,
      act: `ACT III`,
      stage: `City threshold`,
      time: `95–145 min`,
      file: `03_Last_Human_Door`,
      entry: `B2 north exit → five quiet minutes → C1 south corridor.`,
      terrain: `The dais moat is 5 ft deep and climbable. The north sluice is 15 ft deep with rungs at both ends. The bridge is 10 ft wide and a 25 ft crossing. The threshold is 40 ft north of the pedestal. Annex pods and tables give half cover.`,
      scenes: [`C1`, `C2`, `C3`],
      markers: [
        { key: `C1`, x: 50, y: 57, label: `Central witness dais`, scene: `C1` },
        {
          key: `C2`,
          x: 87,
          y: 61,
          label: `Power annex and circuits`,
          scene: `C2`,
        },
        {
          key: `C3`,
          x: 50,
          y: 36,
          label: `Final release · west and east consoles`,
          scene: `C3`,
        },
        {
          key: `a`,
          x: 12.5,
          y: 58,
          label: `Medical annex · probe and two clamp rods`,
          scene: `C1`,
        },
        { key: `b`, x: 70.5, y: 82, label: `Sentinel cradle`, scene: `C3` },
        { key: `c`, x: 50, y: 12, label: `Outer city door`, scene: `C3` },
      ],
    },
  ],
  Ue = {
    A1: {
      id: `A1`,
      map: `01`,
      title: `A Dock That Remembers`,
      category: `Arrival obstacle`,
      time: `20–30 min`,
      read: `Your boat nudges the landing. A bronze mooring ring hangs from a column carved with families carrying bundles. Beyond it, the walkway bows under its own weight. A submerged crane creaks downstream, pulled taut by a cable that disappears under the dock.`,
      sections: [
        {
          title: `Obstacle`,
          text: `A 10 ft stretch of quay is failing. Point out the bent bolts, shifting gaps and water stains before anyone steps on it. The stone column will take a mooring rope. The decorative ring is too weak.`,
        },
        {
          title: `Get the team across`,
          text: `A sensible plan works. Tie off to the column, unload heavy gear, probe the floor and cross one at a time. If the crew is improvising under pressure, ask for 3 successes before 2 failures at DC 13. Each contribution must change the situation.`,
        },
        {
          title: `If the walkway folds`,
          text: `The skiff drifts 20 ft downstream. Anyone on the span makes a DC 13 Dexterity save to catch the edge. On a failure, they fall for 1d6 bludgeoning. This is environmental and adds no Alert. At initiative 20, unsecured swimmers roll DC 13 Athletics or drift 10 ft east. A rope removes the check. Climbing a ladder takes half movement and an ally can haul a willing swimmer 10 ft with an action. The downstream shelf is reachable.`,
        },
        {
          title: `Clues and salvage`,
          text: `A relief depicts refugees being helped underground. The optional coffer holds a dry repair kit (advantage on one device repair) and a civil-service badge showing a hand sheltering a child. Keep the badge for a custodian inspection.`,
        },
      ],
      hints: [
        `The bent bolts shift when weight goes onto the walkway.`,
        `The stone column is sound. The decorative ring and submerged crane are carrying unsafe loads.`,
        `Secure the boat to stone, take heavy gear off the span, and cross one at a time with a safety rope.`,
      ],
      hintCheck: {
        dc: 13,
        dnd: `Investigation or Survival`,
        stargate: `Engineering or Survival`,
      },
      checks: [
        {
          label: `Crew challenge`,
          rule: `DC 13 Athletics, Survival, Investigation or tools. Control the skiff, read the current, find supports or brace the boards.`,
        },
        {
          label: `Coffer bypass`,
          rule: `Prop the rod or replace the weight. Use DC 13 tools only if the outcome is uncertain.`,
        },
      ],
      trap: {
        name: `Salvage coffer clamp`,
        warning: `An exposed rod runs into the floor beside a crushed crate. Lifting the coffer an inch raises the rod and clicks the ratchet.`,
        recovery: `Lower the coffer. Prop the rod, replace the weight or bypass it with DC 13 tools.`,
        discharge: `DC 13 Dexterity save. On failure, 2d6 bludgeoning and restrained. An ally can release the exposed catch with one action, no roll.`,
      },
    },
    A2: {
      id: `A2`,
      map: `01`,
      title: `The Rust Lung`,
      category: `Breath riddle & sluice trap`,
      time: `25–35 min`,
      clue: 1,
      permission: `BREATH`,
      read: `Water churns beneath a motionless turbine. Three wheel valves project from the wall. A face-shaped recess glows weakly beside the sealed northern door. The glass inside the recess is fogged. Its inscription reads, LOWER THE RIVER. OPEN MY THROAT. GIVE WHAT YOU CANNOT KEEP.`,
      sections: [
        {
          title: `What they can see`,
          text: `The upper wheel has a river arrow and a red inlet gauge. The middle shows a throat-like vent, and the lower shows a turbine. The kiosk pictogram shows water below a line, an open air channel and an exhaling face. Give clue 1 freely.`,
        },
        {
          title: `Solution`,
          text: `Close the upper inlet, open the middle vent, then exhale warm breath once the lens clears. Leave the turbine wheel alone. A warm exhalation sample with a palm near the thermal reader also works. The scan checks for a living entrant. Record BREATH, open the north door, and expose the return crank.`,
        },
        {
          title: `Service route`,
          text: `Remote tools, a brace, or a workable repair can operate the valves. A 20-minute service cycle drains the well without a roll. Follow it with the breath sample. Raise Alert only if security is actually damaged or a trap discharges.`,
        },
      ],
      hints: [
        `Breath clouds the glass in the face recess.`,
        `The diagnostic display shows that the river inlet feeds pressure into the vent.`,
        `The maintenance diagram spells out the order. Close the inlet, open the vent, then exhale.`,
      ],
      hintCheck: {
        dc: 13,
        dnd: `Investigation or tools`,
        stargate: `Engineering or Technology`,
      },
      checks: [
        {
          label: `Recognition`,
          rule: `Read the pictograms freely. Offer the guided check if the team needs the pressure clue.`,
        },
        {
          label: `Service cycle`,
          rule: `20 minutes, no roll. Keep the warm breath step.`,
        },
      ],
      trap: {
        name: `Sluice surge`,
        warning: `Opening the lower turbine wheel with the inlet open makes the wheel kick. A pipe spits and an orange lamp flashes.`,
        recovery: `Stop turning the wheel or close the inlet before the next action.`,
        discharge: `In the 15 ft lane, DC 13 Dexterity save. On a failure, deal 2d6 bludgeoning and push 10 ft. On a success, halve the damage and skip the push. Give anyone at an edge a chance to catch it.`,
      },
    },
    B1: {
      id: `B1`,
      map: `02`,
      title: `The Hanging Span`,
      category: `Traversal set piece`,
      time: `20–35 min`,
      read: `A transit carriage waits on the far bank, its windows clouded from within. Between you and it, the bridge ends in torn metal. Cable ends sway over a black cut in the earth. At your side, a counterweight drum ticks once, then slips.`,
      sections: [
        {
          title: `Choose a crossing`,
          text: `To repair the span, brace the slipped drum brake and reconnect the loose power lead as two actions. A sensible brace and repair kit succeed. Under pressure use DC 14 device checks for each; a failure costs the action and keeps prior progress. An emergency plate extends when both are done.`,
        },
        {
          title: `Jump or use the girder`,
          text: `The gap is 10 ft. Use normal jump rules or flying, climbing, teleportation, a portable ladder, or a rope on a bridge rib. On the northern girder, a slow crossing with a safety rope is automatic. A fast or unroped crossing needs DC 13 Acrobatics. On a miss, the character hangs until a rope or a DC 12 Athletics rescue catches them.`,
        },
        {
          title: `Carriage complication`,
          text: `When the first PC reaches the far bank, show the wheels turning before the carriage rolls 10 ft. Wedge it, tie it to a rib, stop it with DC 13 Athletics as an action, or move aside. If it rolls, ropes attached to it tear free. In its path, DC 13 Dexterity or 2d6 bludgeoning and prone. A fall from the bridge is 2d6 and from the girder 3d6. Use A1 current and ladder rescue rules. These environmental failures add no Alert.`,
        },
        {
          title: `What remains`,
          text: `The empty carriage holds bundled clothes, a broken toy, and a manifest of whole families, human auxiliaries, and permitted nonhuman visitors.`,
        },
      ],
      hints: [
        `A slipped drum and loose power lead are visible. There is also a fallen girder to the north.`,
        `The intact bridge ribs can support a safety line. The carriage is on a sagging rail and can move.`,
        `Brace the drum and reconnect the lead, cross the 10 ft gap on a line, or walk the north girder slowly while roped.`,
      ],
      hintCheck: {
        dc: 14,
        dnd: `Investigation or tools`,
        stargate: `Engineering or Technology`,
      },
      checks: [
        {
          label: `Bridge controls`,
          rule: `DC 14 tools or Engineering per action under pressure. A miss keeps prior repair progress.`,
        },
        {
          label: `Girder and rescue`,
          rule: `DC 13 Acrobatics if fast or unroped. DC 12 Athletics to pull someone up.`,
        },
        {
          label: `Stop the carriage`,
          rule: `DC 13 Athletics as an action if the team stops it by force.`,
        },
      ],
    },
    B2: {
      id: `B2`,
      map: `02`,
      title: `The Cradle Walk`,
      category: `Life-cycle riddle & charged floor`,
      time: `25–40 min`,
      clue: 2,
      permission: `MEMORY`,
      read: `Twelve portraits are set into the floor. Above them, four shallow arches repeat the same inscription: FIRST I AM CARRIED. THEN I CRAWL. THEN I CARRY. AT LAST I AM CARRIED AGAIN. A small registry waits beyond the final column.`,
      sections: [
        {
          title: `Floor layout`,
          text: `Four columns run west to east. Each has three 10 ft panels north to south. The perimeter is safe. Give clue 2 for exact panels, then let the team inspect from the rim. Small figures painted on the map are decorative.`,
        },
        {
          title: `Solution`,
          text: `Select one panel per column in this order. North 1 (swaddled infant), north 2 (crawling child), middle 3 (caregiver carrying a child), south 4 (funeral bier). Walk, tap from the rim, enter the pictograms at the registry, or use remote pressure. A correct panel latches until the next correct input. Record MEMORY and open the north exit.`,
        },
        {
          title: `Forced service override`,
          text: `Two different DC 14 device actions on the exposed registry work. Misses cost time. The printed procedure works in 20 minutes without a roll. Either forced override records MEMORY and adds 1 Alert once. A wrong panel resets the sequence and leaves all prior permissions intact.`,
        },
      ],
      hints: [
        `“Carried” describes the beginning and the end of a life.`,
        `The four arches correspond to the four columns. Choose one panel per column, west to east.`,
        `The shelter archive plays a lullaby about an infant, a crawling child, a parent carrying a child, and mourners carrying a bier.`,
      ],
      hintCheck: {
        dc: 13,
        dnd: `History or Investigation`,
        stargate: `Linguistics or Technology`,
      },
      checks: [
        {
          label: `Registry override`,
          rule: `Two distinct DC 14 device actions, or 20 minutes with the printed service procedure.`,
        },
      ],
      trap: {
        name: `Correction pulse`,
        warning: `A wrong selection glows amber and hums until the selecting character’s next turn.`,
        recovery: `Step off or release the panel before the next turn. This safely resets the sequence.`,
        discharge: `Only that tile fires. DC 14 Dexterity save for 3d6 lightning, half on success. An empty tile can discharge harmlessly. It is inert for one minute and remains selectable at the registry.`,
      },
    },
    B3: {
      id: `B3`,
      map: `02`,
      title: `The Last Waiting Room`,
      category: `Archive, clues & safe rest`,
      time: `15–25 min`,
      clue: 3,
      read: `Stone benches face an empty wall. The terminal wakes as you enter, and the wall fills with pale outlines: people waiting with bags at their feet. The recording has no sound. One outline keeps reaching back for someone who never arrives.`,
      sections: [
        {
          title: `Recover the charter`,
          text: `The terminal translates the city charter automatically. Give clue 3 with no check. The evacuation log reads: “Surface beacon silenced. Families below. Enemy imitating command voices. Voice authentication suspended.” Its last line records an authorized departure with its destination unavailable.`,
        },
        {
          title: `Supplies and shelter`,
          text: `Two sealed medical gels restore 2d4 + 2 HP each as an action. Take the portable cell for one bypass or dead terminal and a keepsake (handprint pendant, toy glider or ceramic name tile). Close the shelter for one safe short rest. Alert stays where it is. Resolve a pending inspection in the gallery or have the machines wait outside.`,
        },
        {
          title: `Guest intake`,
          text: `Copy the charter. At C1 use the spare cell to boot GUEST INTAKE, or run a cable from the C2 cells before installing them. DC 14 repair opens the procedure. On a miss, fix the revealed loose contact in 10 minutes with no further roll. A peaceful purpose and acceptance of the guest record earn restricted WITNESS, legitimate city entry, and a guest band for deeper checkpoints.`,
        },
      ],
      hints: [
        `The terminal is translating the evacuation records by itself.`,
        `The charter protects refuge and memory before the walls. The manifest also lists permitted visitors.`,
        `Keep the charter and spare cell for GUEST INTAKE at the witness dais if the team has no human sponsor.`,
      ],
      hintCheck: { dc: 12, dnd: `History`, stargate: `Linguistics or Culture` },
      checks: [
        {
          label: `Records and supplies`,
          rule: `The charter, translated logs and unlocked medical cabinet are all found freely.`,
        },
      ],
    },
    C1: {
      id: `C1`,
      map: `03`,
      title: `A Name Is Not Enough`,
      category: `Living-human authentication`,
      time: `15–25 min`,
      permission: `WITNESS`,
      read: `Three marks wait on the rim of the dais. Two wake as you approach: a breath and a sequence of small figures. The third is a hand. A voice speaks from everywhere at once. NAME DOES NOT OPEN ME. SHAPE DOES NOT FOOL ME. BRING THE RHYTHM BENEATH YOUR SKIN.`,
      sections: [
        {
          title: `Human sponsor`,
          text: `With consent, hold any living human tissue against the reader for a few seconds. The annex probe or another reachable patch works. One living human can indicate all companions as guests. No language, spoken name, needle, minimum HP or roll is required.`,
        },
        {
          title: `Restricted visitors`,
          text: `All-nonhuman teams use the B3 charter and a spare cell or C2 cable to boot GUEST INTAKE. Resolve its repair, state a peaceful purpose, and accept the guest record. The warden sponsors the team and records WITNESS. This legitimate branch adds no Alert.`,
        },
        {
          title: `Wrong input and recovery`,
          text: `A badge, recording, warmed glove, detached sample or superficial disguise gets “Living witness absent” without a penalty. Actual transformation to living human biology can work if your rules support it. Attacking the reader closes its shutter and adds 1 Alert. Its service port takes a spare cell and 10 minutes to repair without a roll.`,
        },
        {
          title: `WARDEN-9`,
          text: `With all three permissions, a human outline manifests in missing pixels. “I was told to keep the city until its children returned.” The gate is authorized. It still needs the correct circuits at C2.`,
        },
      ],
      hints: [
        `The hand icon pulses like a heartbeat.`,
        `A medical display highlights warmth and pulse at the contact surface.`,
        `WARDEN-9 asks for living human tissue or tells you to invoke guest intake.`,
      ],
      hintCheck: {
        dc: 12,
        dnd: `Medicine`,
        stargate: `Medicine or Technology`,
      },
      checks: [
        {
          label: `Human scan`,
          rule: `Automatic after consenting living human contact and any guest sponsorship.`,
        },
        {
          label: `Visitor setup`,
          rule: `DC 14 device repair, or fix the revealed loose contact in 10 minutes after a miss.`,
        },
      ],
    },
    C2: {
      id: `C2`,
      map: `03`,
      title: `Refuge Before Walls`,
      category: `Circuit choice & security trap`,
      time: `20–30 min`,
      clue: 4,
      read: `Two blue cells rest on the worktable. Three dead sockets face them. Their symbols are a sheltering hand, an open book, and a wall of spears. An evacuation drill flickers above the table: small human silhouettes gather around a doorway that will not open.`,
      sections: [
        {
          title: `Read the power annex`,
          text: `Give clue 4. Two cells power two of three systems. REFUGE runs shelter, medical bays and gate hydraulics. ARCHIVE preserves records and loads the safe opening program. DEFENSE powers weapons. The silhouettes are a recording of a drill.`,
        },
        {
          title: `The correct pair`,
          text: `Once WITNESS unlocks the cells, inserting or removing a cell takes an action. Power REFUGE and ARCHIVE. The charter puts the people first. All three can run on sufficient clean external power, but DEFENSE must be isolated to avoid waking the sentinel.`,
        },
        {
          title: `Weapons warning`,
          text: `The DEFENSE socket warns before it fires. Remove the cell or decline safely. Confirmation or delay until the installer’s next turn wakes the sentinel and adds 1 Alert once. A 10 ft patch at the socket arcs: DC 14 Dexterity for 3d6 lightning, half on success. The cells stay movable and the sentinel has its own cell.`,
        },
        {
          title: `Before the finale`,
          text: `The medical annex holds two 3 ft clamp rods and a gate-console diagram, found on inspection with no roll. Ask for positions before C3.`,
        },
      ],
      hints: [
        `Remember the sheltering hand on the badge and reliefs.`,
        `The charter names which priorities survive a system failure and which come last.`,
        `WARDEN-9 points out that REFUGE runs the hydraulics and ARCHIVE loads the door instructions.`,
      ],
      hintCheck: {
        dc: 14,
        dnd: `Investigation, History or tools`,
        stargate: `Engineering or Linguistics`,
      },
      checks: [
        {
          label: `Isolate DEFENSE`,
          rule: `DC 14 tools or a physical disconnect. A failed check exposes the correct breaker.`,
        },
      ],
    },
    C3: {
      id: `C3`,
      map: `03`,
      title: `Open the Impossible Door`,
      category: `Timed opening & rescue`,
      time: `25–40 min`,
      read: `The motor wakes. Somewhere beneath you, a pipe ruptures with the sound of a ship tearing open. Water punches through the channel grates. The door rises one handspan, then catches. WARDEN-9 says very gently, MANUAL RELEASE REQUIRED. PLEASE DO NOT LEAVE ANYONE BEHIND.`,
      sections: [
        {
          title: `Three tasks`,
          text: `Choose starting positions and roll initiative. One action at the dais seats the labeled relay, no roll. Hold west and east brakes in the same round with one action each. Clamps, a brace, or a drone can replace an operator. With the relay seated and both brakes held, the door opens at the end of the round and the brakes latch. Everyone crosses.`,
        },
        {
          title: `Distances`,
          text: `Each console is 20 ft from the dais, each console is 45 ft from the threshold, and the bridge is a 25 ft crossing. Use these distances even if the map suggests otherwise. Use actions to carry or rescue allies. The gate cannot crush a PC on a failed roll.`,
        },
        {
          title: `Flood and rescue`,
          text: `Rounds 1–2 have spray only. From round 3, outer flooded floor is difficult terrain. At initiative 20 each round, DC 13 Strength for unbraced creatures there or slide 5 ft toward the moat. No damage or push over an edge. In the final two rounds, WARDEN-9 calls the time. The hostile sentinel targets visible equipment. A sound repair buys 2 rounds once.`,
        },
        {
          title: `Spillway fallback`,
          text: `At zero rounds, anyone outside is swept to the city cistern. DC 14 Dexterity for 4d6 bludgeoning, half on success. The party enters separated and wet. Allies inside can reach the cistern by ladder. The uncollected archive reward is lost.`,
        },
      ],
      hints: [
        `The loose relay lead is labeled. The two brake consoles are live.`,
        `The service diagram shows that the brakes must be held together and will latch once the door moves.`,
        `Seat the relay, hold or brace both levers in the same round, then bring everyone across.`,
      ],
      hintCheck: {
        dc: 12,
        dnd: `Investigation or tools`,
        stargate: `Engineering or Technology`,
      },
      checks: [
        {
          label: `Relay and brake levers`,
          rule: `Each is one action, no roll. Use initiative to coordinate both brakes in the same round.`,
        },
        {
          label: `Outer floor from round 3`,
          rule: `At initiative 20, unbraced creatures roll DC 13 Strength or slide 5 ft toward the moat.`,
        },
        {
          label: `Time expires`,
          rule: `DC 14 Dexterity. 4d6 bludgeoning in the spillway, half damage on success.`,
        },
      ],
    },
  },
  We = [1, 2, 3, 4],
  Ge = {
    1: {
      id: 1,
      scene: `A2`,
      title: `The Rust Lung`,
      inscription: `LOWER THE RIVER.
OPEN MY THROAT.
GIVE WHAT YOU CANNOT KEEP.`,
      body: `Three valves bear a river arrow, an open air channel, and a turning turbine. Beside the face-shaped recess are pictograms of water below a line, an open vent, and an exhaling face.`,
    },
    2: {
      id: 2,
      scene: `B2`,
      title: `The Cradle Walk`,
      inscription: `FIRST I AM CARRIED. THEN I CRAWL.
THEN I CARRY. AT LAST I AM CARRIED AGAIN.`,
      body: `Columns run west to east. North is the top row. A narrow safe rim surrounds the floor.`,
      matrix: [
        [`North`, `Swaddled infant`, `Crawling child`, `Ambition`, `Oath`],
        [
          `Middle`,
          `First steps`,
          `Strength`,
          `Caregiver carrying a child`,
          `Welcome`,
        ],
        [`South`, `Council`, `Old age`, `Grief`, `Funeral bier`],
      ],
    },
    3: {
      id: 3,
      scene: `B3`,
      title: `The City Charter`,
      inscription: `THE CITY IS ITS PEOPLE.
IN FAILURE, PRESERVE REFUGE;
PRESERVE MEMORY;
ONLY THEN PRESERVE WALLS.`,
      body: `A living witness may bring guests under the shelter of their name.`,
    },
    4: {
      id: 4,
      scene: `C2`,
      title: `Power Annex`,
      inscription: `TWO CELLS. THREE CIRCUITS.`,
      body: `REFUGE — entry shelter, medical bays, gate hydraulics.
ARCHIVE — evacuation memory, door-control instructions.
DEFENSE — weapons and containment machines.

The figures above the table are an old evacuation drill. Two cells are available.`,
    },
  },
  Ke = `The river disappears beneath an arch of black rock. Then your lights catch a dock, a crane, a street. Rust has eaten the metal, but blue lights still burn beneath it. Above a sealed doorway, a human hand is carved into the stone. Below it reads RETURN AS YOU WERE. ENTER AS WE TAUGHT YOU.`,
  qe = `The door clears the floor. Beyond it, a buried avenue stretches into a darkness too large for your lights. Towers rise inside the mountain like the ribs of another world. No bodies. No fighting. No voices. Then, far across the city, one window turns blue. WARDEN-9 whispers, WELCOME HOME. YOU ARE LATE FOR THE DEPARTURE.`,
  Je = [
    {
      name: `Quiet`,
      band: `Blue lamps`,
      details: `Lamps pulse blue. The gate sentinel is dormant unless DEFENSE was confirmed.`,
    },
    {
      name: `Watchful`,
      band: `Blue lamps`,
      details: `Lamps pulse blue. The gate sentinel is dormant unless DEFENSE was confirmed.`,
    },
    {
      name: `Inspection`,
      band: `Amber strips`,
      details: `Two custodians approach at the next broad plaza, once per expedition.`,
    },
    {
      name: `Elevated`,
      band: `Amber strips`,
      details: `If the inspection is pending, two custodians approach at the next broad plaza.`,
    },
    {
      name: `Critical`,
      band: `Red lamps`,
      details: `A pressure warning sounds. The gate sentinel activates when the finale begins.`,
    },
  ],
  Ye = {
    low: `Levels 1–3 · DC 11–12. Halve trap dice, rounding up. One drone, sentinel HP 35 with one clamp attack. Always allow eight final rounds.`,
    standard: `Levels 4–6 · Use the written values. For only three characters, remove one drone and give the sentinel 45 HP.`,
    high: `Levels 7–20 · DC 15–16 where a roll is warranted. Add 1d6 trap damage. Sentinel HP 95, clamp damage 2d8 + 3. Keep the usual clock.`,
  },
  k;
(function (e) {
  e.assertEqual = (e) => {};
  function t(e) {}
  e.assertIs = t;
  function n(e) {
    throw Error();
  }
  ((e.assertNever = n),
    (e.arrayToEnum = (e) => {
      let t = {};
      for (let n of e) t[n] = n;
      return t;
    }),
    (e.getValidEnumValues = (t) => {
      let n = e.objectKeys(t).filter((e) => typeof t[t[e]] != `number`),
        r = {};
      for (let e of n) r[e] = t[e];
      return e.objectValues(r);
    }),
    (e.objectValues = (t) =>
      e.objectKeys(t).map(function (e) {
        return t[e];
      })),
    (e.objectKeys =
      typeof Object.keys == `function`
        ? (e) => Object.keys(e)
        : (e) => {
            let t = [];
            for (let n in e)
              Object.prototype.hasOwnProperty.call(e, n) && t.push(n);
            return t;
          }),
    (e.find = (e, t) => {
      for (let n of e) if (t(n)) return n;
    }),
    (e.isInteger =
      typeof Number.isInteger == `function`
        ? (e) => Number.isInteger(e)
        : (e) =>
            typeof e == `number` && Number.isFinite(e) && Math.floor(e) === e));
  function r(e, t = ` | `) {
    return e.map((e) => (typeof e == `string` ? `'${e}'` : e)).join(t);
  }
  ((e.joinValues = r),
    (e.jsonStringifyReplacer = (e, t) =>
      typeof t == `bigint` ? t.toString() : t));
})((k ||= {}));
var Xe;
(function (e) {
  e.mergeShapes = (e, t) => ({ ...e, ...t });
})((Xe ||= {}));
var A = k.arrayToEnum([
    `string`,
    `nan`,
    `number`,
    `integer`,
    `float`,
    `boolean`,
    `date`,
    `bigint`,
    `symbol`,
    `function`,
    `undefined`,
    `null`,
    `array`,
    `object`,
    `unknown`,
    `promise`,
    `void`,
    `never`,
    `map`,
    `set`,
  ]),
  Ze = (e) => {
    switch (typeof e) {
      case `undefined`:
        return A.undefined;
      case `string`:
        return A.string;
      case `number`:
        return Number.isNaN(e) ? A.nan : A.number;
      case `boolean`:
        return A.boolean;
      case `function`:
        return A.function;
      case `bigint`:
        return A.bigint;
      case `symbol`:
        return A.symbol;
      case `object`:
        return Array.isArray(e)
          ? A.array
          : e === null
            ? A.null
            : e.then &&
                typeof e.then == `function` &&
                e.catch &&
                typeof e.catch == `function`
              ? A.promise
              : typeof Map < `u` && e instanceof Map
                ? A.map
                : typeof Set < `u` && e instanceof Set
                  ? A.set
                  : typeof Date < `u` && e instanceof Date
                    ? A.date
                    : A.object;
      default:
        return A.unknown;
    }
  },
  j = k.arrayToEnum([
    `invalid_type`,
    `invalid_literal`,
    `custom`,
    `invalid_union`,
    `invalid_union_discriminator`,
    `invalid_enum_value`,
    `unrecognized_keys`,
    `invalid_arguments`,
    `invalid_return_type`,
    `invalid_date`,
    `invalid_string`,
    `too_small`,
    `too_big`,
    `invalid_intersection_types`,
    `not_multiple_of`,
    `not_finite`,
  ]),
  Qe = class e extends Error {
    get errors() {
      return this.issues;
    }
    constructor(e) {
      (super(),
        (this.issues = []),
        (this.addIssue = (e) => {
          this.issues = [...this.issues, e];
        }),
        (this.addIssues = (e = []) => {
          this.issues = [...this.issues, ...e];
        }));
      let t = new.target.prototype;
      (Object.setPrototypeOf
        ? Object.setPrototypeOf(this, t)
        : (this.__proto__ = t),
        (this.name = `ZodError`),
        (this.issues = e));
    }
    format(e) {
      let t =
          e ||
          function (e) {
            return e.message;
          },
        n = { _errors: [] },
        r = (e) => {
          for (let i of e.issues)
            if (i.code === `invalid_union`) i.unionErrors.map(r);
            else if (i.code === `invalid_return_type`) r(i.returnTypeError);
            else if (i.code === `invalid_arguments`) r(i.argumentsError);
            else if (i.path.length === 0) n._errors.push(t(i));
            else {
              let e = n,
                r = 0;
              for (; r < i.path.length;) {
                let n = i.path[r];
                (r === i.path.length - 1
                  ? ((e[n] = e[n] || { _errors: [] }), e[n]._errors.push(t(i)))
                  : (e[n] = e[n] || { _errors: [] }),
                  (e = e[n]),
                  r++);
              }
            }
        };
      return (r(this), n);
    }
    static assert(t) {
      if (!(t instanceof e)) throw Error(`Not a ZodError: ${t}`);
    }
    toString() {
      return this.message;
    }
    get message() {
      return JSON.stringify(this.issues, k.jsonStringifyReplacer, 2);
    }
    get isEmpty() {
      return this.issues.length === 0;
    }
    flatten(e = (e) => e.message) {
      let t = {},
        n = [];
      for (let r of this.issues)
        if (r.path.length > 0) {
          let n = r.path[0];
          ((t[n] = t[n] || []), t[n].push(e(r)));
        } else n.push(e(r));
      return { formErrors: n, fieldErrors: t };
    }
    get formErrors() {
      return this.flatten();
    }
  };
Qe.create = (e) => new Qe(e);
var $e = (e, t) => {
    let n;
    switch (e.code) {
      case j.invalid_type:
        n =
          e.received === A.undefined
            ? `Required`
            : `Expected ${e.expected}, received ${e.received}`;
        break;
      case j.invalid_literal:
        n = `Invalid literal value, expected ${JSON.stringify(e.expected, k.jsonStringifyReplacer)}`;
        break;
      case j.unrecognized_keys:
        n = `Unrecognized key(s) in object: ${k.joinValues(e.keys, `, `)}`;
        break;
      case j.invalid_union:
        n = `Invalid input`;
        break;
      case j.invalid_union_discriminator:
        n = `Invalid discriminator value. Expected ${k.joinValues(e.options)}`;
        break;
      case j.invalid_enum_value:
        n = `Invalid enum value. Expected ${k.joinValues(e.options)}, received '${e.received}'`;
        break;
      case j.invalid_arguments:
        n = `Invalid function arguments`;
        break;
      case j.invalid_return_type:
        n = `Invalid function return type`;
        break;
      case j.invalid_date:
        n = `Invalid date`;
        break;
      case j.invalid_string:
        typeof e.validation == `object`
          ? `includes` in e.validation
            ? ((n = `Invalid input: must include "${e.validation.includes}"`),
              typeof e.validation.position == `number` &&
                (n = `${n} at one or more positions greater than or equal to ${e.validation.position}`))
            : `startsWith` in e.validation
              ? (n = `Invalid input: must start with "${e.validation.startsWith}"`)
              : `endsWith` in e.validation
                ? (n = `Invalid input: must end with "${e.validation.endsWith}"`)
                : k.assertNever(e.validation)
          : (n =
              e.validation === `regex` ? `Invalid` : `Invalid ${e.validation}`);
        break;
      case j.too_small:
        n =
          e.type === `array`
            ? `Array must contain ${e.exact ? `exactly` : e.inclusive ? `at least` : `more than`} ${e.minimum} element(s)`
            : e.type === `string`
              ? `String must contain ${e.exact ? `exactly` : e.inclusive ? `at least` : `over`} ${e.minimum} character(s)`
              : e.type === `number` || e.type === `bigint`
                ? `Number must be ${e.exact ? `exactly equal to ` : e.inclusive ? `greater than or equal to ` : `greater than `}${e.minimum}`
                : e.type === `date`
                  ? `Date must be ${e.exact ? `exactly equal to ` : e.inclusive ? `greater than or equal to ` : `greater than `}${new Date(Number(e.minimum))}`
                  : `Invalid input`;
        break;
      case j.too_big:
        n =
          e.type === `array`
            ? `Array must contain ${e.exact ? `exactly` : e.inclusive ? `at most` : `less than`} ${e.maximum} element(s)`
            : e.type === `string`
              ? `String must contain ${e.exact ? `exactly` : e.inclusive ? `at most` : `under`} ${e.maximum} character(s)`
              : e.type === `number`
                ? `Number must be ${e.exact ? `exactly` : e.inclusive ? `less than or equal to` : `less than`} ${e.maximum}`
                : e.type === `bigint`
                  ? `BigInt must be ${e.exact ? `exactly` : e.inclusive ? `less than or equal to` : `less than`} ${e.maximum}`
                  : e.type === `date`
                    ? `Date must be ${e.exact ? `exactly` : e.inclusive ? `smaller than or equal to` : `smaller than`} ${new Date(Number(e.maximum))}`
                    : `Invalid input`;
        break;
      case j.custom:
        n = `Invalid input`;
        break;
      case j.invalid_intersection_types:
        n = `Intersection results could not be merged`;
        break;
      case j.not_multiple_of:
        n = `Number must be a multiple of ${e.multipleOf}`;
        break;
      case j.not_finite:
        n = `Number must be finite`;
        break;
      default:
        ((n = t.defaultError), k.assertNever(e));
    }
    return { message: n };
  },
  et = $e;
function tt() {
  return et;
}
var nt = (e) => {
  let { data: t, path: n, errorMaps: r, issueData: i } = e,
    a = [...n, ...(i.path || [])],
    o = { ...i, path: a };
  if (i.message !== void 0) return { ...i, path: a, message: i.message };
  let s = ``,
    c = r
      .filter((e) => !!e)
      .slice()
      .reverse();
  for (let e of c) s = e(o, { data: t, defaultError: s }).message;
  return { ...i, path: a, message: s };
};
function M(e, t) {
  let n = tt(),
    r = nt({
      issueData: t,
      data: e.data,
      path: e.path,
      errorMaps: [
        e.common.contextualErrorMap,
        e.schemaErrorMap,
        n,
        n === $e ? void 0 : $e,
      ].filter((e) => !!e),
    });
  e.common.issues.push(r);
}
var rt = class e {
    constructor() {
      this.value = `valid`;
    }
    dirty() {
      this.value === `valid` && (this.value = `dirty`);
    }
    abort() {
      this.value !== `aborted` && (this.value = `aborted`);
    }
    static mergeArray(e, t) {
      let n = [];
      for (let r of t) {
        if (r.status === `aborted`) return N;
        (r.status === `dirty` && e.dirty(), n.push(r.value));
      }
      return { status: e.value, value: n };
    }
    static async mergeObjectAsync(t, n) {
      let r = [];
      for (let e of n) {
        let t = await e.key,
          n = await e.value;
        r.push({ key: t, value: n });
      }
      return e.mergeObjectSync(t, r);
    }
    static mergeObjectSync(e, t) {
      let n = {};
      for (let r of t) {
        let { key: t, value: i } = r;
        if (t.status === `aborted` || i.status === `aborted`) return N;
        (t.status === `dirty` && e.dirty(),
          i.status === `dirty` && e.dirty(),
          t.value !== `__proto__` &&
            (i.value !== void 0 || r.alwaysSet) &&
            (n[t.value] = i.value));
      }
      return { status: e.value, value: n };
    }
  },
  N = Object.freeze({ status: `aborted` }),
  it = (e) => ({ status: `dirty`, value: e }),
  at = (e) => ({ status: `valid`, value: e }),
  ot = (e) => e.status === `aborted`,
  st = (e) => e.status === `dirty`,
  ct = (e) => e.status === `valid`,
  lt = (e) => typeof Promise < `u` && e instanceof Promise,
  P;
(function (e) {
  ((e.errToObj = (e) => (typeof e == `string` ? { message: e } : e || {})),
    (e.toString = (e) => (typeof e == `string` ? e : e?.message)));
})((P ||= {}));
var F = class {
    constructor(e, t, n, r) {
      ((this._cachedPath = []),
        (this.parent = e),
        (this.data = t),
        (this._path = n),
        (this._key = r));
    }
    get path() {
      return (
        this._cachedPath.length ||
          (Array.isArray(this._key)
            ? this._cachedPath.push(...this._path, ...this._key)
            : this._cachedPath.push(...this._path, this._key)),
        this._cachedPath
      );
    }
  },
  ut = (e, t) => {
    if (ct(t)) return { success: !0, data: t.value };
    if (!e.common.issues.length)
      throw Error(`Validation failed but no issues detected.`);
    return {
      success: !1,
      get error() {
        if (this._error) return this._error;
        let t = new Qe(e.common.issues);
        return ((this._error = t), this._error);
      },
    };
  };
function I(e) {
  if (!e) return {};
  let {
    errorMap: t,
    invalid_type_error: n,
    required_error: r,
    description: i,
  } = e;
  if (t && (n || r))
    throw Error(
      `Can't use "invalid_type_error" or "required_error" in conjunction with custom error map.`,
    );
  return t
    ? { errorMap: t, description: i }
    : {
        errorMap: (t, i) => {
          let { message: a } = e;
          return t.code === `invalid_enum_value`
            ? { message: a ?? i.defaultError }
            : i.data === void 0
              ? { message: a ?? r ?? i.defaultError }
              : t.code === `invalid_type`
                ? { message: a ?? n ?? i.defaultError }
                : { message: i.defaultError };
        },
        description: i,
      };
}
var L = class {
    get description() {
      return this._def.description;
    }
    _getType(e) {
      return Ze(e.data);
    }
    _getOrReturnCtx(e, t) {
      return (
        t || {
          common: e.parent.common,
          data: e.data,
          parsedType: Ze(e.data),
          schemaErrorMap: this._def.errorMap,
          path: e.path,
          parent: e.parent,
        }
      );
    }
    _processInputParams(e) {
      return {
        status: new rt(),
        ctx: {
          common: e.parent.common,
          data: e.data,
          parsedType: Ze(e.data),
          schemaErrorMap: this._def.errorMap,
          path: e.path,
          parent: e.parent,
        },
      };
    }
    _parseSync(e) {
      let t = this._parse(e);
      if (lt(t)) throw Error(`Synchronous parse encountered promise.`);
      return t;
    }
    _parseAsync(e) {
      let t = this._parse(e);
      return Promise.resolve(t);
    }
    parse(e, t) {
      let n = this.safeParse(e, t);
      if (n.success) return n.data;
      throw n.error;
    }
    safeParse(e, t) {
      let n = {
        common: {
          issues: [],
          async: t?.async ?? !1,
          contextualErrorMap: t?.errorMap,
        },
        path: t?.path || [],
        schemaErrorMap: this._def.errorMap,
        parent: null,
        data: e,
        parsedType: Ze(e),
      };
      return ut(n, this._parseSync({ data: e, path: n.path, parent: n }));
    }
    "~validate"(e) {
      let t = {
        common: { issues: [], async: !!this[`~standard`].async },
        path: [],
        schemaErrorMap: this._def.errorMap,
        parent: null,
        data: e,
        parsedType: Ze(e),
      };
      if (!this[`~standard`].async)
        try {
          let n = this._parseSync({ data: e, path: [], parent: t });
          return ct(n) ? { value: n.value } : { issues: t.common.issues };
        } catch (e) {
          (e?.message?.toLowerCase()?.includes(`encountered`) &&
            (this[`~standard`].async = !0),
            (t.common = { issues: [], async: !0 }));
        }
      return this._parseAsync({ data: e, path: [], parent: t }).then((e) =>
        ct(e) ? { value: e.value } : { issues: t.common.issues },
      );
    }
    async parseAsync(e, t) {
      let n = await this.safeParseAsync(e, t);
      if (n.success) return n.data;
      throw n.error;
    }
    async safeParseAsync(e, t) {
      let n = {
          common: { issues: [], contextualErrorMap: t?.errorMap, async: !0 },
          path: t?.path || [],
          schemaErrorMap: this._def.errorMap,
          parent: null,
          data: e,
          parsedType: Ze(e),
        },
        r = this._parse({ data: e, path: n.path, parent: n });
      return ut(n, await (lt(r) ? r : Promise.resolve(r)));
    }
    refine(e, t) {
      let n = (e) =>
        typeof t == `string` || t === void 0
          ? { message: t }
          : typeof t == `function`
            ? t(e)
            : t;
      return this._refinement((t, r) => {
        let i = e(t),
          a = () => r.addIssue({ code: j.custom, ...n(t) });
        return typeof Promise < `u` && i instanceof Promise
          ? i.then((e) => (e ? !0 : (a(), !1)))
          : i
            ? !0
            : (a(), !1);
      });
    }
    refinement(e, t) {
      return this._refinement((n, r) =>
        e(n) ? !0 : (r.addIssue(typeof t == `function` ? t(n, r) : t), !1),
      );
    }
    _refinement(e) {
      return new mn({
        schema: this,
        typeName: R.ZodEffects,
        effect: { type: `refinement`, refinement: e },
      });
    }
    superRefine(e) {
      return this._refinement(e);
    }
    constructor(e) {
      ((this.spa = this.safeParseAsync),
        (this._def = e),
        (this.parse = this.parse.bind(this)),
        (this.safeParse = this.safeParse.bind(this)),
        (this.parseAsync = this.parseAsync.bind(this)),
        (this.safeParseAsync = this.safeParseAsync.bind(this)),
        (this.spa = this.spa.bind(this)),
        (this.refine = this.refine.bind(this)),
        (this.refinement = this.refinement.bind(this)),
        (this.superRefine = this.superRefine.bind(this)),
        (this.optional = this.optional.bind(this)),
        (this.nullable = this.nullable.bind(this)),
        (this.nullish = this.nullish.bind(this)),
        (this.array = this.array.bind(this)),
        (this.promise = this.promise.bind(this)),
        (this.or = this.or.bind(this)),
        (this.and = this.and.bind(this)),
        (this.transform = this.transform.bind(this)),
        (this.brand = this.brand.bind(this)),
        (this.default = this.default.bind(this)),
        (this.catch = this.catch.bind(this)),
        (this.describe = this.describe.bind(this)),
        (this.pipe = this.pipe.bind(this)),
        (this.readonly = this.readonly.bind(this)),
        (this.isNullable = this.isNullable.bind(this)),
        (this.isOptional = this.isOptional.bind(this)),
        (this[`~standard`] = {
          version: 1,
          vendor: `zod`,
          validate: (e) => this[`~validate`](e),
        }));
    }
    optional() {
      return hn.create(this, this._def);
    }
    nullable() {
      return gn.create(this, this._def);
    }
    nullish() {
      return this.nullable().optional();
    }
    array() {
      return Jt.create(this);
    }
    promise() {
      return pn.create(this, this._def);
    }
    or(e) {
      return Zt.create([this, e], this._def);
    }
    and(e) {
      return tn.create(this, e, this._def);
    }
    transform(e) {
      return new mn({
        ...I(this._def),
        schema: this,
        typeName: R.ZodEffects,
        effect: { type: `transform`, transform: e },
      });
    }
    default(e) {
      let t = typeof e == `function` ? e : () => e;
      return new _n({
        ...I(this._def),
        innerType: this,
        defaultValue: t,
        typeName: R.ZodDefault,
      });
    }
    brand() {
      return new bn({ typeName: R.ZodBranded, type: this, ...I(this._def) });
    }
    catch(e) {
      let t = typeof e == `function` ? e : () => e;
      return new vn({
        ...I(this._def),
        innerType: this,
        catchValue: t,
        typeName: R.ZodCatch,
      });
    }
    describe(e) {
      let t = this.constructor;
      return new t({ ...this._def, description: e });
    }
    pipe(e) {
      return xn.create(this, e);
    }
    readonly() {
      return Sn.create(this);
    }
    isOptional() {
      return this.safeParse(void 0).success;
    }
    isNullable() {
      return this.safeParse(null).success;
    }
  },
  dt = /^c[^\s-]{8,}$/i,
  ft = /^[0-9a-z]+$/,
  pt = /^[0-9A-HJKMNP-TV-Z]{26}$/i,
  mt =
    /^[0-9a-fA-F]{8}\b-[0-9a-fA-F]{4}\b-[0-9a-fA-F]{4}\b-[0-9a-fA-F]{4}\b-[0-9a-fA-F]{12}$/i,
  ht = /^[a-z0-9_-]{21}$/i,
  gt = /^[A-Za-z0-9-_]+\.[A-Za-z0-9-_]+\.[A-Za-z0-9-_]*$/,
  _t =
    /^[-+]?P(?!$)(?:(?:[-+]?\d+Y)|(?:[-+]?\d+[.,]\d+Y$))?(?:(?:[-+]?\d+M)|(?:[-+]?\d+[.,]\d+M$))?(?:(?:[-+]?\d+W)|(?:[-+]?\d+[.,]\d+W$))?(?:(?:[-+]?\d+D)|(?:[-+]?\d+[.,]\d+D$))?(?:T(?=[\d+-])(?:(?:[-+]?\d+H)|(?:[-+]?\d+[.,]\d+H$))?(?:(?:[-+]?\d+M)|(?:[-+]?\d+[.,]\d+M$))?(?:[-+]?\d+(?:[.,]\d+)?S)?)??$/,
  vt =
    /^(?!\.)(?!.*\.\.)([A-Z0-9_'+\-\.]*)[A-Z0-9_+-]@([A-Z0-9][A-Z0-9\-]*\.)+[A-Z]{2,}$/i,
  yt = `^(\\p{Extended_Pictographic}|\\p{Emoji_Component})+$`,
  bt,
  xt =
    /^(?:(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\.){3}(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])$/,
  St =
    /^(?:(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\.){3}(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\/(3[0-2]|[12]?[0-9])$/,
  Ct =
    /^(([0-9a-fA-F]{1,4}:){7,7}[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,7}:|([0-9a-fA-F]{1,4}:){1,6}:[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,5}(:[0-9a-fA-F]{1,4}){1,2}|([0-9a-fA-F]{1,4}:){1,4}(:[0-9a-fA-F]{1,4}){1,3}|([0-9a-fA-F]{1,4}:){1,3}(:[0-9a-fA-F]{1,4}){1,4}|([0-9a-fA-F]{1,4}:){1,2}(:[0-9a-fA-F]{1,4}){1,5}|[0-9a-fA-F]{1,4}:((:[0-9a-fA-F]{1,4}){1,6})|:((:[0-9a-fA-F]{1,4}){1,7}|:)|fe80:(:[0-9a-fA-F]{0,4}){0,4}%[0-9a-zA-Z]{1,}|::(ffff(:0{1,4}){0,1}:){0,1}((25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9])\.){3,3}(25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9])|([0-9a-fA-F]{1,4}:){1,4}:((25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9])\.){3,3}(25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9]))$/,
  wt =
    /^(([0-9a-fA-F]{1,4}:){7,7}[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,7}:|([0-9a-fA-F]{1,4}:){1,6}:[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,5}(:[0-9a-fA-F]{1,4}){1,2}|([0-9a-fA-F]{1,4}:){1,4}(:[0-9a-fA-F]{1,4}){1,3}|([0-9a-fA-F]{1,4}:){1,3}(:[0-9a-fA-F]{1,4}){1,4}|([0-9a-fA-F]{1,4}:){1,2}(:[0-9a-fA-F]{1,4}){1,5}|[0-9a-fA-F]{1,4}:((:[0-9a-fA-F]{1,4}){1,6})|:((:[0-9a-fA-F]{1,4}){1,7}|:)|fe80:(:[0-9a-fA-F]{0,4}){0,4}%[0-9a-zA-Z]{1,}|::(ffff(:0{1,4}){0,1}:){0,1}((25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9])\.){3,3}(25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9])|([0-9a-fA-F]{1,4}:){1,4}:((25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9])\.){3,3}(25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9]))\/(12[0-8]|1[01][0-9]|[1-9]?[0-9])$/,
  Tt = /^([0-9a-zA-Z+/]{4})*(([0-9a-zA-Z+/]{2}==)|([0-9a-zA-Z+/]{3}=))?$/,
  Et = /^([0-9a-zA-Z-_]{4})*(([0-9a-zA-Z-_]{2}(==)?)|([0-9a-zA-Z-_]{3}(=)?))?$/,
  Dt = `((\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-((0[13578]|1[02])-(0[1-9]|[12]\\d|3[01])|(0[469]|11)-(0[1-9]|[12]\\d|30)|(02)-(0[1-9]|1\\d|2[0-8])))`,
  Ot = RegExp(`^${Dt}$`);
function kt(e) {
  let t = `[0-5]\\d`;
  e.precision
    ? (t = `${t}\\.\\d{${e.precision}}`)
    : (e.precision ?? (t = `${t}(\\.\\d+)?`));
  let n = e.precision ? `+` : `?`;
  return `([01]\\d|2[0-3]):[0-5]\\d(:${t})${n}`;
}
function At(e) {
  return RegExp(`^${kt(e)}$`);
}
function jt(e) {
  let t = `${Dt}T${kt(e)}`,
    n = [];
  return (
    n.push(e.local ? `Z?` : `Z`),
    e.offset && n.push(`([+-]\\d{2}:?\\d{2})`),
    (t = `${t}(${n.join(`|`)})`),
    RegExp(`^${t}$`)
  );
}
function Mt(e, t) {
  return !!(
    ((t === `v4` || !t) && xt.test(e)) ||
    ((t === `v6` || !t) && Ct.test(e))
  );
}
function Nt(e, t) {
  if (!gt.test(e)) return !1;
  try {
    let [n] = e.split(`.`);
    if (!n) return !1;
    let r = n
        .replace(/-/g, `+`)
        .replace(/_/g, `/`)
        .padEnd(n.length + ((4 - (n.length % 4)) % 4), `=`),
      i = JSON.parse(atob(r));
    return !(
      typeof i != `object` ||
      !i ||
      (`typ` in i && i?.typ !== `JWT`) ||
      !i.alg ||
      (t && i.alg !== t)
    );
  } catch {
    return !1;
  }
}
function Pt(e, t) {
  return !!(
    ((t === `v4` || !t) && St.test(e)) ||
    ((t === `v6` || !t) && wt.test(e))
  );
}
var Ft = class e extends L {
  _parse(e) {
    if (
      (this._def.coerce && (e.data = String(e.data)),
      this._getType(e) !== A.string)
    ) {
      let t = this._getOrReturnCtx(e);
      return (
        M(t, {
          code: j.invalid_type,
          expected: A.string,
          received: t.parsedType,
        }),
        N
      );
    }
    let t = new rt(),
      n;
    for (let r of this._def.checks)
      if (r.kind === `min`)
        e.data.length < r.value &&
          ((n = this._getOrReturnCtx(e, n)),
          M(n, {
            code: j.too_small,
            minimum: r.value,
            type: `string`,
            inclusive: !0,
            exact: !1,
            message: r.message,
          }),
          t.dirty());
      else if (r.kind === `max`)
        e.data.length > r.value &&
          ((n = this._getOrReturnCtx(e, n)),
          M(n, {
            code: j.too_big,
            maximum: r.value,
            type: `string`,
            inclusive: !0,
            exact: !1,
            message: r.message,
          }),
          t.dirty());
      else if (r.kind === `length`) {
        let i = e.data.length > r.value,
          a = e.data.length < r.value;
        (i || a) &&
          ((n = this._getOrReturnCtx(e, n)),
          i
            ? M(n, {
                code: j.too_big,
                maximum: r.value,
                type: `string`,
                inclusive: !0,
                exact: !0,
                message: r.message,
              })
            : a &&
              M(n, {
                code: j.too_small,
                minimum: r.value,
                type: `string`,
                inclusive: !0,
                exact: !0,
                message: r.message,
              }),
          t.dirty());
      } else if (r.kind === `email`)
        vt.test(e.data) ||
          ((n = this._getOrReturnCtx(e, n)),
          M(n, {
            validation: `email`,
            code: j.invalid_string,
            message: r.message,
          }),
          t.dirty());
      else if (r.kind === `emoji`)
        ((bt ||= new RegExp(yt, `u`)),
          bt.test(e.data) ||
            ((n = this._getOrReturnCtx(e, n)),
            M(n, {
              validation: `emoji`,
              code: j.invalid_string,
              message: r.message,
            }),
            t.dirty()));
      else if (r.kind === `uuid`)
        mt.test(e.data) ||
          ((n = this._getOrReturnCtx(e, n)),
          M(n, {
            validation: `uuid`,
            code: j.invalid_string,
            message: r.message,
          }),
          t.dirty());
      else if (r.kind === `nanoid`)
        ht.test(e.data) ||
          ((n = this._getOrReturnCtx(e, n)),
          M(n, {
            validation: `nanoid`,
            code: j.invalid_string,
            message: r.message,
          }),
          t.dirty());
      else if (r.kind === `cuid`)
        dt.test(e.data) ||
          ((n = this._getOrReturnCtx(e, n)),
          M(n, {
            validation: `cuid`,
            code: j.invalid_string,
            message: r.message,
          }),
          t.dirty());
      else if (r.kind === `cuid2`)
        ft.test(e.data) ||
          ((n = this._getOrReturnCtx(e, n)),
          M(n, {
            validation: `cuid2`,
            code: j.invalid_string,
            message: r.message,
          }),
          t.dirty());
      else if (r.kind === `ulid`)
        pt.test(e.data) ||
          ((n = this._getOrReturnCtx(e, n)),
          M(n, {
            validation: `ulid`,
            code: j.invalid_string,
            message: r.message,
          }),
          t.dirty());
      else if (r.kind === `url`)
        try {
          new URL(e.data);
        } catch {
          ((n = this._getOrReturnCtx(e, n)),
            M(n, {
              validation: `url`,
              code: j.invalid_string,
              message: r.message,
            }),
            t.dirty());
        }
      else
        r.kind === `regex`
          ? ((r.regex.lastIndex = 0),
            r.regex.test(e.data) ||
              ((n = this._getOrReturnCtx(e, n)),
              M(n, {
                validation: `regex`,
                code: j.invalid_string,
                message: r.message,
              }),
              t.dirty()))
          : r.kind === `trim`
            ? (e.data = e.data.trim())
            : r.kind === `includes`
              ? e.data.includes(r.value, r.position) ||
                ((n = this._getOrReturnCtx(e, n)),
                M(n, {
                  code: j.invalid_string,
                  validation: { includes: r.value, position: r.position },
                  message: r.message,
                }),
                t.dirty())
              : r.kind === `toLowerCase`
                ? (e.data = e.data.toLowerCase())
                : r.kind === `toUpperCase`
                  ? (e.data = e.data.toUpperCase())
                  : r.kind === `startsWith`
                    ? e.data.startsWith(r.value) ||
                      ((n = this._getOrReturnCtx(e, n)),
                      M(n, {
                        code: j.invalid_string,
                        validation: { startsWith: r.value },
                        message: r.message,
                      }),
                      t.dirty())
                    : r.kind === `endsWith`
                      ? e.data.endsWith(r.value) ||
                        ((n = this._getOrReturnCtx(e, n)),
                        M(n, {
                          code: j.invalid_string,
                          validation: { endsWith: r.value },
                          message: r.message,
                        }),
                        t.dirty())
                      : r.kind === `datetime`
                        ? jt(r).test(e.data) ||
                          ((n = this._getOrReturnCtx(e, n)),
                          M(n, {
                            code: j.invalid_string,
                            validation: `datetime`,
                            message: r.message,
                          }),
                          t.dirty())
                        : r.kind === `date`
                          ? Ot.test(e.data) ||
                            ((n = this._getOrReturnCtx(e, n)),
                            M(n, {
                              code: j.invalid_string,
                              validation: `date`,
                              message: r.message,
                            }),
                            t.dirty())
                          : r.kind === `time`
                            ? At(r).test(e.data) ||
                              ((n = this._getOrReturnCtx(e, n)),
                              M(n, {
                                code: j.invalid_string,
                                validation: `time`,
                                message: r.message,
                              }),
                              t.dirty())
                            : r.kind === `duration`
                              ? _t.test(e.data) ||
                                ((n = this._getOrReturnCtx(e, n)),
                                M(n, {
                                  validation: `duration`,
                                  code: j.invalid_string,
                                  message: r.message,
                                }),
                                t.dirty())
                              : r.kind === `ip`
                                ? Mt(e.data, r.version) ||
                                  ((n = this._getOrReturnCtx(e, n)),
                                  M(n, {
                                    validation: `ip`,
                                    code: j.invalid_string,
                                    message: r.message,
                                  }),
                                  t.dirty())
                                : r.kind === `jwt`
                                  ? Nt(e.data, r.alg) ||
                                    ((n = this._getOrReturnCtx(e, n)),
                                    M(n, {
                                      validation: `jwt`,
                                      code: j.invalid_string,
                                      message: r.message,
                                    }),
                                    t.dirty())
                                  : r.kind === `cidr`
                                    ? Pt(e.data, r.version) ||
                                      ((n = this._getOrReturnCtx(e, n)),
                                      M(n, {
                                        validation: `cidr`,
                                        code: j.invalid_string,
                                        message: r.message,
                                      }),
                                      t.dirty())
                                    : r.kind === `base64`
                                      ? Tt.test(e.data) ||
                                        ((n = this._getOrReturnCtx(e, n)),
                                        M(n, {
                                          validation: `base64`,
                                          code: j.invalid_string,
                                          message: r.message,
                                        }),
                                        t.dirty())
                                      : r.kind === `base64url`
                                        ? Et.test(e.data) ||
                                          ((n = this._getOrReturnCtx(e, n)),
                                          M(n, {
                                            validation: `base64url`,
                                            code: j.invalid_string,
                                            message: r.message,
                                          }),
                                          t.dirty())
                                        : k.assertNever(r);
    return { status: t.value, value: e.data };
  }
  _regex(e, t, n) {
    return this.refinement((t) => e.test(t), {
      validation: t,
      code: j.invalid_string,
      ...P.errToObj(n),
    });
  }
  _addCheck(t) {
    return new e({ ...this._def, checks: [...this._def.checks, t] });
  }
  email(e) {
    return this._addCheck({ kind: `email`, ...P.errToObj(e) });
  }
  url(e) {
    return this._addCheck({ kind: `url`, ...P.errToObj(e) });
  }
  emoji(e) {
    return this._addCheck({ kind: `emoji`, ...P.errToObj(e) });
  }
  uuid(e) {
    return this._addCheck({ kind: `uuid`, ...P.errToObj(e) });
  }
  nanoid(e) {
    return this._addCheck({ kind: `nanoid`, ...P.errToObj(e) });
  }
  cuid(e) {
    return this._addCheck({ kind: `cuid`, ...P.errToObj(e) });
  }
  cuid2(e) {
    return this._addCheck({ kind: `cuid2`, ...P.errToObj(e) });
  }
  ulid(e) {
    return this._addCheck({ kind: `ulid`, ...P.errToObj(e) });
  }
  base64(e) {
    return this._addCheck({ kind: `base64`, ...P.errToObj(e) });
  }
  base64url(e) {
    return this._addCheck({ kind: `base64url`, ...P.errToObj(e) });
  }
  jwt(e) {
    return this._addCheck({ kind: `jwt`, ...P.errToObj(e) });
  }
  ip(e) {
    return this._addCheck({ kind: `ip`, ...P.errToObj(e) });
  }
  cidr(e) {
    return this._addCheck({ kind: `cidr`, ...P.errToObj(e) });
  }
  datetime(e) {
    return typeof e == `string`
      ? this._addCheck({
          kind: `datetime`,
          precision: null,
          offset: !1,
          local: !1,
          message: e,
        })
      : this._addCheck({
          kind: `datetime`,
          precision: e?.precision === void 0 ? null : e?.precision,
          offset: e?.offset ?? !1,
          local: e?.local ?? !1,
          ...P.errToObj(e?.message),
        });
  }
  date(e) {
    return this._addCheck({ kind: `date`, message: e });
  }
  time(e) {
    return typeof e == `string`
      ? this._addCheck({ kind: `time`, precision: null, message: e })
      : this._addCheck({
          kind: `time`,
          precision: e?.precision === void 0 ? null : e?.precision,
          ...P.errToObj(e?.message),
        });
  }
  duration(e) {
    return this._addCheck({ kind: `duration`, ...P.errToObj(e) });
  }
  regex(e, t) {
    return this._addCheck({ kind: `regex`, regex: e, ...P.errToObj(t) });
  }
  includes(e, t) {
    return this._addCheck({
      kind: `includes`,
      value: e,
      position: t?.position,
      ...P.errToObj(t?.message),
    });
  }
  startsWith(e, t) {
    return this._addCheck({ kind: `startsWith`, value: e, ...P.errToObj(t) });
  }
  endsWith(e, t) {
    return this._addCheck({ kind: `endsWith`, value: e, ...P.errToObj(t) });
  }
  min(e, t) {
    return this._addCheck({ kind: `min`, value: e, ...P.errToObj(t) });
  }
  max(e, t) {
    return this._addCheck({ kind: `max`, value: e, ...P.errToObj(t) });
  }
  length(e, t) {
    return this._addCheck({ kind: `length`, value: e, ...P.errToObj(t) });
  }
  nonempty(e) {
    return this.min(1, P.errToObj(e));
  }
  trim() {
    return new e({
      ...this._def,
      checks: [...this._def.checks, { kind: `trim` }],
    });
  }
  toLowerCase() {
    return new e({
      ...this._def,
      checks: [...this._def.checks, { kind: `toLowerCase` }],
    });
  }
  toUpperCase() {
    return new e({
      ...this._def,
      checks: [...this._def.checks, { kind: `toUpperCase` }],
    });
  }
  get isDatetime() {
    return !!this._def.checks.find((e) => e.kind === `datetime`);
  }
  get isDate() {
    return !!this._def.checks.find((e) => e.kind === `date`);
  }
  get isTime() {
    return !!this._def.checks.find((e) => e.kind === `time`);
  }
  get isDuration() {
    return !!this._def.checks.find((e) => e.kind === `duration`);
  }
  get isEmail() {
    return !!this._def.checks.find((e) => e.kind === `email`);
  }
  get isURL() {
    return !!this._def.checks.find((e) => e.kind === `url`);
  }
  get isEmoji() {
    return !!this._def.checks.find((e) => e.kind === `emoji`);
  }
  get isUUID() {
    return !!this._def.checks.find((e) => e.kind === `uuid`);
  }
  get isNANOID() {
    return !!this._def.checks.find((e) => e.kind === `nanoid`);
  }
  get isCUID() {
    return !!this._def.checks.find((e) => e.kind === `cuid`);
  }
  get isCUID2() {
    return !!this._def.checks.find((e) => e.kind === `cuid2`);
  }
  get isULID() {
    return !!this._def.checks.find((e) => e.kind === `ulid`);
  }
  get isIP() {
    return !!this._def.checks.find((e) => e.kind === `ip`);
  }
  get isCIDR() {
    return !!this._def.checks.find((e) => e.kind === `cidr`);
  }
  get isBase64() {
    return !!this._def.checks.find((e) => e.kind === `base64`);
  }
  get isBase64url() {
    return !!this._def.checks.find((e) => e.kind === `base64url`);
  }
  get minLength() {
    let e = null;
    for (let t of this._def.checks)
      t.kind === `min` && (e === null || t.value > e) && (e = t.value);
    return e;
  }
  get maxLength() {
    let e = null;
    for (let t of this._def.checks)
      t.kind === `max` && (e === null || t.value < e) && (e = t.value);
    return e;
  }
};
Ft.create = (e) =>
  new Ft({
    checks: [],
    typeName: R.ZodString,
    coerce: e?.coerce ?? !1,
    ...I(e),
  });
function It(e, t) {
  let n = (e.toString().split(`.`)[1] || ``).length,
    r = (t.toString().split(`.`)[1] || ``).length,
    i = n > r ? n : r;
  return (
    (Number.parseInt(e.toFixed(i).replace(`.`, ``)) %
      Number.parseInt(t.toFixed(i).replace(`.`, ``))) /
    10 ** i
  );
}
var Lt = class e extends L {
  constructor() {
    (super(...arguments),
      (this.min = this.gte),
      (this.max = this.lte),
      (this.step = this.multipleOf));
  }
  _parse(e) {
    if (
      (this._def.coerce && (e.data = Number(e.data)),
      this._getType(e) !== A.number)
    ) {
      let t = this._getOrReturnCtx(e);
      return (
        M(t, {
          code: j.invalid_type,
          expected: A.number,
          received: t.parsedType,
        }),
        N
      );
    }
    let t,
      n = new rt();
    for (let r of this._def.checks)
      r.kind === `int`
        ? k.isInteger(e.data) ||
          ((t = this._getOrReturnCtx(e, t)),
          M(t, {
            code: j.invalid_type,
            expected: `integer`,
            received: `float`,
            message: r.message,
          }),
          n.dirty())
        : r.kind === `min`
          ? (r.inclusive ? e.data < r.value : e.data <= r.value) &&
            ((t = this._getOrReturnCtx(e, t)),
            M(t, {
              code: j.too_small,
              minimum: r.value,
              type: `number`,
              inclusive: r.inclusive,
              exact: !1,
              message: r.message,
            }),
            n.dirty())
          : r.kind === `max`
            ? (r.inclusive ? e.data > r.value : e.data >= r.value) &&
              ((t = this._getOrReturnCtx(e, t)),
              M(t, {
                code: j.too_big,
                maximum: r.value,
                type: `number`,
                inclusive: r.inclusive,
                exact: !1,
                message: r.message,
              }),
              n.dirty())
            : r.kind === `multipleOf`
              ? It(e.data, r.value) !== 0 &&
                ((t = this._getOrReturnCtx(e, t)),
                M(t, {
                  code: j.not_multiple_of,
                  multipleOf: r.value,
                  message: r.message,
                }),
                n.dirty())
              : r.kind === `finite`
                ? Number.isFinite(e.data) ||
                  ((t = this._getOrReturnCtx(e, t)),
                  M(t, { code: j.not_finite, message: r.message }),
                  n.dirty())
                : k.assertNever(r);
    return { status: n.value, value: e.data };
  }
  gte(e, t) {
    return this.setLimit(`min`, e, !0, P.toString(t));
  }
  gt(e, t) {
    return this.setLimit(`min`, e, !1, P.toString(t));
  }
  lte(e, t) {
    return this.setLimit(`max`, e, !0, P.toString(t));
  }
  lt(e, t) {
    return this.setLimit(`max`, e, !1, P.toString(t));
  }
  setLimit(t, n, r, i) {
    return new e({
      ...this._def,
      checks: [
        ...this._def.checks,
        { kind: t, value: n, inclusive: r, message: P.toString(i) },
      ],
    });
  }
  _addCheck(t) {
    return new e({ ...this._def, checks: [...this._def.checks, t] });
  }
  int(e) {
    return this._addCheck({ kind: `int`, message: P.toString(e) });
  }
  positive(e) {
    return this._addCheck({
      kind: `min`,
      value: 0,
      inclusive: !1,
      message: P.toString(e),
    });
  }
  negative(e) {
    return this._addCheck({
      kind: `max`,
      value: 0,
      inclusive: !1,
      message: P.toString(e),
    });
  }
  nonpositive(e) {
    return this._addCheck({
      kind: `max`,
      value: 0,
      inclusive: !0,
      message: P.toString(e),
    });
  }
  nonnegative(e) {
    return this._addCheck({
      kind: `min`,
      value: 0,
      inclusive: !0,
      message: P.toString(e),
    });
  }
  multipleOf(e, t) {
    return this._addCheck({
      kind: `multipleOf`,
      value: e,
      message: P.toString(t),
    });
  }
  finite(e) {
    return this._addCheck({ kind: `finite`, message: P.toString(e) });
  }
  safe(e) {
    return this._addCheck({
      kind: `min`,
      inclusive: !0,
      value: -(2 ** 53 - 1),
      message: P.toString(e),
    })._addCheck({
      kind: `max`,
      inclusive: !0,
      value: 2 ** 53 - 1,
      message: P.toString(e),
    });
  }
  get minValue() {
    let e = null;
    for (let t of this._def.checks)
      t.kind === `min` && (e === null || t.value > e) && (e = t.value);
    return e;
  }
  get maxValue() {
    let e = null;
    for (let t of this._def.checks)
      t.kind === `max` && (e === null || t.value < e) && (e = t.value);
    return e;
  }
  get isInt() {
    return !!this._def.checks.find(
      (e) =>
        e.kind === `int` || (e.kind === `multipleOf` && k.isInteger(e.value)),
    );
  }
  get isFinite() {
    let e = null,
      t = null;
    for (let n of this._def.checks)
      if (n.kind === `finite` || n.kind === `int` || n.kind === `multipleOf`)
        return !0;
      else
        n.kind === `min`
          ? (t === null || n.value > t) && (t = n.value)
          : n.kind === `max` && (e === null || n.value < e) && (e = n.value);
    return Number.isFinite(t) && Number.isFinite(e);
  }
};
Lt.create = (e) =>
  new Lt({
    checks: [],
    typeName: R.ZodNumber,
    coerce: e?.coerce || !1,
    ...I(e),
  });
var Rt = class e extends L {
  constructor() {
    (super(...arguments), (this.min = this.gte), (this.max = this.lte));
  }
  _parse(e) {
    if (this._def.coerce)
      try {
        e.data = BigInt(e.data);
      } catch {
        return this._getInvalidInput(e);
      }
    if (this._getType(e) !== A.bigint) return this._getInvalidInput(e);
    let t,
      n = new rt();
    for (let r of this._def.checks)
      r.kind === `min`
        ? (r.inclusive ? e.data < r.value : e.data <= r.value) &&
          ((t = this._getOrReturnCtx(e, t)),
          M(t, {
            code: j.too_small,
            type: `bigint`,
            minimum: r.value,
            inclusive: r.inclusive,
            message: r.message,
          }),
          n.dirty())
        : r.kind === `max`
          ? (r.inclusive ? e.data > r.value : e.data >= r.value) &&
            ((t = this._getOrReturnCtx(e, t)),
            M(t, {
              code: j.too_big,
              type: `bigint`,
              maximum: r.value,
              inclusive: r.inclusive,
              message: r.message,
            }),
            n.dirty())
          : r.kind === `multipleOf`
            ? e.data % r.value !== BigInt(0) &&
              ((t = this._getOrReturnCtx(e, t)),
              M(t, {
                code: j.not_multiple_of,
                multipleOf: r.value,
                message: r.message,
              }),
              n.dirty())
            : k.assertNever(r);
    return { status: n.value, value: e.data };
  }
  _getInvalidInput(e) {
    let t = this._getOrReturnCtx(e);
    return (
      M(t, {
        code: j.invalid_type,
        expected: A.bigint,
        received: t.parsedType,
      }),
      N
    );
  }
  gte(e, t) {
    return this.setLimit(`min`, e, !0, P.toString(t));
  }
  gt(e, t) {
    return this.setLimit(`min`, e, !1, P.toString(t));
  }
  lte(e, t) {
    return this.setLimit(`max`, e, !0, P.toString(t));
  }
  lt(e, t) {
    return this.setLimit(`max`, e, !1, P.toString(t));
  }
  setLimit(t, n, r, i) {
    return new e({
      ...this._def,
      checks: [
        ...this._def.checks,
        { kind: t, value: n, inclusive: r, message: P.toString(i) },
      ],
    });
  }
  _addCheck(t) {
    return new e({ ...this._def, checks: [...this._def.checks, t] });
  }
  positive(e) {
    return this._addCheck({
      kind: `min`,
      value: BigInt(0),
      inclusive: !1,
      message: P.toString(e),
    });
  }
  negative(e) {
    return this._addCheck({
      kind: `max`,
      value: BigInt(0),
      inclusive: !1,
      message: P.toString(e),
    });
  }
  nonpositive(e) {
    return this._addCheck({
      kind: `max`,
      value: BigInt(0),
      inclusive: !0,
      message: P.toString(e),
    });
  }
  nonnegative(e) {
    return this._addCheck({
      kind: `min`,
      value: BigInt(0),
      inclusive: !0,
      message: P.toString(e),
    });
  }
  multipleOf(e, t) {
    return this._addCheck({
      kind: `multipleOf`,
      value: e,
      message: P.toString(t),
    });
  }
  get minValue() {
    let e = null;
    for (let t of this._def.checks)
      t.kind === `min` && (e === null || t.value > e) && (e = t.value);
    return e;
  }
  get maxValue() {
    let e = null;
    for (let t of this._def.checks)
      t.kind === `max` && (e === null || t.value < e) && (e = t.value);
    return e;
  }
};
Rt.create = (e) =>
  new Rt({
    checks: [],
    typeName: R.ZodBigInt,
    coerce: e?.coerce ?? !1,
    ...I(e),
  });
var zt = class extends L {
  _parse(e) {
    if (
      (this._def.coerce && (e.data = !!e.data), this._getType(e) !== A.boolean)
    ) {
      let t = this._getOrReturnCtx(e);
      return (
        M(t, {
          code: j.invalid_type,
          expected: A.boolean,
          received: t.parsedType,
        }),
        N
      );
    }
    return at(e.data);
  }
};
zt.create = (e) =>
  new zt({ typeName: R.ZodBoolean, coerce: e?.coerce || !1, ...I(e) });
var Bt = class e extends L {
  _parse(e) {
    if (
      (this._def.coerce && (e.data = new Date(e.data)),
      this._getType(e) !== A.date)
    ) {
      let t = this._getOrReturnCtx(e);
      return (
        M(t, {
          code: j.invalid_type,
          expected: A.date,
          received: t.parsedType,
        }),
        N
      );
    }
    if (Number.isNaN(e.data.getTime()))
      return (M(this._getOrReturnCtx(e), { code: j.invalid_date }), N);
    let t = new rt(),
      n;
    for (let r of this._def.checks)
      r.kind === `min`
        ? e.data.getTime() < r.value &&
          ((n = this._getOrReturnCtx(e, n)),
          M(n, {
            code: j.too_small,
            message: r.message,
            inclusive: !0,
            exact: !1,
            minimum: r.value,
            type: `date`,
          }),
          t.dirty())
        : r.kind === `max`
          ? e.data.getTime() > r.value &&
            ((n = this._getOrReturnCtx(e, n)),
            M(n, {
              code: j.too_big,
              message: r.message,
              inclusive: !0,
              exact: !1,
              maximum: r.value,
              type: `date`,
            }),
            t.dirty())
          : k.assertNever(r);
    return { status: t.value, value: new Date(e.data.getTime()) };
  }
  _addCheck(t) {
    return new e({ ...this._def, checks: [...this._def.checks, t] });
  }
  min(e, t) {
    return this._addCheck({
      kind: `min`,
      value: e.getTime(),
      message: P.toString(t),
    });
  }
  max(e, t) {
    return this._addCheck({
      kind: `max`,
      value: e.getTime(),
      message: P.toString(t),
    });
  }
  get minDate() {
    let e = null;
    for (let t of this._def.checks)
      t.kind === `min` && (e === null || t.value > e) && (e = t.value);
    return e == null ? null : new Date(e);
  }
  get maxDate() {
    let e = null;
    for (let t of this._def.checks)
      t.kind === `max` && (e === null || t.value < e) && (e = t.value);
    return e == null ? null : new Date(e);
  }
};
Bt.create = (e) =>
  new Bt({ checks: [], coerce: e?.coerce || !1, typeName: R.ZodDate, ...I(e) });
var Vt = class extends L {
  _parse(e) {
    if (this._getType(e) !== A.symbol) {
      let t = this._getOrReturnCtx(e);
      return (
        M(t, {
          code: j.invalid_type,
          expected: A.symbol,
          received: t.parsedType,
        }),
        N
      );
    }
    return at(e.data);
  }
};
Vt.create = (e) => new Vt({ typeName: R.ZodSymbol, ...I(e) });
var Ht = class extends L {
  _parse(e) {
    if (this._getType(e) !== A.undefined) {
      let t = this._getOrReturnCtx(e);
      return (
        M(t, {
          code: j.invalid_type,
          expected: A.undefined,
          received: t.parsedType,
        }),
        N
      );
    }
    return at(e.data);
  }
};
Ht.create = (e) => new Ht({ typeName: R.ZodUndefined, ...I(e) });
var Ut = class extends L {
  _parse(e) {
    if (this._getType(e) !== A.null) {
      let t = this._getOrReturnCtx(e);
      return (
        M(t, {
          code: j.invalid_type,
          expected: A.null,
          received: t.parsedType,
        }),
        N
      );
    }
    return at(e.data);
  }
};
Ut.create = (e) => new Ut({ typeName: R.ZodNull, ...I(e) });
var Wt = class extends L {
  constructor() {
    (super(...arguments), (this._any = !0));
  }
  _parse(e) {
    return at(e.data);
  }
};
Wt.create = (e) => new Wt({ typeName: R.ZodAny, ...I(e) });
var Gt = class extends L {
  constructor() {
    (super(...arguments), (this._unknown = !0));
  }
  _parse(e) {
    return at(e.data);
  }
};
Gt.create = (e) => new Gt({ typeName: R.ZodUnknown, ...I(e) });
var Kt = class extends L {
  _parse(e) {
    let t = this._getOrReturnCtx(e);
    return (
      M(t, { code: j.invalid_type, expected: A.never, received: t.parsedType }),
      N
    );
  }
};
Kt.create = (e) => new Kt({ typeName: R.ZodNever, ...I(e) });
var qt = class extends L {
  _parse(e) {
    if (this._getType(e) !== A.undefined) {
      let t = this._getOrReturnCtx(e);
      return (
        M(t, {
          code: j.invalid_type,
          expected: A.void,
          received: t.parsedType,
        }),
        N
      );
    }
    return at(e.data);
  }
};
qt.create = (e) => new qt({ typeName: R.ZodVoid, ...I(e) });
var Jt = class e extends L {
  _parse(e) {
    let { ctx: t, status: n } = this._processInputParams(e),
      r = this._def;
    if (t.parsedType !== A.array)
      return (
        M(t, {
          code: j.invalid_type,
          expected: A.array,
          received: t.parsedType,
        }),
        N
      );
    if (r.exactLength !== null) {
      let e = t.data.length > r.exactLength.value,
        i = t.data.length < r.exactLength.value;
      (e || i) &&
        (M(t, {
          code: e ? j.too_big : j.too_small,
          minimum: i ? r.exactLength.value : void 0,
          maximum: e ? r.exactLength.value : void 0,
          type: `array`,
          inclusive: !0,
          exact: !0,
          message: r.exactLength.message,
        }),
        n.dirty());
    }
    if (
      (r.minLength !== null &&
        t.data.length < r.minLength.value &&
        (M(t, {
          code: j.too_small,
          minimum: r.minLength.value,
          type: `array`,
          inclusive: !0,
          exact: !1,
          message: r.minLength.message,
        }),
        n.dirty()),
      r.maxLength !== null &&
        t.data.length > r.maxLength.value &&
        (M(t, {
          code: j.too_big,
          maximum: r.maxLength.value,
          type: `array`,
          inclusive: !0,
          exact: !1,
          message: r.maxLength.message,
        }),
        n.dirty()),
      t.common.async)
    )
      return Promise.all(
        [...t.data].map((e, n) => r.type._parseAsync(new F(t, e, t.path, n))),
      ).then((e) => rt.mergeArray(n, e));
    let i = [...t.data].map((e, n) =>
      r.type._parseSync(new F(t, e, t.path, n)),
    );
    return rt.mergeArray(n, i);
  }
  get element() {
    return this._def.type;
  }
  min(t, n) {
    return new e({
      ...this._def,
      minLength: { value: t, message: P.toString(n) },
    });
  }
  max(t, n) {
    return new e({
      ...this._def,
      maxLength: { value: t, message: P.toString(n) },
    });
  }
  length(t, n) {
    return new e({
      ...this._def,
      exactLength: { value: t, message: P.toString(n) },
    });
  }
  nonempty(e) {
    return this.min(1, e);
  }
};
Jt.create = (e, t) =>
  new Jt({
    type: e,
    minLength: null,
    maxLength: null,
    exactLength: null,
    typeName: R.ZodArray,
    ...I(t),
  });
function Yt(e) {
  if (e instanceof Xt) {
    let t = {};
    for (let n in e.shape) {
      let r = e.shape[n];
      t[n] = hn.create(Yt(r));
    }
    return new Xt({ ...e._def, shape: () => t });
  } else if (e instanceof Jt) return new Jt({ ...e._def, type: Yt(e.element) });
  else if (e instanceof hn) return hn.create(Yt(e.unwrap()));
  else if (e instanceof gn) return gn.create(Yt(e.unwrap()));
  else if (e instanceof nn) return nn.create(e.items.map((e) => Yt(e)));
  else return e;
}
var Xt = class e extends L {
  constructor() {
    (super(...arguments),
      (this._cached = null),
      (this.nonstrict = this.passthrough),
      (this.augment = this.extend));
  }
  _getCached() {
    if (this._cached !== null) return this._cached;
    let e = this._def.shape(),
      t = k.objectKeys(e);
    return ((this._cached = { shape: e, keys: t }), this._cached);
  }
  _parse(e) {
    if (this._getType(e) !== A.object) {
      let t = this._getOrReturnCtx(e);
      return (
        M(t, {
          code: j.invalid_type,
          expected: A.object,
          received: t.parsedType,
        }),
        N
      );
    }
    let { status: t, ctx: n } = this._processInputParams(e),
      { shape: r, keys: i } = this._getCached(),
      a = [];
    if (!(
      this._def.catchall instanceof Kt && this._def.unknownKeys === `strip`
    ))
      for (let e in n.data) i.includes(e) || a.push(e);
    let o = [];
    for (let e of i) {
      let t = r[e],
        i = n.data[e];
      o.push({
        key: { status: `valid`, value: e },
        value: t._parse(new F(n, i, n.path, e)),
        alwaysSet: e in n.data,
      });
    }
    if (this._def.catchall instanceof Kt) {
      let e = this._def.unknownKeys;
      if (e === `passthrough`)
        for (let e of a)
          o.push({
            key: { status: `valid`, value: e },
            value: { status: `valid`, value: n.data[e] },
          });
      else if (e === `strict`)
        a.length > 0 &&
          (M(n, { code: j.unrecognized_keys, keys: a }), t.dirty());
      else if (e !== `strip`)
        throw Error(`Internal ZodObject error: invalid unknownKeys value.`);
    } else {
      let e = this._def.catchall;
      for (let t of a) {
        let r = n.data[t];
        o.push({
          key: { status: `valid`, value: t },
          value: e._parse(new F(n, r, n.path, t)),
          alwaysSet: t in n.data,
        });
      }
    }
    return n.common.async
      ? Promise.resolve()
          .then(async () => {
            let e = [];
            for (let t of o) {
              let n = await t.key,
                r = await t.value;
              e.push({ key: n, value: r, alwaysSet: t.alwaysSet });
            }
            return e;
          })
          .then((e) => rt.mergeObjectSync(t, e))
      : rt.mergeObjectSync(t, o);
  }
  get shape() {
    return this._def.shape();
  }
  strict(t) {
    return (
      P.errToObj,
      new e({
        ...this._def,
        unknownKeys: `strict`,
        ...(t === void 0
          ? {}
          : {
              errorMap: (e, n) => {
                let r = this._def.errorMap?.(e, n).message ?? n.defaultError;
                return e.code === `unrecognized_keys`
                  ? { message: P.errToObj(t).message ?? r }
                  : { message: r };
              },
            }),
      })
    );
  }
  strip() {
    return new e({ ...this._def, unknownKeys: `strip` });
  }
  passthrough() {
    return new e({ ...this._def, unknownKeys: `passthrough` });
  }
  extend(t) {
    return new e({
      ...this._def,
      shape: () => ({ ...this._def.shape(), ...t }),
    });
  }
  merge(t) {
    return new e({
      unknownKeys: t._def.unknownKeys,
      catchall: t._def.catchall,
      shape: () => ({ ...this._def.shape(), ...t._def.shape() }),
      typeName: R.ZodObject,
    });
  }
  setKey(e, t) {
    return this.augment({ [e]: t });
  }
  catchall(t) {
    return new e({ ...this._def, catchall: t });
  }
  pick(t) {
    let n = {};
    for (let e of k.objectKeys(t))
      t[e] && this.shape[e] && (n[e] = this.shape[e]);
    return new e({ ...this._def, shape: () => n });
  }
  omit(t) {
    let n = {};
    for (let e of k.objectKeys(this.shape)) t[e] || (n[e] = this.shape[e]);
    return new e({ ...this._def, shape: () => n });
  }
  deepPartial() {
    return Yt(this);
  }
  partial(t) {
    let n = {};
    for (let e of k.objectKeys(this.shape)) {
      let r = this.shape[e];
      t && !t[e] ? (n[e] = r) : (n[e] = r.optional());
    }
    return new e({ ...this._def, shape: () => n });
  }
  required(t) {
    let n = {};
    for (let e of k.objectKeys(this.shape))
      if (t && !t[e]) n[e] = this.shape[e];
      else {
        let t = this.shape[e];
        for (; t instanceof hn;) t = t._def.innerType;
        n[e] = t;
      }
    return new e({ ...this._def, shape: () => n });
  }
  keyof() {
    return un(k.objectKeys(this.shape));
  }
};
((Xt.create = (e, t) =>
  new Xt({
    shape: () => e,
    unknownKeys: `strip`,
    catchall: Kt.create(),
    typeName: R.ZodObject,
    ...I(t),
  })),
  (Xt.strictCreate = (e, t) =>
    new Xt({
      shape: () => e,
      unknownKeys: `strict`,
      catchall: Kt.create(),
      typeName: R.ZodObject,
      ...I(t),
    })),
  (Xt.lazycreate = (e, t) =>
    new Xt({
      shape: e,
      unknownKeys: `strip`,
      catchall: Kt.create(),
      typeName: R.ZodObject,
      ...I(t),
    })));
var Zt = class extends L {
  _parse(e) {
    let { ctx: t } = this._processInputParams(e),
      n = this._def.options;
    function r(e) {
      for (let t of e) if (t.result.status === `valid`) return t.result;
      for (let n of e)
        if (n.result.status === `dirty`)
          return (t.common.issues.push(...n.ctx.common.issues), n.result);
      let n = e.map((e) => new Qe(e.ctx.common.issues));
      return (M(t, { code: j.invalid_union, unionErrors: n }), N);
    }
    if (t.common.async)
      return Promise.all(
        n.map(async (e) => {
          let n = { ...t, common: { ...t.common, issues: [] }, parent: null };
          return {
            result: await e._parseAsync({
              data: t.data,
              path: t.path,
              parent: n,
            }),
            ctx: n,
          };
        }),
      ).then(r);
    {
      let e,
        r = [];
      for (let i of n) {
        let n = { ...t, common: { ...t.common, issues: [] }, parent: null },
          a = i._parseSync({ data: t.data, path: t.path, parent: n });
        if (a.status === `valid`) return a;
        (a.status === `dirty` && !e && (e = { result: a, ctx: n }),
          n.common.issues.length && r.push(n.common.issues));
      }
      if (e) return (t.common.issues.push(...e.ctx.common.issues), e.result);
      let i = r.map((e) => new Qe(e));
      return (M(t, { code: j.invalid_union, unionErrors: i }), N);
    }
  }
  get options() {
    return this._def.options;
  }
};
Zt.create = (e, t) => new Zt({ options: e, typeName: R.ZodUnion, ...I(t) });
var Qt = (e) =>
    e instanceof cn
      ? Qt(e.schema)
      : e instanceof mn
        ? Qt(e.innerType())
        : e instanceof ln
          ? [e.value]
          : e instanceof dn
            ? e.options
            : e instanceof fn
              ? k.objectValues(e.enum)
              : e instanceof _n
                ? Qt(e._def.innerType)
                : e instanceof Ht
                  ? [void 0]
                  : e instanceof Ut
                    ? [null]
                    : e instanceof hn
                      ? [void 0, ...Qt(e.unwrap())]
                      : e instanceof gn
                        ? [null, ...Qt(e.unwrap())]
                        : e instanceof bn || e instanceof Sn
                          ? Qt(e.unwrap())
                          : e instanceof vn
                            ? Qt(e._def.innerType)
                            : [],
  $t = class e extends L {
    _parse(e) {
      let { ctx: t } = this._processInputParams(e);
      if (t.parsedType !== A.object)
        return (
          M(t, {
            code: j.invalid_type,
            expected: A.object,
            received: t.parsedType,
          }),
          N
        );
      let n = this.discriminator,
        r = t.data[n],
        i = this.optionsMap.get(r);
      return i
        ? t.common.async
          ? i._parseAsync({ data: t.data, path: t.path, parent: t })
          : i._parseSync({ data: t.data, path: t.path, parent: t })
        : (M(t, {
            code: j.invalid_union_discriminator,
            options: Array.from(this.optionsMap.keys()),
            path: [n],
          }),
          N);
    }
    get discriminator() {
      return this._def.discriminator;
    }
    get options() {
      return this._def.options;
    }
    get optionsMap() {
      return this._def.optionsMap;
    }
    static create(t, n, r) {
      let i = new Map();
      for (let e of n) {
        let n = Qt(e.shape[t]);
        if (!n.length)
          throw Error(
            `A discriminator value for key \`${t}\` could not be extracted from all schema options`,
          );
        for (let r of n) {
          if (i.has(r))
            throw Error(
              `Discriminator property ${String(t)} has duplicate value ${String(r)}`,
            );
          i.set(r, e);
        }
      }
      return new e({
        typeName: R.ZodDiscriminatedUnion,
        discriminator: t,
        options: n,
        optionsMap: i,
        ...I(r),
      });
    }
  };
function en(e, t) {
  let n = Ze(e),
    r = Ze(t);
  if (e === t) return { valid: !0, data: e };
  if (n === A.object && r === A.object) {
    let n = k.objectKeys(t),
      r = k.objectKeys(e).filter((e) => n.indexOf(e) !== -1),
      i = { ...e, ...t };
    for (let n of r) {
      let r = en(e[n], t[n]);
      if (!r.valid) return { valid: !1 };
      i[n] = r.data;
    }
    return { valid: !0, data: i };
  } else if (n === A.array && r === A.array) {
    if (e.length !== t.length) return { valid: !1 };
    let n = [];
    for (let r = 0; r < e.length; r++) {
      let i = e[r],
        a = t[r],
        o = en(i, a);
      if (!o.valid) return { valid: !1 };
      n.push(o.data);
    }
    return { valid: !0, data: n };
  } else if (n === A.date && r === A.date && +e == +t)
    return { valid: !0, data: e };
  else return { valid: !1 };
}
var tn = class extends L {
  _parse(e) {
    let { status: t, ctx: n } = this._processInputParams(e),
      r = (e, r) => {
        if (ot(e) || ot(r)) return N;
        let i = en(e.value, r.value);
        return i.valid
          ? ((st(e) || st(r)) && t.dirty(), { status: t.value, value: i.data })
          : (M(n, { code: j.invalid_intersection_types }), N);
      };
    return n.common.async
      ? Promise.all([
          this._def.left._parseAsync({ data: n.data, path: n.path, parent: n }),
          this._def.right._parseAsync({
            data: n.data,
            path: n.path,
            parent: n,
          }),
        ]).then(([e, t]) => r(e, t))
      : r(
          this._def.left._parseSync({ data: n.data, path: n.path, parent: n }),
          this._def.right._parseSync({ data: n.data, path: n.path, parent: n }),
        );
  }
};
tn.create = (e, t, n) =>
  new tn({ left: e, right: t, typeName: R.ZodIntersection, ...I(n) });
var nn = class e extends L {
  _parse(e) {
    let { status: t, ctx: n } = this._processInputParams(e);
    if (n.parsedType !== A.array)
      return (
        M(n, {
          code: j.invalid_type,
          expected: A.array,
          received: n.parsedType,
        }),
        N
      );
    if (n.data.length < this._def.items.length)
      return (
        M(n, {
          code: j.too_small,
          minimum: this._def.items.length,
          inclusive: !0,
          exact: !1,
          type: `array`,
        }),
        N
      );
    !this._def.rest &&
      n.data.length > this._def.items.length &&
      (M(n, {
        code: j.too_big,
        maximum: this._def.items.length,
        inclusive: !0,
        exact: !1,
        type: `array`,
      }),
      t.dirty());
    let r = [...n.data]
      .map((e, t) => {
        let r = this._def.items[t] || this._def.rest;
        return r ? r._parse(new F(n, e, n.path, t)) : null;
      })
      .filter((e) => !!e);
    return n.common.async
      ? Promise.all(r).then((e) => rt.mergeArray(t, e))
      : rt.mergeArray(t, r);
  }
  get items() {
    return this._def.items;
  }
  rest(t) {
    return new e({ ...this._def, rest: t });
  }
};
nn.create = (e, t) => {
  if (!Array.isArray(e))
    throw Error(`You must pass an array of schemas to z.tuple([ ... ])`);
  return new nn({ items: e, typeName: R.ZodTuple, rest: null, ...I(t) });
};
var rn = class e extends L {
    get keySchema() {
      return this._def.keyType;
    }
    get valueSchema() {
      return this._def.valueType;
    }
    _parse(e) {
      let { status: t, ctx: n } = this._processInputParams(e);
      if (n.parsedType !== A.object)
        return (
          M(n, {
            code: j.invalid_type,
            expected: A.object,
            received: n.parsedType,
          }),
          N
        );
      let r = [],
        i = this._def.keyType,
        a = this._def.valueType;
      for (let e in n.data)
        r.push({
          key: i._parse(new F(n, e, n.path, e)),
          value: a._parse(new F(n, n.data[e], n.path, e)),
          alwaysSet: e in n.data,
        });
      return n.common.async
        ? rt.mergeObjectAsync(t, r)
        : rt.mergeObjectSync(t, r);
    }
    get element() {
      return this._def.valueType;
    }
    static create(t, n, r) {
      return n instanceof L
        ? new e({ keyType: t, valueType: n, typeName: R.ZodRecord, ...I(r) })
        : new e({
            keyType: Ft.create(),
            valueType: t,
            typeName: R.ZodRecord,
            ...I(n),
          });
    }
  },
  an = class extends L {
    get keySchema() {
      return this._def.keyType;
    }
    get valueSchema() {
      return this._def.valueType;
    }
    _parse(e) {
      let { status: t, ctx: n } = this._processInputParams(e);
      if (n.parsedType !== A.map)
        return (
          M(n, {
            code: j.invalid_type,
            expected: A.map,
            received: n.parsedType,
          }),
          N
        );
      let r = this._def.keyType,
        i = this._def.valueType,
        a = [...n.data.entries()].map(([e, t], a) => ({
          key: r._parse(new F(n, e, n.path, [a, `key`])),
          value: i._parse(new F(n, t, n.path, [a, `value`])),
        }));
      if (n.common.async) {
        let e = new Map();
        return Promise.resolve().then(async () => {
          for (let n of a) {
            let r = await n.key,
              i = await n.value;
            if (r.status === `aborted` || i.status === `aborted`) return N;
            ((r.status === `dirty` || i.status === `dirty`) && t.dirty(),
              e.set(r.value, i.value));
          }
          return { status: t.value, value: e };
        });
      } else {
        let e = new Map();
        for (let n of a) {
          let r = n.key,
            i = n.value;
          if (r.status === `aborted` || i.status === `aborted`) return N;
          ((r.status === `dirty` || i.status === `dirty`) && t.dirty(),
            e.set(r.value, i.value));
        }
        return { status: t.value, value: e };
      }
    }
  };
an.create = (e, t, n) =>
  new an({ valueType: t, keyType: e, typeName: R.ZodMap, ...I(n) });
var on = class e extends L {
  _parse(e) {
    let { status: t, ctx: n } = this._processInputParams(e);
    if (n.parsedType !== A.set)
      return (
        M(n, { code: j.invalid_type, expected: A.set, received: n.parsedType }),
        N
      );
    let r = this._def;
    (r.minSize !== null &&
      n.data.size < r.minSize.value &&
      (M(n, {
        code: j.too_small,
        minimum: r.minSize.value,
        type: `set`,
        inclusive: !0,
        exact: !1,
        message: r.minSize.message,
      }),
      t.dirty()),
      r.maxSize !== null &&
        n.data.size > r.maxSize.value &&
        (M(n, {
          code: j.too_big,
          maximum: r.maxSize.value,
          type: `set`,
          inclusive: !0,
          exact: !1,
          message: r.maxSize.message,
        }),
        t.dirty()));
    let i = this._def.valueType;
    function a(e) {
      let n = new Set();
      for (let r of e) {
        if (r.status === `aborted`) return N;
        (r.status === `dirty` && t.dirty(), n.add(r.value));
      }
      return { status: t.value, value: n };
    }
    let o = [...n.data.values()].map((e, t) =>
      i._parse(new F(n, e, n.path, t)),
    );
    return n.common.async ? Promise.all(o).then((e) => a(e)) : a(o);
  }
  min(t, n) {
    return new e({
      ...this._def,
      minSize: { value: t, message: P.toString(n) },
    });
  }
  max(t, n) {
    return new e({
      ...this._def,
      maxSize: { value: t, message: P.toString(n) },
    });
  }
  size(e, t) {
    return this.min(e, t).max(e, t);
  }
  nonempty(e) {
    return this.min(1, e);
  }
};
on.create = (e, t) =>
  new on({
    valueType: e,
    minSize: null,
    maxSize: null,
    typeName: R.ZodSet,
    ...I(t),
  });
var sn = class e extends L {
    constructor() {
      (super(...arguments), (this.validate = this.implement));
    }
    _parse(e) {
      let { ctx: t } = this._processInputParams(e);
      if (t.parsedType !== A.function)
        return (
          M(t, {
            code: j.invalid_type,
            expected: A.function,
            received: t.parsedType,
          }),
          N
        );
      function n(e, n) {
        return nt({
          data: e,
          path: t.path,
          errorMaps: [
            t.common.contextualErrorMap,
            t.schemaErrorMap,
            tt(),
            $e,
          ].filter((e) => !!e),
          issueData: { code: j.invalid_arguments, argumentsError: n },
        });
      }
      function r(e, n) {
        return nt({
          data: e,
          path: t.path,
          errorMaps: [
            t.common.contextualErrorMap,
            t.schemaErrorMap,
            tt(),
            $e,
          ].filter((e) => !!e),
          issueData: { code: j.invalid_return_type, returnTypeError: n },
        });
      }
      let i = { errorMap: t.common.contextualErrorMap },
        a = t.data;
      if (this._def.returns instanceof pn) {
        let e = this;
        return at(async function (...t) {
          let o = new Qe([]),
            s = await e._def.args.parseAsync(t, i).catch((e) => {
              throw (o.addIssue(n(t, e)), o);
            }),
            c = await Reflect.apply(a, this, s);
          return await e._def.returns._def.type.parseAsync(c, i).catch((e) => {
            throw (o.addIssue(r(c, e)), o);
          });
        });
      } else {
        let e = this;
        return at(function (...t) {
          let o = e._def.args.safeParse(t, i);
          if (!o.success) throw new Qe([n(t, o.error)]);
          let s = Reflect.apply(a, this, o.data),
            c = e._def.returns.safeParse(s, i);
          if (!c.success) throw new Qe([r(s, c.error)]);
          return c.data;
        });
      }
    }
    parameters() {
      return this._def.args;
    }
    returnType() {
      return this._def.returns;
    }
    args(...t) {
      return new e({ ...this._def, args: nn.create(t).rest(Gt.create()) });
    }
    returns(t) {
      return new e({ ...this._def, returns: t });
    }
    implement(e) {
      return this.parse(e);
    }
    strictImplement(e) {
      return this.parse(e);
    }
    static create(t, n, r) {
      return new e({
        args: t || nn.create([]).rest(Gt.create()),
        returns: n || Gt.create(),
        typeName: R.ZodFunction,
        ...I(r),
      });
    }
  },
  cn = class extends L {
    get schema() {
      return this._def.getter();
    }
    _parse(e) {
      let { ctx: t } = this._processInputParams(e);
      return this._def
        .getter()
        ._parse({ data: t.data, path: t.path, parent: t });
    }
  };
cn.create = (e, t) => new cn({ getter: e, typeName: R.ZodLazy, ...I(t) });
var ln = class extends L {
  _parse(e) {
    if (e.data !== this._def.value) {
      let t = this._getOrReturnCtx(e);
      return (
        M(t, {
          received: t.data,
          code: j.invalid_literal,
          expected: this._def.value,
        }),
        N
      );
    }
    return { status: `valid`, value: e.data };
  }
  get value() {
    return this._def.value;
  }
};
ln.create = (e, t) => new ln({ value: e, typeName: R.ZodLiteral, ...I(t) });
function un(e, t) {
  return new dn({ values: e, typeName: R.ZodEnum, ...I(t) });
}
var dn = class e extends L {
  _parse(e) {
    if (typeof e.data != `string`) {
      let t = this._getOrReturnCtx(e),
        n = this._def.values;
      return (
        M(t, {
          expected: k.joinValues(n),
          received: t.parsedType,
          code: j.invalid_type,
        }),
        N
      );
    }
    if (
      ((this._cache ||= new Set(this._def.values)), !this._cache.has(e.data))
    ) {
      let t = this._getOrReturnCtx(e),
        n = this._def.values;
      return (
        M(t, { received: t.data, code: j.invalid_enum_value, options: n }),
        N
      );
    }
    return at(e.data);
  }
  get options() {
    return this._def.values;
  }
  get enum() {
    let e = {};
    for (let t of this._def.values) e[t] = t;
    return e;
  }
  get Values() {
    let e = {};
    for (let t of this._def.values) e[t] = t;
    return e;
  }
  get Enum() {
    let e = {};
    for (let t of this._def.values) e[t] = t;
    return e;
  }
  extract(t, n = this._def) {
    return e.create(t, { ...this._def, ...n });
  }
  exclude(t, n = this._def) {
    return e.create(
      this.options.filter((e) => !t.includes(e)),
      { ...this._def, ...n },
    );
  }
};
dn.create = un;
var fn = class extends L {
  _parse(e) {
    let t = k.getValidEnumValues(this._def.values),
      n = this._getOrReturnCtx(e);
    if (n.parsedType !== A.string && n.parsedType !== A.number) {
      let e = k.objectValues(t);
      return (
        M(n, {
          expected: k.joinValues(e),
          received: n.parsedType,
          code: j.invalid_type,
        }),
        N
      );
    }
    if (
      ((this._cache ||= new Set(k.getValidEnumValues(this._def.values))),
      !this._cache.has(e.data))
    ) {
      let e = k.objectValues(t);
      return (
        M(n, { received: n.data, code: j.invalid_enum_value, options: e }),
        N
      );
    }
    return at(e.data);
  }
  get enum() {
    return this._def.values;
  }
};
fn.create = (e, t) => new fn({ values: e, typeName: R.ZodNativeEnum, ...I(t) });
var pn = class extends L {
  unwrap() {
    return this._def.type;
  }
  _parse(e) {
    let { ctx: t } = this._processInputParams(e);
    return t.parsedType !== A.promise && t.common.async === !1
      ? (M(t, {
          code: j.invalid_type,
          expected: A.promise,
          received: t.parsedType,
        }),
        N)
      : at(
          (t.parsedType === A.promise ? t.data : Promise.resolve(t.data)).then(
            (e) =>
              this._def.type.parseAsync(e, {
                path: t.path,
                errorMap: t.common.contextualErrorMap,
              }),
          ),
        );
  }
};
pn.create = (e, t) => new pn({ type: e, typeName: R.ZodPromise, ...I(t) });
var mn = class extends L {
  innerType() {
    return this._def.schema;
  }
  sourceType() {
    return this._def.schema._def.typeName === R.ZodEffects
      ? this._def.schema.sourceType()
      : this._def.schema;
  }
  _parse(e) {
    let { status: t, ctx: n } = this._processInputParams(e),
      r = this._def.effect || null,
      i = {
        addIssue: (e) => {
          (M(n, e), e.fatal ? t.abort() : t.dirty());
        },
        get path() {
          return n.path;
        },
      };
    if (((i.addIssue = i.addIssue.bind(i)), r.type === `preprocess`)) {
      let e = r.transform(n.data, i);
      if (n.common.async)
        return Promise.resolve(e).then(async (e) => {
          if (t.value === `aborted`) return N;
          let r = await this._def.schema._parseAsync({
            data: e,
            path: n.path,
            parent: n,
          });
          return r.status === `aborted`
            ? N
            : r.status === `dirty` || t.value === `dirty`
              ? it(r.value)
              : r;
        });
      {
        if (t.value === `aborted`) return N;
        let r = this._def.schema._parseSync({
          data: e,
          path: n.path,
          parent: n,
        });
        return r.status === `aborted`
          ? N
          : r.status === `dirty` || t.value === `dirty`
            ? it(r.value)
            : r;
      }
    }
    if (r.type === `refinement`) {
      let e = (e) => {
        let t = r.refinement(e, i);
        if (n.common.async) return Promise.resolve(t);
        if (t instanceof Promise)
          throw Error(
            `Async refinement encountered during synchronous parse operation. Use .parseAsync instead.`,
          );
        return e;
      };
      if (n.common.async === !1) {
        let r = this._def.schema._parseSync({
          data: n.data,
          path: n.path,
          parent: n,
        });
        return r.status === `aborted`
          ? N
          : (r.status === `dirty` && t.dirty(),
            e(r.value),
            { status: t.value, value: r.value });
      } else
        return this._def.schema
          ._parseAsync({ data: n.data, path: n.path, parent: n })
          .then((n) =>
            n.status === `aborted`
              ? N
              : (n.status === `dirty` && t.dirty(),
                e(n.value).then(() => ({ status: t.value, value: n.value }))),
          );
    }
    if (r.type === `transform`)
      if (n.common.async === !1) {
        let e = this._def.schema._parseSync({
          data: n.data,
          path: n.path,
          parent: n,
        });
        if (!ct(e)) return N;
        let a = r.transform(e.value, i);
        if (a instanceof Promise)
          throw Error(
            `Asynchronous transform encountered during synchronous parse operation. Use .parseAsync instead.`,
          );
        return { status: t.value, value: a };
      } else
        return this._def.schema
          ._parseAsync({ data: n.data, path: n.path, parent: n })
          .then((e) =>
            ct(e)
              ? Promise.resolve(r.transform(e.value, i)).then((e) => ({
                  status: t.value,
                  value: e,
                }))
              : N,
          );
    k.assertNever(r);
  }
};
((mn.create = (e, t, n) =>
  new mn({ schema: e, typeName: R.ZodEffects, effect: t, ...I(n) })),
  (mn.createWithPreprocess = (e, t, n) =>
    new mn({
      schema: t,
      effect: { type: `preprocess`, transform: e },
      typeName: R.ZodEffects,
      ...I(n),
    })));
var hn = class extends L {
  _parse(e) {
    return this._getType(e) === A.undefined
      ? at(void 0)
      : this._def.innerType._parse(e);
  }
  unwrap() {
    return this._def.innerType;
  }
};
hn.create = (e, t) =>
  new hn({ innerType: e, typeName: R.ZodOptional, ...I(t) });
var gn = class extends L {
  _parse(e) {
    return this._getType(e) === A.null
      ? at(null)
      : this._def.innerType._parse(e);
  }
  unwrap() {
    return this._def.innerType;
  }
};
gn.create = (e, t) =>
  new gn({ innerType: e, typeName: R.ZodNullable, ...I(t) });
var _n = class extends L {
  _parse(e) {
    let { ctx: t } = this._processInputParams(e),
      n = t.data;
    return (
      t.parsedType === A.undefined && (n = this._def.defaultValue()),
      this._def.innerType._parse({ data: n, path: t.path, parent: t })
    );
  }
  removeDefault() {
    return this._def.innerType;
  }
};
_n.create = (e, t) =>
  new _n({
    innerType: e,
    typeName: R.ZodDefault,
    defaultValue: typeof t.default == `function` ? t.default : () => t.default,
    ...I(t),
  });
var vn = class extends L {
  _parse(e) {
    let { ctx: t } = this._processInputParams(e),
      n = { ...t, common: { ...t.common, issues: [] } },
      r = this._def.innerType._parse({
        data: n.data,
        path: n.path,
        parent: { ...n },
      });
    return lt(r)
      ? r.then((e) => ({
          status: `valid`,
          value:
            e.status === `valid`
              ? e.value
              : this._def.catchValue({
                  get error() {
                    return new Qe(n.common.issues);
                  },
                  input: n.data,
                }),
        }))
      : {
          status: `valid`,
          value:
            r.status === `valid`
              ? r.value
              : this._def.catchValue({
                  get error() {
                    return new Qe(n.common.issues);
                  },
                  input: n.data,
                }),
        };
  }
  removeCatch() {
    return this._def.innerType;
  }
};
vn.create = (e, t) =>
  new vn({
    innerType: e,
    typeName: R.ZodCatch,
    catchValue: typeof t.catch == `function` ? t.catch : () => t.catch,
    ...I(t),
  });
var yn = class extends L {
  _parse(e) {
    if (this._getType(e) !== A.nan) {
      let t = this._getOrReturnCtx(e);
      return (
        M(t, { code: j.invalid_type, expected: A.nan, received: t.parsedType }),
        N
      );
    }
    return { status: `valid`, value: e.data };
  }
};
yn.create = (e) => new yn({ typeName: R.ZodNaN, ...I(e) });
var bn = class extends L {
    _parse(e) {
      let { ctx: t } = this._processInputParams(e),
        n = t.data;
      return this._def.type._parse({ data: n, path: t.path, parent: t });
    }
    unwrap() {
      return this._def.type;
    }
  },
  xn = class e extends L {
    _parse(e) {
      let { status: t, ctx: n } = this._processInputParams(e);
      if (n.common.async)
        return (async () => {
          let e = await this._def.in._parseAsync({
            data: n.data,
            path: n.path,
            parent: n,
          });
          return e.status === `aborted`
            ? N
            : e.status === `dirty`
              ? (t.dirty(), it(e.value))
              : this._def.out._parseAsync({
                  data: e.value,
                  path: n.path,
                  parent: n,
                });
        })();
      {
        let e = this._def.in._parseSync({
          data: n.data,
          path: n.path,
          parent: n,
        });
        return e.status === `aborted`
          ? N
          : e.status === `dirty`
            ? (t.dirty(), { status: `dirty`, value: e.value })
            : this._def.out._parseSync({
                data: e.value,
                path: n.path,
                parent: n,
              });
      }
    }
    static create(t, n) {
      return new e({ in: t, out: n, typeName: R.ZodPipeline });
    }
  },
  Sn = class extends L {
    _parse(e) {
      let t = this._def.innerType._parse(e),
        n = (e) => (ct(e) && (e.value = Object.freeze(e.value)), e);
      return lt(t) ? t.then((e) => n(e)) : n(t);
    }
    unwrap() {
      return this._def.innerType;
    }
  };
((Sn.create = (e, t) =>
  new Sn({ innerType: e, typeName: R.ZodReadonly, ...I(t) })),
  Xt.lazycreate);
var R;
(function (e) {
  ((e.ZodString = `ZodString`),
    (e.ZodNumber = `ZodNumber`),
    (e.ZodNaN = `ZodNaN`),
    (e.ZodBigInt = `ZodBigInt`),
    (e.ZodBoolean = `ZodBoolean`),
    (e.ZodDate = `ZodDate`),
    (e.ZodSymbol = `ZodSymbol`),
    (e.ZodUndefined = `ZodUndefined`),
    (e.ZodNull = `ZodNull`),
    (e.ZodAny = `ZodAny`),
    (e.ZodUnknown = `ZodUnknown`),
    (e.ZodNever = `ZodNever`),
    (e.ZodVoid = `ZodVoid`),
    (e.ZodArray = `ZodArray`),
    (e.ZodObject = `ZodObject`),
    (e.ZodUnion = `ZodUnion`),
    (e.ZodDiscriminatedUnion = `ZodDiscriminatedUnion`),
    (e.ZodIntersection = `ZodIntersection`),
    (e.ZodTuple = `ZodTuple`),
    (e.ZodRecord = `ZodRecord`),
    (e.ZodMap = `ZodMap`),
    (e.ZodSet = `ZodSet`),
    (e.ZodFunction = `ZodFunction`),
    (e.ZodLazy = `ZodLazy`),
    (e.ZodLiteral = `ZodLiteral`),
    (e.ZodEnum = `ZodEnum`),
    (e.ZodEffects = `ZodEffects`),
    (e.ZodNativeEnum = `ZodNativeEnum`),
    (e.ZodOptional = `ZodOptional`),
    (e.ZodNullable = `ZodNullable`),
    (e.ZodDefault = `ZodDefault`),
    (e.ZodCatch = `ZodCatch`),
    (e.ZodPromise = `ZodPromise`),
    (e.ZodBranded = `ZodBranded`),
    (e.ZodPipeline = `ZodPipeline`),
    (e.ZodReadonly = `ZodReadonly`));
})((R ||= {}));
var Cn = Ft.create,
  wn = Lt.create;
(yn.create, Rt.create);
var Tn = zt.create;
(Bt.create,
  Vt.create,
  Ht.create,
  Ut.create,
  Wt.create,
  Gt.create,
  Kt.create,
  qt.create);
var En = Jt.create,
  Dn = Xt.create;
Xt.strictCreate;
var On = Zt.create;
($t.create, tn.create);
var kn = nn.create,
  An = rn.create;
(an.create, on.create, sn.create, cn.create);
var jn = ln.create,
  Mn = dn.create;
(fn.create,
  pn.create,
  mn.create,
  hn.create,
  gn.create,
  mn.createWithPreprocess,
  xn.create);
var Nn = `last-human-door/v1`,
  Pn = Cn().max(12e3),
  Fn = Mn(Ve),
  In = On([jn(1), jn(2), jn(3), jn(4)]),
  Ln = [`REFUGE`, `ARCHIVE`, `DEFENSE`],
  Rn = Mn(Ln),
  zn = Dn({
    title: Cn().max(100),
    rules: Mn([`dnd`, `stargate`, `custom`]),
    scale: Mn([`low`, `standard`, `high`]),
    rulesNotes: Pn,
    grid: Tn(),
    keys: Tn(),
    effects: Tn().default(!0),
  }),
  Bn = Dn({
    title: Cn().min(1).max(120),
    read: Pn,
    sections: En(Dn({ title: Cn().min(1).max(100), text: Pn })).max(12),
    hints: kn([Pn, Pn, Pn]),
    hintCheck: Dn({
      dc: wn().int().min(1).max(40),
      dnd: Cn().max(120),
      stargate: Cn().max(120),
    }),
    trap: Dn({
      name: Cn().min(1).max(100),
      warning: Pn,
      recovery: Pn,
      discharge: Pn,
    }).optional(),
    checks: En(Dn({ label: Cn().min(1).max(100), rule: Pn })).max(12),
  }),
  Vn = Dn({
    title: Cn().min(1).max(120),
    inscription: Pn,
    body: Pn,
    matrix: En(En(Cn().max(150)).length(5))
      .length(3)
      .optional(),
  }),
  Hn = Dn({ revealed: En(On([jn(1), jn(2), jn(3)])).max(3), missed: Tn() }),
  Un = Mn([`ready`, `warning`, `discharged`]),
  Wn = Mn([`clamp`, `sluice`, `correction`, `reader`, `arc`, `spillway`]),
  Gn = Mn([`free`, `held`, `braced`]),
  Kn = Dn({
    status: Mn([`idle`, `running`, `entered`, `spillway`]),
    round: wn().int().min(0).max(10),
    limit: wn().int().min(0).max(10),
    relay: Tn(),
    west: Gn,
    east: Gn,
    latched: Tn(),
    extended: Tn(),
    sentinel: Tn(),
  }),
  qn = [`inlet`, `vent`, `turbine`],
  Jn = [0, 1, 2, 3, 4],
  Yn = On([jn(0), jn(1), jn(2), jn(3), jn(4)]),
  Xn = Mn([`01`, `02`, `03`]),
  Zn = On([jn(`alert`), Yn]),
  Qn = Dn({
    size: wn().int().min(16).max(160),
    texture: Mn(["solid","soft","speckled","streaked"]).optional(),
    opacity: wn().min(.1).max(1).optional(),
    points: En(kn([wn().int().min(0).max(800), wn().int().min(0).max(500)]))
      .min(1)
      .max(500),
  }),
  $n = Dn({ enabled: Tn(), strokes: En(Qn) }),
  er = Dn({
    scene: Fn,
    alert: wn().int().min(0).max(4),
    inspection: Mn([`none`, `pending`, `resolved`]),
    permissions: An(Mn(ze), Cn().max(120)),
    complete: En(Fn).max(Ve.length),
    found: En(In).max(We.length),
    projected: In.nullable(),
    hints: An(Fn, Hn),
    traps: An(Fn, Un),
    pumpDrained: Tn().default(!1),
    valves: Dn({ inlet: Tn(), vent: Tn(), turbine: Tn() }).default({
      inlet: !0,
      vent: !1,
      turbine: !1,
    }),
    walkwayFolded: Tn().nullable().default(null),
    hatchOpen: Tn().default(!1),
    water: An(Xn, Zn).default({}),
    fog: An(Xn, $n).default({}),
    correctionTile: wn().int().min(0).max(11).default(5),
    visualEvent: Dn({
      kind: Wn,
      at: wn().int().nonnegative(),
      tile: wn().int().min(0).max(11).optional(),
    }).optional(),
    crew: Dn({
      success: wn().int().min(0).max(3),
      failure: wn().int().min(0).max(2),
    }),
    charter: Tn(),
    intake: Mn([`unpowered`, `loose`, `ready`]),
    shutter: Tn(),
    power: En(Rn)
      .max(3)
      .refine((e) => new Set(e).size === e.length),
    external: Tn(),
    isolated: Tn(),
    defenseWoken: Tn(),
    sentinelDown: Tn(),
    standDownChecks: wn().int().min(0).max(2),
    finale: Kn,
    notes: Pn,
    log: En(Dn({ at: wn().int().min(0).max(864e13), text: Cn().max(240) })).max(
      200,
    ),
  }),
  tr = Dn({
    version: jn(1),
    settings: zn,
    edits: Dn({ scenes: An(Fn, Bn), clues: An(Mn([`1`, `2`, `3`, `4`]), Vn) }),
    run: er,
  });
function nr() {
  return {
    scene: `A1`,
    alert: 0,
    inspection: `none`,
    permissions: {},
    complete: [],
    found: [],
    projected: null,
    hints: {},
    traps: {},
    pumpDrained: !1,
    valves: { inlet: !0, vent: !1, turbine: !1 },
    walkwayFolded: null,
    hatchOpen: !1,
    water: {},
    fog: {},
    correctionTile: 5,
    crew: { success: 0, failure: 0 },
    charter: !1,
    intake: `unpowered`,
    shutter: !1,
    power: [],
    external: !1,
    isolated: !1,
    defenseWoken: !1,
    sentinelDown: !1,
    standDownChecks: 0,
    finale: {
      status: `idle`,
      round: 0,
      limit: 0,
      relay: !1,
      west: `free`,
      east: `free`,
      latched: !1,
      extended: !1,
      sentinel: !1,
    },
    notes: ``,
    log: [],
  };
}
function rr() {
  return {
    version: 1,
    settings: {
      title: `Ether City Expedition`,
      rules: `dnd`,
      scale: `standard`,
      rulesNotes: ``,
      grid: !1,
      keys: !0,
      effects: !0,
    },
    edits: { scenes: {}, clues: {} },
    run: nr(),
  };
}
function ir(e) {
  try {
    let t = tr.safeParse(JSON.parse(e));
    if (!t.success) return null;
    let n = t.data;
    return (
      n.settings.title === `Orison Expedition` &&
        (n.settings.title = `Ether City Expedition`),
      n
    );
  } catch {
    return null;
  }
}
function ar(e) {
  return e.walkwayFolded ?? e.crew.failure === 2;
}
function or(e, t) {
  let n = e.water[t];
  return n === `alert`
    ? Jn[e.alert]
    : n === void 0
      ? t === `01`
        ? e.pumpDrained ||
          e.permissions.BREATH ||
          (!e.valves.inlet && e.valves.vent)
          ? 0
          : 4
        : t === `02`
          ? 0
          : e.finale.status === `spillway`
            ? 4
            : e.finale.status === `running`
              ? Jn[Math.max(0, Math.min(4, e.finale.round - 2))]
              : 0
      : n;
}
function sr(e, t) {
  return t === `low`
    ? e >= 14
      ? 12
      : 11
    : t === `high`
      ? e >= 14
        ? 16
        : 15
      : e;
}
function cr(e) {
  return ze.every((t) => !!e.permissions[t]);
}
function lr(e) {
  return e.power.includes(`DEFENSE`) && !e.isolated && !e.defenseWoken;
}
function ur(e) {
  return (
    cr(e) && e.power.includes(`REFUGE`) && e.power.includes(`ARCHIVE`) && !lr(e)
  );
}
function dr(e, t) {
  return e.alert === 4 && t !== `low` ? 6 : 8;
}
function fr(e, t) {
  return { ...e, log: [{ at: Date.now(), text: t }, ...e.log].slice(0, 200) };
}
function pr(e, t, n) {
  let r = Math.min(4, Math.max(0, e.alert + t)),
    i = r >= 2 && e.inspection === `none` ? `pending` : e.inspection;
  return fr({ ...e, alert: r, inspection: i }, `${n} · Alert ${r}`);
}
var mr = { A1: `clamp`, A2: `sluice`, B2: `correction` };
function hr(e, t, n) {
  return { ...e, visualEvent: { kind: t, at: Date.now(), tile: n } };
}
var gr = {
  dm: `DM award`,
  kiosk: `Rust Lung scan`,
  drain: `Service drain and breath sample`,
  panels: `Cradle Walk sequence`,
  override: `Registry service override`,
  human: `Living-human sponsor`,
  visitor: `Restricted guest intake`,
};
function _r(e, t, n) {
  switch (t.type) {
    case `scene`:
      return t.id === e.scene ? e : { ...e, scene: t.id, projected: null };
    case `travel`: {
      let n = t.id === `B1` ? `BREATH` : `MEMORY`;
      return e.permissions[n]
        ? fr(
            { ...e, scene: t.id, projected: null },
            `Travel to ${t.id} · 5 quiet minutes`,
          )
        : e;
    }
    case `complete`: {
      let n = e.complete.includes(t.id)
        ? e.complete.filter((e) => e !== t.id)
        : [...e.complete, t.id];
      return { ...e, complete: n };
    }
    case `alert`:
      return pr(e, t.change, `DM adjusted Alert`);
    case `inspection`:
      return e.inspection === `pending`
        ? fr({ ...e, inspection: `resolved` }, `Custodian inspection resolved`)
        : e;
    case `award`: {
      let { permission: n, source: r } = t;
      if (
        e.permissions[n] ||
        (r === `human` && e.shutter) ||
        (r === `visitor` && (!e.charter || e.intake !== `ready`))
      )
        return e;
      let i = { ...e, permissions: { ...e.permissions, [n]: gr[r] } },
        a = `${n} recorded · ${gr[r]}`;
      return r === `override` ? pr(i, 1, a) : fr(i, a);
    }
    case `revoke`: {
      if (!e.permissions[t.permission]) return e;
      let n = { ...e.permissions };
      return (
        delete n[t.permission],
        fr({ ...e, permissions: n }, `${t.permission} corrected by DM`)
      );
    }
    case `trap`: {
      let n = e.traps[t.id] ?? `ready`;
      if (t.status === n || (t.status === `discharged` && n !== `warning`))
        return e;
      let r = { ...e, traps: { ...e.traps, [t.id]: t.status } };
      if (t.status !== `discharged`) return r;
      let i = mr[t.id];
      return pr(
        i ? hr(r, i, i === `correction` ? e.correctionTile : void 0) : r,
        1,
        `${t.id} · ${t.label ?? Ue[t.id].trap?.name ?? `Trap`} discharged`,
      );
    }
    case `drain-pump`:
      return e.pumpDrained
        ? e
        : fr({ ...e, pumpDrained: !0 }, `A2 · Pump well drained`);
    case `turn-valve`:
      return { ...e, valves: { ...e.valves, [t.valve]: !e.valves[t.valve] } };
    case `walkway`:
      return { ...e, walkwayFolded: t.folded };
    case `hatch`:
      return { ...e, hatchOpen: t.open };
    case `map-water`: {
      let n = { ...e.water };
      return (
        t.mode === `story` ? delete n[t.map] : (n[t.map] = t.mode),
        { ...e, water: n }
      );
    }
    case `fog`:
    case `erase-fog`: {
      let n = e.fog[t.map] ?? { enabled: !1, strokes: [] },
        r;
      if (t.type === `erase-fog`) {
        if (!n.enabled) return e;
        r = { ...n, strokes: [...n.strokes, t.stroke] };
      } else
        r =
          t.edit === `undo`
            ? { ...n, strokes: n.strokes.slice(0, -1) }
            : t.edit === `cover`
              ? { enabled: !0, strokes: [] }
              : { ...n, enabled: t.edit === `enable` };
      return { ...e, fog: { ...e.fog, [t.map]: r } };
    }
    case `correction-tile`:
      return e.traps.B2 === `discharged` ? e : { ...e, correctionTile: t.tile };
    case `hint`:
    case `hint-miss`: {
      let n = e.hints[t.id] ?? { revealed: [], missed: !1 };
      if (t.type === `hint-miss`)
        return !n.revealed.includes(1) || n.revealed.includes(2)
          ? e
          : fr(
              { ...e, hints: { ...e.hints, [t.id]: { ...n, missed: !0 } } },
              `${t.id} · Guided check missed. Costs time only.`,
            );
      let { step: r } = t;
      return n.revealed.includes(r) ||
        (r > 1 && !n.revealed.includes(1)) ||
        (r === 3 && !(n.revealed.includes(2) || n.missed))
        ? e
        : fr(
            {
              ...e,
              hints: {
                ...e.hints,
                [t.id]: { ...n, revealed: [...n.revealed, r] },
              },
            },
            `${t.id} · Hint ${r} revealed`,
          );
    }
    case `crew`: {
      if (t.result === `clear`)
        return { ...e, walkwayFolded: null, crew: { success: 0, failure: 0 } };
      if (e.crew.success >= 3 || e.crew.failure >= 2) return e;
      let n = { ...e.crew, [t.result]: e.crew[t.result] + 1 };
      return n.success === 3
        ? fr({ ...e, crew: n }, `A1 · Crew crossed the dock`)
        : n.failure === 2
          ? fr(
              { ...e, crew: n, walkwayFolded: !0 },
              `A1 · Walkway folded. Run water rescue.`,
            )
          : { ...e, crew: n };
    }
    case `charter`:
      return e.charter
        ? e
        : fr(
            {
              ...e,
              charter: !0,
              found: e.found.includes(3) ? e.found : [...e.found, 3],
            },
            `B3 · Charter and archive supplies recovered`,
          );
    case `intake`: {
      if (
        !e.charter ||
        e.intake === `ready` ||
        (t.result === `fix` && e.intake !== `loose`)
      )
        return e;
      let n = t.result === `miss` ? `loose` : `ready`;
      return fr(
        { ...e, intake: n },
        n === `ready`
          ? `C1 · Guest intake operational`
          : `C1 · Repair missed. Loose contact found.`,
      );
    }
    case `shutter`:
      return e.shutter === t.closed
        ? e
        : t.closed
          ? pr(
              hr({ ...e, shutter: !0 }, `reader`),
              1,
              `C1 · Reader damaged. Shutter closed.`,
            )
          : fr({ ...e, shutter: !1 }, `C1 · Reader restored after 10 minutes`);
    case `circuit`:
      return !e.permissions.WITNESS || e.finale.status !== `idle`
        ? e
        : e.power.includes(t.name)
          ? { ...e, power: e.power.filter((e) => e !== t.name) }
          : e.power.length >= (e.external ? 3 : 2)
            ? e
            : { ...e, power: [...e.power, t.name] };
    case `external`:
      return e.finale.status !== `idle` || (e.external && e.power.length > 2)
        ? e
        : { ...e, external: !e.external };
    case `isolate`:
      return e.finale.status === `idle`
        ? fr({ ...e, isolated: !0 }, `C2 · DEFENSE weapons isolated`)
        : e;
    case `defense`:
      return lr(e)
        ? t.confirm
          ? pr(
              hr({ ...e, defenseWoken: !0, sentinelDown: !1 }, `arc`),
              1,
              `C2 · Weapon startup and arc. Sentinel awakened.`,
            )
          : { ...e, power: e.power.filter((e) => e !== `DEFENSE`) }
        : e;
    case `sentinel`: {
      if (
        e.sentinelDown ||
        !(e.defenseWoken || e.finale.sentinel) ||
        (t.via === `charter` && (!e.permissions.WITNESS || !e.charter))
      )
        return e;
      let n = t.via === `device` ? e.standDownChecks + 1 : e.standDownChecks,
        r = t.via !== `device` || n >= 2;
      return fr(
        { ...e, standDownChecks: n, sentinelDown: r },
        r
          ? `Gate sentinel no longer hostile`
          : `Gate sentinel · 1 of 2 stand-down checks`,
      );
    }
    case `start-finale`:
      return !ur(e) || e.finale.status !== `idle`
        ? e
        : fr(
            {
              ...e,
              scene: `C3`,
              projected: null,
              finale: {
                ...e.finale,
                status: `running`,
                round: 1,
                limit: dr(e, n),
                sentinel: e.alert === 4,
              },
            },
            `C3 · Finale started`,
          );
    case `relay`:
      return e.finale.status === `running`
        ? { ...e, finale: { ...e.finale, relay: !0 } }
        : e;
    case `brake`:
      return e.finale.status === `running` && !e.finale.latched
        ? { ...e, finale: { ...e.finale, [t.side]: t.mode } }
        : e;
    case `round`: {
      let t = e.finale;
      if (t.status !== `running`) return e;
      let n = t.latched || (t.relay && t.west !== `free` && t.east !== `free`),
        r = t.round >= t.limit ? `spillway` : `running`,
        i = {
          ...e,
          finale: {
            ...t,
            status: r,
            latched: n,
            round: Math.min(t.limit, t.round + 1),
            west: t.west === `held` ? `free` : t.west,
            east: t.east === `held` ? `free` : t.east,
          },
        };
      return r === `spillway`
        ? fr(
            hr(i, `spillway`),
            `C3 · Time elapsed. Run emergency spillway entry.`,
          )
        : n && !t.latched
          ? fr(i, `C3 · Both brakes latched. City door is open.`)
          : i;
    }
    case `extend`:
      return e.finale.status === `running` && !e.finale.extended
        ? fr(
            {
              ...e,
              finale: { ...e.finale, extended: !0, limit: e.finale.limit + 2 },
            },
            `C3 · Pressure stabilized. Two rounds gained.`,
          )
        : e;
    case `entered`:
      return e.finale.status === `running` && e.finale.latched
        ? fr(
            { ...e, finale: { ...e.finale, status: `entered` } },
            `C3 · Everyone crossed. City entry complete.`,
          )
        : e;
    case `clue`: {
      let n = e.found.includes(t.id) ? e.found : [...e.found, t.id];
      return {
        ...e,
        found: n,
        projected: t.mode === `project` ? t.id : e.projected,
      };
    }
    case `hide-clue`:
      return { ...e, projected: null };
    case `notes`:
      return { ...e, notes: t.text };
    default:
      return e;
  }
}
function vr(e, t) {
  switch (t.type) {
    case `replace`:
      return t.data;
    case `settings`:
      return { ...e, settings: { ...e.settings, ...t.settings } };
    case `scene-text`: {
      let n = { ...e.edits.scenes };
      return (
        t.text ? (n[t.id] = t.text) : delete n[t.id],
        { ...e, edits: { ...e.edits, scenes: n } }
      );
    }
    case `clue-text`: {
      let n = { ...e.edits.clues };
      return (
        t.text ? (n[t.id] = t.text) : delete n[t.id],
        { ...e, edits: { ...e.edits, clues: n } }
      );
    }
    case `reset`:
      return { ...e, run: nr() };
    default: {
      let n = _r(e.run, t, e.settings.scale);
      return n === e.run ? e : { ...e, run: n };
    }
  }
}
var yr = e((e) => {
    var t = Symbol.for(`react.transitional.element`),
      n = Symbol.for(`react.fragment`);
    function r(e, n, r) {
      var i = null;
      if (
        (r !== void 0 && (i = `` + r),
        n.key !== void 0 && (i = `` + n.key),
        `key` in n)
      )
        for (var a in ((r = {}), n)) a !== `key` && (r[a] = n[a]);
      else r = n;
      return (
        (n = r.ref),
        { $$typeof: t, type: e, key: i, ref: n === void 0 ? null : n, props: r }
      );
    }
    ((e.Fragment = n), (e.jsx = r), (e.jsxs = r));
  }),
  z = e((e, t) => {
    t.exports = yr();
  })();
function B({
  look: e = `secondary`,
  small: t,
  className: n = ``,
  type: r = `button`,
  ...i
}) {
  return (0, z.jsx)(`button`, {
    type: r,
    className: `btn btn-${e}${t ? ` btn-small` : ``} ${n}`,
    ...i,
  });
}
function V({ children: e, className: t = `` }) {
  return (0, z.jsx)(`span`, { className: `eyebrow ${t}`, children: e });
}
function br({ className: e = `` }) {
  return (0, z.jsxs)(`svg`, {
    className: e,
    width: `28`,
    height: `28`,
    viewBox: `0 0 32 32`,
    fill: `none`,
    "aria-hidden": `true`,
    children: [
      (0, z.jsx)(`circle`, {
        cx: `16`,
        cy: `16`,
        r: `12.75`,
        stroke: `currentColor`,
        strokeWidth: `1.2`,
        strokeDasharray: `11 2.4`,
      }),
      (0, z.jsx)(`path`, {
        d: `m8.8 21.5 7.2-12 7.2 12m-12.1-3.6h9.8M16 7V5m0 22v-2M5 16h2m18 0h2`,
        stroke: `currentColor`,
        strokeWidth: `1.35`,
        strokeLinecap: `round`,
        strokeLinejoin: `round`,
      }),
      (0, z.jsx)(`circle`, {
        cx: `16`,
        cy: `17.9`,
        r: `1.75`,
        fill: `currentColor`,
      }),
    ],
  });
}
function xr({ title: e, label: t, close: n, children: r, wide: i }) {
  const titleId=h.useId();
  let a = (0, h.useRef)(null);
  return (
    (0, h.useEffect)(() => {
      let e = a.current;
      return (
        e?.showModal(),
        () => {
          e?.close();
        }
      );
    }, []),
    (0, z.jsx)(`dialog`, {
      ref: a,
      className: `modal ${i ? `modal-wide` : ``}`,
      "aria-labelledby": titleId,
      onCancel: (e) => {
        (e.preventDefault(), n());
      },
      onClick: (e) => {
        e.target === e.currentTarget && n();
      },
      children: (0, z.jsxs)(`div`, {
        className: `modal-body`,
        children: [
          (0, z.jsxs)(`header`, {
            className: `modal-head`,
            children: [
              (0, z.jsxs)(`div`, {
                children: [
                  (0, z.jsx)(V, { children: t }),
                  (0, z.jsx)(`h2`, { id: titleId, children: e }),
                ],
              }),
              (0, z.jsx)(B, {
                look: `ghost`,
                className: `icon-btn`,
                "aria-label": `Close dialog`,
                onClick: n,
                autoFocus: !0,
                children: (0, z.jsx)(Fe, { size: 20 }),
              }),
            ],
          }),
          r,
        ],
      }),
    })
  );
}
var Sr = { BREATH: Pe, MEMORY: C, WITNESS: D };
function Cr({ run: e, dispatch: t, scale: n }) {
  let r = Je[e.alert];
  return (0, z.jsxs)(`section`, {
    className: `panel control-panel alert-panel`,
    "data-band": e.alert < 2 ? `quiet` : e.alert < 4 ? `amber` : `red`,
    "aria-labelledby": `alert-title`,
    children: [
      (0, z.jsxs)(`div`, {
        className: `control-title`,
        children: [
          (0, z.jsx)(b, { size: 17 }),
          (0, z.jsx)(`h2`, { id: `alert-title`, children: `Alert level` }),
          (0, z.jsx)(`span`, {
            className: `control-cap mono`,
            children: `0–4`,
          }),
        ],
      }),
      (0, z.jsxs)(`div`, {
        className: `alert-counter`,
        children: [
          (0, z.jsx)(B, {
            className: `icon-btn alert-change`,
            "aria-label": `Decrease Alert`,
            disabled: e.alert === 0,
            onClick: () => t({ type: `alert`, change: -1 }),
            children: (0, z.jsx)(ve, { size: 19 }),
          }),
          (0, z.jsxs)(`div`, {
            className: `alert-reading`,
            "aria-live": `polite`,
            children: [
              (0, z.jsx)(`strong`, { children: e.alert }),
              (0, z.jsxs)(`span`, {
                className: `mono`,
                children: [(0, z.jsx)(`i`, {}), r.name],
              }),
            ],
          }),
          (0, z.jsx)(B, {
            className: `icon-btn alert-change`,
            "aria-label": `Increase Alert`,
            disabled: e.alert === 4,
            onClick: () => t({ type: `alert`, change: 1 }),
            children: (0, z.jsx)(xe, { size: 19 }),
          }),
        ],
      }),
      (0, z.jsx)(`div`, {
        className: `alert-scale`,
        "aria-hidden": `true`,
        children: Je.map((t, n) =>
          (0, z.jsxs)(
            `div`,
            {
              className: n <= e.alert ? `filled` : ``,
              children: [
                (0, z.jsx)(`i`, {}),
                (0, z.jsx)(`span`, { children: n }),
              ],
            },
            t.name,
          ),
        ),
      }),
      (0, z.jsx)(`p`, {
        className: `control-copy`,
        children:
          e.alert >= 2 && e.alert < 4 && e.inspection === `resolved`
            ? `Amber strips glow. The inspection is complete.`
            : r.details,
      }),
      (0, z.jsxs)(`div`, {
        className: `control-foot`,
        children: [
          (0, z.jsx)(ne, { size: 14 }),
          ` Finale window `,
          (0, z.jsxs)(`strong`, {
            children: [
              e.finale.status === `idle` ? dr(e, n) : e.finale.limit,
              ` rounds`,
            ],
          }),
        ],
      }),
      e.inspection === `pending` &&
        (0, z.jsxs)(`details`, {
          className: `inline-disclosure`,
          children: [
            (0, z.jsxs)(`summary`, {
              children: [
                (0, z.jsx)(Se, { size: 15 }),
                ` Custodian inspection pending `,
                (0, z.jsx)(ee, { size: 15 }),
              ],
            }),
            (0, z.jsxs)(`p`, {
              children: [
                `At the next broad plaza, two custodians ask for BREATH clearance and a destination. Show the badge or permission and request city entry. With bypassed clearance, show the charter or use DC `,
                sr(13, n),
                ` Persuasion. They attack if attacked, forced past, or after deliberate security damage.`,
              ],
            }),
            (0, z.jsxs)(B, {
              small: !0,
              onClick: () => t({ type: `inspection` }),
              children: [
                (0, z.jsx)(w, { size: 15 }),
                ` Mark inspection resolved`,
              ],
            }),
          ],
        }),
    ],
  });
}
function wr({ run: e, dispatch: t }) {
  let n = ze.filter((t) => e.permissions[t]).length;
  return (0, z.jsxs)(`section`, {
    className: `panel control-panel permissions-panel`,
    "aria-labelledby": `permissions-title`,
    children: [
      (0, z.jsxs)(`div`, {
        className: `control-title`,
        children: [
          (0, z.jsx)(pe, { size: 17 }),
          (0, z.jsx)(`h2`, {
            id: `permissions-title`,
            children: `Permissions`,
          }),
          (0, z.jsxs)(`span`, {
            className: `control-cap mono`,
            children: [n, `/3`],
          }),
        ],
      }),
      (0, z.jsx)(`div`, {
        className: `permission-list`,
        children: ze.map((n) => {
          let r = Sr[n],
            i = e.permissions[n];
          return (0, z.jsxs)(
            `div`,
            {
              className: `permit-row ${i ? `earned` : ``}`,
              children: [
                (0, z.jsx)(`span`, {
                  className: `permit-icon`,
                  children: (0, z.jsx)(r, { size: 17 }),
                }),
                (0, z.jsxs)(`div`, {
                  children: [
                    (0, z.jsx)(`strong`, { children: n }),
                    (0, z.jsx)(`small`, { children: i ?? Be[n] }),
                  ],
                }),
                i
                  ? (0, z.jsx)(`span`, {
                      className: `permit-check`,
                      title: `Recorded`,
                      "aria-label": `${n} recorded`,
                      children: (0, z.jsx)(w, { size: 15 }),
                    })
                  : (0, z.jsx)(B, {
                      look: `ghost`,
                      small: !0,
                      className: `award-button`,
                      "aria-label": `Award ${n}`,
                      onClick: () =>
                        t({ type: `award`, permission: n, source: `dm` }),
                      children: `Award`,
                    }),
              ],
            },
            n,
          );
        }),
      }),
      (0, z.jsxs)(`p`, {
        className: `control-copy permission-caption`,
        children: [
          (0, z.jsx)(Oe, { size: 14 }),
          ` Recorded permissions persist on retreat.`,
        ],
      }),
    ],
  });
}
function Tr({ met: e, children: t }) {
  return (0, z.jsxs)(`li`, {
    className: e ? `requirement met` : `requirement`,
    children: [
      e ? (0, z.jsx)(w, { size: 15 }) : (0, z.jsx)(he, { size: 14 }),
      (0, z.jsx)(`span`, { children: t }),
      (0, z.jsx)(`small`, { children: e ? `Ready` : `Needed` }),
    ],
  });
}
function Er({ run: e, map: t, dispatch: n, onScene: r }) {
  let i = t === `01`,
    a = t === `03`,
    o = i ? `BREATH` : `MEMORY`,
    s = i ? `B1` : `C1`,
    c = a ? ur(e) : !!e.permissions[o],
    l = e.finale.status === `entered` || e.finale.status === `spillway`;
  return (0, z.jsxs)(`section`, {
    className: `panel control-panel access-panel`,
    "aria-labelledby": `access-title`,
    children: [
      (0, z.jsxs)(`div`, {
        className: `control-title`,
        children: [
          (0, z.jsx)(ae, { size: 17 }),
          (0, z.jsx)(`h2`, { id: `access-title`, children: `Access resolver` }),
          (0, z.jsx)(`span`, {
            className: `control-cap mono ${c ? `text-green` : ``}`,
            children: a && l ? `Entered` : c ? `Ready` : `Gated`,
          }),
        ],
      }),
      (0, z.jsxs)(`div`, {
        className: `access-inner`,
        children: [
          (0, z.jsx)(`strong`, {
            children: a
              ? `Ether City outer gate`
              : i
                ? `North blast door`
                : `Gallery north exit`,
          }),
          (0, z.jsx)(`p`, {
            children: a
              ? `Authenticate the team, route civic power, then run the release.`
              : i
                ? `A2 north door → B1 southwest entry`
                : `B2 north exit → C1 south corridor`,
          }),
        ],
      }),
      (0, z.jsx)(`ul`, {
        className: `requirements`,
        children: a
          ? (0, z.jsxs)(z.Fragment, {
              children: [
                (0, z.jsx)(Tr, {
                  met: ze.every((t) => !!e.permissions[t]),
                  children: `All three permissions`,
                }),
                (0, z.jsx)(Tr, {
                  met:
                    e.power.includes(`REFUGE`) && e.power.includes(`ARCHIVE`),
                  children: `REFUGE + ARCHIVE`,
                }),
                lr(e) &&
                  (0, z.jsx)(Tr, {
                    met: !1,
                    children: `Resolve DEFENSE warning`,
                  }),
              ],
            })
          : (0, z.jsxs)(Tr, { met: c, children: [o, ` clearance`] }),
      }),
      a
        ? (0, z.jsxs)(B, {
            className: `stretch`,
            disabled: e.scene === `C3`,
            onClick: () => r(`C3`),
            children: [`Go to finale `, (0, z.jsx)(S, { size: 16 })],
          })
        : (0, z.jsxs)(B, {
            className: `stretch`,
            look: c ? `primary` : `secondary`,
            disabled: !c,
            onClick: () => {
              (n({ type: `travel`, id: s }), r(s));
            },
            children: [
              i ? `Travel to Map 02` : `Travel to Map 03`,
              ` `,
              (0, z.jsx)(S, { size: 16 }),
            ],
          }),
      !a &&
        (0, z.jsx)(`p`, {
          className: `travel-note`,
          children: `5 quiet minutes through the tunnel`,
        }),
    ],
  });
}
function Dr({ scene: e, run: t, settings: n, dispatch: r }) {
  let i = t.hints[e.id] ?? { revealed: [], missed: !1 },
    a = n.rules === `stargate` ? e.hintCheck.stargate : e.hintCheck.dnd,
    o = [
      {
        id: 1,
        title: `Point out a detail`,
        note: `Offer this after a few minutes of uncertainty.`,
      },
      {
        id: 2,
        title: `Guide a check`,
        note: `DC ${sr(e.hintCheck.dc, n.scale)} · ${a}. A miss costs time only.`,
      },
      {
        id: 3,
        title: `Give a direct instruction`,
        note: `Use this if play stalls. A failed check can still lead here.`,
      },
    ];
  return (0, z.jsxs)(`div`, {
    className: `scene-body ladder`,
    children: [
      (0, z.jsxs)(`div`, {
        className: `section-intro`,
        children: [
          (0, z.jsx)(O, { size: 20 }),
          (0, z.jsxs)(`div`, {
            children: [
              (0, z.jsx)(`h3`, { children: `Three-step hint ladder` }),
              (0, z.jsx)(`p`, {
                children: `Start with what the team can observe. Reveal only what they need.`,
              }),
            ],
          }),
        ],
      }),
      o.map(({ id: t, title: n, note: a }) => {
        let o = i.revealed.includes(t),
          s =
            t === 1 ||
            (i.revealed.includes(1) &&
              (t === 2 || i.revealed.includes(2) || i.missed));
        return (0, z.jsxs)(
          `article`,
          {
            className: `hint-step ${o ? `revealed` : ``}`,
            children: [
              (0, z.jsx)(`span`, {
                className: `hint-index mono`,
                children: o ? (0, z.jsx)(w, { size: 16 }) : `0${t}`,
              }),
              (0, z.jsxs)(`div`, {
                className: `hint-content`,
                children: [
                  (0, z.jsx)(`h4`, { children: n }),
                  !o && (0, z.jsx)(`p`, { children: a }),
                  o
                    ? (0, z.jsx)(`p`, {
                        className: `hint-text`,
                        children: e.hints[t - 1],
                      })
                    : s &&
                      (0, z.jsx)(`div`, {
                        className: `button-row`,
                        children:
                          t === 2
                            ? (0, z.jsxs)(z.Fragment, {
                                children: [
                                  (0, z.jsxs)(B, {
                                    small: !0,
                                    look: `primary`,
                                    onClick: () =>
                                      r({ type: `hint`, id: e.id, step: t }),
                                    children: [
                                      (0, z.jsx)(w, { size: 15 }),
                                      ` Check succeeded`,
                                    ],
                                  }),
                                  (0, z.jsx)(B, {
                                    small: !0,
                                    onClick: () =>
                                      r({ type: `hint-miss`, id: e.id }),
                                    children: i.missed
                                      ? `Record another miss`
                                      : `Check missed`,
                                  }),
                                ],
                              })
                            : (0, z.jsxs)(B, {
                                small: !0,
                                look: t === 1 ? `primary` : `secondary`,
                                onClick: () =>
                                  r({ type: `hint`, id: e.id, step: t }),
                                children: [
                                  `Reveal hint `,
                                  t,
                                  ` `,
                                  (0, z.jsx)(S, { size: 14 }),
                                ],
                              }),
                      }),
                  t === 2 &&
                    i.missed &&
                    !o &&
                    (0, z.jsx)(`p`, {
                      className: `miss-note`,
                      role: `status`,
                      children: `Miss recorded. Retry or proceed to the direct instruction.`,
                    }),
                ],
              }),
              !s && (0, z.jsx)(he, { size: 16, className: `muted` }),
            ],
          },
          t,
        );
      }),
    ],
  });
}
function Or({ scene: e, run: t, dispatch: n }) {
  let r = e.trap;
  if (!r) return null;
  let i = t.traps[e.id] ?? `ready`;
  return (0, z.jsxs)(`section`, {
    className: `scene-action trap-block ${i === `ready` ? `` : `trap-active`}`,
    children: [
      (0, z.jsxs)(`div`, {
        className: `action-heading`,
        children: [
          (0, z.jsx)(Me, { size: 17 }),
          (0, z.jsx)(`h3`, { children: r.name }),
          (0, z.jsx)(V, {
            className: `push`,
            children: i === `ready` ? `Booby trap` : i,
          }),
        ],
      }),
      (0, z.jsx)(`p`, { children: r.warning }),
      e.id === `B2` &&
        i !== `discharged` &&
        (0, z.jsxs)(`label`, {
          className: `trap-tile`,
          children: [
            `Affected floor panel`,
            (0, z.jsx)(`select`, {
              value: t.correctionTile,
              onChange: (e) =>
                n({ type: `correction-tile`, tile: Number(e.target.value) }),
              children: [`North`, `Middle`, `South`].flatMap((e, t) =>
                [1, 2, 3, 4].map((n, r) =>
                  (0, z.jsxs)(
                    `option`,
                    { value: t * 4 + r, children: [e, ` · Column `, n] },
                    t * 4 + r,
                  ),
                ),
              ),
            }),
          ],
        }),
      i === `ready` &&
        (0, z.jsx)(B, {
          small: !0,
          onClick: () => n({ type: `trap`, id: e.id, status: `warning` }),
          children: `Start warning`,
        }),
      i === `warning` &&
        (0, z.jsxs)(z.Fragment, {
          children: [
            (0, z.jsx)(`p`, { className: `emphasis`, children: r.recovery }),
            (0, z.jsxs)(`div`, {
              className: `button-row`,
              children: [
                (0, z.jsx)(B, {
                  small: !0,
                  onClick: () => n({ type: `trap`, id: e.id, status: `ready` }),
                  children: `Clear safely`,
                }),
                (0, z.jsx)(B, {
                  small: !0,
                  look: `danger`,
                  onClick: () =>
                    n({
                      type: `trap`,
                      id: e.id,
                      status: `discharged`,
                      label: r.name,
                    }),
                  children: `Discharge · +1 Alert`,
                }),
              ],
            }),
          ],
        }),
      i !== `discharged` &&
        (0, z.jsxs)(`details`, {
          className: `inline-disclosure`,
          children: [
            (0, z.jsxs)(`summary`, {
              children: [
                (0, z.jsx)(Me, { size: 15 }),
                ` Discharge consequence `,
                (0, z.jsx)(ee, { size: 15 }),
              ],
            }),
            (0, z.jsx)(`p`, { children: r.discharge }),
          ],
        }),
      i === `discharged` &&
        (0, z.jsxs)(z.Fragment, {
          children: [
            (0, z.jsx)(`p`, {
              className: `emphasis`,
              role: `status`,
              children: r.discharge,
            }),
            (0, z.jsx)(B, {
              small: !0,
              onClick: () => n({ type: `trap`, id: e.id, status: `ready` }),
              children: `Reset for a new incident`,
            }),
          ],
        }),
    ],
  });
}
function kr({ run: e, dispatch: t, settings: n }) {
  let r = e.crew.success === 3 || e.crew.failure === 2;
  return (0, z.jsxs)(`section`, {
    className: `scene-action`,
    children: [
      (0, z.jsxs)(`div`, {
        className: `action-heading`,
        children: [
          (0, z.jsx)(ue, { size: 17 }),
          (0, z.jsx)(`h3`, { children: `Crew challenge` }),
          (0, z.jsxs)(V, {
            className: `push`,
            children: [`DC `, sr(13, n.scale)],
          }),
        ],
      }),
      (0, z.jsx)(`p`, {
        children: `Use the tally if the crossing is uncertain. A sound plan crosses automatically.`,
      }),
      (0, z.jsxs)(`div`, {
        className: `button-row`,
        children: [
          (0, z.jsxs)(B, {
            small: !0,
            disabled: r,
            onClick: () => t({ type: `crew`, result: `success` }),
            children: [
              (0, z.jsx)(xe, { size: 15 }),
              ` Success `,
              (0, z.jsxs)(`strong`, { children: [e.crew.success, `/3`] }),
            ],
          }),
          (0, z.jsxs)(B, {
            small: !0,
            disabled: r,
            onClick: () => t({ type: `crew`, result: `failure` }),
            children: [
              (0, z.jsx)(xe, { size: 15 }),
              ` Failure `,
              (0, z.jsxs)(`strong`, { children: [e.crew.failure, `/2`] }),
            ],
          }),
          (0, z.jsx)(B, {
            small: !0,
            look: `ghost`,
            disabled: !e.crew.success && !e.crew.failure,
            onClick: () => t({ type: `crew`, result: `clear` }),
            children: `Clear tally`,
          }),
        ],
      }),
      r &&
        (0, z.jsx)(`p`, {
          className: `emphasis`,
          role: `status`,
          children:
            e.crew.success === 3
              ? `The crew crosses.`
              : `The walkway folds. Run water recovery. Alert stays where it is.`,
        }),
    ],
  });
}
function Ar({ run: e, settings: t, dispatch: n, onScene: r }) {
  let [i, a] = (0, h.useState)(
      e.permissions.WITNESS === `Restricted guest intake` ? `visitor` : `human`,
    ),
    o = sr(14, t.scale);
  return (0, z.jsxs)(`section`, {
    className: `scene-action`,
    children: [
      (0, z.jsxs)(`div`, {
        className: `action-heading`,
        children: [
          (0, z.jsx)(D, { size: 18 }),
          (0, z.jsx)(`h3`, { children: `Record WITNESS` }),
        ],
      }),
      e.permissions.WITNESS
        ? (0, z.jsxs)(`p`, {
            className: `text-green`,
            children: [
              (0, z.jsx)(w, { size: 15 }),
              ` Recorded · `,
              e.permissions.WITNESS,
            ],
          })
        : (0, z.jsxs)(z.Fragment, {
            children: [
              (0, z.jsxs)(`div`, {
                className: `segmented`,
                "aria-label": `Authentication pathway`,
                children: [
                  (0, z.jsx)(B, {
                    small: !0,
                    "aria-pressed": i === `human`,
                    onClick: () => a(`human`),
                    children: `Human sponsor`,
                  }),
                  (0, z.jsx)(B, {
                    small: !0,
                    "aria-pressed": i === `visitor`,
                    onClick: () => a(`visitor`),
                    children: `Restricted visitors`,
                  }),
                ],
              }),
              i === `human`
                ? (0, z.jsxs)(z.Fragment, {
                    children: [
                      (0, z.jsx)(`p`, {
                        children: `Confirm consenting living human contact and any accompanying guests. No check.`,
                      }),
                      (0, z.jsx)(B, {
                        look: `primary`,
                        small: !0,
                        disabled: e.shutter,
                        onClick: () =>
                          n({
                            type: `award`,
                            permission: `WITNESS`,
                            source: `human`,
                          }),
                        children: `Record human WITNESS`,
                      }),
                    ],
                  })
                : (0, z.jsxs)(z.Fragment, {
                    children: [
                      (0, z.jsx)(`p`, {
                        children: `Boot GUEST INTAKE with the spare cell or a cable from C2 before installing its cells. State a peaceful purpose and accept the guest record after setup.`,
                      }),
                      (0, z.jsxs)(`ul`, {
                        className: `requirements`,
                        children: [
                          (0, z.jsx)(Tr, {
                            met: e.charter,
                            children: `B3 charter recovered`,
                          }),
                          (0, z.jsx)(Tr, {
                            met: e.intake === `ready`,
                            children: `Guest intake operational`,
                          }),
                        ],
                      }),
                      !e.charter &&
                        (0, z.jsxs)(B, {
                          small: !0,
                          onClick: () => r(`B3`),
                          children: [
                            `Go to archive shelter `,
                            (0, z.jsx)(S, { size: 15 }),
                          ],
                        }),
                      e.charter &&
                        e.intake === `unpowered` &&
                        (0, z.jsxs)(`div`, {
                          className: `button-row`,
                          children: [
                            (0, z.jsxs)(B, {
                              small: !0,
                              onClick: () =>
                                n({ type: `intake`, result: `pass` }),
                              children: [`DC `, o, ` repair succeeded`],
                            }),
                            (0, z.jsx)(B, {
                              small: !0,
                              onClick: () =>
                                n({ type: `intake`, result: `miss` }),
                              children: `Repair missed`,
                            }),
                          ],
                        }),
                      e.intake === `loose` &&
                        (0, z.jsx)(B, {
                          small: !0,
                          onClick: () => n({ type: `intake`, result: `fix` }),
                          children: `Fix loose contact · 10 min`,
                        }),
                      e.intake === `ready` &&
                        (0, z.jsx)(B, {
                          look: `primary`,
                          small: !0,
                          onClick: () =>
                            n({
                              type: `award`,
                              permission: `WITNESS`,
                              source: `visitor`,
                            }),
                          children: `Record restricted WITNESS`,
                        }),
                    ],
                  }),
            ],
          }),
      (0, z.jsxs)(`details`, {
        className: `inline-disclosure`,
        children: [
          (0, z.jsxs)(`summary`, {
            children: [
              (0, z.jsx)(Me, { size: 15 }),
              ` Reader damage and recovery `,
              (0, z.jsx)(ee, { size: 15 }),
            ],
          }),
          e.shutter
            ? (0, z.jsxs)(z.Fragment, {
                children: [
                  (0, z.jsx)(`p`, {
                    children: `The shutter is closed. Use the spare cell on the accessible service port and spend 10 minutes restoring the reader.`,
                  }),
                  (0, z.jsx)(B, {
                    small: !0,
                    onClick: () => n({ type: `shutter`, closed: !1 }),
                    children: `Record reader restored`,
                  }),
                ],
              })
            : (0, z.jsxs)(z.Fragment, {
                children: [
                  (0, z.jsx)(`p`, {
                    children: `Actual damage to the reader closes its shutter. A rejected sample raises no Alert.`,
                  }),
                  (0, z.jsx)(B, {
                    look: `danger`,
                    small: !0,
                    onClick: () => n({ type: `shutter`, closed: !0 }),
                    children: `Record damaged reader · +1 Alert`,
                  }),
                ],
              }),
        ],
      }),
    ],
  });
}
function jr({ run: e, settings: t, dispatch: n }) {
  if (!(e.defenseWoken || e.finale.sentinel)) return null;
  let r = sr(13, t.scale);
  return (0, z.jsxs)(`section`, {
    className: `scene-action sentinel-box`,
    children: [
      (0, z.jsxs)(`div`, {
        className: `action-heading`,
        children: [
          (0, z.jsx)(Oe, { size: 17 }),
          (0, z.jsx)(`h3`, { children: `Gate sentinel` }),
          (0, z.jsx)(V, {
            className: `push ${e.sentinelDown ? `text-green` : `text-amber`}`,
            children: e.sentinelDown ? `Neutralized` : `Hostile`,
          }),
        ],
      }),
      e.sentinelDown
        ? (0, z.jsx)(`p`, {
            children: `The sentinel no longer opposes the team.`,
          })
        : (0, z.jsxs)(z.Fragment, {
            children: [
              (0, z.jsxs)(`p`, {
                children: [
                  `Initiative 10. Present the charter after WITNESS and invoke “Refuge before walls,” or complete two DC `,
                  r,
                  ` device actions at either gate console. A miss keeps progress.`,
                ],
              }),
              (0, z.jsxs)(`div`, {
                className: `button-row`,
                children: [
                  (0, z.jsx)(B, {
                    small: !0,
                    disabled: !e.permissions.WITNESS || !e.charter,
                    onClick: () => n({ type: `sentinel`, via: `charter` }),
                    children: `Present charter`,
                  }),
                  (0, z.jsxs)(B, {
                    small: !0,
                    onClick: () => n({ type: `sentinel`, via: `device` }),
                    children: [
                      `Record check `,
                      (0, z.jsxs)(`strong`, {
                        children: [e.standDownChecks, `/2`],
                      }),
                    ],
                  }),
                  (0, z.jsx)(B, {
                    small: !0,
                    onClick: () => n({ type: `sentinel`, via: `defeated` }),
                    children: `Mark defeated`,
                  }),
                ],
              }),
            ],
          }),
    ],
  });
}
var Mr = {
  REFUGE: `Hydraulics and shelter`,
  ARCHIVE: `Safe opening program`,
  DEFENSE: `Weapons and containment`,
};
function Nr({ run: e, settings: t, dispatch: n, onScene: r }) {
  let i = e.external ? 3 : 2,
    a = !e.permissions.WITNESS || e.finale.status !== `idle`;
  return (0, z.jsxs)(z.Fragment, {
    children: [
      (0, z.jsxs)(`section`, {
        className: `scene-action`,
        children: [
          (0, z.jsxs)(`div`, {
            className: `action-heading`,
            children: [
              (0, z.jsx)(Ie, { size: 17 }),
              (0, z.jsx)(`h3`, { children: `Route the cells` }),
              (0, z.jsxs)(V, {
                className: `push`,
                children: [e.power.length, `/`, i, ` powered`],
              }),
            ],
          }),
          (0, z.jsx)(`p`, {
            children: e.permissions.WITNESS
              ? e.finale.status === `idle`
                ? `Each insert or removal takes one action. Remove a cell before switching a full circuit.`
                : `The opening sequence is underway or resolved.`
              : `Record WITNESS to unlock the cells.`,
          }),
          (0, z.jsx)(`div`, {
            className: `circuit-grid`,
            children: Ln.map((t) => {
              let r = e.power.includes(t);
              return (0, z.jsxs)(
                `button`,
                {
                  type: `button`,
                  className: `circuit`,
                  "aria-pressed": r,
                  disabled: a || (!r && e.power.length >= i),
                  onClick: () => n({ type: `circuit`, name: t }),
                  children: [
                    r
                      ? (0, z.jsx)(w, { size: 18 })
                      : (0, z.jsx)(Ie, { size: 18 }),
                    (0, z.jsx)(`strong`, { children: t }),
                    (0, z.jsx)(`small`, { children: Mr[t] }),
                  ],
                },
                t,
              );
            }),
          }),
          lr(e) &&
            (0, z.jsxs)(`div`, {
              className: `warning-callout`,
              role: `status`,
              children: [
                (0, z.jsx)(`strong`, {
                  children: `“Weapons waking. Civilian route unpowered. Confirm?”`,
                }),
                (0, z.jsxs)(`p`, {
                  children: [
                    `Removing the cell is safe. Confirming or waiting until the next turn wakes the sentinel and arcs through a 10 ft patch. DC `,
                    sr(14, t.scale),
                    ` Dexterity for 3d6 lightning, half on success.`,
                  ],
                }),
                (0, z.jsxs)(`div`, {
                  className: `button-row`,
                  children: [
                    (0, z.jsx)(B, {
                      small: !0,
                      onClick: () => n({ type: `defense`, confirm: !1 }),
                      children: `Decline and remove cell`,
                    }),
                    (0, z.jsx)(B, {
                      look: `danger`,
                      small: !0,
                      onClick: () => n({ type: `defense`, confirm: !0 }),
                      children: `Confirm or expire · +1 Alert`,
                    }),
                  ],
                }),
              ],
            }),
          (0, z.jsxs)(`div`, {
            className: `button-row`,
            children: [
              (0, z.jsx)(B, {
                small: !0,
                disabled: a || e.isolated,
                onClick: () => n({ type: `isolate` }),
                children: e.isolated
                  ? `DEFENSE isolated`
                  : `Record DEFENSE isolated`,
              }),
              (0, z.jsx)(B, {
                small: !0,
                "aria-pressed": e.external,
                disabled: a || (e.external && e.power.length > 2),
                onClick: () => n({ type: `external` }),
                children: e.external
                  ? `Remove external power`
                  : `Attach external power`,
              }),
              ur(e) &&
                (0, z.jsxs)(B, {
                  look: `primary`,
                  small: !0,
                  onClick: () => r(`C3`),
                  children: [`Go to C3 `, (0, z.jsx)(S, { size: 15 })],
                }),
            ],
          }),
        ],
      }),
      (0, z.jsx)(jr, { run: e, settings: t, dispatch: n }),
    ],
  });
}
function Pr({ run: e, settings: t, dispatch: n }) {
  let r = e.finale,
    i = r.limit - r.round + 1;
  return r.status === `idle`
    ? (0, z.jsxs)(`section`, {
        className: `scene-action`,
        children: [
          (0, z.jsxs)(`div`, {
            className: `action-heading`,
            children: [
              (0, z.jsx)(ne, { size: 17 }),
              (0, z.jsx)(`h3`, { children: `Opening sequence` }),
              (0, z.jsxs)(V, {
                className: `push`,
                children: [dr(e, t.scale), ` rounds`],
              }),
            ],
          }),
          (0, z.jsx)(`p`, {
            children: ur(e)
              ? `Ask for starting positions and roll initiative. Start when the team is set.`
              : `Record all three permissions and power REFUGE + ARCHIVE. Resolve any DEFENSE warning before starting.`,
          }),
          (0, z.jsxs)(B, {
            look: `primary`,
            small: !0,
            disabled: !ur(e),
            onClick: () => n({ type: `start-finale` }),
            children: [`Start finale `, (0, z.jsx)(S, { size: 15 })],
          }),
        ],
      })
    : r.status === `entered` || r.status === `spillway`
      ? (0, z.jsxs)(`section`, {
          className: `scene-action ${r.status === `spillway` ? `trap-active` : `success-box`}`,
          children: [
            (0, z.jsxs)(`div`, {
              className: `action-heading`,
              children: [
                r.status === `entered`
                  ? (0, z.jsx)(w, { size: 18 })
                  : (0, z.jsx)(Me, { size: 18 }),
                (0, z.jsx)(`h3`, {
                  children:
                    r.status === `entered`
                      ? `The team entered together`
                      : `Entry via emergency spillway`,
                }),
              ],
            }),
            (0, z.jsx)(`p`, {
              children:
                r.status === `entered`
                  ? `The city door remains open. Award the milestone and any navigation shard they recovered.`
                  : `Those outside take DC ${sr(14, t.scale)} Dexterity against 4d6 bludgeoning, half on success. They reach the city cistern. Inside allies can reach them by ladder. Any uncollected archive reward is lost.`,
            }),
          ],
        })
      : (0, z.jsxs)(z.Fragment, {
          children: [
            (0, z.jsxs)(`section`, {
              className: `scene-action finale-box`,
              children: [
                (0, z.jsxs)(`div`, {
                  className: `action-heading`,
                  children: [
                    (0, z.jsx)(ne, { size: 17 }),
                    (0, z.jsx)(`h3`, { children: `Opening sequence` }),
                    (0, z.jsxs)(V, {
                      className: `push`,
                      children: [`Round `, r.round, ` of `, r.limit],
                    }),
                  ],
                }),
                (0, z.jsxs)(`div`, {
                  className: `round-reading`,
                  "aria-live": `polite`,
                  children: [
                    (0, z.jsx)(`strong`, { children: i }),
                    (0, z.jsxs)(`div`, {
                      children: [
                        (0, z.jsx)(V, { children: `Rounds remaining` }),
                        (0, z.jsx)(`span`, {
                          children: r.latched
                            ? `Door open · get everyone across`
                            : r.round < 3
                              ? `Spray and flickering lights`
                              : `Outer floor flooding`,
                        }),
                      ],
                    }),
                  ],
                }),
                (0, z.jsx)(`div`, {
                  className: `round-meter`,
                  "aria-hidden": `true`,
                  children: Array.from({ length: r.limit }, (e, t) =>
                    (0, z.jsx)(`i`, { className: t < i ? `on` : `` }, t),
                  ),
                }),
                r.round >= 3 &&
                  (0, z.jsxs)(`p`, {
                    children: [
                      `Initiative 20 · Unbraced creatures on flooded ground make a DC `,
                      sr(13, t.scale),
                      ` Strength save or slide 5 ft. No ledge push.`,
                    ],
                  }),
                i <= 2 &&
                  (0, z.jsx)(`p`, {
                    className: `text-amber`,
                    children: `WARDEN-9 calls the remaining time. A hostile sentinel targets visible gear.`,
                  }),
                (0, z.jsxs)(`div`, {
                  className: `brake-grid`,
                  children: [
                    (0, z.jsxs)(B, {
                      small: !0,
                      disabled: r.relay,
                      onClick: () => n({ type: `relay` }),
                      children: [
                        r.relay
                          ? (0, z.jsx)(w, { size: 16 })
                          : (0, z.jsx)(Ie, { size: 16 }),
                        ` `,
                        r.relay ? `Relay seated` : `Seat relay`,
                      ],
                    }),
                    [`west`, `east`].map((e) =>
                      (0, z.jsxs)(
                        `div`,
                        {
                          className: `brake`,
                          children: [
                            (0, z.jsxs)(`strong`, { children: [e, ` brake`] }),
                            (0, z.jsx)(`small`, {
                              children: r.latched
                                ? `Latched`
                                : r[e] === `held`
                                  ? `Held this round`
                                  : r[e] === `braced`
                                    ? `Braced`
                                    : `Free`,
                            }),
                            (0, z.jsxs)(`div`, {
                              className: `button-row`,
                              children: [
                                (0, z.jsx)(B, {
                                  small: !0,
                                  disabled: r.latched,
                                  "aria-pressed": r[e] === `held`,
                                  onClick: () =>
                                    n({
                                      type: `brake`,
                                      side: e,
                                      mode: r[e] === `held` ? `free` : `held`,
                                    }),
                                  children: `Hold`,
                                }),
                                (0, z.jsx)(B, {
                                  small: !0,
                                  disabled: r.latched,
                                  "aria-pressed": r[e] === `braced`,
                                  onClick: () =>
                                    n({
                                      type: `brake`,
                                      side: e,
                                      mode:
                                        r[e] === `braced` ? `free` : `braced`,
                                    }),
                                  children: `Brace`,
                                }),
                              ],
                            }),
                          ],
                        },
                        e,
                      ),
                    ),
                  ],
                }),
                (0, z.jsx)(`p`, {
                  className: `muted`,
                  children: `End the round to latch both held brakes once the relay is seated. Temporary holds clear between rounds.`,
                }),
                (0, z.jsxs)(`div`, {
                  className: `button-row`,
                  children: [
                    (0, z.jsxs)(B, {
                      look: r.latched ? `secondary` : `primary`,
                      small: !0,
                      onClick: () => n({ type: `round` }),
                      children: [`End round `, (0, z.jsx)(S, { size: 15 })],
                    }),
                    (0, z.jsxs)(B, {
                      look: r.latched ? `primary` : `secondary`,
                      small: !0,
                      disabled: !r.latched,
                      onClick: () => n({ type: `entered` }),
                      children: [
                        `Everyone crossed `,
                        (0, z.jsx)(w, { size: 15 }),
                      ],
                    }),
                    (0, z.jsx)(B, {
                      small: !0,
                      disabled: r.extended,
                      onClick: () => n({ type: `extend` }),
                      children: r.extended
                        ? `Repair time used`
                        : `Repair buys +2 rounds`,
                    }),
                  ],
                }),
              ],
            }),
            (0, z.jsx)(jr, { run: e, settings: t, dispatch: n }),
          ],
        });
}
function Fr({ scene: e, run: t, settings: n, dispatch: r, onScene: i }) {
  switch (e.id) {
    case `A1`:
      return (0, z.jsx)(kr, { run: t, settings: n, dispatch: r });
    case `A2`:
    case `B2`: {
      let n = e.id === `A2`,
        i = n ? `BREATH` : `MEMORY`;
      return (0, z.jsxs)(`section`, {
        className: `scene-action`,
        children: [
          (0, z.jsxs)(`div`, {
            className: `action-heading`,
            children: [
              (0, z.jsx)(pe, { size: 17 }),
              (0, z.jsxs)(`h3`, { children: [`Record `, i] }),
            ],
          }),
          t.permissions[i]
            ? (0, z.jsxs)(`p`, {
                className: `text-green`,
                children: [
                  (0, z.jsx)(w, { size: 15 }),
                  ` Recorded · `,
                  t.permissions[i],
                ],
              })
            : (0, z.jsxs)(z.Fragment, {
                children: [
                  (0, z.jsx)(`p`, {
                    children: n
                      ? `Confirm the warm breath sample after the valves or service drain clear the reader.`
                      : `Choose how the team opens the gallery’s north exit.`,
                  }),
                  (0, z.jsxs)(`div`, {
                    className: `button-row`,
                    children: [
                      n &&
                        (0, z.jsx)(B, {
                          small: !0,
                          disabled: t.pumpDrained,
                          onClick: () => r({ type: `drain-pump` }),
                          children: t.pumpDrained
                            ? `Pump well drained`
                            : `Drain pump well`,
                        }),
                      (0, z.jsx)(B, {
                        look: `primary`,
                        small: !0,
                        onClick: () =>
                          r({
                            type: `award`,
                            permission: i,
                            source: n ? `kiosk` : `panels`,
                          }),
                        children: n
                          ? `Record working kiosk`
                          : `Record correct sequence`,
                      }),
                      (0, z.jsx)(B, {
                        look: n ? `secondary` : `danger`,
                        small: !0,
                        onClick: () =>
                          r({
                            type: `award`,
                            permission: i,
                            source: n ? `drain` : `override`,
                          }),
                        children: n
                          ? `Record service drain + breath`
                          : `Record forced override · +1 Alert`,
                      }),
                    ],
                  }),
                ],
              }),
        ],
      });
    }
    case `B3`:
      return (0, z.jsxs)(`section`, {
        className: `scene-action`,
        children: [
          (0, z.jsxs)(`div`, {
            className: `action-heading`,
            children: [
              (0, z.jsx)(C, { size: 17 }),
              (0, z.jsx)(`h3`, { children: `Archive recovery` }),
            ],
          }),
          (0, z.jsx)(`p`, {
            children: `Recover the charter and spare cell freely. The charter supports guest intake and the sentinel stand-down.`,
          }),
          (0, z.jsxs)(B, {
            look: t.charter ? `secondary` : `primary`,
            small: !0,
            disabled: t.charter,
            onClick: () => r({ type: `charter` }),
            children: [
              t.charter
                ? (0, z.jsx)(w, { size: 15 })
                : (0, z.jsx)(xe, { size: 15 }),
              ` `,
              t.charter ? `Charter recovered` : `Record charter and supplies`,
            ],
          }),
        ],
      });
    case `C1`:
      return (0, z.jsx)(Ar, { run: t, settings: n, dispatch: r, onScene: i });
    case `C2`:
      return (0, z.jsx)(Nr, { run: t, settings: n, dispatch: r, onScene: i });
    case `C3`:
      return (0, z.jsx)(Pr, { run: t, settings: n, dispatch: r });
    default:
      return null;
  }
}
function Ir({ children: e }) {
  return (0, z.jsxs)(`div`, {
    className: `read-aloud`,
    children: [
      (0, z.jsxs)(V, {
        children: [(0, z.jsx)(Se, { size: 14 }), ` Read aloud`],
      }),
      (0, z.jsx)(`blockquote`, { children: e }),
    ],
  });
}
function Lr({ clue: e }) {
  return (0, z.jsxs)(`article`, {
    className: `clue-sheet`,
    children: [
      (0, z.jsxs)(V, {
        children: [
          (0, z.jsx)(Ee, { size: 15 }),
          ` Recovered inscription · `,
          String(e.id).padStart(2, `0`),
        ],
      }),
      (0, z.jsx)(`h2`, { children: e.title }),
      (0, z.jsx)(`blockquote`, { children: e.inscription }),
      (0, z.jsx)(`p`, { children: e.body }),
      e.matrix &&
        (0, z.jsx)(`div`, {
          className: `table-scroll`,
          children: (0, z.jsxs)(`table`, {
            className: `clue-table`,
            children: [
              (0, z.jsx)(`thead`, {
                children: (0, z.jsxs)(`tr`, {
                  children: [
                    (0, z.jsx)(`th`, { scope: `col`, children: `Row` }),
                    [1, 2, 3, 4].map((e) =>
                      (0, z.jsxs)(
                        `th`,
                        { scope: `col`, children: [`Column `, e] },
                        e,
                      ),
                    ),
                  ],
                }),
              }),
              (0, z.jsx)(`tbody`, {
                children: e.matrix.map((e, t) =>
                  (0, z.jsxs)(
                    `tr`,
                    {
                      children: [
                        (0, z.jsx)(`th`, { scope: `row`, children: e[0] }),
                        e
                          .slice(1)
                          .map((e, t) => (0, z.jsx)(`td`, { children: e }, t)),
                      ],
                    },
                    t,
                  ),
                ),
              }),
            ],
          }),
        }),
    ],
  });
}
var Rr = [
  [
    `Set the team`,
    `Default to 4–5 level-5 characters. Pick the ruleset and scaling. Find out whether a living human can sponsor the party.`,
  ],
  [
    `Open the maps`,
    `Start at Rustwater Dock. Open Player View for the table display, then decide whether to use the 5 ft grid. Keep DM keys on your screen.`,
  ],
  [
    `Check the tracker`,
    `Start a fresh expedition at Alert 0 with no permissions. When resuming, use the saved Alert and permissions. Award BREATH at A2, MEMORY at B2 and WITNESS at C1.`,
  ],
  [
    `Flag the branches`,
    `Keep clue cards close. Recover the B3 charter for the no-human guest route. Allow a repair, a service procedure or a clever physical workaround where the scene supports it.`,
  ],
  [
    `Read the gate sequence`,
    `Power REFUGE and ARCHIVE. Pick starting positions. Seat the relay and hold both brakes in the same round. Run eight rounds, or six at Alert 4 unless using low-level scaling.`,
  ],
];
function zr({ done: e, setDone: t, onSettings: n, onConsole: r }) {
  return (0, z.jsxs)(`div`, {
    className: `prep-content`,
    children: [
      (0, z.jsx)(`p`, {
        className: `muted`,
        children: `Use one minute per item before the team arrives. The expedition runs 4–6 hours and can split after the archive shelter.`,
      }),
      (0, z.jsx)(`div`, {
        className: `prep-steps`,
        children: Rr.map(([n, r], i) =>
          (0, z.jsxs)(
            `label`,
            {
              className: `prep-step`,
              children: [
                (0, z.jsx)(`input`, {
                  type: `checkbox`,
                  checked: e.includes(i),
                  onChange: (n) =>
                    t(n.target.checked ? [...e, i] : e.filter((e) => e !== i)),
                }),
                (0, z.jsxs)(`span`, {
                  className: `prep-n mono`,
                  children: [`0`, i + 1],
                }),
                (0, z.jsxs)(`span`, {
                  children: [
                    (0, z.jsx)(`strong`, { children: n }),
                    (0, z.jsx)(`small`, { children: r }),
                  ],
                }),
              ],
            },
            n,
          ),
        ),
      }),
      (0, z.jsxs)(`div`, {
        className: `modal-actions`,
        children: [
          (0, z.jsxs)(B, {
            onClick: n,
            children: [(0, z.jsx)(De, { size: 16 }), ` Session setup`],
          }),
          (0, z.jsxs)(B, {
            look: `primary`,
            onClick: r,
            children: [`Open live console `, (0, z.jsx)(S, { size: 16 })],
          }),
        ],
      }),
    ],
  });
}
var Br = [
  [
    `A1`,
    `Tie to stone and cross light. A failed quay leads to water rescue. Prop the coffer rod.`,
  ],
  [
    `A2`,
    `Close inlet, open vent, exhale. The north blast door records BREATH.`,
  ],
  [
    `B1`,
    `Brace the drum and reconnect the lead, jump 10 ft, or rope the girder. Anchor to ribs.`,
  ],
  [
    `B2`,
    `North 1, north 2, middle 3, south 4. A forced registry override also records MEMORY and adds Alert.`,
  ],
  [
    `B3`,
    `Recover the charter and cell freely. Take one safe short rest. Keep Alert.`,
  ],
  [
    `C1`,
    `Use living human contact and sponsorship, or powered guest intake with the charter.`,
  ],
  [
    `C2`,
    `Use REFUGE + ARCHIVE. Resolve the warning before letting DEFENSE start.`,
  ],
  [
    `C3`,
    `Seat the relay, hold or brace both brakes in the same round, and get everyone through.`,
  ],
];
function Vr({ onScene: e }) {
  return (0, z.jsxs)(`div`, {
    className: `reference-layout`,
    children: [
      (0, z.jsxs)(`section`, {
        className: `panel reference-panel brief-intro`,
        children: [
          (0, z.jsxs)(V, {
            className: `text-amber`,
            children: [
              (0, z.jsx)(ge, { size: 15 }),
              ` The Ether City entry complex`,
            ],
          }),
          (0, z.jsx)(`h2`, { children: `Mission briefing` }),
          (0, z.jsx)(`p`, {
            className: `lede`,
            children: `Reach the buried human settlement of Ether City, open its outer gate, and recover a record of the evacuation.`,
          }),
          (0, z.jsx)(Ir, { children: Ke }),
          (0, z.jsx)(`h3`, { children: `What the team is walking into` }),
          (0, z.jsx)(`p`, {
            children: `The complex was an evacuation checkpoint. The Veyr copied human faces and voices, so Ether City used a living-tissue reader, a learned civic password and a final power choice tied to the evacuation charter. Corrosion turned safety systems into hazards.`,
          }),
          (0, z.jsx)(`p`, {
            children: `The city is empty and still powered. The last departure record has a missing destination. Keep the fate of Ether City’s people open for your campaign.`,
          }),
        ],
      }),
      (0, z.jsxs)(`section`, {
        className: `panel reference-panel`,
        children: [
          (0, z.jsxs)(V, {
            className: `text-amber`,
            children: [(0, z.jsx)(ne, { size: 15 }), ` 4–6 hour session plan`],
          }),
          (0, z.jsx)(`h2`, { children: `Route and pacing` }),
          (0, z.jsx)(`div`, {
            className: `pacing-list`,
            children: He.map((e) =>
              (0, z.jsxs)(
                `div`,
                {
                  className: `pacing-row`,
                  children: [
                    (0, z.jsx)(`span`, {
                      className: `number-badge mono`,
                      children: e.id,
                    }),
                    (0, z.jsxs)(`div`, {
                      children: [
                        (0, z.jsx)(`strong`, { children: e.title }),
                        (0, z.jsx)(`p`, { children: e.entry }),
                      ],
                    }),
                    (0, z.jsx)(`span`, { className: `mono`, children: e.time }),
                  ],
                },
                e.id,
              ),
            ),
          }),
          (0, z.jsx)(`p`, {
            className: `muted`,
            children: `Act budgets include travel, roleplay, a possible inspection and rest. If splitting the expedition, pause in B3 after recovering the charter.`,
          }),
          (0, z.jsx)(`h3`, { children: `Adjudicate at the table` }),
          (0, z.jsxs)(`ul`, {
            className: `field-list`,
            children: [
              (0, z.jsx)(`li`, {
                children: `Describe physical cues before requesting a check. Translate essential inscriptions freely through a linguist, scanner or pictograms.`,
              }),
              (0, z.jsx)(`li`, {
                children: `Let workable plans succeed. On a failed clue check, spend time and keep the route open. Offer the direct hint if the scene stalls.`,
              }),
              (0, z.jsx)(`li`, {
                children: `Add 1 Alert per actual discharge, forced override, deliberate device break or loud destructive strike against the structure. A warning or ordinary failed check leaves Alert alone.`,
              }),
            ],
          }),
        ],
      }),
      (0, z.jsxs)(`section`, {
        className: `panel reference-panel`,
        children: [
          (0, z.jsxs)(V, {
            className: `text-amber`,
            children: [(0, z.jsx)(te, { size: 15 }), ` DM only`],
          }),
          (0, z.jsx)(`h2`, { children: `Answer sheet` }),
          (0, z.jsx)(`div`, {
            className: `answer-list`,
            children: Br.map(([t, n]) =>
              (0, z.jsxs)(
                `div`,
                {
                  className: `answer-row`,
                  children: [
                    (0, z.jsx)(B, {
                      small: !0,
                      className: `mono`,
                      onClick: () => e(t),
                      "aria-label": `Open scene ${t}`,
                      children: t,
                    }),
                    (0, z.jsx)(`p`, { children: n }),
                  ],
                },
                t,
              ),
            ),
          }),
        ],
      }),
      (0, z.jsxs)(`section`, {
        className: `panel reference-panel`,
        children: [
          (0, z.jsxs)(V, {
            className: `text-amber`,
            children: [(0, z.jsx)(Oe, { size: 15 }), ` Optional combat`],
          }),
          (0, z.jsx)(`h2`, { children: `Custodians & sentinel` }),
          (0, z.jsx)(`p`, {
            children: `Run at most one inspection and one sentinel. The machines seek containment and rescue.`,
          }),
          (0, z.jsxs)(`details`, {
            className: `reference-disclosure`,
            children: [
              (0, z.jsxs)(`summary`, {
                children: [
                  `Custodian drone `,
                  (0, z.jsx)(`span`, {
                    className: `mono`,
                    children: `AC 14 · HP 22`,
                  }),
                ],
              }),
              (0, z.jsx)(`p`, {
                children: `Speed 20 ft, fly 30 ft (hover). STR +1, DEX +3, CON +2, INT +0, WIS +2, CHA −2. Dexterity save +5, passive Perception 12. Construct, no breathing. Immune to poison damage and the poisoned condition.`,
              }),
              (0, z.jsx)(`p`, {
                children: `Shock prod +5, reach 5 ft or range 30 ft. Hit for 1d8 + 3 lightning. Rescue tether pulls one willing target within 15 ft up to 10 ft. An adjacent creature can use an action and DC 13 tools or Engineering to pull the service pin and disable it for 10 minutes.`,
              }),
              (0, z.jsx)(`p`, {
                children: `Two drones arrive at the next broad plaza once Alert first reaches 2. They ask for BREATH and a destination. A badge, clearance, charter or DC 13 Persuasion can settle the encounter.`,
              }),
            ],
          }),
          (0, z.jsxs)(`details`, {
            className: `reference-disclosure`,
            children: [
              (0, z.jsxs)(`summary`, {
                children: [
                  `Gate sentinel `,
                  (0, z.jsx)(`span`, {
                    className: `mono`,
                    children: `AC 16 · HP 65`,
                  }),
                ],
              }),
              (0, z.jsx)(`p`, {
                children: `Initiative 10, speed 25 ft. STR +4, DEX +0, CON +3, INT +1, WIS +2, CHA −1. Strength save +6, Constitution save +5, passive Perception 12. Same construct traits as the custodian.`,
              }),
              (0, z.jsx)(`p`, {
                children: `Two clamps, +6 to hit, reach 5 ft, 1d8 + 3 bludgeoning each. May replace one hit’s damage with a grapple (escape DC 14). One pulse lance per encounter, DC 14 Dexterity within 40 ft, 2d8 lightning or half on success.`,
              }),
              (0, z.jsx)(`p`, {
                children: `Starts at the southeast cradle. Hostile if DEFENSE was confirmed or the finale starts at Alert 4. Defeat it, make two DC 13 device actions at a gate console, or present the charter with “Refuge before walls” after WITNESS. An equivalent nonverbal display works.`,
              }),
            ],
          }),
          (0, z.jsxs)(`details`, {
            className: `reference-disclosure`,
            children: [
              (0, z.jsx)(`summary`, {
                children: `Party scaling and rules adaptation`,
              }),
              Object.values(Ye).map((e) => (0, z.jsx)(`p`, { children: e }, e)),
              (0, z.jsx)(`p`, {
                children: `For Stargate rules, use Engineering or Technology where D&D uses Investigation, Arcana or tools. Map other checks and damage to your table’s equivalents. Keep the puzzle logic, permission conditions and crossing distances.`,
              }),
            ],
          }),
        ],
      }),
      (0, z.jsxs)(`section`, {
        className: `panel reference-panel full-panel`,
        children: [
          (0, z.jsxs)(V, {
            className: `text-amber`,
            children: [(0, z.jsx)(C, { size: 15 }), ` Epilogue`],
          }),
          (0, z.jsx)(`h2`, { children: `Beyond the last door` }),
          (0, z.jsx)(Ir, { children: qe }),
          (0, z.jsxs)(`div`, {
            className: `epilogue-grid`,
            children: [
              (0, z.jsxs)(`div`, {
                children: [
                  (0, z.jsx)(`h3`, { children: `Rewards` }),
                  (0, z.jsx)(`p`, {
                    children: `Award a milestone or equivalent, a city-entry record and a safe archive base. A timely crossing preserves the recoverable navigation shard with its destination erased. Optionally award a survey prism that casts light or maps one room per short rest for this mission and the next.`,
                  }),
                ],
              }),
              (0, z.jsxs)(`div`, {
                children: [
                  (0, z.jsx)(`h3`, { children: `Next mission hooks` }),
                  (0, z.jsx)(`p`, {
                    children: `One blue window receives an unfinished extragalactic message. A district is missing, leaving a smooth void. Or the gate log shows another human cleared entry three days ago.`,
                  }),
                ],
              }),
            ],
          }),
        ],
      }),
    ],
  });
}
function Hr({ data: e, onClue: t, onClueEdit: n, onScene: r }) {
  return (0, z.jsxs)(`div`, {
    className: `materials-layout`,
    children: [
      (0, z.jsxs)(`section`, {
        className: `panel reference-panel`,
        children: [
          (0, z.jsxs)(V, {
            className: `text-amber`,
            children: [(0, z.jsx)(ge, { size: 15 }), ` Player maps`],
          }),
          (0, z.jsx)(`h2`, { children: `Three entry battlemaps` }),
          (0, z.jsx)(`p`, {
            className: `lede`,
            children: `Gridless originals · 1,586 × 992 px. Set a VTT scene to 32 × 20 cells at 5 ft per cell. North is up.`,
          }),
          (0, z.jsx)(`div`, {
            className: `material-maps`,
            children: He.map((e) =>
              (0, z.jsxs)(
                `article`,
                {
                  className: `material-card`,
                  children: [
                    (0, z.jsx)(`img`, {
                      src: Re + e.file + `_thumb.webp`,
                      alt: `Top-down map of ${e.title}`,
                      width: `280`,
                      height: `175`,
                    }),
                    (0, z.jsxs)(`div`, {
                      children: [
                        (0, z.jsxs)(V, {
                          children: [`Map `, e.id, ` · `, e.act],
                        }),
                        (0, z.jsx)(`h3`, { children: e.title }),
                        (0, z.jsx)(`p`, { children: e.entry }),
                        (0, z.jsxs)(`div`, {
                          className: `button-row`,
                          children: [
                            (0, z.jsxs)(`a`, {
                              className: `btn btn-secondary btn-small`,
                              href: Re + e.file + `.png`,
                              download: !0,
                              "aria-label": `Download ${e.title} PNG`,
                              children: [(0, z.jsx)(x, { size: 15 }), ` PNG`],
                            }),
                            (0, z.jsxs)(B, {
                              small: !0,
                              look: `ghost`,
                              onClick: () => r(e.scenes[0]),
                              children: [
                                `Open in console `,
                                (0, z.jsx)(S, { size: 14 }),
                              ],
                            }),
                          ],
                        }),
                      ],
                    }),
                  ],
                },
                e.id,
              ),
            ),
          }),
        ],
      }),
      (0, z.jsxs)(`section`, {
        className: `panel reference-panel`,
        children: [
          (0, z.jsxs)(V, {
            className: `text-amber`,
            children: [(0, z.jsx)(Ee, { size: 15 }), ` Reveal individually`],
          }),
          (0, z.jsx)(`h2`, { children: `Clue cards` }),
          (0, z.jsx)(`p`, {
            children: `Preview any card behind the screen. Use “Project clue” to display only that card in the player window.`,
          }),
          (0, z.jsx)(`div`, {
            className: `materials-clues`,
            children: We.map((r) => {
              let i = { ...Ge[r], ...e.edits.clues[r] };
              return (0, z.jsxs)(
                `article`,
                {
                  className: `file-row`,
                  children: [
                    (0, z.jsx)(`span`, {
                      className: `file-icon`,
                      children: (0, z.jsx)(Ee, { size: 20 }),
                    }),
                    (0, z.jsxs)(`div`, {
                      children: [
                        (0, z.jsxs)(V, {
                          children: [`Clue `, r, ` · `, i.scene],
                        }),
                        (0, z.jsx)(`h3`, { children: i.title }),
                        (0, z.jsx)(`small`, {
                          children: e.run.found.includes(r)
                            ? `Found by team`
                            : `Unrevealed`,
                        }),
                      ],
                    }),
                    (0, z.jsxs)(`div`, {
                      className: `button-row`,
                      children: [
                        (0, z.jsxs)(B, {
                          small: !0,
                          onClick: () => t(r),
                          "aria-label": `Preview clue ${r}`,
                          children: [(0, z.jsx)(le, { size: 15 }), ` Preview`],
                        }),
                        (0, z.jsxs)(B, {
                          small: !0,
                          look: `ghost`,
                          onClick: () => n(r),
                          "aria-label": `Edit clue ${r}`,
                          children: [(0, z.jsx)(Ae, { size: 15 }), ` Edit`],
                        }),
                      ],
                    }),
                  ],
                },
                r,
              );
            }),
          }),
        ],
      }),
      (0, z.jsxs)(`section`, {
        className: `panel reference-panel`,
        children: [
          (0, z.jsxs)(V, {
            className: `text-amber`,
            children: [(0, z.jsx)(E, { size: 15 }), ` Original mission pack`],
          }),
          (0, z.jsx)(`h2`, { children: `Printable guides` }),
          (0, z.jsxs)(`div`, {
            className: `guide-grid`,
            children: [
              (0, z.jsxs)(`article`, {
                className: `file-row`,
                children: [
                  (0, z.jsx)(`span`, {
                    className: `file-icon`,
                    children: (0, z.jsx)(C, { size: 21 }),
                  }),
                  (0, z.jsxs)(`div`, {
                    children: [
                      (0, z.jsx)(V, { children: `DM only · 15 pages` }),
                      (0, z.jsx)(`h3`, { children: `DM Guide` }),
                      (0, z.jsx)(`small`, {
                        children: `Keyed maps, solutions and creature stats.`,
                      }),
                    ],
                  }),
                  (0, z.jsxs)(`a`, {
                    className: `btn btn-secondary btn-small`,
                    href: Re + `The_Last_Human_Door_DM_Guide.pdf`,
                    download: !0,
                    "aria-label": `Download DM guide PDF`,
                    children: [(0, z.jsx)(x, { size: 15 }), ` PDF`],
                  }),
                ],
              }),
              (0, z.jsxs)(`article`, {
                className: `file-row`,
                children: [
                  (0, z.jsx)(`span`, {
                    className: `file-icon`,
                    children: (0, z.jsx)(ge, { size: 21 }),
                  }),
                  (0, z.jsxs)(`div`, {
                    children: [
                      (0, z.jsx)(V, { children: `Player materials · 8 pages` }),
                      (0, z.jsx)(`h3`, { children: `Player Maps & Clues` }),
                      (0, z.jsx)(`small`, {
                        children: `Clean and gridded maps. Last two pages contain all clues.`,
                      }),
                    ],
                  }),
                  (0, z.jsxs)(`a`, {
                    className: `btn btn-secondary btn-small`,
                    href: Re + `The_Last_Human_Door_Player_Maps_and_Clues.pdf`,
                    download: !0,
                    "aria-label": `Download player maps and clues PDF`,
                    children: [(0, z.jsx)(x, { size: 15 }), ` PDF`],
                  }),
                ],
              }),
            ],
          }),
        ],
      }),
    ],
  });
}
function Ur(e) {
  let t = URL.createObjectURL(
      new Blob([JSON.stringify(e)], { type: `application/json` }),
    ),
    n = document.createElement(`a`);
  ((n.href = t),
    (n.download = `Last_Human_Door_Session.json`),
    n.click(),
    window.setTimeout(() => URL.revokeObjectURL(t), 1e3));
}
function Wr({ data: e, dispatch: t, onReset: n, onImport: r, onEdit: i }) {
  let a = (0, h.useRef)(null),
    [o, s] = (0, h.useState)(``),
    { settings: c, run: l } = e;
  return (0, z.jsxs)(`div`, {
    className: `reference-layout`,
    children: [
      (0, z.jsxs)(`section`, {
        className: `panel reference-panel`,
        children: [
          (0, z.jsxs)(V, {
            className: `text-amber`,
            children: [(0, z.jsx)(De, { size: 15 }), ` Table defaults`],
          }),
          (0, z.jsx)(`h2`, { children: `Session setup` }),
          (0, z.jsxs)(`div`, {
            className: `form-grid`,
            children: [
              (0, z.jsxs)(`label`, {
                className: `span-form`,
                children: [
                  `Session name`,
                  (0, z.jsx)(`input`, {
                    maxLength: 100,
                    value: c.title,
                    onChange: (e) =>
                      t({
                        type: `settings`,
                        settings: { title: e.target.value },
                      }),
                    onBlur: () => {
                      c.title.trim() ||
                        t({
                          type: `settings`,
                          settings: { title: `Ether City Expedition` },
                        });
                    },
                  }),
                ],
              }),
              (0, z.jsxs)(`label`, {
                children: [
                  `Ruleset`,
                  (0, z.jsxs)(`select`, {
                    value: c.rules,
                    onChange: (e) =>
                      t({
                        type: `settings`,
                        settings: { rules: e.target.value },
                      }),
                    children: [
                      (0, z.jsx)(`option`, {
                        value: `dnd`,
                        children: `D&D 5e`,
                      }),
                      (0, z.jsx)(`option`, {
                        value: `stargate`,
                        children: `Stargate`,
                      }),
                      (0, z.jsx)(`option`, {
                        value: `custom`,
                        children: `Custom table rules`,
                      }),
                    ],
                  }),
                ],
              }),
              (0, z.jsxs)(`label`, {
                children: [
                  `Party scaling`,
                  (0, z.jsxs)(`select`, {
                    value: c.scale,
                    onChange: (e) =>
                      t({
                        type: `settings`,
                        settings: { scale: e.target.value },
                      }),
                    children: [
                      (0, z.jsx)(`option`, {
                        value: `low`,
                        children: `Levels 1–3`,
                      }),
                      (0, z.jsx)(`option`, {
                        value: `standard`,
                        children: `Levels 4–6`,
                      }),
                      (0, z.jsx)(`option`, {
                        value: `high`,
                        children: `Levels 7–20`,
                      }),
                    ],
                  }),
                ],
              }),
              (0, z.jsx)(`p`, {
                className: `form-note span-form`,
                children: Ye[c.scale],
              }),
              (0, z.jsxs)(`label`, {
                className: `span-form`,
                children: [
                  `Rules conversions & house notes`,
                  (0, z.jsx)(`textarea`, {
                    rows: 4,
                    maxLength: 12e3,
                    value: c.rulesNotes,
                    placeholder: `Record your skill, injury, or device-action equivalents here.`,
                    onChange: (e) =>
                      t({
                        type: `settings`,
                        settings: { rulesNotes: e.target.value },
                      }),
                  }),
                ],
              }),
            ],
          }),
          (0, z.jsx)(`p`, {
            className: `muted`,
            children: `Stargate mode changes the guided check skill labels. Adjust other checks and damage using your table’s rules. The selected scale sets guided DCs and the opening clock.`,
          }),
        ],
      }),
      (0, z.jsxs)(`section`, {
        className: `panel reference-panel`,
        children: [
          (0, z.jsxs)(V, {
            className: `text-amber`,
            children: [(0, z.jsx)(Ae, { size: 15 }), ` Reuse between sessions`],
          }),
          (0, z.jsx)(`h2`, { children: `Edit encounter text` }),
          (0, z.jsx)(`p`, {
            children: `Update read-aloud text, notes, trap prompts and hint checks. The numbered route and live controls remain available for each scene.`,
          }),
          (0, z.jsx)(`div`, {
            className: `edit-list`,
            children: Ve.map((t) =>
              (0, z.jsxs)(
                `button`,
                {
                  type: `button`,
                  className: `edit-row`,
                  onClick: () => i(t),
                  children: [
                    (0, z.jsx)(`span`, {
                      className: `number-badge mono`,
                      children: t,
                    }),
                    (0, z.jsx)(`strong`, {
                      children: e.edits.scenes[t]?.title ?? Ue[t].title,
                    }),
                    e.edits.scenes[t] &&
                      (0, z.jsx)(`small`, { children: `Edited` }),
                    (0, z.jsx)(Ae, { size: 15 }),
                  ],
                },
                t,
              ),
            ),
          }),
        ],
      }),
      (0, z.jsxs)(`section`, {
        className: `panel reference-panel`,
        children: [
          (0, z.jsxs)(V, {
            className: `text-amber`,
            children: [(0, z.jsx)(pe, { size: 15 }), ` Current expedition`],
          }),
          (0, z.jsx)(`h2`, { children: `Run data & backup` }),
          (0, z.jsx)(`p`, {
            children: `Progress and edits save in this browser. Export a JSON backup to move the expedition to another device. Starting a new run keeps your edited scenes, clues and table settings.`,
          }),
          (0, z.jsxs)(`div`, {
            className: `button-row`,
            children: [
              (0, z.jsxs)(B, {
                onClick: () => Ur(e),
                children: [(0, z.jsx)(x, { size: 16 }), ` Export backup`],
              }),
              (0, z.jsxs)(B, {
                onClick: () => a.current?.click(),
                children: [(0, z.jsx)(Ne, { size: 16 }), ` Import backup`],
              }),
              (0, z.jsx)(B, {
                look: `danger`,
                onClick: n,
                children: `Start fresh run`,
              }),
              (0, z.jsx)(`input`, {
                ref: a,
                type: `file`,
                hidden: !0,
                accept: `application/json,.json`,
                onChange: async (e) => {
                  let t = e.currentTarget,
                    n = t.files?.[0];
                  if (((t.value = ``), n))
                    try {
                      let e = n.size <= 8e6 ? ir(await n.text()) : null;
                      e
                        ? (s(``), r(e))
                        : s(`Choose a valid Last Human Door JSON backup.`);
                    } catch {
                      s(`This backup could not be opened.`);
                    }
                },
              }),
            ],
          }),
          o &&
            (0, z.jsx)(`p`, {
              className: `text-red`,
              role: `alert`,
              children: o,
            }),
          ze.some((e) => l.permissions[e]) &&
            (0, z.jsxs)(`details`, {
              className: `reference-disclosure`,
              children: [
                (0, z.jsx)(`summary`, {
                  children: `Correct an accidental award`,
                }),
                (0, z.jsx)(`div`, {
                  className: `button-row`,
                  children: ze
                    .filter((e) => l.permissions[e])
                    .map((e) =>
                      (0, z.jsxs)(
                        B,
                        {
                          small: !0,
                          look: `danger`,
                          onClick: () => t({ type: `revoke`, permission: e }),
                          children: [`Revoke `, e],
                        },
                        e,
                      ),
                    ),
                }),
              ],
            }),
        ],
      }),
      (0, z.jsxs)(`section`, {
        className: `panel reference-panel`,
        children: [
          (0, z.jsxs)(V, {
            className: `text-amber`,
            children: [(0, z.jsx)(E, { size: 15 }), ` DM notes`],
          }),
          (0, z.jsx)(`h2`, { children: `Expedition log` }),
          (0, z.jsxs)(`label`, {
            className: `field-label`,
            children: [
              `Session notes`,
              (0, z.jsx)(`textarea`, {
                rows: 3,
                maxLength: 12e3,
                value: l.notes,
                placeholder: `Capture choices, players’ theories, or your next opening beat.`,
                onChange: (e) => t({ type: `notes`, text: e.target.value }),
              }),
            ],
          }),
          (0, z.jsx)(`div`, {
            className: `log-list`,
            children: l.log.length
              ? l.log.map((e, t) =>
                  (0, z.jsxs)(
                    `div`,
                    {
                      children: [
                        (0, z.jsx)(`time`, {
                          dateTime: new Date(e.at).toISOString(),
                          children: new Date(e.at).toLocaleTimeString([], {
                            hour: `numeric`,
                            minute: `2-digit`,
                          }),
                        }),
                        (0, z.jsx)(`span`, { children: e.text }),
                      ],
                    },
                    `${e.at}-${t}`,
                  ),
                )
              : (0, z.jsx)(`p`, {
                  className: `muted`,
                  children: `Alert changes, awards and key outcomes will appear here.`,
                }),
          }),
        ],
      }),
    ],
  });
}
function Gr({ restore: e, close: t }) {
  return (0, z.jsxs)(`div`, {
    className: `modal-actions edit-footer`,
    children: [
      (0, z.jsx)(B, {
        look: `ghost`,
        className: `restore`,
        onClick: e,
        children: `Restore original`,
      }),
      (0, z.jsx)(B, { onClick: t, children: `Cancel` }),
      (0, z.jsxs)(B, {
        look: `primary`,
        type: `submit`,
        children: [(0, z.jsx)(w, { size: 16 }), ` Save changes`],
      }),
    ],
  });
}
function Kr({ scene: e, dispatch: t, close: n }) {
  let r = Ue[e.id],
    [i, a] = (0, h.useState)(e),
    o = (e, t) => a((n) => ({ ...n, [e]: t }));
  return (0, z.jsxs)(`form`, {
    className: `editor-form`,
    onSubmit: (r) => {
      if (
        (r.preventDefault(),
        !i.title.trim() || !Number.isFinite(i.hintCheck.dc))
      )
        return;
      let {
        title: a,
        read: o,
        sections: s,
        hints: c,
        hintCheck: l,
        trap: u,
        checks: d,
      } = i;
      (t({
        type: `scene-text`,
        id: e.id,
        text: {
          title: a.trim(),
          read: o,
          sections: s,
          hints: c,
          hintCheck: l,
          trap: u,
          checks: d,
        },
      }),
        n());
    },
    children: [
      (0, z.jsxs)(`p`, {
        className: `muted`,
        children: [
          `Edit the table text for `,
          e.id,
          `. Save to use these notes in future runs.`,
        ],
      }),
      (0, z.jsxs)(`label`, {
        children: [
          `Scene title`,
          (0, z.jsx)(`input`, {
            required: !0,
            maxLength: 120,
            value: i.title,
            onChange: (e) => o(`title`, e.target.value),
          }),
        ],
      }),
      (0, z.jsxs)(`label`, {
        children: [
          `Read aloud`,
          (0, z.jsx)(`textarea`, {
            maxLength: 12e3,
            rows: 4,
            value: i.read,
            onChange: (e) => o(`read`, e.target.value),
          }),
        ],
      }),
      (0, z.jsxs)(`fieldset`, {
        children: [
          (0, z.jsx)(`legend`, { children: `Encounter sections` }),
          i.sections.map((e, t) =>
            (0, z.jsxs)(
              `div`,
              {
                className: `editor-block`,
                children: [
                  (0, z.jsxs)(`div`, {
                    className: `editor-heading`,
                    children: [
                      (0, z.jsxs)(`label`, {
                        children: [
                          `Section `,
                          t + 1,
                          ` title`,
                          (0, z.jsx)(`input`, {
                            required: !0,
                            maxLength: 100,
                            value: e.title,
                            onChange: (e) =>
                              o(
                                `sections`,
                                i.sections.map((n, r) =>
                                  r === t ? { ...n, title: e.target.value } : n,
                                ),
                              ),
                          }),
                        ],
                      }),
                      (0, z.jsx)(B, {
                        small: !0,
                        className: `icon-btn`,
                        "aria-label": `Remove section ${t + 1}`,
                        onClick: () =>
                          o(
                            `sections`,
                            i.sections.filter((e, n) => t !== n),
                          ),
                        children: (0, z.jsx)(je, { size: 16 }),
                      }),
                    ],
                  }),
                  (0, z.jsxs)(`label`, {
                    className: `sr-only`,
                    htmlFor: `section-body-${t}`,
                    children: [`Section `, t + 1, ` text`],
                  }),
                  (0, z.jsx)(`textarea`, {
                    id: `section-body-${t}`,
                    maxLength: 12e3,
                    rows: 3,
                    value: e.text,
                    onChange: (e) =>
                      o(
                        `sections`,
                        i.sections.map((n, r) =>
                          r === t ? { ...n, text: e.target.value } : n,
                        ),
                      ),
                  }),
                ],
              },
              t,
            ),
          ),
          (0, z.jsxs)(B, {
            small: !0,
            disabled: i.sections.length === 12,
            onClick: () =>
              o(`sections`, [
                ...i.sections,
                { title: `Table notes`, text: `` },
              ]),
            children: [(0, z.jsx)(xe, { size: 15 }), ` Add section`],
          }),
        ],
      }),
      i.trap &&
        (0, z.jsxs)(`fieldset`, {
          children: [
            (0, z.jsx)(`legend`, { children: `Booby trap` }),
            (0, z.jsxs)(`label`, {
              children: [
                `Trap name`,
                (0, z.jsx)(`input`, {
                  required: !0,
                  maxLength: 100,
                  value: i.trap.name,
                  onChange: (e) =>
                    o(`trap`, { ...i.trap, name: e.target.value }),
                }),
              ],
            }),
            [`warning`, `recovery`, `discharge`].map((e) =>
              (0, z.jsxs)(
                `label`,
                {
                  className: `capitalize`,
                  children: [
                    e,
                    (0, z.jsx)(`textarea`, {
                      maxLength: 12e3,
                      rows: 2,
                      value: i.trap[e],
                      onChange: (t) =>
                        o(`trap`, { ...i.trap, [e]: t.target.value }),
                    }),
                  ],
                },
                e,
              ),
            ),
          ],
        }),
      (0, z.jsxs)(`fieldset`, {
        children: [
          (0, z.jsx)(`legend`, { children: `Checks and adjudication` }),
          i.checks.map((e, t) =>
            (0, z.jsxs)(
              `div`,
              {
                className: `editor-block`,
                children: [
                  (0, z.jsxs)(`label`, {
                    children: [
                      `Check `,
                      t + 1,
                      ` label`,
                      (0, z.jsx)(`input`, {
                        required: !0,
                        maxLength: 100,
                        value: e.label,
                        onChange: (e) =>
                          o(
                            `checks`,
                            i.checks.map((n, r) =>
                              r === t ? { ...n, label: e.target.value } : n,
                            ),
                          ),
                      }),
                    ],
                  }),
                  (0, z.jsxs)(`label`, {
                    children: [
                      `Rule`,
                      (0, z.jsx)(`textarea`, {
                        maxLength: 12e3,
                        rows: 2,
                        value: e.rule,
                        onChange: (e) =>
                          o(
                            `checks`,
                            i.checks.map((n, r) =>
                              r === t ? { ...n, rule: e.target.value } : n,
                            ),
                          ),
                      }),
                    ],
                  }),
                ],
              },
              t,
            ),
          ),
        ],
      }),
      (0, z.jsxs)(`fieldset`, {
        children: [
          (0, z.jsx)(`legend`, { children: `Three-step hint ladder` }),
          i.hints.map((e, t) =>
            (0, z.jsxs)(
              `label`,
              {
                children: [
                  `Hint `,
                  t + 1,
                  (0, z.jsx)(`textarea`, {
                    maxLength: 12e3,
                    rows: 2,
                    value: e,
                    onChange: (e) => {
                      let n = [...i.hints];
                      ((n[t] = e.target.value), o(`hints`, n));
                    },
                  }),
                ],
              },
              t,
            ),
          ),
          (0, z.jsxs)(`div`, {
            className: `form-grid hint-edit`,
            children: [
              (0, z.jsxs)(`label`, {
                children: [
                  `Guided DC`,
                  (0, z.jsx)(`input`, {
                    type: `number`,
                    min: 1,
                    max: 40,
                    required: !0,
                    value: Number.isFinite(i.hintCheck.dc)
                      ? i.hintCheck.dc
                      : ``,
                    onChange: (e) =>
                      o(`hintCheck`, {
                        ...i.hintCheck,
                        dc: e.target.valueAsNumber,
                      }),
                  }),
                ],
              }),
              (0, z.jsxs)(`label`, {
                children: [
                  `D&D skill`,
                  (0, z.jsx)(`input`, {
                    maxLength: 120,
                    value: i.hintCheck.dnd,
                    onChange: (e) =>
                      o(`hintCheck`, { ...i.hintCheck, dnd: e.target.value }),
                  }),
                ],
              }),
              (0, z.jsxs)(`label`, {
                children: [
                  `Stargate skill`,
                  (0, z.jsx)(`input`, {
                    maxLength: 120,
                    value: i.hintCheck.stargate,
                    onChange: (e) =>
                      o(`hintCheck`, {
                        ...i.hintCheck,
                        stargate: e.target.value,
                      }),
                  }),
                ],
              }),
            ],
          }),
        ],
      }),
      (0, z.jsx)(Gr, { restore: () => a(r), close: n }),
    ],
  });
}
function qr({ clue: e, dispatch: t, close: n }) {
  let [r, i] = (0, h.useState)(e);
  return (0, z.jsxs)(`form`, {
    className: `editor-form`,
    onSubmit: (i) => {
      if ((i.preventDefault(), !r.title.trim())) return;
      let { title: a, inscription: o, body: s, matrix: c } = r;
      (t({
        type: `clue-text`,
        id: e.id,
        text: { title: a.trim(), inscription: o, body: s, matrix: c },
      }),
        n());
    },
    children: [
      (0, z.jsxs)(`p`, {
        className: `muted`,
        children: [
          `Players can see this text when you project clue `,
          e.id,
          `.`,
        ],
      }),
      (0, z.jsxs)(`label`, {
        children: [
          `Card title`,
          (0, z.jsx)(`input`, {
            required: !0,
            maxLength: 120,
            value: r.title,
            onChange: (e) => i({ ...r, title: e.target.value }),
          }),
        ],
      }),
      (0, z.jsxs)(`label`, {
        children: [
          `Inscription`,
          (0, z.jsx)(`textarea`, {
            maxLength: 12e3,
            rows: 4,
            value: r.inscription,
            onChange: (e) => i({ ...r, inscription: e.target.value }),
          }),
        ],
      }),
      (0, z.jsxs)(`label`, {
        children: [
          `Player-facing details`,
          (0, z.jsx)(`textarea`, {
            maxLength: 12e3,
            rows: 4,
            value: r.body,
            onChange: (e) => i({ ...r, body: e.target.value }),
          }),
        ],
      }),
      r.matrix &&
        (0, z.jsxs)(`fieldset`, {
          children: [
            (0, z.jsx)(`legend`, { children: `Floor panels` }),
            r.matrix.map(([e, ...t], n) =>
              (0, z.jsx)(
                `div`,
                {
                  className: `form-grid`,
                  children: t.map((t, a) =>
                    (0, z.jsxs)(
                      `label`,
                      {
                        children: [
                          e,
                          ` · column `,
                          a + 1,
                          (0, z.jsx)(`input`, {
                            maxLength: 150,
                            value: t,
                            onChange: (e) =>
                              i({
                                ...r,
                                matrix: r.matrix.map((t, r) =>
                                  t.map((t, i) =>
                                    n === r && i === a + 1 ? e.target.value : t,
                                  ),
                                ),
                              }),
                          }),
                        ],
                      },
                      a,
                    ),
                  ),
                },
                e,
              ),
            ),
          ],
        }),
      (0, z.jsx)(Gr, { restore: () => i(Ge[e.id]), close: n }),
    ],
  });
}
var Jr = `M182 253H268L265 306H183Z`,
  Yr = `M683 347H719V380H683Z`,
  Xr = { inlet: 110, vent: 156, turbine: 202 };
function Zr({ map: e, run: t, image: n }) {
  let r = (0, h.useId)();
  return e === `02`
    ? null
    : e === `03`
      ? (0, z.jsxs)(`g`, {
          className: `map-hatch`,
          "data-open": t.hatchOpen,
          children: [
            (0, z.jsx)(`defs`, {
              children: (0, z.jsx)(`clipPath`, {
                id: r,
                children: (0, z.jsx)(`path`, { d: Yr }),
              }),
            }),
            (0, z.jsx)(`path`, {
              d: Yr,
              fill: `#101819`,
              stroke: `#b29671`,
              strokeWidth: `2.5`,
            }),
            (0, z.jsx)(`path`, {
              d: `M688 351H714V377H688Z`,
              stroke: `#3b3f3b`,
              strokeWidth: `1.5`,
            }),
            (0, z.jsx)(`path`, {
              d: `M691 353V375M702 353V375M691 357H702M691 363H702M691 369H702M691 374H702`,
              stroke: `#73614d`,
              strokeWidth: `1.2`,
            }),
            (0, z.jsx)(`g`, {
              className: `fx-hatch-panel`,
              style: { transformOrigin: `701px 347px` },
              children: (0, z.jsx)(`image`, {
                href: n,
                width: `800`,
                height: `500`,
                preserveAspectRatio: `none`,
                clipPath: `url(#${r})`,
              }),
            }),
          ],
        })
      : (0, z.jsxs)(z.Fragment, {
          children: [
            (0, z.jsxs)(`g`, {
              className: `map-walkway`,
              "data-folded": ar(t),
              children: [
                (0, z.jsx)(`defs`, {
                  children: (0, z.jsx)(`clipPath`, {
                    id: r,
                    children: (0, z.jsx)(`path`, { d: Jr }),
                  }),
                }),
                (0, z.jsx)(`path`, {
                  d: Jr,
                  fill: `#103338`,
                  stroke: `#7d654f`,
                  strokeWidth: `2`,
                }),
                (0, z.jsx)(`path`, {
                  d: `M185 258Q204 266 220 262T264 263M184 290Q206 283 227 290T266 289`,
                  stroke: `#509095`,
                  opacity: `.55`,
                }),
                (0, z.jsx)(`g`, {
                  className: `fx-walkway-deck`,
                  style: { transformOrigin: `225px 253px` },
                  children: (0, z.jsx)(`image`, {
                    href: n,
                    width: `800`,
                    height: `500`,
                    preserveAspectRatio: `none`,
                    clipPath: `url(#${r})`,
                  }),
                }),
                ar(t) &&
                  (0, z.jsxs)(`g`, {
                    className: `fx-walkway-splash`,
                    clipPath: `url(#${r})`,
                    children: [
                      (0, z.jsx)(`path`, {
                        d: `M180 292Q206 276 232 291T269 291M185 302Q212 287 232 301T265 299`,
                        stroke: `#c9f5e9`,
                        strokeWidth: `2`,
                        strokeLinecap: `round`,
                      }),
                      (0, z.jsx)(`path`, {
                        d: `m201 286-8-12m23 11-2-17m17 15 6-13m9 17 9-11`,
                        stroke: `#a8e8e5`,
                        strokeWidth: `1.6`,
                        strokeLinecap: `round`,
                      }),
                    ],
                  }),
              ],
            }),
            qn.map((e) =>
              (0, z.jsxs)(
                `g`,
                {
                  className: `map-valve`,
                  "data-valve": e,
                  "data-open": t.valves[e],
                  transform: `translate(730 ${Xr[e]})`,
                  children: [
                    (0, z.jsx)(`circle`, {
                      r: `8.2`,
                      fill: `#2b2520`,
                      stroke: `#8d6c4e`,
                      strokeWidth: `1.15`,
                    }),
                    (0, z.jsxs)(`g`, {
                      className: `fx-valve-wheel`,
                      children: [
                        (0, z.jsx)(`circle`, {
                          r: `6.6`,
                          stroke: `#d8a873`,
                          strokeWidth: `1.25`,
                        }),
                        (0, z.jsx)(`path`, {
                          d: `M0-6.5V0l5.65 3.25M0 0l-5.65 3.25`,
                          stroke: `#d8a873`,
                          strokeWidth: `1.25`,
                          strokeLinecap: `round`,
                        }),
                        (0, z.jsx)(`path`, {
                          d: `M-2-6.2a6.6 6.6 0 0 1 4 0`,
                          stroke: `#f6d8a0`,
                          strokeWidth: `1.8`,
                          strokeLinecap: `round`,
                        }),
                        (0, z.jsx)(`circle`, { r: `1.65`, fill: `#9e8a6d` }),
                      ],
                    }),
                    (0, z.jsx)(`circle`, {
                      cx: `10`,
                      cy: `-6`,
                      r: `2.3`,
                      className: `fx-valve-indicator`,
                      stroke: `#272823`,
                      strokeWidth: `.65`,
                    }),
                  ],
                },
                e,
              ),
            ),
          ],
        });
}
var Qr = {
    "01": [
      [39, 272, 15, 20],
      [109, 58, 11, 21],
      [241, 55, 10, 23],
      [378, 90, 13, 19],
      [172, 288, 11, 22],
      [273, 285, 10, 19],
      [324, 287, 14, 16],
      [472, 282, 12, 19],
      [521, 90, 10, 16],
      [589, 73, 21, 16],
      [621, 43, 9, 18],
      [665, 43, 9, 18],
      [598, 131, 11, 14],
      [655, 130, 11, 14],
      [555, 277, 12, 13],
      [707, 278, 15, 16],
    ],
    "02": [
      [91, 43, 9, 20],
      [190, 57, 11, 19],
      [41, 314, 10, 16],
      [74, 422, 9, 20],
      [126, 420, 9, 19],
      [271, 206, 14, 7],
      [449, 207, 13, 7],
      [271, 268, 14, 7],
      [448, 267, 14, 7],
      [559, 43, 9, 16],
      [628, 48, 16, 17],
      [704, 42, 9, 17],
      [749, 79, 9, 17],
      [749, 156, 9, 17],
      [750, 274, 8, 19],
      [611, 365, 9, 14],
      [735, 368, 9, 14],
    ],
    "03": [
      [66, 102, 10, 16],
      [126, 104, 13, 12],
      [157, 55, 10, 20],
      [221, 104, 13, 9],
      [300, 46, 9, 20],
      [318, 104, 12, 10],
      [469, 104, 13, 10],
      [499, 46, 9, 20],
      [572, 104, 13, 10],
      [644, 55, 9, 20],
      [670, 104, 14, 11],
      [736, 102, 10, 16],
      [47, 193, 13, 12],
      [139, 193, 15, 10],
      [202, 254, 9, 15],
      [400, 278, 16, 17],
      [650, 192, 14, 10],
      [715, 192, 13, 10],
      [615, 240, 9, 17],
      [786, 258, 10, 17],
      [363, 452, 9, 16],
      [435, 452, 9, 16],
    ],
  },
  $r = `M0 296 37 306 78 313 124 286 160 304 158 383 181 420 265 418 290 373 294 309 345 298 379 275 520 289 592 280 594 384 617 431 666 424 677 362 674 297 718 298 765 280 800 295V451L783 445 755 457 724 448 700 456 676 462 644 460 623 473 580 470 539 482 500 493 472 500H70L39 481 0 468ZM42 424 62 419 88 422 112 428Q135 435 137 444L128 454 106 455 76 449 55 443 39 433ZM351 288 371 272 396 281 534 318 538 336 506 337 530 390 519 398 488 342 453 333 418 321 379 307 360 330 343 362 328 357 340 322Z`,
  ei = `M243 347 285 307 318 291 345 278 367 290 410 310 464 338 454 397 491 456 520 500H209L232 431Z`,
  ti = `M252 356 280 311 319 291 340 269 381 269 403 290 428 305 454 323 471 358 453 391 475 441 511 500H213L234 424Z`,
  ni = `M87 95H376V157H87ZM426 95H714V157H426ZM289 270A112 93 0 0 1 376 187V213A82 66 0 0 0 319 270ZM426 187A112 93 0 0 1 510 270H482A82 66 0 0 0 426 213ZM289 307H319A82 66 0 0 0 376 352V383A112 93 0 0 1 289 307ZM482 307H510A112 93 0 0 1 426 383V352A82 66 0 0 0 482 307Z`,
  ri = `M210 176 272 166 309 186 356 200Q303 218 289 269H225L224 248 200 227ZM440 201 477 182 528 168 595 173 603 215 580 248 574 270H511Q494 223 440 201ZM222 310H288Q308 364 377 385V422H351L340 468Q284 452 240 418L215 382 221 351ZM512 310H572L579 346 587 380 565 419Q510 455 459 471L451 424H424V384Q492 365 512 310Z`,
  ii = {
    clamp: `01`,
    sluice: `01`,
    correction: `02`,
    reader: `03`,
    arc: `03`,
    spillway: `03`,
  },
  ai = 2800;
function oi(e, t) {
  let n = t.alert < 2 ? `Blue` : t.alert < 4 ? `Amber` : `Red`,
    r = or(t, e),
    { round: i, status: a } = t.finale,
    o =
      a === `spillway`
        ? `Spillway surge`
        : a === `entered`
          ? `Water receding`
          : a === `idle`
            ? `Channels calm`
            : i < 3
              ? `Pressure rising`
              : `Outer floor flooding`;
  return {
    light: n,
    water:
      t.water[e] === void 0
        ? e === `01`
          ? r === 0
            ? `Pump well lowered`
            : `Pump well full`
          : e === `03`
            ? o
            : `River current`
        : `Water level ${r}/4`,
    level: r,
  };
}
function si({ x: e, y: t, rx: n = 16, ry: r = n }) {
  return (0, z.jsxs)(`g`, {
    className: `fx-warning`,
    children: [
      (0, z.jsx)(`ellipse`, {
        cx: e,
        cy: t,
        rx: n * 1.42,
        ry: r * 1.42,
        fill: `currentColor`,
        opacity: `.17`,
      }),
      (0, z.jsx)(`ellipse`, {
        cx: e,
        cy: t,
        rx: n,
        ry: r,
        stroke: `currentColor`,
        strokeWidth: `2`,
        strokeDasharray: `4 4`,
      }),
      (0, z.jsx)(`circle`, { cx: e, cy: t, r: `3`, fill: `currentColor` }),
    ],
  });
}
function ci(e) {
  return { x: 554 + (e % 4) * 42.5, y: 70 + Math.floor(e / 4) * 38.5 };
}
function li({ tile: e, burst: t = !1 }) {
  let { x: n, y: r } = ci(e);
  return (0, z.jsx)(`g`, {
    transform: `translate(${n} ${r})`,
    children: (0, z.jsxs)(`g`, {
      className: t ? `fx-burst fx-electric` : `fx-warning`,
      children: [
        (0, z.jsx)(`rect`, {
          x: `2`,
          y: `2`,
          width: `39`,
          height: `34`,
          rx: `3`,
          fill: `currentColor`,
          fillOpacity: `.28`,
          stroke: `currentColor`,
          strokeWidth: `2`,
          strokeDasharray: t ? void 0 : `3 3`,
        }),
        t &&
          (0, z.jsx)(`path`, {
            d: `M5 28l13-13 2 8 15-15M14 33l10-8 5 3 9-13`,
            stroke: `currentColor`,
            strokeWidth: `2`,
            strokeLinejoin: `round`,
          }),
      ],
    }),
  });
}
function ui({ event: e }) {
  switch (e.kind) {
    case `clamp`:
      return (0, z.jsxs)(`g`, {
        className: `fx-burst fx-clamp`,
        children: [
          (0, z.jsx)(`ellipse`, {
            cx: `144`,
            cy: `192`,
            rx: `29`,
            ry: `22`,
            fill: `#ffa96b`,
            opacity: `.32`,
          }),
          (0, z.jsx)(`path`, {
            className: `fx-jaw-west`,
            d: `M142 179h-12l-5 7v12l5 7h12l-6-7v-12Z`,
            fill: `#e8ba83`,
            stroke: `#6a4833`,
            strokeWidth: `2`,
          }),
          (0, z.jsx)(`path`, {
            className: `fx-jaw-east`,
            d: `M147 179h12l5 7v12l-5 7h-12l6-7v-12Z`,
            fill: `#e8ba83`,
            stroke: `#6a4833`,
            strokeWidth: `2`,
          }),
          (0, z.jsx)(`path`, {
            d: `m144 173-4-8m12 9 5-8m-7 44 3 8`,
            stroke: `#ffe4aa`,
            strokeWidth: `2`,
          }),
        ],
      });
    case `sluice`:
      return (0, z.jsxs)(`g`, {
        className: `fx-burst fx-sluice`,
        children: [
          (0, z.jsx)(`path`, {
            d: `M726 212Q687 215 660 233T569 253Q623 265 657 252T722 227Z`,
            fill: `#71d7eb`,
            opacity: `.52`,
          }),
          (0, z.jsx)(`path`, {
            className: `fx-jet-line`,
            d: `M731 211Q690 220 659 239T573 254m155-35q-30 7-60 24t-71 17`,
            stroke: `#d1faff`,
            strokeWidth: `2`,
            strokeOpacity: `.74`,
            strokeLinecap: `round`,
            strokeDasharray: `9 5 15 7`,
          }),
        ],
      });
    case `correction`:
      return (0, z.jsx)(li, { tile: e.tile ?? 5, burst: !0 });
    case `reader`:
      return (0, z.jsxs)(`g`, {
        className: `fx-burst fx-electric`,
        children: [
          (0, z.jsx)(`circle`, {
            cx: `400`,
            cy: `278`,
            r: `22`,
            fill: `#f9b365`,
            opacity: `.28`,
          }),
          (0, z.jsx)(`path`, {
            d: `M399 276l-12-8 4-4-10-5m18 20 9 2-4 5 11 8m-12-20 7-14 5 4 6-11`,
            stroke: `currentColor`,
            strokeWidth: `2.5`,
            strokeLinecap: `round`,
          }),
        ],
      });
    case `arc`:
      return (0, z.jsxs)(`g`, {
        className: `fx-burst fx-electric`,
        children: [
          (0, z.jsx)(`ellipse`, {
            cx: `751`,
            cy: `257`,
            rx: `38`,
            ry: `28`,
            fill: `currentColor`,
            opacity: `.23`,
          }),
          (0, z.jsx)(`path`, {
            d: `m753 245-13 14 12 1-25 21m14-22-12-6-11 5m30 5 12 10 8-3m-15-25 11-5 10 4`,
            stroke: `currentColor`,
            strokeWidth: `3`,
            strokeLinecap: `round`,
            strokeLinejoin: `round`,
          }),
        ],
      });
    case `spillway`:
      return (0, z.jsxs)(`g`, {
        className: `fx-burst fx-sluice`,
        children: [
          (0, z.jsx)(`path`, {
            d: `M125 126Q245 109 352 127M448 126Q556 146 674 123`,
            stroke: `#83e0f2`,
            strokeWidth: `24`,
            opacity: `.45`,
            strokeLinecap: `round`,
          }),
          (0, z.jsx)(`path`, {
            className: `fx-jet-line`,
            d: `M110 122Q220 108 357 127M440 127Q552 147 700 120m-573 15q95-16 188-3m176 2q88 9 170-4`,
            stroke: `#d1faff`,
            strokeWidth: `4`,
            strokeLinecap: `round`,
            strokeDasharray: `18 12`,
          }),
        ],
      });
  }
}
function di({ map: e, run: t, image: n }) {
  let r = (0, h.useId)(),
    [i, a] = (0, h.useState)(),
    { kind: o, at: s, tile: c } = t.visualEvent ?? {};
  (0, h.useEffect)(() => {
    let e = s === void 0 ? ai : Date.now() - s;
    if (!o || s === void 0 || e < 0 || e >= ai) {
      a(void 0);
      return;
    }
    a({ kind: o, at: s, tile: c });
    let t = window.setTimeout(() => a(void 0), ai - e);
    return () => window.clearTimeout(t);
  }, [o, s, c]);
  let l = or(t, e),
    u = t.finale,
    d = u.status === `running` || u.status === `spillway`,
    f = [350, 204, 157, 110, 0][l],
    p = e === `01` ? $r : e === `02` ? ei : ni,
    m = (e) => `url(#${r}-${e})`,
    g = (t.defenseWoken || u.sentinel) && !t.sentinelDown;
  return (0, z.jsxs)(`svg`, {
    className: `map-effects`,
    "data-alert": t.alert,
    "data-water-level": l,
    viewBox: `0 0 800 500`,
    preserveAspectRatio: `none`,
    fill: `none`,
    "aria-hidden": `true`,
    children: [
      (0, z.jsxs)(`defs`, {
        children: [
          (0, z.jsxs)(`radialGradient`, {
            id: r + `-lamp`,
            children: [
              (0, z.jsx)(`stop`, {
                stopColor: `var(--fx-core)`,
                stopOpacity: `.94`,
              }),
              (0, z.jsx)(`stop`, {
                offset: `.31`,
                stopColor: `var(--fx-color)`,
                stopOpacity: `.77`,
              }),
              (0, z.jsx)(`stop`, {
                offset: `1`,
                stopColor: `var(--fx-color)`,
                stopOpacity: `0`,
              }),
            ],
          }),
          (0, z.jsxs)(`pattern`, {
            id: r + `-ripples`,
            width: `98`,
            height: `32`,
            patternUnits: `userSpaceOnUse`,
            patternTransform: `rotate(-6)`,
            children: [
              (0, z.jsx)(`path`, {
                d: `M-12 9Q6 3 24 9T60 9m10 0q14-5 28-1M9 22q17-6 34-1t38 1m-12 7q10-3 21-2`,
                stroke: `#a0edf2`,
                strokeWidth: `1`,
                opacity: `.47`,
                strokeLinecap: `round`,
              }),
              (0, z.jsx)(`path`, {
                d: `M-10 16Q12 11 37 17T85 17m-44 13q14-4 29-1`,
                stroke: `#32899d`,
                strokeWidth: `1.6`,
                opacity: `.48`,
              }),
            ],
          }),
          (0, z.jsxs)(`linearGradient`, {
            id: r + `-flood`,
            x2: `0`,
            y2: `1`,
            gradientUnits: `objectBoundingBox`,
            children: [
              (0, z.jsx)(`stop`, { stopColor: `#258e9c`, stopOpacity: `.48` }),
              (0, z.jsx)(`stop`, {
                offset: `1`,
                stopColor: `#14647b`,
                stopOpacity: `.64`,
              }),
            ],
          }),
          (0, z.jsx)(`clipPath`, {
            id: r + `-water`,
            children: (0, z.jsx)(`path`, { d: p, clipRule: `evenodd` }),
          }),
          (0, z.jsx)(`clipPath`, {
            id: r + `-ravine-rise`,
            children: (0, z.jsx)(`path`, { d: ti }),
          }),
          (0, z.jsx)(`clipPath`, {
            id: r + `-well`,
            children: (0, z.jsx)(`ellipse`, {
              cx: `627`,
              cy: `174`,
              rx: `61`,
              ry: `55`,
            }),
          }),
          (0, z.jsx)(`clipPath`, {
            id: r + `-floor`,
            children: (0, z.jsx)(`path`, { d: ri }),
          }),
        ],
      }),
      (0, z.jsxs)(`g`, {
        clipPath: m(`water`),
        className: e === `03` && d ? `fx-water fast` : `fx-water`,
        children: [
          (0, z.jsx)(`rect`, {
            width: `800`,
            height: `500`,
            fill: `#147480`,
            opacity: e === `03` && d ? `.24` : `.13`,
          }),
          (0, z.jsx)(`rect`, {
            className: `fx-current`,
            x: `-104`,
            width: `1010`,
            height: `500`,
            fill: m(`ripples`),
          }),
        ],
      }),
      e === `01` &&
        (0, z.jsxs)(`g`, {
          clipPath: m(`well`),
          children: [
            (0, z.jsx)(`rect`, {
              x: `561`,
              y: `115`,
              width: `132`,
              height: `116`,
              fill: `#5c5041`,
              opacity: (0.48 * (4 - l)) / 4,
              className: `fx-well-bed`,
            }),
            (0, z.jsxs)(`g`, {
              className: `fx-waterline`,
              style: { transform: `translateY(${91 - l * 22.75}px)` },
              children: [
                (0, z.jsx)(`path`, {
                  d: `M550 116q16-4 34 0t34 0 34 0 34 0 25 0v132H550Z`,
                  fill: `#107483`,
                  fillOpacity: `.35`,
                  stroke: `#8cdce2`,
                  strokeWidth: `1.3`,
                  strokeOpacity: `.56`,
                }),
                (0, z.jsx)(`rect`, {
                  x: `550`,
                  y: `118`,
                  width: `164`,
                  height: `129`,
                  fill: m(`ripples`),
                  opacity: `.47`,
                }),
                (0, z.jsx)(`path`, {
                  className: `fx-crest`,
                  d: `M549 119q17-4 34 0t34 0 34 0 34 0 33 0`,
                }),
              ],
            }),
          ],
        }),
      e === `02` &&
        (0, z.jsx)(`g`, {
          clipPath: m(`ravine-rise`),
          children: (0, z.jsxs)(`g`, {
            className: `fx-waterline`,
            style: { transform: `translateY(${[245, 178, 128, 71, 8][l]}px)` },
            children: [
              (0, z.jsx)(`path`, {
                d: `M199 257q19-5 38 0t38 0 38 0 38 0 38 0 38 0 38 0 38 0 25 0v255H199Z`,
                fill: m(`flood`),
                stroke: `#88d4e0`,
                strokeWidth: `1.4`,
              }),
              (0, z.jsx)(`rect`, {
                className: `fx-current`,
                x: `94`,
                y: `261`,
                width: `450`,
                height: `252`,
                fill: m(`ripples`),
                opacity: `.45`,
              }),
              (0, z.jsx)(`path`, {
                className: `fx-crest`,
                d: `M198 260q19-5 38 0t38 0 38 0 38 0 38 0 38 0 38 0 38 0 28 0`,
              }),
            ],
          }),
        }),
      e === `03` &&
        (0, z.jsx)(`g`, {
          clipPath: m(`floor`),
          children: (0, z.jsxs)(`g`, {
            className: `fx-waterline`,
            style: { transform: `translateY(${f}px)` },
            children: [
              (0, z.jsx)(`path`, {
                d: `M190 168q20-7 40 0t40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 26 0v325H190Z`,
                fill: m(`flood`),
                stroke: `#93e5e7`,
                strokeWidth: `2`,
                strokeOpacity: `.67`,
              }),
              (0, z.jsx)(`rect`, {
                className: `fx-current`,
                x: `92`,
                y: `171`,
                width: `620`,
                height: `328`,
                fill: m(`ripples`),
                opacity: `.5`,
              }),
              (0, z.jsx)(`path`, {
                className: `fx-crest`,
                d: `M190 171q20-7 40 0t40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 26 0`,
              }),
            ],
          }),
        }),
      (0, z.jsx)(Zr, { map: e, run: t, image: n }),
      (0, z.jsxs)(`g`, {
        className: `fx-lamps`,
        children: [
          (0, z.jsx)(`rect`, {
            width: `800`,
            height: `500`,
            fill: `var(--fx-color)`,
            opacity: `.047`,
          }),
          Qr[e].map(([e, t, n, r]) =>
            (0, z.jsx)(
              `ellipse`,
              { cx: e, cy: t, rx: n, ry: r, fill: m(`lamp`) },
              e + `:` + t,
            ),
          ),
          e === `03` &&
            (0, z.jsxs)(`g`, {
              children: [
                (0, z.jsx)(`path`, {
                  d: `M326 78C324 38 356 7 399 7c42 0 74 30 73 71`,
                  stroke: `var(--fx-color)`,
                  strokeWidth: u.latched ? 11 : 7,
                  opacity: `.32`,
                }),
                (0, z.jsx)(`path`, {
                  d: `M326 78C324 38 356 7 399 7c42 0 74 30 73 71`,
                  stroke: `var(--fx-core)`,
                  strokeWidth: u.latched ? 5 : 3.5,
                  strokeDasharray: `12 4`,
                }),
              ],
            }),
        ],
      }),
      e === `01` &&
        (0, z.jsxs)(z.Fragment, {
          children: [
            t.traps.A1 === `warning` &&
              (0, z.jsx)(si, { x: 144, y: 192, rx: 21, ry: 15 }),
            t.traps.A2 === `warning` &&
              (0, z.jsx)(si, { x: 729, y: 202, rx: 17, ry: 14 }),
          ],
        }),
      e === `02` &&
        t.traps.B2 === `warning` &&
        (0, z.jsx)(li, { tile: t.correctionTile }),
      e === `03` &&
        (0, z.jsxs)(z.Fragment, {
          children: [
            lr(t) && (0, z.jsx)(si, { x: 753, y: 245, rx: 17, ry: 14 }),
            g && (0, z.jsx)(si, { x: 557, y: 410, rx: 24, ry: 15 }),
            t.shutter &&
              (0, z.jsx)(`path`, {
                d: `M394 274h13v10h-13z`,
                fill: `#4d4440`,
                stroke: `#ca9378`,
                strokeWidth: `1.5`,
              }),
            d &&
              (0, z.jsx)(`g`, {
                className: `fx-spray`,
                stroke: `#abedf1`,
                strokeWidth: `1.4`,
                strokeLinecap: `round`,
                children: (0, z.jsx)(`path`, {
                  d: `M357 144l-11 9m16-10-4 15m-3-19-18 2m108 3 11 9m-16-10 4 15m3-19 18 2M275 299l-12 4m10 2-5 8m260-14 12 4m-10 2 5 8`,
                }),
              }),
          ],
        }),
      i &&
        ii[i.kind] === e &&
        (0, z.jsx)(ui, { event: i }, `${i.kind}-${i.at}`),
    ],
  });
}
var fi = { inlet: `River inlet`, vent: `Air vent`, turbine: `Turbine valve` };
function mi({ map: e, run: t, dispatch: n, effects: r }) {
  if(e==="02")return null;
  const s = ar(t);
  return (0, z.jsxs)(`section`, {
    className: `workbench-controls`,
    "aria-label": `Map animation controls`,
    children: [
      !r &&
        (0, z.jsx)(`p`, {
          className: `workbench-help`,
          children: `Turn on Effects above the map to see the animations.`,
        }),
      e === `01` &&
        (0, z.jsxs)(z.Fragment, {
          children: [
            (0, z.jsxs)(`div`, {
              className: `workbench-row`,
              children: [
                (0, z.jsxs)(V, {
                  children: [(0, z.jsx)(De, { size: 14 }), ` Valves`],
                }),
                qn.map((e) =>
                  (0, z.jsxs)(
                    B,
                    {
                      small: !0,
                      "aria-pressed": t.valves[e],
                      onClick: () => n({ type: `turn-valve`, valve: e }),
                      children: [fi[e], ` · `, t.valves[e] ? `Open` : `Closed`],
                    },
                    e,
                  ),
                ),
              ],
            }),
            (0, z.jsxs)(`div`, {
              className: `workbench-row`,
              children: [
                (0, z.jsx)(V, { children: `Dock walkway` }),
                (0, z.jsx)(B, {
                  small: !0,
                  look: s ? `secondary` : `danger`,
                  onClick: () => n({ type: `walkway`, folded: !s }),
                  children: s ? `Restore walkway` : `Fold walkway`,
                }),
                (0, z.jsx)(`span`, {
                  className: `workbench-help`,
                  children: `The dock challenge also folds it at two failures.`,
                }),
              ],
            }),
          ],
        }),
      e === `03` &&
        (0, z.jsxs)(`div`, {
          className: `workbench-row`,
          children: [
            (0, z.jsxs)(V, {
              children: [(0, z.jsx)(ae, { size: 14 }), ` Power annex`],
            }),
            (0, z.jsx)(B, {
              small: !0,
              onClick: () => n({ type: `hatch`, open: !t.hatchOpen }),
              children: t.hatchOpen ? `Close trapdoor` : `Open trapdoor`,
            }),
            (0, z.jsx)(`span`, {
              className: `workbench-help`,
              children: `Southeast maintenance hatch`,
            }),
          ],
        }),
    ],
  });
}
function hi({ map: e, fog: t, brush: n, setBrush: r, dispatch: i, style, updateStyle }) {
  let [a, o] = (0, h.useState)(!1);
  return (0, z.jsxs)(`section`, {
    className: `workbench-controls`,
    "aria-label": `Fog of war tools`,
    children: [
      (0, z.jsxs)(`div`, {
        className: `workbench-row`,
        children: [
          (0, z.jsxs)(V, {
            children: [(0, z.jsx)(se, { size: 14 }), ` Eraser`],
          }),
          (0, z.jsxs)(`label`, {
            className: `water-mode`,
            children: [
              (0, z.jsx)(`span`, {
                className: `sr-only`,
                children: `Fog brush size`,
              }),
              (0, z.jsxs)(`select`, {
                value: n,
                onChange: (e) => r(Number(e.target.value)),
                children: [
                  (0, z.jsx)(`option`, {
                    value: `32`,
                    children: `Small brush`,
                  }),
                  (0, z.jsx)(`option`, {
                    value: `64`,
                    children: `Medium brush`,
                  }),
                  (0, z.jsx)(`option`, {
                    value: `116`,
                    children: `Large brush`,
                  }),
                ],
              }),
            ],
          }),
          (0, z.jsxs)(B, {
            small: !0,
            disabled: !t?.strokes.length,
            onClick: () => i({ type: `fog`, map: e, edit: `undo` }),
            children: [(0, z.jsx)(Ce, { size: 14 }), ` Undo stroke`],
          }),
          (0, z.jsx)(B, {
            small: !0,
            "aria-pressed": !!t?.enabled,
            onClick: () => {
              (o(!1),
                i({
                  type: `fog`,
                  map: e,
                  edit: t?.enabled ? `hide` : `enable`,
                }));
            },
            children: t?.enabled ? `Hide fog` : `Show fog`,
          }),
          a
            ? (0, z.jsxs)(z.Fragment, {
                children: [
                  (0, z.jsx)(B, {
                    small: !0,
                    look: `danger`,
                    onClick: () => {
                      (i({ type: `fog`, map: e, edit: `cover` }), o(!1));
                    },
                    children: `Cover all again`,
                  }),
                  (0, z.jsx)(B, {
                    small: !0,
                    look: `ghost`,
                    onClick: () => o(!1),
                    children: `Cancel`,
                  }),
                ],
              })
            : (0, z.jsx)(B, {
                small: !0,
                disabled: !t?.strokes.length,
                onClick: () => o(!0),
                children: `Cover all`,
              }),
        ],
      }),
      z.jsx(PenOptions,{style,update:updateStyle,eraser:true}),
      (0, z.jsx)(`p`, {
        className: `workbench-help`,
        children:t?.enabled
          ? "Reveal with Apple Pencil, touch, or mouse. The Player Display updates when you lift."
          : "Show fog to resume revealing this map.",
      }),
    ],
  });
}
function gi({stroke}) {
  return z.jsx(Ri,{stroke,color:"#000"});
}
function _i(e, { clientX: t, clientY: n }) {
  return [
    Math.round(Math.max(0, Math.min(800, ((t - e.left) * 800) / e.width))),
    Math.round(Math.max(0, Math.min(500, ((n - e.top) * 500) / e.height))),
  ];
}
function vi({ fog: e, edit: n, scope }) {
  let r = (0, h.useId)(),
    [i, a] = (0, h.useState)(),
    o = (0, h.useRef)(null),
    s = !!n;
  function c(e) {
    let t = o.current;
    if (t?.pointer !== e.pointerId) return;
    let n = e.currentTarget.getBoundingClientRect(),
      r = e.nativeEvent.getCoalescedEvents?.(),
      i = t.stroke.points;
    for (let t of r?.length ? r : [e]) {
      let e = _i(n, t),
        [r, a] = i[i.length - 1];
      Math.hypot(e[0] - r, e[1] - a) < 2 ||
        (i.length < 500 ? i.push(e) : (i[i.length - 1] = e));
    }
    a({ ...t.stroke, points: [...i] });
  }
  function l(e, t) {
    let r = o.current;
    r?.pointer === e.pointerId &&
      (t && (c(e), n?.erase(r.stroke)),
      (o.current = null),
      a(void 0),
      e.currentTarget.hasPointerCapture(e.pointerId) &&
        e.currentTarget.releasePointerCapture(e.pointerId));
  }
  return (0, z.jsxs)(`svg`, {
    className: `map-fog${s ? ` map-fog-editing` : ``}`,
    viewBox: `0 0 800 500`,
    preserveAspectRatio: `none`,
    "aria-hidden": `true`,
    onPointerDown: (e) => {
      if (!s || !n || o.current || e.button !== 0) return;
      e.preventDefault();
      let t = {
        size: n.brush,
        ...n.style,
        points: [_i(e.currentTarget.getBoundingClientRect(), e)],
      };
      ((o.current = { pointer: e.pointerId, stroke: t }),
        e.currentTarget.setPointerCapture(e.pointerId),
        a({ ...t, points: [...t.points] }));
    },
    onPointerMove: c,
    onPointerUp: (e) => l(e, !0),
    onPointerCancel: (e) => l(e, !1),
    onLostPointerCapture: (e) => l(e, !1),
    children: [
      (0, z.jsx)(`defs`, {
        children: (0, z.jsxs)(`mask`, {
          id: r,
          x: `0`,
          y: `0`,
          width: `800`,
          height: `500`,
          maskUnits: `userSpaceOnUse`,
          maskContentUnits: `userSpaceOnUse`,
          children: [
            z.jsx(MaskHistory,{scope,mode:"fog",marks:e.strokes}),
            s && i && (0, z.jsx)(gi, { stroke: i }),
          ],
        }),
      }),
      z.jsx("g",{mask:"url(#"+r+")",opacity:.68,children:
        z.jsx("foreignObject",{width:800,height:500,children:z.jsx("div",{className:"and-fog-bank"})}),
      }),
      s &&
        (0, z.jsx)(`rect`, {
          width: `800`,
          height: `500`,
          fill: `transparent`,
          pointerEvents: `all`,
        }),
    ],
  });
}
var bi = `ether-city/workshop/v1`,
  xi = {
    light: `Light source`,
    water: `Rising water`,
    valve: `Turning valve`,
    hatch: `Trapdoor`,
    walkway: `Folding walkway`,
    token: `Image token`,
    rotation: `Rotation`,
    fire: `Fire brush`,
    smoke: `Smoke brush`,
    nanoswarm: "Nanoswarm brush",
    gas: "Gas brush",
  },
  Si = {
    light: `Campaign lights`,
    water: `Campaign water`,
    mechanisms: `Campaign mechanisms`,
    traps: `Campaign traps`,
  },
  Ci = [
    [`water`, `calm-current`, `Calm current`],
    [`water`, `rushing-water`, `Rushing water`],
    [`fire`, `campfire`, `Campfire flames`],
    [`fire`, `hot-embers`, `Hot embers`],
    [`smoke`, `drifting-smoke`, `Drifting smoke`],
    [`smoke`, `heavy-smoke`, `Heavy smoke`],
    ["nanoswarm", "fog-bank", "Red fog"],
    ["gas", "fog-bank", "Green fog"],
    [`water`, `calm-current`, `Calm current (animated GIF)`, true],
    [`water`, `rushing-water`, `Rushing water (animated GIF)`, true],
    [`fire`, `campfire`, `Campfire (animated GIF)`, true],
    [`fire`, `hot-embers`, `Hot embers (animated GIF)`, true],
    [`smoke`, `drifting-smoke`, `Drifting smoke (animated GIF)`, true],
    [`smoke`, `heavy-smoke`, `Heavy smoke (animated GIF)`, true],
  ].map(([e, t, n, gif]) => ({
    id: t === "fog-bank" ? e + "-fog" : gif ? t + "-gif" : t,
    name: n,
    brush: e,
    url: `/workshop/` + t + (gif ? ".gif" : e === "water" || t === "fog-bank" ? ".webp" : "-texture.webp"),
    width: t === "fog-bank" ? 512 : 184,
    height: t === "fog-bank" ? 320 : 184,
  })),
  wi = (e) => Object.hasOwn(brushNames,e),
  Ti = (e) => e === `token` || e === `rotation`,
  Ei = () => ({
    version: 1,
    campaigns: [],
    assets: [],
    originals: {},
    display: null,
  });
function Oi(e = `Untitled map`, t = crypto.randomUUID()) {
  return {
    id: t,
    title: e,
    asset: ``,
    notes: ``,
    effects: [],
    fog: { enabled: !1, strokes: [] },
    stock: { light: !0, water: !0, mechanisms: !0, traps: !0 },
    grid: !1,
  };
}
function ki(e) {
  let t = e === `water` ? 32 : e === `light` ? 12 : 16;
  return {
    id: crypto.randomUUID(),
    kind: e,
    name: xi[e],
    x: e === "light" ? 50 : 42,
    y: e === "light" ? 50 : 42,
    ...(e === "light" ? {lighting:{...defaultLighting}} : {}),
    width: t,
    height: t,
    color:
      e === `light`
        ? `#52c7ff`
        : e === `fire`
          ? `#ff7436`
          : e === `smoke`
            ? `#9ba5a8`
            : brushColors[e] ?? `#339ca9`,
    seconds: 2.8,
    on: e === `light` || wi(e) || Ti(e),
    level: 4,
    follow: !1,
    asset: Ci.find((t) => t.brush === e)?.id ?? ``,
    strokes: [],
  };
}
var Ai = /\.(png|jpe?g|webp|gif)$/i;
function H() {
  return new Promise((e, t) => {
    let n = indexedDB.open(`ether-city-image-assets`, 1);
    ((n.onupgradeneeded = () => n.result.createObjectStore(`images`)),
      (n.onsuccess = () => e(n.result)),
      (n.onerror = () => t(n.error)));
  });
}
async function U(e) {
  if (!Ai.test(e.name) || e.size > 40 * 1024 * 1024)
    throw Error(`${e.name}: choose a PNG, JPG, WebP, or GIF up to 40 MB.`);
  let t = await createImageBitmap(e),
    n = {
      id: crypto.randomUUID(),
      name: e.name,
      width: t.width,
      height: t.height,
    };
  t.close();
  let r = await H();
  try {
    return (
      await new Promise((t, i) => {
        let a = r.transaction(`images`, `readwrite`);
        (a.objectStore(`images`).put(e, n.id),
          (a.oncomplete = () => t()),
          (a.onabort = () => i(a.error)),
          (a.onerror = () => i(a.error)));
      }),
      n
    );
  } finally {
    r.close();
  }
}
async function ji(e) {
  let t = await H();
  try {
    return await new Promise((n, r) => {
      let i = t.transaction(`images`).objectStore(`images`).get(e);
      ((i.onsuccess = () => n(i.result)), (i.onerror = () => r(i.error)));
    });
  } finally {
    t.close();
  }
}
function Mi(e) {
  let t = Ci.find((t) => t.id === e),
    [n, r] = (0, h.useState)();
  return (
    (0, h.useEffect)(() => {
      if (!e || t) return;
      let n = !1,
        i;
      return (
        ji(e)
          .then((t) => {
            !t || n || ((i = URL.createObjectURL(t)), r({ id: e, url: i }));
          })
          .catch(() => {
            n || r(void 0);
          }),
        () => {
          ((n = !0), i && URL.revokeObjectURL(i));
        }
      );
    }, [e, t]),
    t?.url ?? (n?.id === e ? n.url : void 0)
  );
}
var Ni = (0, h.createContext)(null);
function Pi(e, override) {
  let t = (0, h.useContext)(Ni),
    n = override === undefined ? t?.originals[e] : override,
    r = t?.assets.find((e) => e.id === n?.asset);
  return { board: n, asset: r, image: Mi(r?.id ?? ``) };
}
function Fi({ effect: e, alert: t, image: n, scope, waterLevel, preview }) {
  let r = Mi(e.asset),
    a = e.follow ? waterLevel : e.level,
    o = e.kind === `walkway` || e.kind === `hatch`,
    s = e.seconds * (e.kind === `water` ? [1.55, 1.25, 1, 0.7, 0.43][t] : 1),
    c = {
      left: e.x + `%`,
      top: e.y + `%`,
      width: e.width + `%`,
      height: e.height + `%`,
      "--effect-color": e.color,
      "--effect-time": s + `s`,
      "--water-offset": (e.on ? (4 - a) * 25 : 100) + `%`,
      "--effect-foam": [0.15, 0.25, 0.4, 0.6, 0.8][t],
    },
    l =
      n && o
        ? {
            backgroundImage: `url("${n}")`,
            backgroundSize: `${1e4 / e.width}% ${1e4 / e.height}%`,
            backgroundPosition: `${(e.x * 100) / Math.max(1, 100 - e.width)}% ${(e.y * 100) / Math.max(1, 100 - e.height)}%`,
          }
        : void 0,
    u = wi(e.kind),
    d = z.jsx(BrushTexture,{kind:e.kind,url:r});
  if (e.kind==="light")return z.jsx(LightSource,{effect:e,alert:t,waterLevel});
  const showBrush=brushIsVisible(e,t)||(preview&&e.on);
  if (u && e.strokes.some(stroke=>!stroke.eraseId)) {
    if(!showBrush)return null;
    return z.jsx("svg",{className:"studio-painted",viewBox:"0 0 800 500",preserveAspectRatio:"none","aria-hidden":true,
      "data-brush":e.kind,"data-min-alert":brushAlertLevel(e),
      children:z.jsx(PaintedContent,{effect:e,scope,style:c,texture:d})});
  }
  if (brushCanFollowAlert(e.kind)&&!showBrush)return null;
  return (0, z.jsxs)(`div`, {
    className: `studio-effect studio-${e.kind}`,
    "data-on": e.on,
    style: c,
    children: [
      u && d,
      e.kind === `valve` &&
        (0, z.jsxs)(`svg`, {
          viewBox: `0 0 100 100`,
          fill: `none`,
          "aria-hidden": `true`,
          children: [
            (0, z.jsx)(`circle`, {
              cx: `50`,
              cy: `50`,
              r: `37`,
              fill: `#2e2823`,
              fillOpacity: `.84`,
              stroke: `#ab8159`,
              strokeWidth: `5`,
            }),
            (0, z.jsxs)(`g`, {
              className: `studio-wheel`,
              children: [
                (0, z.jsx)(`circle`, {
                  cx: `50`,
                  cy: `50`,
                  r: `30`,
                  stroke: `#e5b981`,
                  strokeWidth: `6`,
                }),
                (0, z.jsx)(`path`, {
                  d: `M50 20v30l26 15m-26-15L24 65`,
                  stroke: `#e5b981`,
                  strokeWidth: `6`,
                  strokeLinecap: `round`,
                }),
                (0, z.jsx)(`path`, {
                  d: `M42 21q8-3 16 0`,
                  stroke: `#ffedc1`,
                  strokeWidth: `7`,
                  strokeLinecap: `round`,
                }),
              ],
            }),
          ],
        }),
      o &&
        (0, z.jsxs)(z.Fragment, {
          children: [
            (0, z.jsx)(`div`, { className: `studio-void` }),
            (0, z.jsx)(`div`, { className: `studio-panel-art`, style: l }),
          ],
        }),
      Ti(e.kind) &&
        r &&
        (e.kind === `rotation` || e.on) &&
        (0, z.jsx)(`img`, { src: r, alt: ``, draggable: !1 }),
    ],
  });
}
const floodStages = [1, 2, 3, 4];
const hasFloodZones = board => floodStages.some(level => board?.floodZones?.[level]?.some(mark=>!maskMarkIsErase("flood",mark)));

function floodLayerOpacity(board, level) {
  const value=board.floodOpacity?.[level];
  if(Number.isFinite(value))return Math.max(0,Math.min(1,value));
  return board.floodZones?.[level]?.some(Array.isArray)?1:.7;
}
const polygonPoints = points => points.map(point => point.join(",")).join(" ");
const hasOutline = points => points.length >= 3 && Math.abs(points.reduce((sum, [x, y], index) => {
  const [nextX, nextY] = points[(index + 1) % points.length];
  return sum + x * nextY - y * nextX;
}, 0)) >= 30;

function FloodZones({board, level, alert}) {
  const id = h.useId();
  if (!hasFloodZones(board)) return null;
  const cumulative=board.floodCumulative!==false;
  const paintedStages=floodStages.filter(stage=>board.floodZones[stage]?.some(mark=>!maskMarkIsErase("flood",mark)));
  return z.jsxs("svg", {
    className:"and-flood", "data-level":level, "data-alert":alert,
    viewBox:"0 0 800 500", preserveAspectRatio:"none", "aria-hidden":true,
    children:[
      z.jsxs("defs", {children:[
        z.jsxs("linearGradient", {id:id+"-depth",x2:"0",y2:"1",children:[
          z.jsx("stop",{stopColor:"#42bde9",stopOpacity:".55"}),
          z.jsx("stop",{offset:"1",stopColor:"#073654",stopOpacity:".77"}),
        ]}),
        z.jsx("pattern", {id:id+"-ripples",width:96,height:32,patternUnits:"userSpaceOnUse",
          children:z.jsx("path",{d:"M-12 8Q0 2 12 8T36 8T60 8M37 24Q50 18 63 24T89 24",
            fill:"none",stroke:"#b4faff",strokeWidth:1.4,opacity:.6})
        }),
        paintedStages.flatMap(stage=>[
          z.jsx("mask",{id:id+"-raw-"+stage,maskUnits:"userSpaceOnUse",x:0,y:0,width:800,height:500,
            children:z.jsx(MaskHistory,{scope:board.id+"/"+stage,mode:"flood",marks:board.floodZones[stage]}),
          },"raw-"+stage),
          z.jsxs("mask",{id:id+"-"+stage,maskUnits:"userSpaceOnUse",x:0,y:0,width:800,height:500,children:[
            z.jsx("rect",{width:800,height:500,fill:"white",mask:"url(#"+id+"-raw-"+stage+")"}),
            ...(cumulative?paintedStages.filter(earlier=>earlier<stage).map(earlier=>
              z.jsx("rect",{width:800,height:500,fill:"black",opacity:floodLayerOpacity(board,earlier),
                mask:"url(#"+id+"-raw-"+earlier+")"},earlier)):[]),
          ]},stage),
        ]),
      ]}),
      paintedStages.map(stage=>
        z.jsx("g",{mask:"url(#"+id+"-"+stage+")",children:z.jsxs("g",{
          className:"and-flood-fill", "data-wet":cumulative?stage<=level:stage===level,
          "data-stage":stage,style:{"--flood-opacity":floodLayerOpacity(board,stage)},children:[
            z.jsx("rect",{width:800,height:500,fill:"url(#"+id+"-depth)"}),
            z.jsx("foreignObject",{width:800,height:500,children:z.jsx("div",{className:"and-flood-current"})}),
            z.jsx("rect",{className:"and-flood-ripples",x:-96,width:992,height:500,fill:"url(#"+id+"-ripples)"}),
            z.jsx("path",{d:"M0 2H800",stroke:"#aaf4ff",strokeWidth:2,opacity:.8}),
          ],
        })},stage)),
    ],
  });
}

function WaterLevelControls({water, onChange}) {
  if(!water)return null;
  const {mode,level,story,preview,change}=water;
  function setMode(value) {
    change(value);
    onChange();
  }
  return z.jsxs("div",{className:"workbench-row and-water-level",children:[
    z.jsxs("label",{className:"water-mode",children:[
      z.jsx("span",{children:preview?"Water preview level":"Water level"}),
      z.jsx("select",{value:mode,onChange:event=>{
        const value=event.target.value;
        setMode(value==="story"||value==="alert"?value:Number(value));
      },children:[
        story&&z.jsx("option",{value:"story",children:"Story events"}),
        z.jsx("option",{value:"alert",children:preview?"Follow Preview Alert":"Follow Alert"}),
        ...Jn.map(stage=>z.jsx("option",{value:stage,children:stage===0?"Level 0 · Dry":"Level "+stage},stage)),
      ]}),
    ]}),
    z.jsx(B,{small:true,disabled:level===0,onClick:()=>setMode(level-1),children:"Lower water"}),
    z.jsx(B,{small:true,disabled:level===4,onClick:()=>setMode(level+1),children:"Raise water"}),
    z.jsx("span",{className:"workbench-readout mono",role:"status",children:(preview?"Preview ":"Live ")+"level "+level+"/4"}),
  ]});
}

function BrushSizeControl({size,setSize,eraser=false}) {
  const name=eraser?"Eraser size":"Brush size";
  return z.jsxs("label",{className:"water-mode",children:[
    z.jsx("span",{className:"sr-only",children:name}),
    z.jsx("select",{value:size,onChange:event=>setSize(Number(event.target.value)),children:
      [[28,"Small"],[60,"Medium"],[112,"Large"]].map(([value,label])=>
        z.jsx("option",{value,children:label+(eraser?" eraser":" brush")},value))}),
  ]});
}

function WaterAreaControls({board,level,size,setSize,style,updateStyle,erasing,toggleErase,undo,save,area,preview,togglePreview,updateBoard}) {
  const marks=board.floodZones?.[level]??[];
  const opacity=floodLayerOpacity(board,level);
  const cumulative=board.floodCumulative!==false;
  return z.jsxs("div",{className:"and-water-area",children:[
    z.jsxs("div",{className:"workbench-row",children:[
      z.jsx(V,{children:"Level "+level+" area"}),
      z.jsx(BrushSizeControl,{size,setSize,eraser:erasing}),
      z.jsx(B,{small:true,"aria-pressed":erasing,disabled:!erasing&&!marks.length,onClick:toggleErase,children:"Erase level area"}),
      z.jsx(B,{small:true,disabled:!marks.length,onClick:undo,children:"Undo level edit"}),
      z.jsx(B,{small:true,"aria-pressed":preview,onClick:togglePreview,children:"Preview drawing level"}),
    ]}),
    z.jsxs("div",{className:"and-water-style",children:[
      z.jsx(PenOptions,{style,update:updateStyle,eraser:erasing,showSoftness:true}),
      z.jsxs("label",{className:"and-water-opacity",children:[
        z.jsx("span",{children:"Layer opacity"}),
        z.jsx("input",{type:"range","aria-label":"Water layer opacity",min:0,max:100,step:5,
          value:Math.round(opacity*100),onChange:event=>{
            const next=event.target.valueAsNumber/100;
            updateBoard(current=>({...current,floodOpacity:{...current.floodOpacity,[level]:next}}));
          }}),
        z.jsx("output",{children:Math.round(opacity*100)+"%"}),
      ]}),
    ]}),
    z.jsxs("div",{className:"workbench-row",children:[
      z.jsxs("label",{className:"and-check",children:[
        z.jsx("input",{type:"checkbox",checked:cumulative,onChange:event=>{
          const next=event.target.checked;
          updateBoard(current=>({...current,floodCumulative:next}));
        }}),
        "Keep lower levels wet",
      ]}),
      !erasing&&z.jsx(AreaBrushControls,{area,style,save}),
    ]}),
    z.jsx("p",{className:"workbench-help",children:erasing
      ?"Erase from level "+level+". Other levels keep their own drawings."
      :area.points?"Trace the perimeter or tap its corners, then apply the area."
      :"Brush or fill an area for this level. "+(preview?"Only the DM is previewing this level.":"Players see it when the live level reaches it.")}),
  ]});
}

function WaterDeck({water,onLiveLevelChange,level,setLevel,canDraw,close,brush,areaTools}) {
  return z.jsxs("section",{className:"workbench-controls and-live-deck and-water-deck","aria-label":"Water tools",children:[
    z.jsx(WaterLevelControls,{water,onChange:onLiveLevelChange}),
    z.jsxs("div",{className:"workbench-row and-water-target",children:[
      z.jsxs("label",{className:"water-mode",children:[
        z.jsx("span",{children:"Draw water for"}),
        z.jsx("select",{value:level,disabled:!canDraw,onChange:event=>setLevel(Number(event.target.value)),children:[
          z.jsx("option",{value:0,children:"Free paint · any level"}),
          ...floodStages.map(stage=>z.jsx("option",{value:stage,children:"Level "+stage},stage)),
        ]}),
      ]}),
      z.jsx(B,{small:true,look:"ghost",onClick:close,children:"Done"}),
    ]}),
    canDraw?(level>0?areaTools:brush):z.jsx("p",{className:"workbench-help",children:"Add map artwork in Map Editor to draw water areas."}),
  ]});
}

function AlertBrushControl({minAlert,change}) {
  return z.jsxs("label",{className:"water-mode and-alert-brush",children:[
    z.jsx("span",{children:"Show from"}),
    z.jsx("select",{"aria-label":"Effect Alert threshold",value:minAlert,onChange:event=>change(Number(event.target.value)),children:[
      z.jsx("option",{value:0,children:"Always visible"}),
      ...floodStages.map(stage=>z.jsx("option",{value:stage,children:"Alert "+stage+"+"},stage)),
    ]}),
  ]});
}


function Ii({ board: e, alert: t, image: n, waterLevel = t, floodPreview, previewEffectId }) {
  return (0, z.jsx)(`div`, {
    className: `studio-layers`,
    "aria-hidden": `true`,
    children: [
      z.jsx(FloodZones,{board:e,level:floodPreview??waterLevel,alert:t},"flood-zones"),
      ...e.effects.map(effect=>z.jsx(Fi,{effect,alert:t,image:n,waterLevel,scope:e.id+"/"+effect.id,
        preview:effect.id===previewEffectId},effect.id)),
    ],
  });
}
function Li({board,image,ratio,alert,waterLevel=alert,player=false,overlay,fogEdit,campaignPreview,effects=true,floodPreview,previewEffectId}) {
  return z.jsxs("div",{
    className:"studio-map map-stage"+(player?" map-player":""),
    "data-stock-light":board.stock.light,
    "data-stock-water":hasFloodZones(board)?false:board.stock.water,
    "data-stock-mechanisms":board.stock.mechanisms,
    "data-stock-traps":board.stock.traps,
    style:{aspectRatio:ratio,maxWidth:player?"calc((100dvh - 80px) * "+ratio+")":undefined},
    children:[
      image?z.jsx("img",{src:image,alt:"Map of "+board.title,draggable:false}):
        z.jsx("div",{className:"studio-map-empty",children:"Choose a map image in Map Editor."}),
      effects&&campaignPreview&&z.jsx(di,{map:board.id,run:campaignPreview,image}),
      effects&&z.jsx(Ii,{board,alert,image,waterLevel,floodPreview,previewEffectId}),
      board.grid&&z.jsx("div",{className:"map-grid-overlay","aria-hidden":true}),
      board.fog.enabled&&z.jsx(vi,{fog:board.fog,edit:fogEdit,scope:"custom/"+board.id}),
      overlay,
    ],
  });
}
const penTextures={solid:"Solid",soft:"Soft edge",speckled:"Speckled",streaked:"Streaked"};
const defaultPenStyle={texture:"solid",opacity:1};
function usePenStyle(mode) {
  const [styles,setStyles]=h.useState({});
  const feathered=mode==="nanoswarm"||mode==="gas"||mode?.startsWith("water-area/");
  const soft=feathered||mode==="fire"||mode==="smoke";
  const initial=soft?{...defaultPenStyle,texture:"soft",...(feathered?{softness:.6}:{})}:defaultPenStyle;
  return [styles[mode]??initial,patch=>setStyles(current=>({
    ...current,[mode]:{...(current[mode]??initial),...patch},
  }))];
}

function PenOptions({style,update,eraser=false,showSoftness=false}) {
  const name=eraser?"Eraser":"Brush";
  const softness=style.texture==="soft"?Math.round((style.softness??.6)*100):0;
  return z.jsxs("div",{className:"and-pen-options",children:[
    z.jsxs("label",{children:[
      z.jsx("span",{children:"Texture"}),
      z.jsx("select",{"aria-label":name+" texture",value:style.texture,onChange:event=>update({texture:event.target.value}),
        children:Object.entries(penTextures).map(([value,label])=>z.jsx("option",{value,children:label},value))}),
    ]}),
    z.jsxs("label",{children:[
      z.jsx("span",{children:name+" opacity"}),
      z.jsx("input",{type:"range","aria-label":name+" opacity",min:10,max:100,step:5,
        value:Math.round(style.opacity*100),onChange:event=>update({opacity:event.target.valueAsNumber/100})}),
      z.jsx("output",{children:Math.round(style.opacity*100)+"%"}),
    ]}),
    showSoftness&&z.jsxs("label",{children:[
      z.jsx("span",{children:"Softness"}),
      z.jsx("input",{type:"range","aria-label":name+" softness",min:0,max:100,step:5,
        value:softness,onChange:event=>update({texture:"soft",softness:event.target.valueAsNumber/100})}),
      z.jsx("output",{children:softness+"%"}),
    ]}),
  ]});
}

function strokeBounds(strokes) {
  const bounds=[Infinity,Infinity,-Infinity,-Infinity];
  for(const {points,size} of strokes)for(const [x,y] of points) {
    const radius=size/2;
    bounds[0]=Math.min(bounds[0],x-radius);
    bounds[1]=Math.min(bounds[1],y-radius);
    bounds[2]=Math.max(bounds[2],x+radius);
    bounds[3]=Math.max(bounds[3],y+radius);
  }
  return bounds;
}

function PenMark({stroke,color,width,opacity=1}) {
  const [start,...rest]=stroke.points;
  if(!start)return null;
  if(stroke.outline)return z.jsx("polygon",{points:polygonPoints(stroke.points),fill:color,opacity});
  return rest.length
    ?z.jsx("path",{d:"M"+start.join(" ")+"L"+rest.map(point=>point.join(" ")).join(" "),fill:"none",
      stroke:color,strokeWidth:width,strokeLinecap:"round",strokeLinejoin:"round",opacity})
    :z.jsx("circle",{cx:start[0],cy:start[1],r:width/2,fill:color,opacity});
}

function Ri({stroke,color}) {
  const id=h.useId();
  const {size,texture="solid",opacity=1}=stroke;
  if(texture==="soft") {
    const {outlineBlur,brushBlur,rings}=softBrushShape(stroke);
    const blur=stroke.outline?outlineBlur:brushBlur;
    if(blur===null)return z.jsx("g",{opacity,"data-texture":texture,children:rings.map(([scale,alpha],index)=>
      z.jsx(PenMark,{stroke,color,width:size*scale,opacity:alpha},index))});
    if(blur===0)return z.jsx("g",{opacity,"data-texture":texture,children:z.jsx(PenMark,{stroke,color,width:size})});
    const [left,top,right,bottom]=strokeBounds([stroke]);
    const padding=Math.ceil(blur*3);
    return z.jsxs("g",{opacity,"data-texture":texture,children:[
      z.jsx("defs",{children:z.jsx("filter",{id,filterUnits:"userSpaceOnUse",
        x:left-padding,y:top-padding,width:right-left+2*padding,height:bottom-top+2*padding,
        children:z.jsx("feGaussianBlur",{stdDeviation:blur})})}),
      z.jsx("g",{filter:"url(#"+id+")",children:z.jsx(PenMark,{stroke,color,width:size})}),
    ]});
  }
  if(texture==="speckled"||texture==="streaked") {
    const speckled=texture==="speckled";
    const tile=Math.max(5,Math.min(15,size*.25));
    return z.jsxs("g",{opacity,"data-texture":texture,children:[
      z.jsx("defs",{children:z.jsx("pattern",{id,patternUnits:"userSpaceOnUse",width:tile,height:tile,viewBox:"0 0 12 12",
        patternTransform:speckled?undefined:"rotate(-28)",
        children:speckled
          ?[[2,3,1.8],[8,2,1.2],[6,7,2.2],[1,10,1.4],[10,10,1.2]].map(([cx,cy,r],index)=>z.jsx("circle",{cx,cy,r,fill:color},index))
          :z.jsx("path",{d:"M0 2H12M0 7H12M2 11H8",stroke:color,strokeWidth:2.1,strokeLinecap:"round",fill:"none"}),
      })}),
      z.jsx(PenMark,{stroke,color:"url(#"+id+")",width:size}),
    ]});
  }
  return z.jsx("g",{opacity,"data-texture":"solid",children:z.jsx(PenMark,{stroke,color,width:size})});
}

function zi({ brush: e, finish: t, outline, erasing, style, preview }) {
  let n = (0, h.useRef)(null),
    [r, i] = (0, h.useState)();
  function a(e) {
    let t = n.current;
    if (t?.id !== e.pointerId) return;
    let r = e.currentTarget.getBoundingClientRect(),
      a = Math.round(
        Math.max(0, Math.min(800, ((e.clientX - r.left) * 800) / r.width)),
      ),
      o = Math.round(
        Math.max(0, Math.min(500, ((e.clientY - r.top) * 500) / r.height)),
      ),
      s = t.stroke.points,
      c = s.at(-1);
    (c && Math.hypot(c[0] - a, c[1] - o) < 2) ||
      (s.length < 500 ? s.push([a, o]) : (s[s.length - 1] = [a, o]),
      i({ ...t.stroke, points: [...s] }));
  }
  return (0, z.jsxs)(`svg`, {
    className: `studio-paint-input`,
    "data-eraser":!!erasing,
    viewBox: `0 0 800 500`,
    preserveAspectRatio: `none`,
    "aria-hidden": `true`,
    onPointerDown: (t) => {
      t.button !== 0 ||
        n.current ||
        (t.preventDefault(),
        (n.current = { id: t.pointerId, stroke: { size: e, ...style, points: [] } }),
        t.currentTarget.setPointerCapture(t.pointerId),
        a(t));
    },
    onPointerMove: a,
    onPointerUp: (e) => {
      let r = n.current;
      r?.id === e.pointerId &&
        (a(e),
        (n.current = null),
        i(void 0),
        r.stroke.points.length && t(r.stroke));
    },
    onLostPointerCapture: () => {
      ((n.current = null), i(void 0));
    },
    onPointerCancel: () => {
      ((n.current = null), i(void 0));
    },
    children: [
      (0, z.jsx)(`rect`, {
        width: `800`,
        height: `500`,
        fill: `transparent`,
        pointerEvents: `all`,
      }),
      outline?.length > 0 && z.jsxs("g",{children:[
        z.jsx("polygon",{points:polygonPoints(outline),fill:"#49c9ff38",stroke:"#88e8ff",strokeWidth:2}),
        outline.length===1 && z.jsx("circle",{cx:outline[0][0],cy:outline[0][1],r:4,fill:"#88e8ff"}),
      ]}),
      r && (preview ? preview(r) : z.jsx("g",{opacity:.75,children:z.jsx(Ri,{stroke:r,color:erasing?"#ffa5a5":outline?"#88e8ff":"#efc98b"})})),
    ],
  });
}
var Bi = [
  { id: `live`, label: `Live Console`, icon: b },
  { id: `brief`, label: `Mission Brief`, icon: C },
  { id: `materials`, label: `Materials`, icon: Ee },
  { id: `setup`, label: `Session Setup`, icon: De },
];
function Vi() {
  return (0, z.jsxs)(`svg`, {
    className: `gate-drawing`,
    viewBox: `0 0 400 400`,
    fill: `none`,
    "aria-hidden": `true`,
    children: [
      (0, z.jsx)(`circle`, {
        cx: `200`,
        cy: `200`,
        r: `182`,
        stroke: `currentColor`,
        strokeDasharray: `3 5`,
        opacity: `.48`,
      }),
      (0, z.jsx)(`circle`, {
        cx: `200`,
        cy: `200`,
        r: `169`,
        stroke: `currentColor`,
        opacity: `.35`,
      }),
      (0, z.jsx)(`circle`, {
        cx: `200`,
        cy: `200`,
        r: `148`,
        stroke: `currentColor`,
        strokeWidth: `1.8`,
        strokeDasharray: `43 6 21 6`,
      }),
      (0, z.jsx)(`circle`, {
        cx: `200`,
        cy: `200`,
        r: `128`,
        stroke: `currentColor`,
        opacity: `.5`,
      }),
      (0, z.jsx)(`circle`, {
        cx: `200`,
        cy: `200`,
        r: `103`,
        stroke: `currentColor`,
        opacity: `.25`,
      }),
      [0, 60, 120, 180, 240, 300].map((e) =>
        (0, z.jsxs)(
          `g`,
          {
            transform: `rotate(${e} 200 200)`,
            children: [
              (0, z.jsx)(`path`, {
                d: `m190 49 10 12 10-12m-18 1 8 7 8-7`,
                stroke: `currentColor`,
                opacity: `.9`,
              }),
              (0, z.jsx)(`path`, {
                d: `M200 12v8m0 340v8`,
                stroke: `currentColor`,
                opacity: `.38`,
              }),
            ],
          },
          e,
        ),
      ),
      (0, z.jsx)(`path`, {
        d: `M21 200h358M200 21v358m-38-179h76m-38-38v76`,
        stroke: `currentColor`,
        opacity: `.14`,
      }),
      (0, z.jsx)(`path`, {
        d: `m170 229 30-53 30 53m-48-19h36`,
        stroke: `currentColor`,
        opacity: `.58`,
      }),
      (0, z.jsx)(`circle`, {
        cx: `200`,
        cy: `210`,
        r: `6`,
        stroke: `currentColor`,
        opacity: `.6`,
      }),
    ],
  });
}
function Hi({
  map: e,
  run: t,
  settings: n,
  player: r = !1,
  onScene: i,
  fogEdit: a,
  overlay,
  floodPreview,
  previewEffectId,
  boardOverride,
}) {
  let o = Pi(e.id,boardOverride),
    s = o.image ?? `/mission/` + e.file + (r ? `.png` : `.webp`),
    c = o.image && o.asset ? o.asset.width / o.asset.height : void 0,
    l = o.board?.stock,
    u = t.fog[e.id];
  return (0, z.jsxs)(`div`, {
    className: `map-stage ${r ? `map-player` : ``}`,
    "data-stock-light": l?.light,
    "data-stock-water": hasFloodZones(o.board) ? false : l?.water,
    "data-stock-mechanisms": l?.mechanisms,
    "data-stock-traps": l?.traps,
    style: c
      ? {
          aspectRatio: c,
          maxWidth: r ? `calc((100dvh - 80px) * ${c})` : void 0,
        }
      : void 0,
    children: [
      (0, z.jsx)(`img`, {
        src: s,
        width: `1586`,
        height: `992`,
        alt: `Top-down battlemap of ${e.title}`,
        draggable: !1,
      }),
      n.effects &&
        (0, z.jsx)(di, { map: e.id, run: t, image: s }, `effects-` + e.id),
      n.effects &&
        o.board &&
        z.jsx(Ii, { board:o.board, alert:t.alert, image:s, waterLevel:or(t,e.id),floodPreview,previewEffectId }),
      n.grid &&
        (0, z.jsx)(`div`, {
          className: `map-grid-overlay`,
          "aria-hidden": `true`,
        }),
      u?.enabled &&
        (0, z.jsx)(vi, { fog: u, edit: a, scope:"stock/"+e.id }, `fog-` + e.id),
      !r && overlay,
      !r &&
        !a &&
        (0, z.jsxs)(`div`, {
          className: `map-compass`,
          "aria-label": `North is up`,
          children: [
            (0, z.jsx)(`span`, { children: `N` }),
            (0, z.jsx)(be, { size: 15, fill: `currentColor` }),
          ],
        }),
      !r &&
        !a &&
        n.keys &&
        e.markers.map((e) => {
          let n = e.key.length === 1;
          return (0, z.jsx)(
            `button`,
            {
              type: `button`,
              className: `map-key ${n ? `map-key-small` : ``}`,
              style: { left: `${e.x}%`, top: `${e.y}%` },
              title: e.label,
              "aria-label": `${e.key} · ${e.label}`,
              "aria-pressed": !n && t.scene === e.scene,
              onClick: () => {
                e.scene && i?.(e.scene);
              },
              children: e.key,
            },
            e.key,
          );
        }),
    ],
  });
}
function erasePaint(board,stroke,alert) {
  const eraseId=crypto.randomUUID();
  const [left,top,right,bottom]=strokeBounds([stroke]);
  const effects=board.effects.map(effect=>{
    if(!wi(effect.kind)||!effect.strokes.length||!brushIsVisible(effect,alert))return effect;
    const [x1,y1,x2,y2]=strokeBounds(effect.strokes.filter(item=>!item.eraseId));
    if(x1>right||x2<left||y1>bottom||y2<top)return effect;
    return {...effect,strokes:[...effect.strokes,{...stroke,eraseId}]};
  });
  return effects.some((effect,index)=>effect!==board.effects[index]) ? {...board,effects,lastEffectErase:eraseId} : board;
}
function undoPaintErase(board) {
  return {...board,lastEffectErase:null,effects:board.effects.map(effect=>({
    ...effect,strokes:effect.strokes.filter(stroke=>stroke.eraseId!==board.lastEffectErase),
  }))};
}

function ErasePenDeck({size,setSize,canUndo,undo,close,style,updateStyle}) {
  return z.jsxs("section",{className:"workbench-controls and-live-deck","aria-label":"Erase pen tools",children:[
    z.jsxs("div",{className:"workbench-row",children:[
      z.jsx(V,{children:"Erase pen"}),
      z.jsxs("label",{className:"water-mode",children:[
        z.jsx("span",{className:"sr-only",children:"Eraser size"}),
        z.jsx("select",{value:size,onChange:event=>setSize(Number(event.target.value)),
          children:[[28,"Small"],[60,"Medium"],[112,"Large"]].map(([value,name])=>z.jsx("option",{value,children:name+" eraser"},value)),
        }),
      ]}),
      z.jsx(B,{small:true,disabled:!canUndo,onClick:undo,children:"Undo erase"}),
      z.jsx(B,{small:true,look:"ghost",onClick:close,children:"Done"}),
    ]}),
    z.jsx(PenOptions,{style,update:updateStyle,eraser:true}),
    z.jsx("p",{className:"workbench-help",children:"Drag over any visible painted effect to erase just that part. Map art and fog stay in place."}),
  ]});
}

const AndromedaDispatch = h.createContext(null);
const brushNames = {fire:"Fire",smoke:"Smoke",water:"Water",nanoswarm:"Nanoswarm",gas:"Gas"};
const brushColors = {fire:"#ff8042",smoke:"#b7c9d7",water:"#4fceff",nanoswarm:"#ef534e",gas:"#79d147"};

function brushCanFollowAlert(kind) {
  return wi(kind)&&kind!=="water";
}

function brushAlertLevel(effect) {
  return brushCanFollowAlert(effect.kind)?integerLevel(effect.minAlert??0):0;
}

function brushIsVisible(effect,alert) {
  return effect.on&&alert>=brushAlertLevel(effect);
}

function AndromedaLogo({className=""}={}) {
  return z.jsx("img", {
    className:"andromeda-logo "+className,
    src:"/andromeda-logo.jpg",
    alt:"Stargate Andromeda emblem",
    draggable:false,
  });
}

function LiveBrushTabs({selected,choose,canDraw}) {
  return Object.entries(brushNames).map(([kind,name])=>z.jsxs(B,{
    small:true, className:"and-brush-tab", "data-brush":kind,
    "aria-pressed":selected===kind,disabled:kind!=="water"&&!canDraw,onClick:()=>choose(kind),
    children:[z.jsx("i",{"aria-hidden":true}),name],
  },kind));
}

function useEffectOutline(key) {
  const [draft,setDraft]=h.useState(null);
  const points=draft?.key===key?draft.points:null;
  return {
    points,
    toggle:()=>setDraft(points?null:{key,points:[]}),
    add:stroke=>setDraft(current=>current?.key===key
      ?{key,points:[...current.points,...stroke.points].slice(0,500)}:current),
    apply:(style,save)=>{
      if(!points||!hasOutline(points))return;
      save({...style,size:1,points,outline:true});
      setDraft(null);
    },
    clear:()=>setDraft(null),
  };
}

function AreaBrushControls({area,style,save}) {
  return z.jsxs("div",{className:"workbench-row and-area-controls",children:[
    z.jsx(B,{small:true,"aria-pressed":!!area.points,onClick:area.toggle,children:"Fill area"}),
    area.points&&z.jsx(B,{small:true,look:"primary",disabled:!hasOutline(area.points),onClick:()=>area.apply(style,save),children:"Apply area"}),
    area.points&&z.jsx("span",{className:"workbench-help",children:"Trace the perimeter or tap its corners, then apply."}),
  ]});
}

function LiveBrushDeck({kind,asset,options,setAsset,size,setSize,layer,update,close,style,updateStyle,area,save,minAlert,changeAlert,alert}) {
  const count=layer?.strokes.length??0;
  return z.jsxs("section",{
    className:"workbench-controls and-live-deck","aria-label":brushNames[kind]+" live brush tools",
    children:[
      z.jsxs("div",{className:"workbench-row",children:[
        z.jsx(V,{children:brushNames[kind]+" brush"}),
        z.jsxs("label",{className:"water-mode",children:[
          z.jsx("span",{className:"sr-only",children:"Live brush asset"}),
          z.jsx("select",{value:asset,onChange:e=>setAsset(e.target.value),children:[
            z.jsx("optgroup",{label:"Included animated effects",children:options.filter(item=>item.brush).map(item=>z.jsx("option",{value:item.id,children:item.name},item.id))},"included"),
            options.some(item=>!item.brush)&&z.jsx("optgroup",{label:"Imported artwork and GIFs",children:options.filter(item=>!item.brush).map(item=>z.jsx("option",{value:item.id,children:item.name},item.id))},"imported"),
          ]})
        ]}),
        z.jsx(BrushSizeControl,{size,setSize}),
        brushCanFollowAlert(kind)&&z.jsx(AlertBrushControl,{minAlert,change:changeAlert}),
        z.jsx(B,{small:true,disabled:!count,onClick:()=>update(previous=>({...previous,strokes:previous.strokes.slice(0,-1)})),children:"Undo stroke"}),
        z.jsx(B,{small:true,disabled:!count,onClick:()=>update(previous=>({...previous,on:!previous.on})),children:layer?.on===false?"Show effect":"Hide effect"}),
        close&&z.jsx(B,{small:true,look:"ghost",onClick:close,children:"Done"}),
      ]}),
      z.jsx(PenOptions,{style,update:updateStyle,showSoftness:kind==="water"}),
      z.jsx(AreaBrushControls,{area,style,save}),
      z.jsx("p",{className:"workbench-help",children:area.points
        ?"Trace the outline, then apply it to the map."
        :minAlert>0
          ? "Painted areas show at Alert "+minAlert+" and above."+(minAlert>alert?" This is a DM-only preview.":"")
          : "Drag to paint. The Player Display updates when you lift."}),
    ],
  });
}

// Shared map controls for the built-in mission, custom missions, and Map Editor.
function MaskHistory({scope, mode, marks}) {
  const prefixLength=maskPrefixLength(marks.length);
  const prefix=h.useMemo(()=>prefixLength ? marks.slice(0,prefixLength) : null,[marks,prefixLength]);
  const [cached,setCached]=h.useState(null);
  h.useEffect(()=>{
    if(!prefix)return;
    let cancelled=false;
    let url;
    getRasterMask(scope,mode,prefix).then(blob=>{
      if(cancelled)return;
      url=URL.createObjectURL(blob);
      const image=new Image();
      image.src=url;
      return image.decode().then(()=>{
        if(!cancelled)setCached({scope,mode,prefix,url});
      });
    }).catch(()=>{});
    return ()=>{cancelled=true;if(url)URL.revokeObjectURL(url);};
  },[scope,mode,prefix]);
  const image=cached?.prefix===prefix&&cached.scope===scope&&cached.mode===mode ? cached.url : null;
  const renderMark=(mark,index)=>Array.isArray(mark)
    ? z.jsx("polygon",{points:polygonPoints(mark),fill:"white"},index)
    : z.jsx(Ri,{stroke:mark,color:maskMarkIsErase(mode,mark)?"black":"white"},index);
  return z.jsxs(z.Fragment,{children:[
    image?z.jsx("image",{href:image,width:800,height:500}):
      mode==="fog"?z.jsx("rect",{width:800,height:500,fill:"white"}):null,
    ...marks.slice(image ? prefixLength : 0).map(renderMark),
  ]});
}

const stockLightColors=["#53bdff","#61d9ff","#ffc15c","#ff9a45","#ff443c"];

function LightSource({effect,alert,waterLevel}) {
  const light=normalizeLighting(effect.lighting);
  const {x,y}=lightCenter(effect);
  const color=light.alertColor ? stockLightColors[alert] : effect.color;
  const radius=light.size+light.spread;
  const core=100*light.size/radius;
  const fade=Math.min(99,core+(100-core)*(1-light.softness));
  return z.jsx("div",{className:"and-light-source","data-on":lightIsOn(effect,alert,waterLevel),
    "data-animation":light.mode,style:{
      left:x+"%",top:y+"%",width:(2*radius)+"%",
      "--light-color":color,"--light-core":Math.min(core,97)+"%",
      "--light-fade":fade+"%","--light-time":Math.max(.8,effect.seconds)+"s",
    }});
}

function BrushTexture({kind,url}) {
  const drifts=kind==="fire"||kind==="smoke"||kind==="nanoswarm"||kind==="gas";
  const imageStyle=url?{backgroundImage:'url("'+url+'")'}:undefined;
  return z.jsxs("div",{className:"studio-waterline","data-gif":!!url,children:[
    z.jsx("i",{style:imageStyle}),
    drifts&&url&&z.jsx("i",{className:"and-brush-drift",style:imageStyle}),
  ]});
}

function PaintedContent({effect,scope,style,texture}) {
  const id=h.useId();
  return z.jsxs(z.Fragment,{children:[
    z.jsxs("defs",{children:[
      z.jsx("mask",{id,maskUnits:"userSpaceOnUse",x:0,y:0,width:800,height:500,children:
        z.jsx(MaskHistory,{scope,mode:"paint",marks:effect.strokes})}),
      effect.kind==="fire"&&z.jsx("filter",{id:id+"-spill",x:"-10%",y:"-15%",width:"120%",height:"130%",children:
        z.jsx("feGaussianBlur",{stdDeviation:13})}),
    ]}),
    effect.kind==="fire"&&effect.on&&z.jsx("g",{className:"and-fire-glow",filter:"url(#"+id+"-spill)",children:
      z.jsx("rect",{width:800,height:500,fill:"#ff8a37",mask:"url(#"+id+")"})}),
    z.jsx("g",{mask:"url(#"+id+")",children:z.jsx("foreignObject",{width:800,height:500,children:
      z.jsx("div",{className:"studio-effect studio-"+effect.kind+" studio-texture-box",
        style:{...style,left:0,top:0,width:"100%",height:"100%"},"data-on":effect.on,children:texture})})}),
  ]});
}

function PaintedDraft({kind,asset,stroke,opacity=1}) {
  const url=Mi(asset);
  const effect={kind,on:true,strokes:[stroke]};
  return z.jsx("g",{opacity,children:z.jsx(PaintedContent,{effect,scope:"draft",style:{
    "--effect-time":"2.8s","--water-offset":"0%","--effect-color":brushColors[kind],
  },texture:z.jsx(BrushTexture,{kind,url})})});
}

function placeMapEffect(effect,x,y) {
  if(effect.kind==="light")return {...effect,x:packNumber(x,0,100,50),y:packNumber(y,0,100,50),
    lighting:normalizeLighting(effect.lighting)};
  return {...effect,x:packNumber(x-effect.width/2,0,100-effect.width,0),
    y:packNumber(y-effect.height/2,0,100-effect.height,0)};
}

function MapEffectPins({effects,selection,choose,move,place}) {
  const drag=h.useRef(null);
  const [point,setPoint]=h.useState(null);
  function position(event,stage) {
    const {left,top,width,height}=stage.getBoundingClientRect();
    return [packNumber((event.clientX-left)*100/width,0,100,50),packNumber((event.clientY-top)*100/height,0,100,50)];
  }
  function finish(event,effect) {
    const active=drag.current;
    if(active?.pointer!==event.pointerId)return;
    const target=position(event,event.currentTarget.parentElement);
    if(Math.hypot(event.clientX-active.x,event.clientY-active.y)>3)
      move(effect.id,...target);
    choose(effect.id);
    drag.current=null;
    setPoint(null);
  }
  return z.jsxs("div",{className:"and-effect-pins",children:[
    place&&z.jsx("div",{className:"and-effect-placer",onPointerDown:event=>{
      if(event.button!==0)return;
      event.preventDefault();
      place(...position(event,event.currentTarget));
    }}),
    ...effects.map((effect,index)=>{
      const center=point?.id===effect.id?point:lightCenter(effect);
      return z.jsx("button",{type:"button",className:"and-effect-pin",
        "data-light":effect.kind==="light","aria-pressed":selection===effect.id,
        "aria-label":"Select "+(effect.name||xi[effect.kind]),
        title:(effect.name||xi[effect.kind])+" · Drag to move",
        style:{left:center.x+"%",top:center.y+"%","--pin-color":effect.color},
        onClick:()=>choose(effect.id),
        onPointerDown:event=>{
          if(event.button!==0)return;
          event.currentTarget.setPointerCapture(event.pointerId);
          drag.current={id:effect.id,pointer:event.pointerId,x:event.clientX,y:event.clientY};
        },
        onPointerMove:event=>{
          if(drag.current?.pointer!==event.pointerId||drag.current.id!==effect.id)return;
          const [x,y]=position(event,event.currentTarget.parentElement);
          setPoint({id:effect.id,x,y});
        },
        onPointerUp:event=>finish(event,effect),
        onLostPointerCapture:()=>{drag.current=null;setPoint(null);},
        onKeyDown:event=>{
          const offsets={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
          const offset=offsets[event.key];
          if(!offset)return;
          event.preventDefault();
          const step=event.shiftKey?5:1;
          move(effect.id,center.x+step*offset[0],center.y+step*offset[1]);
        },
        children:effect.kind==="light"?"✦":index+1,
      },effect.id);
    }),
  ]});
}

function LightEditor({effect,update,remove,canPlace,placing,toggleMove}) {
  const light=normalizeLighting(effect.lighting);
  function patch(values) {
    update({...lightCenter(effect),lighting:{...light,...values}});
  }
  function range(label,key,min,max,step,format) {
    return z.jsxs("label",{className:"and-light-range",children:[
      z.jsxs("span",{children:[label,z.jsx("output",{children:format(light[key])})]}),
      z.jsx("input",{type:"range",min,max,step,value:light[key],onChange:event=>patch({[key]:event.target.valueAsNumber})}),
    ]});
  }
  return z.jsxs("div",{className:"and-light-editor",children:[
    z.jsxs("div",{className:"and-control-row",children:[
      z.jsxs("label",{children:["Light name",z.jsx("input",{maxLength:80,value:effect.name,onChange:event=>update({name:event.target.value})})]}),
      z.jsxs("label",{children:["Light color",z.jsx("input",{type:"color",value:effect.color,
        onChange:event=>update({color:event.target.value,...lightCenter(effect),lighting:{...light,alertColor:false}})})]}),
      z.jsxs("label",{className:"and-check",children:[
        z.jsx("input",{type:"checkbox",checked:effect.on,onChange:event=>update({on:event.target.checked})}),"Enabled",
      ]}),
      z.jsxs("label",{className:"and-check",children:[
        z.jsx("input",{type:"checkbox",checked:!!light.alertColor,onChange:event=>patch({alertColor:event.target.checked})}),"Color follows Alert",
      ]}),
    ]}),
    z.jsxs("div",{className:"and-light-grid",children:[
      range("Core size","size",.4,15,.2,v=>v.toFixed(1)+"%"),
      range("Light reach","spread",0,50,.5,v=>v+"%"),
      range("Edge softness","softness",.05,1,.05,v=>Math.round(v*100)+"%"),
    ]}),
    z.jsxs("div",{className:"and-control-row",children:[
      z.jsxs("label",{children:["Animation",z.jsx("select",{value:light.mode,onChange:event=>patch({mode:event.target.value}),children:
        [["steady","Steady"],["pulse","Pulse"],["blink","Blink"]].map(([value,label])=>z.jsx("option",{value,children:label},value))})]}),
      z.jsxs("label",{children:["Activate when",z.jsx("select",{value:light.trigger,onChange:event=>patch({trigger:event.target.value}),children:
        [["enabled","Enabled"],["alert","Alert at or above"],["water","Water at or above"]].map(([value,label])=>z.jsx("option",{value,children:label},value))})]}),
      light.trigger!=="enabled"&&z.jsxs("label",{children:["Trigger level",z.jsx("select",{value:light.threshold,
        onChange:event=>patch({threshold:Number(event.target.value)}),
        children:Jn.map(value=>z.jsx("option",{value,children:value},value))})]}),
      light.mode!=="steady"&&z.jsxs("label",{children:["Cycle (seconds)",z.jsx("input",{type:"number",min:.8,max:20,step:.2,
        value:effect.seconds,onChange:event=>{const value=event.target.valueAsNumber;if(Number.isFinite(value))update({seconds:packNumber(value,.8,20,2.8)});}})]}),
      z.jsx(B,{small:true,disabled:!canPlace,"aria-pressed":placing,onClick:toggleMove,children:"Move on map"}),
      z.jsx(B,{small:true,look:"ghost",onClick:remove,children:"Remove light"}),
    ]}),
  ]});
}

function MapWorkbench({board,updateBoard,fog,updateFog,renderMap,canDraw=true,stageControls,stock=false,grid,changeGrid,extra,alert,water}) {
  const workspace=h.useContext(Ni);
  const [mode,setMode]=h.useState(null);
  const [size,setSize]=h.useState(60);
  const [fogSize,setFogSize]=h.useState(64);
  const [selections,setSelections]=h.useState({});
  const [selected,select]=h.useState("");
  const [objectKind,setObjectKind]=h.useState("valve");
  const [objectPainting,setObjectPainting]=h.useState(false);
  const [placement,setPlacement]=h.useState(null);
  const [alertThresholds,setAlertThresholds]=h.useState({});
  const [floodLevel,setFloodLevel]=h.useState(0);
  const [previewFlood,setPreviewFlood]=h.useState(false);
  const [floodErasing,setFloodErasing]=h.useState(false);
  const kind=Object.hasOwn(brushNames,mode)?mode:null;
  const assets=workspace?.assets??[];
  const options=kind?[...Ci.filter(asset=>asset.brush===kind),...assets]:[];
  const asset=options.some(item=>item.id===selections[kind])?selections[kind]:options[0]?.id;
  const floodPainting=kind==="water"&&floodLevel>0;
  const minAlert=alertThresholds[kind]??0;
  const brushId="live-brush/"+kind+"/"+asset+(minAlert>0?"/alert-"+minAlert:"");
  function findLayer(effects) {
    const matches=effect=>effect.kind===kind&&effect.asset===asset&&effect.strokes.length&&brushAlertLevel(effect)===minAlert;
    return effects.find(effect=>effect.id===brushId&&matches(effect))??effects.find(matches);
  }
  const layer=findLayer(board.effects);
  const area=useEffectOutline(board.id+"/"+(floodPainting?"water-level-"+floodLevel:brushId));
  const objects=board.effects.filter(effect=>mode==="lights"?effect.kind==="light":effect.kind!=="light");
  const selectedEffect=objects.find(effect=>effect.id===selected);
  const paintKind=mode==="objects"&&objectPainting?selectedEffect?.kind:null;
  const [style,updateStyle]=usePenStyle(floodPainting?"water-area/"+floodLevel+(floodErasing?"/erase":""):paintKind??mode);
  function choose(next) {
    const nextMode=mode===next?null:next;
    area.clear();
    setFloodErasing(false);
    setObjectPainting(false);
    setPlacement(null);
    if(nextMode==="fog"&&!fog?.enabled)updateFog({type:"toggle",enabled:true});
    setMode(nextMode);
  }
  function updateEffect(id, apply) {
    updateBoard(current=>({...current,effects:current.effects.map(effect=>effect.id===id?apply(effect):effect)}));
  }
  function editEffect(patch) {
    updateEffect(selected,previous=>({...previous,...patch}));
  }
  function removeEffect() {
    updateBoard(current=>({...current,effects:current.effects.filter(effect=>effect.id!==selected)}));
    select("");
    setPlacement(null);
  }
  function selectEffect(id) {
    select(id);
    setPlacement(null);
    setObjectPainting(false);
  }
  function place(x,y) {
    if(!placement)return;
    if(placement.draft) {
      const effect=placeMapEffect(placement.draft,x,y);
      updateBoard(current=>({...current,effects:[...current.effects,effect]}));
      select(effect.id);
    } else {
      updateEffect(placement.id,effect=>placeMapEffect(effect,x,y));
    }
    setPlacement(null);
  }
  function addEffect(type) {
    const effect=ki(type);
    if(type==="light")effect.name="Light "+(objects.length+1);
    setObjectPainting(false);
    setPlacement({draft:effect});
  }
  function updateBrush(apply,create=false) {
    updateBoard(current=>{
      const previous=findLayer(current.effects);
      if(!previous&&!create)return current;
      const start=previous??{
        ...ki(kind),
        id:current.effects.some(effect=>effect.id===brushId)?crypto.randomUUID():brushId,
        asset,minAlert,
        name:brushNames[kind]+" · "+options.find(item=>item.id===asset)?.name+(minAlert>0?" · Alert "+minAlert+"+":""),
      };
      const effect=apply(start);
      const effects=!effect.strokes.length?current.effects.filter(item=>item.id!==start.id)
        :previous?current.effects.map(item=>item.id===start.id?effect:item):[...current.effects,effect];
      return {...current,effects};
    });
  }
  function changeFlood(apply) {
    updateBoard(current=>({...current,floodZones:{...current.floodZones,[floodLevel]:apply(current.floodZones?.[floodLevel]??[])}}));
  }
  function selectFloodLevel(level) {
    area.clear();
    setFloodLevel(level);
    setFloodErasing(false);
    setPreviewFlood(level>0);
  }
  function paintStroke(stroke) {
    if(floodPainting) {
      changeFlood(marks=>[...marks,{...stroke,operation:floodErasing?"erase":"paint"}]);
    } else {
      updateBrush(effect=>({...effect,on:true,strokes:[...effect.strokes,stroke]}),true);
    }
  }
  function copyStockLights() {
    updateBoard(current=>{
      const edits=(Qr[current.id]??[]).map(([x,y,rx],index)=>({
        ...ki("light"),name:"Campaign lamp "+(index+1),x:x/8,y:y/5,seconds:2.4+index%5*.26,
        lighting:{...defaultLighting,alertColor:true,size:Math.max(.6,rx/18),spread:rx/8,softness:.86},
      }));
      return {...current,stock:{...current.stock,light:false},effects:[...current.effects,...edits]};
    });
  }
  const erasingWater=floodPainting&&floodErasing;
  const paint=kind&&asset&&canDraw?z.jsx(zi,{
    brush:area.points?3:size,finish:area.points?area.add:paintStroke,
    style:area.points?null:style,outline:area.points,erasing:erasingWater,
    preview:area.points||erasingWater?null:stroke=>z.jsx(PaintedDraft,{kind,asset,stroke,
      opacity:floodPainting?floodLayerOpacity(board,floodLevel):1}),
  },floodPainting?"water/"+floodLevel+"/"+floodErasing:brushId):null;
  const pins=(mode==="lights"||mode==="objects")&&canDraw?z.jsx(MapEffectPins,{
    effects:objects.filter(effect=>!effect.strokes.length),selection:selected,choose:selectEffect,move:(id,x,y)=>updateEffect(id,effect=>placeMapEffect(effect,x,y)),
    place:placement?place:null,
  }):null;
  const objectPaint=paintKind&&wi(paintKind)&&canDraw?z.jsx(zi,{
    brush:size,style,finish:stroke=>updateEffect(selected,effect=>({...effect,on:true,strokes:[...effect.strokes,stroke]})),
    preview:stroke=>z.jsx(PaintedDraft,{kind:paintKind,asset:selectedEffect.asset,stroke}),
  }):null;
  const overlay=paint||objectPaint||pins||(mode==="erase"&&canDraw?z.jsx(zi,{
    brush:size,finish:stroke=>updateBoard(current=>erasePaint(current,stroke,alert)),erasing:true,style,
  }):null);
  const brush=kind&&asset&&z.jsx(LiveBrushDeck,{kind,asset,options,setAsset:value=>{
    area.clear();
    setSelections(current=>({...current,[kind]:value}));
  },size,setSize,layer,update:updateBrush,close:kind==="water"?null:()=>choose(mode),style,updateStyle,area,save:paintStroke,
    minAlert,alert,changeAlert:value=>{
      area.clear();
      setAlertThresholds(current=>({...current,[kind]:value}));
    },
  });
  return z.jsxs(z.Fragment,{children:[
    z.jsxs("nav",{className:"workbench-tabs and-map-toolbar","aria-label":"Map tools",children:[
      stageControls&&z.jsx(B,{small:true,"aria-pressed":mode==="stage",onClick:()=>choose("stage"),children:"Map controls"}),
      z.jsx(B,{small:true,"aria-pressed":mode==="fog",disabled:!canDraw,onClick:()=>choose("fog"),children:"Fog of war"}),
      z.jsx(LiveBrushTabs,{selected:kind,choose,canDraw}),
      z.jsx(B,{small:true,"aria-pressed":mode==="erase",disabled:!canDraw,onClick:()=>choose("erase"),children:"Erase pen"}),
      z.jsx(B,{small:true,"aria-pressed":mode==="lights",disabled:!canDraw,onClick:()=>choose("lights"),children:"Lights"}),
      z.jsx(B,{small:true,"aria-pressed":mode==="objects",disabled:!canDraw,onClick:()=>choose("objects"),children:"Place effects"}),
      changeGrid&&z.jsx(B,{small:true,"aria-pressed":grid,onClick:changeGrid,children:"Grid"}),
      extra,
    ]}),
    mode==="stage"&&stageControls,
    mode==="fog"&&z.jsx(hi,{map:board.id,fog,brush:fogSize,setBrush:setFogSize,style,updateStyle,
      dispatch:action=>updateFog({type:"toggle",edit:action.edit,enabled:action.enabled})}),
    kind==="water"?z.jsx(WaterDeck,{
      water,onLiveLevelChange:()=>setPreviewFlood(false),
      level:floodLevel,setLevel:selectFloodLevel,canDraw,close:()=>choose(mode),brush,
      areaTools:z.jsx(WaterAreaControls,{
        board,level:floodLevel,size,setSize,style,updateStyle,
        erasing:floodErasing,toggleErase:()=>{area.clear();setFloodErasing(value=>!value);},
        undo:()=>changeFlood(marks=>marks.slice(0,-1)),save:paintStroke,area,
        preview:previewFlood,togglePreview:()=>setPreviewFlood(value=>!value),updateBoard,
      }),
    }):brush,
    mode==="erase"&&z.jsx(ErasePenDeck,{size,setSize,canUndo:board.lastEffectErase,
      undo:()=>updateBoard(undoPaintErase),close:()=>choose(mode),style,updateStyle}),
    (mode==="lights"||mode==="objects")&&z.jsxs("section",{className:"workbench-controls and-place-tools",
      "aria-label":mode==="lights"?"Light source tools":"Place effect tools",children:[
        z.jsxs("div",{className:"and-control-row",children:[
          mode==="lights"?z.jsx(B,{small:true,look:"primary",onClick:()=>addEffect("light"),children:"Add light"}):
            z.jsxs(z.Fragment,{children:[
              z.jsxs("label",{children:["Effect type",z.jsx("select",{value:objectKind,onChange:event=>setObjectKind(event.target.value),
                children:["valve","hatch","walkway","water","token","rotation"].map(value=>z.jsx("option",{value,children:xi[value]},value))})]}),
              z.jsx(B,{small:true,look:"primary",onClick:()=>addEffect(objectKind),children:"Add effect"}),
            ]}),
          objects.length>0&&z.jsxs("label",{children:[mode==="lights"?"Select light":"Select effect",
            z.jsx("select",{value:selectedEffect?.id??"",onChange:event=>selectEffect(event.target.value),children:[
              z.jsx("option",{value:"",children:"Choose a pin on the map"}),
              ...objects.map(effect=>z.jsx("option",{value:effect.id,children:effect.name||xi[effect.kind]},effect.id)),
            ]})]}),
          mode==="lights"&&stock&&board.stock.light&&z.jsx(B,{small:true,onClick:copyStockLights,children:"Make campaign lights editable"}),
          z.jsx(B,{small:true,look:"ghost",onClick:()=>choose(mode),children:"Done"}),
        ]}),
        z.jsx("p",{className:"workbench-help",role:"status",children:placement
          ?"Click the map to set the position."
          :paintKind?"Drag to paint on this layer."
          :"Drag a pin to move it. Arrow keys nudge the selected pin."}),
        selectedEffect&&(mode==="lights"?z.jsx(LightEditor,{effect:selectedEffect,update:editEffect,remove:removeEffect,
          canPlace:canDraw,placing:placement?.id===selected,toggleMove:()=>setPlacement(placement?.id===selected?null:{id:selected})}):
          z.jsx(ta,{effect:selectedEffect,assets:[...assets,...Ci],update:editEffect,remove:removeEffect,
            mode:paintKind?"paint":placement?.id===selected?"place":"none",setMode:value=>{
              setPlacement(value==="place"?{id:selected}:null);
              setObjectPainting(value==="paint");
            },brush:size,setBrush:setSize})),
        paintKind&&z.jsx(PenOptions,{style,update:updateStyle}),
      ]}),
    renderMap({
      overlay,floodPreview:floodPainting&&previewFlood?floodLevel:undefined,
      previewEffectId:kind&&minAlert>alert?layer?.id:undefined,
      fogEdit:mode==="fog"&&fog?.enabled?{brush:fogSize,style,erase:stroke=>updateFog({type:"stroke",stroke})}:undefined,
    }),
  ]});
}

function Ui({map,data,dispatch,onScene}) {
  const workspace=h.useContext(Ni);
  const change=h.useContext(AndromedaDispatch);
  const board=workspace.originals[map.id]??Oi(map.title,map.id);
  const fog=data.run.fog[map.id]??{enabled:false,strokes:[]};
  function updateBoard(apply) {
    if(!data.settings.effects)dispatch({type:"settings",settings:{effects:true}});
    change?.(current=>({...current,originals:{...current.originals,
      [map.id]:apply(current.originals[map.id]??Oi(map.title,map.id)),
    }}));
  }
  return z.jsx(MapWorkbench,{board,updateBoard,fog,stock:true,alert:data.run.alert,water:{
    level:or(data.run,map.id),mode:data.run.water[map.id]??"story",story:true,
    change:mode=>dispatch({type:"map-water",map:map.id,mode}),
  },
    updateFog:action=>dispatch(action.type==="stroke"?{type:"erase-fog",map:map.id,stroke:action.stroke}:
      {type:"fog",map:map.id,edit:action.edit??"enable"}),
    stageControls:map.id!=="02"||hasPlacedEffectControls(board)?z.jsxs(z.Fragment,{children:[
      z.jsx(mi,{map:map.id,run:data.run,dispatch,effects:data.settings.effects}),
      z.jsx(PlacedEffectControls,{board,updateBoard}),
    ]}):null,
    renderMap:({overlay,fogEdit,floodPreview,previewEffectId})=>z.jsx(Hi,{
      map,run:data.run,settings:data.settings,onScene,fogEdit,overlay,floodPreview,previewEffectId,
    }),
  },map.id);
}

function CustomMapTools({board,updateBoard,alert,water,settings,stageControls,stock=false,extra,fogOverride,updateFogOverride}) {
  const workspace=h.useContext(Ni);
  const asset=workspace.assets.find(asset=>asset.id===board.asset)??Ci.find(asset=>asset.id===board.asset);
  const image=Mi(asset?.id??"");
  const map=stock?He.find(map=>map.id===board.id):null;
  const art=image??(map?"/mission/"+map.file+".webp":null);
  const ratio=asset?asset.width/asset.height:1586/992;
  function updateFog(action) {
    updateBoard(current=>{
      const fog=current.fog;
      if(action.type==="stroke")return {...current,fog:{...fog,strokes:[...fog.strokes,action.stroke]}};
      if(action.edit==="undo")return {...current,fog:{...fog,strokes:fog.strokes.slice(0,-1)}};
      if(action.edit==="cover")return {...current,fog:{enabled:true,strokes:[]}};
      return {...current,fog:{...fog,enabled:action.edit==="hide"?false:action.enabled??true}};
    });
  }
  return z.jsx(MapWorkbench,{board,updateBoard,fog:fogOverride??board.fog,updateFog:updateFogOverride??updateFog,canDraw:!!art,stock,stageControls,extra,alert,water,
    grid:board.grid,changeGrid:()=>updateBoard(current=>({...current,grid:!current.grid})),
    renderMap:({overlay,fogEdit,floodPreview,previewEffectId})=>z.jsx(Li,{
      board:fogOverride?{...board,fog:fogOverride}:board,image:art,ratio,alert,waterLevel:water.level,
      overlay,fogEdit,floodPreview,previewEffectId,
      campaignPreview:map?{...nr(),alert,water:{[board.id]:water.level}}:null,
      effects:settings?.effects!==false,
    }),
  },board.id);
}

function Wi({ data: e, map: t, onMap: n, openPrep: r }) {
  let i = e.run.complete.length;
  return (0, z.jsxs)(`aside`, {
    className: `route-column`,
    "aria-label": `Expedition route`,
    children: [
      (0, z.jsxs)(`div`, {
        className: `route-heading`,
        children: [
          (0, z.jsxs)(V, {
            children: [(0, z.jsx)(we, { size: 16 }), ` Expedition route`],
          }),
          (0, z.jsx)(`span`, { className: `mono`, children: `01–03` }),
        ],
      }),
      (0, z.jsx)(`div`, {
        className: `route-list`,
        children: He.map((r, i) =>
          (0, z.jsxs)(
            `div`,
            {
              children: [
                i > 0 &&
                  (0, z.jsxs)(`div`, {
                    className: `route-link`,
                    children: [
                      (0, z.jsx)(`span`, {}),
                      ` `,
                      (0, z.jsx)(`small`, { children: `5 min tunnel` }),
                    ],
                  }),
                (0, z.jsxs)(`button`, {
                  type: `button`,
                  className: `route-card`,
                  "aria-current": r.id === t.id ? `step` : void 0,
                  onClick: () =>
                    n(
                      r.scenes.includes(e.run.scene)
                        ? e.run.scene
                        : r.scenes[0],
                    ),
                  children: [
                    (0, z.jsx)(`img`, {
                      src: Re + r.file + `_thumb.webp`,
                      width: `280`,
                      height: `175`,
                      alt: ``,
                    }),
                    (0, z.jsxs)(`span`, {
                      className: `route-text`,
                      children: [
                        (0, z.jsxs)(V, {
                          children: [`Map `, r.id, ` · `, r.act],
                        }),
                        (0, z.jsx)(`strong`, { children: r.title }),
                        (0, z.jsx)(`small`, { children: r.stage }),
                      ],
                    }),
                    (0, z.jsx)(T, { className: `route-arrow`, size: 15 }),
                  ],
                }),
              ],
            },
            r.id,
          ),
        ),
      }),
      (0, z.jsxs)(`section`, {
        className: `panel progress-panel`,
        children: [
          (0, z.jsx)(V, { children: `Expedition progress` }),
          (0, z.jsxs)(`div`, {
            className: `progress-value`,
            children: [
              (0, z.jsxs)(`strong`, {
                children: [
                  i,
                  (0, z.jsxs)(`span`, { children: [` / `, Ve.length] }),
                ],
              }),
              (0, z.jsx)(`small`, { children: `scenes complete` }),
            ],
          }),
          (0, z.jsx)(`div`, {
            className: `progress-track`,
            role: `progressbar`,
            "aria-label": `Scenes complete`,
            "aria-valuemin": 0,
            "aria-valuemax": Ve.length,
            "aria-valuenow": i,
            children: Ve.map((t) =>
              (0, z.jsx)(
                `span`,
                { className: e.run.complete.includes(t) ? `done` : `` },
                t,
              ),
            ),
          }),
          (0, z.jsxs)(`span`, {
            className: `session-name`,
            children: [
              (0, z.jsx)(`span`, { className: `dot` }),
              e.settings.title || `Ether City Expedition`,
            ],
          }),
        ],
      }),
      (0, z.jsxs)(B, {
        look: `ghost`,
        className: `prep-link`,
        onClick: r,
        children: [
          (0, z.jsx)(te, { size: 16 }),
          ` Five-minute prep `,
          (0, z.jsx)(S, { size: 15 }),
        ],
      }),
    ],
  });
}
function Gi({ settings: e, dispatch: t }) {
  return (0, z.jsxs)(B, {
    small: !0,
    "aria-label": `Toggle live map effects`,
    "aria-pressed": e.effects,
    onClick: () => t({ type: `settings`, settings: { effects: !e.effects } }),
    children: [
      (0, z.jsx)(ke, { size: 16 }),
      (0, z.jsx)(`span`, { children: `Effects` }),
    ],
  });
}
function Ki({ map: e, data: t, dispatch: n, onScene: r, expanded: i, stepper }) {
  let { run: a, settings: o } = t,
    s = oi(e.id, a);
  return (0, z.jsxs)(`section`, {
    className: `panel map-panel`,
    "aria-labelledby": `map-title`,
    children: [
      (0, z.jsxs)(`header`, {
        className: `map-head`,
        children: [
          (0, z.jsxs)(`div`, {
            children: [
              (0, z.jsxs)(V, {
                className: `text-amber`,
                children: [
                  `Map `,
                  e.id,
                  ` `,
                  (0, z.jsx)(`i`, {}),
                  ` `,
                  e.stage,
                ],
              }),
              (0, z.jsx)(`h2`, { id: `map-title`, children: e.title }),
              stepper,
            ],
          }),
          (0, z.jsxs)(`div`, {
            className: `map-tools`,
            children: [
              (0, z.jsxs)(B, {
                small: !0,
                "aria-label": `Toggle DM map keys`,
                "aria-pressed": o.keys,
                onClick: () =>
                  n({ type: `settings`, settings: { keys: !o.keys } }),
                children: [
                  (0, z.jsx)(ie, { size: 16 }),
                  (0, z.jsx)(`span`, { children: `Keys` }),
                ],
              }),
              (0, z.jsxs)(B, {
                small: !0,
                "aria-label": `Toggle 5 foot grid`,
                "aria-pressed": o.grid,
                onClick: () =>
                  n({ type: `settings`, settings: { grid: !o.grid } }),
                children: [
                  (0, z.jsx)(de, { size: 16 }),
                  (0, z.jsx)(`span`, { children: `Grid` }),
                ],
              }),
              (0, z.jsx)(Gi, { settings: o, dispatch: n }),
              (0, z.jsx)(B, {
                small: !0,
                className: `icon-btn`,
                "aria-label": `Expand map`,
                onClick: i,
                children: (0, z.jsx)(_e, { size: 16 }),
              }),
            ],
          }),
        ],
      }),
      (0, z.jsx)(
        Ui,
        { map: e, data: t, dispatch: n, onScene: (e) => r(e, !0) },
        e.id,
      ),
      (0, z.jsxs)(`div`, {
        className: `map-caption mono`,
        children: [
          (0, z.jsxs)(`span`, {
            children: [(0, z.jsx)(re, { size: 14 }), ` North up`],
          }),
          (0, z.jsx)(`span`, { children: `32 × 20 cells` }),
          (0, z.jsx)(`span`, { children: `5 ft per cell` }),
          (0, z.jsx)(`span`, {
            className: `map-nominal`,
            children: `Nominal 160 × 100 ft`,
          }),
        ],
      }),
      o.effects &&
        (0, z.jsxs)(`div`, {
          className: `map-effect-caption mono`,
          role: `status`,
          children: [
            (0, z.jsx)(ke, { size: 13 }),
            (0, z.jsxs)(`span`, {
              className: `map-effect-status`,
              children: [s.light, ` lights`],
            }),
            (0, z.jsx)(`span`, { children: s.water }),
          ],
        }),
      (0, z.jsxs)(`nav`, {
        className: `scene-select`,
        "aria-label": `Scenes on this map`,
        children: [
          (0, z.jsx)(V, { children: `Scene keys` }),
          e.scenes.map((e) =>
            (0, z.jsxs)(
              `button`,
              {
                type: `button`,
                className: `scene-chip`,
                "aria-pressed": a.scene === e,
                onClick: () => r(e, !0),
                children: [
                  (0, z.jsx)(`strong`, { className: `mono`, children: e }),
                  (0, z.jsx)(`span`, {
                    children: t.edits.scenes[e]?.title ?? Ue[e].title,
                  }),
                  a.complete.includes(e) && (0, z.jsx)(w, { size: 14 }),
                ],
              },
              e,
            ),
          ),
        ],
      }),
    ],
  });
}
function scaledCheckText(text,scale) {
  return typeof text==="string" ? text.replace(/\bDC (\d{1,2})\b/g,(_,dc)=>"DC "+sr(Number(dc),scale)) : text;
}
function qi({
  scene: e,
  map: t,
  data: n,
  dispatch: r,
  onScene: i,
  tab: a,
  setTab: o,
  previewClue: s,
  projectClue,
  edit: c,
}) {
  const workshopData=h.useContext(Ni);
  let { run: l, settings: u } = n,
    d = l.complete.includes(e.id),
    f = l.hints[e.id]?.revealed.length ?? 0,
    p = e.clue;
  return (0, z.jsxs)(`section`, {
    className: `panel scene-panel`,
    id: `encounter`,
    "aria-labelledby": `scene-title`,
    children: [
      (0, z.jsxs)(`header`, {
        className: `scene-head`,
        children: [
          (0, z.jsxs)(`div`, {
            className: `scene-heading`,
            children: [
              (0, z.jsx)(`span`, {
                className: `scene-badge mono`,
                children: e.id,
              }),
              (0, z.jsxs)(`div`, {
                children: [
                  (0, z.jsx)(V, {
                    className: `scene-category`,
                    children: e.category,
                  }),
                  (0, z.jsx)(`h2`, { id: `scene-title`, children: e.title }),
                ],
              }),
            ],
          }),
          (0, z.jsxs)(`span`, {
            className: `scene-time mono`,
            children: [(0, z.jsx)(ne, { size: 15 }), ` `, e.time],
          }),
        ],
      }),
      (0, z.jsxs)(`div`, {
        className: `scene-tabs`,
        children: [
          (0, z.jsxs)(`div`, {
            "aria-label": `Encounter sections`,
            children: [
              (0, z.jsx)(`button`, {
                type: `button`,
                "aria-pressed": a === `run`,
                onClick: () => o(`run`),
                children: `Run scene`,
              }),
              (0, z.jsxs)(`button`, {
                type: `button`,
                "aria-pressed": a === `hints`,
                onClick: () => o(`hints`),
                children: [
                  `Hint ladder `,
                  (0, z.jsxs)(`small`, { children: [f, `/3`] }),
                ],
              }),
              (0, z.jsx)(`button`, {
                type: `button`,
                "aria-pressed": a === `checks`,
                onClick: () => o(`checks`),
                children: `Checks & terrain`,
              }),
            ],
          }),
          (0, z.jsxs)(B, {
            small: !0,
            look: `ghost`,
            onClick: c,
            className: `edit-scene-button`,
            children: [(0, z.jsx)(Ae, { size: 15 }), ` Edit scene`],
          }),
        ],
      }),
      a === `run` &&
        (0, z.jsxs)(`div`, {
          className: `scene-body`,
          children: [
            (0, z.jsx)(Ir, { children: e.read }),
            p &&
              (0, z.jsxs)(`div`, {
                className: `clue-prompt`,
                children: [
                  (0, z.jsxs)(`span`, {
                    children: [
                      (0, z.jsx)(Ee, { size: 17 }),
                      (0, z.jsxs)(`strong`, {
                        children: [
                          `Clue `,
                          p,
                          ` · `,
                          n.edits.clues[p]?.title ?? Ge[p].title,
                        ],
                      }),
                    ],
                  }),
                  (0, z.jsxs)(B, {
                    small: !0,
                    onClick: () => s(p),
                    children: [
                      (0, z.jsx)(le, { size: 15 }),
                      ` Preview handout`,
                    ],
                  }),
                  z.jsx(B,{small:true,look:"primary",onClick:()=>projectClue(p),children:"Show handout"}),
                ],
              }),
            (0, z.jsx)(Fr, {
              scene: e,
              run: l,
              settings: u,
              dispatch: r,
              onScene: (e) => i(e, !0),
            }),
            (0, z.jsx)(Or, { scene: e, run: l, dispatch: r }),
            z.jsx(LiveEncounters,{board:workshopData?.originals[t.id],map:t.id,scene:e.id,party:partySettings(workshopData?.party)}),
            (0, z.jsxs)(`div`, {
              className: `encounter-notes`,
              children: [
                (0, z.jsxs)(V, {
                  children: [(0, z.jsx)(C, { size: 14 }), ` Behind the screen`],
                }),
                e.sections.map((e, t) =>
                  (0, z.jsxs)(
                    `div`,
                    {
                      className: `encounter-note`,
                      children: [
                        (0, z.jsx)(`h3`, { children: e.title }),
                        (0, z.jsx)(`p`, { children: scaledCheckText(e.text,u.scale) }),
                      ],
                    },
                    t,
                  ),
                ),
              ],
            }),
          ],
        }),
      a === `hints` &&
        (0, z.jsx)(Dr, { scene: e, run: l, settings: u, dispatch: r }),
      a === `checks` &&
        (0, z.jsxs)(`div`, {
          className: `scene-body`,
          children: [
            (0, z.jsxs)(`div`, {
              className: `section-intro`,
              children: [
                (0, z.jsx)(Te, { size: 20 }),
                (0, z.jsxs)(`div`, {
                  children: [
                    (0, z.jsx)(`h3`, {
                      children: `Checks and table distances`,
                    }),
                    (0, z.jsx)(`p`, {
                      children: `Call for a roll when the outcome is uncertain. Read obvious cues freely.`,
                    }),
                  ],
                }),
              ],
            }),
            u.rules !== `dnd` &&
              (0, z.jsxs)(`div`, {
                className: `notice`,
                children: [
                  (0, z.jsx)(`strong`, {
                    children:
                      u.rules === `stargate`
                        ? `Stargate conversions`
                        : `Custom table rules`,
                  }),
                  (0, z.jsx)(`p`, {
                    children:
                      u.rulesNotes ||
                      (u.rules === `stargate`
                        ? `Use Engineering or Technology for device checks. Apply your system’s equivalents to saves and damage.`
                        : `Add your check and damage equivalents in Session Setup.`),
                  }),
                ],
              }),
            u.scale !== `standard` &&
              (0, z.jsx)(`p`, { className: `muted`, children: Ye[u.scale] }),
            e.checks.map((e, t) =>
              (0, z.jsxs)(
                `div`,
                {
                  className: `encounter-note`,
                  children: [
                    (0, z.jsx)(`h3`, { children: e.label }),
                    (0, z.jsx)(`p`, { children: scaledCheckText(e.rule,u.scale) }),
                  ],
                },
                t,
              ),
            ),
            (0, z.jsxs)(`div`, {
              className: `encounter-note`,
              children: [
                (0, z.jsxs)(`h3`, { children: [t.title, ` terrain`] }),
                (0, z.jsx)(`p`, { children: t.terrain }),
              ],
            }),
            (0, z.jsxs)(`details`, {
              className: `reference-disclosure`,
              children: [
                (0, z.jsx)(`summary`, { children: `Map key and connections` }),
                (0, z.jsx)(`p`, { children: t.entry }),
                (0, z.jsx)(`div`, {
                  className: `key-list`,
                  children: t.markers.map((e) =>
                    (0, z.jsxs)(
                      `div`,
                      {
                        children: [
                          (0, z.jsx)(`strong`, {
                            className: `mono`,
                            children: e.key,
                          }),
                          (0, z.jsx)(`span`, { children: e.label }),
                        ],
                      },
                      e.key,
                    ),
                  ),
                }),
              ],
            }),
          ],
        }),
      (0, z.jsxs)(`footer`, {
        className: `scene-footer`,
        children: [
          (0, z.jsx)(`span`, {
            className: `muted`,
            children: d
              ? `This scene is marked complete.`
              : `Mark complete once the team moves on.`,
          }),
          (0, z.jsxs)(B, {
            small: !0,
            "aria-pressed": d,
            onClick: () => r({ type: `complete`, id: e.id }),
            children: [
              (0, z.jsx)(w, { size: 16 }),
              ` `,
              d ? `Completed` : `Mark scene complete`,
            ],
          }),
        ],
      }),
    ],
  });
}
function Yi({data:t,dispatch:n,active,ui,setUI,openEncounter,editHere}) {
  const workshopData=h.useContext(Ni);
  const s=Bi.some(tab=>tab.id===ui.tab)?ui.tab:"live";
  const p=ui.prep??[];
  const m=done=>setUI(current=>({...current,prep:typeof done==="function"?done(current.prep??[]):done}));
  const [l,u]=h.useState("run");
  const [modal,f]=h.useState(null);
  const d=active?modal:null;
  const v=()=>f(null);
  const y=tab=>setUI(current=>({...current,tab}));
  const b=id=>{n({type:"scene",id});u("run");y("live");};
  const index=Ve.indexOf(t.run.scene);
  const nextScene=Ve[index+1];
  const gate=nextScene==="B1"?"BREATH":nextScene==="C1"?"MEMORY":null;
  const nextBlocked=gate&&!t.run.permissions[gate];
  const prev=()=>{if(index>0)b(Ve[index-1]);};
  const next=()=>{
    if(!nextScene||nextBlocked)return;
    if(!gate){b(nextScene);return;}
    n({type:"travel",id:nextScene});
    u("run");
  };
  useMissionKeys(active&&s==="live",{
    "+":()=>n({type:"alert",change:1}),"=":()=>n({type:"alert",change:1}),
    "-":()=>n({type:"alert",change:-1}),n:next,p:prev,h:()=>n({type:"hide-clue"}),
    z:()=>n({type:"fog",map:Ue[t.run.scene].map,edit:"undo"}),
  });
  h.useEffect(()=>{
    if(workshopData?.party) {
      const scale=missionScale(partySettings(workshopData.party).level);
      if(t.settings.scale!==scale)n({type:"settings",settings:{scale}});
    }
  },[workshopData?.party?.level]);
  let x = { ...Ue[t.run.scene], ...t.edits.scenes[t.run.scene] },
    C = He.find((e) => e.id === x.map),
    ee = (e) => ({ ...Ge[e], ...t.edits.clues[e] }),
    T = (e) => f({ kind: `clue`, id: e });
  return (0, z.jsxs)(z.Fragment, {
    children: [
      (0, z.jsx)(`a`, {
        className: `skip-link`,
        href: `#workspace`,
        children: `Skip to mission`,
      }),
      z.jsxs("main",{className:"shell and-run-shell",id:"workspace",children:[
          z.jsxs("header",{className:"and-run-heading",children:[
            z.jsxs("div",{children:[z.jsx(V,{children:t.settings.title}),z.jsx("h1",{children:"The Last Human Door"})]}),
            z.jsx(B,{small:true,onClick:openEncounter,children:"Open encounter"}),
            z.jsx(B,{small:true,onClick:editHere,children:"Edit this map"}),
            z.jsx(B,{small:true,onClick:()=>f({kind:"prep"}),children:"5-minute prep"}),
          ]}),
          z.jsx("nav",{className:"and-run-tabs","aria-label":"Mission console",children:Bi.map(({id,label,icon})=>
            z.jsxs(B,{small:true,look:"ghost","aria-current":s===id?"page":undefined,onClick:()=>y(id),
              children:[z.jsx(icon,{size:15}),label]},id))}),
          t.run.projected &&
            (0, z.jsxs)(`div`, {
              className: `projection-banner`,
              role: `status`,
              children: [
                (0, z.jsx)(ye, { size: 18 }),
                (0, z.jsxs)(`span`, {
                  children: [
                    `Projecting clue `,
                    t.run.projected,
                    ` · `,
                    ee(t.run.projected).title,
                  ],
                }),
                (0, z.jsxs)(B, {
                  small: !0,
                  onClick: () => n({ type: `hide-clue` }),
                  children: [(0, z.jsx)(ce, { size: 15 }), ` Return to map`],
                }),
              ],
            }),
          s === `live` &&
            (0, z.jsxs)(`div`, {
              className: `workspace-grid`,
              children: [
                (0, z.jsx)(Wi, {
                  data: t,
                  map: C,
                  onMap: b,
                  openPrep: () => f({ kind: `prep` }),
                }),
                (0, z.jsxs)(`div`, {
                  className: `live-main`,
                  children: [
                    (0, z.jsx)(Ki, {
                      map: C,
                      data: t,
                      dispatch: n,
                      onScene: b,
                      expanded: () => f({ kind: `map` }),
                      stepper:z.jsx(SceneStepper,{index,length:Ve.length,previous:prev,next:nextScene?next:null,blocked:nextBlocked}),
                    }),
                    (0, z.jsx)(qi, {
                      scene: x,
                      map: C,
                      data: t,
                      dispatch: n,
                      onScene: b,
                      tab: l,
                      setTab: u,
                      previewClue: T,
                      projectClue:id=>n({type:"clue",id,mode:"project"}),
                      edit: () => f({ kind: `scene-edit`, id: x.id }),
                    }),
                  ],
                }),
                (0, z.jsxs)(`aside`, {
                  className: `control-column`,
                  "aria-label": `Live mission tracking`,
                  children: [
                    (0, z.jsx)(Cr, {
                      run: t.run,
                      dispatch: n,
                      scale: t.settings.scale,
                    }),
                    (0, z.jsx)(wr, { run: t.run, dispatch: n }),
                    (0, z.jsx)(Er, {
                      run: t.run,
                      map: C.id,
                      dispatch: n,
                      onScene: (e) => b(e, C.id === `03`),
                    }),
                    z.jsx(RunLog,{log:t.run.log,notes:t.run.notes,update:text=>n({type:"notes",text:text.slice(0,8000)})}),
                  ],
                }),
              ],
            }),
          s === `brief` && (0, z.jsx)(Vr, { onScene: (e) => b(e, !0) }),
          s === `materials` &&
            (0, z.jsx)(Hr, {
              data: t,
              onClue: T,
              onClueEdit: (e) => f({ kind: `clue-edit`, id: e }),
              onScene: b,
            }),
          s === `setup` &&
            (0, z.jsx)(Wr, {
              data: t,
              dispatch: n,
              onReset: () => f({ kind: `reset` }),
              onImport: (e) => f({ kind: `import`, data: e }),
              onEdit: (e) => f({ kind: `scene-edit`, id: e }),
            }),
          (0, z.jsxs)(`footer`, {
            className: `site-footer`,
            children: [
              (0, z.jsxs)(`span`, {
                children: [z.jsx(AndromedaLogo, {}), ` Ether City entry complex`],
              }),
              (0, z.jsx)(`span`, { children: `Private DM workspace` }),
            ],
          }),
        ],
      }),
      d?.kind === `prep` &&
        (0, z.jsx)(xr, {
          title: `Prepare in five minutes`,
          label: `DM quick start`,
          close: v,
          children: (0, z.jsx)(zr, {
            done: p,
            setDone: m,
            onSettings: () => {
              (y(`setup`), v());
            },
            onConsole: () => {
              (y(`live`), v());
            },
          }),
        }),
      d?.kind === `map` &&
        (0, z.jsxs)(xr, {
          title: C.title,
          label: `DM map ${C.id}`,
          close: v,
          wide: !0,
          children: [
            (0, z.jsx)(`div`, {
              className: `expanded-map`,
              children: (0, z.jsx)(
                Ui,
                {
                  map: C,
                  data: t,
                  dispatch: n,
                  onScene: (e) => {
                    (v(), b(e, !0));
                  },
                },
                C.id,
              ),
            }),
            (0, z.jsxs)(`div`, {
              className: `modal-actions`,
              children: [
                (0, z.jsx)(Gi, { settings: t.settings, dispatch: n }),
                (0, z.jsxs)(B, {
                  small: !0,
                  "aria-pressed": t.settings.keys,
                  onClick: () =>
                    n({
                      type: `settings`,
                      settings: { keys: !t.settings.keys },
                    }),
                  children: [(0, z.jsx)(ie, { size: 16 }), ` DM keys`],
                }),
                (0, z.jsxs)(B, {
                  small: !0,
                  "aria-pressed": t.settings.grid,
                  onClick: () =>
                    n({
                      type: `settings`,
                      settings: { grid: !t.settings.grid },
                    }),
                  children: [(0, z.jsx)(de, { size: 16 }), ` 5 ft grid`],
                }),
              ],
            }),
          ],
        }),
      d?.kind === `clue` &&
        (0, z.jsxs)(xr, {
          title: `Clue ${d.id} preview`,
          label: `Player handout`,
          close: v,
          wide: !0,
          children: [
            (0, z.jsx)(Lr, { clue: ee(d.id) }),
            (0, z.jsxs)(`div`, {
              className: `modal-actions`,
              children: [
                (0, z.jsxs)(B, {
                  small: !0,
                  look: `ghost`,
                  onClick: () => f({ kind: `clue-edit`, id: d.id }),
                  children: [(0, z.jsx)(Ae, { size: 16 }), ` Edit clue`],
                }),
                (0, z.jsxs)(B, {
                  small: !0,
                  disabled: t.run.found.includes(d.id),
                  onClick: () => n({ type: `clue`, id: d.id, mode: `found` }),
                  children: [
                    (0, z.jsx)(w, { size: 16 }),
                    ` `,
                    t.run.found.includes(d.id) ? `Marked found` : `Mark found`,
                  ],
                }),
                (0, z.jsxs)(B, {
                  look: `primary`,
                  onClick: () => {
                    (n({ type: `clue`, id: d.id, mode: `project` }), v());
                  },
                  children: [(0, z.jsx)(ye, { size: 16 }), ` Project clue`],
                }),
              ],
            }),
          ],
        }),
      d?.kind === `scene-edit` &&
        (0, z.jsx)(xr, {
          title: `Edit scene ${d.id}`,
          label: `Reusable DM material`,
          close: v,
          children: (0, z.jsx)(Kr, {
            scene: { ...Ue[d.id], ...t.edits.scenes[d.id] },
            dispatch: n,
            close: v,
          }),
        }),
      d?.kind === `clue-edit` &&
        (0, z.jsx)(xr, {
          title: `Edit clue ${d.id}`,
          label: `Reusable player material`,
          close: v,
          children: (0, z.jsx)(qr, { clue: ee(d.id), dispatch: n, close: v }),
        }),
      d?.kind === `reset` &&
        (0, z.jsxs)(xr, {
          title: `Start a fresh expedition?`,
          label: `Session setup`,
          close: v,
          children: [
            (0, z.jsx)(`p`, {
              className: `modal-copy`,
              children: `Clear this run’s Alert, permissions, clues, round clock, log and notes. Reuse your edited material and table settings in the new expedition.`,
            }),
            (0, z.jsxs)(`div`, {
              className: `modal-actions`,
              children: [
                (0, z.jsx)(B, { onClick: v, children: `Cancel` }),
                (0, z.jsx)(B, {
                  look: `danger`,
                  onClick: () => {
                    (n({ type: `reset` }), m([]), y(`live`), v());
                  },
                  children: `Start fresh run`,
                }),
              ],
            }),
          ],
        }),
      d?.kind === `import` &&
        (0, z.jsxs)(xr, {
          title: `Load this expedition backup?`,
          label: `Session setup`,
          close: v,
          children: [
            (0, z.jsxs)(`p`, {
              className: `modal-copy`,
              children: [
                `Restore `,
                (0, z.jsx)(`strong`, {
                  children: d.data.settings.title || `Ether City Expedition`,
                }),
                ` at Alert `,
                d.data.run.alert,
                `. This replaces the current run, material edits and table settings in this browser.`,
              ],
            }),
            (0, z.jsxs)(`div`, {
              className: `modal-actions`,
              children: [
                (0, z.jsx)(B, { onClick: v, children: `Cancel` }),
                (0, z.jsx)(B, {
                  look: `primary`,
                  onClick: () => {
                    (n({ type: `replace`, data: d.data }), y(`live`), v());
                  },
                  children: `Load backup`,
                }),
              ],
            }),
          ],
        }),
    ],
  });
}
const Zi = Object.fromEntries(He.map(map => [map.id, Oi(map.title,map.id)]));
function $i({ label: e, children: t }) {
  return (0, z.jsxs)(`section`, {
    className: `panel studio-panel`,
    children: [(0, z.jsx)(`h2`, { children: e }), t],
  });
}
function ea({ assets: e }) {
  return (0, z.jsx)(z.Fragment, {
    children: e.map((e) =>
      (0, z.jsx)(`option`, { value: e.id, children: e.name }, e.id),
    ),
  });
}
function ta({
  effect: e,
  assets: t,
  update: n,
  remove: r,
  mode: i,
  setMode: a,
  brush: o,
  setBrush: s,
}) {
  let c = wi(e.kind),
    l = e.strokes.length > 0;
  return (0, z.jsxs)(`div`, {
    className: `studio-effect-editor`,
    children: [
      (0, z.jsxs)(`label`, {
        children: [
          `Effect name`,
          (0, z.jsx)(`input`, {
            maxLength: 80,
            value: e.name,
            onChange: (e) => n({ name: e.target.value }),
          }),
        ],
      }),
      (0, z.jsxs)(`label`, {
        className: `studio-check`,
        children: [
          (0, z.jsx)(`input`, {
            type: `checkbox`,
            checked: e.on,
            onChange: (e) => n({ on: e.target.checked }),
          }),
          e.kind === `valve` || e.kind === `hatch`
            ? `Open`
            : e.kind === `walkway`
              ? `Folded`
              : `Play effect`,
        ],
      }),
      Ti(e.kind) &&
        (0, z.jsxs)(`label`, {
          children: [
            `Effect image`,
            (0, z.jsxs)(`select`, {
              value: e.asset,
              onChange: (e) => n({ asset: e.target.value }),
              children: [
                (0, z.jsx)(`option`, { value: ``, children: `Choose artwork` }),
                (0, z.jsx)(ea, { assets: t }),
              ],
            }),
          ],
        }),
      c &&
        (0, z.jsxs)(z.Fragment, {
          children: [
            (0, z.jsxs)(`label`, {
              children: [
                `Brush asset`,
                (0, z.jsxs)(`select`, {
                  value: e.asset,
                  onChange: (e) => n({ asset: e.target.value }),
                  children: [
                    (0, z.jsx)(`option`, {
                      value: ``,
                      children: `Procedural texture`,
                    }),
                    (0, z.jsx)(`optgroup`, {
                      label: `Included animated effects`,
                      children: (0, z.jsx)(ea, {
                        assets: Ci.filter((t) => t.brush === e.kind),
                      }),
                    }),
                    (0, z.jsx)(`optgroup`, {
                      label: `Imported art and GIFs`,
                      children: (0, z.jsx)(ea, {
                        assets: t.filter((e) => !e.brush),
                      }),
                    }),
                  ],
                }),
              ],
            }),
            (0, z.jsxs)(`div`, {
              className: `studio-brush-actions`,
              children: [
                (0, z.jsx)(B, {
                  small: !0,
                  "aria-pressed": i === `paint`,
                  onClick: () => a(i === `paint` ? `none` : `paint`),
                  children: `Paint on map`,
                }),
                (0, z.jsxs)(`label`, {
                  children: [
                    `Brush size`,
                    (0, z.jsxs)(`select`, {
                      value: o,
                      onChange: (e) => s(Number(e.target.value)),
                      children: [
                        (0, z.jsx)(`option`, { value: 28, children: `Small` }),
                        (0, z.jsx)(`option`, { value: 60, children: `Medium` }),
                        (0, z.jsx)(`option`, { value: 112, children: `Large` }),
                      ],
                    }),
                  ],
                }),
                (0, z.jsx)(B, {
                  small: !0,
                  disabled: !l,
                  onClick: () => n({ strokes: e.strokes.slice(0, -1) }),
                  children: `Undo paint`,
                }),
                (0, z.jsx)(B, {
                  small: !0,
                  disabled: !l,
                  onClick: () => {
                    (a(`none`), n({ strokes: [] }));
                  },
                  children: `Clear paint`,
                }),
              ],
            }),
          ],
        }),
      e.kind === `water` &&
        (0, z.jsxs)(z.Fragment, {
          children: [
            (0, z.jsxs)(`label`, {
              className: `studio-check`,
              children: [
                (0, z.jsx)(`input`, {
                  type: `checkbox`,
                  checked: e.follow,
                  onChange: (e) => n({ follow: e.target.checked }),
                }),
                ` Follow Alert`,
              ],
            }),
            (0, z.jsxs)(`label`, {
              children: [
                `Water level`,
                (0, z.jsx)(`select`, {
                  disabled: e.follow,
                  value: e.level,
                  onChange: (e) => n({ level: Number(e.target.value) }),
                  children: [0, 1, 2, 3, 4].map((e) =>
                    (0, z.jsxs)(`option`, { value: e, children: [e, `/4`] }, e),
                  ),
                }),
              ],
            }),
          ],
        }),
      (0, z.jsxs)(`div`, {
        className: `studio-field-pair`,
        children: [
          e.kind === `light` || (c && !e.asset)
            ? (0, z.jsxs)(`label`, {
                children: [
                  `Color`,
                  (0, z.jsx)(`input`, {
                    type: `color`,
                    value: e.color,
                    onChange: (e) => n({ color: e.target.value }),
                  }),
                ],
              })
            : null,
          (0, z.jsxs)(`label`, {
            children: [
              `Movement time (s)`,
              (0, z.jsx)(`input`, {
                type: `number`,
                min: `.25`,
                max: `20`,
                step: `.25`,
                value: e.seconds,
                onChange: (e) => {
                  let t = e.target.valueAsNumber;
                  Number.isFinite(t) &&
                    n({ seconds: Math.min(20, Math.max(0.25, t)) });
                },
              }),
            ],
          }),
        ],
      }),
      !l &&
        (0, z.jsxs)(z.Fragment, {
          children: [
            (0, z.jsx)(B, {
              small: !0,
              "aria-pressed": i === `place`,
              onClick: () => a(i === `place` ? `none` : `place`),
              children: `Position on map`,
            }),
            (0, z.jsx)(`div`, {
              className: `studio-field-pair`,
              children: [`width`, `height`].map((t) =>
                (0, z.jsxs)(
                  `label`,
                  {
                    children: [
                      t === `width` ? `Width (%)` : `Height (%)`,
                      (0, z.jsx)(`input`, {
                        type: `number`,
                        min: `1`,
                        max: `100`,
                        value: e[t],
                        onChange: (r) => {
                          let i = r.target.valueAsNumber;
                          if (!Number.isFinite(i)) return;
                          let a = Math.max(1, Math.min(100, i));
                          n(
                            t === `width`
                              ? { width: a, x: Math.min(e.x, 100 - a) }
                              : { height: a, y: Math.min(e.y, 100 - a) },
                          );
                        },
                      }),
                    ],
                  },
                  t,
                ),
              ),
            }),
          ],
        }),
      (0, z.jsx)(B, {
        small: !0,
        look: `danger`,
        onClick: r,
        children: `Remove effect`,
      }),
    ],
  });
}
const encounterBudgets=[
  [50,75,100],[100,150,200],[150,225,400],[250,375,500],[500,750,1100],[600,1000,1400],
  [750,1300,1700],[1000,1700,2100],[1300,2000,2600],[1600,2300,3100],[1900,2900,4100],
  [2200,3700,4700],[2600,4200,5400],[2900,4900,6200],[3300,5400,7800],[3800,6100,9800],
  [4500,7200,11700],[5000,8700,14200],[5500,10700,17200],[6400,13200,22000],
];
const difficulties=["Low","Moderate","High"];
const creatureThemes={
  Any:[],Guardians:["Construct","Humanoid","Monstrosity"],Aquatic:["Beast","Elemental","Aberration"],
  Ruins:["Construct","Ooze","Undead","Monstrosity"],Undead:["Undead"],Wilderness:["Beast","Plant","Fey"],
};
const encountersModes={auto:"Suggest a roster",scale:"Scale chosen creature counts",manual:"Keep chosen counts"};
const partySettings=party=>({level:Math.round(packNumber(party?.level,1,20,5)),size:Math.round(packNumber(party?.size,1,8,4))});
const missionScale=level=>level<=3?"low":level>=7?"high":"standard";
const defaultEncounter=(title="New encounter",theme="Any",difficulty="Moderate",scene="")=>({
  id:crypto.randomUUID(),title,theme,difficulty,scene,mode:"auto",roster:[],notes:"",
});
const builtInEncounters={
  "01":[{id:"dock-guard",title:"Optional dock security patrol",theme:"Guardians",difficulty:"Low",scene:"A2",mode:"auto",roster:[],notes:"Run only if the team provokes the dock defenses. Reskin the creatures as Ether City security systems."}],
  "02":[{id:"city-guard",title:"Custodian inspection · if hostile",theme:"Guardians",difficulty:"Moderate",scene:"B1",mode:"auto",roster:[],notes:"If negotiations turn into combat, use this roster as an alternative to the mission’s written drones."}],
  "03":[{id:"last-guard",title:"Gate sentinel · alternate combat",theme:"Guardians",difficulty:"High",scene:"C3",mode:"auto",roster:[],notes:"Use when the sentinel is hostile if you want an SRD roster. The shutoff and charter options still apply."}],
};
const monsterIndexURL="/assets/srd-monsters.json";
let monsterLibraryRequest;
function getMonsterLibrary() {
  monsterLibraryRequest??=fetch(monsterIndexURL).then(response=>{
    if(!response.ok)throw new Error("Creature library unavailable");
    return response.json();
  }).catch(error=>{monsterLibraryRequest=undefined;throw error;});
  return monsterLibraryRequest;
}
function useMonsterLibrary() {
  const [state,setState]=h.useState({creatures:[],error:false});
  h.useEffect(()=>{
    let mounted=true;
    getMonsterLibrary().then(creatures=>{if(mounted)setState({creatures,error:false});},()=>{if(mounted)setState({creatures:[],error:true});});
    return ()=>{mounted=false;};
  },[]);
  return state;
}

function packEncounters(value) {
  return packList(value,40).filter(item=>item&&typeof item==="object").map(item=>({
    ...defaultEncounter(packText(item.title,100)||"Encounter",Object.hasOwn(creatureThemes,item.theme)?item.theme:"Any",
      difficulties.includes(item.difficulty)?item.difficulty:"Moderate",packText(item.scene,12)),
    notes:packText(item.notes,5000),
    mode:Object.hasOwn(encountersModes,item.mode)?item.mode:"auto",
    roster:packList(item.roster,20).filter(row=>typeof row?.id==="string").map(row=>({
      id:packText(row.id,100),count:Math.round(packNumber(row.count,1,30,1)),
    })),
  }));
}

function xpBudget(party,difficulty) {
  return encounterBudgets[party.level-1][Math.max(0,difficulties.indexOf(difficulty))]*party.size;
}
function crValue(cr) {
  const [whole,denominator]=cr.split("/").map(Number);
  return whole/(denominator??1);
}
function matchTheme(monster,theme) {
  const types=creatureThemes[theme]??[];
  if(!types.length)return true;
  if(theme==="Aquatic")return types.includes(monster.type)&&(/Swim/i.test(monster.speed)||monster.name==="Water Elemental");
  return types.includes(monster.type);
}
function suggestRoster(creatures,encounter,party,budget) {
  const cap=Math.min(8,party.size+2);
  const safe=creatures.filter(creature=>creature.xp>0&&creature.xp<=budget&&crValue(creature.cr)<=party.level+(encounter.difficulty==="High"?1:0));
  const themed=safe.filter(creature=>matchTheme(creature,encounter.theme));
  const candidates=themed.length?themed:safe;
  let best=[];
  let bestScore=-Infinity;
  for(const creature of candidates) {
    for(let count=1;count<=Math.min(cap,Math.floor(budget/creature.xp));count++) {
      const xp=count*creature.xp;
      const left=budget-xp;
      const partner=count<cap?candidates.reduce((previous,item)=>item.id!==creature.id&&item.xp<=left&&item.xp>(previous?.xp??0)?item:previous,null):null;
      const total=xp+(partner?.xp??0);
      const bodies=count+(partner?1:0);
      const score=total/budget-Math.abs(Math.min(4,party.size)-bodies)*.026+(partner ? .015 : 0);
      if(score>bestScore) {
        bestScore=score;
        best=[{creature,count},...(partner?[{creature:partner,count:1}]:[])];
      }
    }
  }
  return best;
}
function encounterRoster(creatures,encounter,party) {
  const budget=xpBudget(party,encounter.difficulty);
  if(encounter.mode==="auto")return suggestRoster(creatures,encounter,party,budget);
  const selected=encounter.roster.map(row=>({...row,creature:creatures.find(creature=>creature.id===row.id)})).filter(row=>row.creature);
  if(encounter.mode==="manual")return selected;
  const total=selected.reduce((sum,row)=>sum+row.creature.xp*row.count,0);
  if(total===0)return selected;
  let remaining=budget;
  return selected.map(row=>{
    if(row.creature.xp===0)return row;
    const count=Math.min(30,Math.floor(remaining/row.creature.xp),Math.max(1,Math.floor(row.count*budget/total)));
    remaining-=count*row.creature.xp;
    return {...row,count};
  }).filter(row=>row.count>0);
}

function PartyControls({party,update,stock}) {
  return z.jsxs($i,{label:"Party & scaling",children:[
    z.jsxs("div",{className:"studio-field-pair",children:[
      z.jsxs("label",{children:["Player level",z.jsx("select",{"aria-label":"Player level",value:party.level,
        onChange:event=>update({...party,level:Number(event.target.value)}),
        children:Array.from({length:20},(_,index)=>z.jsx("option",{value:index+1,children:"Level "+(index+1)},index+1)),
      })]}),
      z.jsxs("label",{children:["Party size",z.jsx("select",{"aria-label":"Party size",value:party.size,
        onChange:event=>update({...party,size:Number(event.target.value)}),
        children:Array.from({length:8},(_,index)=>z.jsx("option",{value:index+1,children:index+1},index+1)),
      })]}),
    ]}),
    z.jsx("p",{className:"muted",children:stock
      ?"Sets combat XP budgets and the live mission’s guided checks and finale pacing."
      :"Sets combat XP budgets for encounters in this mission."}),
  ]});
}

function RosterReadout({rows,budget,loading,error,title}) {
  const encounterTracker=h.useContext(EncounterContext);
  const xp=rows.reduce((sum,row)=>sum+row.count*row.creature.xp,0);
  return z.jsxs("div",{className:"and-roster",children:[
    z.jsx("p",{className:"mono and-xp","data-over":xp>budget,children:xp.toLocaleString()+" / "+budget.toLocaleString()+" XP"+(xp>budget?" · Over budget":"")}),
    error?z.jsx("p",{role:"alert",children:"The offline creature library could not be loaded."})
      :loading?z.jsx("p",{children:"Loading the creature library…"})
      :rows.length===0?z.jsx("p",{className:"muted",children:"No creatures fit the current roster and budget."})
      :z.jsx("ul",{children:rows.map(({creature,count},index)=>z.jsxs("li",{children:[
        z.jsx("strong",{children:count+" × "+creature.name}),
        z.jsx("span",{className:"muted",children:" · CR "+creature.cr+" · AC "+creature.ac+" · HP "+creature.hp+" each"}),
        z.jsx("small",{children:creature.type+" · "+creature.speed+" · Initiative "+(creature.initiative||"—")+" · SRD 5.2.1 p. "+creature.page}),
      ]},creature.id+"-"+index))}),
    encounterTracker&&rows.length>0&&z.jsx(B,{small:true,onClick:()=>encounterTracker.add(rows,title),children:"Add monsters to tracker"}),
  ]});
}

function EncounterEditor({encounter,party,creatures,error,onUpdate,remove,scenes}) {
  const [query,setQuery]=h.useState("");
  const [monster,setMonster]=h.useState("");
  const [budgetOnly,setBudgetOnly]=h.useState(true);
  const budget=xpBudget(party,encounter.difficulty);
  const picks=creatures.filter(creature=>(!budgetOnly||creature.xp<=budget)&&creature.name.toLowerCase().includes(query.trim().toLowerCase()));
  const monsterId=picks.some(creature=>creature.id===monster)?monster:picks[0]?.id??"";
  const rows=encounterRoster(creatures,encounter,party);
  function addCreature() {
    if(!monsterId)return;
    const entry=encounter.roster.find(row=>row.id===monsterId);
    const roster=entry?encounter.roster.map(row=>row.id===monsterId?{...row,count:Math.min(30,row.count+1)}:row)
      :[...encounter.roster,{id:monsterId,count:1}];
    onUpdate({roster,mode:encounter.mode==="auto"?"scale":encounter.mode});
  }
  return z.jsxs("article",{className:"and-encounter",children:[
    z.jsxs("div",{className:"and-encounter-fields",children:[
      z.jsxs("label",{children:["Encounter name",z.jsx("input",{value:encounter.title,maxLength:100,onChange:event=>onUpdate({title:event.target.value})})]}),
      scenes?.length>0&&z.jsxs("label",{children:["Linked scene",z.jsx("select",{value:encounter.scene,onChange:event=>onUpdate({scene:event.target.value}),
        children:[z.jsx("option",{value:"",children:"Any scene on map"}),...scenes.map(id=>z.jsx("option",{value:id,children:id+" · "+Ue[id].title},id))]})]}),
      z.jsxs("label",{children:["Difficulty",z.jsx("select",{value:encounter.difficulty,onChange:event=>onUpdate({difficulty:event.target.value}),
        children:difficulties.map(difficulty=>z.jsx("option",{children:difficulty},difficulty))})]}),
      z.jsxs("label",{children:["Creature theme",z.jsx("select",{value:encounter.theme,onChange:event=>onUpdate({theme:event.target.value}),
        children:Object.keys(creatureThemes).map(theme=>z.jsx("option",{children:theme},theme))})]}),
      z.jsxs("label",{children:["Roster mode",z.jsx("select",{value:encounter.mode,onChange:event=>onUpdate({mode:event.target.value}),
        children:Object.entries(encountersModes).map(([id,label])=>z.jsx("option",{value:id,children:label},id))})]}),
    ]}),
    z.jsxs("div",{className:"and-encounter-picker",children:[
      z.jsx("input",{"aria-label":"Filter creature library",placeholder:"Find an SRD creature",value:query,onChange:event=>setQuery(event.target.value)}),
      z.jsx("select",{"aria-label":"Creature from D&D SRD",value:monsterId,onChange:event=>setMonster(event.target.value),
        children:picks.length?picks.map(creature=>z.jsx("option",{value:creature.id,children:creature.name+" · CR "+creature.cr+" · "+creature.xp.toLocaleString()+" XP"},creature.id))
          :z.jsx("option",{value:"",children:"No matching creatures"})}),
      z.jsx(B,{small:true,disabled:!monsterId,onClick:addCreature,children:"Add creature"}),
      z.jsxs("label",{children:[z.jsx("input",{type:"checkbox",checked:budgetOnly,onChange:event=>setBudgetOnly(event.target.checked)})," Fits party XP budget"]}),
    ]}),
    encounter.mode!=="auto"&&encounter.roster.length>0&&z.jsx("div",{className:"and-chosen-creatures",children:encounter.roster.map(row=>{
      const creature=creatures.find(monster=>monster.id===row.id);
      return z.jsxs("div",{children:[
        z.jsx("span",{children:creature?.name??row.id}),
        z.jsx("input",{type:"number",min:1,max:30,value:row.count,"aria-label":(creature?.name??row.id)+" count",
          onChange:event=>{const value=event.target.valueAsNumber;if(Number.isFinite(value))onUpdate({roster:encounter.roster.map(entry=>entry.id===row.id?{...entry,count:Math.max(1,Math.min(30,Math.round(value)))}:entry)});}}),
        z.jsx(B,{small:true,look:"ghost",onClick:()=>onUpdate({roster:encounter.roster.filter(entry=>entry.id!==row.id)}),children:"Remove"}),
      ]},row.id);
    })}),
    z.jsx(RosterReadout,{rows,budget,loading:!creatures.length,error,title:encounter.title}),
    z.jsxs("label",{children:["DM encounter notes",z.jsx("textarea",{rows:2,maxLength:5000,value:encounter.notes,onChange:event=>onUpdate({notes:event.target.value})})]}),
    z.jsx(B,{small:true,look:"ghost",onClick:remove,children:"Remove encounter"}),
  ]});
}

function EncounterWorkshop({board,party,update,stock,scenes}) {
  const {creatures,error}=useMonsterLibrary();
  const encounters=board.encounters??(stock?builtInEncounters[board.id]:[])??[];
  return z.jsxs($i,{label:"Combat encounters",children:[
    z.jsx("p",{className:"muted",children:"D&D 5.2.1 SRD creatures. Budgets use fifth-edition Low, Moderate, and High XP targets."}),
    ...encounters.map(encounter=>z.jsx(EncounterEditor,{encounter,party,creatures,error,scenes,
      onUpdate:patch=>update(encounters.map(item=>item.id===encounter.id?{...item,...patch}:item)),
      remove:()=>update(encounters.filter(item=>item.id!==encounter.id)),
    },encounter.id)),
    z.jsx(B,{small:true,onClick:()=>update([...encounters,defaultEncounter()]),children:"Add encounter"}),
  ]});
}
function LiveEncounters({board,map,scene,party}) {
  const {creatures,error}=useMonsterLibrary();
  const encounters=(board?.encounters??builtInEncounters[map]??[]).filter(item=>!item.scene||item.scene===scene);
  if(!encounters.length)return null;
  return z.jsxs("section",{className:"and-live-encounters",children:[
    z.jsx(V,{children:"Combat encounters · DM only"}),
    ...encounters.map(encounter=>z.jsxs("details",{className:"and-encounter",children:[
      z.jsx("summary",{children:encounter.title+" · "+encounter.difficulty}),
      encounter.notes&&z.jsx("p",{children:encounter.notes}),
      z.jsx(RosterReadout,{rows:encounterRoster(creatures,encounter,party),budget:xpBudget(party,encounter.difficulty),loading:!creatures.length,error,title:encounter.title}),
    ]},encounter.id)),
  ]});
}

const missionPackFormat="stargate-andromeda-mission";
const missionPackLimit=90*1024*1024;
const missionImageMime={png:"image/png",jpg:"image/jpeg",jpeg:"image/jpeg",gif:"image/gif",webp:"image/webp"};

const packText=(value,limit)=>typeof value==="string"?value.slice(0,limit):"";
const packNumber=(value,min,max,fallback)=>Number.isFinite(value)?Math.max(min,Math.min(max,value)):fallback;
const packList=(value,max)=>Array.isArray(value)?value.slice(0,max):[];
const packPoints=(value,max)=>packList(value,max).filter(point=>Array.isArray(point)&&point.length===2&&point.every(Number.isFinite))
  .map(([x,y])=>[packNumber(x,0,800,0),packNumber(y,0,500,0)]);

function packStroke(value, flood=false) {
  const points=packPoints(value?.points,500);
  if(!points.length)return null;
  return {size:packNumber(value.size,1,250,60),points,
    texture:Object.hasOwn(penTextures,value.texture)?value.texture:"solid",
    opacity:packNumber(value.opacity,.1,1,1),
    ...(Number.isFinite(value.softness)?{softness:packNumber(value.softness,0,1,.6)}:{}),
    ...(value.outline&&hasOutline(points)?{outline:true}:{}),
    ...(flood?{operation:value.operation==="paint"?"paint":"erase"}:{}),
    ...(value.eraseId?{eraseId:packText(value.eraseId,100)}:{})};
}

function packEffect(value,resolveAsset) {
  if(!Object.hasOwn(xi,value?.kind))return null;
  const base=ki(value.kind);
  const width=packNumber(value.width,1,100,base.width);
  const height=packNumber(value.height,1,100,base.height);
  const hasLightSpec=value.kind==="light"&&objectRecord(value.lighting);
  if(value.kind==="light"&&!hasLightSpec)delete base.lighting;
  return {...base,name:packText(value.name,100)||base.name,
    ...(hasLightSpec?{lighting:normalizeLighting(value.lighting)}:{}),
    ...(brushCanFollowAlert(value.kind)&&Number.isFinite(value.minAlert)?{minAlert:integerLevel(value.minAlert)}:{}),
    x:packNumber(value.x,0,hasLightSpec?100:100-width,Math.min(base.x,100-width)),
    y:packNumber(value.y,0,hasLightSpec?100:100-height,Math.min(base.y,100-height)),width,height,
    color:/^#[0-9a-f]{6}$/i.test(value.color)?value.color:base.color,
    seconds:packNumber(value.seconds,.15,60,base.seconds),
    on:typeof value.on==="boolean"?value.on:base.on,follow:!!value.follow,
    level:packNumber(value.level,0,4,base.level),asset:resolveAsset(value.asset)||base.asset,
    strokes:(Array.isArray(value.strokes)?value.strokes:[]).map(stroke=>packStroke(stroke)).filter(Boolean),
  };
}

function packBoard(value,resolveAsset,index) {
  if(!value||typeof value!=="object")throw new Error("Each mission map must be an object.");
  const board=Oi(packText(value.title,100).trim()||"Map "+(index+1));
  const floodZones=Object.fromEntries(floodStages.map(stage=>[stage,
    (Array.isArray(value.floodZones?.[stage])?value.floodZones[stage]:[]).map(area=>Array.isArray(area)?packPoints(area,1000):packStroke(area,true))
      .filter(area=>Array.isArray(area)?hasOutline(area):!!area),
  ]));
  return {...board,asset:resolveAsset(value.asset),notes:packText(value.notes,16000),grid:!!value.grid,
    fog:{enabled:!!value.fog?.enabled,strokes:(Array.isArray(value.fog?.strokes)?value.fog.strokes:[]).map(stroke=>packStroke(stroke)).filter(Boolean)},
    effects:(Array.isArray(value.effects)?value.effects:[]).map(effect=>packEffect(effect,resolveAsset)).filter(Boolean),
    floodZones,
    floodCumulative:value.floodCumulative!==false,
    floodOpacity:Object.fromEntries(floodStages.filter(stage=>Number.isFinite(value.floodOpacity?.[stage]))
      .map(stage=>[stage,packNumber(value.floodOpacity[stage],0,1,.7)])),
    lastEffectErase:packText(value.lastEffectErase,100),
    encounters:packEncounters(value.encounters),
    readAloud:packText(value.readAloud,16000),handout:packText(value.handout,16000),
  };
}

function rasterBytesMatch(bytes,extension) {
  const ascii=(start,length)=>String.fromCharCode(...bytes.subarray(start,start+length));
  switch(extension) {
    case "png": return bytes[0]===137&&ascii(1,3)==="PNG";
    case "jpg":
    case "jpeg": return bytes[0]===255&&bytes[1]===216;
    case "gif": return /^GIF8[79]a$/.test(ascii(0,6));
    case "webp": return ascii(0,4)==="RIFF"&&ascii(8,4)==="WEBP";
    default: return false;
  }
}

async function readMissionPack(file) {
  if(file.size>missionPackLimit)throw new Error("Mission Packs can be up to 90 MB.");
  let data;
  try{data=JSON.parse(await file.text());}
  catch{throw new Error("Choose a valid Andromeda Mission Pack JSON file.");}
  if(data?.format!==missionPackFormat||data.version!==1)throw new Error("This file is not an Andromeda Mission Pack version 1.");
  const input=data.mission;
  const title=packText(input?.title,100).trim();
  if(!title||!Array.isArray(input.boards)||input.boards.length<1||input.boards.length>40)
    throw new Error("A Mission Pack needs a title and 1–40 maps.");
  const references=new Map(Ci.map(asset=>[asset.id,asset.id]));
  const assets=[];
  const blobs=[];
  if(data.assets!==undefined&&(!Array.isArray(data.assets)||data.assets.length>120))
    throw new Error("Use an assets array with up to 120 images.");
  for(const asset of data.assets??[]) {
    const key=packText(asset?.id,120);
    const name=packText(asset?.name,140);
    const extension=name.split(".").at(-1)?.toLowerCase();
    const mime=missionImageMime[extension];
    if(!key||references.has(key)||!Object.hasOwn(missionImageMime,extension)||
       typeof asset.data!=="string"||asset.data.length>56*1024*1024)
      throw new Error("A pack image is invalid or has a duplicate ID.");
    let bytes;
    try{bytes=Uint8Array.fromBase64(asset.data);}
    catch{throw new Error("Invalid image data for "+name+".");}
    if(bytes.length>40*1024*1024||!rasterBytesMatch(bytes,extension))throw new Error("Invalid or oversized image "+name+".");
    const blob=new Blob([bytes],{type:mime});
    const image=await createImageBitmap(blob).catch(()=>{throw new Error("Could not open "+name+".");});
    const id=crypto.randomUUID();
    assets.push({id,name,width:image.width,height:image.height});
    image.close();
    references.set(key,id);
    blobs.push({id,blob});
  }
  function resolveAsset(id) {
    if(!id)return "";
    if(!references.has(id))throw new Error("The pack references a missing asset: "+packText(id,100));
    return references.get(id);
  }
  const boards=input.boards.map((board,index)=>packBoard(board,resolveAsset,index));
  const mapReferences=new Map(input.boards.map((board,index)=>[packText(board.id,120)||String(index+1),boards[index].id]));
  if(mapReferences.size!==boards.length)throw new Error("Map IDs in a mission pack must be unique.");
  boards.forEach((board,index)=>{
    board.routes=packList(input.boards[index].routes,40).map(route=>{
      const to=mapReferences.get(String(route?.to??""));
      if(!to||to===board.id)throw new Error("A scene link must point to a different map in the mission pack.");
      return {to,label:packText(route.label,80),match:route.match==="any"?"any":"all",
        permissions:permissionNames.filter(name=>Array.isArray(route.permissions)&&route.permissions.includes(name)),
        maxAlert:integerLevel(route.maxAlert??4)};
    });
  });
  const mission={id:crypto.randomUUID(),title,brief:packText(input.brief,16000),
    alert:integerLevel(input.alert),party:partySettings(input.party),boards};
  await storeWorkspaceBlobs(blobs);
  return {mission,assets};
}

async function saveMissionPack(mission,assets) {
  const keys=new Set(mission.boards.flatMap(board=>[board.asset,...board.effects.map(effect=>effect.asset)]).filter(Boolean));
  const packed=[];
  for(const asset of assets.filter(asset=>keys.has(asset.id))) {
    const blob=await ji(asset.id);
    if(!blob)throw new Error("Missing file for "+asset.name+".");
    packed.push({id:asset.id,name:asset.name,data:new Uint8Array(await blob.arrayBuffer()).toBase64()});
    keys.delete(asset.id);
  }
  if([...keys].some(key=>!Ci.some(asset=>asset.id===key)))throw new Error("The mission references a missing asset.");
  const filename=mission.title.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")||"mission";
  const {run,...template}=mission;
  const blob=new Blob([JSON.stringify({format:missionPackFormat,version:1,mission:template,assets:packed})],{type:"application/json"});
  if(blob.size>missionPackLimit)throw new Error("This pack exceeds 90 MB. Reduce the image sizes and try again.");
  const url=URL.createObjectURL(blob);
  const link=document.createElement("a");
  link.href=url;
  link.download=filename+".andromeda-mission.json";
  link.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
}

function MissionPackTools({mission,assets,install}) {
  const file=h.useRef(null);
  const [busy,setBusy]=h.useState(false);
  const [notice,setNotice]=h.useState("");
  async function importPack(event) {
    const input=event.currentTarget;
    const selected=input.files?.[0];
    input.value="";
    if(!selected)return;
    setBusy(true);
    setNotice("");
    try {
      const pack=await readMissionPack(selected);
      install(pack);
      setNotice("Installed "+pack.mission.title+".");
    } catch(error){setNotice(error.message||"Could not install that mission.");}
    finally{setBusy(false);}
  }
  async function exportPack() {
    setBusy(true);
    setNotice("");
    try{await saveMissionPack(mission,assets);setNotice("Mission Pack downloaded.");}
    catch(error){setNotice(error.message||"Could not export that mission.");}
    finally{setBusy(false);}
  }
  return z.jsxs(z.Fragment,{children:[
    z.jsx(B,{small:true,disabled:busy,onClick:()=>file.current?.click(),children:"Import Mission Pack"}),
    z.jsx("input",{type:"file",hidden:true,accept:".json,application/json",ref:file,onChange:importPack}),
    mission&&z.jsx(B,{small:true,disabled:busy,onClick:()=>void exportPack(),children:"Export Mission Pack"}),
    notice&&z.jsx("p",{className:"muted",role:"status",children:notice}),
  ]});
}

// Campaign data and map edits have distinct recovery paths and legacy keys.
const campaignSaveKey="last-human-door/v1";
const displaySaveKey="andromeda/display/v1";
const sessionArchiveKey="andromeda/sessions/v1";
const combatStoreKey="andromeda/mission-combat/v1";
const uiKey="andromeda/console-ui/v1";

function objectRecord(value) {
  return value!==null&&typeof value==="object"&&!Array.isArray(value);
}

function validPoints(points) {
  return Array.isArray(points)&&points.length>0&&points.every(point=>
    Array.isArray(point)&&point.length===2&&point.every(Number.isFinite));
}

function validMark(mark) {
  return objectRecord(mark)&&Number.isFinite(mark.size)&&validPoints(mark.points);
}

function validSavedBoard(board) {
  return objectRecord(board)&&typeof board.id==="string"&&typeof board.title==="string"
    &&typeof board.asset==="string"&&objectRecord(board.stock)
    &&typeof board.fog?.enabled==="boolean"&&Array.isArray(board.fog.strokes)&&board.fog.strokes.every(validMark)
    &&Array.isArray(board.effects)&&board.effects.every(effect=>objectRecord(effect)
      &&Object.hasOwn(xi,effect.kind)&&typeof effect.id==="string"&&[effect.x,effect.y,effect.width,effect.height,effect.seconds].every(Number.isFinite)
      &&Array.isArray(effect.strokes)&&effect.strokes.every(validMark))
    &&(!board.floodZones||(objectRecord(board.floodZones)&&Object.values(board.floodZones).every(areas=>
      Array.isArray(areas)&&areas.every(area=>Array.isArray(area)?validPoints(area):validMark(area)))))
    &&(!board.encounters||(Array.isArray(board.encounters)&&board.encounters.every(item=>item&&Array.isArray(item.roster))))
    &&(!board.routes||(Array.isArray(board.routes)&&board.routes.every(route=>objectRecord(route)&&typeof route.to==="string"&&Array.isArray(route.permissions))));
}

function validateWorkshop(raw) {
  try {
    const value=JSON.parse(raw);
    if(value?.version!==1||!Array.isArray(value.assets)||!Array.isArray(value.campaigns)||!objectRecord(value.originals))return null;
    if(!value.assets.every(asset=>asset&&typeof asset.id==="string"&&typeof asset.name==="string"
      &&Number.isFinite(asset.width)&&asset.width>0&&Number.isFinite(asset.height)&&asset.height>0))return null;
    if(!Object.values(value.originals).every(validSavedBoard))return null;
    if(!value.campaigns.every(mission=>objectRecord(mission)&&typeof mission.id==="string"&&typeof mission.title==="string"
      &&Array.isArray(mission.boards)&&mission.boards.every(validSavedBoard)
      &&(!mission.run||(objectRecord(mission.run)&&Array.isArray(mission.run.log)&&Array.isArray(mission.run.completed)
        &&objectRecord(mission.run.water)&&objectRecord(mission.run.permissions)))))return null;
    return value;
  } catch {return null;}
}

function validateRecord(raw) {
  try {const value=JSON.parse(raw);return objectRecord(value)?value:null;}
  catch {return null;}
}

function useProtectedState(key,validate,makeDefault,{readOnly=false,legacy=true}={}) {
  const [state,setState]=h.useState({status:"loading"});
  const [data,setData]=h.useState(null);
  const [saveError,setSaveError]=h.useState("");
  const [attempt,retry]=h.useReducer(value=>value+1,0);
  const known=h.useRef(null);
  const pending=h.useRef(null);
  const writing=h.useRef(false);
  h.useEffect(()=>{
    let disposed=false;
    let requestId=0;
    async function load() {
      const request=++requestId;
      try {
        const result=await loadSave(key,validate,legacy);
        if(disposed||request!==requestId)return;
        if(result.status==="rejected") {
          setData(null);
          setState(result);
          if(!readOnly)await preserveRejectedSave(key,result.raw).catch(()=>{});
          return;
        }
        const value=result.status==="empty"?makeDefault():result.value;
        known.current=value;
        setData(value);
        setState({status:"ready"});
      } catch(error) {
        if(!disposed&&request===requestId){
          setData(null);
          setState({status:"unavailable",error:error?.message??""});
        }
      }
    }
    void load();
    const unsubscribe=readOnly?subscribeToSave(key,load):null;
    return ()=>{disposed=true;unsubscribe?.();};
  },[key,readOnly,attempt]);
  h.useEffect(()=>{
    if(readOnly||state.status!=="ready"||!data||known.current===data)return;
    known.current=data;
    pending.current=data;
    if(writing.current)return;
    writing.current=true;
    async function flush() {
      while(pending.current) {
        const latest=pending.current;
        pending.current=null;
        try {
          await saveRecord(key,latest);
          setSaveError("");
        } catch(error) {
          setSaveError(error?.name==="QuotaExceededError"
            ?"Storage is full. Export a copy before closing."
            :"The latest changes could not be saved. Export a copy before closing.");
        }
      }
      writing.current=false;
    }
    void flush();
  },[data,state.status,readOnly,key]);

  async function replace(raw) {
    if(readOnly||!["rejected","unavailable"].includes(state.status))return;
    const value=raw===null?makeDefault():validate(raw);
    if(value===null)throw new Error("That backup is not a valid save for this section.");
    if(state.raw!==undefined)await preserveRejectedSave(key,state.raw);
    await saveRecord(key,value);
    known.current=value;
    setData(value);
    setSaveError("");
    setState({status:"ready"});
  }
  return {data,setData,state,saveError,retry,replace};
}

function downloadText(filename,text,type="text/plain") {
  const url=URL.createObjectURL(new Blob([text],{type}));
  const link=document.createElement("a");
  link.href=url;
  link.download=filename;
  link.click();
  setTimeout(()=>URL.revokeObjectURL(url),1500);
}

function SaveRecovery({title,store}) {
  const file=h.useRef(null);
  const [busy,setBusy]=h.useState(false);
  const [notice,setNotice]=h.useState("");
  const raw=store.state.raw;
  async function restore(value) {
    setBusy(true);
    setNotice("");
    try {await store.replace(value);}
    catch(error){setNotice(error.message||"Recovery failed. Your original save is still available.");}
    finally {setBusy(false);}
  }
  return z.jsxs("section",{className:"panel and-recovery",children:[
    z.jsx("h2",{children:title+" needs attention"}),
    z.jsx("p",{role:"alert",children:raw!==undefined
      ?"The saved data could not be loaded. Automatic saving is paused, and the original data is preserved."
      :"The saved data could not be opened. Check storage availability and retry."}),
    z.jsxs("div",{className:"and-actions",children:[
      z.jsx(B,{small:true,disabled:busy,onClick:store.retry,children:"Retry load"}),
      raw!==undefined&&z.jsx(B,{small:true,onClick:()=>downloadText(title.toLowerCase().replaceAll(" ","-")+"-original.json",raw,"application/json"),
        children:"Download original save"}),
      z.jsx(B,{small:true,disabled:busy,onClick:()=>file.current?.click(),children:"Restore from backup"}),
      raw!==undefined&&z.jsx(B,{small:true,disabled:busy,look:"danger",onClick:()=>{
        if(window.confirm("Start fresh? The rejected data will be kept as a recovery backup."))void restore(null);
      },children:"Start fresh"}),
    ]}),
    z.jsx("input",{type:"file",ref:file,hidden:true,accept:".json,application/json",onChange:async event=>{
      const input=event.currentTarget;
      const backup=input.files?.[0];
      input.value="";
      if(!backup)return;
      try {await restore(await backup.text());}
      catch {setNotice("Could not read that backup file.");}
    }}),
    notice&&z.jsx("p",{role:"alert",children:notice}),
  ]});
}

function loadUI() {
  try{return validateRecord(localStorage.getItem(uiKey))??{};}catch{return {};}
}

function validateCombatStore(raw) {
  const value=validateRecord(raw);
  if(!value||!Object.values(value).every(state=>objectRecord(state)
    &&Array.isArray(state.lineup)&&state.lineup.every(row=>typeof row?.name==="string"&&Array.isArray(row.options)
      &&typeof row.roll==="string"&&typeof row.attack==="string"&&Number.isFinite(row.initiative))
    &&Array.isArray(state.log)&&(!state.playerLog||Array.isArray(state.playerLog))))return null;
  return value;
}

function initialCombatStore() {
  return {[originalMissionId]:loadCombat()};
}

const defaultDisplay=()=>({source:{kind:"live",mission:originalMissionId},hold:null,blackout:false});

function validateDisplayState(raw) {
  const state=validateRecord(raw);
  if(!state||typeof state.blackout!=="boolean"||typeof state.source?.mission!=="string"
    ||!["live","preview"].includes(state.source.kind))return null;
  if(state.source.kind==="preview"&&typeof state.source.board!=="string")return null;
  const held=state.hold;
  if(held!==null&&(!objectRecord(held)||!["campaign","map","preview"].includes(held.kind)
    ||(held.kind==="campaign"?(!Ue[held.run?.scene]||!objectRecord(held.settings)||!He.some(map=>map.id===held.map))
      :!validSavedBoard(held.board))))return null;
  return state;
}

function customBoard(workspace,id,boardId) {
  return workspace.campaigns.find(mission=>mission.id===id)?.boards.find(board=>board.id===boardId);
}

function updateMission(setWorkspace,id,apply) {
  setWorkspace(current=>({...current,campaigns:current.campaigns.map(mission=>mission.id===id?apply(mission):mission)}));
}

function changeBoard(setWorkspace,missionId,boardId,apply) {
  if(missionId===originalMissionId) {
    setWorkspace(current=>({...current,originals:{...current.originals,[boardId]:apply(current.originals[boardId]??Zi[boardId])}}));
    return;
  }
  updateMission(setWorkspace,missionId,mission=>({...mission,boards:mission.boards.map(board=>board.id===boardId?apply(board):board)}));
}

function snapshotDisplay(source,workshop,campaign) {
  const {mission:missionId,kind}=source??defaultDisplay().source;
  if(missionId===originalMissionId) {
    if(kind==="preview") {
      const map=He.find(map=>map.id===source.board);
      if(!map)return null;
      return {kind:"preview",map:map.id,title:map.title,board:workshop.originals[map.id]??Zi[map.id],
        alert:integerLevel(source.alert),water:integerLevel(source.water),
        fog:campaign.run.fog[map.id]??{enabled:false,strokes:[]}};
    }
    const map=Ue[campaign.run.scene].map;
    return {kind:"campaign",map,title:He.find(item=>item.id===map).title,run:campaign.run,settings:campaign.settings,
      board:workshop.originals[map]??null,
      clue:campaign.run.projected?{...Ge[campaign.run.projected],...campaign.edits.clues[campaign.run.projected]}:null};
  }
  const mission=workshop.campaigns.find(item=>item.id===missionId);
  if(!mission)return null;
  const run=customRunState(mission);
  const board=mission.boards.find(board=>board.id===(kind==="preview"?source.board:run.scene));
  if(!board)return null;
  const handout=kind==="live"&&mission.boards.find(item=>item.id===run.projected);
  return {kind:"map",title:board.title,board,alert:kind==="preview"?integerLevel(source.alert):run.alert,
    water:kind==="preview"?integerLevel(source.water):customWaterLevel(run,board.id),
    handout:handout?.handout?{title:handout.title,body:handout.handout}:null};
}

function displayTitle(snapshot) {
  return snapshot?.clue?.title??snapshot?.handout?.title??snapshot?.title??"Awaiting map";
}

function PlayerDisplay({display,workshop,campaign}) {
  const [fullscreen,setFullscreen]=h.useState(false);
  const [fullscreenError,setFullscreenError]=h.useState(false);
  const desktop=window.location.protocol==="ether-app:";
  const snapshot=display.hold??snapshotDisplay(display.source,workshop,campaign);
  const board=snapshot?.board;
  const asset=workshop.assets.find(item=>item.id===board?.asset)??Ci.find(item=>item.id===board?.asset);
  const image=Mi(asset?.id??"");
  const stockMap=snapshot?.map?He.find(item=>item.id===snapshot.map):null;
  const art=image??(stockMap?"/mission/"+stockMap.file+".png":null);
  const ratio=asset?asset.width/asset.height:1586/992;
  async function toggleFullscreen() {
    setFullscreenError(false);
    try {
      if(document.fullscreenElement)await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch {
      setFullscreenError(true);
    }
  }
  h.useEffect(()=>{
    if(desktop)return;
    const sync=()=>setFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange",sync);
    sync();
    return ()=>document.removeEventListener("fullscreenchange",sync);
  },[desktop]);
  if(display.blackout)return z.jsx("main",{className:"and-blackout","aria-label":"Player display is blacked out"});
  return z.jsxs("main",{className:"player-surface"+(desktop?" player-desktop":"")+(fullscreen?" immersive":""),children:[
    z.jsxs("header",{className:"player-head",children:[
      z.jsxs("div",{className:"brand",children:[z.jsx(AndromedaLogo,{}),
        z.jsxs("div",{children:[z.jsx(V,{children:"Player display"}),z.jsx("strong",{children:displayTitle(snapshot)})]})]}),
      fullscreenError&&z.jsx("span",{role:"status",children:"Fullscreen could not be changed."}),
      desktop?z.jsxs("div",{className:"player-window-actions",children:[
        z.jsxs("a",{className:"btn btn-secondary btn-small",href:"/?view=player&command=fullscreen",
          target:"andromeda-player-command",title:"Toggle fullscreen (F11)",children:[
            z.jsx("span",{className:"player-fullscreen-enter",children:"Fullscreen"}),
            z.jsx("span",{className:"player-fullscreen-exit",children:"Exit fullscreen"}),
          ]}),
        ...[["minimize","Minimize","−"],["maximize","Maximize or restore","□"],["close","Close Player Display","×"]].map(([command,label,symbol])=>
          z.jsx("a",{className:"btn btn-secondary btn-small player-windowed",href:"/?view=player&command="+command,
            target:"andromeda-player-command",title:label,"aria-label":label,children:symbol},command)),
      ]}):z.jsx(B,{small:true,onClick:()=>void toggleFullscreen(),children:fullscreen?"Exit fullscreen":"Fullscreen"}),
    ]}),
    z.jsx("div",{className:"player-stage",children:!snapshot
      ?z.jsx("p",{className:"muted",children:"Awaiting a map from the DM."})
      :snapshot.clue?z.jsx(Lr,{clue:snapshot.clue})
      :snapshot.handout?z.jsxs("article",{className:"clue-sheet and-player-handout",children:[
        z.jsx(V,{children:"Player handout"}),z.jsx("h1",{children:snapshot.handout.title}),
        z.jsx("p",{className:"and-prose",children:snapshot.handout.body}),
      ]})
      :snapshot.kind==="campaign"?z.jsx(Hi,{map:stockMap,run:snapshot.run,settings:snapshot.settings,player:true,boardOverride:board})
      :z.jsx(Li,{board:{...board,fog:snapshot.fog??board.fog},image:art,ratio,alert:snapshot.alert,waterLevel:snapshot.water,player:true,
        campaignPreview:stockMap?{...nr(),alert:snapshot.alert,water:{[stockMap.id]:snapshot.water}}:null}),
    }),
  ]});
}

function DisplayControls({display,setDisplay,snapshot,follow}) {
  const isPreview=display.source?.kind==="preview";
  return z.jsxs("div",{className:"and-display-strip",children:[
    z.jsxs("div",{className:"and-display-status",role:"status",children:[
      z.jsx("span",{className:"and-display-dot","data-off":display.blackout}),
      z.jsx("span",{children:"Now showing"}),
      z.jsx("strong",{children:display.blackout?"Blackout":displayTitle(display.hold??snapshot)}),
      display.hold&&z.jsx("small",{children:"Hold"}),
      !display.hold&&!display.blackout&&isPreview&&z.jsx("small",{children:"Editor preview"}),
    ]}),
    z.jsxs("div",{className:"and-actions",children:[
      isPreview&&z.jsx(B,{small:true,onClick:follow,children:"Follow live mission"}),
      z.jsx(B,{small:true,disabled:!display.hold&&!snapshot,"aria-pressed":!!display.hold,
        onClick:()=>setDisplay(current=>({...current,hold:current.hold?null:snapshot})),
        children:display.hold?"Release hold":"Hold display"}),
      z.jsx(B,{small:true,"aria-pressed":display.blackout,onClick:()=>setDisplay(current=>({...current,blackout:!current.blackout})),
        children:display.blackout?"End blackout":"Blackout"}),
      z.jsx("a",{className:"btn btn-primary btn-small",href:"/?view=player",target:"andromeda-player",children:"Open Player Display"}),
    ]}),
  ]});
}

function SessionArchive({title,snapshot,restore,log,notes,combat}) {
  const [name,setName]=h.useState("");
  const [entries,setEntries]=h.useState(null);
  const [notice,setNotice]=h.useState("");
  const [busy,setBusy]=h.useState(false);
  const key=sessionArchiveKey+"/"+snapshot.missionId;
  h.useEffect(()=>{
    let active=true;
    readRecord(key).then(data=>{if(active)setEntries(data??[]);}).catch(()=>{if(active)setNotice("Saved sessions could not be opened.");});
    return ()=>{active=false;};
  },[key]);
  async function save(event) {
    event.preventDefault();
    if(!entries||!name.trim()||busy)return;
    setBusy(true);
    try {
      const entry={id:crypto.randomUUID(),name:name.trim(),at:Date.now(),snapshot};
      const next=[entry,...entries];
      await putRecord(key,next);
      setEntries(next);
      setName("");
      setNotice("Saved "+entry.name+".");
    } catch {setNotice("This session could not be saved.");}
    finally {setBusy(false);}
  }
  function exportLog() {
    const asLine=item=>new Date(item.at).toLocaleString()+"  "+item.text;
    const text=[title+" · Session recap",new Date().toLocaleString(),"","Mission log",
      ...[...log].reverse().map(asLine),"","DM notes",notes||"","",
      "Player rolls",...[...(combat.playerLog??[])].reverse().map(roll=>
        "Round "+roll.round+" · "+roll.name+" · "+roll.kind+" "+roll.total+(roll.note?" · "+roll.note:"")),
      "","Monster rolls",...[...combat.log].reverse().map(roll=>
        "Round "+roll.round+" · "+roll.name+" · "+roll.attack+" "+roll.total+(roll.target?" vs "+roll.target:"")),
    ].join("\r\n");
    downloadText("andromeda-session-recap.txt",text);
  }
  return z.jsxs("section",{className:"and-session-archive",children:[
    z.jsx("p",{children:"Save the current mission, map layers, and encounter lineup together."}),
    z.jsxs("form",{className:"and-control-row",onSubmit:save,children:[
      z.jsxs("label",{children:["Session name",z.jsx("input",{maxLength:100,value:name,onChange:event=>setName(event.target.value),placeholder:"Ether City · Session 2"})]}),
      z.jsx(B,{small:true,look:"primary",type:"submit",disabled:!entries||!name.trim()||busy,children:"Save session"}),
      z.jsx(B,{small:true,onClick:exportLog,children:"Export recap"}),
    ]}),
    notice&&z.jsx("p",{role:"status",children:notice}),
    entries?.length===0&&z.jsx("p",{className:"muted",children:"No named sessions for this mission yet."}),
    entries?.map(entry=>z.jsxs("div",{className:"and-archive-entry",children:[
      z.jsxs("div",{children:[z.jsx("strong",{children:entry.name}),z.jsx("small",{children:new Date(entry.at).toLocaleString()})]}),
      z.jsx(B,{small:true,onClick:()=>{
        if(window.confirm("Restore "+entry.name+"? Save your current session first if you want to return to it."))restore(entry.snapshot);
      },children:"Restore session"}),
    ]},entry.id)),
  ]});
}

function shortcutHandler(event,allowModal=false) {
  const target=event.target;
  return !event.defaultPrevented&&!event.repeat&&!event.altKey&&!event.ctrlKey&&!event.metaKey
    &&!(target instanceof Element&&target.closest("input, textarea, select, [contenteditable=true]"))
    &&(allowModal||!document.querySelector("dialog[open]"));
}

function useMissionKeys(active,actions) {
  h.useEffect(()=>{
    if(!active)return;
    function keydown(event) {
      if(!shortcutHandler(event))return;
      const key=event.key.toLowerCase();
      const action=actions[key];
      if(!action)return;
      event.preventDefault();
      action();
    }
    window.addEventListener("keydown",keydown);
    return ()=>window.removeEventListener("keydown",keydown);
  },[active,actions]);
}

const tableShortcuts=[
  ["+ / −","Raise or lower Alert"],["N / P","Next or previous scene"],
  ["H","Hide projected handout"],["Z","Undo the last fog stroke"],["B","Toggle blackout"],["?","Show shortcuts"],
];

function ShortcutList() {
  return z.jsx("dl",{className:"and-shortcuts",children:tableShortcuts.map(([key,label])=>
    z.jsxs("div",{children:[z.jsx("dt",{children:z.jsx("kbd",{children:key})}),z.jsx("dd",{children:label})]},key))});
}

function SceneStepper({index,length,previous,next,blocked}) {
  return z.jsxs("nav",{className:"and-scene-stepper","aria-label":"Scene navigation",children:[
    z.jsx(B,{small:true,disabled:index<=0,onClick:previous,children:"← Previous scene"}),
    z.jsx("span",{className:"muted",children:"Scene "+(index+1)+" of "+length}),
    z.jsx(B,{small:true,disabled:!next||!!blocked,onClick:next,children:"Next scene →"}),
  ]});
}

function Advanced({title,children,open}) {
  return z.jsxs("details",{className:"and-advanced",open,children:[z.jsx("summary",{children:title}),children]});
}

function isPlacedEffectControl(effect) {
  return ["valve","walkway","hatch","water","token","rotation"].includes(effect.kind)&&!effect.strokes.length;
}

function hasPlacedEffectControls(board) {
  return board.effects.some(isPlacedEffectControl);
}

function PlacedEffectControls({board,updateBoard}) {
  const placed=board.effects.filter(isPlacedEffectControl);
  if(!placed.length)return null;
  return z.jsxs("section",{className:"workbench-controls","aria-label":"Placed effect controls",children:[
    z.jsx(V,{children:"Placed effects"}),
    z.jsx("div",{className:"and-control-row",children:placed.map(effect=>z.jsx(B,{
      small:true,"aria-pressed":effect.on,onClick:()=>{
        updateBoard(current=>({...current,effects:current.effects.map(item=>item.id===effect.id?{...item,on:!item.on}:item)}));
        const cue=effect.kind==="valve"?(effect.on?"valve-close":"valve-open"):
          effect.kind==="walkway"?(effect.on?"walkway-restore":"walkway-fold"):
          effect.kind==="hatch"?(effect.on?"hatch-close":"hatch-open"):null;
        if(cue)sendSoundCue(cue);
      },
      children:(effect.name||xi[effect.kind])+" · "+(effect.on?
        ({valve:"Open",hatch:"Open",walkway:"Folded"}[effect.kind]??"On"):
        ({valve:"Closed",hatch:"Closed",walkway:"Extended"}[effect.kind]??"Off")),
    },effect.id))}),
  ]});
}

function CustomAlert({alert,change}) {
  return z.jsxs("section",{className:"panel and-custom-alert","data-alert":alert,children:[
    z.jsxs("div",{className:"and-alert-reading",children:[
      z.jsxs("div",{children:[z.jsx(V,{children:"City Alert"}),z.jsx("strong",{children:alert+" / 4"})]}),
      z.jsxs("div",{className:"and-actions",children:[
        z.jsx(B,{small:true,disabled:alert===0,"aria-label":"Lower Alert",onClick:()=>change(-1),children:"−"}),
        z.jsx(B,{small:true,disabled:alert===4,"aria-label":"Raise Alert",onClick:()=>change(1),children:"+"}),
      ]}),
    ]}),
    z.jsx("div",{className:"and-alert-steps","aria-label":"Set Alert level",children:Jn.map(level=>
      z.jsx(B,{small:true,"aria-pressed":alert===level,"aria-label":"Set Alert "+level,
        onClick:()=>change(level-alert),children:level},level))}),
  ]});
}

function RunLog({log,notes,update}) {
  return z.jsx(Advanced,{title:"Session notes & log",children:z.jsxs("div",{className:"and-log",children:[
    z.jsxs("label",{children:["DM notes",z.jsx("textarea",{rows:3,value:notes,maxLength:16000,onChange:event=>update(event.target.value)})]}),
    log.length?z.jsx("ol",{children:log.slice(0,30).map((item,index)=>z.jsxs("li",{children:[
      z.jsx("time",{children:new Date(item.at).toLocaleTimeString([], {hour:"2-digit",minute:"2-digit"})}),
      " ",item.text,
    ]},item.at+"-"+index))}):z.jsx("p",{className:"muted",children:"No session events yet."}),
  ]})});
}

function CustomRunConsole({mission,setWorkspace,active,onEdit,onEncounter}) {
  const run=customRunState(mission);
  const {boards}=mission;
  const index=boards.findIndex(board=>board.id===run.scene);
  const board=boards[index];
  const dispatch=action=>updateMission(setWorkspace,mission.id,current=>updateCustomRun(current,action));
  const updateBoard=apply=>changeBoard(setWorkspace,mission.id,board.id,apply);
  const jump=id=>dispatch({type:"scene",id});
  const exits=(board?.routes??[]).filter(route=>boards.some(item=>item.id===route.to));
  const next=exits.length?exits.find(route=>routeIsOpen(route,run))?.to:boards[index+1]?.id;
  const previous=()=>{if(index>0)jump(boards[index-1].id);};
  useMissionKeys(active,{
    "+":()=>dispatch({type:"alert",delta:1}),"=":()=>dispatch({type:"alert",delta:1}),
    "-":()=>dispatch({type:"alert",delta:-1}),n:()=>{if(next)jump(next);},p:previous,
    h:()=>dispatch({type:"hide-clue"}),
    z:()=>{if(board)updateBoard(current=>({...current,fog:{...current.fog,strokes:current.fog.strokes.slice(0,-1)}}));},
  });
  if(!board)return z.jsxs("main",{className:"shell",children:[
    z.jsx("h1",{children:mission.title||"Untitled mission"}),z.jsx(B,{onClick:onEdit,children:"Add a map in Map Editor"}),
  ]});
  const finished=run.completed.includes(board.id);
  return z.jsxs("main",{className:"shell and-run-shell",children:[
    z.jsxs("header",{className:"and-run-heading",children:[
      z.jsxs("div",{children:[z.jsx(V,{children:"Run mission"}),z.jsx("h1",{children:mission.title||"Untitled mission"})]}),
      z.jsx(B,{small:true,onClick:onEncounter,children:"Open encounter"}),
      z.jsx(B,{small:true,onClick:onEdit,children:"Edit this map"}),
    ]}),
    mission.brief&&z.jsx(Advanced,{title:"Mission briefing",children:z.jsx("p",{className:"and-prose",children:mission.brief})}),
    z.jsxs("div",{className:"and-run-grid",children:[
      z.jsxs("section",{className:"panel map-panel","aria-label":"Current scene map",children:[
        z.jsxs("header",{className:"map-head",children:[
          z.jsxs("div",{children:[z.jsx(V,{children:"Map "+(index+1)}),z.jsx("h2",{children:board.title})]}),
          z.jsx(SceneStepper,{index,length:boards.length,previous,next:next?()=>jump(next):null}),
        ]}),
        z.jsx(CustomMapTools,{board,updateBoard,alert:run.alert,water:{
          level:customWaterLevel(run,board.id),mode:run.water[board.id]??"alert",
          change:level=>dispatch({type:"water",map:board.id,level}),
        },stageControls:hasPlacedEffectControls(board)?z.jsx(PlacedEffectControls,{board,updateBoard}):null},board.id),
      ]}),
      z.jsxs("aside",{className:"and-run-sidebar","aria-label":"Live mission tracking",children:[
        z.jsx(CustomAlert,{alert:run.alert,change:delta=>dispatch({type:"alert",delta})}),
        z.jsxs("section",{className:"panel and-live-status",children:[
          z.jsx(V,{children:"Permissions"}),
          z.jsx("div",{className:"and-permissions",children:permissionNames.map(name=>
            z.jsx(B,{small:true,"aria-pressed":!!run.permissions[name],onClick:()=>dispatch({type:"permission",name}),children:name},name))}),
          z.jsxs("label",{children:["Jump to scene (DM)",z.jsx("select",{value:board.id,onChange:event=>jump(event.target.value),
            children:boards.map((item,index)=>z.jsx("option",{value:item.id,children:(index+1)+" · "+item.title+(run.completed.includes(item.id)?" ✓":"")},item.id))})]}),
          z.jsx(B,{small:true,"aria-pressed":finished,onClick:()=>dispatch({type:"complete"}),children:finished?"Scene complete":"Mark scene complete"}),
          run.projected?z.jsx(B,{small:true,onClick:()=>dispatch({type:"hide-clue"}),children:"Hide handout"}):
            board.handout&&z.jsx(B,{small:true,onClick:()=>dispatch({type:"project",id:board.id}),children:"Show handout"}),
        ]}),
      ]}),
      z.jsxs("section",{className:"panel and-run-detail",children:[
        board.readAloud&&z.jsx(Ir,{children:board.readAloud}),
        board.notes&&z.jsx(Advanced,{title:"DM scene notes",children:z.jsx("p",{className:"and-prose",children:board.notes})}),
        exits.length>0&&z.jsxs("section",{className:"and-exits","aria-label":"Scene exits",children:[
          z.jsx(V,{children:"Scene exits"}),
          exits.map((route,index)=>{
            const destination=boards.find(item=>item.id===route.to);
            const open=routeIsOpen(route,run);
            return z.jsxs("div",{className:"and-route-row",children:[
              z.jsx(B,{small:true,disabled:!open,onClick:()=>jump(route.to),children:route.label||destination.title}),
              z.jsx("small",{children:open?"Access open":"Locked · "+[
                route.permissions.length?(route.match==="any"?"Any of ":"All of ")+route.permissions.join(", "):"",
                route.maxAlert<4?"Alert "+route.maxAlert+" or lower":"",
              ].filter(Boolean).join(" · ")}),
            ]},route.to+"-"+index);
          }),
        ]}),
        z.jsx(LiveEncounters,{board,scene:board.id,party:partySettings(mission.party)}),
        z.jsx(RunLog,{log:run.log,notes:run.notes,update:text=>dispatch({type:"notes",text})}),
      ]}),
    ]}),
  ]});
}

function RouteEditor({board,boards,updateBoard}) {
  const routes=board.routes??[];
  const destinations=boards.filter(item=>item.id!==board.id);
  function setRoute(index,patch) {
    updateBoard(current=>({...current,routes:(current.routes??[]).map((item,i)=>i===index?{...item,...patch}:item)}));
  }
  return z.jsx(Advanced,{title:"Scene links & access",children:z.jsxs("div",{className:"and-route-editor",children:[
    z.jsx("p",{className:"muted",children:"Maps play in order by default. Add links to branch or require permissions."}),
    ...routes.map((route,index)=>z.jsxs("fieldset",{children:[
      z.jsx("legend",{children:"Exit "+(index+1)}),
      z.jsxs("div",{className:"and-control-row",children:[
        z.jsxs("label",{children:["Destination",z.jsx("select",{value:route.to,onChange:event=>setRoute(index,{to:event.target.value}),
          children:destinations.map(item=>z.jsx("option",{value:item.id,children:item.title},item.id))})]}),
        z.jsxs("label",{children:["Exit label",z.jsx("input",{maxLength:80,value:route.label??"",onChange:event=>setRoute(index,{label:event.target.value})})]}),
        z.jsxs("label",{children:["Highest Alert allowed",z.jsx("select",{value:route.maxAlert??4,onChange:event=>setRoute(index,{maxAlert:Number(event.target.value)}),
          children:Jn.map(value=>z.jsx("option",{value,children:value},value))})]}),
      ]}),
      z.jsxs("div",{className:"and-control-row",children:[
        ...permissionNames.map(name=>z.jsxs("label",{className:"and-check",children:[
          z.jsx("input",{type:"checkbox",checked:route.permissions.includes(name),onChange:event=>setRoute(index,{permissions:event.target.checked?
            [...route.permissions,name]:route.permissions.filter(value=>value!==name)})}),name,
        ]},name)),
        z.jsxs("label",{children:["Required permissions",z.jsx("select",{value:route.match??"all",onChange:event=>setRoute(index,{match:event.target.value}),
          children:[z.jsx("option",{value:"all",children:"All checked"}),z.jsx("option",{value:"any",children:"Any checked"})]})]}),
        z.jsx(B,{small:true,look:"ghost",onClick:()=>updateBoard(current=>({...current,routes:current.routes.filter((_,i)=>i!==index)})),
          children:"Remove link"}),
      ]}),
    ]},index)),
    z.jsx(B,{small:true,disabled:!destinations.length,onClick:()=>updateBoard(current=>({...current,routes:[
      ...(current.routes??[]),{to:destinations[0].id,label:"",permissions:[],match:"all",maxAlert:4},
    ]})),children:"Add scene link"}),
  ]})});
}

function AssetImport({setWorkspace,assign}) {
  const file=h.useRef(null);
  const [busy,setBusy]=h.useState(false);
  const [notice,setNotice]=h.useState("");
  async function upload(event) {
    const input=event.currentTarget;
    const files=[...input.files];
    input.value="";
    if(!files.length)return;
    setBusy(true);
    const imported=[],errors=[];
    for(const item of files) {
      try {imported.push(await U(item));}
      catch(error){errors.push(error.message||"Could not import "+item.name);}
    }
    if(imported.length){
      setWorkspace(current=>({...current,assets:[...current.assets,...imported]}));
      assign?.(imported[0].id);
    }
    setNotice([imported.length?imported.length+" imported.":"",...errors].filter(Boolean).join(" "));
    setBusy(false);
  }
  return z.jsxs(z.Fragment,{children:[
    z.jsx(B,{small:true,disabled:busy,onClick:()=>file.current?.click(),children:busy?"Importing…":"Import images / GIFs"}),
    z.jsx("input",{type:"file",hidden:true,ref:file,multiple:true,accept:".png,.jpg,.jpeg,.webp,.gif",onChange:upload}),
    notice&&z.jsx("span",{className:"muted",role:"status",children:notice}),
  ]});
}

function MapWorkshop({workspace,setWorkspace,campaign,dispatchCampaign,selected,selectMission,openRun,preview,ui,updateUI}) {
  const stock=selected===originalMissionId;
  const mission=workspace.campaigns.find(item=>item.id===selected);
  const boards=stock?He.map(map=>workspace.originals[map.id]??Zi[map.id]):mission?.boards??[];
  const [previewLevel,setPreviewLevel]=h.useState(null);
  const [previewWater,setPreviewWater]=h.useState(null);
  const board=boards.find(item=>item.id===ui.editorMap?.[selected])
    ??boards.find(item=>item.id===(stock?Ue[campaign.run.scene].map:customRunState(mission).scene))??boards[0];
  const alert=previewLevel?.id===selected?previewLevel.level:(stock?campaign.run.alert:customRunState(mission).alert);
  const waterMode=previewWater&&previewWater.board===board?.id?previewWater.mode:"alert";
  const waterLevel=waterMode==="alert"?alert:waterMode;
  const party=partySettings(stock?workspace.party:mission?.party);
  const currentMap=stock?He.find(map=>map.id===board?.id):null;
  function selectBoard(id) {
    updateUI(current=>({...current,editorMap:{...current.editorMap,[selected]:id}}));
  }
  function patchMission(patch) {
    updateMission(setWorkspace,selected,current=>({...current,...patch}));
  }
  function updateBoard(apply) {
    changeBoard(setWorkspace,selected,board.id,apply);
  }
  function newMission() {
    const map=Oi("Map 1");
    const next={id:crypto.randomUUID(),title:"Untitled mission",brief:"",alert:0,boards:[map]};
    setWorkspace(current=>({...current,campaigns:[...current.campaigns,next]}));
    selectMission(next.id);
  }
  function addMap() {
    const map=Oi("Map "+(boards.length+1));
    updateMission(setWorkspace,selected,current=>({...current,boards:[...current.boards,map]}));
    selectBoard(map.id);
  }
  const updateParty=party=>stock?setWorkspace(current=>({...current,party})):patchMission({party});
  const fog=stock&&board?campaign.run.fog[board.id]??{enabled:false,strokes:[]}:null;
  return z.jsxs("main",{className:"studio-shell and-editor-shell",children:[
    z.jsxs("header",{className:"and-run-heading",children:[
      z.jsxs("div",{children:[z.jsx(V,{children:"Prepare your table"}),z.jsx("h1",{children:"Map Editor"})]}),
      z.jsx(B,{small:true,onClick:newMission,children:"New mission"}),
      z.jsx(B,{small:true,look:"primary",onClick:()=>openRun(board?.id),children:"Run this mission"}),
    ]}),
    z.jsxs("div",{className:"panel and-editor-bar",children:[
      z.jsxs("label",{children:["Editing map",z.jsx("select",{value:board?.id??"",onChange:event=>selectBoard(event.target.value),
        children:boards.map((item,index)=>z.jsx("option",{value:item.id,children:(index+1)+" · "+item.title},item.id))})]}),
      !stock&&z.jsx(B,{small:true,onClick:addMap,children:"Add map"}),
      z.jsx(MissionPackTools,{mission,assets:workspace.assets,install:({mission,assets})=>{
        setWorkspace(current=>({...current,campaigns:[...current.campaigns,mission],assets:[...current.assets,...assets]}));
        selectMission(mission.id);
      }}),
    ]}),
    board&&z.jsxs("div",{className:"and-editor-grid",children:[
      z.jsxs("section",{className:"panel studio-canvas-panel","aria-label":"Map canvas",children:[
        z.jsxs("header",{className:"studio-canvas-head",children:[
          z.jsxs("div",{children:[z.jsx(V,{children:"Map preview"}),z.jsx("h2",{children:board.title||"Untitled map"})]}),
          z.jsxs("div",{className:"and-control-row",children:[
            z.jsxs("label",{children:["Preview Alert",z.jsx("select",{value:alert,onChange:event=>setPreviewLevel({id:selected,level:Number(event.target.value)}),
              children:Jn.map(value=>z.jsx("option",{value,children:value},value))})]}),
            z.jsx(B,{small:true,onClick:()=>preview({kind:"preview",mission:selected,board:board.id,alert,water:waterLevel}),children:"Show editor map to players"}),
          ]}),
        ]}),
        z.jsx(CustomMapTools,{board,updateBoard,alert,stock,water:{
          level:waterLevel,mode:waterMode,preview:true,change:mode=>setPreviewWater({board:board.id,mode}),
        },
          fogOverride:fog,updateFogOverride:stock?action=>dispatchCampaign(action.type==="stroke"?
            {type:"erase-fog",map:board.id,stroke:action.stroke}:{type:"fog",map:board.id,edit:action.edit??"enable"}):null,
        },board.id),
      ]}),
      z.jsxs("aside",{className:"studio-stack",children:[
        z.jsxs($i,{label:"Map artwork",children:[
          !stock&&z.jsxs("label",{children:["Map name",z.jsx("input",{value:board.title,maxLength:100,
            onChange:event=>updateBoard(current=>({...current,title:event.target.value}))})]}),
          z.jsxs("label",{children:["Map image",z.jsx("select",{value:board.asset,onChange:event=>updateBoard(current=>({...current,asset:event.target.value})),
            children:[z.jsx("option",{value:"",children:stock?"Use campaign original":"Choose an image"}),
              z.jsx(ea,{assets:[...workspace.assets,...Ci]})]})]}),
          z.jsx(AssetImport,{setWorkspace,assign:!board.asset&&!stock?id=>updateBoard(current=>({...current,asset:id})):undefined}),
          stock&&z.jsx(Advanced,{title:"Campaign layers",children:Object.entries(Si).map(([key,label])=>
            z.jsxs("label",{className:"studio-check",children:[z.jsx("input",{type:"checkbox",checked:board.stock[key],
              onChange:event=>updateBoard(current=>({...current,stock:{...current.stock,[key]:event.target.checked}}))}),label]},key))}),
        ]}),
        z.jsx(PartyControls,{party,update:updateParty,stock}),
        z.jsx(Advanced,{title:"Encounters & creature library",children:
          z.jsx(EncounterWorkshop,{board,party,stock,scenes:currentMap?.scenes,update:encounters=>updateBoard(current=>({...current,encounters}))})}),
        !stock&&z.jsxs(z.Fragment,{children:[
          z.jsx(Advanced,{title:"Mission & scene text",children:z.jsxs("div",{className:"and-editor-text",children:[
            z.jsxs("label",{children:["Mission name",z.jsx("input",{value:mission.title,maxLength:100,onChange:event=>patchMission({title:event.target.value})})]}),
            z.jsxs("label",{children:["Mission briefing",z.jsx("textarea",{value:mission.brief??"",rows:3,maxLength:16000,onChange:event=>patchMission({brief:event.target.value})})]}),
            ...[["readAloud","Read aloud"],["notes","DM scene notes"],["handout","Player handout"]].map(([key,label])=>
              z.jsxs("label",{children:[label,z.jsx("textarea",{rows:3,maxLength:16000,value:board[key]??"",
                onChange:event=>updateBoard(current=>({...current,[key]:event.target.value}))})]},key)),
          ]})}),
          z.jsx(RouteEditor,{board,boards,updateBoard}),
        ]}),
      ]}),
    ]}),
  ]});
}

const soundCueEvent="andromeda:game-audio";
const cueTriggers={
  "alert-up":"Alert rises",
  "alert-down":"Alert falls",
  "water-up":"Water rises",
  "water-down":"Water falls",
  "valve-open":"Valve opens",
  "valve-close":"Valve closes",
  "hatch-open":"Trapdoor opens",
  "hatch-close":"Trapdoor closes",
  "walkway-fold":"Walkway folds",
  "walkway-restore":"Walkway restores",
  "trap-fired":"Trap discharges",
  "permission":"Permission awarded",
  "finale-start":"Finale starts",
  "door-open":"City door opens",
  "scene-change":"Scene changes",
  "encounter-start":"Encounter starts",
};
const cueModes={once:"Play once",loop:"Start looping",stop:"Stop track"};
const defaultSoundBindings=[
  {id:"alert-pulse",trigger:"alert-up",level:"any",track:"gate-pulse",mode:"loop"},
  {id:"water-swoosh",trigger:"water-up",level:"any",track:"water-swoosh",mode:"once"},
];

function sendSoundCue(trigger,level) {
  window.dispatchEvent(new CustomEvent(soundCueEvent,{detail:{trigger,level}}));
}

function cueLevelChange(kind,before,after,emit=sendSoundCue) {
  if(after===before)return;
  emit(kind+(after>before?"-up":"-down"),after);
}

function campaignSoundChanges(before,after,emit=sendSoundCue) {
  if(before===after)return;
  cueLevelChange("alert",before.alert,after.alert,emit);
  const map=Ue[after.scene].map;
  if(Ue[before.scene].map===map)cueLevelChange("water",or(before,map),or(after,map),emit);
  if(before.scene!==after.scene)emit("scene-change");
  for(const valve of Object.keys(after.valves)) {
    if(before.valves[valve]!==after.valves[valve])emit(after.valves[valve]?"valve-open":"valve-close");
  }
  if(before.hatchOpen!==after.hatchOpen)emit(after.hatchOpen?"hatch-open":"hatch-close");
  if(ar(before)!==ar(after))emit(ar(after)?"walkway-fold":"walkway-restore");
  if(Object.keys(after.traps).some(key=>after.traps[key]==="discharged"&&before.traps[key]!=="discharged"))emit("trap-fired");
  if(ze.some(key=>after.permissions[key]&&!before.permissions[key]))emit("permission");
  if(before.finale.status==="idle"&&after.finale.status==="running")emit("finale-start");
  if(!before.finale.latched&&after.finale.latched)emit("door-open");
}

function SoundBindings({library,setLibrary,tryCue}) {
  function update(id,patch) {
    setLibrary(old=>({...old,bindings:old.bindings.map(binding=>binding.id===id?{...binding,...patch}:binding)}));
  }
  return z.jsxs("details",{className:"and-sound-cues",children:[
    z.jsx("summary",{children:"Event sound bindings"}),
    z.jsxs("div",{className:"and-cue-head",children:[
      z.jsxs("label",{children:[z.jsx("input",{type:"checkbox",checked:library.cuesEnabled,
        onChange:event=>setLibrary(old=>({...old,cuesEnabled:event.target.checked}))})," Enable event sounds"]}),
      z.jsx("p",{className:"muted",children:"Assign a built-in or imported track to a game event. A level filter matches the level reached."}),
    ]}),
    ...library.bindings.map((binding,index)=>{
      const number=index+1;
      const hasLevel=/^(alert|water)-/.test(binding.trigger);
      const track=library.tracks.find(item=>item.id===binding.track);
      return z.jsxs("div",{className:"and-cue-row",children:[
        z.jsxs("label",{children:["Event",z.jsx("select",{"aria-label":"Event for binding "+number,value:binding.trigger,
          onChange:event=>update(binding.id,{trigger:event.target.value,level:"any"}),
          children:Object.entries(cueTriggers).map(([value,label])=>z.jsx("option",{value,children:label},value))})]}),
        z.jsxs("label",{children:["Level reached",z.jsx("select",{"aria-label":"Level for binding "+number,value:hasLevel?binding.level:"any",
          disabled:!hasLevel,onChange:event=>update(binding.id,{level:event.target.value}),
          children:["any",0,1,2,3,4].map(value=>z.jsx("option",{value,children:value==="any"?"Any level":value},value))})]}),
        z.jsxs("label",{children:["Track",z.jsx("select",{"aria-label":"Track for binding "+number,value:binding.track,
          onChange:event=>update(binding.id,{track:event.target.value}),
          children:[z.jsx("option",{value:"",children:"Choose a track"}),...library.tracks.map(track=>z.jsx("option",{value:track.id,children:track.name},track.id))]})]}),
        z.jsxs("label",{children:["Action",z.jsx("select",{"aria-label":"Action for binding "+number,value:binding.mode,
          onChange:event=>update(binding.id,{mode:event.target.value}),
          children:Object.entries(cueModes).map(([value,label])=>z.jsx("option",{value,children:label},value))})]}),
        z.jsx(B,{small:true,disabled:!track,onClick:()=>tryCue(track,binding.mode),"aria-label":"Test binding "+number,children:"Test"}),
        z.jsx(B,{small:true,look:"ghost",onClick:()=>setLibrary(old=>({...old,bindings:old.bindings.filter(item=>item.id!==binding.id)})),
          "aria-label":"Remove binding "+number,children:"Remove"}),
      ]},binding.id);
    }),
    z.jsx(B,{small:true,disabled:library.bindings.length>=40,onClick:()=>setLibrary(old=>({...old,
      bindings:[...old.bindings,{id:crypto.randomUUID(),trigger:"alert-up",level:"any",track:"",mode:"once"}],
    })),children:"Add binding"}),
  ]});
}

const audioKinds=["Music","Ambience","SFX"];
const audioDefaults=[
  {id:"gate-pulse",name:"Andromeda pulse",kind:"Music",volume:56,loop:true},
  {id:"submerged",name:"Submerged ruins",kind:"Ambience",volume:63,loop:true},
  {id:"river-dock",name:"Underground river",kind:"Ambience",volume:58,loop:true},
  {id:"gate-open",name:"Gate activation",kind:"SFX",volume:78,loop:false},
  {id:"alert-tone",name:"Warning klaxon",kind:"SFX",volume:67,loop:false},
  {id:"bulkhead",name:"Bulkhead impact",kind:"SFX",volume:72,loop:false},
  {id:"water-swoosh",name:"Water swoosh",kind:"SFX",volume:76,loop:false},
  ...[
    ["valve-crank","Valve crank"],["trapdoor-drop","Trapdoor drop"],
    ["walkway-motor","Walkway motor"],["rune-unlocked","Permission chime"],
    ["gate-shutdown","Gate shutdown"],["scanner-ping","Scanner ping"],
    ["steam-burst","Steam burst"],["rockfall","Rockfall"],["energy-bolt","Energy bolt"],
    ["encounter-sting","Encounter stinger"],["iris-seal","Iris seal"],
  ].map(([id,name])=>({id,name,kind:"SFX",volume:68,loop:false})),
  ...[
    ["fire-crackle","Fire crackle"],["cavern-drips","Cavern drips"],
    ["ventilation-bed","Ventilation drone"],["city-power-hum","Ether City power hum"],
  ].map(([id,name])=>({id,name,kind:"Ambience",volume:54,loop:true})),
  {id:"ether-city-tension",name:"Ether City tension",kind:"Music",volume:52,loop:true},
].map(track=>({...track,url:"/audio/"+track.id+".ogg"}));

function audioSaved() {
  try {
    const value=JSON.parse(localStorage.getItem("andromeda/audio/v1"));
    if(Array.isArray(value?.tracks)&&Number.isFinite(value.master)) {
      const missing=audioDefaults.filter(track=>!value.tracks.some(saved=>saved.id===track.id));
      return {...value,tracks:[...value.tracks,...missing],
        bindings:Array.isArray(value.bindings)?value.bindings:defaultSoundBindings,
        cuesEnabled:value.cuesEnabled!==false};
    }
  } catch {}
  return {tracks:audioDefaults,master:65,bindings:defaultSoundBindings,cuesEnabled:true};
}

async function storeWorkspaceBlobs(items) {
  const database=await H();
  try {
    await new Promise((resolve,reject)=>{
      const transaction=database.transaction("images","readwrite");
      transaction.oncomplete=resolve;
      transaction.onerror=()=>reject(transaction.error);
      transaction.onabort=()=>reject(transaction.error);
      for(const {id,blob} of items)transaction.objectStore("images").put(blob,id);
    });
  } finally {database.close();}
}

async function removeWorkspaceBlob(id) {
  const database=await H();
  try {
    await new Promise((resolve,reject)=>{
      const transaction=database.transaction("images","readwrite");
      transaction.oncomplete=resolve;
      transaction.onerror=()=>reject(transaction.error);
      transaction.onabort=()=>reject(transaction.error);
      transaction.objectStore("images").delete(id);
    });
  } finally {database.close();}
}

function Soundboard({visible,close}) {
  const [library,setLibrary]=h.useState(audioSaved);
  const [playing,setPlaying]=h.useState({});
  const [kind,setKind]=h.useState("SFX");
  const [filter,setFilter]=h.useState("SFX");
  const [search,setSearch]=h.useState("");
  const [notice,setNotice]=h.useState("");
  const [busy,setBusy]=h.useState(false);
  const picker=h.useRef(null);
  const engines=h.useRef(new Map());
  const pending=h.useRef(new Map());
  function change(id,patch) {
    setLibrary(old=>({...old,tracks:old.tracks.map(track=>track.id===id?{...track,...patch}:track)}));
  }
  h.useEffect(()=>{
    try{localStorage.setItem("andromeda/audio/v1",JSON.stringify(library));}
    catch{setNotice("Audio settings could not be saved. Check available disk space.");}
    for(const track of library.tracks) {
      const engine=engines.current.get(track.id);
      if(engine){engine.audio.loop=engine.loopOverride??track.loop;engine.audio.volume=track.volume*library.master/10000;}
    }
  },[library]);

  function stop(id) {
    pending.current.delete(id);
    const engine=engines.current.get(id);
    if(!engine)return;
    engine.audio.pause();
    engine.audio.currentTime=0;
    engine.loopOverride=null;
    setPlaying(old=>({...old,[id]:false}));
  }
  function stopAll() {
    pending.current.clear();
    for(const id of engines.current.keys())stop(id);
  }

  async function play(track,mode="manual") {
    if(pending.current.has(track.id))return;
    let engine=engines.current.get(track.id);
    if(engine&&!engine.audio.paused) {
      if(mode==="manual"){engine.audio.pause();return;}
      engine.loopOverride=mode==="loop";
      engine.audio.loop=engine.loopOverride;
      if(mode==="once")engine.audio.currentTime=0;
      return;
    }
    const active=[...engines.current].filter(([id,item])=>!item.audio.paused&&!pending.current.has(id)).length;
    if(active+pending.current.size>=8){setNotice("Eight tracks are playing. Pause one to play another.");return;}
    const token={};
    pending.current.set(track.id,token);
    setNotice("");
    try {
      if(!engine) {
        const blob=track.url?null:await ji(track.id);
        if(pending.current.get(track.id)!==token)return;
        if(!track.url&&!blob)throw new Error("Audio file is missing");
        const objectURL=blob?URL.createObjectURL(blob):null;
        const audio=new Audio(track.url??objectURL);
        audio.preload="none";
        const show=value=>setPlaying(old=>({...old,[track.id]:value}));
        audio.onplay=()=>show(true);
        audio.onpause=()=>show(false);
        audio.onended=()=>show(false);
        engine={audio,objectURL,loopOverride:null};
        engines.current.set(track.id,engine);
      }
      engine.loopOverride=mode==="manual"?null:mode==="loop";
      engine.audio.loop=engine.loopOverride??track.loop;
      engine.audio.volume=track.volume*library.master/10000;
      if(mode==="once")engine.audio.currentTime=0;
      await engine.audio.play();
    } catch(error) {
      if(pending.current.get(track.id)===token)setNotice(error.name==="NotAllowedError"
        ?"Click Play on a track to unlock audio for this session."
        :"Could not play "+track.name+". Try a supported MP3, WAV, OGG, M4A, AAC or FLAC file.");
    } finally {
      if(pending.current.get(track.id)===token)pending.current.delete(track.id);
    }
  }

  function tryCue(track,mode) {
    if(mode==="stop"){stop(track.id);return;}
    void play(track,mode);
  }

  h.useEffect(()=>{
    if(!library.cuesEnabled)return;
    function fire({detail}) {
      for(const binding of library.bindings) {
        if(binding.trigger!==detail.trigger||(binding.level!=="any"&&Number(binding.level)!==detail.level))continue;
        const track=library.tracks.find(item=>item.id===binding.track);
        if(track)tryCue(track,binding.mode);
      }
    }
    window.addEventListener(soundCueEvent,fire);
    return ()=>window.removeEventListener(soundCueEvent,fire);
  },[library]);
  async function importAudio(event) {
    const input=event.currentTarget;
    const files=[...input.files];
    input.value="";
    if(!files.length)return;
    setBusy(true);
    setNotice("");
    try {
      const valid=files.filter(file=>/\.(mp3|wav|ogg|m4a|aac|flac)$/i.test(file.name)&&file.size<=60*1024*1024);
      if(!valid.length)throw new Error("Choose an MP3, WAV, OGG, M4A, AAC or FLAC file up to 60 MB.");
      const items=valid.map(blob=>({id:crypto.randomUUID(),blob}));
      await storeWorkspaceBlobs(items);
      setLibrary(old=>({...old,tracks:[...old.tracks,...items.map(({id,blob})=>({
        id,name:blob.name.replace(/\.[^.]+$/,"").slice(0,100),kind,volume:70,loop:kind!=="SFX",
      }))]}));
      setNotice(items.length+" track"+(items.length===1?"":"s")+" imported."+(valid.length===files.length?"":" Some files were skipped."));
    } catch(error){setNotice(error.message||"Could not import the audio files.");}
    finally{setBusy(false);}
  }
  async function remove(track) {
    if(track.url||pending.current.has(track.id))return;
    try {
      await removeWorkspaceBlob(track.id);
      stop(track.id);
      const engine=engines.current.get(track.id);
      if(engine?.objectURL)URL.revokeObjectURL(engine.objectURL);
      engines.current.delete(track.id);
      setLibrary(old=>({...old,tracks:old.tracks.filter(item=>item.id!==track.id),
        bindings:old.bindings.map(binding=>binding.track===track.id?{...binding,track:""}:binding)}));
    } catch {setNotice("The audio file could not be removed.");}
  }
  return z.jsxs("section",{className:"and-soundboard panel",hidden:!visible,"aria-label":"Live soundboard",children:[
    z.jsxs("div",{className:"and-sound-head",children:[
      z.jsxs("div",{children:[z.jsx(V,{children:"Table audio"}),z.jsx("h2",{children:"Live Soundboard"})]}),
      z.jsxs("label",{children:["Master ",library.master,"%",
        z.jsx("input",{type:"range","aria-label":"Master volume",min:0,max:100,value:library.master,onChange:event=>setLibrary(old=>({...old,master:event.target.valueAsNumber}))})]}),
      z.jsx(B,{small:true,look:"danger",onClick:stopAll,children:"Stop all"}),
      z.jsx(B,{small:true,look:"ghost",onClick:close,children:"Hide soundboard"}),
    ]}),
    z.jsx(Advanced,{title:"Import audio",children:z.jsxs("div",{className:"and-sound-import",children:[
      z.jsx("select",{"aria-label":"Import audio into",value:kind,onChange:event=>setKind(event.target.value),
        children:audioKinds.map(name=>z.jsx("option",{children:name},name))}),
      z.jsx(B,{small:true,disabled:busy,onClick:()=>picker.current?.click(),children:busy?"Importing…":"Import audio"}),
      z.jsx("input",{type:"file",multiple:true,hidden:true,accept:".mp3,.wav,.ogg,.m4a,.aac,.flac",ref:picker,onChange:importAudio}),
      z.jsx("span",{className:"muted",role:"status",children:notice||"Mix up to eight tracks at once."}),
    ]})}),
    z.jsx(SoundBindings,{library,setLibrary,tryCue}),
    z.jsxs("div",{className:"and-sound-filter",children:[
      z.jsx("nav",{"aria-label":"Sound categories",className:"and-actions",children:[...audioKinds,"Playing","All"].map(value=>
        z.jsx(B,{small:true,"aria-pressed":filter===value,onClick:()=>setFilter(value),children:value},value))}),
      z.jsx("input",{type:"search","aria-label":"Search sounds",placeholder:"Search sounds",value:search,onChange:event=>setSearch(event.target.value)}),
    ]}),
    z.jsx("p",{className:"muted",role:"status",children:notice||Object.values(playing).filter(Boolean).length+" playing · up to 8 tracks"}),
    z.jsx("div",{className:"and-sound-banks",children:audioKinds.filter(group=>filter===group||filter==="All"||filter==="Playing").map(group=>
      z.jsxs("section",{className:"and-sound-bank","aria-label":group,children:[
        z.jsx("h3",{children:group}),
        ...library.tracks.filter(track=>track.kind===group&&(filter!=="Playing"||playing[track.id])&&track.name.toLowerCase().includes(search.trim().toLowerCase())).map(track=>z.jsxs("article",{className:"and-sound-track","data-playing":!!playing[track.id],children:[
          track.url?z.jsx("strong",{children:track.name}):z.jsx("input",{"aria-label":"Track name",value:track.name,maxLength:100,onChange:event=>change(track.id,{name:event.target.value})}),
          z.jsxs("div",{className:"and-sound-track-actions",children:[
            z.jsx(B,{small:true,look:playing[track.id]?"primary":"secondary",onClick:()=>void play(track),"aria-label":(playing[track.id]?"Pause ":"Play ")+track.name,children:playing[track.id]?"Pause":"Play"}),
            z.jsx(B,{small:true,look:"ghost",onClick:()=>stop(track.id),"aria-label":"Stop "+track.name,children:"Stop"}),
            z.jsxs("label",{children:[z.jsx("input",{type:"checkbox",checked:track.loop,"aria-label":"Loop "+track.name,onChange:event=>change(track.id,{loop:event.target.checked})})," Loop"]}),
            !track.url&&z.jsx(B,{small:true,look:"ghost",onClick:()=>void remove(track),"aria-label":"Remove "+track.name,children:"Remove"}),
          ]}),
          z.jsx("input",{type:"range",min:0,max:100,value:track.volume,"aria-label":track.name+" volume",onChange:event=>change(track.id,{volume:event.target.valueAsNumber})}),
        ]},track.id)),
      ]},group))}),
  ]});
}

const EncounterContext=h.createContext(null);
const combatKey="andromeda/encounter/v1";
const maxCombatants=64;
const dicePattern=/^(\d{0,2})d(100|20|12|10|8|6|4|3|2)([+-]\d{1,3})?$/i;
const emptyCombat={lineup:[],round:0,turn:null,entry:0,title:"",autoRoll:true,alertStart:true,skip:true,log:[],playerLog:[]};

function loadCombat() {
  try {
    const value=JSON.parse(localStorage.getItem(combatKey));
    if(Array.isArray(value?.lineup)&&Array.isArray(value.log))return {...emptyCombat,...value};
  } catch {}
  return emptyCombat;
}
function makeCombatant(name,side,initiative,creature) {
  const bonus=Number(creature?.initiative?.replace("−","-"))||0;
  const attack=creature?.attacks?.[0];
  return {id:crypto.randomUUID(),name,side,initiative:initiative??(side==="monster"?die(20)+bonus:0),
    bonus,out:false,attack:attack?.name??"Attack",roll:attack?attackDice(attack.bonus):"1d20",
    strikes:creature?.strikes??1,options:creature?.attacks??[],creature:creature?.id??"",
  };
}
function makeMonsterGroup(rows) {
  return rows.flatMap(({creature,count})=>Array.from({length:Math.min(count,maxCombatants)},(_,index)=>
    makeCombatant(creature.name+(count>1?" "+(index+1):""),"monster",null,creature))).slice(0,maxCombatants);
}
function die(sides) {return 1+Math.floor(Math.random()*sides);}
function attackDice(bonus) {return "1d20"+(bonus>0?"+"+bonus:bonus<0?String(bonus):"");}
function diceRoll(expression) {
  const match=dicePattern.exec(expression.replace(/\s+/g,""));
  if(!match||Number(match[1])>20)return null;
  const dice=Array.from({length:Number(match[1]||1)},()=>die(Number(match[2])));
  if(!dice.length)return null;
  const modifier=Number(match[3]||0);
  return {dice,modifier,total:dice.reduce((sum,value)=>sum+value,modifier)};
}
function sortedInitiative(lineup) {return [...lineup].sort((a,b)=>b.initiative-a.initiative);}
function eligibleCombatant(row,state) {return !state.skip||!row.out;}
function nextCombatTurn(state) {
  const {lineup}=state;
  if(!lineup.some(row=>eligibleCombatant(row,state)))return state;
  const index=lineup.findIndex(row=>row.id===state.turn);
  for(let step=1;step<=lineup.length;step++) {
    const cursor=index+step;
    const row=lineup[cursor%lineup.length];
    if(eligibleCombatant(row,state))return {...state,turn:row.id,entry:state.entry+1,
      round:state.round===0?1:state.round+Number(cursor>=lineup.length)};
  }
  return state;
}
function combatReducer(state,action) {
  const lineup=state.lineup;
  switch(action.type) {
    case "add":return {...state,lineup:[...lineup,...action.rows].slice(0,maxCombatants),
      title:state.round||!action.title?state.title:action.title};
    case "edit":return {...state,lineup:lineup.map(row=>row.id===action.id?{...row,...action.patch}:row)};
    case "sort":return {...state,lineup:sortedInitiative(lineup)};
    case "initiatives":return {...state,lineup:sortedInitiative(lineup.map(row=>
      Object.hasOwn(action.values,row.id)?{...row,initiative:action.values[row.id]}:row))};
    case "move": {
      const from=lineup.findIndex(row=>row.id===action.from);
      const to=lineup.findIndex(row=>row.id===action.to);
      if(from<0||to<0||from===to)return state;
      const reordered=[...lineup];
      const [row]=reordered.splice(from,1);
      reordered.splice(to,0,row);
      return {...state,lineup:reordered};
    }
    case "remove":{
      const remaining=lineup.filter(row=>row.id!==action.id);
      if(state.turn!==action.id)return {...state,lineup:remaining};
      const next=nextCombatTurn({...state,lineup:lineup.map(row=>row.id===action.id?{...row,out:true}:row),skip:true});
      return {...next,skip:state.skip,lineup:remaining,turn:next.turn===action.id?null:next.turn};
    }
    case "activate":
      return action.id===state.turn?state:{...state,turn:action.id,round:state.round||1,entry:state.entry+1};
    case "next":return nextCombatTurn(state);
    case "player-roll": {
      const {roll}=action;
      const updated=roll.kind==="Initiative"?lineup.map(row=>row.id===roll.id?{...row,initiative:roll.total}:row):lineup;
      return {...state,lineup:updated,playerLog:[roll,...(state.playerLog??[])].slice(0,200)};
    }
    case "critical":{
      if(state.round>0||!state.alertStart)return state;
      const prepared=lineup.some(row=>row.side==="monster")?lineup:[...lineup,...action.rows].slice(0,maxCombatants);
      return nextCombatTurn({...state,title:state.title||action.title,lineup:sortedInitiative(prepared)});
    }
    case "end":return {...state,lineup:lineup.filter(row=>row.side==="party"),turn:null,round:0,title:""};
    case "setting":return {...state,[action.key]:action.value};
    case "roll":return {...state,log:[...action.results,...state.log].slice(0,200)};
    default:return state;
  }
}
function attackReadAloud(monster,target,attack,index=0) {
  const attacker=monster.name;
  const targetName=target?.name;
  const action=attack.toLowerCase();
  if(!targetName)return attacker+" readies "+(action==="attack"?"an attack":attack)+" and searches for an opening.";
  if(index>0) {
    const followUp=[" follows with "," presses the attack with "," strikes again with "][(index-1)%3];
    return attacker+followUp+(action==="attack"?"another blow":attack)+" aimed at "+targetName+".";
  }
  if(/bite|fang/.test(action))return attacker+" lunges at "+targetName+", snapping its jaws.";
  if(/claw|talon|rake|rend/.test(action))return attacker+" surges toward "+targetName+" and rakes the air with its claws.";
  if(/bow|bolt|arrow|dart/.test(action))return attacker+" takes aim and fires at "+targetName+".";
  if(/tentacle|whip|tail/.test(action))return attacker+" lashes out at "+targetName+" with a sweeping "+(action.includes("tail")?"tail":"strike")+".";
  if(/slam|fist|punch/.test(action))return attacker+" brings a crushing blow down toward "+targetName+".";
  if(/sword|axe|dagger|mace|maul|scimitar|spear|club|hammer/.test(action))
    return attacker+" levels its "+action+" at "+targetName+" and strikes.";
  if(/breath|beam|ray/.test(action))return attacker+" turns toward "+targetName+" and unleashes "+attack+".";
  if(action==="attack")return attacker+" closes in on "+targetName+" and strikes.";
  return attacker+" turns toward "+targetName+" and attacks with "+attack+".";
}

function criticalEncounterDefinition(board,scene,stockMap) {
  const encounters=board?.encounters??builtInEncounters[stockMap]??[];
  return encounters.find(item=>item.scene===scene&&scene)||encounters.find(item=>!item.scene)||
    encounters[0]||defaultEncounter("Alert 4 response","Guardians","High");
}

function EncounterTracker({visible,state,dispatch,close}) {
  const [side,setSide]=h.useState("party");
  const [name,setName]=h.useState("");
  const [initiative,setInitiative]=h.useState("");
  const [party,setParty]=h.useState("");
  const [selected,setSelected]=h.useState("");
  const [notice,setNotice]=h.useState("");
  const [targetId,setTargetId]=h.useState("");
  const [dragged,setDragged]=h.useState("");

  const announced=h.useRef(state.entry);
  const previousRound=h.useRef(state.round);
  const {lineup,round,turn,entry,log}=state;
  const active=lineup.find(row=>row.id===turn);
  const monsters=lineup.filter(row=>row.side==="monster");
  const chosen=monsters.find(row=>row.id===selected)??(active?.side==="monster"?active:monsters[0]);
  const targets=lineup.filter(row=>row.side==="party"&&!row.out);
  const last=log[0];
  const results=last?.batch?log.filter(item=>item.batch===last.batch):last?[last]:[];

  function pickTarget() {
    return targets.length?targets[die(targets.length)-1]:undefined;
  }
  function rollMonster(monster,{auto=false,one=false}={}) {
    const first=diceRoll(monster.roll);
    if(!first){setNotice("Use dice notation such as 1d20+5 or 2d6+3, up to 20 dice.");return;}
    const fixed=!auto&&targets.find(row=>row.id===targetId);
    const strikes=one?1:monster.strikes;
    const batch=crypto.randomUUID();
    const rolls=Array.from({length:strikes},(_,index)=>{
      const target=fixed||pickTarget();
      const rolled=index===0?first:diceRoll(monster.roll);
      return {id:crypto.randomUUID(),batch,entry,monster:monster.id,name:monster.name,attack:monster.attack,
        target:target?.name??"",text:attackReadAloud(monster,target,monster.attack,index),expression:monster.roll,
        round,auto,...rolled};
    });
    setNotice("");
    dispatch({type:"roll",results:rolls});
  }

  h.useEffect(()=>{
    if(previousRound.current===0&&round===1)sendSoundCue("encounter-start");
    previousRound.current=round;
    if(announced.current===entry)return;
    announced.current=entry;
    setSelected("");
    setTargetId("");
    if(state.autoRoll&&active?.side==="monster"&&!active.out)rollMonster(active,{auto:true});
  },[entry,round,active?.id,state.autoRoll]);

  function edit(id,patch){dispatch({type:"edit",id,patch});}
  function addCombatant(event) {
    event.preventDefault();
    if(!name.trim()||lineup.length>=maxCombatants)return;
    const value=initiative===""?null:Number(initiative);
    dispatch({type:"add",rows:[makeCombatant(name.trim(),side,value)]});
    setName("");setInitiative("");
  }
  function addParty() {
    const rows=party.split(/\r?\n/).map(line=>{
      const match=/^(.*?)\s*,\s*(-?\d+)\s*$/.exec(line);
      const member=(match?.[1]??line).trim().slice(0,80);
      return member?makeCombatant(member,"party",match?Math.max(-30,Math.min(99,Number(match[2]))):null):null;
    }).filter(Boolean);
    if(!rows.length)return;
    dispatch({type:"add",rows});
    setParty("");
  }
  function reorder(from,to){dispatch({type:"move",from,to});}
  function setAttack(event) {
    const option=chosen.options[Number(event.target.value)];
    if(option)edit(chosen.id,{attack:option.name,roll:attackDice(option.bonus)});
  }
  const activeMonster=active?.side==="monster";
  const turnLabel=active?activeMonster?"DM · Monster turn":"Party turn":round?"No active turn":"Ready to start";
  if(!visible)return null;
  return z.jsx(xr,{title:state.title||"Encounter",label:"DM combat console",close,wide:true,
    children:z.jsxs("section",{className:"and-combat","aria-label":"Encounter tracker",children:[
    z.jsxs("header",{className:"and-combat-head",children:[
      z.jsx("strong",{role:"status",className:"and-turn-status","data-monster":activeMonster,children:
        (round?"Round "+round+" · ":"")+turnLabel+(active?" · "+active.name+(active.out?" · Incapacitated":""):"")}),
      z.jsx(B,{small:true,look:"primary",disabled:!lineup.some(row=>eligibleCombatant(row,state)),onClick:()=>dispatch({type:"next"}),
        children:round?"Next turn":"Start encounter"}),
      z.jsx(B,{small:true,disabled:!round&&!monsters.length,onClick:()=>dispatch({type:"end"}),children:"End encounter"}),
    ]}),
    z.jsxs("div",{className:"and-combat-settings",children:[
      z.jsx(Advanced,{title:"Encounter options",children:
        [["alertStart","Start at Alert 4"],["autoRoll","Auto-roll on monster turns"],["skip","Skip incapacitated turns"]].map(([key,label])=>
          z.jsxs("label",{children:[z.jsx("input",{type:"checkbox",checked:state[key],onChange:event=>dispatch({type:"setting",key,value:event.target.checked})}),label]},key))}),
      z.jsx(B,{small:true,onClick:()=>dispatch({type:"sort"}),disabled:lineup.length<2,children:"Sort by initiative"}),
      z.jsx(B,{small:true,disabled:!monsters.length,onClick:()=>dispatch({type:"initiatives",values:Object.fromEntries(monsters.map(row=>[row.id,die(20)+row.bonus]))}),
        children:"Roll monster initiatives"}),
    ]}),
    z.jsxs("div",{className:"and-combat-grid",children:[
      z.jsxs("div",{className:"and-combat-lineup",children:[
        z.jsx("h3",{children:"Turn order"}),
        z.jsx("p",{className:"muted",children:"Drag a row to reorder, or use its arrows. Ending the encounter keeps your party in the lineup."}),
        lineup.length===0&&z.jsx("p",{className:"muted",children:"Add party members or monsters. You can load a prepared monster roster from a scene or the Workshop."}),
        z.jsx("ol",{className:"and-combatants",children:lineup.map((row,index)=>
          z.jsxs("li",{className:"and-combat-row","data-active":row.id===turn,"data-out":row.out,"data-combatant":row.id,
            "data-dragging":dragged===row.id,
            children:[
              z.jsx("span",{className:"and-drag-handle",title:"Drag to reorder "+row.name,
                onPointerDown:event=>{
                  if(event.button!==0)return;
                  event.preventDefault();
                  event.currentTarget.setPointerCapture(event.pointerId);
                  setDragged(row.id);
                },
                onPointerUp:event=>{
                  const target=document.elementFromPoint(event.clientX,event.clientY)?.closest("[data-combatant]");
                  if(target)reorder(row.id,target.dataset.combatant);
                  setDragged("");
                },
                onLostPointerCapture:()=>setDragged(""),children:"⠿"}),
              z.jsxs("div",{className:"and-combatant-name",children:[
                z.jsx("strong",{children:row.name}),z.jsx("small",{children:row.side==="monster"?"Monster · DM":"Party"}),
              ]}),
              z.jsx("input",{type:"number",min:-30,max:99,value:row.initiative,"aria-label":"Initiative for "+row.name,
                onChange:event=>edit(row.id,{initiative:Math.max(-30,Math.min(99,event.target.valueAsNumber||0))})}),
              z.jsxs("label",{className:"and-combat-out",children:[
                z.jsx("input",{type:"checkbox",checked:row.out,"aria-label":"Incapacitated "+row.name,onChange:event=>edit(row.id,{out:event.target.checked})}),
                "Incapacitated",
              ]}),
              z.jsxs("div",{className:"and-combat-actions",children:[
                z.jsx(B,{small:true,disabled:index===0,"aria-label":"Move "+row.name+" up",onClick:()=>reorder(row.id,lineup[index-1].id),children:"↑"}),
                z.jsx(B,{small:true,disabled:index===lineup.length-1,"aria-label":"Move "+row.name+" down",onClick:()=>reorder(row.id,lineup[index+1].id),children:"↓"}),
                z.jsx(B,{small:true,disabled:row.id===turn||!eligibleCombatant(row,state),"aria-label":"Set turn to "+row.name,
                  onClick:()=>dispatch({type:"activate",id:row.id}),children:"Turn"}),
                z.jsx(B,{small:true,look:"ghost","aria-label":"Remove "+row.name,onClick:()=>dispatch({type:"remove",id:row.id}),children:"Remove"}),
              ]}),
            ],
          },row.id))}),
        z.jsxs("form",{className:"and-combat-add",onSubmit:addCombatant,children:[
          z.jsxs("label",{children:["Side",z.jsx("select",{value:side,onChange:event=>setSide(event.target.value),children:[
            z.jsx("option",{value:"party",children:"Party member"}),z.jsx("option",{value:"monster",children:"Monster"}),
          ]})]}),
          z.jsxs("label",{children:["Combatant name",z.jsx("input",{value:name,maxLength:80,onChange:event=>setName(event.target.value)})]}),
          z.jsxs("label",{children:["Initiative",z.jsx("input",{type:"number",min:-30,max:99,value:initiative,placeholder:side==="monster"?"Auto":"0",
            onChange:event=>setInitiative(event.target.value)})]}),
          z.jsx(B,{small:true,type:"submit",disabled:!name.trim()||lineup.length>=maxCombatants,children:"Add combatant"}),
        ]}),
        z.jsx(PlayerRollEntry,{lineup,active,round,dispatch,rolls:state.playerLog??[]}),
        z.jsxs("details",{className:"and-party-bulk",children:[
          z.jsx("summary",{children:"Add party in bulk"}),
          z.jsxs("label",{children:["One name per line. Add a comma and initiative if already rolled.",z.jsx("textarea",{rows:3,maxLength:5000,
            placeholder:"Mira, 19\nTeal, 14",value:party,onChange:event=>setParty(event.target.value)})]}),
          z.jsx(B,{small:true,onClick:addParty,disabled:!party.trim()||lineup.length>=maxCombatants,children:"Add party"}),
        ]}),
      ]}),
      z.jsxs("div",{className:"and-combat-dice",children:[
        z.jsx("h3",{children:"Monster dice & targeting"}),
        !chosen?z.jsx("p",{className:"muted",children:"Add a monster to set up attack rolls."}):z.jsxs(z.Fragment,{children:[
          z.jsxs("label",{children:["Monster",z.jsx("select",{value:chosen.id,onChange:event=>setSelected(event.target.value),
            children:monsters.map(row=>z.jsx("option",{value:row.id,children:row.name},row.id))})]}),
          chosen.options.length>0&&z.jsxs("label",{children:["SRD attack",z.jsx("select",{
            value:chosen.options.findIndex(item=>item.name===chosen.attack),onChange:setAttack,
            children:[z.jsx("option",{value:-1,disabled:true,children:"Custom attack"}),
              ...chosen.options.map((item,index)=>z.jsx("option",{value:index,children:item.name+" ("+attackDice(item.bonus)+")"},item.name))],
          })]}),
          z.jsxs("label",{children:["Attack name",z.jsx("input",{value:chosen.attack,maxLength:65,onChange:event=>edit(chosen.id,{attack:event.target.value})})]}),
          z.jsxs("div",{className:"and-combat-dice-fields",children:[
            z.jsxs("label",{children:["Dice formula",z.jsx("input",{value:chosen.roll,maxLength:18,placeholder:"1d20+5",onChange:event=>edit(chosen.id,{roll:event.target.value})})]}),
            z.jsxs("label",{children:["Strikes per turn",z.jsx("input",{type:"number",min:1,max:6,value:chosen.strikes,onChange:event=>edit(chosen.id,{strikes:Math.max(1,Math.min(6,event.target.valueAsNumber||1))})})]}),
          ]}),
          z.jsxs("label",{children:["Manual roll target",z.jsx("select",{value:targets.some(row=>row.id===targetId)?targetId:"",onChange:event=>setTargetId(event.target.value),
            children:[z.jsx("option",{value:"",children:"Random eligible party member"}),...targets.map(row=>z.jsx("option",{value:row.id,children:row.name},row.id))]})]}),
          z.jsxs("div",{className:"and-combat-actions",children:[
            z.jsx(B,{small:true,onClick:()=>rollMonster(chosen,{one:true}),children:"Roll monster attack"}),
            z.jsx(B,{small:true,disabled:!targets.length,onClick:()=>setTargetId(pickTarget().id),children:"Pick random target"}),
          ]}),
        ]}),
        notice&&z.jsx("p",{role:"status",children:notice}),
        z.jsxs("section",{className:"and-read-aloud","aria-label":"Monster attack read aloud",children:[
          z.jsx(V,{children:last&&last.entry!==entry?"Read aloud · Last monster attack":"Read aloud · Monster attack"}),
          results.length>0?z.jsx("ol",{children:results.map(roll=>z.jsxs("li",{children:[
            z.jsx("p",{children:roll.text}),
            z.jsx("small",{children:(roll.target?"Target "+roll.target:"No eligible party target")+" · "+roll.expression+" · ["+roll.dice.join(", ")+"]"+(roll.modifier?" "+(roll.modifier>0?"+":"−")+" "+Math.abs(roll.modifier):"")}),
            z.jsx("strong",{className:"and-roll-total",children:"Total "+roll.total}),
          ]},roll.id))}):z.jsx("p",{className:"muted",children:"Attack narration and the random target appear when the monster rolls."}),
        ]}),
        log.length>0&&z.jsxs("details",{className:"and-roll-history",children:[
          z.jsx("summary",{children:"Roll history"}),
          z.jsx("ol",{children:log.map(roll=>z.jsx("li",{children:roll.name+" · "+(roll.attack||"Attack")+" · "+roll.total+(roll.target?" vs "+roll.target:"")},roll.id))}),
        ]}),
      ]}),
    ]}),
  ]})});
}

function PlayerRollEntry({lineup,active,round,dispatch,rolls}) {
  const party=lineup.filter(row=>row.side==="party");
  const [picked,setPicked]=h.useState("");
  const [kind,setKind]=h.useState("Check");
  const [total,setTotal]=h.useState("");
  const [note,setNote]=h.useState("");
  const player=party.find(row=>row.id===picked)??party.find(row=>row.id===active?.id)??party[0];
  if(!player)return null;
  function record(event) {
    event.preventDefault();
    const value=Number(total);
    if(total===""||!Number.isInteger(value))return;
    dispatch({type:"player-roll",roll:{
      key:crypto.randomUUID(),id:player.id,name:player.name,kind,total:value,note:note.trim(),round,at:Date.now(),
    }});
    setTotal("");
    setNote("");
  }
  const latest=rolls[0];
  return z.jsxs("section",{className:"and-player-rolls","aria-label":"Player roll entries",children:[
    z.jsx("h3",{children:"Record a player roll"}),
    z.jsxs("form",{className:"and-control-row",onSubmit:record,children:[
      z.jsxs("label",{children:["Player",z.jsx("select",{value:player.id,onChange:event=>setPicked(event.target.value),
        children:party.map(row=>z.jsx("option",{value:row.id,children:row.name},row.id))})]}),
      z.jsxs("label",{children:["Roll type",z.jsx("select",{value:kind,onChange:event=>{setKind(event.target.value);setTotal("");},
        children:["Check","Attack","Save","Damage","Initiative"].map(value=>z.jsx("option",{value,children:value},value))})]}),
      z.jsxs("label",{children:["Roll total",z.jsx("input",{type:"number",required:true,value:total,min:kind==="Initiative"?-30:-999,max:kind==="Initiative"?99:999,
        onChange:event=>setTotal(event.target.value)})]}),
      z.jsxs("label",{children:["Note (optional)",z.jsx("input",{value:note,maxLength:160,onChange:event=>setNote(event.target.value)})]}),
      z.jsx(B,{small:true,type:"submit",disabled:total==="",children:"Record roll"}),
    ]}),
    latest&&z.jsx("p",{className:"muted",role:"status",children:latest.name+" · "+latest.kind+" "+latest.total+(latest.note?" · "+latest.note:"")}),
    rolls.length>1&&z.jsx(Advanced,{title:"Player roll history",children:z.jsx("ol",{children:rolls.slice(0,20).map(roll=>
      z.jsx("li",{children:roll.name+" · "+roll.kind+" "+roll.total+(roll.note?" · "+roll.note:"")},roll.key))})}),
  ]});
}

function DesktopApp({player}) {
  const workshop=useProtectedState(bi,validateWorkshop,Ei,{readOnly:player});
  const campaign=useProtectedState(campaignSaveKey,ir,rr,{readOnly:player});
  const display=useProtectedState(displaySaveKey,validateDisplayState,defaultDisplay,{readOnly:player,legacy:false});
  const combatStore=useProtectedState(combatStoreKey,validateCombatStore,initialCombatStore,{readOnly:player,legacy:false});
  const [ui,setUI]=h.useState(loadUI);
  const [mode,setMode]=h.useState("run");
  const [soundboard,setSoundboard]=h.useState(false);
  const [encounter,setEncounter]=h.useState(false);
  const [panel,setPanel]=h.useState(null);
  const [restored,markRestored]=h.useReducer(value=>value+1,0);
  const [resume,setResume]=h.useState(true);
  const [quotaWarning,setQuotaWarning]=h.useState(false);
  const pendingCritical=h.useRef(new Set());
  const previousRun=h.useRef(null);
  const suppressRunEvents=h.useRef(false);
  const ready=[workshop,campaign,display,...(player?[]:[combatStore])].every(store=>store.state.status==="ready");
  const selected=workshop.data?.campaigns.some(mission=>mission.id===ui.mission)?ui.mission:originalMissionId;
  const stock=selected===originalMissionId;
  const mission=workshop.data?.campaigns.find(item=>item.id===selected);
  const run=stock?campaign.data?.run:customRunState(mission);
  const stockMap=stock&&run?Ue[run.scene].map:null;
  const board=stock?workshop.data?.originals[stockMap]:mission?.boards.find(item=>item.id===run.scene);
  const combat=combatStore.data?.[selected]??emptyCombat;
  const party=partySettings(stock?workshop.data?.party:mission.party);
  const title=stock?"The Last Human Door":mission.title||"Untitled mission";
  const sceneTitle=stock&&run?campaign.data.edits.scenes[run.scene]?.title??Ue[run.scene].title:board?.title;
  const dispatchCampaign=h.useCallback(action=>{
    if(action.type==="replace"||action.type==="reset")suppressRunEvents.current=true;
    campaign.setData(current=>vr(current,action));
  },[campaign.setData]);

  function dispatchFor(id,action) {
    combatStore.setData(current=>({...current,[id]:combatReducer(current[id]??emptyCombat,action)}));
  }
  function selectMission(id) {
    setUI(current=>({...current,mission:id,visited:true}));
    display.setData(current=>current.source?.kind==="preview"?current:{...current,source:{kind:"live",mission:id}});
    setResume(false);
  }
  function follow() {
    display.setData(current=>({...current,source:{kind:"live",mission:selected}}));
  }
  function runHere(boardId) {
    if(boardId) {
      if(stock) {
        const target=He.find(map=>map.id===boardId)?.scenes[0];
        if(target&&Ue[run.scene].map!==boardId)dispatchCampaign({type:"scene",id:target});
      } else updateMission(workshop.setData,selected,current=>updateCustomRun(current,{type:"scene",id:boardId}));
    }
    follow();
    setMode("run");
    setResume(false);
  }
  function editHere() {
    const id=stock?stockMap:run.scene;
    if(id)setUI(current=>({...current,editorMap:{...current.editorMap,[selected]:id}}));
    setMode("edit");
    setResume(false);
  }
  function openEncounter() {
    setSoundboard(false);
    setPanel(null);
    setMode("run");
    setEncounter(true);
    setResume(false);
  }
  const encounterTracker=ready&&!player?{
    add(rows,encounterTitle) {
      dispatchFor(selected,{type:"add",rows:makeMonsterGroup(rows),title:encounterTitle});
      openEncounter();
    },
    async critical() {
      if(!combat.alertStart)return;
      openEncounter();
      if(combat.round>0||pendingCritical.current.has(selected))return;
      const definition=criticalEncounterDefinition(board,stock?run.scene:undefined,stockMap);
      if(combat.lineup.some(row=>row.side==="monster")) {
        dispatchFor(selected,{type:"critical",rows:[],title:definition.title});
        return;
      }
      pendingCritical.current.add(selected);
      let rows=[];
      try {
        const creatures=await getMonsterLibrary();
        rows=encounterRoster(creatures,definition,party);
        if(!rows.length)rows=encounterRoster(creatures,defaultEncounter("Alert 4 response","Guardians","High"),party);
      } catch {}
      finally {pendingCritical.current.delete(selected);}
      const monsters=rows.length?makeMonsterGroup(rows):[makeCombatant("Security sentry","monster",null)];
      dispatchFor(selected,{type:"critical",rows:monsters,title:definition.title});
    },
  }:null;

  h.useEffect(()=>{
    if(player||!ready||!run)return;
    const previous=previousRun.current;
    previousRun.current={id:selected,run,board:board?.id};
    if(suppressRunEvents.current){suppressRunEvents.current=false;return;}
    if(previous?.id!==selected)return;
    if(stock)campaignSoundChanges(previous.run,run);
    else {
      cueLevelChange("alert",previous.run.alert,run.alert);
      if(previous.run.scene!==run.scene)sendSoundCue("scene-change");
      else cueLevelChange("water",customWaterLevel(previous.run,run.scene),customWaterLevel(run,run.scene));
      if(permissionNames.some(name=>run.permissions[name]&&!previous.run.permissions[name]))sendSoundCue("permission");
    }
    if(previous.run.alert<4&&run.alert===4)void encounterTracker.critical();
  },[ready,player,selected,run,board?.id]);

  h.useEffect(()=>{
    if(!player&&ready)try {localStorage.setItem(uiKey,JSON.stringify({...ui,mission:selected,visited:true}));}catch {}
  },[ui,selected,ready,player]);
  h.useEffect(()=>{
    if(player)return;
    let disposed=false;
    async function checkSpace() {
      const estimate=await navigator.storage?.estimate?.().catch(()=>null);
      if(!disposed&&estimate?.quota)setQuotaWarning(estimate.usage/estimate.quota>=.82);
    }
    void checkSpace();
    const timer=setInterval(()=>void checkSpace(),5*60*1000);
    return ()=>{disposed=true;clearInterval(timer);};
  },[player]);

  h.useEffect(()=>{
    if(player||!ready)return;
    function keydown(event) {
      if(!shortcutHandler(event,true))return;
      if(event.key.toLowerCase()==="b") {
        event.preventDefault();
        display.setData(current=>({...current,blackout:!current.blackout}));
      } else if(event.key==="Escape"&&!document.querySelector("dialog[open]")) {
        setSoundboard(false);
      } else if(event.key==="?"&&!document.querySelector("dialog[open]")) {
        event.preventDefault();
        setPanel("shortcuts");
      }
    }
    window.addEventListener("keydown",keydown);
    return ()=>window.removeEventListener("keydown",keydown);
  },[player,ready,display.setData]);

  if(player) {
    if(!ready)return z.jsx("main",{className:"and-blackout","aria-label":"Waiting for DM display"});
    return z.jsx(Ni.Provider,{value:workshop.data,children:z.jsx(PlayerDisplay,{
      display:display.data,workshop:workshop.data,campaign:campaign.data,
    })});
  }

  if(!ready)return z.jsxs("main",{className:"shell and-recovery-screen",children:[
    z.jsx(AndromedaLogo,{}),
    z.jsx("h1",{children:"Stargate: Andromeda DM"}),
    ...[["Campaign save",campaign],["Map and mission saves",workshop],["Player Display settings",display],["Encounter saves",combatStore]]
      .filter(([,store])=>["rejected","unavailable"].includes(store.state.status)).map(([title,store])=>z.jsx(SaveRecovery,{title,store},title)),
    [workshop,campaign,display,combatStore].some(store=>store.state.status==="loading")&&z.jsx("p",{role:"status",children:"Opening your table…"}),
  ]});

  function restore(snapshot) {
    suppressRunEvents.current=true;
    if(stock) {
      dispatchCampaign({type:"replace",data:snapshot.campaign});
      workshop.setData(current=>({...current,originals:snapshot.originals,party:snapshot.party}));
      setUI(current=>({...current,prep:snapshot.prep??[]}));
    } else updateMission(workshop.setData,selected,()=>snapshot.mission);
    combatStore.setData(current=>({...current,[selected]:snapshot.combat??emptyCombat}));
    markRestored();
    setPanel(null);
    follow();
    setMode("run");
  }
  const snapshot={missionId:selected,combat,...(stock?{
    campaign:campaign.data,originals:workshop.data.originals,party:workshop.data.party,prep:ui.prep??[],
  }:{mission})};
  const onSwitch=next=>{
    setMode(next);
    setResume(false);
  };
  const active=mode==="run"&&!encounter&&!panel;
  const failure=[["Campaign",campaign],["Map and mission",workshop],["Display",display],["Encounter",combatStore]].filter(([,store])=>store.saveError);

  return z.jsx(Ni.Provider,{value:workshop.data,children:
    z.jsx(AndromedaDispatch.Provider,{value:workshop.setData,children:z.jsx(EncounterContext.Provider,{value:encounterTracker,
      children:z.jsxs(z.Fragment,{children:[
        z.jsxs("header",{className:"and-command",children:[
          z.jsxs("nav",{className:"desktop-switcher and-command-row","aria-label":"DM workspace",children:[
            z.jsxs("div",{className:"desktop-brand",children:[z.jsx(AndromedaLogo,{}),z.jsx("span",{children:"Stargate: Andromeda DM"})]}),
            z.jsxs("label",{className:"and-mission-select",children:[
              z.jsx("span",{className:"sr-only",children:"Active mission"}),
              z.jsx("select",{value:selected,onChange:event=>selectMission(event.target.value),children:[
                z.jsx("option",{value:originalMissionId,children:"The Last Human Door"}),
                ...workshop.data.campaigns.map(item=>z.jsx("option",{value:item.id,children:item.title||"Untitled mission"},item.id)),
              ]}),
            ]}),
            z.jsx(B,{small:true,"aria-pressed":mode==="run",onClick:()=>onSwitch("run"),children:"Run mission"}),
            z.jsx(B,{small:true,"aria-pressed":mode==="edit",onClick:()=>onSwitch("edit"),children:"Map Editor"}),
            z.jsx(B,{small:true,"aria-expanded":encounter,onClick:openEncounter,children:combat.round?"Encounter · R"+combat.round:"Encounters"}),
            z.jsx(B,{small:true,"aria-expanded":soundboard,onClick:()=>setSoundboard(value=>!value),children:"Soundboard"}),
            z.jsxs("details",{className:"and-more",children:[
              z.jsx("summary",{children:"More"}),
              z.jsxs("div",{children:[
                z.jsx(B,{small:true,onClick:event=>{event.currentTarget.closest("details").open=false;setPanel("sessions");},children:"Sessions & recap"}),
                z.jsx(B,{small:true,onClick:event=>{event.currentTarget.closest("details").open=false;setPanel("shortcuts");},children:"Keyboard shortcuts"}),
              ]}),
            ]}),
          ]}),
          z.jsx(DisplayControls,{display:display.data,setDisplay:display.setData,
            snapshot:snapshotDisplay(display.data.source,workshop.data,campaign.data),follow}),
        ]}),
        resume&&sceneTitle&&(ui.visited||run.log.length>0||run.alert>0)&&z.jsxs("aside",{className:"and-resume",children:[
          z.jsxs("span",{children:[z.jsx("strong",{children:"Resume your session"})," · "+sceneTitle+" · Alert "+run.alert]}),
          z.jsx(B,{small:true,onClick:()=>runHere(),children:"Resume"}),
          z.jsx(B,{small:true,look:"ghost",onClick:()=>setResume(false),children:"Dismiss"}),
        ]}),
        quotaWarning&&z.jsx("p",{className:"and-storage-warning",role:"status",
          children:"Storage is getting low. Save a backup or free space before adding large maps or tracks."}),
        ...failure.map(([label,store])=>z.jsxs("div",{className:"and-storage-warning",role:"alert",children:[
          label+" · "+store.saveError,
          z.jsx(B,{small:true,onClick:()=>downloadText(label.toLowerCase()+"-save.json",JSON.stringify(store.data),"application/json"),children:"Export current data"}),
        ]},label)),
        z.jsx("div",{hidden:mode!=="run",children:stock?
          z.jsx(Yi,{data:campaign.data,dispatch:dispatchCampaign,active,ui,setUI,openEncounter,editHere}):
          z.jsx(CustomRunConsole,{mission,setWorkspace:workshop.setData,active,onEdit:editHere,onEncounter:openEncounter},selected)}),
        z.jsx("div",{hidden:mode!=="edit",children:z.jsx(MapWorkshop,{
          workspace:workshop.data,setWorkspace:workshop.setData,campaign:campaign.data,dispatchCampaign,selected,selectMission,
          openRun:runHere,preview:source=>display.setData(current=>({...current,source})),ui,updateUI:setUI,
        })}),
        z.jsx(Soundboard,{visible:soundboard,close:()=>setSoundboard(false)}),
        z.jsx(EncounterTracker,{visible:encounter,state:combat,dispatch:action=>dispatchFor(selected,action),close:()=>setEncounter(false)},selected+"/"+restored),
        panel==="shortcuts"&&z.jsx(xr,{title:"Keyboard shortcuts",label:"At the table",close:()=>setPanel(null),children:z.jsx(ShortcutList,{})}),
        panel==="sessions"&&z.jsx(xr,{title:"Sessions & recap",label:title,close:()=>setPanel(null),
          children:z.jsx(SessionArchive,{title,snapshot,restore,log:run.log,notes:run.notes,combat},selected)}),
      ]}),
    })}),
  });
}

const playerWindowRequested=new URLSearchParams(window.location.search).get("view")==="player";
Le.createRoot(document.getElementById("root")).render(z.jsx(DesktopApp,{player:playerWindowRequested}));

