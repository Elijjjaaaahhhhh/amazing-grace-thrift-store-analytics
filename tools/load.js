// Parses the INSERT statements of the public SQL file into {table:[rows]}
const fs=require('fs');
module.exports=f=>{const s=fs.readFileSync(f,'utf8');const T={};const re=/^INSERT INTO \[(\w+)\] \((.*?)\) VALUES\s*$/gm;let m;
while(m=re.exec(s)){const cols=m[2].replace(/[\[\]\s]/g,'').split(',');const t=T[m[1]]??=[];let i=re.lastIndex;
 for(;;){while(/[\s,]/.test(s[i]))i++;if(s[i]!=='(')break;i++;const v=[];
  while(s[i]!==')'){while(/[\s,]/.test(s[i]))i++;if(s[i]===')')break;
   if(s[i]==='N'&&s[i+1]==="'")i++;
   if(s[i]==="'"){let o='';i++;for(;;){if(s[i]==="'"){if(s[i+1]==="'"){o+="'";i+=2;continue}i++;break}o+=s[i++]}v.push(o)}
   else{let o='';while(s[i]!==','&&s[i]!==')')o+=s[i++];o=o.trim();v.push(o==='NULL'?null:isNaN(+o)?o:+o)}}
  i++;if(v.length!==cols.length)throw Error(m[1]+' '+v.length+' vs '+cols.length);t.push(Object.fromEntries(cols.map((c,k)=>[c,v[k]])))}
 re.lastIndex=i}
return T}
