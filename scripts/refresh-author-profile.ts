import "dotenv/config"
import { mkdir, writeFile } from "node:fs/promises"
import { resolve } from "node:path"
import { PrismaClient } from "@prisma/client"
import { PrismaNeon } from "@prisma/adapter-neon"

const connectionString=process.env.DATABASE_URL
if(!connectionString) throw new Error("DATABASE_URL is missing.")
const expectedHost="ep-soft-night-axzqf4t8-pooler.c-4.us-east-2.aws.neon.tech"
if(new URL(connectionString).hostname.toLowerCase()!==expectedHost) throw new Error("Unexpected production database host.")
const prisma=new PrismaClient({adapter:new PrismaNeon({connectionString})})
const oldSlugs=["elena-cho","marcus-webb"]
const newAuthor={
 slug:"nexora-editorial-team",
 name:"NEXORA Editorial Team",
 role:"Editorial Team",
 bio:"The NEXORA Editorial Team researches, writes, edits, and updates the publication's AI and technology explainers, product profiles, comparisons, and practical guides. Content distinguishes source-led research from hands-on product testing. Individual contributor names and professional credentials are published only when supplied and verified.",
}
async function main(){
 const apply=process.argv.includes("--apply")
 if(apply&&process.env.NEXORA_AUTHOR_PROFILE_CONFIRM!=="YES") throw new Error("Missing NEXORA_AUTHOR_PROFILE_CONFIRM=YES.")
 const authors=await prisma.author.findMany({include:{articles:{select:{id:true,slug:true,title:true}}},orderBy:{slug:"asc"}})
 const old=authors.filter(a=>oldSlugs.includes(a.slug))
 const newExisting=authors.find(a=>a.slug===newAuthor.slug)
 if(old.length!==2) throw new Error("Expected the two legacy author records; found "+old.map(a=>a.slug).join(", ")+".")
 const linked=old.flatMap(a=>a.articles)
 console.log(apply?"APPROVED AUTHOR PROFILE REFRESH":"DRY RUN ONLY — READ ONLY")
 console.log("Legacy author profiles:",old.map(a=>({slug:a.slug,name:a.name,articleCount:a.articles.length})))
 console.log("Published and draft articles to reassign:",linked.length)
 console.log("New organization byline:",newAuthor.slug,newAuthor.name)
 if(!apply){console.log("No database changes made.");return}
 const backupDir=resolve(process.cwd(),"backups")
 await mkdir(backupDir,{recursive:true})
 const backup=resolve(backupDir,"nexora-author-profiles-before-refresh-"+new Date().toISOString().replace(/[:.]/g,"-")+".json")
 await writeFile(backup,JSON.stringify({createdAt:new Date().toISOString(),purpose:"Pre-update backup of old author profiles and all article-to-author references.",authors,articles:linked},null,2)+"\n",{encoding:"utf8",flag:"wx"})
 console.log("Author backup saved:",backup)
 await prisma.$transaction(async tx=>{
  const team=await tx.author.upsert({
   where:{slug:newAuthor.slug},
   update:{name:newAuthor.name,role:newAuthor.role,bio:newAuthor.bio},
   create:{slug:newAuthor.slug,name:newAuthor.name,role:newAuthor.role,bio:newAuthor.bio},
  })
  await tx.article.updateMany({
   where:{authorId:{in:old.map(a=>a.id)}},
   data:{authorId:team.id},
  })
  await tx.author.deleteMany({where:{slug:{in:oldSlugs},articles:{none:{}}}})
 })
 const [team,oldRemaining,articlesRemaining,authorCounts]=await Promise.all([
  prisma.author.findUnique({where:{slug:newAuthor.slug},include:{articles:{select:{id:true,slug:true}}}}),
  prisma.author.findMany({where:{slug:{in:oldSlugs}},select:{slug:true,articles:{select:{id:true}}}}),
  prisma.article.count({where:{author:{slug:{in:oldSlugs}}}}),
  prisma.article.groupBy({by:["authorId"],_count:{id:true}}),
 ])
 if(!team||team.name!==newAuthor.name||team.bio!==newAuthor.bio||oldRemaining.length!==0||articlesRemaining!==0) throw new Error("Post-update author verification failed.")
 console.log("Articles assigned to verified organization byline:",team.articles.length)
 console.log("Legacy fictional author records remaining:",oldRemaining.length)
 console.log("Articles still using legacy author IDs:",articlesRemaining)
 console.log("Distinct active article-author relations:",authorCounts.length)
}
main().catch((error:unknown)=>{console.error("Author profile refresh failed:",error);process.exitCode=1}).finally(async()=>{await prisma.$disconnect()})
