// 句子對應的圖片資料，目前假設 6.jpg 到 14.jpg 依序對應，第10題暫定為 15.jpg
const sentencesData = [
    { id: "1", src: "6.jpg" },
    { id: "2", src: "7.jpg" },
    { id: "3", src: "8.jpg" },
    { id: "4", src: "9.jpg" },
    { id: "5", src: "10.jpg" },
    { id: "6", src: "11.jpg" },
    { id: "7", src: "12.jpg" },
    { id: "8", src: "13.jpg" },
    { id: "9", src: "14.jpg" },
    { id: "10", src: "15.jpg" } // 您說還少一個，我先預設為 15.jpg，等您加入後可以改檔名
];

document.addEventListener('DOMContentLoaded', () => {
    const sentencesContainer = document.getElementById('sentences-container');
    const dropZones = document.querySelectorAll('.drop-zone');
    const modal = document.getElementById('success-modal');
    const restartBtn = document.getElementById('restart-btn');
    const listenBtn = document.getElementById('listen-btn');
    
    let draggedItem = null;

    // 初始化遊戲
    function initGame() {
        sentencesContainer.innerHTML = '';
        dropZones.forEach(zone => {
            const cards = zone.querySelectorAll('.sentence-card');
            cards.forEach(card => card.remove());
            zone.classList.remove('filled');
        });
        
        // 隨機打亂句子順序
        const shuffled = [...sentencesData].sort(() => Math.random() - 0.5);
        
        shuffled.forEach(item => {
            const el = document.createElement('div');
            el.classList.add('sentence-card');
            el.setAttribute('draggable', 'true');
            el.dataset.id = item.id;
            
            const img = document.createElement('img');
            img.src = item.src;
            img.alt = `選項圖片 ${item.id}`;
            img.draggable = false; // 防止圖片原生拖曳干擾
            el.appendChild(img);
            
            // 綁定拖曳事件 (支援電腦版)
            el.addEventListener('dragstart', handleDragStart);
            el.addEventListener('dragend', handleDragEnd);

            // 支援手機版觸控拖曳 (可選增強)
            el.addEventListener('touchstart', handleTouchStart, {passive: false});
            el.addEventListener('touchmove', handleTouchMove, {passive: false});
            el.addEventListener('touchend', handleTouchEnd);
            
            sentencesContainer.appendChild(el);
        });
        
        modal.classList.add('hidden');
    }

    // --- HTML5 Drag and Drop API ---
    function handleDragStart(e) {
        draggedItem = this;
        setTimeout(() => this.classList.add('dragging'), 0);
        // 設定拖曳資料以確保 Firefox 支援
        if(e.dataTransfer) {
            e.dataTransfer.effectAllowed = 'move';
            e.dataTransfer.setData('text/plain', this.dataset.id);
        }
    }

    function handleDragEnd(e) {
        this.classList.remove('dragging');
        draggedItem = null;
        checkWinCondition();
    }

    // 設定 Drop Zone 事件
    dropZones.forEach(zone => {
        zone.addEventListener('dragover', e => {
            e.preventDefault(); // 允許放下
            if (!zone.classList.contains('filled')) {
                zone.classList.add('drag-over');
            }
        });
        
        zone.addEventListener('dragleave', () => {
            zone.classList.remove('drag-over');
        });
        
        zone.addEventListener('drop', function(e) {
            e.preventDefault();
            this.classList.remove('drag-over');
            
            if (draggedItem && !this.classList.contains('filled')) {
                const correctId = this.dataset.id;
                const itemId = draggedItem.dataset.id;
                
                // 檢查是否配對正確
                if (correctId === itemId) {
                    this.appendChild(draggedItem);
                    draggedItem.setAttribute('draggable', 'false'); // 鎖定
                    this.classList.add('filled');
                    
                    // 成功小動畫
                    this.style.transform = 'scale(1.1)';
                    setTimeout(() => this.style.transform = 'scale(1)', 200);
                } else {
                    // 錯誤提示：背景變紅並震動
                    const originalBg = draggedItem.style.background;
                    draggedItem.style.background = 'linear-gradient(135deg, #ff416c 0%, #ff4b2b 100%)';
                    draggedItem.style.transform = 'translateX(-10px)';
                    setTimeout(() => draggedItem.style.transform = 'translateX(10px)', 100);
                    setTimeout(() => draggedItem.style.transform = 'translateX(0)', 200);
                    setTimeout(() => {
                        draggedItem.style.background = originalBg;
                    }, 500);
                }
            }
        });
    });

    // --- 簡單的 Touch 事件支援 (供手機平板使用) ---
    let touchTarget = null;
    let offsetX = 0, offsetY = 0;

    function handleTouchStart(e) {
        if (this.getAttribute('draggable') === 'false') return;
        touchTarget = this;
        const touch = e.touches[0];
        const rect = touchTarget.getBoundingClientRect();
        offsetX = touch.clientX - rect.left;
        offsetY = touch.clientY - rect.top;
        
        touchTarget.style.position = 'fixed';
        touchTarget.style.zIndex = 1000;
        touchTarget.style.width = rect.width + 'px';
        touchTarget.style.left = touch.clientX - offsetX + 'px';
        touchTarget.style.top = touch.clientY - offsetY + 'px';
        touchTarget.classList.add('dragging');
    }

    function handleTouchMove(e) {
        if (!touchTarget) return;
        e.preventDefault(); // 防止滾動螢幕
        const touch = e.touches[0];
        touchTarget.style.left = touch.clientX - offsetX + 'px';
        touchTarget.style.top = touch.clientY - offsetY + 'px';
    }

    function handleTouchEnd(e) {
        if (!touchTarget) return;
        touchTarget.classList.remove('dragging');
        
        // 尋找下方是不是合法的 Drop Zone
        touchTarget.style.display = 'none'; // 暫時隱藏以取得下方元素
        const changedTouch = e.changedTouches[0];
        const elemBelow = document.elementFromPoint(changedTouch.clientX, changedTouch.clientY);
        touchTarget.style.display = 'block';
        
        const dropZone = elemBelow ? elemBelow.closest('.drop-zone') : null;
        
        if (dropZone && !dropZone.classList.contains('filled')) {
            const correctId = dropZone.dataset.id;
            const itemId = touchTarget.dataset.id;
            
            if (correctId === itemId) {
                // 放下
                dropZone.appendChild(touchTarget);
                touchTarget.style.position = 'static';
                touchTarget.style.width = '100%';
                touchTarget.setAttribute('draggable', 'false');
                dropZone.classList.add('filled');
                
                dropZone.style.transform = 'scale(1.1)';
                setTimeout(() => dropZone.style.transform = 'scale(1)', 200);
            } else {
                // 錯誤，彈回原處
                resetTouchTarget(touchTarget);
                touchTarget.style.background = 'linear-gradient(135deg, #ff416c 0%, #ff4b2b 100%)';
                setTimeout(() => touchTarget.style.background = '', 500);
            }
        } else {
            resetTouchTarget(touchTarget);
        }
        
        touchTarget = null;
        checkWinCondition();
    }

    function resetTouchTarget(el) {
        el.style.position = 'static';
        el.style.width = 'auto';
        el.style.left = 'auto';
        el.style.top = 'auto';
        el.style.zIndex = '';
    }

    // --- 檢查過關 ---
    function checkWinCondition() {
        const correctPlacements = document.querySelectorAll('.drop-zone .sentence-card').length;
        if (correctPlacements === sentencesData.length) {
            setTimeout(() => {
                modal.classList.remove('hidden');
                confettiEffect(); // 觸發紙片慶祝特效
            }, 500);
        }
    }

    restartBtn.addEventListener('click', initGame);
    listenBtn.addEventListener('click', () => {
        modal.classList.add('hidden');
    });

    // 慶祝紙片特效
    function confettiEffect() {
        for(let i=0; i<80; i++) {
            const confetti = document.createElement('div');
            confetti.style.position = 'fixed';
            confetti.style.left = Math.random() * 100 + 'vw';
            confetti.style.top = '-20px';
            confetti.style.width = Math.random() * 12 + 5 + 'px';
            confetti.style.height = Math.random() * 12 + 5 + 'px';
            confetti.style.backgroundColor = `hsl(${Math.random() * 360}, 100%, 60%)`;
            confetti.style.borderRadius = Math.random() > 0.5 ? '50%' : '0';
            confetti.style.zIndex = '2000';
            confetti.style.pointerEvents = 'none';
            document.body.appendChild(confetti);
            
            const animation = confetti.animate([
                { transform: 'translate3d(0,0,0) rotateX(0) rotateY(0)', opacity: 1 },
                { transform: `translate3d(${Math.random()*300 - 150}px, 100vh, 0) rotateX(${Math.random()*720}deg) rotateY(${Math.random()*720}deg)`, opacity: 0 }
            ], {
                duration: Math.random() * 2000 + 3000,
                easing: 'cubic-bezier(0.25, 0.46, 0.45, 0.94)'
            });
            
            animation.onfinish = () => confetti.remove();
        }
    }

    // --- 獨立對話框錄音功能實作 ---
    let activeMediaRecorder = null;
    let activeRecordBtn = null;

    dropZones.forEach(zone => {
        // 建立控制面板
        const controls = document.createElement('div');
        controls.className = 'dialog-audio-controls';
        
        const recordBtn = document.createElement('button');
        recordBtn.className = 'mini-btn mini-record-btn';
        recordBtn.innerHTML = '🎤';
        recordBtn.title = '開始錄音';
        
        const playBtn = document.createElement('button');
        playBtn.className = 'mini-btn mini-play-btn d-none';
        playBtn.innerHTML = '▶️';
        playBtn.title = '播放錄音';
        
        controls.appendChild(recordBtn);
        controls.appendChild(playBtn);
        zone.appendChild(controls);

        let audioBlobUrl = null;
        let isRecording = false;
        let currentAudio = null;

        if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
            recordBtn.addEventListener('click', async (e) => {
                e.stopPropagation(); // 避免觸發 drop zone 其他事件
                e.preventDefault();
                
                if (!isRecording) {
                    // 若有其他正在錄音的，先停止
                    if (activeMediaRecorder && activeMediaRecorder.state !== 'inactive') {
                        activeMediaRecorder.stop();
                        activeMediaRecorder.stream.getTracks().forEach(t => t.stop());
                        if (activeRecordBtn) {
                            activeRecordBtn.classList.remove('recording');
                            activeRecordBtn.innerHTML = '🎤';
                        }
                    }

                    try {
                        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
                        const mediaRecorder = new MediaRecorder(stream);
                        let audioChunks = [];
                        
                        mediaRecorder.ondataavailable = event => {
                            if (event.data.size > 0) audioChunks.push(event.data);
                        };
                        
                        mediaRecorder.onstop = () => {
                            const audioBlob = new Blob(audioChunks, { type: mediaRecorder.mimeType || 'audio/mp4' });
                            if (audioBlobUrl) URL.revokeObjectURL(audioBlobUrl);
                            audioBlobUrl = URL.createObjectURL(audioBlob);
                            playBtn.classList.remove('d-none');
                        };
                        
                        mediaRecorder.start();
                        isRecording = true;
                        activeMediaRecorder = mediaRecorder;
                        activeRecordBtn = recordBtn;
                        
                        recordBtn.innerHTML = '⏹️';
                        recordBtn.classList.add('recording');
                        playBtn.classList.add('d-none'); // 錄音時隱藏播放按鈕
                        
                    } catch (err) {
                        console.error('無法存取麥克風:', err);
                        alert('無法存取麥克風，請確認權限或是否在安全環境下執行。');
                    }
                } else {
                    if (activeMediaRecorder && activeMediaRecorder.state !== 'inactive') {
                        activeMediaRecorder.stop();
                        activeMediaRecorder.stream.getTracks().forEach(t => t.stop());
                    }
                    isRecording = false;
                    recordBtn.innerHTML = '🎤';
                    recordBtn.classList.remove('recording');
                    activeMediaRecorder = null;
                    activeRecordBtn = null;
                }
            });
            
            playBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                e.preventDefault();
                if (audioBlobUrl) {
                    if (currentAudio) {
                        currentAudio.pause();
                        currentAudio.currentTime = 0;
                    }
                    currentAudio = new Audio(audioBlobUrl);
                    playBtn.classList.add('playing');
                    currentAudio.play();
                    
                    currentAudio.onended = () => {
                        playBtn.classList.remove('playing');
                    };
                }
            });
            
        } else {
            recordBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                e.preventDefault();
                alert('您的瀏覽器不支援錄音功能。');
            });
        }
    });

    // 啟動遊戲
    initGame();
});
