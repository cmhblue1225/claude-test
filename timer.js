// 타이머 변수
let countdown;
let totalSeconds = 0;
let remainingSeconds = 0;
let isPaused = false;

// DOM 요소
const display = document.getElementById('display');
const hoursInput = document.getElementById('hours');
const minutesInput = document.getElementById('minutes');
const secondsInput = document.getElementById('seconds');
const startBtn = document.getElementById('startBtn');
const pauseBtn = document.getElementById('pauseBtn');
const resetBtn = document.getElementById('resetBtn');
const progressBar = document.getElementById('progress');
const timerDisplayElement = document.querySelector('.timer-display');

// 시간을 00:00:00 형식으로 포맷
function formatTime(seconds) {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

// 진행률 업데이트
function updateProgress() {
    if (totalSeconds === 0) {
        progressBar.style.width = '0%';
        return;
    }

    const progress = ((totalSeconds - remainingSeconds) / totalSeconds) * 100;
    progressBar.style.width = `${progress}%`;
}

// 디스플레이 업데이트
function updateDisplay() {
    display.textContent = formatTime(remainingSeconds);
    updateProgress();
}

// 타이머 시작
function startTimer() {
    if (!isPaused) {
        // 새로운 타이머 시작
        const hours = parseInt(hoursInput.value) || 0;
        const minutes = parseInt(minutesInput.value) || 0;
        const seconds = parseInt(secondsInput.value) || 0;

        totalSeconds = hours * 3600 + minutes * 60 + seconds;
        remainingSeconds = totalSeconds;

        if (totalSeconds === 0) {
            alert('시간을 설정해주세요!');
            return;
        }
    }

    isPaused = false;
    startBtn.disabled = true;
    pauseBtn.disabled = false;
    hoursInput.disabled = true;
    minutesInput.disabled = true;
    secondsInput.disabled = true;

    timerDisplayElement.classList.add('running');
    timerDisplayElement.classList.remove('finished');

    countdown = setInterval(() => {
        remainingSeconds--;
        updateDisplay();

        if (remainingSeconds <= 0) {
            timerComplete();
        }
    }, 1000);
}

// 타이머 완료
function timerComplete() {
    clearInterval(countdown);
    timerDisplayElement.classList.remove('running');
    timerDisplayElement.classList.add('finished');

    // 알림음 재생 (브라우저 지원시)
    playNotificationSound();

    // 알림
    if (Notification.permission === 'granted') {
        new Notification('타이머 완료!', {
            body: '설정한 시간이 완료되었습니다.',
            icon: '⏰'
        });
    } else {
        alert('타이머가 완료되었습니다!');
    }

    startBtn.disabled = false;
    pauseBtn.disabled = true;
    hoursInput.disabled = false;
    minutesInput.disabled = false;
    secondsInput.disabled = false;
}

// 알림음 재생
function playNotificationSound() {
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    oscillator.frequency.value = 800;
    oscillator.type = 'sine';

    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);

    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.5);
}

// 일시정지
function pauseTimer() {
    clearInterval(countdown);
    isPaused = true;
    startBtn.disabled = false;
    pauseBtn.disabled = true;
    timerDisplayElement.classList.remove('running');
}

// 초기화
function resetTimer() {
    clearInterval(countdown);
    isPaused = false;
    remainingSeconds = 0;
    totalSeconds = 0;

    display.textContent = '00:00:00';
    progressBar.style.width = '0%';

    startBtn.disabled = false;
    pauseBtn.disabled = true;
    hoursInput.disabled = false;
    minutesInput.disabled = false;
    secondsInput.disabled = false;

    hoursInput.value = 0;
    minutesInput.value = 0;
    secondsInput.value = 0;

    timerDisplayElement.classList.remove('running', 'finished');
}

// 이벤트 리스너
startBtn.addEventListener('click', startTimer);
pauseBtn.addEventListener('click', pauseTimer);
resetBtn.addEventListener('click', resetTimer);

// 입력 필드 검증
[hoursInput, minutesInput, secondsInput].forEach(input => {
    input.addEventListener('input', function() {
        const max = parseInt(this.max);
        const min = parseInt(this.min);
        let value = parseInt(this.value);

        if (value > max) this.value = max;
        if (value < min) this.value = min;
    });
});

// 알림 권한 요청
if ('Notification' in window && Notification.permission === 'default') {
    Notification.requestPermission();
}

// 초기 디스플레이 설정
updateDisplay();
