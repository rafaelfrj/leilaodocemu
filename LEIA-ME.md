# Leilão dos Amigos — como colocar no ar (site oficial no Chrome)

O jogo é um site comum: um servidor Node.js (server.js) + a página (public/index.html). Não precisa instalar nada além do Node.

## Testar no seu computador
1. Instale o Node.js (versão 18 ou mais nova): https://nodejs.org
2. Abra o terminal na pasta do projeto e rode: `node server.js`
3. Abra o Chrome em http://localhost:3000

## Colocar na internet (grátis) com o Render
1. Crie uma conta em https://github.com e um repositório novo. Envie todos os arquivos desta pasta.
2. Crie uma conta em https://render.com e clique em New > Web Service.
3. Conecte o repositório. Configure: Runtime = Node, Build Command = (vazio), Start Command = `node server.js`, Plano = Free.
4. Clique em Create. Em alguns minutos o Render mostra o endereço, tipo https://seu-jogo.onrender.com
5. Abra o endereço no Chrome do celular, crie a sala e mande o código para os amigos.

## Domínio próprio (opcional)
No Render: Settings > Custom Domains. Compre o domínio (Registro.br ou outro) e aponte o DNS como o Render indicar.

## Deixar como "app" no celular
Chrome > menu (3 pontinhos) > Adicionar à tela inicial / Instalar app.

## Avisos
- No plano grátis do Render o site "dorme" depois de uns 15 min parado e demora ~1 min para acordar. Abram antes de jogar.
- As salas ficam na memória do servidor. Se ele reiniciar, a sala some.
- Para trocar nota/posição de alguém: edite a lista no começo do server.js (formato Nome|nota|posições; G=gol, D=zagueiro, M=meio, A=ataque).
- Para trocar uma foto: substitua o arquivo em public/fotos/ (nome do jogador em minúsculas, sem acento e sem espaço, ex.: davicocao.jpg).
