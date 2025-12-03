
'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation'; // Importante para navegação
import { LogOut, MessageSquare, User, Settings } from 'lucide-react'; // Adicionado Settings
import { motion, AnimatePresence } from 'framer-motion';
import styles from './Sidebar.module.css';

// Sub-componente Avatar
const ContactAvatar = ({ url, name }) => {
    const [imgError, setImgError] = useState(false);
    if (url && url !== '' && !imgError) {
        return <img src={url} alt={name} className={styles.avatar} onError={() => setImgError(true)} />;
    }
    return (
        <div className={styles.avatarPlaceholder}>
            <User size={20} color="#94a3b8" />
        </div>
    );
};

const Sidebar = ({ contacts = [], selectedContactId, onSelectContact, onLogout }) => {
    const router = useRouter(); // Hook de navegação

    const safeContacts = Array.isArray(contacts) ? contacts : [];

    const sortedContacts = [...safeContacts].sort((a, b) => {
        const dateA = new Date(a.last_interaction || 0);
        const dateB = new Date(b.last_interaction || 0);
        return dateB - dateA;
    });

    return (
        <div className={styles.sidebar}>
            <div className={styles.logoArea}>
                <div className={styles.logoGlow} />
                <h1 className={styles.logoText}>AGILE<span className={styles.highlight}>BOT</span></h1>
            </div>

            <div className={styles.contactList}>
                <AnimatePresence>
                    {sortedContacts.map((contact) => (
                        <motion.div
                            key={contact.id}
                            layout
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0 }}
                            className={`${styles.contactItem} ${contact.id === selectedContactId ? styles.active : ''}`}
                            onClick={() => onSelectContact(contact.id)}
                        >
                            <div className={styles.avatarContainer}>
                                <ContactAvatar url={contact.pic_url} name={contact.name} />
                                <div className={styles.statusDot} />
                            </div>

                            <div className={styles.info}>
                                <div className={styles.topRow}>
                                    <span className={styles.name}>{contact.name || 'Desconhecido'}</span>
                                    {contact.last_interaction && (
                                        <span className={styles.time}>
                                            {new Date(contact.last_interaction).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                        </span>
                                    )}
                                </div>
                                <div className={styles.bottomRow}>
                                    <span className={styles.lastMsg}>
                                        {contact.flow_step === 'NEW' ? 'Novo Lead' : `Etapa: ${contact.flow_step}`}
                                    </span>
                                    <MessageSquare size={12} className={styles.msgIcon} />
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </AnimatePresence>

                {sortedContacts.length === 0 && (
                    <div className={styles.emptyList}>
                        Nenhum contato recente.
                    </div>
                )}
            </div>

            {/* RODAPÉ COM AÇÕES */}
            <div className={styles.footer}>
                <div className={styles.footerRow}>
                    {/* Botão Configurações */}
                    <button
                        onClick={() => router.push('/settings')}
                        className={styles.settingsBtn}
                        title="Configurações"
                    >
                        <Settings size={20} />
                    </button>

                    {/* Botão Logout */}
                    <button
                        onClick={onLogout}
                        className={styles.logoutBtn}
                        title="Desconectar"
                    >
                        <LogOut size={18} />
                        <span>Sair</span>
                    </button>
                </div>
            </div>
        </div>
    );
};

export default Sidebar;