# HabitQuest — especificação da primeira versão

## Objetivo e limites

Uma pessoa registra hábitos diários em um navegador e corrige marcações anteriores. O aplicativo não oferece autenticação, lembretes, rankings, sincronização ou recomendações de saúde. O servidor de demonstração em [BackEnd](BackEnd/README.md) permanece independente.

## Contratos

- [App.tsx](FrontEnd/src/App.tsx) apresenta o calendário semanal de segunda a domingo, a lista de hábitos, os diálogos de edição e o backup. A data usa o calendário local do navegador e é atualizada ao recuperar o foco ou em até 30 segundos com a aba ativa.
- [habits.ts](FrontEnd/src/habits.ts) define validação, marcação e contagem de sequências. Um nome tem de 1 a 60 unidades de texto UTF-16 após remoção de espaços nas extremidades. A unicidade compara formas Unicode NFC sem diferenciar maiúsculas, inclusive entre arquivados.
- [storage.ts](FrontEnd/src/storage.ts) grava no `localStorage` da origem, chave `habitquest.v1`. O conteúdo segue o mesmo formato do backup. Uma gravação solicita uma trava exclusiva via Web Locks e confere o conteúdo lido antes da alteração. A aplicação mantém mudanças em memória e avisa se houver disputa, versão divergente, erro de leitura, falta de espaço ou bloqueio do navegador.
- O backup JSON aceita até 3 MiB. O formato inclui a versão, até 50 hábitos e até 3.650 datas distintas por hábito. O identificador é inteiro de 1 a 50 e único. O campo `archived` é booleano. A importação valida o conjunto completo antes da confirmação e não mescla registros.

```json
{
  "version": 1,
  "habits": [
    {"id": 1, "name": "Ler", "archived": false, "days": ["2025-12-31", "2026-01-01"]}
  ]
}
```

## Critérios observáveis

| Ação | Resultado esperado |
| --- | --- |
| Primeiro acesso | Lista vazia, instruções e controle para criar hábito. |
| Criar, editar e recarregar | Nome e marcações persistem na mesma origem quando o navegador permite a gravação. Nomes vazios ou repetidos são recusados. |
| Marcar ou desmarcar | Alterna uma única data e atualiza a sequência e a barra semanal. Datas anteriores podem ser preenchidas desde 01/01/2000. Datas futuras não podem ser selecionadas. |
| Consultar a sequência | A contagem retrocede por dias consecutivos a partir da data selecionada. Somente hoje, se ainda não concluído, começa por ontem. Uma lacuna interrompe a contagem. |
| Arquivar e restaurar | O item sai da lista ativa, mantém as marcações e pode ser restaurado. As barras sempre consideram o conjunto ativo atual, inclusive ao consultar o passado. |
| Trocar de fuso | As datas salvas mantêm o dia civil. A aritmética do calendário usa UTC para preservar inclusive datas omitidas em mudanças históricas de fuso. Datas que passam a estar no futuro permanecem no backup, mas não ficam disponíveis para edição até o respectivo dia. |
| Restaurar backup | Arquivo válido exige confirmação. Cancelamento ou erro mantém o diário intacto. Textos são exibidos como texto literal. |
| Gravar em abas concorrentes | Uma aba grava e a outra preserva suas alterações em memória, com aviso e exportação disponível. |
| Abrir dados corrompidos | Aviso e diário temporário. O conteúdo anterior permanece intacto no armazenamento. |
