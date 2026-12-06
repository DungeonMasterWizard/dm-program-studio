import {execFile} from "node:child_process";
import {mkdtemp} from "node:fs/promises";
import {join} from "node:path";
import {promisify} from "node:util";
import {buildUpdateRelease} from "./package.mjs";
import channels from "../desktop/update-channel.cjs";
import files from "../desktop/local-files.cjs";
import releases from "../desktop/releases.cjs";

const execute=promisify(execFile);
const {makeChannel,channelFile}=channels;

export function releaseDestination(destination){
  const raw=typeof destination==="string"?destination.trim():"";
  if(/^[a-z0-9][a-z0-9-]{0,38}\/[a-z0-9_][a-z0-9._-]{0,99}$/i.test(raw)){
    const base="https://github.com/"+raw+"/releases/";
    return {repo:"github.com/"+raw,feedURL:base+"latest/download/update.json",
      downloadURL:(version,name)=>base+"download/v"+version+"/"+name};
  }
  const base=new URL(releases.httpsURL(raw));
  if(base.search||!base.pathname.endsWith("/"))throw new Error("Enter OWNER/REPOSITORY or a public HTTPS folder ending in /.");
  return {repo:"",feedURL:new URL("update.json",base).href,downloadURL:(_version,name)=>new URL(name,base).href};
}

export async function prepareBatch({template,targetParent,destination,issuer,privateKey}){
  const target=releaseDestination(destination);
  const {version}=await releases.readReleaseTemplate(template);
  const work=await mkdtemp(join(targetParent,"DM Studio "+version+" batch "));
  const downloadURL=target.downloadURL(version,"DM_Program_Studio_"+version+".dmspatch");
  const result=await buildUpdateRelease({template,targetParent:work,downloadURL,issuer,privateKey});
  const channel=join(result.folder,channelFile);
  await files.atomicJSON(channel,makeChannel(target.feedURL,issuer));
  return {...result,channel,feedURL:target.feedURL,repo:target.repo};
}

async function github(args){
  try{
    const {stdout}=await execute("gh",args,{windowsHide:true,timeout:10*60*1000});
    return stdout.trim();
  }catch(error){
    if(error.code==="ENOENT")throw new Error("Install GitHub CLI (gh), then sign in using gh auth login.");
    throw new Error(error.stderr?.trim()||error.message,{cause:error});
  }
}

export async function publishGitHub(batch,{run=github}={}){
  if(!batch.repo)throw new Error("Enter your public GitHub repository as OWNER/REPOSITORY to publish directly.");
  const scope=["--repo",batch.repo],tag="v"+batch.version;
  const repo=JSON.parse(await run(["repo","view",batch.repo,"--json","visibility,viewerPermission"]));
  if(repo.visibility!=="PUBLIC")throw new Error("Update downloads need a public GitHub repository.");
  if(!["ADMIN","MAINTAIN","WRITE"].includes(repo.viewerPermission))
    throw new Error("Sign in to GitHub CLI with write access to this repository.");
  let existing;
  try{existing=JSON.parse(await run(["release","view",tag,...scope,"--json","isDraft"]));}
  catch(error){if(!/release not found|HTTP 404/i.test(error.message))throw error;}
  if(existing&&!existing.isDraft)throw new Error("This version is already public. Publish a newer release template.");
  if(!existing)await run(["release","create",tag,...scope,"--draft","--title","DM Program Studio "+batch.version,
    "--notes","Signed update for Windows x64, Apple silicon and Intel Mac."]);
  const upload=["release","upload",tag,...scope,batch.patch,batch.feed];
  if(existing)upload.push("--clobber");
  await run(upload);
  await run(["release","edit",tag,...scope,"--draft=false","--latest"]);
  return batch.feedURL;
}
