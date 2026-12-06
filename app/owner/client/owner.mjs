const $=id=>document.getElementById(id);
let busy=false;
function show(text){$("notice").textContent=text;}
async function call(action,input){
  const result=await window.owner[action](input);
  if(result.error)throw new Error(result.error);
  return result.value;
}
function render(info){
  $("issuer").textContent=info.issuerId?"Issuer "+info.issuerId.slice(0,16):"Create or restore your issuer to begin.";
  $("template-version").textContent="Release template "+info.release;
  $("tools").hidden=!info.issuerId;
  $("setup").hidden=Boolean(info.issuerId);
}
async function run(task,waiting=""){
  if(busy)return;
  busy=true;show(waiting);
  document.querySelectorAll("button").forEach(button=>{button.disabled=true;});
  try{await task();}catch(error){show(error.message);}
  finally{
    busy=false;document.querySelectorAll("button").forEach(button=>{button.disabled=false;});
    document.querySelectorAll('input[type="password"]').forEach(field=>{field.value="";});
  }
}
function submit(id,task,waiting){
  $(id).addEventListener("submit",event=>{event.preventDefault();void run(task,waiting);});
}
function click(id,task,waiting){$(id).addEventListener("click",()=>void run(task,waiting));}
document.querySelectorAll("[data-tab]").forEach(button=>button.addEventListener("click",()=>{
  for(const tab of document.querySelectorAll("[data-tab]")){
    const selected=tab===button;
    tab.setAttribute("aria-pressed",String(selected));
    $("tab-"+tab.dataset.tab).hidden=!selected;
  }
}));
submit("create",async()=>{
  if($("new-pass").value!==$("confirm-pass").value)throw new Error("The two passphrases differ.");
  render(await call("create",$("new-pass").value));
  show("Issuer created. Export an encrypted backup before issuing keys.");
},"Creating your issuer…");
submit("restore",async()=>{
  const info=await call("restore",$("restore-pass").value);render(info);
  show(info.issuerId?"Issuer restored.":"");
},"Opening issuer backup…");
click("backup",async()=>{if(await call("backup"))show("Encrypted issuer backup saved.");});
click("template",async()=>{render(await call("template"));show("Release template selected.");},"Checking the release template…");
submit("issue",async()=>{
  $("key-actions").hidden=true;$("license").value="";
  $("license").value=await call("issue",{request:$("request").value,label:$("label").value,passphrase:$("issue-pass").value});
  $("key-actions").hidden=false;show("Activation key created.");
},"Signing the activation…");
click("copy-key",async()=>{await call("copy-key");show("Activation key copied.");});
click("save-key",async()=>{if(await call("save-key"))show("Activation key file saved.");});
submit("build",async()=>{
  const output=await call("build",{passphrase:$("build-pass").value,feedURL:$("feed").value.trim()});
  if(output){show("Customer ZIP for Studio "+output.version+" saved.");$("show-output").hidden=false;}
  else show("");
},"Building the customer Windows ZIP…");
submit("patch",async()=>{
  const output=await call("patch",{passphrase:$("patch-pass").value,downloadURL:$("download").value.trim()});
  if(output){show("Signed patch for Studio "+output.version+" saved.");$("show-output").hidden=false;}
  else show("");
},"Building the signed update…");
click("show-output",()=>call("show-output"));
click("save-channel",async()=>{
  const result=await call("save-channel",$("destination").value);
  if(result){show("Channel file saved. Feed: "+result.feedURL);$("show-output").hidden=false;}
});
$("batch").addEventListener("submit",event=>{
  event.preventDefault();
  const publish=event.submitter?.value==="publish";
  void run(async()=>{
    const result=await call("batch",{destination:$("destination").value,passphrase:$("batch-pass").value,publish});
    if(!result){show("");return;}
    $("show-output").hidden=false;
    if(result.error){show("Batch saved. GitHub publishing stopped. "+result.error);return;}
    show(result.published?"Studio "+result.version+" published. "+result.feedURL:
      "Batch saved. Upload the patch first and update.json last. Feed: "+result.feedURL);
  },"Signing and preparing the batch…");
});
try{render(await call("state"));}catch(error){show(error.message);}
