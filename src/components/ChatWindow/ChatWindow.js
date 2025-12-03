
'use client';

import { useState, useEffect, useRef } from 'react';
import { Send, BarChart2, User, List, MousePointer2, CheckCircle2, Radio } from 'lucide-react';
import styles from './ChatWindow.module.css';
import ContactDetailsModal from '../ContactDetailsModal/ContactDetailsModal';

// --- 1. CONFIGURAÇÃO DO ROTEIRO DO BOT (MATCHING FLEXÍVEL) ---
const BOT_SCRIPT_MAPPING = [
    {
        keywords: ["Selecione abaixo", "empresa mais precisa"],
        buttons: [
            { id: '1', label: 'Site Profissional' },
            { id: '2', label: 'E-commerce' },
            { id: '3', label: 'Sistemas' }
        ]
    },
    {
        keywords: ["já possui um site", "no ar hoje"],
        buttons: [
            { id: 'Sim', label: 'Sim' },
            { id: 'Não', label: 'Não' }
        ]
    },
    {
        keywords: ["vendas online", "atualmente"],
        buttons: [
            { id: 'Sim', label: 'Sim' },
            { id: 'Não', label: 'Não' }
        ]
    },
    {
        keywords: ["quantidade", "produtos", "serviços"],
        // Nota: Se for input de texto (número), não exibimos botões, 
        // mas se quiser forçar botões em algum caso, adicione aqui.
        buttons: []
    },
    {
        keywords: ["importante para você", "agora"],
        buttons: [
            { id: '1', label: 'Agendamentos' },
            { id: '2', label: 'Vendas Diretas' }
        ]
    },
    {
        keywords: ["proposta ideal", "como prefere seguir"],
        buttons: [
            { id: '1', label: 'Receber PDF' },
            { id: '2', label: 'Agendar Reunião' }
        ]
    }
];

const getButtonsForMessage = (text) => {
    if (!text) return null;
    const cleanText = text.toLowerCase();

    // Procura o bloco de botões cujas palavras-chave estão TODAS presentes na mensagem
    const match = BOT_SCRIPT_MAPPING.find(item => {
        return item.keywords.every(keyword => cleanText.includes(keyword.toLowerCase()));
    });

    return match && match.buttons.length > 0 ? match.buttons : null;
};

// --- 2. COMPONENTE AVATAR HEADER (Tratamento de Erro) ---
const HeaderAvatar = ({ url, name }) => {
    const [imgError, setImgError] = useState(false);
    if (url && url !== '' && !imgError) {
        return <img src={url} alt={name} className={styles.avatarImg} onError={() => setImgError(true)} />;
    }
    return (
        <div className={styles.placeholderAvatar}>
            <User size={20} color="#fff" />
        </div>
    );
};

// --- 3. ANIMAÇÃO DE FUNDO (RADAR CANVAS) ---
const RadarCanvas = () => {
    const canvasRef = useRef(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        let animationFrameId;
        let rotation = 0;

        const resize = () => {
            const parent = canvas.parentElement;
            if (parent) {
                canvas.width = parent.clientWidth;
                canvas.height = parent.clientHeight;
            }
        };

        resize();
        window.addEventListener('resize', resize);

        const draw = () => {
            const w = canvas.width;
            const h = canvas.height;
            const cx = w / 2;
            const cy = h / 2;

            ctx.clearRect(0, 0, w, h);

            // Círculo Pulsante Central
            const time = Date.now() / 1000;
            const pulse = Math.sin(time * 2) * 10 + 30;

            ctx.beginPath();
            ctx.arc(cx, cy, pulse, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(56, 189, 248, 0.1)';
            ctx.fill();

            ctx.beginPath();
            ctx.arc(cx, cy, 6, 0, Math.PI * 2);
            ctx.fillStyle = '#38bdf8';
            ctx.fill();

            // Anéis Giratórios
            ctx.save();
            ctx.translate(cx, cy);

            ctx.rotate(rotation);
            ctx.beginPath();
            ctx.arc(0, 0, 140, 0, Math.PI * 1.5);
            ctx.strokeStyle = 'rgba(56, 189, 248, 0.15)';
            ctx.lineWidth = 2;
            ctx.stroke();

            ctx.rotate(-rotation * 1.8);
            ctx.beginPath();
            ctx.arc(0, 0, 100, 0, Math.PI);
            ctx.strokeStyle = 'rgba(56, 189, 248, 0.1)';
            ctx.lineWidth = 1;
            ctx.stroke();

            ctx.restore();

            rotation += 0.005;
            animationFrameId = requestAnimationFrame(draw);
        };

        draw();
        return () => {
            window.removeEventListener('resize', resize);
            cancelAnimationFrame(animationFrameId);
        };
    }, []);

    return <canvas ref={canvasRef} className={styles.radarCanvas} />;
};

