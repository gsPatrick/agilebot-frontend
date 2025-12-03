'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Sidebar from '../components/Sidebar/Sidebar';
import ChatWindow from '../components/ChatWindow';
import styles from './page.module.css';

export default function Home() {
  const router = useRouter();

  // 🔥 Redirecionamento automático
  useEffect(() => {
    router.push('/login');
  }, [router]);

  const [selectedContact, setSelectedContact] = useState(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen);

  return (
    <div className={styles.container}>
      {/* Mobile Hamburger Button */}
      <button
        className={styles.hamburger}
        onClick={toggleSidebar}
        aria-label="Toggle Sidebar"
      >
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <line x1="3" y1="12" x2="21" y2="12"></line>
          <line x1="3" y1="6" x2="21" y2="6"></line>
          <line x1="3" y1="18" x2="21" y2="18"></line>
        </svg>
      </button>

      <Sidebar
        onSelectContact={setSelectedContact}
        selectedContactId={selectedContact?.id}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />

      <main className={styles.mainContent}>
        <ChatWindow
          contact={selectedContact}
          onBack={() => setSelectedContact(null)}
        />
      </main>
    </div>
  );
}
