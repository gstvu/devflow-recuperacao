const API_URL = 'http://localhost:3000/projetos';
const LIMITE_ORCAMENTO = 5000.00;

let projetosCadastrados = [];
let totalAlocadoAtual = 0;

// Variáveis do Pomodoro (escopo global da aplicação)
let tempoRestante = 25 * 60;
let intervaloPomodoro = null;
let ciclosConcluidos = 0;

// Elementos do DOM
const formProjeto = document.getElementById('formProjeto');
const inputId = document.getElementById('projetoId');
const inputCodigo = document.getElementById('codigo');
const inputTitulo = document.getElementById('titulo');
const inputDescricao = document.getElementById('descricao');
const inputOrcamento = document.getElementById('orcamento');
const inputChave = document.getElementById('chave_acesso');
const btnSalvar = document.getElementById('btnSalvar');
const btnCancelarEdicao = document.getElementById('btnCancelarEdicao');
const tituloForm = document.getElementById('tituloForm');
const tabelaProjetos = document.getElementById('tabelaProjetos');

// Inicialização
document.addEventListener('DOMContentLoaded', () => {
    carregarProjetos();
    atualizarVisorPomodoro();
});

// ==========================================
// 1. CRUD E CONTROLE DE ORÇAMENTO
// ==========================================

async function carregarProjetos() {
    try {
        const response = await fetch(API_URL);
        projetosCadastrados = await response.json();
        renderizarTabela(projetosCadastrados);
        atualizarOrcamento(projetosCadastrados);
    } catch (error) {
        console.error('Erro ao carregar projetos:', error);
        alert('Não foi possível conectar à API.');
    }
}

