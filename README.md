WRO Ref Buddy (Judge Pad)
A Solução Digital para Arbitragem do WRO Double Tennis 2026

O torneio de robótica WRO (World Robot Olympiad) exige precisão absoluta. No desafio Double Tennis 2026, os juízes enfrentam uma carga cognitiva imensa na beira da mesa: precisam controlar tempos de partida que variam aleatoriamente, monitorar infrações simultâneas e calcular pontuações invertidas em tempo real.

Para resolver esse problema e garantir uma arbitragem justa e sem falhas humanas, desenvolvi o WRO Ref Buddy — um aplicativo web de página única (SPA) com design mobile-first, otimizado para uso em tablets e smartphones durante a competição.

🛠 O Design da Solução
O ambiente de competição é agitado e exige respostas rápidas. Por isso, a interface foi projetada com foco total em UX/UI para o juiz:

Alto Contraste: Tema escuro para reduzir o cansaço visual sob as luzes do evento.

Acessibilidade Tátil: Fontes grandes e botões gigantes projetados para toques rápidos.

Feedback Visual: Esquema de cores alinhado ao tapete oficial do jogo (Laranja, Roxo, Verde, Azul e Vermelho para alertas críticos).

🚀 Funcionalidades Principais
Para lidar com a complexidade do manual de regras, o software automatiza os seguintes processos:

1. Cronômetro Principal Inteligente (Match Timer)
A duração da partida não é fixa, o que dificulta o controle manual.

Sorteio de Tempo: Com um toque, o sistema gera e oculta um tempo aleatório entre 60 e 120 segundos.

Controles Rápidos: Botões de fácil acesso para Start, Stop/Pause e Reset.

Alertas Automatizados:

Aos 10 segundos, a tela emite um flash visual para lembrar o juiz de verificar a "Regra de Saída da Base".

Aos 30 segundos, um aviso fixo alerta que a "Regra das Bolas Laranjas" está ativa.

2. Cronômetros de Infrações Simultâneas
Como o juiz precisa marcar penalidades sem pausar o relógio principal da partida, o app possui cronômetros auxiliares paralelos:

Regra de Posse (5s): Se um robô operar mais de 4 bolas, o juiz inicia esta contagem. Ao zerar, a tela pisca em vermelho com um alerta sonoro. Pode ser cancelado se o robô soltar as bolas a tempo.

Regra das Bolas Laranjas (10s): Contagem regressiva dedicada para validar se todas as bolas laranjas estão no mesmo lado da mesa, com alerta no final.

3. Calculadora de Placar em Tempo Real
A contabilidade de pontos no Double Tennis é contra-intuitiva (vence quem tem a menor pontuação). O app resolve isso instantaneamente:

Colunas separadas para a Equipe A e Equipe B.

Botões de adição e subtração rápida para Bolas Laranjas (+1 ponto) e Bolas Roxas (-2 pontos).

Cálculo automatizado do total de cada lado para declarar o vencedor sem necessidade de matemática mental sob pressão.

4. Randomizador de Mesa (Regra 6.12)
Configurar a mesa antes do round exige múltiplos sorteios. O aplicativo digitalizou esse processo:

Algoritmo de Simetria: Simula o lançamento de moedas (Cara = Posição A, Coroa = Posição B) executando 4 lançamentos para as bolas laranjas e 2 para a linha da bola roxa.

Exibição Clara: Mostra os resultados com ícones visuais para que os voluntários montem a mesa rapidamente.

Auditoria (Histórico): Mantém um registro rolável de todos os sorteios gerados, com timestamp (hora e minuto exatos), garantindo transparência em caso de contestações.

💻 Sobre o Desenvolvimento
Este projeto foi construído utilizando tecnologias web padrão (HTML, CSS e JavaScript/React) para garantir que seja leve, rápido e funcional. O desenvolvimento e deploy foram acelerados com a plataforma Lovable.

