# Segurança do Pena Máxima

O jogo é um site estático: **tudo o que está no repositório e no navegador é público e pode ser alterado por quem joga**. A proteção a sério está nas regras da base de dados e nas definições das contas.

## Publicar as regras (obrigatório)
Firebase > Realtime Database > Regras > colar `regras-firebase.json` > Publicar.
Guardar no repositório **não** atualiza as regras.

## Firebase e Google Cloud
1. Authentication > Settings > **Authorized domains**: deixar `nimialukeni007-hub.github.io` e o domínio `firebaseapp.com` do projeto. Remover `localhost` e domínios que não uses. (Controla o login por redirecionamento/pop-up, não os pedidos REST.)
2. Google Cloud Console > APIs e serviços > Credenciais > **chave de API**:
   - Restrições de aplicações > Websites > `https://nimialukeni007-hub.github.io/*`
   - Restrições de API > apenas *Identity Toolkit API* e *Token Service API*
3. Credenciais > ID de cliente OAuth > **Origens JavaScript autorizadas**: só `https://nimialukeni007-hub.github.io`.
4. A Realtime Database não tem lista de origens: só as regras a protegem.

A `apiKey` do Firebase não é segredo. A restrição por website dificulta o abuso, mas o cabeçalho pode ser falsificado fora do navegador.

## EmailJS
- A lista de domínios permitidos (*domain whitelist*) existe nos planos pagos; o plano gratuito não a inclui (https://www.emailjs.com/pricing/). Com plano pago, permitir só `nimialukeni007-hub.github.io`.
- No plano gratuito: no template, fixar o assunto e o texto no EmailJS, usando só `to_email`, `product`, `code` e `game_url`, e vigiar o consumo mensal. Se houver abuso, trocar a Public Key.
- Os IDs do EmailJS escrevem-se no painel admin. Nunca os coloques em ficheiros do repositório.

## ntfy
O tópico em `config.js` é público: qualquer pessoa pode ler e enviar avisos. Trata o aviso só como lembrete e confirma sempre no painel admin e na app de pagamento. Podes mudar o nome do tópico, mas o novo também ficará visível.

## Limites que continuam (precisam de um servidor, ex.: Cloud Functions)
- Dinheiro, itens locais e pontuações do ranking podem ser alterados por quem jogue com as ferramentas do navegador.
- Quem tem o Modo World pode escrever nos dados de qualquer sala (o jogo já não interpreta esses dados como HTML).
- Não há limite de frequência para pedidos de compra.
- O token de renovação da sessão tem de ficar no `localStorage`; por isso é essencial não haver XSS.

## Antes de cada publicação
- `git status` e rever o que vai ser enviado; nunca `git add` de exportações da base de dados.
- Em código novo, criar elementos com `dom()` / `textContent`, nunca `innerHTML` com dados.
- Se uma chave privada for enviada por engano, **revoga-a**: apagar o ficheiro não a tira do histórico.
