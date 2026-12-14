# Serviço local opcional

Este exemplo Fastify mantém o contrato `GET /`, com resposta HTTP 200 e corpo `{"hello":"world"}`. O diário no navegador funciona de forma independente. Não há rotas de hábitos, banco de dados ou autenticação.

Na pasta `BackEnd`, use Node.js 22.14+ da série 22 e pnpm 11.29.1.

```sh
pnpm install --frozen-lockfile --ignore-scripts
pnpm test
pnpm build
pnpm start
```

Abra [http://127.0.0.1:3000](http://127.0.0.1:3000). O processo escuta apenas na interface local IPv4. Se essa porta estiver ocupada, use `PORT=0 pnpm start` em um terminal POSIX e consulte o endereço no terminal. O valor zero seleciona uma porta livre. Use Ctrl+C para encerrar.

Os testes usam injeção de requisições do Fastify. `pnpm-lock.yaml` guia a instalação e a CI. Use apenas pnpm neste diretório para manter uma única árvore de dependências reproduzível.
