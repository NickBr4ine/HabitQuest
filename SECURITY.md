# Segurança e privacidade

## Relato privado

Envie um [relato ao responsável pelo projeto](mailto:brainenicolas@gmail.com) com a revisão usada, versão do navegador, impacto e passos mínimos para reproduzir com dados fictícios. Evite publicar detalhes sensíveis em issues. Nunca envie arquivos reais de hábitos, credenciais ou dados pessoais.

## Limites de confiança

- O diário e os arquivos de backup contêm texto simples. Use um perfil de navegador privado para você, proteja o dispositivo e evite registros sensíveis. Quem tem acesso ao perfil ou executa código na mesma origem pode ler o diário.
- O aplicativo não envia hábitos ao servidor. O serviço Fastify opcional só demonstra uma rota local. Não exponha Vite ou Fastify a redes públicas. O uso local não oferece controle de acesso entre usuários do computador.
- Use arquivos de backup de procedência conhecida. A validação confere estrutura e limites, sem verificar a identidade de quem gerou o arquivo. Antes de importar, exporte a versão atual.
- Uma aba desatualizada mantém alterações em memória se detectar conflito. Exporte os dois diários e escolha qual preservar antes de recarregar. Em modo temporário, feche a aba apenas após salvar uma cópia.
- Encerre o servidor após o uso. Remover os dados do site apaga a cópia local e pode afetar outras aplicações na mesma origem. Faça backup antes de limpar o armazenamento.

Antes de compartilhar uma correção, execute as verificações indicadas em [CONTRIBUTING.md](CONTRIBUTING.md) e revise os arquivos para excluir dados locais.
