const express = require('express');
const cors = require('cors');
const db = require('./db');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

// GET 
app.get('/projetos', async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM projetos ORDER BY id DESC');
        res.status(200).json(rows);
    } catch (error) {
        console.error('Erro ao listar projetos:', error);
        res.status(500).json({ erro: 'Erro interno ao buscar projetos.' });
    }
});

// POST
app.post('/projetos', async (req, res) => {
    const { codigo, titulo, descricao, orcamento, chave_acesso } = req.body;

    try {
        const sql = 'INSERT INTO projetos (codigo, titulo, descricao, orcamento, chave_acesso) VALUES (?, ?, ?, ?, ?)';
        const [result] = await db.query(sql, [codigo, titulo, descricao, orcamento, chave_acesso]);
        
        res.status(201).json({ 
            id: result.insertId, 
            mensagem: 'Projeto cadastrado com sucesso!' 
        });
    } catch (error) {
        // Tratamento de violação de UNIQUE (código duplicado)
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({ erro: 'Já existe um projeto cadastrado com este código.' });
        }
        console.error('Erro ao cadastrar projeto:', error);
        res.status(500).json({ erro: 'Erro interno ao cadastrar projeto.' });
    }
});

// PUT 
app.put('/projetos/:id', async (req, res) => {
    const { id } = req.params;
    const { codigo, titulo, descricao, orcamento, chave_acesso } = req.body;

    try {
        const sql = 'UPDATE projetos SET codigo = ?, titulo = ?, descricao = ?, orcamento = ?, chave_acesso = ? WHERE id = ?';
        // Ordem exata dos parâmetros: [...valores, id]
        const [result] = await db.query(sql, [codigo, titulo, descricao, orcamento, chave_acesso, id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ erro: 'Projeto não encontrado.' });
        }

        res.status(200).json({ mensagem: 'Projeto atualizado com sucesso!' });
    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({ erro: 'Já existe outro projeto utilizando este código.' });
        }
        console.error('Erro ao atualizar projeto:', error);
        res.status(500).json({ erro: 'Erro interno ao atualizar projeto.' });
    }
});

// DELETE 
app.delete('/projetos/:id', async (req, res) => {
    const { id } = req.params;

    try {
        const [result] = await db.query('DELETE FROM projetos WHERE id = ?', [id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ erro: 'Projeto não encontrado.' });
        }

        res.status(200).json({ mensagem: 'Projeto excluído com sucesso!' });
    } catch (error) {
        console.error('Erro ao excluir projeto:', error);
        res.status(500).json({ erro: 'Erro interno ao excluir projeto.' });
    }
});

app.listen(PORT, () => {
    console.log(`Servidor DevFlow rodando em http://localhost:${PORT}`);
});