// --- 4. COMPONENTE PRINCIPAL ---
const ChatWindow = ({ contact, messages, onSendMessage, onTogglePause }) => {
    const [inputText, setInputText] = useState('');
    const [showDetails, setShowDetails] = useState(false);
    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const handleSend = (e) => {
        e.preventDefault();
        if (inputText.trim()) {
            onSendMessage(inputText);
            setInputText('');
        }
    };

    // --- RENDERIZAÇÃO: ESTADO VAZIO (IDLE) ---
    if (!contact) {
        return (
            <div className={styles.emptyStateContainer}>
                <RadarCanvas />
                <div className={styles.emptyContent}>
                    <div className={styles.scannerIcon}>
                        <Radio size={56} className={styles.pulseIcon} />
                    </div>
                    <h2 className={styles.emptyTitle}>AGILE<span className={styles.highlight}>BOT</span></h2>
                    <div className={styles.statusBox}>
                        <span className={styles.statusDot}></span>
                        <span className={styles.statusText}>MONITORAMENTO ATIVO</span>
                    </div>
                    <p className={styles.emptyDesc}>
                        Selecione um contato na lista lateral para visualizar a telemetria em tempo real.
                    </p>
                </div>
            </div>
        );
    }

    const isBotActive = !contact.is_bot_paused;

    return (
        <div className={styles.chatWindow}>
            {showDetails && (
                <ContactDetailsModal
                    contact={contact}
                    onClose={() => setShowDetails(false)}
                />
            )}

            <header className={styles.header}>
                <div className={styles.headerLeft}>
                    <div className={styles.headerAvatar}>
                        <HeaderAvatar url={contact.pic_url} name={contact.name} />
                    </div>

                    <div className={styles.headerInfo}>
                        <h2 className={styles.contactName}>{contact.name || 'Desconhecido'}</h2>
                        <span className={styles.contactPhone}>{contact.phone}</span>
                    </div>
                </div>

                <div className={styles.controls}>
                    <button
                        className={styles.analyticsBtn}
                        onClick={() => setShowDetails(true)}
                        title="Ver Perfil do Lead"
                    >
                        <BarChart2 size={18} />
                        <span className={styles.btnText}>Ver Perfil</span>
                    </button>

                    <div className={styles.toggleWrapper} onClick={() => onTogglePause(contact.id)}>
                        <div className={`${styles.toggleIndicator} ${isBotActive ? styles.indicatorOn : styles.indicatorOff}`}>
                            <div className={styles.toggleKnob}></div>
                        </div>
                        <span className={`${styles.statusLabel} ${isBotActive ? styles.activeText : styles.pausedText}`}>
                            {isBotActive ? 'BOT ON' : 'PAUSADO'}
                        </span>
                    </div>
                </div>
            </header>

            <div className={styles.messageArea}>
                {messages.map((msg, index) => {
                    // Detecta se a mensagem atual tem botões configurados
                    const buttons = msg.sender === 'me' ? getButtonsForMessage(msg.text) : null;

                    // --- LÓGICA DE SELEÇÃO ---
                    // Verifica a mensagem IMEDIATAMENTE POSTERIOR (index + 1)
                    // Se for do cliente ('them') e o texto bater com um botão, marca aquele botão.
                    let selectedButtonId = null;
                    const nextMsg = messages[index + 1];

                    if (buttons && nextMsg && nextMsg.sender === 'them') {
                        const replyText = nextMsg.text.toLowerCase().trim();
                        // Tenta casar pelo ID ou pelo Label
                        const foundBtn = buttons.find(b =>
                            b.label.toLowerCase() === replyText ||
                            b.id.toLowerCase() === replyText
                        );
                        if (foundBtn) selectedButtonId = foundBtn.id;
                    }

                    return (
                        <div
                            key={msg.id}
                            className={`${styles.messageBubble} ${msg.sender === 'me' ? styles.sent : styles.received}`}
                        >
                            <div className={styles.bubbleContent}>
                                <p className={styles.messageText}>{msg.text}</p>

                                {/* RENDERIZAÇÃO DOS BOTÕES */}
                                {buttons && (
                                    <div className={styles.buttonGrid}>
                                        <div className={styles.buttonLabel}>
                                            <List size={12} /> OPÇÕES DISPONÍVEIS:
                                        </div>
                                        {buttons.map((btn) => {
                                            const isSelected = btn.id === selectedButtonId;
                                            // Se algo foi selecionado, apaga os outros. Se nada selecionado, todos normais.
                                            const isDimmed = selectedButtonId && !isSelected;

                                            return (
                                                <div
                                                    key={btn.id}
                                                    className={`
                                                        ${styles.fakeButton} 
                                                        ${isSelected ? styles.btnSelected : ''}
                                                        ${isDimmed ? styles.btnDimmed : ''}
                                                    `}
                                                >
                                                    {isSelected ? (
                                                        <CheckCircle2 size={16} />
                                                    ) : (
                                                        <MousePointer2 size={14} className={styles.pointerIcon} />
                                                    )}
                                                    {btn.label}
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}
                            </div>
                            <span className={styles.timestamp}>{msg.timestamp}</span>
                        </div>
                    );
                })}
                <div ref={messagesEndRef} />
            </div>

            <form onSubmit={handleSend} className={styles.inputArea}>
                <input
                    type="text"
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    placeholder="Enviar comando manual..."
                    className={styles.input}
                />
                <button type="submit" className={styles.sendButton}>
                    <Send size={20} />
                </button>
            </form>
        </div>
    );
};

export default ChatWindow;