import {execFile} from "node:child_process";
import {createHash} from "node:crypto";
import {cp,readFile,readdir,writeFile} from "node:fs/promises";
import {createRequire} from "node:module";
import {basename,join,relative} from "node:path";
import {promisify} from "node:util";
import {getRawHeader} from "@electron/asar";
import {flipFuses,FuseVersion,FuseV1Options as Fuse} from "@electron/fuses";
import {build,parse} from "plist";

const execute=promisify(execFile);
const copyFiles=process.versions.electron?createRequire(import.meta.url)("original-fs").promises.cp:cp;
const omit=new Set([
  "Contents/_CodeSignature","Contents/Resources/app.asar","Contents/Resources/app.asar.unpacked",
  "Contents/Resources/default_app.asar","Contents/Resources/templates",
]);

export async function copyMacRuntime(source,destination) {
  const contents=join(source,"Contents");
  const info=parse(await readFile(join(contents,"Info.plist"),"utf8"));
  if(!info.CFBundleExecutable||!info.LSMinimumSystemVersion)throw new Error("Choose a macOS Electron app bundle.");
  await copyFiles(source,destination,{recursive:true,verbatimSymlinks:true,
    filter:file=>!omit.has(relative(source,file))&&basename(file)!==".DS_Store"});
  return join(destination,"Contents","Resources");
}

function macIcon(png) {
  const header=Buffer.alloc(16);
  header.write("icns");
  header.writeUInt32BE(png.length+16,4);
  header.write("ic08",8); // 256 by 256 PNG
  header.writeUInt32BE(png.length+8,12);
  return Buffer.concat([header,png]);
}

export async function configureMacBundle({bundle,name,version,identifier,iconPng,harden=false}) {
  const contents=join(bundle,"Contents"),resources=join(contents,"Resources"),file=join(contents,"Info.plist");
  const info=parse(await readFile(file,"utf8"));
  Object.assign(info,{CFBundleName:name,CFBundleDisplayName:name,CFBundleIdentifier:identifier,
    CFBundleShortVersionString:version,CFBundleVersion:version,NSHumanReadableCopyright:"Copyright Eric Landrum"});
  const header=getRawHeader(join(resources,"app.asar")).headerString;
  info.ElectronAsarIntegrity={"Resources/app.asar":{algorithm:"SHA256",hash:createHash("sha256").update(header).digest("hex")}};
  if(iconPng){
    info.CFBundleIconFile="studio.icns";
    await writeFile(join(resources,info.CFBundleIconFile),macIcon(iconPng));
  }
  await writeFile(file,build(info)+"\n");
  if(harden){
    const frameworks=join(contents,"Frameworks");
    for(const entry of await readdir(frameworks,{withFileTypes:true})){
      if(!entry.isDirectory()||!entry.name.endsWith(".app"))continue;
      const helper=join(frameworks,entry.name,"Contents","Info.plist");
      const metadata=parse(await readFile(helper,"utf8"));
      metadata.CFBundleExecutable=entry.name.slice(0,-4);
      await writeFile(helper,build(metadata)+"\n");
    }
    await flipFuses(bundle,{version:FuseVersion.V1,
      [Fuse.RunAsNode]:false,[Fuse.EnableNodeOptionsEnvironmentVariable]:false,[Fuse.EnableNodeCliInspectArguments]:false,
      [Fuse.EnableEmbeddedAsarIntegrityValidation]:true,[Fuse.OnlyLoadAppFromAsar]:true});
  }
}

export async function signMacBundle(bundle,{verify=true,signNested=false}={}) {
  const args=["--force","--sign","-","--timestamp=none"];
  // An export reuses signed frameworks from Studio. Only its outer bundle changed.
  if(signNested)args.push("--deep");
  try {
    await execute("/usr/bin/codesign",[...args,bundle]);
    if(verify)await execute("/usr/bin/codesign",["--verify","--deep","--strict",bundle]);
  } catch(error) {
    const detail=error.stderr?.trim();
    throw new Error(detail?"macOS could not sign the app.\n"+detail:"macOS could not sign the app.",{cause:error});
  }
}
