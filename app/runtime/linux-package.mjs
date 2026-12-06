import {cp,mkdir} from "node:fs/promises";
import {join} from "node:path";

const runtimeFiles=[
  "LICENSE","LICENSES.chromium.html","chrome-sandbox","chrome_100_percent.pak",
  "chrome_200_percent.pak","chrome_crashpad_handler","icudtl.dat","libffmpeg.so",
  "libvk_swiftshader.so","libvulkan.so.1","locales","resources.pak","snapshot_blob.bin",
  "v8_context_snapshot.bin","version","vk_swiftshader_icd.json",
];

export async function copyLinuxRuntime(runtime,executable,target,name) {
  const resources=join(target,"resources");
  await mkdir(resources,{recursive:true});
  await Promise.all([
    cp(executable,join(target,name)),
    ...runtimeFiles.map(file=>cp(join(runtime,file),join(target,file),{recursive:true})),
  ]);
  return resources;
}
