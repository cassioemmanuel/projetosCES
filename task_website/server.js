const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;
const DATA_FILE = path.join(__dirname, 'data', 'tasks.json');

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

function readTasks() {
  const raw = fs.readFileSync(DATA_FILE, 'utf-8');
  return JSON.parse(raw);
}

function writeTasks(tasks) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(tasks, null, 2), 'utf-8');
}

// GET /api/tasks - listar todas as tarefas
app.get('/api/tasks', (req, res) => {
  try {
    const tasks = readTasks();
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ error: 'Erro ao ler tarefas' });
  }
});

// POST /api/tasks - criar nova tarefa
app.post('/api/tasks', (req, res) => {
  try {
    const { title, deadline } = req.body;
    if (!title || !deadline) {
      return res.status(400).json({ error: 'Título e prazo são obrigatórios' });
    }
    const tasks = readTasks();
    const newTask = {
      id: Date.now().toString(),
      title,
      deadline,
      completed: false,
      completedAt: null,
      createdAt: new Date().toISOString()
    };
    tasks.push(newTask);
    writeTasks(tasks);
    res.status(201).json(newTask);
  } catch (err) {
    res.status(500).json({ error: 'Erro ao criar tarefa' });
  }
});

// PATCH /api/tasks/:id - atualizar tarefa (marcar como concluída)
app.patch('/api/tasks/:id', (req, res) => {
  try {
    const tasks = readTasks();
    const task = tasks.find(t => t.id === req.params.id);
    if (!task) {
      return res.status(404).json({ error: 'Tarefa não encontrada' });
    }
    if (req.body.completed !== undefined) {
      task.completed = req.body.completed;
      task.completedAt = task.completed ? new Date().toISOString() : null;
    }
    writeTasks(tasks);
    res.json(task);
  } catch (err) {
    res.status(500).json({ error: 'Erro ao atualizar tarefa' });
  }
});

// DELETE /api/tasks/:id - remover tarefa
app.delete('/api/tasks/:id', (req, res) => {
  try {
    let tasks = readTasks();
    const index = tasks.findIndex(t => t.id === req.params.id);
    if (index === -1) {
      return res.status(404).json({ error: 'Tarefa não encontrada' });
    }
    tasks.splice(index, 1);
    writeTasks(tasks);
    res.json({ message: 'Tarefa removida' });
  } catch (err) {
    res.status(500).json({ error: 'Erro ao remover tarefa' });
  }
});

app.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
});
