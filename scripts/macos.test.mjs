import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {mkdir,mkdtemp,readFile,readlink,rm,symlink,writeFile} from "node:fs/promises";
import {tmpdir} from "node:os";
import {join} from "node:path";
import test from "node:test";
import {extractFile,getRawHeader} from "@electron/asar";
import {build,parse} from "plist";
import {newProject} from "../app/client/project.mjs";
import {exportPortable,importDMFolder} from "../app/runtime/program-package.mjs";

test("Mac export preserves the runtime symlinks and round-trips the editable project",{skip:process.platform==="win32"},async t=>{
  const work=await mkdtemp(join(tmpdir(),"dm-mac-export-"));
  t.after(()=>rm(work,{recursive:true,force:true}));
  const source=join(work,"DM Studio.app");
  const contents=join(source,"Contents"),resources=join(contents,"Resources");
  await mkdir(join(resources,"templates"),{recursive:true});
  await writeFile(join(resources,"app.asar"),"original Studio");
  await writeFile(join(contents,"Info.plist"),build({CFBundleExecutable:"Electron",LSMinimumSystemVersion:"13.0"}));
  const versions=join(contents,"Frameworks","Electron Framework.framework","Versions");
  await mkdir(join(versions,"A"),{recursive:true});
  await symlink("A",join(versions,"Current"));

  const project=newProject("andromeda","A Test & Campaign");
  project.missions[0].boards[0].map={kind:"builtin",id:"dock"};
  const mission=structuredClone(project.missions[0]);
  mission.boards[0].asset="compiled-map";
  const png=await readFile("app/icon.png");
  const assets=[{id:"compiled-map",name:"Map.png",mime:"image/png",width:256,height:256,data:png.toString("base64")}];
  let unsignedBundle;
  const result=await exportPortable({payload:{project,built:[{mission,assets}]},templates:"app/templates",media:"app/client/media",
    runtime:source,platform:"darwin",targetParent:work,iconPng:png,sign:async bundle=>{unsignedBundle=bundle;}});

  const installed=join(result.application,"Contents"),exportedResources=join(installed,"Resources");
  assert.ok(unsignedBundle.endsWith("A Test & Campaign.app"));
  assert.equal(await readlink(join(installed,"Frameworks","Electron Framework.framework","Versions","Current")),"A");
  await assert.rejects(readFile(join(exportedResources,"templates","universal.asar")),{code:"ENOENT"});
  const metadata=parse(await readFile(join(installed,"Info.plist"),"utf8"));
  const archive=join(exportedResources,"app.asar");
  assert.equal(metadata.CFBundleDisplayName,project.product);
  assert.equal(metadata.LSMinimumSystemVersion,"13.0");
  const checksum=createHash("sha256").update(getRawHeader(archive).headerString).digest("hex");
  assert.equal(metadata.ElectronAsarIntegrity["Resources/app.asar"].hash,checksum);
  assert.equal(JSON.parse(extractFile(archive,"package.json")).studioProjectId,project.id);
  assert.match(extractFile(archive,"main.cjs").toString(),/path\.join\(app\.getPath\('appData'\), 'DM Studio Campaigns', studioProjectId\)/);

  const fromFolder=await importDMFolder(result.folder);
  const fromApp=await importDMFolder(result.application);
  for(const opened of [fromFolder,fromApp]){
    assert.equal(opened.id,project.id);
    assert.equal(opened.missions[0].boards[0].map.kind,"image");
    assert.equal(opened.assets[0].data,png.toString("base64"));
  }
});
