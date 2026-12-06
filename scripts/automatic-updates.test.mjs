import assert from "node:assert/strict";
import {generateKeyPairSync} from "node:crypto";
import {mkdir,mkdtemp,readFile,rm,writeFile} from "node:fs/promises";
import {tmpdir} from "node:os";
import {dirname,join} from "node:path";
import test from "node:test";
import channels from "../app/desktop/update-channel.cjs";
import releases from "../app/desktop/releases.cjs";
import signatures from "../app/desktop/signatures.cjs";
import {prepareBatch,publishGitHub,releaseDestination} from "../app/owner/publish.mjs";

async function template(root,version){
  const base=join(root,"release-"+version);
  const paths=["studio.asar","templates/universal.asar","templates/universal.ico","templates/universal-reference/THIRD_PARTY_NOTICES.txt"];
  for(const name of paths){
    const output=join(base,...name.split("/"));
    await mkdir(dirname(output),{recursive:true});
    await writeFile(output,version+" "+name);
  }
  await releases.makeReleaseTemplate(base,version,paths);
  return base;
}

test("enrolled Studio stages a verified batch after HTTPS redirects and restores the bundled version",async t=>{
  const root=await mkdtemp(join(tmpdir(),"studio-updates-"));
  t.after(()=>rm(root,{recursive:true,force:true}));
  const {publicKey,privateKey}=generateKeyPairSync("ed25519");
  const issuer=signatures.publicRecord(publicKey);
  const profile=join(root,"Studio Data");
  await mkdir(profile);
  const project=join(profile,"campaign.json");
  await writeFile(project,"project kept");
  const batch=await prepareBatch({template:await template(root,"2.5.1"),targetParent:root,
    destination:"owner/studio-updates",issuer,privateKey});
  const patch=await readFile(batch.patch),feed=await readFile(batch.feed);
  const channel=await channels.readChannel(batch.channel);
  const setup=await channels.openPersonalUpdates(profile,"2.5.0");
  assert.equal(setup.state().online,false);
  assert.equal((await setup.saveChannel(channel)).channelChanged,true);
  const client=await channels.openPersonalUpdates(profile,"2.5.0");
  assert.equal(client.current.id,"bundled");
  const asset=releaseDestination("owner/studio-updates").downloadURL("2.5.1","DM_Program_Studio_2.5.1.dmspatch");
  const fetches=[];
  let corrupted=true;
  t.mock.method(globalThis,"fetch",async (url,options)=>{
    assert.equal(options.redirect,"manual");
    fetches.push(url);
    switch(url){
      case batch.feedURL:return Response.redirect("https://cdn.example.com/update.json");
      case "https://cdn.example.com/update.json":return new Response(feed);
      case asset:return Response.redirect("https://cdn.example.com/patch");
      case "https://cdn.example.com/patch":{
        const body=Buffer.from(patch);
        if(corrupted)body[body.length-1]^=0xff;
        return new Response(body);
      }
      default:throw new Error("Unexpected URL "+url);
    }
  });
  await assert.rejects(client.autoStage(),/failed verification/);
  assert.equal(client.state().pending,"");
  corrupted=false;
  assert.equal((await client.autoStage()).pending,"2.5.1");
  assert.deepEqual(fetches.slice(-4),[batch.feedURL,"https://cdn.example.com/update.json",asset,"https://cdn.example.com/patch"]);

  const restarted=await channels.openPersonalUpdates(profile,"2.5.0");
  assert.equal(restarted.state().version,"2.5.1");
  assert.equal(restarted.state().previous,"2.5.0");
  assert.equal(await readFile(join(restarted.current.folder,"studio.asar"),"utf8"),"2.5.1 studio.asar");
  assert.equal(await readFile(project,"utf8"),"project kept");
  await restarted.restorePrevious();
  const restored=await channels.openPersonalUpdates(profile,"2.5.0");
  assert.equal(restored.current.id,"bundled");
  assert.equal((await restored.autoStage()).pending,"");
});

test("Publisher creates a draft and makes its feed live only after the asset upload",async()=>{
  const batch={repo:"github.com/owner/studio",version:"2.5.1",patch:"patch.dmspatch",feed:"update.json",
    feedURL:"https://github.com/owner/studio/releases/latest/download/update.json"};
  const calls=[];
  let uploadFails=true;
  const run=async args=>{
    calls.push(args.slice(0,2).join(" "));
    if(args[0]==="repo")return JSON.stringify({visibility:"PUBLIC",viewerPermission:"WRITE"});
    if(args[1]==="view")throw new Error("release not found");
    if(args[1]==="upload"&&uploadFails)throw new Error("upload failed");
    return "";
  };
  await assert.rejects(publishGitHub(batch,{run}),/upload failed/);
  assert.deepEqual(calls,["repo view","release view","release create","release upload"]);
  uploadFails=false;calls.length=0;
  assert.equal(await publishGitHub(batch,{run}),batch.feedURL);
  assert.deepEqual(calls,["repo view","release view","release create","release upload","release edit"]);
  assert.equal(releaseDestination("https://updates.example.com/studio/").feedURL,"https://updates.example.com/studio/update.json");
});
