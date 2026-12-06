import {createHash} from "node:crypto";
import {copyFile,cp,mkdir,readFile,writeFile} from "node:fs/promises";
import {createRequire} from "node:module";
import {join} from "node:path";
import {getRawHeader} from "@electron/asar";
import {Data,NtExecutable,NtExecutableResource,Resource} from "resedit";
import {flipFuses,FuseVersion,FuseV1Options as Fuse} from "@electron/fuses";
import {windowsName} from "../client/windows-name.mjs";

export const ELECTRON_VERSION="45.2.3";
const runtimeFiles=[
  "LICENSE.electron.txt","LICENSES.chromium.html","chrome_100_percent.pak","chrome_200_percent.pak",
  "d3dcompiler_47.dll","dxcompiler.dll","electron_wer.dll","ffmpeg.dll","icudtl.dat","locales",
  "resources.pak","snapshot_blob.bin","v8_context_snapshot.bin","vk_swiftshader.dll","vk_swiftshader_icd.json","vulkan-1.dll","version",
];
const winPath="resources\\";
const copyArchive=process.versions.electron
  ?createRequire(import.meta.url)("original-fs").promises.copyFile
  :copyFile;
export async function copyWindowsRuntime(runtime,output) {
  const version=(await readFile(join(runtime,"version"),"utf8")).trim();
  if(version!==ELECTRON_VERSION)throw new Error("Expected Electron Windows x64 "+ELECTRON_VERSION+".");
  const resources=join(output,"resources");
  await mkdir(resources,{recursive:true});
  await Promise.all(runtimeFiles.map(name=>cp(join(runtime,name),join(output,name),{recursive:true})));
  // The native fs handles the archive as a file, including a destination that does not yet exist.
  await copyArchive(join(runtime,"resources","default_app.asar"),join(resources,"default_app.asar"));
}

export async function writeWindowsExe({source,output,name,version,icon,harden=false}) {
  const bytes=await readFile(source);
  const offset=bytes.length>=64?bytes.readUInt32LE(0x3c):bytes.length;
  if(offset>bytes.length-6||bytes.toString("binary",offset,offset+4)!=="PE\0\0"||bytes.readUInt16LE(offset+4)!==0x8664)
    throw new Error("The portable build needs the Windows x64 runtime.");
  const exe=NtExecutable.from(bytes,{ignoreCert:true});
  const res=NtExecutableResource.from(exe);
  const icons=Data.IconFile.from(await readFile(icon)).icons.map(entry=>entry.data);
  Resource.IconGroupEntry.replaceIconsForResource(res.entries,1,1033,icons);
  const info=Resource.VersionInfo.fromEntries(res.entries)[0];
  info.setFileVersion(version);info.setProductVersion(version);
  const filename=windowsName(name)+".exe";
  for(const lang of info.getAllLanguagesForStringValues())info.setStringValues(lang,{
    ...info.getStringValues(lang),FileDescription:name,ProductName:name,OriginalFilename:filename,InternalName:filename,CompanyName:"Eric Landrum",LegalCopyright:"Copyright Eric Landrum",
  });
  info.outputToResourceEntries(res.entries);
  const integrity=["app.asar","default_app.asar"].map(file=>({
    file:winPath+file,alg:"SHA256",
    value:createHash("sha256").update(getRawHeader(join(output,"resources",file)).headerString).digest("hex"),
  }));
  res.replaceResourceEntryFromString("INTEGRITY","ELECTRONASAR",1033,JSON.stringify(integrity));
  res.outputResource(exe);
  const destination=join(output,filename);
  await writeFile(destination,Buffer.from(exe.generate()));
  if(harden)await flipFuses(destination,{version:FuseVersion.V1,
    [Fuse.RunAsNode]:false,[Fuse.EnableNodeOptionsEnvironmentVariable]:false,[Fuse.EnableNodeCliInspectArguments]:false,
    [Fuse.EnableEmbeddedAsarIntegrityValidation]:true,[Fuse.OnlyLoadAppFromAsar]:true});

  return filename;
}

