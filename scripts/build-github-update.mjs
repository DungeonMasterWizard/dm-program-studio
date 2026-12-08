import {createPackage} from "@electron/asar";
import {resolve,join} from "node:path";
import {mkdir} from "node:fs/promises";
import releases from "../app/desktop/releases.cjs";
import github from "../app/desktop/github-updates.cjs";

const [folder,output]=process.argv.slice(2);
if(!folder||!output)throw new Error("Pass a Release Template folder and an output directory.");
const manifest=await releases.readReleaseTemplate(resolve(folder),{verifyFiles:true});
await mkdir(resolve(output),{recursive:true});
const file=join(resolve(output),github.feedName(manifest.version));
await createPackage(resolve(folder),file);
console.log(file);
