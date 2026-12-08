import assert from "node:assert/strict";
import {mkdir,mkdtemp,readFile,rm,writeFile} from "node:fs/promises";
import {createHash} from "node:crypto";
import {basename,dirname,join} from "node:path";
import {tmpdir} from "node:os";
import test from "node:test";
import {createPackage} from "@electron/asar";
import {importObsidian,parseObsidianNote} from "../app/client/obsidian.mjs";
import {newProject,normalizeProject} from "../app/client/project.mjs";
import {newLayer} from "../app/client/table/model.mjs";
import github from "../app/desktop/github-updates.cjs";
import releases from "../app/desktop/releases.cjs";

const note=(path,body)=>({webkitRelativePath:"Vault/"+path,name:basename(path),size:body.length,text:async()=>body});

test("Obsidian imports campaign links, statblocks, portraits, and local map images",async()=>{
  const root=newProject("universal","Obsidian test");
  const bytes=await readFile("app/icon.png");
  const files=[
    note("Missions/Expedition.md",'---\nkind: campaign\nscenes: ["[[Maps/Entry]]", "[[Maps/Exit]]"]\n---\n# Expedition\nOpen the door.'),
    note("Maps/Entry.md",'---\nread_aloud: The air is cold.\n---\n# Entry\n![[Art/Floor.png|640]]\nFollow [[Exit]].'),
    note("Maps/Exit.md",'# Exit\n```leaflet\nimage: [[Art/Floor.png]]\n```'),
    note("Players/Mira.md",'---\nclass: Ranger\nlevel: 5\nhp: 31\nac: 16\nportrait: "[[Art/Floor.png]]"\nabilities: {dex: 17}\n---\n# Mira\nRanger notes.'),
    note("Monsters/Shade.md","\n```statblock\nname: Shade\nac: 14\nhp: 27\ncr: 2\nactions:\n  - name: Claw\n    desc: '+5 to hit; 2d6+3 slashing damage'\n```"),
    note("Art/Floor.png",""),
  ];
  let imageReads=0;
  const result=await importObsidian(files,root,{readImage:async file=>{
    assert.equal(file.name,"Floor.png");imageReads++;
    return {id:"floor",name:file.name,mime:"image/png",data:bytes.toString("base64"),width:256,height:256};
  }});
  assert.equal(result.missions,1);
  assert.equal(result.scenes,2);
  assert.equal(result.characters,1);
  assert.equal(result.monsters,1);
  assert.equal(imageReads,1);
  const [entry,exit]=result.project.missions.at(-1).boards;
  assert.equal(entry.routes[0].to,exit.id);
  assert.equal(entry.map.asset,"floor");
  assert.equal(exit.map.asset,"floor");
  assert.equal(entry.readAloud,"The air is cold.");
  assert.equal(result.project.characters[0].abilities.dex,17);
  assert.equal(result.project.characters[0].tokenDisplay,"portrait");
  const shade=result.project.catalogs.monsters[0];
  assert.equal(shade.attacks[0].damage,"2d6+3");
  assert.equal(shade.attacks[0].bonus,5);
  assert.match(shade.notes,/statblock/);
  assert.equal(parseObsidianNote("# Heading\n\n---\nkind: monster\n---","Notes/Heading.md").kind,"scene");
});

test("weather and video layers keep their visibility and stacking order",()=>{
  const project=newProject();
  const layers=["lightning","wind","dust","embers"].map(material=>({...newLayer("weather"),material,visible:material!=="dust"}));
  const video={...newLayer("media"),items:[{media:"data:video/webm;base64,GkXfow==",loop:false}]};
  project.missions[0].boards[0].layers=[video,...layers];
  const result=normalizeProject(JSON.parse(JSON.stringify(project))).missions[0].boards[0].layers;
  assert.deepEqual(result.map(item=>item.material),["","lightning","wind","dust","embers"]);
  assert.equal(result[0].items[0].media,video.items[0].media);
  assert.equal(result[0].items[0].loop,false);
  assert.equal(result[3].visible,false);
});

test("GitHub stages verified updates and can roll back without reinstalling",async t=>{
  const root=await mkdtemp(join(tmpdir(),"github-studio-"));
  t.after(()=>rm(root,{recursive:true,force:true}));
  const release=join(root,"template"),archive=join(root,"update.dmsrelease");
  const profile=join(root,"profile");
  await mkdir(profile);
  const files=["studio.asar","templates/universal.asar","templates/universal.ico","templates/universal-reference/THIRD_PARTY_NOTICES.txt"];
  for(const file of files){
    const path=join(release,file);
    await mkdir(dirname(path),{recursive:true});
    await writeFile(path,"version 2.6.1 "+file);
  }
  await releases.makeReleaseTemplate(release,"2.6.1",files);
  await createPackage(release,archive);
  const bytes=await readFile(archive),digest=createHash("sha256").update(bytes).digest("hex");
  const repo="DungeonMasterWizard/dm-program-studio",name=github.feedName("2.6.1");
  const listing="https://api.github.com/repos/"+repo+"/releases/latest";
  const url="https://github.com/"+repo+"/releases/download/v2.6.1/"+name;
  let corrupt=true;
  t.mock.method(globalThis,"fetch",async path=>{
    if(path===listing)return Response.json({tag_name:"v2.6.1",assets:[{name,state:"uploaded",size:bytes.length,
      digest:"sha256:"+digest,browser_download_url:url}]});
    assert.equal(path,url);
    const served=Buffer.from(bytes);
    if(corrupt)served[served.length-1]^=1;
    return new Response(served);
  });
  const app=await github.openGithubUpdates(profile,"2.6.0");
  await assert.rejects(app.autoStage(),/failed verification/);
  assert.equal(app.state().pending,"");
  corrupt=false;
  assert.equal((await app.checkOnline()).pending,"2.6.1");
  const restarted=await github.openGithubUpdates(profile,"2.6.0");
  assert.equal(restarted.current.version,"2.6.1");
  assert.equal(restarted.state().previous,"2.6.0");
  assert.equal(await readFile(join(restarted.current.folder,"studio.asar"),"utf8"),"version 2.6.1 studio.asar");
  await restarted.restorePrevious();
  const restored=await github.openGithubUpdates(profile,"2.6.0");
  assert.equal(restored.current.version,"2.6.0");
  assert.equal((await restored.autoStage()).pending,"");
});
