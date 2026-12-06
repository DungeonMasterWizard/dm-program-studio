// Large saves and generated masks use IndexedDB. Legacy localStorage saves are
// read during migration and kept intact, including when validation fails.
const databaseName = "andromeda-table-v1";
const storeName = "records";
const revisionPrefix = "andromeda/revision/";
let connection;
let channel;

function openDatabase() {
  if (!connection) {
    connection = new Promise((resolve, reject) => {
      const request = indexedDB.open(databaseName, 1);
      request.onupgradeneeded = () => request.result.createObjectStore(storeName);
      request.onerror = () => reject(request.error);
      request.onblocked = () => reject(new Error("Close other Andromeda windows and try again."));
      request.onsuccess = () => {
        const database = request.result;
        database.onversionchange = () => {
          database.close();
          connection = undefined;
        };
        resolve(database);
      };
    }).catch(error => {
      connection = undefined;
      throw error;
    });
  }
  return connection;
}

export async function readRecord(key) {
  const database = await openDatabase();
  return new Promise((resolve, reject) => {
    const request = database.transaction(storeName).objectStore(storeName).get(key);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function putRecord(key, value) {
  const database = await openDatabase();
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(storeName, "readwrite");
    transaction.objectStore(storeName).put(value, key);
    transaction.oncomplete = () => resolve();
    transaction.onabort = () => reject(transaction.error || new Error("Save interrupted."));
  });
}

export function subscribeToSave(key, reload) {
  const onMessage = event => { if (event.data === key) reload(); };
  const onStorage = event => { if (event.key === revisionPrefix + key) reload(); };
  window.addEventListener("storage", onStorage);
  try {
    channel ??= new BroadcastChannel(databaseName);
    channel.addEventListener("message", onMessage);
  } catch {}
  return () => {
    window.removeEventListener("storage", onStorage);
    channel?.removeEventListener("message", onMessage);
  };
}

export async function saveRecord(key, value) {
  await putRecord(key, value);
  try {
    channel ??= new BroadcastChannel(databaseName);
    channel.postMessage(key);
    return;
  } catch {}
  try { localStorage.setItem(revisionPrefix + key, crypto.randomUUID()); } catch {}
}

export async function loadSave(key, validate, legacy = true) {
  const stored = await readRecord(key);
  const raw = stored === undefined && legacy ? localStorage.getItem(key) : stored;
  if (raw === null || raw === undefined) return {status:"empty"};
  const serialized = typeof raw === "string" ? raw : JSON.stringify(raw);
  const value = validate(serialized);
  return value === null ? {status:"rejected", raw:serialized} : {status:"ready", value};
}

export async function preserveRejectedSave(key, raw) {
  const backupKey = "recovery/" + key;
  const backups = await readRecord(backupKey) ?? [];
  if (backups.some(backup => backup.raw === raw)) return;
  await putRecord(backupKey, [{at:Date.now(), raw}, ...backups].slice(0, 5));
}

export const originalMissionId = "campaign-original";
export const permissionNames = ["BREATH", "MEMORY", "WITNESS"];

export function integerLevel(value) {
  return Number.isFinite(value) ? Math.min(4, Math.max(0, Math.round(value))) : 0;
}

export function customRunState(mission) {
  const saved = mission.run ?? {};
  const {boards} = mission;
  return {
    scene:boards.some(board => board.id === saved.scene) ? saved.scene : boards[0]?.id,
    alert:integerLevel(saved.alert ?? mission.alert),
    water:saved.water ?? {},
    permissions:saved.permissions ?? {},
    completed:saved.completed ?? [],
    projected:boards.some(board => board.id === saved.projected) ? saved.projected : null,
    notes:saved.notes ?? "",
    log:saved.log ?? [],
  };
}

export function updateCustomRun(mission, action) {
  const run = customRunState(mission);
  let changes, line;
  switch (action.type) {
    case "scene": {
      const board = mission.boards.find(board => board.id === action.id);
      if (!board || run.scene === board.id) return mission;
      changes = {scene:board.id, projected:null};
      line = "Scene opened: " + board.title;
      break;
    }
    case "alert": {
      const alert = integerLevel(action.value ?? run.alert + action.delta);
      if (run.alert === alert) return mission;
      changes = {alert};
      line = "Alert " + run.alert + " → " + alert;
      break;
    }
    case "water": {
      const level = action.level === "alert" ? "alert" : integerLevel(action.level);
      if (run.water[action.map] === level) return mission;
      changes = {water:{...run.water, [action.map]:level}};
      line = "Water: " + (level === "alert" ? "follows Alert" : "level " + level);
      break;
    }
    case "permission":
      if (!permissionNames.includes(action.name)) return mission;
      changes = {permissions:{...run.permissions, [action.name]:!run.permissions[action.name]}};
      line = (changes.permissions[action.name] ? "Awarded " : "Removed ") + action.name;
      break;
    case "complete": {
      const completed = run.completed.includes(run.scene);
      changes = {completed:completed ? run.completed.filter(id => id !== run.scene) : [...run.completed,run.scene]};
      line = completed ? "Reopened scene" : "Scene complete";
      break;
    }
    case "project":
      if (!mission.boards.some(board => board.id === action.id && board.handout)) return mission;
      changes = {projected:action.id};
      line = "Showed player handout";
      break;
    case "hide-clue":
      if (!run.projected) return mission;
      changes = {projected:null};
      break;
    case "notes":
      changes = {notes:action.text};
      break;
    case "event":
      line = action.text;
      break;
    default:
      return mission;
  }
  return {...mission, alert:changes?.alert ?? run.alert, run:{
    ...run,...changes,
    log:line ? [{at:Date.now(),text:line.slice(0,240)}, ...run.log].slice(0,1000) : run.log,
  }};
}

export function customWaterLevel(run, map) {
  const value = run.water[map];
  return value === "alert" || value === undefined ? run.alert : integerLevel(value);
}

export function routeIsOpen(route, run) {
  const names = route.permissions ?? [];
  const granted = name => Boolean(run.permissions[name]);
  const eligible = !names.length || (route.match === "any" ? names.some(granted) : names.every(granted));
  return eligible && run.alert <= (route.maxAlert ?? 4);
}

export function lightCenter(effect) {
  return effect.lighting
    ? {x:effect.x,y:effect.y}
    : {x:effect.x + effect.width / 2, y:effect.y + effect.height / 2};
}

export const defaultLighting = {size:2, spread:10, softness:0.7, mode:"pulse", trigger:"enabled", threshold:2};
const clamp = (number, min, max, fallback) => Number.isFinite(number)
  ? Math.max(min,Math.min(max,number)) : fallback;

export function normalizeLighting(lighting) {
  if (!lighting || typeof lighting !== "object") return {...defaultLighting};
  return {
    size:clamp(lighting.size,.4,15,defaultLighting.size),
    spread:clamp(lighting.spread,0,50,defaultLighting.spread),
    softness:clamp(lighting.softness,.05,1,defaultLighting.softness),
    mode:["steady","pulse","blink"].includes(lighting.mode) ? lighting.mode : defaultLighting.mode,
    trigger:["enabled","alert","water"].includes(lighting.trigger) ? lighting.trigger : "enabled",
    threshold:integerLevel(lighting.threshold ?? 2),
    alertColor:lighting.alertColor === true,
  };
}

export function lightIsOn(effect, alert, water) {
  if (!effect.on) return false;
  const light = normalizeLighting(effect.lighting);
  if (light.trigger === "alert") return alert >= light.threshold;
  if (light.trigger === "water") return water >= light.threshold;
  return true;
}
