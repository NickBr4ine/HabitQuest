# Como contribuir

Use Node.js 22.14+ da série 22 e pnpm 11.29.1. Faça uma alteração por objetivo e inclua testes para cada regra alterada. Registre o comportamento esperado em [SPEC.md](SPEC.md) quando houver mudança de contrato.

## Verificações locais

Execute os blocos a partir da raiz do repositório. O fluxo de integração usa os mesmos comandos essenciais.

```sh
cd FrontEnd
pnpm install --frozen-lockfile --ignore-scripts
pnpm lint
pnpm audit --audit-level=high
pnpm test
pnpm build
```

```sh
cd BackEnd
pnpm install --frozen-lockfile --ignore-scripts
pnpm audit --audit-level=high
pnpm test
pnpm build
```

Os testes do diário usam o executor nativo do Node.js com remoção de tipos. O Node.js 22.14 pode emitir um aviso experimental. Para alterações de datas, repita os testes em fusos distintos, por exemplo `TZ=America/Sao_Paulo pnpm test` e `TZ=Pacific/Apia pnpm test` em terminal POSIX.

A auditoria depende do registro de pacotes. Se a consulta falhar, informe a pendência. Avalie e corrija alertas altos ou críticos antes de propor integração. Use apenas pnpm nos dois diretórios. Atualize o respectivo `pnpm-lock.yaml` ao mudar dependências.

## Conferência no navegador

Use `pnpm preview` em `FrontEnd` após o build, com um perfil descartável. Confira a lista vazia, cadastro, marcação e desfazer, navegação semanal, preservação após recarga e histórico após arquivar e restaurar. Verifique o fluxo por teclado e em tela de 320 px.

Exporte um backup fictício. Tente restaurar um JSON inválido, cancele uma importação válida e confira que o diário permaneceu intacto antes de confirmar uma restauração. Edite em duas abas abertas antes da primeira gravação. Confirme que a segunda versão produz aviso e pode ser exportada. Confira também o modo temporário com armazenamento bloqueado.

No PR, inclua escopo, revisão testada, comandos, resultados, limitações e capturas sanitizadas quando a interface mudar. Para problemas sensíveis, use o [canal privado](SECURITY.md).
