(() => {
  'use strict';
  const cfg = window.NFSE_CONFIG;
  const form = document.getElementById('registration-form');
  const summary = document.getElementById('form-errors');
  const status = document.getElementById('submit-status');
  const button = document.getElementById('send-registration');
  const dialog=document.getElementById('success-dialog');
  const protocol=document.getElementById('success-protocol');
  const cnpj=document.getElementById('cnpj');
  let attempted=false, pending=null, lastPayload='', receipt=null;
  const read = () => {
    const p={impostos:{}};
    for(const key of ['cnpj','empresa','uf','cidade','regime','regimeEspecial','cst','cct','cnae','nbs','servico'])p[key]=document.querySelector('[data-field="'+key+'"]').value;
    for(const key of ['quantidade','retencao'])p[key]=form.querySelector('[data-field="'+key+'"]:checked')?.value || '';
    p.tipos=Array.from(form.querySelectorAll('[data-field="tipos"]:checked'),x=>x.value);
    for(const tax of NFSE.taxes)p.impostos[tax]=document.getElementById('tax-'+tax).value;
    return p;
  };
  const control = key => form.querySelector('[data-field="'+key+'"]');
  const shell = key => document.getElementById('shell-'+key);
  function showErrors(errors,focus) {
    form.querySelectorAll('[data-field]').forEach(e=>{e.removeAttribute('aria-invalid');e.removeAttribute('aria-errormessage');});
    form.querySelectorAll('.field-error').forEach(e=>e.remove());
    form.querySelectorAll('.invalid-field').forEach(e=>e.classList.remove('invalid-field'));
    for(const [key,message] of Object.entries(errors)){
      const group=shell(key), target=control(key);
      if(!group || !target)continue;
      group.classList.add('invalid-field');
      const error=document.createElement('span');error.className='field-error';error.id='error-'+key;error.textContent=message;
      group.appendChild(error);
      form.querySelectorAll('[data-field="'+key+'"]').forEach(e=>{e.setAttribute('aria-invalid','true');e.setAttribute('aria-errormessage',error.id);});
    }
    summary.replaceChildren();summary.hidden=!Object.keys(errors).length;
    if(summary.hidden)return;
    const title=document.createElement('strong');title.textContent='Confira os campos destacados antes de enviar.';summary.appendChild(title);
    const list=document.createElement('ul');
    for(const [key,message] of Object.entries(errors)){
      const li=document.createElement('li'),a=document.createElement('a');a.href='#'+(control(key)?.id || 'registration-form');a.textContent=message;
      a.addEventListener('click',event=>{event.preventDefault();control(key)?.focus();control(key)?.scrollIntoView({behavior:'smooth',block:'center'});});li.appendChild(a);list.appendChild(li);
    }
    summary.appendChild(list);
    if(focus){const first=control(Object.keys(errors)[0]);first?.focus({preventScroll:true});first?.scrollIntoView({behavior:'smooth',block:'center'});}
  }
  function setStatus(text,kind){status.textContent=text;status.className='submit-status '+kind;status.hidden=false;}
  function finish(result) {
    if(pending){clearTimeout(pending.timer);clearTimeout(pending.pollTimer);pending.cleanup?.();pending.transport?.remove();}
    pending=null;button.disabled=false;form.removeAttribute('aria-busy');
    if(result.ok){
      receipt=result.protocol||result.requestId;
      setStatus((cfg.demo?'Simulação concluída. Nenhum dado foi enviado. Protocolo ilustrativo: ':'Cadastro recebido com sucesso. Protocolo: ')+receipt+'.','success');
      button.textContent='Cadastro enviado';button.disabled=true;
      protocol.value=receipt;
      document.getElementById('copy-feedback').textContent='';
      dialog.showModal();document.getElementById('copy-protocol').focus();
    } else {
      if(result.errors)showErrors(result.errors,true);
      setStatus(result.message || 'Não foi possível gravar. Seus dados continuam preenchidos; tente novamente.','error');
    }
  }
  function resetAfterSuccess(){
    form.reset();attempted=false;receipt=null;lastPayload='';showErrors({},false);
    status.hidden=true;status.textContent='';button.disabled=false;button.textContent=cfg.demo?'Simular envio':'Enviar cadastro';
    form.scrollIntoView({behavior:'smooth',block:'start'});
  }
  document.getElementById('close-success').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('close',resetAfterSuccess);
  document.getElementById('copy-protocol').addEventListener('click',async()=>{
    const feedback=document.getElementById('copy-feedback');
    try{await navigator.clipboard.writeText(protocol.value);feedback.textContent='Protocolo copiado!';}
    catch(_){protocol.focus();protocol.select();feedback.textContent='Protocolo selecionado. Pressione Ctrl+C para copiar.';}
  });
  cnpj.addEventListener('input',()=>{
    const before=cnpj.value,position=cnpj.selectionStart;
    const chars=NFSE.cnpjValue(before.slice(0,position)).replace(/[^A-Z0-9]/g,'').length;
    cnpj.value=NFSE.maskCnpj(before);
    const next=chars?NFSE.maskCnpj(NFSE.cnpjValue(cnpj.value).slice(0,chars)).length:0;
    cnpj.setSelectionRange(next,next);
  });
  cnpj.addEventListener('blur',()=>{cnpj.value=NFSE.maskCnpj(cnpj.value);});
  form.addEventListener('input',()=>{
    if(pending)return;
    receipt=null;button.disabled=false;button.textContent=cfg.demo?'Simular envio':'Enviar cadastro';
    if(attempted)showErrors(NFSE.validate(read()),false);
  });
  form.addEventListener('change',()=>{if(attempted&&!pending)showErrors(NFSE.validate(read()),false);});
  form.addEventListener('submit',event=>{
    event.preventDefault();if(pending || receipt)return;
    attempted=true;const raw=read(),errors=NFSE.validate(raw);showErrors(errors,true);
    if(Object.keys(errors).length){setStatus('O cadastro não foi enviado. Preencha ou corrija os campos marcados em vermelho.','error');return;}
    if(cfg.demo){finish({ok:true,protocol:String(100000+crypto.getRandomValues(new Uint32Array(1))[0]%900000)});return;}
    setStatus('Esta versão é somente para demonstração. Nenhum dado foi enviado.','waiting');
  });
})();
