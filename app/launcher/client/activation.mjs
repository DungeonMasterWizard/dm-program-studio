const $=id=>document.getElementById(id);
async function call(action,input){
  const result=await window.activation[action](input);
  if(result.error)throw new Error(result.error);
  return result.value;
}
const status=text=>{$("notice").textContent=text;};
try{
  const value=await call("state");
  $("request").textContent=value.request;
  status(value.notice);
}catch(error){status(error.message);}
$("copy").addEventListener("click",async()=>{
  try{await call("copy");status("Installation code copied.");}catch(error){status(error.message);}
});
$("choose").addEventListener("click",async()=>{
  try{const value=await call("choose");if(value){$("key").value=value.trim();$("key").focus();}}
  catch(error){status(error.message);}
});
$("activation").addEventListener("submit",async event=>{
  event.preventDefault();
  $("activate").disabled=true;status("Verifying activation and opening Studio…");
  try{await call("activate",$("key").value);}
  catch(error){status(error.message);$("activate").disabled=false;}
});
