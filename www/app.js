class Equipe {
    constructor(id, nomePadrao, corPadrao) {
        this.id = id;
        this.nome = nomePadrao;
        this.cor = corPadrao;
        this.pontos = { laranja: 0, roxa: 0 };
    }
    adicionarPonto(tipo, quantidade) {
        this.pontos[tipo] = Math.max(0, this.pontos[tipo] + quantidade);
    }
    calcularTotal() {
        return (this.pontos.laranja * 1) + (this.pontos.roxa * -2);
    }
    zerar() {
        this.pontos = { laranja: 0, roxa: 0 };
    }
}

class TemporizadorPartida {
    constructor() {
        this.tempoTotal = 0;
        this.tempoRestante = 0;
        this.intervalo = null;
    }
    sortear() {
        this.tempoTotal = Math.random() < 0.5 ? 60 : 120; // Sorteio exato de 1 ou 2 min
        this.tempoRestante = this.tempoTotal;
    }
    iniciar(onTick) {
        if (this.tempoRestante > 0 && !this.intervalo) {
            this.intervalo = setInterval(() => {
                this.tempoRestante--;
                onTick(this.formatar(), this.tempoRestante);
                if (this.tempoRestante <= 0) this.parar();
            }, 1000);
        }
    }
    parar() { clearInterval(this.intervalo); this.intervalo = null; }
    resetar(onTick) {
        this.parar();
        this.tempoRestante = this.tempoTotal;
        onTick(this.formatar(), this.tempoRestante);
    }
    formatar() {
        let m = Math.floor(this.tempoRestante / 60).toString().padStart(2, '0');
        let s = (this.tempoRestante % 60).toString().padStart(2, '0');
        return `${m}:${s}`;
    }
}

class TemporizadorInfracao {
    constructor(maxSegundos) {
        this.maxTicks = maxSegundos * 10;
        this.ticksRestantes = this.maxTicks;
        this.intervalo = null;
    }
    iniciar(onTick) {
        this.parar();
        this.ticksRestantes = this.maxTicks;
        this.intervalo = setInterval(() => {
            this.ticksRestantes--;
            onTick(this.ticksRestantes, this.maxTicks);
            if (this.ticksRestantes <= 0) this.parar();
        }, 100);
    }
    parar() { clearInterval(this.intervalo); this.intervalo = null; }
    cancelar(onTick) {
        this.parar();
        this.ticksRestantes = this.maxTicks;
        onTick(this.ticksRestantes, this.maxTicks);
    }
}

class ControladorWRO {
    constructor() {
        this.equipes = {
            A: new Equipe('A', 'EQUIPE A', 'orange'),
            B: new Equipe('B', 'EQUIPE B', 'purple')
        };
        this.mapaCores = { 'orange':'#ff7e00', 'blue':'#00aeef', 'green':'#00a859', 'purple':'#9d00ff', 'yellow':'#ffde00', 'red':'#ed1c24' };
        
        this.timerPartida = new TemporizadorPartida();
        this.timerPosse = new TemporizadorInfracao(5);
        this.timerBolas = new TemporizadorInfracao(10);
        
        // Memória da Série e Histórico
        this.historico = [];
        this.vitorias = { A: 0, B: 0 };
    }

    setCor(idEquipe, cor, elementoVisual) {
        this.equipes[idEquipe].cor = cor;
        document.querySelectorAll(`#colors${idEquipe} .color-circle`).forEach(c => c.classList.remove('active'));
        elementoVisual.classList.add('active');
        document.getElementById(`lblColor${idEquipe}`).style.color = this.mapaCores[cor];
    }
    atualizarNomes() {
        this.equipes.A.nome = document.getElementById('nameA').value.toUpperCase() || 'EQUIPE A';
        this.equipes.B.nome = document.getElementById('nameB').value.toUpperCase() || 'EQUIPE B';
        
        document.getElementById('lblNameA').innerText = this.equipes.A.nome;
        document.getElementById('lblNameB').innerText = this.equipes.B.nome;
        
        // Atualiza nomes na área do histórico
        let lblSerieA = document.getElementById('lblSerieA');
        let lblSerieB = document.getElementById('lblSerieB');
        if(lblSerieA) lblSerieA.innerText = this.equipes.A.nome;
        if(lblSerieB) lblSerieB.innerText = this.equipes.B.nome;
    }

    modificarPontos(idEquipe, tipo, valor) {
        this.equipes[idEquipe].adicionarPonto(tipo, valor);
        document.getElementById(`val${idEquipe}_${tipo}`).innerText = this.equipes[idEquipe].pontos[tipo];
        document.getElementById(`scoreTotal${idEquipe}`).innerText = this.equipes[idEquipe].calcularTotal();
    }
    zerarPlacar() {
        ['A', 'B'].forEach(id => {
            this.equipes[id].zerar();
            ['laranja', 'roxa'].forEach(tipo => document.getElementById(`val${id}_${tipo}`).innerText = 0);
            document.getElementById(`scoreTotal${id}`).innerText = 0;
        });
    }

