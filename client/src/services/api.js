const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

async function handleResponse(response) {
  if (!response.ok) {
    let errorMessage = `HTTP error! status: ${response.status}`;
    try {
      const errorData = await response.json();
      if (errorData.detail) {
        if (typeof errorData.detail === 'string') {
          errorMessage = errorData.detail;
        } else if (Array.isArray(errorData.detail)) {
          errorMessage = errorData.detail.map(err => err.msg || JSON.stringify(err)).join(', ');
        }
      }
    } catch (e) {
      // fallback to status text
      errorMessage = response.statusText || errorMessage;
    }
    throw new Error(errorMessage);
  }
  
  if (response.status === 204 || response.headers.get('content-length') === '0') {
    return null;
  }
  
  return response.json();
}

export const todoApi = {
  async getTodos(filters = {}) {
    const params = new URLSearchParams();
    if (filters.status && filters.status !== 'all') {
      params.append('status', filters.status);
    }
    if (filters.priority) {
      params.append('priority', filters.priority);
    }
    if (filters.q) {
      params.append('q', filters.q);
    }
    
    const queryStr = params.toString();
    const url = `${API_BASE_URL}/todos${queryStr ? `?${queryStr}` : ''}`;
    
    const response = await fetch(url);
    return handleResponse(response);
  },

  async createTodo(todoData) {
    const response = await fetch(`${API_BASE_URL}/todos`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(todoData),
    });
    return handleResponse(response);
  },

  async updateTodo(id, updateData) {
    const response = await fetch(`${API_BASE_URL}/todos/${id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(updateData),
    });
    return handleResponse(response);
  },

  async deleteTodo(id) {
    const response = await fetch(`${API_BASE_URL}/todos/${id}`, {
      method: 'DELETE',
    });
    return handleResponse(response);
  },

  async clearCompletedTodos() {
    const response = await fetch(`${API_BASE_URL}/todos/completed`, {
      method: 'DELETE',
    });
    return handleResponse(response);
  }
};
