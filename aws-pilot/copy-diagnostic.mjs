import { cp, mkdir } from "node:fs/promises";
await mkdir("public/__migration", {recursive:true});
await cp("aws-pilot/dist","public/__migration",{recursive:true});
