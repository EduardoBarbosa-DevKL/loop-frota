# Gestão de Frotas

Sistema web simplificado para gerenciar a frota de veículos de uma empresa: cadastro de veículos e controle da utilização pelos colaboradores. Desenvolvido como teste prático do processo seletivo da Loop Energia (Desenvolvedor de Software Júnior). Todos os dados são fictícios.

- **Sistema online:** https://loop-frota.vercel.app
- **Repositório:** https://github.com/EduardoBarbosa-DevKL/loop-frota

## Funcionalidades

- **Dashboard:** total de veículos, disponíveis, em utilização, quilometragem total percorrida (soma das utilizações devolvidas), ocupação da frota, veículos em utilização agora e últimas utilizações.
- **Cadastro de veículos:** cadastrar, editar e consultar (placa, marca, modelo, tipo de combustível, quilometragem atual e status), com filtro por tipo de combustível.
- **Controle de utilização:** selecionar o veículo, informar colaborador, data e km de saída; registrar a devolução com a km final. A km percorrida é calculada automaticamente, e o status e a km do veículo são atualizados.
- **Histórico:** todas as utilizações, com veículo, colaborador, saída, devolução, km percorrida e situação (Em utilização ou Devolvida).

## Regras de negócio

Garantidas no banco de dados (a interface só exibe mensagens amigáveis):

- Placa única (`unique` em `vehicles.plate`).
- Veículo em utilização não pode ser retirado: a função `checkout_vehicle` trava a linha do veículo (`for update`) e confere o status, e um índice único parcial impede duas utilizações abertas para o mesmo veículo.
- Km de saída não pode ser menor que a atual do veículo.
- Km de retorno não pode ser menor que a de saída, e a data de devolução não pode ser anterior à de saída.
- Saída e devolução são transações únicas: o registro da utilização e a atualização do veículo acontecem juntos ou não acontecem.

## Tecnologias

- **Next.js 16** (App Router) com **TypeScript**: front-end e back-end no mesmo projeto, usando Server Components e Server Actions.
- **Tailwind CSS 4**: estilização.
- **Supabase** (PostgreSQL): banco de dados, com funções SQL (RPC) para as operações de saída e devolução.
- **Vercel**: hospedagem e deploy contínuo a cada push na `main`.
- **GitHub**: código-fonte.

## Ferramentas de IA

Foi usado o **Claude** (Anthropic), em chat, como assistente durante todo o desenvolvimento: planejamento das etapas, geração de código, escolha da modelagem do banco e depuração de erros. Cada etapa foi executada e testada manualmente antes de seguir para a próxima, e o código foi revisado para que eu possa explicar cada decisão.

## Como rodar localmente

1. Clone o repositório e instale as dependências:

        git clone https://github.com/EduardoBarbosa-DevKL/loop-frota.git
        cd loop-frota
        npm install

2. Crie um projeto no Supabase e execute o arquivo `supabase/schema.sql` no **SQL Editor**.
3. Crie o arquivo `.env.local` na raiz com as variáveis (URL do projeto e **secret key**, em Project Settings > API):

        SUPABASE_URL=https://SEU-PROJETO.supabase.co
        SUPABASE_SECRET_KEY=sua-secret-key

4. Rode o projeto e acesse http://localhost:3000:

        npm run dev

Na Vercel, as mesmas duas variáveis são cadastradas em Settings > Environment Variables. Nenhuma credencial está no código ou no repositório.

## Estrutura

    src/
      lib/supabase.ts          cliente do Supabase (somente servidor)
      app/
        page.tsx               Dashboard
        veiculos/              cadastro, listagem e edição de veículos
        utilizacoes/           saída e devolução
        historico/             histórico de utilizações
    supabase/schema.sql        tabelas, regras, permissões e funções do banco

## Decisões de projeto

- **Sem autenticação**, como permitido no enunciado. A segurança das credenciais vem de a secret key ficar só no servidor (`import "server-only"`) e de o RLS estar ligado sem políticas, de modo que o navegador nunca acessa o banco diretamente.
- **Regras no banco, não só na tela:** mesmo que a interface falhe ou seja burlada, o banco recusa dados inválidos.
- **Status do veículo automático:** ele muda sozinho na saída e na devolução, evitando um veículo "em utilização" sem utilização registrada.
- **Km do veículo** é atualizada na devolução, com a km final informada.

## Dificuldades encontradas

- **Ambiente novo:** o notebook de execução não tinha Node nem Git e bloqueava scripts do PowerShell. Resolvi instalando via `winget` e liberando a política de execução só para o usuário atual.
- **Next.js 16 e Cache Components:** o template já vem com esse recurso ligado, e ele é incompatível com `dynamic = "force-dynamic"`. Desativei no `next.config.ts` para as páginas sempre lerem dados atuais.
- **Tailwind 4 sem estilos:** faltava o plugin `@tailwindcss/postcss` e o arquivo `postcss.config.mjs`.
- **Variáveis de ambiente no Windows:** o PowerShell gravou o `.env.local` com um caractere invisível (BOM) no início, e a primeira variável não era lida. Passei a gravar os arquivos em UTF-8 sem BOM.
- **Permissão no Supabase:** tabelas criadas via SQL não davam acesso ao papel `service_role`, gerando "permission denied". Resolvi com `GRANT` explícito, agora registrado no `schema.sql`.
- **Consistência entre tabelas:** saída e devolução alteram duas tabelas. Para não ficar inconsistente, movi a lógica para funções SQL (transação única, com trava de linha contra retiradas simultâneas).