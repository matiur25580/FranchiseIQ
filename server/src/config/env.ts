import "dotenv/config";
import {z} from "zod";

const DEVELOPMENT_JWT_SECRET="franchiseiq-development-secret-change-me";

const schema=z.object({
 NODE_ENV:z.enum(["development","test","production"]).default("development"),
 PORT:z.coerce.number().int().min(1).max(65535).default(4100),
 CLIENT_ORIGIN:z.string().url().default("http://localhost:5174"),
 MONGODB_URI:z.string().min(1).default("mongodb://127.0.0.1:27017/franchiseiq"),
 LOG_LEVEL:z.enum(["fatal","error","warn","info","debug"]).default("info"),
 JWT_SECRET:z.string().min(32).default(DEVELOPMENT_JWT_SECRET)
}).superRefine((config,context)=>{
 if(config.NODE_ENV!=="production") return;
 if(config.JWT_SECRET===DEVELOPMENT_JWT_SECRET || /^(change|replace|your|example|placeholder|dummy|sample)([-_\s]|$)/i.test(config.JWT_SECRET)){
  context.addIssue({code:z.ZodIssueCode.custom,path:["JWT_SECRET"],message:"JWT_SECRET must be unique and high entropy in production; development defaults and placeholders are forbidden"});
 }
});

export function parseEnv(input:NodeJS.ProcessEnv){
 return schema.parse(input);
}

const parsed=schema.safeParse(process.env);
if(!parsed.success){
 console.error("Invalid environment configuration",parsed.error.flatten().fieldErrors);
 process.exit(1);
}
export const env=parsed.data;
