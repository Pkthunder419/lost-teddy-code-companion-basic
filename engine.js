/* Original local-only deterministic learning engine. */
(function(root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.CodeCompanion = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function() {
  'use strict';
  const MAX = 300000, MAX_LESSONS = 50;
  const known = Object.freeze({
    namespace: {label:'Namespace', explain:'A namespace groups related types under a qualified name. The developer chooses the name; namespace is a C# keyword.', q:'Who chooses the namespace name?', opts:['The application developer','The CLR always chooses it','The database'], answer:0, practice:'namespace Skyforge.Billing;', task:'Complete: _____ Skyforge.Billing;', expected:'namespace'},
    using: {label:'Using directive', explain:'A using directive lets code refer to types in a namespace by shorter names. It does not copy or move the code.', q:'Does a using directive create the imported type?',opts:['Yes, it creates a new type','No, it helps the compiler resolve names','Yes, it copies the imported assembly'],answer:1,practice:'using System.Text.Json;',task:'Complete: _____ System.Text.Json;',expected:'using'},
    variable: {label:'Variable and type', explain:'This declaration creates a named variable. C# checks the declared type (or infers it when var is used); the developer chooses the variable name.',q:'In int health = 20;, what does int specify?',opts:['A command to print 20','The permitted numeric type of health','A database column'],answer:1,practice:'int health = 20;',task:'Complete: _____ health = 20; (use the integer type)',expected:'int'},
    condition: {label:'Conditional', explain:'An if condition evaluates a Boolean expression. The body runs only when that condition is true.',q:'If health is 7, does if (health >= 10) execute its body?',opts:['Yes','No','Only on the next run'],answer:1,practice:'if (health >= 10) { Heal(); }',task:'Complete: _____ (health >= 10) { Heal(); }',expected:'if'},
    equality: {label:'Equality comparison', explain:'The == operator compares two values for equality and returns a Boolean. It is different from assignment using a single =.',q:'Which C# operator compares two values for equality?',opts:['=','==','=>'],answer:1,practice:'bool same = health == 10;',task:'Complete: bool same = health _____ 10;',expected:'=='},
    await: {label:'Await', explain:'await waits for an awaitable operation to complete without synchronously blocking the executing thread during an incomplete wait. Exceptions are propagated at the await point.',q:'What does await do here?',opts:['Waits asynchronously for the result','Guarantees multiple threads','Silently ignores errors'],answer:0,practice:'var data = await LoadAsync();',task:'Complete: var data = _____ LoadAsync();',expected:'await'},
    return: {label:'Return', explain:'return exits the current method. When a value follows return, that value is passed to the caller.',q:'What does return false; do?',opts:['Stops the entire computer','Exits the current method and returns false','Sets every variable to false'],answer:1,practice:'return false;',task:'Complete: _____ false;',expected:'return'},
    loop: {label:'Loop', explain:'foreach iterates over elements of a collection. Its body can execute once per element.',q:'If items contains three entries, how often can a normal foreach body run?',opts:['Three times','One time only','Zero times by definition'],answer:0,practice:'foreach (var item in items) { Print(item); }',task:'Complete: _____ (var item in items) { Print(item); }',expected:'foreach'},
    class: {label:'Class', explain:'A class declares a reference type that can contain fields, properties and methods. The developer selects its name.',q:'Which keyword declares a C# class?',opts:['int','class','using'],answer:1,practice:'public class Invoice { }',task:'Complete: public _____ Invoice { }',expected:'class'},
    exception: {label:'Exception handling', explain:'The catch block handles matching exceptions thrown in its associated try block; code must decide what to do with the failure.',q:'Does catch guarantee an earlier operation succeeded?',opts:['Yes','No, it handles a failure','Only when the server is remote'],answer:1,practice:'catch (Exception) { ReportFailure(); }',task:'Complete: _____ (Exception) { ReportFailure(); }',expected:'catch'},
    method: {label:'Method declaration', explain:'A method defines behavior that can be called. The return type and parameters describe how callers interact with it; the method name is developer-defined.',q:'Which is the name in public int Add(int x, int y)?',opts:['public','int','Add'],answer:2,practice:'public int Add(int x, int y) { return x + y; }',task:'Complete: public _____ Add(int x, int y) ... (integer result)',expected:'int'},
  });
  const sensitive = /(?:-----BEGIN [A-Z ]*PRIVATE KEY-----|\b(?:AKIA|ASIA)[A-Z0-9]{16}\b|\bgh[pousr]_[A-Za-z0-9_]{15,}\b|\bgithub_pat_[A-Za-z0-9_]{15,}\b|\bsk-(?:proj-)?[A-Za-z0-9_-]{15,}\b|\b(?:password|passwd|secret|api[_-]?key|access[_-]?token|refresh[_-]?token|authorization|connection[_-]?string)\b\s*["']?\s*[:=]|\bBearer\s+[A-Za-z0-9_.-]{12,}|(?:postgres(?:ql)?|mysql):\/\/[^\s]+@)/i;
  function blocked(s) { return sensitive.test(s) || /\u0000/.test(s); }
  function codeMask(line) {
    // Simple single-line literal/comment masking; deliberately skip raw strings/interpolation and block-comment markers.
    if (line.includes('"""') || /[$@]"|\/\*|\*\//.test(line)) return '';
    let out='',quote='',esc=false;
    for(let i=0;i<line.length;i++){
      const c=line[i];
      if(quote){out+=' ';if(esc)esc=false;else if(c==='\\')esc=true;else if(c===quote)quote='';continue;}
      if(c==='/'&&line[i+1]==='/'){out+=' '.repeat(line.length-i);break;}
      if(c==='"'||c==="'"){quote=c;out+=' ';}else out+=c;
    }
    return quote?'':out;
  }
  function actualPractice(kind, code) {
    const masked=codeMask(code);
    const tokens={namespace:/\bnamespace\b/,using:/\busing\b/,variable:/\b(?:var|int|long|decimal|double|bool|string|float|char)\b/,condition:/\bif\b/,equality:/(?:==)/,await:/\bawait\b/,return:/\breturn\b/,loop:/\bforeach\b/,class:/\bclass\b/,exception:/\bcatch\b/,method:/\b(?:public|private|internal|protected|static|async|virtual|override)\b/};
    const m=masked.match(tokens[kind]);
    if(!m)return {};
    return {task:'Restore the missing token in your added line:\n'+code.slice(0,m.index)+'_____'+code.slice(m.index+m[0].length),expected:m[0],practice:code};
  }
  function classify(line) {
    const s=codeMask(line).trim(); if (!s || s.startsWith('//') || s.startsWith('/*') || s.startsWith('*')) return null;
    if (/^using\s+[\w.]+\s*;/.test(s)) return 'using';
    if (/^namespace\s+[\w.]+\s*[;{]?/.test(s)) return 'namespace';
    if (/\b(?:public\s+|private\s+|internal\s+|protected\s+|static\s+|sealed\s+|abstract\s+)*class\s+\w+/.test(s)) return 'class';
    if (/\bif\s*\(/.test(s)) return 'condition';
    if (/\bforeach\s*\(/.test(s)) return 'loop';
    if (/\bcatch\s*\(/.test(s)) return 'exception';
    if (/\bawait\s+/.test(s)) return 'await';
    if (/\breturn\b/.test(s)) return 'return';
    if (/(?:^|[^=])==(?!=)/.test(s)) return 'equality';
    if (/^\s*(?:(?:public|private|internal|protected|static|async|virtual|override)\s+)+(?:void|int|bool|string|Task(?:<\w+>)?|\w+)\s+\w+\s*\(/.test(s)) return 'method';
    if (/^\s*(?:var|int|long|decimal|double|bool|string|float|char)\s+\w+\s*=/.test(s)) return 'variable';
    return null;
  }
  function parseDiff(input) {
    if (typeof input !== 'string' || input.length > MAX) throw Error('Choose text no larger than 300 KB.');
    if (blocked(input)) throw Error('Potential secret detected. Remove credentials or connection strings before importing. This check is not exhaustive.');
    let text=input.replace(/\r\n/g,'\n'), lines=text.split('\n');
    const isDiff=lines.some(x=>/^@@ -\d+(?:,\d+)? \+\d+(?:,\d+)? @@/.test(x));
    const changes=[], files=new Set(); let file='snippet.cs', num=0, inHunk=false, totalAdded=0, totalRemoved=0;
    for(const line of lines) {
      if (isDiff) {
        if(line.startsWith('diff --git ')) {inHunk=false;continue;}
        if(line.startsWith('+++ ') && !inHunk) {file=line.slice(4).trim().replace(/^b\//,''); files.add(file);continue;}
        let m=line.match(/^@@ -\d+(?:,\d+)? \+(\d+)(?:,\d+)? @@/);
        if (m) {num=Number(m[1]);inHunk=true; continue;}
        if (!inHunk) continue;
        if(line.startsWith('+')) {totalAdded++; if(file.endsWith('.cs') && changes.length<10000) changes.push({file,line:num,code:line.slice(1)});num++;}
        else if (line.startsWith('-')) totalRemoved++;
        else if (line.startsWith(' ')) num++;
        else if (line.startsWith('\\')) continue;
        else inHunk=false;
      } else {num++;if(line.trim()) {totalAdded++; if(changes.length<10000) changes.push({file,line:num,code:line});}files.add(file);}
    }
    const lessons=[]; let unmatched=0;
    for(const ch of changes) {
      if(ch.code.length>500 || !ch.code.trim()) {unmatched++;continue;}
      const kind=classify(ch.code);
      if(!kind){unmatched++;continue;}
      if(lessons.length<MAX_LESSONS) lessons.push({...ch,kind,...known[kind],...actualPractice(kind,ch.code)});
    }
    return {lessons,files:[...files],totalAdded,totalRemoved,csharpLines:changes.length,unmatched,limited:lessons.length===MAX_LESSONS,isDiff};
  }
  function checkCompletion(lesson, answer) {return typeof answer==='string' && answer.trim()===lesson.expected;}
  function score(old, kind, correct) {
    if(!Object.hasOwn(known,kind)) throw Error('Unknown lesson kind');
    const n=old&&Number.isInteger(old.attempts)&&old.attempts>=0?Math.min(old.attempts,1000000):0;
    const wins=old&&Number.isInteger(old.correct)&&old.correct>=0?Math.min(old.correct,n):0;
    return {attempts:n+1,correct:wins+(correct?1:0)};
  }
  function cleanMastery(data) {
    const result={}; if(!data||typeof data!=='object')return result;
    for(const key of Object.keys(known)) {
      const x=data[key]; if(x&&Number.isInteger(x.attempts)&&Number.isInteger(x.correct)&&x.attempts>=0&&x.correct>=0&&x.correct<=x.attempts&&x.attempts<=1000001) result[key]={attempts:x.attempts,correct:x.correct};
    }
    return result;
  }
  const demo = ['diff --git a/Quest.cs b/Quest.cs','--- a/Quest.cs','+++ b/Quest.cs','@@ -1,11 +1,16 @@',' using System.Threading.Tasks;','+namespace Skyforge.Quests;',' public class Quest',' {','     public async Task<int> PlayAsync()','     {','+        int health = 20;','+        bool ready = health == 20;','-        if (true) {','+        if (health >= 10) {','+            var loot = await ClaimRewardAsync();','+            return loot;','         }','         return 0;','     }','     private static Task<int> ClaimRewardAsync() => Task.FromResult(25);',' }'].join('\n');
  return Object.freeze({known,parseDiff,checkCompletion,score,cleanMastery,demo,blocked});
});
