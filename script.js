
// =========================
// ToDoアプリ
// 追加・完了・削除・保存・期限管理
// =========================

const STORAGE_KEY = 'class-todo-items-v1';

const form = document.getElementById('todo-form');
const input = document.getElementById('todo-input');
const dateInput = document.getElementById('todo-date');

const list = document.getElementById('todo-list');
const emptyMessage = document.getElementById('empty-message');

const cheerSection = document.getElementById('cheer-section');
const cheerText = document.getElementById('cheer-text');

// ToDoを読み込む
let todos = loadTodos();

render();

// =========================
// ToDoの追加
// =========================

form.addEventListener('submit', (event) => {
  event.preventDefault();

  const text = input.value.trim();
  const deadline = dateInput.value;

  if (!text) return;

  // 新しいToDoを登録
  todos.push({
    id: crypto.randomUUID(),
    text: text,
    deadline: deadline,
    completed: false
  });

  // 入力欄を空にする
  input.value = '';
  dateInput.value = '';

  saveAndRender();

  input.focus();
});

// =========================
// 保存データの読み込み
// =========================

function loadTodos() {
  try {
    const stored = JSON.parse(
      localStorage.getItem(STORAGE_KEY) || '[]'
    );

    if (!Array.isArray(stored)) {
      return [];
    }

    // 以前のToDoデータもそのまま利用できるようにする
    return stored.map(todo => ({
      ...todo,
      deadline: todo.deadline || ''
    }));

  } catch {
    return [];
  }
}

// =========================
// 保存と再描画
// =========================

function saveAndRender() {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(todos)
  );

  render();
}

// =========================
// 日付の計算
// =========================

function getDaysUntilDeadline(deadline) {
  if (!deadline) return null;

  const parts = deadline.split('-').map(Number);

  if (parts.length !== 3 || parts.some(Number.isNaN)) {
    return null;
  }

  const [year, month, day] = parts;

  const deadlineTime = Date.UTC(
    year,
    month - 1,
    day
  );

  const targetDate = new Date(year, month - 1, day);

  // 存在しない日付を除外する
  if (
    targetDate.getFullYear() !== year ||
    targetDate.getMonth() !== month - 1 ||
    targetDate.getDate() !== day
  ) {
    return null;
  }

  const now = new Date();

  // 時刻を除き、今日の日付を取得する
  const todayTime = Date.UTC(
    now.getFullYear(),
    now.getMonth(),
    now.getDate()
  );

  return Math.round(
    (deadlineTime - todayTime) / 86400000
  );
}

// =========================
// 日付の表示
// =========================

function formatDate(deadline) {
  if (!deadline) {
    return '';
  }

  const [year, month, day] = deadline.split('-');

  return `${year}年${Number(month)}月${Number(day)}日`;
}

// =========================
// 応援キャラクターの表示
// =========================

function updateCheer() {

  // 未完了かつ期限まで5日以内のToDoを探す
  const upcomingTodos = todos.filter(todo => {

    if (todo.completed || !todo.deadline) {
      return false;
    }

    const days = getDaysUntilDeadline(todo.deadline);

    return days !== null && days >= 0 && days <= 5;
  });

  // 対象がなければ非表示
  if (upcomingTodos.length === 0) {
    cheerSection.hidden = true;
    return;
  }

  cheerSection.hidden = false;

  // 最も期限が近いToDoを取得
  upcomingTodos.sort((a, b) => {
    return getDaysUntilDeadline(a.deadline) -
           getDaysUntilDeadline(b.deadline);
  });

  const target = upcomingTodos[0];
  const days = getDaysUntilDeadline(target.deadline);

  let message = '';

  if (days === 0) {

    message =
      `ちょっと！今日は「${target.text}」の期限でしょ！\n` +
      'ちゃんと今日中に終わらせなさいよね！\n' +
      'べ、別に心配してるわけじゃないんだから！♡';

  } else if (days === 1) {

    message =
      `「${target.text}」の期限、明日よ！\n` +
      'まだ終わってないなら急ぎなさい！\n' +
      '最後まで頑張りなさいよねっ！♡';

  } else {

    message =
      `「${target.text}」の期限まであと${days}日よ！\n` +
      'まだ時間はあるんだから、計画的に進めなさい！\n' +
      'あんたならできるんだから！べ、別に応援してないわけじゃないけど！♡';
  }

  cheerText.textContent = message;
}

// =========================
// ToDo一覧の描画
// =========================

function render() {

  list.replaceChildren();

  for (const todo of todos) {

    const item = document.createElement('li');

    item.className =
      'todo-item' + (todo.completed ? ' completed' : '');

    // 完了チェックボックス
    const check = document.createElement('input');

    check.type = 'checkbox';
    check.checked = Boolean(todo.completed);

    check.setAttribute(
      'aria-label',
      todo.text + 'を完了にする'
    );

    check.addEventListener('change', () => {

      todo.completed = check.checked;

      saveAndRender();
    });

    // ToDoの内容と期限をまとめる
    const content = document.createElement('div');

    content.className = 'todo-content';

    const text = document.createElement('span');

    text.className = 'todo-text';
    text.textContent = todo.text;

    content.append(text);

    // 期限の表示
    const date = document.createElement('span');

    date.className = 'todo-date';

    if (todo.deadline) {

      const days = getDaysUntilDeadline(todo.deadline);

      date.textContent = '♡ 期限：' + formatDate(todo.deadline);

      if (!todo.completed && days !== null) {

        if (days >= 0 && days <= 5) {
          date.textContent += ` （あと${days}日）`;
          date.classList.add('urgent');

        } else if (days < 0) {
          date.textContent += ' （期限超過）';
          date.classList.add('urgent');
        }
      }

    } else {

      date.textContent = '♡ 期限なし';
      date.classList.add('no-date');
    }

    content.append(date);

    // 削除ボタン
    const deleteButton = document.createElement('button');

    deleteButton.type = 'button';
    deleteButton.className = 'delete-button';
    deleteButton.textContent = '削除';

    deleteButton.setAttribute(
      'aria-label',
      todo.text + 'を削除'
    );

    deleteButton.addEventListener('click', () => {

      todos = todos.filter(
        item => item.id !== todo.id
      );

      saveAndRender();
    });

    // 項目を追加
    item.append(check, content, deleteButton);

    list.append(item);
  }

  // ToDoがない場合の表示
  emptyMessage.hidden = todos.length > 0;

  // 応援キャラクターの更新
  updateCheer();
}
