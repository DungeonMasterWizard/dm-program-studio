export function windowsName(value) {
  const clean = (typeof value==="string"?value.slice(0,70):"").replace(/[<>:"/\\|?*\x00-\x1f]/g," ").replace(/\s+/g," ").trim().replace(/[. ]+$/g,"");
  return clean && !/^(con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)/i.test(clean) ? clean : "DM Program";
}