    // --- NOVA LÓGICA DE HISTÓRICO E FINALIZAÇÃO ---
    finalizarPartida() {
        let totalA = this.equipes.A.calcularTotal();
        let totalB = this.equipes.B.calcularTotal();
        let vencedor = "";
        let corVencedor = "";

        // Regra WRO: Menor pontuação vence
        if (totalA < totalB) {
            vencedor = this.equipes.A.nome;
            corVencedor = this.mapaCores[this.equipes.A.cor];
            this.vitorias.A++;
        } else if (totalB < totalA) {
            vencedor = this.equipes.B.nome;
            corVencedor = this.mapaCores[this.equipes.B.cor];
            this.vitorias.B++;
        } else {
            vencedor = "EMPATE";
            corVencedor = "var(--text-muted)";
        }

        // Salva partida na memória
        this.historico.push({
            numero: this.historico.length + 1,
            equipeA: this.equipes.A.nome, totalA: totalA,
            equipeB: this.equipes.B.nome, totalB: totalB,
            vencedor: vencedor, cor: corVencedor
        });

        // 1. Atualiza os dados na tela e zera o placar
        this.atualizarInterfaceHistorico();
        this.zerarPlacar();

        // 2. Aguarda uma fração de segundo para o Android "desenhar" a tela, depois exibe o aviso
        setTimeout(() => {
            alert(`Partida finalizada!\n\nVencedor: ${vencedor}`);
        }, 150);
    }
    

    atualizarInterfaceHistorico() {
        let elVitA = document.getElementById('vitoriasA');
        let elVitB = document.getElementById('vitoriasB');
        let elLista = document.getElementById('listaHistorico');

        if (elVitA) elVitA.innerText = this.vitorias.A;
        if (elVitB) elVitB.innerText = this.vitorias.B;

        if (elLista) {
            if (this.historico.length === 0) {
                elLista.innerHTML = "Nenhuma partida registrada ainda.";
                return;
            }
            let html = "";
            this.historico.forEach(p => {
                html += `
                    <div style="background: var(--bg-color); padding: 12px; border-radius: 8px; margin-bottom: 10px; text-align: left; border-left: 4px solid ${p.cor};">
                        <strong style="color: white;">Partida 0${p.numero}</strong><br>
                        ${p.equipeA} <span style="font-size:18px;">(${p.totalA})</span> x <span style="font-size:18px;">(${p.totalB})</span> ${p.equipeB}<br>
                        <span style="color: ${p.cor}; font-size: 14px; font-weight: bold; margin-top:5px; display:inline-block;">VENCEU: ${p.vencedor}</span>
                    </div>
                `;
            });
            elLista.innerHTML = html;
        }
    }

    novaSerie() {
        if(confirm("Deseja apagar o histórico e iniciar uma nova Série Melhor de 3?")) {
            this.historico = [];
            this.vitorias = { A: 0, B: 0 };
            this.zerarPlacar();
            this.atualizarInterfaceHistorico();
        }
    }
    // ----------------------------------------------

    sortearPartida() {
        this.timerPartida.sortear();
        document.getElementById('mainTime').innerText = this.timerPartida.formatar();
        document.getElementById('mainSubtitle').innerText = "DURAÇÃO SORTEADA!";
    }
    iniciarPartida() { this.timerPartida.iniciar((tempoFormatado) => document.getElementById('mainTime').innerText = tempoFormatado); }
    pararPartida() { this.timerPartida.parar(); }
    resetarPartida() { this.timerPartida.resetar((tempoFormatado) => document.getElementById('mainTime').innerText = tempoFormatado); }

    iniciarInfracao(tipo) {
        let timer = tipo === 'posse' ? this.timerPosse : this.timerBolas;
        timer.iniciar((restante, max) => this.atualizarInterfaceInfracao(tipo, restante, max));
    }
    cancelarInfracao(tipo) {
        let timer = tipo === 'posse' ? this.timerPosse : this.timerBolas;
        timer.cancelar((restante, max) => this.atualizarInterfaceInfracao(tipo, restante, max));
    }
    atualizarInterfaceInfracao(tipo, restante, max) {
        document.getElementById(`${tipo}Time`).innerText = (restante / 10).toFixed(1) + 's';
        document.getElementById(`${tipo}Bar`).style.width = (restante / max * 100) + '%';
    }

    gerarSorteioMesa() {
        let posicoes = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
        let sorteio = posicoes.sort(() => 0.5 - Math.random()).slice(0, 3).join(', ');
        let el = document.getElementById('resultadoSorteio');
        el.innerText = "CONFIGURAÇÃO SORTEADA: " + sorteio;
        el.style.color = "white";
    }
}

window.app = new ControladorWRO();