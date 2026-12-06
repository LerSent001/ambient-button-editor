// The VM loads only the generator shipped in this release. Input is JSON data.
import {readFileSync} from 'node:fs';
import {createContext,runInContext} from 'node:vm';
try {
 if(process.argv.length!==3)throw Error('Usage: node scripts/render-recipe.mjs button.json > button.html');
 const recipe=JSON.parse(readFileSync(process.argv[2]==='-'?0:process.argv[2],'utf8'));
 const context=createContext({recipe});
 for(const file of ['smoke-field','glass-lens','voice-pixels','edge-studies','hover-studies','effects','component-export','recipe']){
  const path=new URL('../dist/'+file+'.js',import.meta.url);
  runInContext(readFileSync(path,'utf8'),context,{filename:path.pathname});
 }
 process.stdout.write(runInContext('renderRecipe(recipe)',context));
} catch(error) {
 console.error(error.message);
 process.exitCode=1;
}
