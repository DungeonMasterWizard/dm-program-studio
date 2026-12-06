import {generationSettings,planSchema,planPrompt,fromGeneratedPlan} from "./client/generator.mjs";
import {whole,str} from "./client/project.mjs";

const maxResponse=4*1024*1024;
async function readLimited(response) {
  if(!response.ok)throw new Error("Ollama returned HTTP "+response.status+". Check the selected model and Ollama's status.");
  const reader=response.body?.getReader();
  if(!reader)throw new Error("Ollama returned an empty response.");
  const decoder=new TextDecoder();
  let raw="",size=0;
  try {
    while(true) {
      const {value,done}=await reader.read();
      if(done)break;
      size+=value.length;
      if(size>maxResponse)throw new Error("Ollama returned an unexpectedly large response.");
      raw+=decoder.decode(value,{stream:true});
    }
    raw+=decoder.decode();
    return JSON.parse(raw);
  } finally {
    await reader.cancel().catch(()=>{});
  }
}
async function localOllama(port,path,options,signal) {
  const url="http://127.0.0.1:"+whole(port,1024,65535,11434)+path;
  let response;
  try {response=await fetch(url,{...options,signal,redirect:"error",cache:"no-store"});}
  catch(error) {
    if(signal.aborted)throw new Error(signal.reason?.name==="TimeoutError"?"Local generation timed out. Try fewer scenes or a faster model.":"Generation cancelled.");
    throw new Error("Could not reach Ollama on this PC. Start Ollama and check the local port.");
  }
  return readLimited(response);
}

export async function listModels(port) {
  const result=await localOllama(port,"/api/tags",{},AbortSignal.timeout(5000));
  if(!Array.isArray(result.models))throw new Error("This local endpoint did not return an Ollama model list.");
  return result.models.map(item=>str(item?.name??item?.model,160)).filter(Boolean).slice(0,120);
}

export async function localDraft(input,controller) {
  const settings=generationSettings(input);
  const model=str(input?.model,160).trim();
  if(!model)throw new Error("Choose an installed Ollama model.");
  const signal=AbortSignal.any([controller.signal,AbortSignal.timeout(240000)]);
  const result=await localOllama(input.port,"/api/generate",{
    method:"POST",headers:{"Content-Type":"application/json"},
    body:JSON.stringify({model,prompt:planPrompt(settings),format:planSchema(settings),stream:false,
      options:{temperature:.35,num_ctx:8192,num_predict:5000}}),
  },signal);
  let plan;
  try {plan=JSON.parse(result.response);}
  catch {throw new Error("The model did not return a valid JSON draft. Try a model that supports structured outputs.");}
  return fromGeneratedPlan(plan,settings);
}
