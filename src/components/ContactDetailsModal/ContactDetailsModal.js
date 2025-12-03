
'use client';

import React from 'react';
import { X, Activity, Globe, ShoppingCart, Target, FileText, Phone, Zap } from 'lucide-react';
import styles from './ContactDetailsModal.module.css';

const ContactDetailsModal = ({ contact, onClose }) => {
    if (!contact) return null;

    // Fallback para evitar erro se profile vier null
    const profile = contact.profile || {};

    // Mapeamento dos campos conforme documentação
    const interest = profile.interest || '-';
    const hasSite = profile.has_site || '-';
    const sellsOnline = profile.sells_online || '-';
    const productCount = profile.product_count ? `${profile.product_count} produtos` : '-';
    const mainGoal = profile.main_goal || '-';
    const score = profile.score || 0;

    // Lógica visual para Score (Cor muda conforme valor)
    const getScoreColor = (s) => {
        if (s >= 80) return '#10b981'; // Green
        if (s >= 50) return '#f59e0b'; // Orange
        return '#ef4444'; // Red
    };

    // Mapeamento da Escolha Final
    let offerDisplay = 'Pendente';
    if (profile.offer_choice === '1') offerDisplay = 'RECEBER PDF';
    if (profile.offer_choice === '2') offerDisplay = 'AGENDAR REUNIÃO';

    return (
        <div className={styles.overlay}>
            <div className={styles.modal}>
                <div className={styles.header}>
                    <div>
                        <h2 className={styles.title}>Dossiê do Lead</h2>
                        <p className={styles.subtitle}>{contact.name} • {contact.phone}</p>
                    </div>
                    <button onClick={onClose} className={styles.closeBtn}>
                        <X size={24} />
                    </button>
                </div>

                <div className={styles.grid}>
                    {/* Linha 1: Score e Interesse */}
                    <div className={`${styles.card} ${styles.scoreCard}`}>
                        <div className={styles.scoreHeader}>
                            <Zap size={18} color={getScoreColor(score)} />
                            <span className={styles.cardLabel}>Score</span>
                        </div>
                        <div className={styles.scoreValue} style={{ color: getScoreColor(score) }}>
                            {score}/100
                        </div>
                        <div className={styles.progressBar}>
                            <div
                                className={styles.progressFill}
                                style={{ width: `${score}%`, backgroundColor: getScoreColor(score) }}
                            />
                        </div>
                    </div>

                    <div className={styles.card}>
                        <div className={styles.cardHeader}>
                            <Activity size={18} className={styles.icon} />
                            <span className={styles.cardLabel}>Interesse</span>
                        </div>
                        <div className={styles.cardValue}>{interest}</div>
                    </div>

                    {/* Linha 2: Qualificação Técnica */}
                    <div className={styles.card}>
                        <div className={styles.cardHeader}>
                            <Globe size={18} className={styles.icon} />
                            <span className={styles.cardLabel}>Tem Site?</span>
                        </div>
                        <div className={styles.cardValue}>
                            {hasSite === 'Sim' ? <span className={styles.yes}>Sim</span> : <span className={styles.no}>{hasSite}</span>}
                        </div>
                    </div>

                    <div className={styles.card}>
                        <div className={styles.cardHeader}>
                            <ShoppingCart size={18} className={styles.icon} />
                            <span className={styles.cardLabel}>Vende Online?</span>
                        </div>
                        <div className={styles.cardValue}>
                            {sellsOnline === 'Sim' ? <span className={styles.yes}>Sim</span> : <span className={styles.no}>{sellsOnline}</span>}
                        </div>
                    </div>

                    {/* Linha 3: Negócio */}
                    <div className={styles.card}>
                        <div className={styles.cardHeader}>
                            <Target size={18} className={styles.icon} />
                            <span className={styles.cardLabel}>Objetivo</span>
                        </div>
                        <div className={styles.cardValueHighlight}>{mainGoal}</div>
                    </div>

                    <div className={styles.card}>
                        <div className={styles.cardHeader}>
                            <span className={styles.cardLabel}>Volume</span>
                        </div>
                        <div className={styles.cardValue}>{productCount}</div>
                    </div>

                    {/* Destaque Final: Decisão */}
                    <div className={`${styles.card} ${styles.offerCard}`}>
                        <div className={styles.cardHeader}>
                            <FileText size={18} className={styles.icon} />
                            <span className={styles.cardLabel}>Decisão Final</span>
                        </div>
                        <div className={styles.offerValue}>{offerDisplay}</div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ContactDetailsModal;