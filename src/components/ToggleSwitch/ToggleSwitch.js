'use client';

import React from 'react';
import styles from './ToggleSwitch.module.css';

const ToggleSwitch = ({ isOn, onToggle, labelOn = 'ON', labelOff = 'OFF' }) => {
    return (
        <div className={styles.switchContainer} onClick={onToggle}>
            <div className={`${styles.switch} ${isOn ? styles.active : ''}`}>
                <div className={styles.knob} />
            </div>
            <span className={`${styles.label} ${isOn ? styles.activeLabel : ''}`}>
                {isOn ? labelOn : labelOff}
            </span>
        </div>
    );
};

export default ToggleSwitch;
