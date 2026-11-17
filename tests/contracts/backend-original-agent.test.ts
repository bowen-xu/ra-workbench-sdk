import {expect,test} from 'vitest';
import {validateUserInput} from '@research-assistant/agent-api';
import {validatePath} from '@research-assistant/agent-api/workspace';
test('legacy_and_invalid_binding',()=>{
 expect(()=>validateUserInput([],'old text')).not.toThrow();
 expect(()=>validateUserInput([{type:'text',text:'x',textElements:[{startUtf16:0n,endUtf16:1n,itemIndex:1n}]}],'x')).toThrow();
});
test('excludes_recovery_names_at_every_level_without_excluding_user_backups',()=>{
 for(const path of ['.agent-before-original.bak','sections/.AGENT-CREATE-stage.tmp','.agent-before-dir/main.tex','.git/config','.agents/instructions.md','.codex/config.toml'])expect(()=>validatePath(path)).toThrow();
 for(const path of ['main.tex','sections/draft.bak','.agent-notes.tex'])expect(()=>validatePath(path)).not.toThrow();
});
