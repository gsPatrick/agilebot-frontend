'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Sidebar from '@/components/Sidebar/Sidebar';
import ChatWindow from '@/components/ChatWindow/ChatWindow';
import BackgroundCanvas from '@/components/BackgroundCanvas/BackgroundCanvas';
import api from '@/services/api';
import { useSocket } from '@/context/SocketContext';
import styles from './page.module.css';

export default function DashboardPage() {
    const router = useRouter();
    const socket = useSocket();
    const [contacts, setContacts] = useState([]);
    const [messages, setMessages] = useState([]);
    const [selectedContactId, setSelectedContactId] = useState(null);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    const cleanMessageText = (text) => {
        if (!text) return '';
        return text.replace(/\*MENSAGEM DE TESTE\*[\s\S]*?👇\n\n/g, '').trim();
    };

    // 1. Carregar Contatos
    useEffect(() => {
        const fetchContacts = async () => {
            try {
                const response = await api.get('/contacts');
                const contactsList = response.data.data || [];
                setContacts(contactsList);
            } catch (error) {
                console.error('Failed to fetch contacts', error);
                if (error.response?.status === 401) router.push('/login');
            }
        };
        fetchContacts();
    }, [router]);

    // 2. Carregar Mensagens
    useEffect(() => {
        if (!selectedContactId) return;

        const fetchMessages = async () => {
            const contact = contacts.find(c => c.id === selectedContactId);
            if (!contact) return;

            try {
                const response = await api.get(`/contacts/${contact.phone}/messages`);
                const rawMessages = response.data.data || [];

                const formattedMessages = rawMessages.map(msg => ({
                    id: msg.id,
                    // Garante que é booleano estrito
                    sender: (msg.from_me === true || msg.from_me === 'true') ? 'me' : 'them',
                    text: cleanMessageText(msg.body),
                    // Mantem data original para ordenação
                    rawDate: new Date(msg.timestamp),
                    timestamp: new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                }));

                // ORDENAÇÃO CRÍTICA: Do mais antigo para o mais novo
                formattedMessages.sort((a, b) => a.rawDate - b.rawDate);

                setMessages(formattedMessages);
            } catch (error) {
                console.error('Failed to fetch messages', error);
                setMessages([]);
            }
        };

        fetchMessages();
    }, [selectedContactId, contacts]);

    // 3. Socket Real-time
    useEffect(() => {
        if (!socket) return;

        const handleMessage = (data) => {
            const { contact, message } = data;

            if (selectedContactId === contact.id) {
                setMessages((prev) => {
                    // Evitar duplicatas de ID
                    if (prev.some(m => m.id === message.id)) return prev;

                    const newMessage = {
                        id: message.id,
                        sender: (message.from_me === true || message.from_me === 'true') ? 'me' : 'them',
                        text: cleanMessageText(message.body),
                        rawDate: new Date(message.timestamp),
                        timestamp: new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                    };

                    const newHistory = [...prev, newMessage];
                    // Garante ordenação mesmo com mensagens chegando via socket
                    return newHistory.sort((a, b) => a.rawDate - b.rawDate);
                });
            }

            setContacts((prevContacts) => {
                const otherContacts = prevContacts.filter(c => c.id !== contact.id);
                const existingContact = prevContacts.find(c => c.id === contact.id) || {};

                const updatedContact = {
                    ...existingContact,
                    ...contact,
                    last_interaction: new Date().toISOString()
                };

                return [updatedContact, ...otherContacts];
            });
        };

        socket.on('message_received', handleMessage);
        socket.on('message_sent', handleMessage);

        return () => {
            socket.off('message_received', handleMessage);
            socket.off('message_sent', handleMessage);
        };
    }, [socket, selectedContactId]);

    const selectedContact = contacts.find((c) => c.id === selectedContactId);

    const handleSendMessage = async (text) => {
        if (!selectedContact) return;
        try {
            await api.post(`/contacts/${selectedContact.phone}/send`, { message: text });
        } catch (error) {
            console.error('Failed to send message', error);
        }
    };

    const handleTogglePause = async (contactId) => {
        const contact = contacts.find(c => c.id === contactId);
        if (!contact) return;
        const newStatus = !contact.is_bot_paused;
        setContacts(prev => prev.map(c => c.id === contactId ? { ...c, is_bot_paused: newStatus } : c));
        try {
            await api.post(`/contacts/${contact.phone}/toggle-pause`, { paused: newStatus });
        } catch (error) {
            setContacts(prev => prev.map(c => c.id === contactId ? { ...c, is_bot_paused: !newStatus } : c));
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        router.push('/login');
    };

    return (
        <div className={styles.dashboard}>
            <div className={styles.backgroundWrapper}>
                <BackgroundCanvas />
            </div>

            <div className={`${styles.sidebarWrapper} ${isMobileMenuOpen ? styles.open : ''}`}>
                <Sidebar
                    contacts={contacts}
                    selectedContactId={selectedContactId}
                    onSelectContact={(id) => {
                        setSelectedContactId(id);
                        setIsMobileMenuOpen(false);
                    }}
                    onLogout={handleLogout}
                />
            </div>

            <main className={styles.mainContent}>
                <button
                    className={styles.mobileMenuToggle}
                    onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                >
                    ☰
                </button>
                <ChatWindow
                    contact={selectedContact}
                    messages={messages}
                    onSendMessage={handleSendMessage}
                    onTogglePause={handleTogglePause}
                />
            </main>
        </div>
    );
}