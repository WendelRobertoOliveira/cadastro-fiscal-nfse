(function(root) {
  'use strict';
  const regimes = ['NENHUM', 'SIMPLES NACIONAL', 'SIMPLES NACIONAL - EXCESSO', 'NORMAL - LUCRO PRESUMIDO/LUCRO REAL', 'NORMAL - LUCRO REAL'];
  const types = ['NFS-e — Portal Nacional'];
  const specialRegimes = ["SEM REGIME TRIBUTÁRIO ESPECIAL", "MICRO EMPRESA MUNICIPAL", "ESTIMATIVA", "SOCIEDADE DE PROFISSIONAIS", "COOPERATIVA", "MICROEMPRESÁRIO INDIVIDUAL - MEI", "MICROEMPRESA OU PEQUENO PORTE - ME EPP", "LUCRO REAL", "LUCRO PRESUMIDO", "TRIBUTAÇÃO NORMAL", "SIMPLES NACIONAL COM EXCESSO DO SUBLIMITE", "EMPRESA DE RESPONSABILIDADE LIMITADA"];
  const taxes = ['INSS','ISS','CSLL','IRPJ','PIS','COFINS','IBS','CBS'];
  const ufs = 'AC AL AP AM BA CE DF ES GO MA MT MS MG PA PB PR PE PI RJ RN RS RO RR SC SP SE TO'.split(' ');
  function cnpjValue(value) { return String(value || '').toUpperCase().replace(/[.\/\-\s]/g, ''); }
  function validCnpj(value) {
    const code = cnpjValue(value);
    if (!/^[A-Z0-9]{12}[0-9]{2}$/.test(code) || /^(.)\1{13}$/.test(code)) return false;
    const digit = part => {
      let weight = part.length - 7, sum = 0;
      for (let i = 0; i < part.length; i++) { sum += (part.charCodeAt(i) - 48) * weight; if (--weight < 2) weight = 9; }
      const rem = sum % 11;
      return String(rem < 2 ? 0 : 11 - rem);
    };
    const base = code.slice(0,12), first = digit(base);
    return code.slice(-2) === first + digit(base + first);
  }
  function parseRate(value) {
    const text = String(value === undefined || value === null ? '' : value).trim();
    if (!/^\d{1,3}(?:[.,]\d{1,2})?\s*%?$/.test(text)) return null;
    const number = Number(text.replace(/\s|%/g, '').replace(',', '.'));
    return Number.isFinite(number) && number >= 0 && number <= 100 ? number : null;
  }
  function codeDescription(value,length) {
    const text=String(value||'').trim();
    if(text.length>255||/[\x00-\x1f]/.test(text))return null;
    const match=text.match(/^([0-9][0-9.\/\-]*)(.*)$/);
    if(!match)return null;
    const code=match[1].replace(/\D/g,''),description=match[2].replace(/^[\s\-–—:]+/,'').trim();
    return code.length===length&&description.length>=2?{code,description,text}:null;
  }
  function maskCnpj(value) {
    const raw=cnpjValue(value).replace(/[^A-Z0-9]/g,'').slice(0,14);
    let text=raw.slice(0,2);if(raw.length>2)text+='.'+raw.slice(2,5);if(raw.length>5)text+='.'+raw.slice(5,8);if(raw.length>8)text+='/'+raw.slice(8,12);if(raw.length>12)text+='-'+raw.slice(12,14);return text;
  }
  function validate(p) {
    const e={};
    const municipal = String(p.inscricaoMunicipal ?? '').trim();
    if (!municipal || municipal.length > 255) {
      e.inscricaoMunicipal = 'Informe a Inscrição Municipal (até 255 caracteres).';
    }
    if (!['unico','varios'].includes(p.quantidade)) e.quantidade='Selecione uma das opções.';
    if (!p.cnpj || !String(p.cnpj).trim()) e.cnpj='Informe o CNPJ emissor da nota.';
    else if (!validCnpj(p.cnpj)) e.cnpj='CNPJ inválido. Confira os 14 caracteres e os dígitos verificadores.';
    for (const [key,label] of [['empresa','o nome fantasia'],['cidade','a cidade de emissão']]) {
      const v=String(p[key] || '').trim();
      if (v.length<2) e[key]='Informe '+label+'.'; else if (v.length>255 || /[\x00-\x1f]/.test(v)) e[key]='Confira este campo (até 255 caracteres).';
    }
    if (!ufs.includes(p.uf)) e.uf='Selecione o estado de emissão.';
    if (!specialRegimes.includes(p.regimeEspecial)) e.regimeEspecial='Selecione o regime tributário especial.';
    if (!regimes.includes(p.regime)) e.regime='Selecione o regime tributário.';
    if (!Array.isArray(p.tipos) || !p.tipos.length || p.tipos.some(v=>!types.includes(v)) || new Set(p.tipos).size!==p.tipos.length) e.tipos='Marque pelo menos um tipo de nota.';
    for(const [key,len,name] of [['cnae',7,'CNAE'],['nbs',9,'NBS'],['servico',6,'Código de Tributação Nacional (LC116)']]) if(!codeDescription(p[key],len)) e[key]='Informe código e descrição de '+name+' (até 255 caracteres). O código deve ter '+len+' dígitos.';
    if (!['sim','nao'].includes(p.retencao)) e.retencao='Selecione Sim ou Não para a retenção.';
    for(const tax of taxes) if(parseRate(p.impostos && p.impostos[tax])===null) e['tax-'+tax]='Informe de 0,00 a 100,00. Se não houver valor, informe 0,00.';
    for(const key of ['cst','cct']) if(!/^[0-9]{1,3}$/.test(String(p[key]??'').trim()) || Number(p[key])>100) e[key]='Informe '+key.toUpperCase()+' com um número inteiro de 0 a 100.';
    return e;
  }
  function normalize(p) {
    const v={quantidade:p.quantidade,cnpj:cnpjValue(p.cnpj),inscricaoMunicipal:String(p.inscricaoMunicipal ?? '').trim(),empresa:String(p.empresa||'').trim(),uf:p.uf,cidade:String(p.cidade||'').trim(),regime:p.regime,regimeEspecial:p.regimeEspecial,cst:String(p.cst??'').trim(),cct:String(p.cct??'').trim(),tipos:p.tipos,cnae:String(p.cnae||'').trim(),nbs:String(p.nbs||'').trim(),servico:String(p.servico||'').trim(),retencao:p.retencao,impostos:{}};
    for(const tax of taxes) v.impostos[tax]=parseRate(p.impostos && p.impostos[tax]);
    return v;
  }
  root.NFSE={regimes,types,taxes,validCnpj,cnpjValue,maskCnpj,codeDescription,parseRate,validate,normalize};
  if(typeof module!=='undefined') module.exports=root.NFSE;
})(typeof globalThis!=='undefined'?globalThis:this);
