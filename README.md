# DevFlow - Gestão de Projetos e Produtividade

* **Aluno:** Gustavo Santos
* **Turma:** TDESI
* **Unidade Curricular:** Programação de Aplicativos - SENAI/SC

## Descrição do Projeto
O **DevFlow** é uma aplicação web Full-Stack desenvolvida para o gerenciamento completo (CRUD) de projetos, contando com controle financeiro em tempo real, validações dinâmicas de formulário, alternância de tema (Claro/Escuro) e cronômetro Pomodoro integrado para gestão de foco.

## Tecnologias Utilizadas
* **Front-end:** HTML5, CSS3, JavaScript
* **Back-end:** Node.js, Express, CORS, MySQL2
* **Banco de Dados:** MySQL

## Como Executar o Projeto

### 1. Configurar o Banco de Dados
1. Abra o seu gerenciador MySQL (MySQL Workbench, phpMyAdmin ou terminal).
2. Importe ou execute o conteúdo do arquivo `database.sql` para criar o banco de dados `devflow_db` e a tabela `projetos`.

### 2. Iniciar o Back-end
1. Abra o terminal na pasta `backend/`:
   `cd backend`
2. Instale as dependências:
   `npm install`
3. Verifique as credenciais do banco no arquivo `db.js` e inicie o servidor:
   `node server.js`
   (O servidor iniciará em `http://localhost:3000`).

### 3. Abrir o Front-end
1. Abra o arquivo `frontend/index.html` diretamente no navegador ou utilize a extensão *Live Server* no VS Code.

## Capturas de Tela

### Modo Claro
![Modo Claro](./prints/modo-claro.png)

### Modo Escuro
![Modo Escuro](./prints/modo-escuro.png)