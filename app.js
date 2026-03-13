/**
 * Ứng dụng Nhắn tin Trực tuyến - Hỗ trợ SQL Server & LocalStorage
 * Tác giả: Văn Hải Đăng
 * Chức năng: Gửi, Chỉnh sửa, Xóa, Tìm kiếm tin nhắn  
 */

// Xác định vai trò người dùng từ thuộc tính body
const userRole = document.body.getAttribute('data-user-type');

// Tham chiếu các phần tử DOM
const msgContainer = document.getElementById('chatBox');
const txtInput = document.getElementById('messageInput');
const btnSend = document.getElementById('sendBtn');
const txtSearch = document.getElementById('searchInput');

const modalEdit = document.getElementById('editModal');
const txtEditContent = document.getElementById('editInput');

let currentEditId = null;

// Đường dẫn API Backend
const SERVER_ENDPOINT = 'http://localhost:3000/api/messages';

// Cờ trạng thái kết nối Server
let isServerOnline = true;

// Khởi chạy ứng dụng
function bootstrap() {
  loadChatHistory();

  // Đồng bộ giữa các tab trình duyệt (khi dùng LocalStorage)
  window.addEventListener('storage', () => {
    if (!isServerOnline) loadChatHistory(txtSearch.value.trim(), false);
  });

  // Tự động cập nhật tin nhắn mỗi 2 giây (Polling khi có Server)
  setInterval(() => {
    if (isServerOnline && !currentEditId) {
      loadChatHistory(txtSearch.value.trim(), false);
    }
  }, 2000);

  // Gửi tin nhắn: Enter = gửi, Shift+Enter = xuống dòng
  btnSend.addEventListener('click', handleSend);
  txtInput.addEventListener('keydown', (evt) => {
    if (evt.key === 'Enter' && !evt.shiftKey) {
      evt.preventDefault();
      handleSend();
    }
  });

  // Lưu chỉnh sửa: Enter = lưu, Shift+Enter = xuống dòng
  txtEditContent.addEventListener('keydown', (evt) => {
    if (evt.key === 'Enter' && !evt.shiftKey) {
      evt.preventDefault();
      confirmEdit();
    }
  });

  // Bộ lọc tìm kiếm theo nội dung
  txtSearch.addEventListener('input', () => {
    loadChatHistory(txtSearch.value.trim(), false);
  });
}

// === BỘ NHỚ CỤC BỘ (FALLBACK) ===
function readLocalData() {
  const raw = localStorage.getItem('vhd_messages');
  return raw ? JSON.parse(raw) : [];
}

function writeLocalData(data) {
  localStorage.setItem('vhd_messages', JSON.stringify(data));
}

// === TRUY VẤN DỮ LIỆU (API hoặc LocalStorage) ===
async function fetchAllMessages() {
  if (isServerOnline) {
    try {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 1500);
      const res = await fetch(SERVER_ENDPOINT, { signal: ctrl.signal });
      clearTimeout(timer);
      if (!res.ok) throw new Error("Máy chủ phản hồi lỗi");
      return await res.json();
    } catch (err) {
      console.warn("⚠️ Server SQL không phản hồi. Chuyển sang bộ nhớ cục bộ...");
      isServerOnline = false;
      return readLocalData();
    }
  } else {
    return readLocalData();
  }
}

// Dựng giao diện cho từng tin nhắn
function buildMessageCard(item) {
  const isOwner = item.sender === userRole;
  const card = document.createElement('div');
  card.className = `message-wrapper ${isOwner ? 'sent' : 'received'}`;

  const displayName = item.sender === 'host' ? 'Admin' : 'Người dùng';
  const clock = new Date(item.timestamp).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });

  let toolbar = '';
  if (isOwner) {
    toolbar = `
      <div class="message-actions">
        <button class="btn-edit" onclick="beginEdit(${item.id}, '${item.content.replace(/'/g, "\\'")}')" title="Sửa"><i class="fas fa-pen"></i></button>
        <button class="btn-delete" onclick="removeMessage(${item.id})" title="Xóa"><i class="fas fa-trash"></i></button>
      </div>
    `;
  }

  // Xử lý ký tự đặc biệt và xuống dòng
  const sanitized = item.content
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;")
    .replace(/\n/g, '<br>');

  card.innerHTML = `
    <div class="message" id="msg-${item.id}">
      ${sanitized}
    </div>
    <div class="message-info">
      <span>${displayName} ${item.edited ? '<span style="opacity: 0.7; font-size: 0.85em; font-style: italic;">(đã sửa)</span>' : ''}</span>
      <div style="display: flex; align-items: center; gap: 10px;">
        ${toolbar}
        <span>${clock}</span>
      </div>
    </div>
  `;

  return card;
}

