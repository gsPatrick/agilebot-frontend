
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import BackgroundCanvas from '@/components/BackgroundCanvas/BackgroundCanvas';
import api from '@/services/api';
import styles from './page.module.css';
import TransitionLoader from '@/components/TransitionLoader/TransitionLoader';

export default function LoginPage() {
    const router = useRouter();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    // Estados visuais
    const [isExiting, setIsExiting] = useState(false);
    const [showTransition, setShowTransition] = useState(false);

    const handleLogin = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        setError('');

        try {
            const response = await api.post('/auth/login', { email, password });
            localStorage.setItem('token', response.data.data.token);
            localStorage.setItem('user', JSON.stringify(response.data.data.user));

            // 1. Dispara a sequência cinematográfica
            setIsExiting(true);

            // 2. Aguarda a animação do formulário e logo antes de chamar o Loader
            setTimeout(() => {
                setShowTransition(true);
            }, 1000);

        } catch (err) {
            setError(err.response?.data?.message || 'Acesso negado.');
            setIsLoading(false);
        }
    };

    const handleTransitionComplete = () => {
        router.push('/dashboard');
    };

    return (
        <div className={styles.container}>
            {showTransition && <TransitionLoader onComplete={handleTransitionComplete} />}

            {/* PAINEL ESQUERDO: Apenas a Logo e o Canvas */}
            <div className={`${styles.leftPanel} ${isExiting ? styles.leftPanelActive : ''}`}>
                <BackgroundCanvas />

                <div className={`${styles.logoContainer} ${isExiting ? styles.logoPulse : ''}`}>
                    <div className={styles.spotlight} /> {/* Efeito de luz */}
                    <Image
                        src="/logoagile.png"
                        alt="AgileBot Logo"
                        width={600} // Logo bem grande
                        height={600}
                        className={styles.logoImage}
                        priority
                    />
                </div>
            </div>

            {/* PAINEL DIREITO: Formulário */}
            <div className={styles.rightPanel}>
                <div className={`${styles.loginCard} ${styles.enterAnimation} ${isExiting ? styles.exitAnimation : ''}`}>
                    <div className={styles.cardHeader}>
                        <h2 className={styles.formTitle}>Acesso Restrito</h2>
                        <p className={styles.formSubtitle}>Entre com suas credenciais de administrador</p>
                    </div>

                    {error && <div className={styles.error}>{error}</div>}

                    <form onSubmit={handleLogin} className={styles.form}>
                        <div className={styles.inputGroup}>
                            <label htmlFor="email">Email</label>
                            <input
                                type="email"
                                id="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="usuario@agile.com"
                                required
                                disabled={isLoading || isExiting}
                            />
                        </div>
                        <div className={styles.inputGroup}>
                            <label htmlFor="password">Senha</label>
                            <input
                                type="password"
                                id="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="••••••••"
                                required
                                disabled={isLoading || isExiting}
                            />
                        </div>
                        <button
                            type="submit"
                            className={styles.submitButton}
                            disabled={isLoading || isExiting}
                        >
                            {isLoading || isExiting ? 'Iniciando Sistema...' : 'Conectar'}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}