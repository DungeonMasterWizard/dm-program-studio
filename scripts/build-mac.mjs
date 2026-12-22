import {execFile} from "node:child_process";
import {cp,mkdir,mkdtemp,readFile,rename,rm,writeFile} from "node:fs/promises";
import {dirname,join,resolve} from "node:path";
import {fileURLToPath} from "node:url";
import {promisify} from "node:util";
import {createPackage} from "@electron/asar";
import {configureMacBundle,copyMacRuntime,signMacBundle} from "../app/runtime/mac-bundle.mjs";
import {ELECTRON_VERSION} from "../app/runtime/windows-exe.mjs";
import {copyDependencies} from "./package-files.mjs";

const root=resolve(dirname(fileURLToPath(import.meta.url)),"..");
const [input,output,signer]=process.argv.slice(2);
if(!input||!output||(process.platform!=="darwin"&&!signer))
  throw new Error("Pass the Electron.app path, a new output folder, and the rcodesign executable path when building on Linux.");
const source=resolve(input),target=resolve(output),electronFolder=dirname(source);
if((await readFile(join(electronFolder,"version"),"utf8")).trim()!==ELECTRON_VERSION)
  throw new Error("This build requires Electron "+ELECTRON_VERSION+" for macOS.");

await mkdir(dirname(target),{recursive:true});
const work=await mkdtemp(join(dirname(target),".studio-macos-"));
try {
  const payload=join(work,"payload"),stage=join(work,"stage");
  await mkdir(payload);
  const sourceApp=join(root,"app");
  await Promise.all(["main.cjs","personal-launch.cjs","preload.cjs","icon.png","ollama.mjs","client","runtime","desktop"].map(
    name=>cp(join(sourceApp,name),join(payload,name),{recursive:true})));
  const metadata=JSON.parse(await readFile(join(sourceApp,"package.json"),"utf8"));
  metadata.main="personal-launch.cjs";
  await writeFile(join(payload,"package.json"),JSON.stringify(metadata,null,2)+"\n");
  await copyDependencies(join(root,"node_modules"),join(payload,"node_modules"));

  const bundle=join(stage,metadata.productName+".app");
  const resources=await copyMacRuntime(source,bundle);
  await createPackage(payload,join(resources,"app.asar"));
  await Promise.all([
    cp(join(sourceApp,"templates"),join(resources,"templates"),{recursive:true}),
    cp(join(electronFolder,"LICENSE"),join(resources,"LICENSE.electron.txt")),
    cp(join(electronFolder,"LICENSES.chromium.html"),join(resources,"LICENSES.chromium.html")),
  ]);
  await configureMacBundle({bundle,name:metadata.productName,version:metadata.version,
    identifier:"com.ericlandrum.dm-program-studio",iconPng:await readFile(join(payload,"icon.png")),harden:true});
  if(signer)await promisify(execFile)(resolve(signer),["sign",bundle]);
  else await signMacBundle(bundle,{signNested:true});

  for(const file of ["LICENSE","THIRD_PARTY_NOTICES.md","START_HERE_macOS.txt","GUIDE_v2.4.0.md","GUIDE_v2.6.0.md","CHARACTER_STUDIO.md","AUTOMATIC_UPDATES.md"])await cp(join(root,file),join(stage,file));
  // Reserve a new release directory so a rebuild never replaces an existing app.
  await mkdir(target);
  await rename(stage,target);
  console.log(`DM Program Studio ${metadata.version} for macOS built in ${target}`);
} finally {
  await rm(work,{recursive:true,force:true});
}
