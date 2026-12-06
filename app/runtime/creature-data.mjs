import {normalizeToken} from "../table/model.mjs";

export function studioCleanTokens(value) {
  return Array.isArray(value)?value.filter(item=>item&&typeof item==="object").map(normalizeToken).filter(Boolean):[];
}
