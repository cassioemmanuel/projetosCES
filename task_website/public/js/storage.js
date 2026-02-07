/**
 * Camada de persistência - responsável por toda comunicação com o servidor/JSON.
 * A UI nunca acessa dados diretamente; sempre passa por esta camada.
 */
const TaskStorage = (() => {
  const API_URL = '/api/tasks';

  async function getAll() {
    const response = await fetch(API_URL);
    if (!response.ok) throw new Error('Erro ao buscar tarefas');
    return response.json();
  }

  async function create(title, deadline) {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title, deadline })
    });
    if (!response.ok) throw new Error('Erro ao criar tarefa');
    return response.json();
  }

  async function toggleComplete(id, completed) {
    const response = await fetch(`${API_URL}/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ completed })
    });
    if (!response.ok) throw new Error('Erro ao atualizar tarefa');
    return response.json();
  }

  async function remove(id) {
    const response = await fetch(`${API_URL}/${id}`, {
      method: 'DELETE'
    });
    if (!response.ok) throw new Error('Erro ao remover tarefa');
    return response.json();
  }

  return { getAll, create, toggleComplete, remove };
})();
