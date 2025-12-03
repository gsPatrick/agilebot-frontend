'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Save, ArrowLeft, Bot, Bell } from 'lucide-react';
import api from '@/services/api';
import styles from './page.module.css';

export default function SettingsPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    // Estados do formulário
    const [formData, setFormData] = useState({
        bot_number: '',
        notification_number: ''
    });

    useEffect(() => {
        // Busca dados do usuário atual
        const fetchUser = async () => {
            try {
                // Ajuste a rota conforme sua API (ex: /auth/me ou /auth/profile)
                // Se não tiver rota de get profile, talvez precise salvar no localStorage no login
                const response = await api.get('/auth/me');
                const { bot_number, notification_number } = response.data;
                setFormData({
                    bot_number: bot_number || '',
                    notification_number: notification_number || ''
                });
            } catch (error) {
                console.error('Erro ao carregar configs', error);
                // Fallback: tentar ler do localStorage se o login salvou lá
                const storedUser = localStorage.getItem('user');
                if (storedUser) {
                    const parsed = JSON.parse(storedUser);
                    setFormData({
                        bot_number: parsed.bot_number || '',
                        notification_number: parsed.notification_number || ''
                    });
                }
            } finally {
                setLoading(false);
            }
        };
        fetchUser();
    }, []);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSave = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            // Ajuste a rota de update conforme seu backend
            await api.put('/auth/update', formData);

            // Atualiza localStorage para refletir mudanças sem relogar
            const storedUser = localStorage.getItem('user');
            if (storedUser) {
                const parsed = JSON.parse(storedUser);
                const updated = { ...parsed, ...formData };
                localStorage.setItem('user', JSON.stringify(updated));
            }

            alert('Configurações salvas com sucesso!');
        } catch (error) {
            console.error('Erro ao salvar', error);
            alert('Falha ao salvar configurações.');
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className={styles.container}>
            <div className={styles.card}>
                <div className={styles.header}>
                    <button onClick={() => router.push('/')} className={styles.backBtn}>
                        <ArrowLeft size={20} />
                    </button>
                    <h1 className={styles.title}>Configurações do Sistema</h1>
                </div>

                <form onSubmit={handleSave} className={styles.form}>
                    <div className={styles.section}>
                        <div className={styles.iconBox}>
                            <Bot size={24} color="#38bdf8" />
                        </div>
                        <div className={styles.inputGroup}>
                            <label>Número do Bot (Z-API)</label>
                            <p className={styles.helper}>O número conectado na API. Usado para ignorar mensagens enviadas pelo próprio bot.</p>
                            <input
                                type="text"
                                name="bot_number"
                                value={formData.bot_number}
                                onChange={handleChange}
                                placeholder="Ex: 5511999999999"
                                className={styles.input}
                            />
                        </div>
                    </div>

                    <div className={styles.section}>
                        <div className={styles.iconBox}>
                            <Bell size={24} color="#f59e0b" />
                        </div>
                        <div className={styles.inputGroup}>
                            <label>Número de Notificação</label>
                            <p className={styles.helper}>O número (Admin) que receberá o resumo dos leads qualificados.</p>
                            <input
                                type="text"
                                name="notification_number"
                                value={formData.notification_number}
                                onChange={handleChange}
                                placeholder="Ex: 5511888888888"
                                className={styles.input}
                            />
                        </div>
                    </div>

                    <div className={styles.footer}>
                        <button type="submit" className={styles.saveBtn} disabled={saving || loading}>
                            <Save size={18} />
                            {saving ? 'Salvando...' : 'Salvar Alterações'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}