import {importObsidian} from "./obsidian.mjs";
import {button,element,field,showDialog} from "./table/dom.mjs";

export function openObsidianImport(getProject,apply){
  const host=element("div",{className:"dm-form"});
  const status=element("p",{role:"status"});
  const warnings=element("ul",{className:"dm-import-warnings"});
  const picker=element("input",{type:"file",multiple:true,accept:".md,.png,.jpg,.jpeg,.gif,.webp"});
  const folder=element("input",{type:"file",multiple:true,webkitdirectory:true});
  const opened=showDialog("Import from Obsidian",host);
  let commit;
  function busy(active){picker.disabled=folder.disabled=active;if(commit)commit.disabled=active;}
  async function preview(files){
    if(!files?.length||picker.disabled)return;
    commit?.remove();commit=null;
    warnings.replaceChildren();
    busy(true);
    status.textContent="Reading Markdown and linked images…";
    try{
      const original=getProject();
      const result=await importObsidian(files,original);
      if(!opened.dialog.open)return;
      status.textContent=[result.missions+" missions",result.scenes+" scenes / notes",result.images+" map images",
        result.characters+" characters",result.monsters+" monsters"].join(" · ");
      warnings.replaceChildren(...result.warnings.slice(0,12).map(note=>element("li",{},note)));
      commit=button("Import",async()=>{
        busy(true);
        try{await apply(result,original);opened.close();}
        catch(error){status.textContent=error.message;}
        finally{busy(false);}
      },{className:"dm-primary"});
      host.append(commit);
    }catch(error){status.textContent=error.message;}
    finally{busy(false);picker.value=folder.value="";}
  }
  picker.addEventListener("change",()=>void preview(picker.files));
  folder.addEventListener("change",()=>void preview(folder.files));
  host.append(element("p",{},"Select a campaign folder to include linked images, or choose individual Markdown notes and their attachments."),
    field("Campaign folder",folder),field("Notes and attachments",picker),status,warnings);
}
