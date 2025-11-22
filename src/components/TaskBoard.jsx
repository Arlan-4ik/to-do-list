import React, { useEffect, useState } from "react";
import "./TaskBoard.css";

export default function TaskBoard() {
  const [tasks, setTasks] = useState(() => {
    try {
      const raw = localStorage.getItem("taskboard.tasks.v1");
      return raw ? JSON.parse(raw) : sampleTasks();
    } catch {
      return sampleTasks();
    }
  });

  const [filter, setFilter] = useState("all");
  const [query, setQuery] = useState("");
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({
    title: "",
    desc: "",
    status: "todo",
    id: null,
  });

  useEffect(() => {
    localStorage.setItem("taskboard.tasks.v1", JSON.stringify(tasks));
  }, [tasks]);

  function sampleTasks() {
    return [
      {
        id: id(),
        title: "Подготовить презентацию",
        desc: "Сделать слайды для защиты",
        status: "todo",
        createdAt: Date.now() - 86400000,
      },
      {
        id: id(),
        title: "Сверстать главную",
        desc: "Адаптив + мобильный хедер",
        status: "inprogress",
        createdAt: Date.now() - 18000000,
      },
      {
        id: id(),
        title: "Загрузить на Vercel",
        desc: "Деплой и проверить ссылки",
        status: "done",
        createdAt: Date.now() - 172800000,
      },
    ];
  }

  function id() {
    return Math.random().toString(36).slice(2, 9);
  }

  function openAdd(status = "todo") {
    setForm({ title: "", desc: "", status, id: null });
    setShowAdd(true);
  }

  function saveTask(e) {
    e.preventDefault();
    const title = form.title.trim();
    if (!title) return;

    if (form.id) {
      setTasks((t) =>
        t.map((x) =>
          x.id === form.id
            ? { ...x, title, desc: form.desc, status: form.status }
            : x
        )
      );
    } else {
      setTasks((prev) => [
        {
          id: id(),
          title,
          desc: form.desc,
          status: form.status,
          createdAt: Date.now(),
        },
        ...prev,
      ]);
    }
    setShowAdd(false);
  }

  function editTask(t) {
    setForm(t);
    setShowAdd(true);
  }

  function removeTask(taskId) {
    if (window.confirm("Удалить задачу?")) {
      setTasks((t) => t.filter((x) => x.id !== taskId));
    }
  }

  function changeStatus(taskId, nextStatus) {
    setTasks((t) =>
      t.map((x) => (x.id === taskId ? { ...x, status: nextStatus } : x))
    );
  }

  function filteredTasks(status) {
    return tasks
      .filter((t) => (filter === "all" ? true : t.status === filter))
      .filter((t) => (status ? t.status === status : true))
      .filter(
        (t) =>
          t.title.toLowerCase().includes(query.toLowerCase()) ||
          t.desc.toLowerCase().includes(query.toLowerCase())
      );
  }

  const StatusColumn = ({ status, title }) => (
    <div className="column">
      <div className="column-header">
        <h3>{title}</h3>
        <span>{filteredTasks(status).length}</span>
      </div>

      {filteredTasks(status).length === 0 && (
        <div className="empty">Нет задач</div>
      )}

      {filteredTasks(status).map((t) => (
        <article key={t.id} className="task-card">
          <div className="task-content">
            <h4 className={t.status === "done" ? "done" : ""}>{t.title}</h4>
            <p>{t.desc}</p>
            <small>{new Date(t.createdAt).toLocaleString()}</small>
          </div>

          <div className="task-actions">
            <div className="status-buttons">
              {t.status !== "todo" && (
                <button onClick={() => changeStatus(t.id, "todo")}>TODO</button>
              )}
              {t.status !== "inprogress" && (
                <button onClick={() => changeStatus(t.id, "inprogress")}>
                  WIP
                </button>
              )}
              {t.status !== "done" && (
                <button onClick={() => changeStatus(t.id, "done")}>DONE</button>
              )}
            </div>

            <div className="edit-buttons">
              <button onClick={() => editTask(t)}>Изм</button>
              <button className="remove" onClick={() => removeTask(t.id)}>
                Удал
              </button>
            </div>
          </div>
        </article>
      ))}
    </div>
  );

  return (
    <div className="page">
      <header className="header">
        <div className="hero-overlay"></div>
        <img
          src={"/mnt/data/b05e0908-73e9-4e76-838f-2b60732f20a1.png"}
          className="hero-img"
        />

        <nav className="nav">
          <div className="logo">TO-DO list</div>
          <ul>
            <li>Главная</li>
            <li>О нас</li>
            <li>Контакты</li>
          </ul>
        </nav>

        <div className="hero-center">
          <h1>Добро пожаловать!</h1>
          <p></p>
          <button onClick={() => openAdd("todo")} className="hero-btn">
            Сделать задачу
          </button>
        </div>
      </header>

      <main className="board">
        <div className="controls">
          <div className="filters">
            <button onClick={() => setFilter("all")}>Все</button>
            <button onClick={() => setFilter("todo")}>Не выполнено</button>
            <button onClick={() => setFilter("inprogress")}>В процессе</button>
            <button onClick={() => setFilter("done")}>Выполнено</button>

            <button className="add-btn" onClick={() => openAdd()}>
              + Новая
            </button>
          </div>

          <div className="search">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Поиск..."
            />
            <span>Всего: {tasks.length}</span>
          </div>
        </div>

        <div className="columns">
          <StatusColumn status="todo" title="Не выполнено" />
          <StatusColumn status="inprogress" title="В процессе" />
          <StatusColumn status="done" title="Выполнено" />
        </div>
      </main>

      {showAdd && (
        <div className="modal-wrap" onClick={() => setShowAdd(false)}>
          <form
            className="modal"
            onSubmit={saveTask}
            onClick={(e) => e.stopPropagation()}
          >
            <h3>{form.id ? "Редактировать" : "Новая задача"}</h3>

            <label>Заголовок</label>
            <input
              value={form.title}
              onChange={(e) =>
                setForm((f) => ({ ...f, title: e.target.value }))
              }
            />

            <label>Описание</label>
            <textarea
              rows={4}
              value={form.desc}
              onChange={(e) => setForm((f) => ({ ...f, desc: e.target.value }))}
            />

            <label>Статус</label>
            <select
              value={form.status}
              onChange={(e) =>
                setForm((f) => ({ ...f, status: e.target.value }))
              }
            >
              <option value="todo">Не выполнено</option>
              <option value="inprogress">В процессе</option>
              <option value="done">Выполнено</option>
            </select>

            <div className="modal-actions">
              <button type="button" onClick={() => setShowAdd(false)}>
                Отмена
              </button>
              <button type="submit" className="primary">
                Сохранить
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
