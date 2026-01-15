// 1. إعدادات Firebase الخاصة بك (تأكد من الـ API Key)
const firebaseConfig = {
  apiKey: "AIzaSyBIXN4uOwNRlOGZXM-yQsqwN5crPVoEZJs", 
  authDomain: "friends-a5a73.firebaseapp.com",
  projectId: "friends-a5a73",
  storageBucket: "friends-a5a73.appspot.com",
  messagingSenderId: "461195242344",
  appId: "1:461195242344:web:6961f4624cc8e692cd04dd"
};

// تشغيل Firebase
firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const db = firebase.database();

// إعداد أداة التحقق
window.recaptchaVerifier = new firebase.auth.RecaptchaVerifier('recaptcha-container', {
    'size': 'invisible'
});

let confirmationResult;

// وظيفة إرسال الكود
function sendOTP() {
    const phoneNumber = document.getElementById('phone-number').value;
    const appVerifier = window.recaptchaVerifier;

    auth.signInWithPhoneNumber(phoneNumber, appVerifier)
        .then((result) => {
            confirmationResult = result;
            document.getElementById('otp-section').classList.remove('hidden');
            alert("تم إرسال الكود بنجاح!");
        }).catch((error) => {
            alert("خطأ: " + error.message);
        });
}

// وظيفة التأكد من الكود
function verifyOTP() {
    const code = document.getElementById('verification-code').value;
    confirmationResult.confirm(code).then((result) => {
        document.getElementById('login-screen').classList.add('hidden');
        document.getElementById('main-chat').classList.remove('hidden');
        loadMessages();
    }).catch((error) => {
        alert("الكود خطأ!");
    });
}

// وظيفة إرسال الرسالة للدردشة
function sendMessage() {
    const msgInput = document.getElementById('msg-input');
    const text = msgInput.value;
    if (text !== "") {
        db.ref('messages').push({
            message: text,
            timestamp: Date.now()
        });
        msgInput.value = "";
    }
}

// وظيفة تحميل الرسائل
function loadMessages() {
    const chatWindow = document.getElementById('chat-window');
    db.ref('messages').on('child_added', (snapshot) => {
        const data = snapshot.val();
        chatWindow.innerHTML += `<div class="p-2 bg-white m-2 rounded shadow-sm">${data.message}</div>`;
        chatWindow.scrollTop = chatWindow.scrollHeight;
    });
}

// تفعيل زر الـ Enter بالكيبورد للإرسال السريع
document.addEventListener("keypress", (e) => {
    if (e.key === "Enter") sendMessage();
});
