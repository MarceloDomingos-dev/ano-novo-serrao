# Ano Novo no Serrão: como colocar no ar

São dois passos: criar o banco no Firebase (grátis) e subir os arquivos no GitHub Pages.

## 1. Firebase (uns 5 minutos)

1. Entre em https://console.firebase.google.com e clique em **Criar projeto**. Pode desligar o Google Analytics.
2. No menu da esquerda, abra **Criação > Firestore Database** e clique em **Criar banco de dados**.
   - Local: `southamerica-east1 (São Paulo)`.
   - Modo: **produção**.
3. Ainda no Firestore, abra a aba **Regras**, apague o que estiver lá, cole o conteúdo do arquivo `firestore.rules` e clique em **Publicar**.
4. Clique na engrenagem > **Configurações do projeto**. Em **Seus apps**, clique no ícone **</>** (Web), dê um nome e registre. Não precisa marcar Hosting.
5. O Firebase mostra um bloco `firebaseConfig = { ... }`. Copie os valores para o arquivo `config.js`, no lugar de cada `COLE_AQUI`.

## 2. GitHub Pages

1. Crie um repositório **público** no GitHub (por exemplo `ano-novo-serrao`).
2. Clique em **Add file > Upload files** e envie todos os arquivos desta pasta, menos este LEIA-ME, que é opcional.
3. Vá em **Settings > Pages**. Em **Source**, escolha **Deploy from a branch**, branch `main`, pasta `/ (root)`, e salve.
4. Depois de 1 ou 2 minutos, o link aparece no topo dessa página, no formato `https://SEU-USUARIO.github.io/ano-novo-serrao/`.

## 3. No celular

- **iPhone:** abra o link no Safari, toque em Compartilhar e depois em **Adicionar à Tela de Início**.
- **Android:** abra no Chrome, toque no menu de três pontinhos e depois em **Instalar app** ou **Adicionar à tela inicial**.

Na primeira vez que alguém abrir o app, ele cria sozinho os dados da planilha no banco: cardápio, compras, escala e a turma.
Cada pessoa escolhe o próprio nome e cria um PIN de 4 números. Depois, o celular lembra e entra direto.
O PIN que a Sofia Miranda já criou foi mantido.

No iPhone, o app da Tela de Início guarda o login separado do Safari. Por isso, faça o login já dentro do app instalado.

## Bom saber

- O banco fica aberto para quem tem o link: o PIN serve para ninguém entrar no nome do outro por engano, mas não é uma senha forte.
- Só os logins de Marcelo e Sofia Miranda editam cardápio, escala, nomes, valores e itens.
- O plano gratuito do Firebase sobra para 8 pessoas.