// Hiển thị danh sách tin nhắn
async function loadChatHistory(keyword = '', autoScroll = true) {
  const allMessages = await fetchAllMessages();

  const nearBottom = msgContainer.scrollHeight - msgContainer.clientHeight <= msgContainer.scrollTop + 50;

  msgContainer.innerHTML = '';

  const results = allMessages.filter(m => {
    if (!keyword) return true;
    return m.content.toLowerCase().includes(keyword.toLowerCase());
  });

  if (results.length === 0 && keyword) {
    msgContainer.innerHTML = '<div style="text-align:center; color:#ccc;">Không tìm thấy kết quả.</div>';
    return;
  }

  results.forEach(m => {
    msgContainer.appendChild(buildMessageCard(m));
  });

  if (!keyword && (autoScroll || nearBottom)) {
    msgContainer.scrollTop = msgContainer.scrollHeight;
  }
}

// === GỬI TIN NHẮN MỚI ===
async function handleSend() {
  const text = txtInput.value.trim();
  if (!text) return;

  const history = await fetchAllMessages();
  const isFirstMsg = history.length === 0;

  if (isServerOnline) {
    try {
      await fetch(SERVER_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sender: userRole, content: text })
      });
    } catch (e) {
      isServerOnline = false;
      storeLocally(text);
    }
  } else {
    storeLocally(text);
  }

  txtInput.value = '';
  await loadChatHistory('', true);

  // Tin nhắn chào mừng tự động khi khách gửi lần đầu
  if (isFirstMsg && userRole === 'client') {
    setTimeout(async () => {
      const greeting = '👋 Admin sẽ phản hồi với bạn trong thời gian sớm nhất có thể';

      if (isServerOnline) {
        try {
          await fetch(SERVER_ENDPOINT, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ sender: 'host', content: greeting })
          });
        } catch (e) {
          isServerOnline = false;
          storeLocally(greeting, 'host');
        }
      } else {
        storeLocally(greeting, 'host');
      }
      await loadChatHistory('', true);
    }, 1000);
  }
}

// Lưu tin nhắn vào bộ nhớ cục bộ
function storeLocally(text, overrideSender = null) {
  const arr = readLocalData();
  arr.push({
    id: Date.now(),
    sender: overrideSender || userRole,
    content: text,
    timestamp: new Date().toISOString(),
    edited: false
  });
  writeLocalData(arr);
}

// === XÓA TIN NHẮN ===
window.removeMessage = async function (id) {
  if (confirm("Bạn muốn xóa tin nhắn này?")) {
    if (isServerOnline) {
      alert("Chức năng xóa lẻ yêu cầu API bổ sung trên Server!");
    } else {
      let arr = readLocalData();
      arr = arr.filter(m => m.id !== id);
      writeLocalData(arr);
      await loadChatHistory('', false);
    }
  }
}

// === CHỈNH SỬA TIN NHẮN ===
window.beginEdit = function (id, text) {
  currentEditId = id;
  txtEditContent.value = text.replace(/<br>/g, '\n');
  modalEdit.classList.add('active');
  txtEditContent.focus();
}

window.closeEditModal = function () {
  modalEdit.classList.remove('active');
  currentEditId = null;
}

window.confirmEdit = async function () {
  const updatedText = txtEditContent.value.trim();
  if (!updatedText || !currentEditId) return;

  if (isServerOnline) {
    try {
      await fetch(`${SERVER_ENDPOINT}/${currentEditId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: updatedText })
      });
    } catch (e) {
      isServerOnline = false;
      updateLocalMessage(currentEditId, updatedText);
    }
  } else {
    updateLocalMessage(currentEditId, updatedText);
  }

  closeEditModal();
  await loadChatHistory('', false);
}

function updateLocalMessage(id, newText) {
  const arr = readLocalData();
  const idx = arr.findIndex(m => m.id === id);
  if (idx > -1) {
    arr[idx].content = newText;
    arr[idx].edited = true;
    writeLocalData(arr);
  }
}

// === XÓA TOÀN BỘ HỘI THOẠI ===
window.clearConversation = async function () {
  if (confirm("Xóa toàn bộ lịch sử trò chuyện?\n(Hành động này không thể hoàn tác)")) {
    if (isServerOnline) {
      try {
        await fetch(SERVER_ENDPOINT, { method: 'DELETE' });
      } catch (e) {
        isServerOnline = false;
        localStorage.removeItem('vhd_messages');
      }
    } else {
      localStorage.removeItem('vhd_messages');
    }

    msgContainer.innerHTML = '<div style="text-align:center; color:#00e676; margin-top: 20px; animation: slideInMsg 0.5s ease;">Đã xóa toàn bộ. Bắt đầu cuộc trò chuyện mới!</div>';
    setTimeout(() => {
      loadChatHistory('', true);
    }, 3000);
  }
}

// Khởi động
bootstrap();
