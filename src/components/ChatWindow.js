
'use client';

import { useState, useEffect, useRef } from 'react';
import { Send, BarChart2, User, List, MousePointer2, Radio } from 'lucide-react';
import styles from './ChatWindow.module.css';
import ContactDetailsModal from './ContactDetailsModal/ContactDetailsModal';

// --- CONFIG DO BOT ---
const BOT_SCRIPT_MAPPING = {
    "Selecione abaixo o que sua empresa mais precisa hoje:": [
        { id: '1', label: 'Site Profissional' },
        { id: '2', label: 'E-commerce' },
        { id: '3', label: 'Sistemas' }
    ],
    "Entendi! Para começarmos, você já possui um site no ar hoje?": [
        { id: 'yes', label: 'Sim' },
        { id: 'no', label: 'Não' }
    ],
    "Certo. E você já realiza vendas online atualmente?": [
        { id: 'yes', label: 'Sim' },
        { id: 'no', label: 'Não' }
    ],
    "O que é mais importante para você agora?": [
        { id: '1', label: 'Agendamentos' },
        { id: '2', label: 'Vendas Diretas' }
    ],
    "Perfeito. Tenho uma proposta ideal para seu perfil. Como prefere seguir?": [
        { id: '1', label: 'Receber PDF' },
        { id: '2', label: 'Agendar Reunião' }
    ]
};

const getButtonsForMessage = (text) => {
    if (!text) return null;
    const cleanText = text.trim();
    const key = Object.keys(BOT_SCRIPT_MAPPING).find(k => cleanText.includes(k) || k.includes(cleanText));
    return key ? BOT_SCRIPT_MAPPING[key] : null;
};

// --- COMPONENTE AVATAR SEGURO (IGUAL SIDEBAR) ---
const HeaderAvatar = ({ url, name }) => {
    const [imgError, setImgError] = useState(false);

    if (url && url !== '' && !imgError) {
        return (
            <img
                src={url}
                alt={name}
                className={styles.avatarImg}
                onError={() => setImgError(true)}
            />
        );
    }

    return (
        <div className={styles.placeholderAvatar}>
            <User size={20} color="#fff" />
        </div>
    );
};

// --- RADAR CANVAS ---
const RadarCanvas = () => {
    const canvasRef = useRef(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        let animationFrameId;
        let rotation = 0;

        const resize = () => {
            if (canvas.parentElement) {
                canvas.width = canvas.parentElement.clientWidth;
                canvas.height = canvas.parentElement.clientHeight;
            }
        };

        window.addEventListener('resize', resize);
        resize();

        const draw = () => {
            const w = canvas.width;
            const h = canvas.height;
            const cx = w / 2;
            const cy = h / 2;

            ctx.clearRect(0, 0, w, h);

            const time = Date.now() / 1000;
            const pulse = Math.sin(time * 2) * 5 + 20;

            ctx.beginPath();
            ctx.arc(cx, cy, pulse, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(56, 189, 248, 0.2)';
            ctx.fill();

            ctx.beginPath();
            ctx.arc(cx, cy, 5, 0, Math.PI * 2);
            ctx.fillStyle = '#38bdf8';
            ctx.fill();

            ctx.save();
            ctx.translate(cx, cy);

            ctx.rotate(rotation);
            ctx.beginPath();
            ctx.arc(0, 0, 100, 0, Math.PI * 1.5);
            ctx.strokeStyle = 'rgba(56, 189, 248, 0.1)';
            ctx.lineWidth = 2;
            ctx.stroke();

            ctx.rotate(-rotation * 2);
            ctx.beginPath();
            ctx.arc(0, 0, 80, 0, Math.PI);
            ctx.strokeStyle = 'rgba(56, 189, 248, 0.2)';
            ctx.lineWidth = 1;
            ctx.stroke();

            ctx.rotate(rotation * 0.5);
            ctx.setLineDash([5, 15]);
            ctx.beginPath();
            ctx.arc(0, 0, 140, 0, Math.PI * 2);
            ctx.strokeStyle = 'rgba(56, 189, 248, 0.05)';
            ctx.stroke();

            ctx.restore();

            for (let i = 0; i < 3; i++) {
                const angle = rotation + (i * (Math.PI * 2 / 3));
                const radius = 100;
                const px = cx + Math.cos(angle) * radius;
                const py = cy + Math.sin(angle) * radius;

                ctx.beginPath();
                ctx.arc(px, py, 3, 0, Math.PI * 2);
                ctx.fillStyle = '#fff';
                ctx.fill();
            }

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

    if (!contact) {
        return (
            <div className={styles.emptyStateContainer}>
                <RadarCanvas />
                <div className={styles.emptyContent}>
                    <div className={styles.scannerIcon}>
                        <Radio size={48} className={styles.pulseIcon} />
                    </div>
                    <h2 className={styles.emptyTitle}>AGILE<span className={styles.highlight}>BOT</span> V1.0</h2>
                    <div className={styles.statusBox}>
                        <span className={styles.statusDot}></span>
                        <span className={styles.statusText}>SYSTEM ONLINE :: WAITING FOR TARGET</span>
                    </div>
                    <p className={styles.emptyDesc}>
                        Selecione um lead no menu lateral para visualizar a matriz de comunicação e dados de telemetria.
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
                        {/* Usa o novo componente HeaderAvatar */}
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

                    <div className={styles.toggleWrapper}>
                        <label className={styles.toggleSwitch}>
                            <input
                                type="checkbox"
                                checked={isBotActive}
                                onChange={() => onTogglePause(contact.id)}
                            />
                            <span className={styles.slider} />
                        </label>
                        <span className={`${styles.statusLabel} ${isBotActive ? styles.activeText : styles.pausedText}`}>
                            {isBotActive ? 'BOT ON' : 'PAUSADO'}
                        </span>
                    </div>
                </div>
            </header>

            <div className={styles.messageArea}>
                {messages.map((msg) => {
                    const buttons = msg.sender === 'me' ? getButtonsForMessage(msg.text) : null;

                    return (
                        <div
                            key={msg.id}
                            className={`${styles.messageBubble} ${msg.sender === 'me' ? styles.sent : styles.received}`}
                        >
                            <div className={styles.bubbleContent}>
                                <p className={styles.messageText}>{msg.text}</p>

                                {buttons && (
                                    <div className={styles.buttonGrid}>
                                        <div className={styles.buttonLabel}>
                                            <List size={12} /> Opções Enviadas:
                                        </div>
                                        {buttons.map((btn) => (
                                            <div key={btn.id} className={styles.fakeButton}>
                                                <MousePointer2 size={14} className={styles.pointerIcon} />
                                                {btn.label}
                                            </div>
                                        ))}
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