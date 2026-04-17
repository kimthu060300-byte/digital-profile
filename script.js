// Thêm tính năng tương tác cho các nút
document.querySelectorAll('.btn').forEach(button => {
    button.addEventListener('click', function(e) {
        // Tạo hiệu ứng ripple khi nhấn nút
        const ripple = document.createElement('span');
        const rect = this.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height);
        const x = e.clientX - rect.left - size / 2;
        const y = e.clientY - rect.top - size / 2;

        ripple.style.width = ripple.style.height = size + 'px';
        ripple.style.left = x + 'px';
        ripple.style.top = y + 'px';
        ripple.classList.add('ripple');

        this.appendChild(ripple);

        // Xóa ripple sau khi animation kết thúc
        setTimeout(() => ripple.remove(), 600);
    });
});

// Hiệu ứng scroll cho card
const profileCard = document.querySelector('.profile-card');
window.addEventListener('scroll', () => {
    const scrollY = window.scrollY;
    const cardRect = profileCard.getBoundingClientRect();
    
    if (cardRect.top < window.innerHeight) {
        profileCard.style.opacity = Math.min(1, 1 - (scrollY * 0.001));
    }
});

// Gửi tin nhắn tới Telegram qua Python Server
function sendToTelegram(name, message) {
    fetch('/send-message', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            name: name,
            message: message
        })
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            console.log('✅ Tin nhắn đã gửi tới Telegram thành công!');
        } else {
            console.log('❌ Lỗi gửi tin nhắn:', data.error);
        }
    })
    .catch(error => console.error('Lỗi kết nối:', error));
}

// Xử lý form lời nhắn
const messageForm = document.getElementById('messageForm');
const senderNameInput = document.getElementById('senderName');
const messageContentInput = document.getElementById('messageContent');
const messagesList = document.getElementById('messagesList');

// Lấy dữ liệu lời nhắn từ localStorage
function getMessages() {
    const messages = localStorage.getItem('messages');
    return messages ? JSON.parse(messages) : [];
}

// Lưu dữ liệu lời nhắn vào localStorage
function saveMessages(messages) {
    localStorage.setItem('messages', JSON.stringify(messages));
}

// Hiển thị các lời nhắn
function displayMessages() {
    const messages = getMessages();
    messagesList.innerHTML = '';
    
    messages.forEach(msg => {
        const messageEl = document.createElement('div');
        messageEl.className = 'message-item';
        messageEl.innerHTML = `
            <div class="message-sender">👤 ${msg.name}</div>
            <div class="message-text">${msg.content}</div>
        `;
        messagesList.appendChild(messageEl);
    });
}

// Xử lý gửi lời nhắn
messageForm.addEventListener('submit', function(e) {
    e.preventDefault();
    
    const name = senderNameInput.value.trim();
    const content = messageContentInput.value.trim();
    
    if (name && content) {
        // Lưu vào localStorage
        const messages = getMessages();
        messages.unshift({ name, content, timestamp: new Date().toLocaleString('vi-VN') });
        
        // Giới hạn lưu tối đa 50 lời nhắn
        if (messages.length > 50) {
            messages.pop();
        }
        
        saveMessages(messages);
        displayMessages();
        
        // Gửi tới Telegram
        sendToTelegram(name, content);
        
        // Xóa form
        senderNameInput.value = '';
        messageContentInput.value = '';
        
        // Hiệu ứng thông báo
        alert('✅ Cảm ơn bạn! Lời nhắn đã được gửi thành công!');
    }
});

// Hiển thị các lời nhắn khi trang load
displayMessages();

// Hiệu ứng pháo hoa cho nút Tặng Quà
const giftButton = document.querySelector('.btn-secondary');
giftButton.addEventListener('click', function(e) {
    e.preventDefault();
    
    // Tạo pháo hoa
    confetti({
        particleCount: 100,
        spread: 70,
        origin: { x: e.clientX / window.innerWidth, y: e.clientY / window.innerHeight }
    });
    
    // Tạo nhiều lần pháo hoa cho hiệu ứng mạnh hơn
    setTimeout(() => {
        confetti({
            particleCount: 50,
            spread: 100,
            origin: { x: 0.5, y: 0.5 }
        });
    }, 100);
    
    setTimeout(() => {
        confetti({
            particleCount: 50,
            spread: 100,
            origin: { x: 0.5, y: 0.5 }
        });
    }, 200);
});

// Thêm console message
console.log('Chào mừng bạn đến với Digital Profile của Nguyễn Thị Kim Thư!');
