# HabitQuest

Um diário semanal de hábitos em português. Cadastre uma atividade, toque no nome para registrar a conclusão e consulte os dias anteriores. O aplicativo usa React, TypeScript e Vite. Funciona sem conta e sem um servidor de dados.

## Comece aqui

Use Node.js 22.14 ou mais recente da série 22 e pnpm 11.29.1. Na raiz do repositório, execute

```sh
cd FrontEnd
pnpm install --frozen-lockfile --ignore-scripts
pnpm dev
```

Abra [http://127.0.0.1:5173](http://127.0.0.1:5173) no mesmo computador. O navegador precisa oferecer armazenamento local e Web Locks para persistir alterações entre sessões. Se a porta estiver ocupada, libere-a ou escolha outra com `pnpm dev --port 5175`. Portas diferentes têm diários separados.

1. Escolha **Novo hábito**, digite **Ler dez minutos** e salve.
2. Marque o hábito no dia atual. Toque novamente para desfazer.
3. Selecione ontem no calendário e marque o hábito. Use as setas para mudar de semana. Ao voltar para hoje, se os dois dias estão marcados, a sequência é de dois dias.
4. Em **Editar**, renomeie ou arquive. Em **Arquivados**, escolha **Editar** e **Restaurar** para retomar com o histórico preservado.

As barras da semana mostram quantos dos hábitos atualmente ativos foram concluídos em cada data. A sequência de hoje continua contando os dias até ontem enquanto a marcação de hoje está pendente. Dias futuros ficam desabilitados.

## Dados e recuperação

Os registros ficam no navegador, na origem usada para abrir o aplicativo. Não há sincronização entre aparelhos. Antes de trocar de porta, navegador ou dispositivo, use **Backup → Exportar JSON**. Guarde a cópia em local privado. O arquivo contém nomes e datas em texto simples.

Para restaurar, abra **Backup**, selecione o JSON e escolha **Importar backup**. Confira as quantidades antes de confirmar a substituição de todo o diário. Um arquivo inválido mantém os registros atuais.

Se aparecer um aviso de gravação, suas alterações estão apenas na aba aberta. Exporte-as antes de sair. Em caso de conflito entre abas, compare os arquivos antes de substituir qualquer versão. Não há mesclagem automática.

## Desenvolvimento

Em `FrontEnd/`, use `pnpm lint`, `pnpm test` e `pnpm build`. Para conferir o resultado, execute `pnpm preview` e abra o endereço informado. A prévia tem uma origem própria, diferente do servidor de desenvolvimento. O exemplo Fastify em [BackEnd](BackEnd/README.md) é opcional e não recebe o diário.

Consulte a [especificação](SPEC.md), as [orientações de segurança](SECURITY.md) e o [guia de contribuição](CONTRIBUTING.md).
