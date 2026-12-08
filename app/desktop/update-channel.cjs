'use strict';
const {join}=require('node:path');
const {mkdir}=require('node:fs/promises');
const {readIssuer}=require('./signatures.cjs');
const {httpsURL,openReleases}=require('./releases.cjs');
const {atomicJSON,readSmall}=require('./local-files.cjs');
const {openGithubUpdates}=require('./github-updates.cjs');

const format='dm-studio-update-channel-v1';
const channelFile='DM Studio Update Channel.json';
function makeChannel(feedURL,issuer){
  return {format,feedURL:httpsURL(feedURL),issuer:readIssuer(issuer)};
}
async function readChannel(file){
  const channel=JSON.parse(await readSmall(file,8192));
  if(channel?.format!==format)throw new Error('Choose a DM Studio Update Channel file.');
  return makeChannel(channel.feedURL,channel.issuer);
}
async function openPersonalUpdates(profile,baseVersion,{github=false}={}){
  const file=join(profile,channelFile);
  let channel,notice='',channelChanged=false;
  try{channel=await readChannel(file);}
  catch(error){if(error.code!=='ENOENT')notice='Studio could not read the update channel. Reopen the channel file in Updates.';}
  const updateProfile=join(profile,'Automatic Updates');
  if(channel)await mkdir(updateProfile,{recursive:true});
  const releases=channel?await openReleases({
    profile:updateProfile,issuer:channel.issuer,baseVersion,feedURL:channel.feedURL,editableFeed:false,
  }):github?await openGithubUpdates(profile,baseVersion):null;
  async function saveChannel(next){
    if(channel&&channel.issuer.id!==next.issuer.id)throw new Error('The channel uses a different signing key.');
    if(releases?.state().pending)throw new Error('Restart to finish the pending update first.');
    await atomicJSON(file,next);
    channelChanged=true;
    return state();
  }
  function state(){
    return {...(releases?.state()??{version:baseVersion,online:false,editableFeed:false,notice}),
      ...(channelChanged?{notice:'Update channel saved. Restart Studio to connect.'}:{}),channelChanged,canChooseChannel:true};
  }
  return {...releases,state,saveChannel};
}
module.exports={channelFile,makeChannel,readChannel,openPersonalUpdates};