function renderizarTabela(lista) {
    // Ponto crítico: Limpar o tbody antes de renderizar
    tabelaProjetos.innerHTML = '';

    lista.forEach((projeto) => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${projeto.codigo}</td>
            <td>${projeto.titulo}</td>
            <td>${projeto.descricao}</td>
            <td>R$ ${Number(projeto.orcamento).toFixed(2)}</td>
            <td>
                <button type="button" class="btn-editar" onclick="prepararEdicao(${projeto.id})">Editar</button>
                <button type="button" class="btn-excluir" onclick="excluirProjeto(${projeto.id})">Excluir</button>
            </td>
        `;
        tabelaProjetos.appendChild(tr);
    });
}

function atualizarOrcamento(lista) {
    // Soma numérica evitando concatenação de strings
    totalAlocadoAtual = lista.reduce((acc, proj) => acc + Number(proj.orcamento), 0);
    const saldoDisponivel = LIMITE_ORCAMENTO - totalAlocadoAtual;

    document.getElementById('totalAlocado').textContent = totalAlocadoAtual.toFixed(2);
    document.getElementById('saldoDisponivel').textContent = saldoDisponivel.toFixed(2);

    // Alerta condicional (>= 80% de 5000 = 4000) usando add/remove
    const alertaEl = document.getElementById('alertaOrcamento');
    if (totalAlocadoAtual >= LIMITE_ORCAMENTO * 0.8) {
        alertaEl.classList.add('visivel');
    } else {
        alertaEl.classList.remove('visivel');
    }
}

formProjeto.addEventListener('submit', async (e) => {
    e.preventDefault();

    const id = inputId.value;
    const valorOrcamento = parseFloat(inputOrcamento.value);

    // Validação de orçamento
    if (isNaN(valorOrcamento) || valorOrcamento <= 0) {
        alert('O orçamento deve ser maior que zero.');
        return;
    }

    // Calcula o saldo considerando se é edição (devolve o valor antigo do projeto ao saldo)
    let orcamentoAnterior = 0;
    if (id) {
        const projAtual = projetosCadastrados.find(p => p.id == id);
        if (projAtual) orcamentoAnterior = Number(projAtual.orcamento);
    }

    const saldoRealDisponivel = LIMITE_ORCAMENTO - (totalAlocadoAtual - orcamentoAnterior);
    if (valorOrcamento > saldoRealDisponivel) {
        alert(`Orçamento ultrapassa o saldo disponível (R$ ${saldoRealDisponivel.toFixed(2)}).`);
        return;
    }

    const dadosProjeto = {
        codigo: inputCodigo.value.trim(),
        titulo: inputTitulo.value.trim(),
        descricao: inputDescricao.value.trim(),
        orcamento: valorOrcamento,
        chave_acesso: inputChave.value
    };

    const metodo = id ? 'PUT' : 'POST';
    const url = id ? `${API_URL}/${id}` : API_URL;

    try {
        const response = await fetch(url, {
            method: metodo,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(dadosProjeto)
        });

        const resultado = await response.json();

        if (!response.ok) {
            alert(resultado.erro || 'Erro ao salvar projeto.');
            return;
        }

        resetarFormulario();
        await carregarProjetos();
        ativarAntiSpam();

    } catch (error) {
        console.error('Erro na requisição:', error);
        alert('Erro de comunicação com o servidor.');
    }
});

window.prepararEdicao = function(id) {
    const projeto = projetosCadastrados.find(p => p.id === id);
    if (!projeto) return;

    inputId.value = projeto.id;
    inputCodigo.value = projeto.codigo;
    inputTitulo.value = projeto.titulo;
    inputDescricao.value = projeto.descricao;
    inputOrcamento.value = projeto.orcamento;
    inputChave.value = projeto.chave_acesso;

    tituloForm.textContent = `Editando Projeto: ${projeto.codigo}`;
    btnCancelarEdicao.classList.remove('oculto');

    // Atualiza validações visuais
    inputDescricao.dispatchEvent(new Event('input'));
    inputChave.dispatchEvent(new Event('input'));
};

btnCancelarEdicao.addEventListener('click', resetarFormulario);

function resetarFormulario() {
    formProjeto.reset();
    // Ponto crítico: Limpar explicitamente o input hidden
    inputId.value = '';
    tituloForm.textContent = 'Cadastrar Novo Projeto';
    btnCancelarEdicao.classList.add('oculto');
    
    // Reseta contadores e barras
    document.getElementById('contadorCaracteres').textContent = '140';
    const barraForca = document.getElementById('barraForca');
    barraForca.className = 'barra-forca';
    document.getElementById('textoForca').textContent = 'Força: Digite pelo menos 4 caracteres';
    btnSalvar.disabled = true;
}

window.excluirProjeto = async function(id) {
    if (!confirm('Tem certeza que deseja excluir este projeto?')) return;

    try {
        const response = await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
        if (response.ok) {
            if (inputId.value == id) resetarFormulario();
            await carregarProjetos();
        } else {
            alert('Erro ao excluir o projeto.');
        }
    } catch (error) {
        console.error('Erro ao excluir:', error);
    }
};

// ==========================================
// 2. VALIDAÇÕES EM TEMPO REAL E ANTI-SPAM
// ==========================================

// Contador de caracteres da descrição (1 a 140)
inputDescricao.addEventListener('input', () => {
    const tamanho = inputDescricao.value.length;
    const restantes = 140 - tamanho;
    const contadorEl = document.getElementById('contadorCaracteres');
    
    contadorEl.textContent = restantes;

    if (tamanho === 0 || tamanho > 140) {
        btnSalvar.disabled = true;
        contadorEl.style.color = 'red';
    } else {
        btnSalvar.disabled = false;
        contadorEl.style.color = 'inherit';
    }
});

// Revelador de senha (mousedown, mouseup, mouseleave)
const btnOlho = document.getElementById('btnOlho');

btnOlho.addEventListener('mousedown', () => {
    inputChave.type = 'text';
});

btnOlho.addEventListener('mouseup', () => {
    inputChave.type = 'password';
});

btnOlho.addEventListener('mouseleave', () => {
    inputChave.type = 'password';
});

// Medidor de força da senha (ordem decrescente: 12 -> 8 -> 4)
inputChave.addEventListener('input', () => {
    const len = inputChave.value.length;
    const barraForca = document.getElementById('barraForca');
    const textoForca = document.getElementById('textoForca');

    barraForca.classList.remove('fraca', 'media', 'forte');

    if (len >= 12) {
        barraForca.classList.add('forte');
        textoForca.textContent = 'Força: Forte';
    } else if (len >= 8) {
        barraForca.classList.add('media');
        textoForca.textContent = 'Força: Média';
    } else if (len >= 4) {
        barraForca.classList.add('fraca');
        textoForca.textContent = 'Força: Fraca';
    } else {
        textoForca.textContent = 'Força: Muito curta';
    }
});

// Proteção Anti-Spam (3 segundos)
function ativarAntiSpam() {
    const textoOriginal = 'Salvar Projeto';
    btnSalvar.disabled = true;
    btnSalvar.textContent = 'Aguarde 3s...';

    setTimeout(() => {
        btnSalvar.textContent = textoOriginal;
        // Mantém desabilitado pois o formulário foi resetado (descrição vazia)
        btnSalvar.disabled = inputDescricao.value.length === 0 || inputDescricao.value.length > 140;
    }, 3000);
}

// ==========================================
// 3. DARK MODE E POMODORO
// ==========================================

// Alternância de Tema
const btnTema = document.getElementById('btnTema');
btnTema.addEventListener('click', () => {
    const isEscuro = document.body.classList.toggle('modo-escuro');
    btnTema.textContent = isEscuro ? 'Voltar ao Claro' : 'Ativar Escuro';
});

// Cronômetro Pomodoro
function atualizarVisorPomodoro() {
    const minutos = Math.floor(tempoRestante / 60);
    const segundos = tempoRestante % 60;
    const segundosFormatados = segundos < 10 ? `0${segundos}` : segundos;
    const minutosFormatados = minutos < 10 ? `0${minutos}` : minutos;

    document.getElementById('visorPomodoro').textContent = `${minutosFormatados}:${segundosFormatados}`;
}

document.getElementById('btnIniciar').addEventListener('click', () => {
    // Ponto crítico: Impede múltiplos setInterval simultâneos
    if (intervaloPomodoro !== null) return;
    if (tempoRestante <= 0) return;

    document.getElementById('msgPomodoro').textContent = '';

    intervaloPomodoro = setInterval(() => {
        tempoRestante--;
        atualizarVisorPomodoro();

        if (tempoRestante <= 0) {
            clearInterval(intervaloPomodoro);
            intervaloPomodoro = null;
            ciclosConcluidos++;
            document.getElementById('contadorCiclos').textContent = ciclosConcluidos;
            document.getElementById('msgPomodoro').textContent = 'Ciclo concluído! Bom trabalho.';
        }
    }, 1000);
});

document.getElementById('btnPausar').addEventListener('click', () => {
    clearInterval(intervaloPomodoro);
    intervaloPomodoro = null;
});

document.getElementById('btnReiniciar').addEventListener('click', () => {
    clearInterval(intervaloPomodoro);
    intervaloPomodoro = null;
    tempoRestante = 25 * 60;
    document.getElementById('msgPomodoro').textContent = '';
    atualizarVisorPomodoro();
});

// Seleção de presets de tempo usando querySelectorAll
document.querySelectorAll('.btn-tempo').forEach((botao) => {
    botao.addEventListener('click', () => {
        clearInterval(intervaloPomodoro);
        intervaloPomodoro = null;
        const minutos = Number(botao.getAttribute('data-minutos'));
        tempoRestante = minutos * 60;
        document.getElementById('msgPomodoro').textContent = '';
        atualizarVisorPomodoro();
    });
});