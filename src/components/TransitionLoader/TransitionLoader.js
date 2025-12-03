'use client';

import React, { useEffect } from 'react';
import styles from './TransitionLoader.module.css';

const TransitionLoader = ({ onComplete }) => {
    useEffect(() => {
        const timer = setTimeout(() => {
            if (onComplete) onComplete();
        }, 3000); // Total animation duration

        return () => clearTimeout(timer);
    }, [onComplete]);

    return (
        <div className={styles.loaderContainer}>
            <div className={styles.logoContainer}>
                <h1 className={styles.logoText}>AgileProjects</h1>
                <p className={styles.subtitle}>Automation & Performance</p>
            </div>
        </div>
    );
};

export default TransitionLoader;
