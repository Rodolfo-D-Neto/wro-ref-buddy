# WRO Judge Pad

Atue como um desenvolvedor front-end sênior e UX/UI designer. Crie um aplicativo web de página única (SPA) que servirá como um "Painel do Juiz" para o torneio de robótica WRO Double Tennis 2026. O design deve ser mobile-first, ideal para ser usado em tablets ou smartphones na beira da mesa de competição, com alto contraste (tema escuro recomendado), fontes grandes e botões fáceis de tocar.

A aplicação deve ser construída usando HTML, CSS e JavaScript (pode usar React ou Vanilla JS, o que for mais eficiente para um arquivo único ou ambiente de preview).

O painel deve conter as seguintes seções e lógicas específicas:

1. Cronômetro Principal (Match Timer):

Sorteio de Tempo: O tempo da partida não é fixo. Crie um botão "Sortear Duração" que gera um tempo aleatório entre 60 segundos (01:00) e 120 segundos (02:00) e o exibe no display principal.

Controles: Botões gigantes para "START", "STOP/PAUSE" e "RESET".

Alertas Visuais Baseados no Tempo Decorrido (Progresso):

Alerta de 10 Segundos: Quando 10 segundos de partida tiverem se passado, a tela deve piscar brevemente ou exibir um aviso: "Verificar Movimento Inicial" (regra de saída da base).

Alerta de 30 Segundos: Quando 30 segundos tiverem se passado, exibir um aviso fixo: "Regra das Bolas Laranjas Ativa".

2. Cronômetros Auxiliares (Ação do Juiz): Como o juiz precisa marcar infrações simultâneas sem parar o cronômetro principal, crie dois botões de contagem regressiva paralelos:

Botão "Regra de Posse (5s)": Ao clicar, inicia uma barra de progresso ou contagem de 5 segundos. Se chegar a zero, a tela fica vermelha e apita (para a regra de operar mais de 4 bolas). Deve ter um botão de cancelar caso as bolas sejam soltas antes.

Botão "Bolas Laranjas (10s)": Ao clicar, inicia uma contagem regressiva de 10 segundos com alerta visual/sonoro no final. (Para a regra de todas as bolas laranjas estarem no mesmo lado). Também deve ter opção de cancelar.

3. Calculadora de Placar em Tempo Real:

Duas colunas (Equipe A e Equipe B).

Para cada equipe, contadores (+ e -) para: "Bolas Laranjas" (vale +1 ponto) e "Bolas Roxas" (vale -2 pontos).

O aplicativo deve calcular automaticamente a pontuação total de cada lado (lembrando que, neste jogo, vence quem tiver a pontuação total mais baixa).

Requisitos técnicos:

O código deve ser funcional, limpo e bem comentado.

Use cores que remetam ao tapete do jogo: Laranja (#ff9900), Roxo (#800080), Verde, Azul e Vermelho para alertas.

4. Sorteio de Posições (Randomizador da Regra 6.12):

Interface de Sorteio: Crie uma aba ou cartão fixo na tela chamado "Sorteio de Mesa".

Lógica de Randomização: Adicione um botão "Gerar Sorteio da Partida". Ao clicar, o sistema deve simular virtualmente o lançamento de moedas (Cara = Posição A, Coroa = Posição B).

Mapeamento: O algoritmo deve executar 4 "lançamentos" independentes para as posições das bolas laranjas e 2 "lançamentos" para definir a linha da bola roxa, refletindo a simetria rotacional do campo.

Exibição: Mostre o resultado atual de forma clara. Use texto grande (Ex: "Laranja 1: Posição A") ou ícones visuais laranjas e roxos para facilitar a leitura rápida.

Histórico de Sorteios: Abaixo do resultado atual, crie uma lista rolável chamada "Histórico de Configurações". Cada vez que um novo sorteio for gerado, o resultado anterior deve ser salvo nesta lista junto com um timestamp (hora e minuto exatos da geração).

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://wro-ref-buddy.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/5ab04109-dd02-4654-ba8d-e76d79082f67).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
