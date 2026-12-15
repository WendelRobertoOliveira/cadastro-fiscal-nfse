# Cadastro Fiscal NFS-e

Formulário responsivo para reunir informações fiscais de locadoras e facilitar o alinhamento entre empresa, contabilidade e suporte.

Projeto de **Wendel Roberto de Oliveira — Consultor de IA para negócios**, desenvolvido com suporte de Inteligência Artificial a partir de necessidades reais de operação.

## O problema

O cadastro para emissão de notas exigia informações dispersas: dados de cada CNPJ, regime tributário, códigos de serviço e percentuais de impostos. O projeto organiza a coleta em um roteiro visual e valida os campos antes do envio.

## Funcionalidades

- Um cadastro por CNPJ emissor.
- Máscara e validação dos dígitos verificadores do CNPJ, com suporte a caracteres alfanuméricos. Não consulta a situação cadastral na Receita Federal.
- Regime tributário e regime tributário especial.
- Inscrição Municipal obrigatória por CNPJ e orientação para conferir o cadastro no Portal Nacional da NFS-e, único emissor compatível com a integração.
- CNAE, NBS e Código de Tributação Nacional (LC116), com código e descrição de até 255 caracteres.
- Impostos, retenção e exemplos de valor bruto e líquido.
- Campos obrigatórios CST e CCT, com a faixa de 0 a 100 solicitada no projeto. A faixa é uma regra deste formulário e não substitui tabelas fiscais oficiais.
- Mensagens de validação, foco no primeiro erro e confirmação com protocolo copiável.
- Limpeza do formulário após fechar a confirmação.
- Layout responsivo e navegação por teclado.

## Demonstração

Abra `index.html` no navegador ou sirva a pasta com:

```bash
python -m http.server 8080
```

Acesse `http://localhost:8080`. Preencha somente dados fictícios e clique em **Simular envio**. O protocolo exibido é ilustrativo, gerado no navegador. Nenhum dado é enviado ou armazenado. Os links externos da interface também foram removidos; a navegação entre seções foi preservada.

## Tecnologias

HTML5, CSS3 e JavaScript, sem dependências de execução ou processo de build.

## Estrutura

```text
index.html
css/styles.css
js/config.js
js/validation.js
js/form.js
assets/
vercel.json
```

## Integração de produção

Na aplicação original, o recebimento usa Google Apps Script e Google Sheets, com validação no servidor, bloqueio de CNPJ repetido, controle de reenvios e protocolo de seis dígitos. Esses serviços e seus identificadores não fazem parte deste repositório público.

A demonstração não verifica duplicidade no servidor, não grava respostas e não deve ser usada para coletar dados reais.

## Contexto fiscal

Códigos, descrições e alíquotas são exemplos do fluxo de cadastro. Devem ser confirmados pela contabilidade para cada CNPJ e operação. Os rótulos de emissão reproduzem as opções do sistema de origem.

## Autoria

**Wendel Roberto de Oliveira**
Consultor de IA para negócios

A inteligência é artificial. O diferencial é humano.
