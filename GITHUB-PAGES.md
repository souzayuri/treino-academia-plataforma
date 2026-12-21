# Publicar o Treino Yuri no GitHub Pages

1. Crie um repositório no GitHub. Para usar o GitHub Pages gratuitamente, deixe-o público.
2. Envie todos os arquivos deste projeto para a branch `main`, mantendo a pasta `.github/workflows/deploy-pages.yml`.
3. No GitHub, abra **Settings → Pages** e escolha **GitHub Actions** como fonte de publicação.
4. Acesse a aba **Actions** e aguarde o workflow **Publicar Treino Yuri no GitHub Pages** terminar.
5. A URL será parecida com `https://SEU_USUARIO.github.io/NOME_DO_REPOSITORIO/`.
6. Abra a URL no Safari do iPhone e escolha **Compartilhar → Adicionar à Tela de Início**.

O workflow exporta o aplicativo web automaticamente a cada novo push na branch `main`. Os treinos e as medidas continuam salvos localmente no aparelho, portanto atualizar o site não apaga os registros do mesmo iPhone e endereço.

Se o repositório for renomeado, faça um novo push para que o workflow gere a base correta do novo endereço.
